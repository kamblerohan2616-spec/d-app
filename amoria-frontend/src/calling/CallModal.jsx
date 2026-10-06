import React from 'react';
import { useCall } from './CallContext';
import IncomingCallModal from './IncomingCallModal';
import OutgoingCallScreen from './OutgoingCallScreen';
import ActiveVideoCall from './ActiveVideoCall';
import ActiveAudioCall from './ActiveAudioCall';

export const CallModal = () => {
  const {
    activeCall,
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
    acceptIncomingCall,
    declineIncomingCall,
    cancelOutgoingCall,
    endCurrentCall,
    toggleMic,
    toggleCamera,
    toggleSpeaker,
  } = useCall();

  if (callUiState === 'IDLE') {
    return null;
  }

  if (callUiState === 'INCOMING_RINGING') {
    return (
      <IncomingCallModal
        call={activeCall}
        onAccept={acceptIncomingCall}
        onDecline={declineIncomingCall}
      />
    );
  }

  if (callUiState === 'OUTGOING_RINGING') {
    return (
      <OutgoingCallScreen
        call={activeCall}
        uiState="OUTGOING_RINGING"
        onCancel={cancelOutgoingCall}
      />
    );
  }

  if (callUiState === 'CONNECTING' || callUiState === 'CONNECTED' || callUiState === 'RECONNECTING') {
    const isVideo = activeCall?.callType === 'VIDEO' && isVideoAvailable;
    if (isVideo) {
      return (
        <ActiveVideoCall
          call={activeCall}
          localStream={localStream}
          remoteStream={remoteStream}
          isMicMuted={isMicMuted}
          isVideoOff={isVideoOff}
          isVideoAvailable={isVideoAvailable}
          isSpeakerOn={isSpeakerOn}
          networkQuality={networkQuality}
          durationSeconds={callDuration}
          onToggleMic={toggleMic}
          onToggleCamera={toggleCamera}
          onToggleSpeaker={toggleSpeaker}
          onEndCall={() => endCurrentCall('Call ended by user')}
        />
      );
    } else {
      return (
        <ActiveAudioCall
          call={activeCall}
          remoteStream={remoteStream}
          isMicMuted={isMicMuted}
          isSpeakerOn={isSpeakerOn}
          networkQuality={networkQuality}
          durationSeconds={callDuration}
          onToggleMic={toggleMic}
          onToggleSpeaker={toggleSpeaker}
          onEndCall={() => endCurrentCall('Call ended by user')}
        />
      );
    }
  }

  if (callUiState === 'ENDED') {
    return (
      <div
        role="alert"
        style={{
          position: 'fixed',
          top: '28px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10000,
          backgroundColor: '#FFFFFF',
          padding: '14px 24px',
          borderRadius: 'var(--radius-full)',
          boxShadow: '0 10px 30px rgba(28, 32, 36, 0.14)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontFamily: 'var(--font-family-brand)',
          fontSize: '14px',
          fontWeight: '600',
          color: 'var(--color-text-primary)',
          animation: 'fadeIn 0.2s ease',
        }}
      >
        <div
          style={{
            width: '8px',
            height: '8px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-primary)',
          }}
        />
        <span>{errorNotice || 'Call ended.'}</span>
      </div>
    );
  }

  return null;
};

export default CallModal;
