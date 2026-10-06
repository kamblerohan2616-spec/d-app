import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import wsService from '../api/websocket';
import callApi from '../api/callApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import WebRTCService, { isWebRTCSupported } from './WebRTCService';

const CallContext = createContext(null);

const VALID_STATE_TRANSITIONS = {
  IDLE: ['OUTGOING_RINGING', 'INCOMING_RINGING'],
  OUTGOING_RINGING: ['CONNECTING', 'ENDED', 'IDLE'],
  INCOMING_RINGING: ['CONNECTING', 'ENDED', 'IDLE'],
  CONNECTING: ['CONNECTED', 'RECONNECTING', 'ENDED', 'IDLE'],
  CONNECTED: ['RECONNECTING', 'ENDED', 'IDLE'],
  RECONNECTING: ['CONNECTED', 'ENDED', 'IDLE'],
  ENDED: ['IDLE'],
};

const MAX_RECONNECT_RETRIES = 2;

export const CallProvider = ({ children }) => {
  const { user, token } = useAuth();
  const toast = useToast();

  const [activeCall, setActiveCall] = useState(null);
  const [callRole, setCallRole] = useState(null); // 'caller' | 'receiver' | null
  const [callUiState, setCallUiState] = useState('IDLE'); // 'IDLE' | 'OUTGOING_RINGING' | 'INCOMING_RINGING' | 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'ENDED'
  const [callDuration, setCallDuration] = useState(0);

  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isVideoAvailable, setIsVideoAvailable] = useState(true);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [networkQuality, setNetworkQuality] = useState('good'); // 'excellent' | 'good' | 'poor'
  const [errorNotice, setErrorNotice] = useState(null);

  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const webrtcRef = useRef(null);
  const durationTimerRef = useRef(null);
  const ringingSafetyTimerRef = useRef(null);
  const disconnectGraceTimerRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const iceServersRef = useRef(null);
  const seenEventsRef = useRef(new Map());

  // Stable references to prevent stale closures and subscription flapping
  const activeCallRef = useRef(activeCall);
  activeCallRef.current = activeCall;

  const callRoleRef = useRef(callRole);
  callRoleRef.current = callRole;

  const callUiStateRef = useRef(callUiState);
  callUiStateRef.current = callUiState;

  const handleSignalingEventRef = useRef(null);

  // Validated State Transition Dispatcher
  const transitionUiState = useCallback((nextState) => {
    setCallUiState((current) => {
      if (current === nextState) return current;
      const allowed = VALID_STATE_TRANSITIONS[current] || [];
      if (!allowed.includes(nextState)) {
        console.warn(`Blocked invalid state transition from ${current} to ${nextState}`);
        return current;
      }
      return nextState;
    });
  }, []);

  // Fetch ICE servers once when user is authenticated
  useEffect(() => {
    if (!user || !token) return;

    let isMounted = true;
    const loadIceServers = async () => {
      try {
        const res = await callApi.getIceServers();
        if (isMounted && res.success && res.data?.iceServers) {
          iceServersRef.current = res.data.iceServers;
          if (webrtcRef.current) {
            webrtcRef.current.setIceServers(res.data.iceServers);
          }
        }
      } catch (err) {
        console.debug('Public STUN configuration retained:', err?.message);
      }
    };

    loadIceServers();
    return () => { isMounted = false; };
  }, [user, token]);

  // Comprehensive Call Teardown and Cleanup
  const teardownCall = useCallback((reasonMessage = null) => {
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }

    if (ringingSafetyTimerRef.current) {
      clearTimeout(ringingSafetyTimerRef.current);
      ringingSafetyTimerRef.current = null;
    }

    if (disconnectGraceTimerRef.current) {
      clearTimeout(disconnectGraceTimerRef.current);
      disconnectGraceTimerRef.current = null;
    }

    reconnectAttemptsRef.current = 0;

    if (webrtcRef.current) {
      webrtcRef.current.cleanup();
      webrtcRef.current = null;
    }

    setLocalStream(null);
    setRemoteStream(null);
    setIsMicMuted(false);
    setIsVideoOff(false);
    setIsVideoAvailable(true);

    if (reasonMessage) {
      setErrorNotice(reasonMessage);
      transitionUiState('ENDED');
      setTimeout(() => {
        setActiveCall(null);
        setCallRole(null);
        setCallUiState('IDLE');
        setCallDuration(0);
        setErrorNotice(null);
      }, 2500);
    } else {
      setActiveCall(null);
      setCallRole(null);
      setCallUiState('IDLE');
      setCallDuration(0);
      setErrorNotice(null);
    }
  }, [transitionUiState]);

  // Bounded WebRTC Reconnection / Recovery
  const attemptRecovery = useCallback(async () => {
    if (reconnectAttemptsRef.current >= MAX_RECONNECT_RETRIES) {
      console.warn('Max WebRTC reconnect attempts reached. Gracefully ending call.');
      teardownCall('Call disconnected due to network instability.');
      return;
    }

    reconnectAttemptsRef.current += 1;
    console.info(`Attempting ICE restart recovery (attempt ${reconnectAttemptsRef.current}/${MAX_RECONNECT_RETRIES})...`);

    const currentCall = activeCallRef.current;
    const currentRole = callRoleRef.current;

    if (currentRole === 'caller' && webrtcRef.current && currentCall) {
      try {
        const restartOffer = await webrtcRef.current.restartIce();
        wsService.send('/app/call.offer', {
          callUuid: currentCall.callUuid,
          type: 'CALL_OFFER',
          payload: restartOffer,
        });
      } catch (err) {
        console.warn('ICE restart offer generation failed:', err?.message);
      }
    }
  }, [teardownCall]);

  // Send ICE candidate to peer via STOMP
  const handleLocalIceCandidate = useCallback((candidate) => {
    const currentCall = activeCallRef.current;
    if (!currentCall) return;
    wsService.send('/app/call.ice', {
      callUuid: currentCall.callUuid,
      type: 'ICE_CANDIDATE',
      payload: candidate,
    });
  }, []);

  // Handle remote track received
  const handleRemoteStream = useCallback((stream) => {
    setRemoteStream(stream);
  }, []);

  // Handle ICE connection state changes
  const handleConnectionStateChange = useCallback((state) => {
    console.info('WebRTC connection state changed:', state);
    const currentCall = activeCallRef.current;
    if (state === 'connected' || state === 'completed') {
      reconnectAttemptsRef.current = 0;
      if (disconnectGraceTimerRef.current) {
        clearTimeout(disconnectGraceTimerRef.current);
        disconnectGraceTimerRef.current = null;
      }
      transitionUiState('CONNECTED');
      setNetworkQuality('excellent');
      if (currentCall) {
        wsService.send('/app/call.connected', {
          callUuid: currentCall.callUuid,
          type: 'CONNECTED',
        });
      }
    } else if (state === 'disconnected') {
      transitionUiState('RECONNECTING');
      setNetworkQuality('poor');
      if (!disconnectGraceTimerRef.current) {
        disconnectGraceTimerRef.current = setTimeout(() => {
          disconnectGraceTimerRef.current = null;
          attemptRecovery();
        }, 3500);
      }
    } else if (state === 'failed') {
      transitionUiState('RECONNECTING');
      setNetworkQuality('poor');
      attemptRecovery();
    }
  }, [attemptRecovery, transitionUiState]);

  // Duration timer
  useEffect(() => {
    if (callUiState === 'CONNECTED') {
      durationTimerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (durationTimerRef.current) {
        clearInterval(durationTimerRef.current);
        durationTimerRef.current = null;
      }
    }

    return () => {
      if (durationTimerRef.current) {
        clearInterval(durationTimerRef.current);
      }
    };
  }, [callUiState]);

  // Safety Ringing Timeout (Cleans stuck ringing if WebSocket drops)
  useEffect(() => {
    if (callUiState === 'OUTGOING_RINGING' || callUiState === 'INCOMING_RINGING') {
      if (ringingSafetyTimerRef.current) clearTimeout(ringingSafetyTimerRef.current);
      ringingSafetyTimerRef.current = setTimeout(() => {
        console.warn('Safety timeout reached for ringing call without backend response.');
        teardownCall('No answer. Call timed out.');
      }, 50000);
    } else {
      if (ringingSafetyTimerRef.current) {
        clearTimeout(ringingSafetyTimerRef.current);
        ringingSafetyTimerRef.current = null;
      }
    }

    return () => {
      if (ringingSafetyTimerRef.current) {
        clearTimeout(ringingSafetyTimerRef.current);
        ringingSafetyTimerRef.current = null;
      }
    };
  }, [callUiState, teardownCall]);

  // Initialize or get WebRTC service instance
  const getOrCreateWebRTC = useCallback(() => {
    if (!webrtcRef.current) {
      webrtcRef.current = new WebRTCService({
        iceServers: iceServersRef.current || undefined,
        onIceCandidate: handleLocalIceCandidate,
        onRemoteStream: handleRemoteStream,
        onConnectionStateChange: handleConnectionStateChange,
        onError: (err) => toast.error(err),
      });
    }
    return webrtcRef.current;
  }, [handleLocalIceCandidate, handleRemoteStream, handleConnectionStateChange, toast]);

  // Event Deduplication Helper for dual STOMP subscriptions
  const isDuplicateSignalingEvent = useCallback((event) => {
    if (!event) return true;
    const key = event.eventId ||
      `${event.callUuid}:${event.type}:${event.timestamp}:${typeof event.payload === 'object' ? JSON.stringify(event.payload).slice(0, 40) : event.payload}`;

    const now = Date.now();
    for (const [k, time] of seenEventsRef.current.entries()) {
      if (now - time > 30000) {
        seenEventsRef.current.delete(k);
      }
    }

    if (seenEventsRef.current.has(key)) {
      return true;
    }

    seenEventsRef.current.set(key, now);
    return false;
  }, []);

  // Handle Incoming STOMP Signaling Events
  const handleSignalingEvent = useCallback(async (event) => {
    if (!event || !event.type) return;

    if (isDuplicateSignalingEvent(event)) {
      return;
    }

    console.info('STOMP Call Event:', event.type);
    const currentCall = activeCallRef.current;
    const currentRole = callRoleRef.current;
    const currentUiState = callUiStateRef.current;

    switch (event.type) {
      case 'CALL_INCOMING': {
        if (currentUiState !== 'IDLE') {
          callApi.rejectCall(event.callUuid, 'Busy on another call').catch(() => {});
          return;
        }

        setActiveCall(event.session || {
          callUuid: event.callUuid,
          matchId: event.matchId,
          callerId: event.senderId,
          callType: event.callType,
          status: 'RINGING',
        });
        setCallRole('receiver');
        setIsVideoAvailable(event.callType === 'VIDEO');
        transitionUiState('INCOMING_RINGING');
        break;
      }

      case 'CALL_RINGING': {
        if (currentCall && currentCall.callUuid === event.callUuid) {
          transitionUiState('OUTGOING_RINGING');
        }
        break;
      }

      case 'CALL_ACCEPTED': {
        if (currentRole === 'caller' && currentCall && currentCall.callUuid === event.callUuid) {
          transitionUiState('CONNECTING');
          const rtc = getOrCreateWebRTC();
          try {
            const offer = await rtc.createOffer();
            wsService.send('/app/call.offer', {
              callUuid: currentCall.callUuid,
              type: 'CALL_OFFER',
              payload: offer,
            });
          } catch (err) {
            console.error('Failed to create WebRTC offer:', err);
            teardownCall('Failed to initialize media connection.');
          }
        }
        break;
      }

      case 'CALL_OFFER': {
        if (currentRole === 'receiver' && currentCall && currentCall.callUuid === event.callUuid) {
          transitionUiState('CONNECTING');
          const rtc = getOrCreateWebRTC();
          try {
            const answer = await rtc.handleOffer(event.payload);
            wsService.send('/app/call.answer', {
              callUuid: currentCall.callUuid,
              type: 'CALL_ANSWER',
              payload: answer,
            });
          } catch (err) {
            console.error('Failed to process WebRTC offer:', err);
            teardownCall('Failed to process incoming audio/video stream.');
          }
        }
        break;
      }

      case 'CALL_ANSWER': {
        if (currentRole === 'caller' && currentCall && currentCall.callUuid === event.callUuid) {
          const rtc = getOrCreateWebRTC();
          try {
            await rtc.handleAnswer(event.payload);
          } catch (err) {
            console.error('Failed to process WebRTC answer:', err);
          }
        }
        break;
      }

      case 'ICE_CANDIDATE': {
        if (currentCall && currentCall.callUuid === event.callUuid) {
          const rtc = getOrCreateWebRTC();
          await rtc.addIceCandidate(event.payload);
        }
        break;
      }

      case 'CALL_CONNECTED': {
        if (currentCall && currentCall.callUuid === event.callUuid) {
          transitionUiState('CONNECTED');
        }
        break;
      }

      case 'CALL_REJECTED': {
        teardownCall(event.payload || 'Call was declined.');
        break;
      }

      case 'CALL_CANCELLED': {
        teardownCall('Call was cancelled by the caller.');
        break;
      }

      case 'CALL_BUSY': {
        teardownCall('Member is currently on another call.');
        break;
      }

      case 'CALL_TIMEOUT': {
        teardownCall('No answer. Call timed out.');
        break;
      }

      case 'CALL_ENDED': {
        teardownCall(event.payload || 'Call ended.');
        break;
      }

      default:
        console.debug('Unhandled call event type:', event.type);
    }
  }, [
    getOrCreateWebRTC,
    teardownCall,
    transitionUiState,
    isDuplicateSignalingEvent,
  ]);

  handleSignalingEventRef.current = handleSignalingEvent;

  // Subscribe to user-specific call signaling queues with lifecycle deduplication
  useEffect(() => {
    if (!user || !user.id || !token) return;

    let sub1 = null;
    let sub2 = null;

    const onEvent = (event) => {
      handleSignalingEventRef.current?.(event);
    };

    const setupSubscriptions = () => {
      // 1. Topic destination per user ID: /topic/user.{id}.call
      sub1 = wsService.subscribe(`/topic/user.${user.id}.call`, onEvent);

      // 2. Standard STOMP user queue: /user/queue/call
      sub2 = wsService.subscribe('/user/queue/call', onEvent);
    };

    if (wsService.connected) {
      setupSubscriptions();
    }

    const unsubStatus = wsService.addStatusListener((status) => {
      if (status === 'connected') {
        setupSubscriptions();
      }
    });

    return () => {
      if (sub1) sub1.unsubscribe();
      if (sub2) sub2.unsubscribe();
      unsubStatus();
    };
  }, [user?.id, token]);

  // Browser Unload Safety Handler (Clean up media and notify peer on tab close)
  useEffect(() => {
    const handleBeforeUnload = () => {
      const currentCall = activeCallRef.current;
      const currentUiState = callUiStateRef.current;
      if (currentCall && currentUiState !== 'IDLE' && currentUiState !== 'ENDED') {
        if (webrtcRef.current) {
          webrtcRef.current.cleanup();
        }
        callApi.endCall(currentCall.callUuid, 'Browser closed').catch(() => {});
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // Actions for User interaction
  const startCall = async (matchId, callType = 'AUDIO') => {
    if (!isWebRTCSupported()) {
      toast.error('Your browser does not support audio/video calling.');
      return false;
    }

    if (callUiState !== 'IDLE') {
      toast.warning('You already have an active call in progress.');
      return false;
    }

    try {
      const rtc = getOrCreateWebRTC();

      let effectiveCallType = callType;
      let streamInfo;
      try {
        streamInfo = await rtc.acquireLocalStream(callType);
        setLocalStream(streamInfo.stream);
        if (callType === 'VIDEO' && !streamInfo.videoAvailable) {
          effectiveCallType = 'AUDIO';
          setIsVideoAvailable(false);
          toast.info('Camera unavailable. Continuing with audio call.');
        } else {
          setIsVideoAvailable(streamInfo.videoAvailable);
        }
      } catch (mediaErr) {
        rtc.cleanup();
        toast.error('Microphone access is required to place a call.');
        return false;
      }

      rtc.initPeerConnection();

      const res = await callApi.initiateCall(matchId, effectiveCallType);
      if (res.success && res.data) {
        setActiveCall(res.data);
        setCallRole('caller');
        transitionUiState('OUTGOING_RINGING');
        return true;
      } else {
        teardownCall(res.message || 'Unable to start call.');
        return false;
      }
    } catch (err) {
      console.error('Call initiation error:', err);
      const msg = err.response?.data?.message || err.message || 'Could not start call.';
      toast.error(msg);
      teardownCall();
      return false;
    }
  };

  const acceptIncomingCall = async () => {
    if (!activeCall) return;

    if (!isWebRTCSupported()) {
      toast.error('Your browser does not support audio/video calling.');
      await declineIncomingCall('Browser does not support calling');
      return;
    }

    try {
      const rtc = getOrCreateWebRTC();

      let streamInfo;
      try {
        streamInfo = await rtc.acquireLocalStream(activeCall.callType);
        setLocalStream(streamInfo.stream);
      } catch (mediaErr) {
        toast.error('Microphone access is required to accept this call.');
        await callApi.rejectCall(activeCall.callUuid, 'Microphone permission denied').catch(() => {});
        teardownCall('Microphone permission required.');
        return;
      }

      if (activeCall.callType === 'VIDEO' && !streamInfo.videoAvailable) {
        setIsVideoAvailable(false);
        setActiveCall((prev) => ({ ...prev, callType: 'AUDIO' }));
        toast.info('Camera unavailable. Joining with audio only.');
      } else {
        setIsVideoAvailable(streamInfo.videoAvailable);
      }

      rtc.initPeerConnection();
      transitionUiState('CONNECTING');

      const res = await callApi.acceptCall(activeCall.callUuid);
      if (res.success) {
        setActiveCall((prev) => ({ ...prev, status: 'ACCEPTED' }));
      } else {
        teardownCall(res.message || 'Call acceptance failed.');
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to accept call.');
      teardownCall();
    }
  };

  const declineIncomingCall = async (reason = 'Declined by recipient') => {
    if (!activeCall) return;
    try {
      await callApi.rejectCall(activeCall.callUuid, reason);
    } catch (_) {}
    teardownCall();
  };

  const cancelOutgoingCall = async () => {
    if (!activeCall) return;
    try {
      await callApi.cancelCall(activeCall.callUuid);
    } catch (_) {}
    teardownCall();
  };

  const endCurrentCall = async (reason = 'Call terminated') => {
    if (!activeCall) return;
    try {
      await callApi.endCall(activeCall.callUuid, reason);
    } catch (_) {}
    teardownCall();
  };

  const toggleMic = () => {
    if (webrtcRef.current) {
      const unmuted = webrtcRef.current.toggleAudio();
      setIsMicMuted(!unmuted);
    }
  };

  const toggleCamera = () => {
    if (webrtcRef.current) {
      const unmuted = webrtcRef.current.toggleVideo();
      setIsVideoOff(!unmuted);
    }
  };

  const toggleSpeaker = () => {
    setIsSpeakerOn((prev) => !prev);
  };

  const value = {
    activeCall,
    callRole,
    callUiState,
    callDuration,
    localStream,
    remoteStream,
    isMicMuted,
    isVideoOff,
    isVideoAvailable,
    isSpeakerOn,
    networkQuality,
    errorNotice,
    startCall,
    acceptIncomingCall,
    declineIncomingCall,
    cancelOutgoingCall,
    endCurrentCall,
    toggleMic,
    toggleCamera,
    toggleSpeaker,
  };

  return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (!context) {
    throw new Error('useCall must be used within a CallProvider');
  }
  return context;
};

export default CallContext;
