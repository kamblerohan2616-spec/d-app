import React, { useRef, useEffect } from 'react';
import { ShieldCheck, Wifi, User, Activity } from 'lucide-react';
import CallControls from './CallControls';
import { applyAudioOutput } from './WebRTCService';

export const ActiveAudioCall = ({
  call,
  remoteStream,
  isMicMuted,
  isSpeakerOn,
  networkQuality = 'excellent',
  durationSeconds = 0,
  onToggleMic,
  onToggleSpeaker,
  onEndCall,
}) => {
  const remoteAudioRef = useRef(null);

  // Attach remote audio track and handle autoplay policies
  useEffect(() => {
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
      const playPromise = remoteAudioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.debug('Autoplay policy caught for audio:', err?.message);
        });
      }
      applyAudioOutput(remoteAudioRef.current, isSpeakerOn);
    }
  }, [remoteStream, isSpeakerOn]);

  // Handle speaker toggle
  useEffect(() => {
    if (remoteAudioRef.current) {
      applyAudioOutput(remoteAudioRef.current, isSpeakerOn);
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

  return (
    <div
      role="region"
      aria-label="Active Audio Call"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9998,
        backgroundColor: 'var(--color-canvas)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '36px 20px',
        overflow: 'hidden',
      }}
    >
      {/* Hidden audio element for remote voice playback */}
      <audio ref={remoteAudioRef} autoPlay playsInline />

      {/* Top Header Information */}
      <div
        style={{
          width: '100%',
          maxWidth: '540px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 20px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
          border: '1px solid var(--color-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-success)',
              boxShadow: '0 0 6px var(--color-success)',
            }}
          />
          <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
            Encrypted Audio Call
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldCheck size={14} color="var(--color-accent-gold)" />
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: '600' }}>
            HD Quality
          </span>
          <Wifi size={13} color="var(--color-success)" style={{ marginLeft: '4px' }} />
        </div>
      </div>

      {/* Center Persona Card with Subtle Audio Waves */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        {/* Animated concentric soft halo pulses */}
        <div
          style={{
            position: 'relative',
            width: '160px',
            height: '160px',
            margin: '0 auto 28px auto',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '-16px',
              borderRadius: 'var(--radius-full)',
              border: '2px solid rgba(197, 160, 89, 0.3)',
              animation: 'ping 3s cubic-bezier(0, 0, 0.2, 1) infinite',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: '-32px',
              borderRadius: 'var(--radius-full)',
              border: '1.5px solid rgba(184, 50, 79, 0.15)',
              animation: 'ping 4s cubic-bezier(0, 0, 0.2, 1) infinite',
            }}
          />

          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 'var(--radius-full)',
              overflow: 'hidden',
              border: '4px solid #FFFFFF',
              boxShadow: '0 16px 40px rgba(184, 50, 79, 0.15)',
              backgroundColor: '#FFFFFF',
              position: 'relative',
            }}
          >
            {partnerPhoto ? (
              <img
                src={partnerPhoto}
                alt={partnerName}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <User size={80} style={{ margin: '40px auto', color: 'var(--color-text-tertiary)' }} />
            )}
          </div>
        </div>

        {/* Partner Name & Subtitle */}
        <h2
          style={{
            fontFamily: 'var(--font-family-brand)',
            fontSize: '26px',
            fontWeight: '700',
            color: 'var(--color-text-primary)',
            margin: '0 0 6px 0',
          }}
        >
          {partnerName}
        </h2>

        {/* Animated speaking wave indication */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-accent-gold-soft)',
            color: 'var(--color-accent-gold-text)',
            fontSize: '13px',
            fontWeight: '600',
            marginBottom: '16px',
            border: '1px solid var(--color-accent-gold-border)',
          }}
        >
          <Activity size={15} className="animate-pulse" />
          <span>Connected · P2P Audio Active</span>
        </div>

        {/* Call Timer */}
        <div
          style={{
            fontFamily: 'var(--font-family-body)',
            fontSize: '18px',
            fontWeight: '600',
            color: 'var(--color-text-secondary)',
            letterSpacing: '1px',
          }}
        >
          {formatDuration(durationSeconds)}
        </div>
      </div>

      {/* Bottom Call Controls */}
      <div style={{ width: '100%', maxWidth: '420px', display: 'flex', justifyContent: 'center' }}>
        <CallControls
          callType="AUDIO"
          isMicMuted={isMicMuted}
          isVideoOff={true}
          isSpeakerOn={isSpeakerOn}
          onToggleMic={onToggleMic}
          onToggleSpeaker={onToggleSpeaker}
          onEndCall={onEndCall}
        />
      </div>
    </div>
  );
};

export default ActiveAudioCall;
