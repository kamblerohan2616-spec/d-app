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
        gap: '18px',
        padding: '14px 26px',
        borderRadius: '28px',
        backgroundColor: 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 12px 40px rgba(28, 32, 36, 0.22)',
        border: '1.5px solid rgba(255, 255, 255, 0.8)',
        zIndex: 100,
        margin: '0 auto',
        maxWidth: 'fit-content',
      }}
    >
      {/* Microphone Toggle */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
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
            backgroundColor: isMicMuted ? 'var(--color-danger-soft)' : '#F8F9FA',
            color: isMicMuted ? 'var(--color-danger)' : 'var(--color-text-primary)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
          }}
        >
          {isMicMuted ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        <span style={{ fontSize: '11px', fontWeight: '600', color: isMicMuted ? 'var(--color-danger)' : 'var(--color-text-secondary)', userSelect: 'none' }}>
          {isMicMuted ? 'Unmute' : 'Mute'}
        </span>
      </div>

      {/* Camera Toggle (Video calls only) */}
      {isVideo && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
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
              backgroundColor: isVideoOff ? 'var(--color-warning-soft)' : '#F8F9FA',
              color: isVideoOff ? 'var(--color-warning)' : 'var(--color-text-primary)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
            }}
          >
            {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
          </button>
          <span style={{ fontSize: '11px', fontWeight: '600', color: isVideoOff ? 'var(--color-warning)' : 'var(--color-text-secondary)', userSelect: 'none' }}>
            {isVideoOff ? 'Start Video' : 'Stop Video'}
          </span>
        </div>
      )}

      {/* Speaker Toggle */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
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
            border: !isSpeakerOn ? '1.5px solid var(--color-border)' : '1px solid var(--color-border)',
            backgroundColor: !isSpeakerOn ? 'var(--color-surface-dim)' : '#F8F9FA',
            color: !isSpeakerOn ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
          }}
        >
          {isSpeakerOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
        <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--color-text-secondary)', userSelect: 'none' }}>
          {isSpeakerOn ? 'Speaker' : 'Muted'}
        </span>
      </div>

      {/* End Call Button */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
        <button
          type="button"
          onClick={onEndCall}
          aria-label="End call"
          title="End call"
          style={{
            width: '52px',
            height: '52px',
            borderRadius: 'var(--radius-full)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            backgroundColor: 'var(--color-danger)',
            color: '#FFFFFF',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(197, 48, 48, 0.45)',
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
        <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-danger)', userSelect: 'none' }}>
          End Call
        </span>
      </div>
    </div>
  );
};

export default CallControls;
