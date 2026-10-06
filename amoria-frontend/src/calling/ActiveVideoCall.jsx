import React, { useRef, useEffect, useState } from 'react';
import { Wifi, ShieldCheck, User } from 'lucide-react';
import CallControls from './CallControls';
import { applyAudioOutput } from './WebRTCService';

export const ActiveVideoCall = ({
  call,
  localStream,
  remoteStream,
  isMicMuted,
  isVideoOff,
  isVideoAvailable = true,
  isSpeakerOn,
  networkQuality = 'excellent',
  durationSeconds = 0,
  onToggleMic,
  onToggleCamera,
  onToggleSpeaker,
  onEndCall,
}) => {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  // Draggable / corner position for local preview (0: top-right, 1: bottom-right, 2: bottom-left, 3: top-left)
  const [cornerPosition, setCornerPosition] = useState(0);

  // Attach local stream
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  // Attach remote stream and handle autoplay policies
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
      const playPromise = remoteVideoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.debug('Autoplay policy caught for video:', err?.message);
        });
      }
      applyAudioOutput(remoteVideoRef.current, isSpeakerOn);
    }
  }, [remoteStream, isSpeakerOn]);

  // Handle speaker toggle
  useEffect(() => {
    if (remoteVideoRef.current) {
      applyAudioOutput(remoteVideoRef.current, isSpeakerOn);
    }
  }, [isSpeakerOn]);

  const partnerName = call?.isCaller
    ? call?.receiverName || 'Partner'
    : call?.callerName || 'Partner';
  const partnerPhoto = call?.isCaller
    ? call?.receiverPhotoUrl
    : call?.callerPhotoUrl;

  const formatDuration = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const cyclePreviewCorner = () => {
    setCornerPosition((prev) => (prev + 1) % 4);
  };

  const cornerStyles = [
    { top: '24px', right: '24px' },   // top-right
    { bottom: '110px', right: '24px' }, // bottom-right
    { bottom: '110px', left: '24px' },  // bottom-left
    { top: '24px', left: '24px' },    // top-left
  ][cornerPosition];

  const hasRemoteVideo = remoteStream && remoteStream.getVideoTracks().some((t) => t.enabled && t.readyState === 'live');

  return (
    <div
      role="region"
      aria-label="Active Video Call"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9998,
        backgroundColor: '#F8F6F0',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Top Floating Status Bar */}
      <div
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          right: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 50,
          pointerEvents: 'none',
        }}
      >
        {/* Partner Name & Timer */}
        <div
          style={{
            pointerEvents: 'auto',
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-success)',
              boxShadow: '0 0 8px var(--color-success)',
            }}
          />
          <span style={{ fontWeight: '700', fontSize: '13.5px', color: 'var(--color-text-primary)' }}>
            {partnerName}
          </span>
          <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', fontFamily: 'monospace' }}>
            {formatDuration(durationSeconds)}
          </span>
        </div>

        {/* Quality & Security Badge */}
        <div
          style={{
            pointerEvents: 'auto',
            padding: '6px 12px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11.5px',
            color: 'var(--color-accent-gold-text)',
            fontWeight: '600',
          }}
        >
          <ShieldCheck size={14} color="var(--color-accent-gold)" />
          <span>Encrypted P2P</span>
          <Wifi size={13} color="var(--color-success)" style={{ marginLeft: '4px' }} />
        </div>
      </div>

      {/* Main Remote Video Area */}
      <div
        style={{
          flex: 1,
          position: 'relative',
          width: '100%',
          height: '100%',
          backgroundColor: '#EDEAE3',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: hasRemoteVideo ? 'block' : 'none',
          }}
        />

        {/* Fallback avatar if remote video is inactive or loading */}
        {!hasRemoteVideo && (
          <div
            style={{
              textAlign: 'center',
              padding: '24px',
              animation: 'fadeIn 0.3s ease',
            }}
          >
            <div
              style={{
                width: '120px',
                height: '120px',
                borderRadius: 'var(--radius-full)',
                margin: '0 auto 16px auto',
                border: '4px solid #FFFFFF',
                boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                overflow: 'hidden',
                backgroundColor: 'var(--color-surface)',
              }}
            >
              {partnerPhoto ? (
                <img
                  src={partnerPhoto}
                  alt={partnerName}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <User size={60} style={{ margin: '30px auto', color: 'var(--color-text-tertiary)' }} />
              )}
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
              {partnerName}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Connected · Camera paused
            </p>
          </div>
        )}

        {/* Floating Movable Local Preview Window */}
        <div
          onClick={cyclePreviewCorner}
          title="Click to move preview"
          style={{
            position: 'absolute',
            ...cornerStyles,
            width: '130px',
            height: '180px',
            borderRadius: '16px',
            overflow: 'hidden',
            backgroundColor: '#1C2024',
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            border: '2px solid rgba(255, 255, 255, 0.9)',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            zIndex: 60,
          }}
        >
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: 'scaleX(-1)', // Mirror preview
              display: isVideoOff ? 'none' : 'block',
            }}
          />
          {isVideoOff && (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--color-surface-dim)',
                color: 'var(--color-text-secondary)',
                fontSize: '11px',
                fontWeight: '600',
              }}
            >
              <span>Camera Off</span>
            </div>
          )}
          <span
            style={{
              position: 'absolute',
              bottom: '6px',
              left: '8px',
              fontSize: '10px',
              color: '#FFFFFF',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              padding: '2px 6px',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            You
          </span>
        </div>
      </div>

      {/* Floating Bottom Controls */}
      <div
        style={{
          position: 'absolute',
          bottom: '24px',
          left: 0,
          right: 0,
          zIndex: 50,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <CallControls
          callType="VIDEO"
          isVideoAvailable={isVideoAvailable}
          isMicMuted={isMicMuted}
          isVideoOff={isVideoOff}
          isSpeakerOn={isSpeakerOn}
          onToggleMic={onToggleMic}
          onToggleCamera={onToggleCamera}
          onToggleSpeaker={onToggleSpeaker}
          onEndCall={onEndCall}
        />
      </div>
    </div>
  );
};

export default ActiveVideoCall;
