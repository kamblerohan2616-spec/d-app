import React from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  PhoneOff,
} from 'lucide-react';

export const CallControls = ({
  callType = 'AUDIO',
  isVideoAvailable = true,
  isMicMuted = false,
  isVideoOff = false,
  isSpeakerOn = true,
  onToggleMic,
  onToggleCamera,
  onToggleSpeaker,
  onEndCall,
}) => {
  const isVideo = callType === 'VIDEO' && isVideoAvailable;

  return (
    <div
      role="region"
      aria-label="Call controls"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        padding: '14px 24px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 8px 30px rgba(28, 32, 36, 0.12)',
        border: '1px solid var(--color-border)',
        zIndex: 100,
        margin: '0 auto',
        maxWidth: 'fit-content',
      }}
    >
      {/* Microphone Toggle */}
      <button
        type="button"
        onClick={onToggleMic}
        aria-label={isMicMuted ? 'Unmute microphone' : 'Mute microphone'}
        title={isMicMuted ? 'Unmute microphone' : 'Mute microphone'}
        style={{
          width: '48px',
          height: '48px',
          borderRadius: 'var(--radius-full)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: isMicMuted ? '1.5px solid var(--color-danger-border)' : '1px solid var(--color-border)',
          backgroundColor: isMicMuted ? 'var(--color-danger-soft)' : 'var(--color-canvas)',
          color: isMicMuted ? 'var(--color-danger)' : 'var(--color-text-primary)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
      >
        {isMicMuted ? <MicOff size={20} /> : <Mic size={20} />}
      </button>

      {/* Camera Toggle (Video calls only) */}
      {isVideo && (
        <button
          type="button"
          onClick={onToggleCamera}
          aria-label={isVideoOff ? 'Turn on camera' : 'Turn off camera'}
          title={isVideoOff ? 'Turn on camera' : 'Turn off camera'}
          style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-full)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: isVideoOff ? '1.5px solid var(--color-warning-border)' : '1px solid var(--color-border)',
            backgroundColor: isVideoOff ? 'var(--color-warning-soft)' : 'var(--color-canvas)',
            color: isVideoOff ? 'var(--color-warning)' : 'var(--color-text-primary)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
        </button>
      )}

      {/* Speaker Toggle */}
      <button
        type="button"
        onClick={onToggleSpeaker}
        aria-label={isSpeakerOn ? 'Mute speaker' : 'Enable speaker'}
        title={isSpeakerOn ? 'Mute speaker' : 'Enable speaker'}
        style={{
          width: '48px',
          height: '48px',
          borderRadius: 'var(--radius-full)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-canvas)',
          color: 'var(--color-text-primary)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
      >
        {isSpeakerOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
      </button>

      {/* End Call Button */}
      <button
        type="button"
        onClick={onEndCall}
        aria-label="End call"
        title="End call"
        style={{
          width: '54px',
          height: '54px',
          borderRadius: 'var(--radius-full)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: 'none',
          backgroundColor: 'var(--color-danger)',
          color: '#FFFFFF',
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(197, 48, 48, 0.38)',
          transition: 'all var(--transition-base)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--color-danger-hover)';
          e.currentTarget.style.transform = 'scale(1.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--color-danger)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
        className="btn-press"
      >
        <PhoneOff size={22} />
      </button>
    </div>
  );
};

export default CallControls;
