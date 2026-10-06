import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import wsService from '../api/websocket';
import callApi from '../api/callApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import WebRTCService from './WebRTCService';

const CallContext = createContext(null);

export const CallProvider = ({ children }) => {
  const { user, token } = useAuth();
  const toast = useToast();

  const [activeCall, setActiveCall] = useState(null);
  const [callRole, setCallRole] = useState(null); // 'caller' | 'receiver' | null
  const [callUiState, setCallUiState] = useState('IDLE'); // 'IDLE' | 'OUTGOING_RINGING' | 'INCOMING_RINGING' | 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'ENDED'
  const [callDuration, setCallDuration] = useState(0);

  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [networkQuality, setNetworkQuality] = useState('good'); // 'excellent' | 'good' | 'poor'
  const [errorNotice, setErrorNotice] = useState(null);

  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const webrtcRef = useRef(null);
  const durationTimerRef = useRef(null);
  const iceServersRef = useRef(null);
  const ringAudioRef = useRef(null);

  // Initialize ring audio element
  useEffect(() => {
    // Generate gentle chime oscillator or silent placeholder
    return () => {
      if (ringAudioRef.current) {
        try { ringAudioRef.current.pause(); } catch (_) {}
      }
    };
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
        console.debug('Using default public STUN configuration:', err.message);
      }
    };

    loadIceServers();
    return () => { isMounted = false; };
  }, [user, token]);

  // Clean up call helper
  const teardownCall = useCallback((reasonMessage = null) => {
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }

    if (webrtcRef.current) {
      webrtcRef.current.cleanup();
      webrtcRef.current = null;
    }

    setLocalStream(null);
    setRemoteStream(null);
    setIsMicMuted(false);
    setIsVideoOff(false);

    if (reasonMessage) {
      setErrorNotice(reasonMessage);
      setCallUiState('ENDED');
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
  }, []);

  // Send ICE candidate to peer via STOMP
  const handleLocalIceCandidate = useCallback((candidate) => {
    if (!activeCall) return;
    wsService.send('/app/call.ice', {
      callUuid: activeCall.callUuid,
      type: 'ICE_CANDIDATE',
      payload: candidate,
    });
  }, [activeCall]);

  // Handle remote track received
  const handleRemoteStream = useCallback((stream) => {
    setRemoteStream(stream);
  }, []);

  // Handle ICE connection state changes
  const handleConnectionStateChange = useCallback((state) => {
    console.info('WebRTC connection state changed:', state);
    if (state === 'connected' || state === 'completed') {
      setCallUiState('CONNECTED');
      setNetworkQuality('excellent');
      if (activeCall) {
        wsService.send('/app/call.connected', {
          callUuid: activeCall.callUuid,
          type: 'CONNECTED',
        });
      }
    } else if (state === 'disconnected') {
      setCallUiState('RECONNECTING');
      setNetworkQuality('poor');
    } else if (state === 'failed') {
      setNetworkQuality('poor');
      teardownCall('Network connection failed. Call ended.');
    }
  }, [activeCall, teardownCall]);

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

  // Handle Incoming STOMP Signaling Events
  const handleSignalingEvent = useCallback(async (event) => {
    if (!event || !event.type) return;
    console.info('STOMP Call Event received:', event.type, event);

    switch (event.type) {
      case 'CALL_INCOMING': {
        // Only accept if currently IDLE
        if (callUiState !== 'IDLE') {
          // Send busy message back to caller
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
        setCallUiState('INCOMING_RINGING');
        break;
      }

      case 'CALL_RINGING': {
        if (activeCall && activeCall.callUuid === event.callUuid) {
          setCallUiState('OUTGOING_RINGING');
        }
        break;
      }

      case 'CALL_ACCEPTED': {
        // Caller receives this -> generate offer and send to receiver
        if (callRole === 'caller' && activeCall && activeCall.callUuid === event.callUuid) {
          setCallUiState('CONNECTING');
          const rtc = getOrCreateWebRTC();
          try {
            const offer = await rtc.createOffer();
            wsService.send('/app/call.offer', {
              callUuid: activeCall.callUuid,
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
        // Receiver receives offer -> set remote description and send answer
        if (callRole === 'receiver' && activeCall && activeCall.callUuid === event.callUuid) {
          setCallUiState('CONNECTING');
          const rtc = getOrCreateWebRTC();
          try {
            const answer = await rtc.handleOffer(event.payload);
            wsService.send('/app/call.answer', {
              callUuid: activeCall.callUuid,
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
        // Caller receives answer -> set remote description
        if (callRole === 'caller' && activeCall && activeCall.callUuid === event.callUuid) {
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
        if (activeCall && activeCall.callUuid === event.callUuid) {
          const rtc = getOrCreateWebRTC();
          await rtc.addIceCandidate(event.payload);
        }
        break;
      }

      case 'CALL_CONNECTED': {
        if (activeCall && activeCall.callUuid === event.callUuid) {
          setCallUiState('CONNECTED');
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
        teardownCall('Call ended.');
        break;
      }

      default:
        console.debug('Unhandled call event type:', event.type);
    }
  }, [callUiState, callRole, activeCall, getOrCreateWebRTC, teardownCall]);

  // Subscribe to user-specific call signaling queue
  useEffect(() => {
    if (!user || !user.id || !token) return;

    let sub1 = null;
    let sub2 = null;

    const setupSubscriptions = () => {
      // 1. Topic destination per user ID: /topic/user.{id}.call
      sub1 = wsService.subscribe(`/topic/user.${user.id}.call`, handleSignalingEvent);

      // 2. Standard STOMP user queue: /user/queue/call
      sub2 = wsService.subscribe('/user/queue/call', handleSignalingEvent);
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
  }, [user, token, handleSignalingEvent]);

  // Actions for User interaction
  const startCall = async (matchId, callType = 'AUDIO') => {
    if (callUiState !== 'IDLE') {
      toast.warning('You already have an active call in progress.');
      return false;
    }

    try {
      const rtc = getOrCreateWebRTC();

      // Request media permissions early before signaling
      let streamInfo;
      try {
        streamInfo = await rtc.acquireLocalStream(callType);
        setLocalStream(streamInfo.stream);
        if (!streamInfo.videoAvailable && callType === 'VIDEO') {
          toast.info('Camera unavailable. Continuing with audio call.');
        }
      } catch (mediaErr) {
        toast.error('Microphone access is required to place a call.');
        return false;
      }

      // Initialize peer connection
      rtc.initPeerConnection();

      // Call backend initiate API
      const res = await callApi.initiateCall(matchId, callType);
      if (res.success && res.data) {
        setActiveCall(res.data);
        setCallRole('caller');
        setCallUiState('OUTGOING_RINGING');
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

    try {
      const rtc = getOrCreateWebRTC();

      // Acquire media tracks
      let streamInfo;
      try {
        streamInfo = await rtc.acquireLocalStream(activeCall.callType);
        setLocalStream(streamInfo.stream);
      } catch (mediaErr) {
        toast.error('Microphone access is required to accept this call.');
        await callApi.rejectCall(activeCall.callUuid, 'Microphone permission denied');
        teardownCall('Microphone permission required.');
        return;
      }

      rtc.initPeerConnection();
      setCallUiState('CONNECTING');

      const res = await callApi.acceptCall(activeCall.callUuid);
      if (res.success) {
        setActiveCall((prev) => ({ ...prev, status: 'ACCEPTED' }));
      } else {
        teardownCall(res.message || 'Call acceptance failed.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to accept call.');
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
