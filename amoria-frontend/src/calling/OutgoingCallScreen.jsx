import React from 'react';
import { Phone, Video, PhoneOff, Sparkles } from 'lucide-react';

export const OutgoingCallScreen = ({
  call,
  uiState = 'OUTGOING_RINGING',
  onCancel,
}) => {
  if (!call) return null;

  const isVideo = call.callType === 'VIDEO';
  const recipientName = call.receiverName || 'Matched Member';
  const photoUrl = call.receiverPhotoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';

  const statusLabel =
    uiState === 'CONNECTING'
      ? 'Connecting encrypted channel...'
      : uiState === 'RECONNECTING'
      ? 'Reconnecting...'
      : isVideo
      ? 'Ringing video call...'
      : 'Ringing audio call...';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Outgoing call in progress"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(28, 32, 36, 0.50)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn 0.25s ease',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#FFFFFF',
          borderRadius: '24px',
          padding: '40px 28px',
          boxShadow: '0 24px 60px rgba(28, 32, 36, 0.16)',
          border: '1px solid var(--color-border)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative subtle border top */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            backgroundColor: 'var(--color-accent-gold)',
          }}
        />

        {/* Pulse animated avatar */}
        <div
          style={{
            position: 'relative',
            width: '110px',
            height: '110px',
            margin: '0 auto 24px auto',
          }}
        >
          {/* Animated halo pulses */}
          <div
            style={{
              position: 'absolute',
              inset: '-10px',
              borderRadius: 'var(--radius-full)',
              border: '2px solid rgba(197, 160, 89, 0.45)',
              animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
            }}
          />
          <img
            src={photoUrl}
            alt={recipientName}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 'var(--radius-full)',
              objectFit: 'cover',
              position: 'relative',
              border: '3px solid #FFFFFF',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.10)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '4px',
              right: '4px',
              width: '30px',
              height: '30px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #FFFFFF',
            }}
          >
            {isVideo ? <Video size={16} /> : <Phone size={16} />}
          </div>
        </div>

        {/* Name */}
        <h3
          style={{
            fontFamily: 'var(--font-family-brand)',
            fontSize: '22px',
            fontWeight: '700',
            color: 'var(--color-text-primary)',
            margin: '0 0 6px 0',
          }}
        >
          {recipientName}
        </h3>

        {/* Animated Calling Status */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-accent-gold-soft)',
            color: 'var(--color-accent-gold-text)',
            fontSize: '13px',
            fontWeight: '600',
            marginBottom: '36px',
            border: '1px solid var(--color-accent-gold-border)',
          }}
        >
          <Sparkles size={14} className="animate-spin" />
          <span>{statusLabel}</span>
        </div>

        {/* Cancel Action */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel call"
            style={{
              width: '58px',
              height: '58px',
              borderRadius: 'var(--radius-full)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 6px 20px rgba(184, 50, 79, 0.35)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-primary-hover)';
              e.currentTarget.style.transform = 'scale(1.06)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-primary)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <PhoneOff size={24} />
          </button>
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: '500' }}>
            Cancel
          </span>
        </div>
      </div>
    </div>
  );
};

export default OutgoingCallScreen;
