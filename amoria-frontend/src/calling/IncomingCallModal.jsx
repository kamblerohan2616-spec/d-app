import React from 'react';
import { Phone, Video, PhoneOff, MessageSquare, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const IncomingCallModal = ({
  call,
  onAccept,
  onDecline,
}) => {
  const navigate = useNavigate();

  if (!call) return null;

  const isVideo = call.callType === 'VIDEO';
  const callerName = call.callerName || 'Matched Member';
  const photoUrl = call.callerPhotoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';

  const handleMessageInstead = () => {
    onDecline('Messaged instead');
    if (call.matchId) {
      navigate('/messages/' + call.matchId);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="incoming-call-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(28, 32, 36, 0.45)',
        backdropFilter: 'blur(6px)',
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
          padding: '36px 28px',
          boxShadow: '0 24px 60px rgba(28, 32, 36, 0.16)',
          border: '1px solid var(--color-border)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle decorative top accent bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: isVideo
              ? 'linear-gradient(90deg, var(--color-primary), var(--color-accent-gold))'
              : 'linear-gradient(90deg, var(--color-accent-gold), var(--color-primary))',
          }}
        />

        {/* Pulse animated avatar */}
        <div
          style={{
            position: 'relative',
            width: '110px',
            height: '110px',
            margin: '0 auto 20px auto',
          }}
        >
          {/* Animated halo rings */}
          <div
            style={{
              position: 'absolute',
              inset: '-8px',
              borderRadius: 'var(--radius-full)',
              border: '2px solid rgba(197, 160, 89, 0.4)',
              animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: '-18px',
              borderRadius: 'var(--radius-full)',
              border: '1.5px solid rgba(184, 50, 79, 0.2)',
              animation: 'ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite',
            }}
          />
          <img
            src={photoUrl}
            alt={callerName}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 'var(--radius-full)',
              objectFit: 'cover',
              position: 'relative',
              border: '3px solid #FFFFFF',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.12)',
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
              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            }}
          >
            {isVideo ? <Video size={16} /> : <Phone size={16} />}
          </div>
        </div>

        {/* Caller Info */}
        <h3
          id="incoming-call-title"
          style={{
            fontFamily: 'var(--font-family-brand)',
            fontSize: '22px',
            fontWeight: '700',
            color: 'var(--color-text-primary)',
            margin: '0 0 6px 0',
          }}
        >
          {callerName}
        </h3>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-accent-gold-soft)',
            color: 'var(--color-accent-gold-text)',
            fontSize: '12.5px',
            fontWeight: '600',
            marginBottom: '28px',
            border: '1px solid var(--color-accent-gold-border)',
          }}
        >
          <ShieldCheck size={14} />
          <span>{isVideo ? 'Incoming Video Call' : 'Incoming Audio Call'}</span>
        </div>

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '24px',
            marginBottom: '20px',
          }}
        >
          {/* Decline Button */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={() => onDecline('Declined by recipient')}
              aria-label="Decline call"
              style={{
                width: '60px',
                height: '60px',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--color-danger)',
                color: '#FFFFFF',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 6px 18px rgba(197, 48, 48, 0.35)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.06)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <PhoneOff size={24} />
            </button>
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: '500' }}>
              Decline
            </span>
          </div>

          {/* Accept Button */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={onAccept}
              aria-label="Accept call"
              style={{
                width: '64px',
                height: '64px',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--color-success)',
                color: '#FFFFFF',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 6px 18px rgba(38, 122, 73, 0.35)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.06)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              {isVideo ? <Video size={28} /> : <Phone size={28} />}
            </button>
            <span style={{ fontSize: '12px', color: 'var(--color-success)', fontWeight: '600' }}>
              Accept
            </span>
          </div>
        </div>

        {/* Message Instead Option */}
        <button
          type="button"
          onClick={handleMessageInstead}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--color-text-tertiary)',
            fontSize: '13px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            padding: '6px 10px',
            borderRadius: 'var(--radius-sm)',
            transition: 'color 0.2s ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--color-primary)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--color-text-tertiary)'; }}
        >
          <MessageSquare size={14} />
          <span>Message instead</span>
        </button>
      </div>
    </div>
  );
};

export default IncomingCallModal;
