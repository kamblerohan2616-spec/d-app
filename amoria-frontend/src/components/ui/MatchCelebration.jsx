import React, { useEffect } from 'react';
import { Heart, MessageCircle, Sparkles, X } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { CompatibilityBadge } from './Badges';

export const MatchCelebration = ({
  isOpen,
  onClose,
  currentUser,
  matchedUser,
  matchId,
  compatibilityScore,
  onStartChat,
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !matchedUser) return null;

  const currentPhoto = currentUser?.primaryPhotoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';
  const partnerPhoto = matchedUser?.primaryPhotoUrl || matchedUser?.photoUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200';
  const partnerName = matchedUser?.firstName ? (matchedUser.firstName + ' ' + (matchedUser.lastName || '')).trim() : matchedUser?.name || 'Member';

  // Decorative floating particles
  const particles = [
    { emoji: '❤️', top: '15%', left: '12%', delay: '0s', size: '20px' },
    { emoji: '✨', top: '22%', right: '14%', delay: '0.4s', size: '22px' },
    { emoji: '💕', bottom: '26%', left: '16%', delay: '0.8s', size: '18px' },
    { emoji: '💖', bottom: '30%', right: '18%', delay: '0.2s', size: '20px' },
    { emoji: '✨', top: '48%', left: '8%', delay: '0.6s', size: '16px' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-celebration-title"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(28, 32, 36, 0.65)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        zIndex: 'var(--z-modal)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        animation: 'fadeIn var(--transition-fast)',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-2xl)',
          padding: '40px 32px 32px 32px',
          boxShadow: 'var(--shadow-modal)',
          border: '1.5px solid var(--color-border)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          animation: 'matchCelebrationEntrance 500ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        }}
      >
        {/* Subtle decorative romantic background gradient */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '170px',
            background: 'var(--gradient-romantic-subtle)',
            zIndex: 0,
            borderBottom: '1px solid rgba(184, 50, 79, 0.08)',
          }}
        />

        {/* Floating Particles */}
        {particles.map((p, i) => (
          <span
            key={i}
            style={{
              position: 'absolute',
              top: p.top,
              left: p.left,
              right: p.right,
              bottom: p.bottom,
              fontSize: p.size,
              zIndex: 1,
              animation: 'floatParticle 2.8s infinite ease-in-out',
              animationDelay: p.delay,
              pointerEvents: 'none',
            }}
          >
            {p.emoji}
          </span>
        ))}

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close match celebration"
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            width: '34px',
            height: '34px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-tertiary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 10,
            transition: 'all var(--transition-fast)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--color-text-primary)';
            e.currentTarget.style.transform = 'scale(1.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--color-text-tertiary)';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <X size={18} />
        </button>

        {/* Content container */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          {/* Header Tag */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: '#FFFFFF',
              boxShadow: 'var(--shadow-subtle)',
              border: '1px solid var(--color-border-romantic)',
              marginBottom: '20px',
            }}
          >
            <Sparkles size={14} color="var(--color-primary)" />
            <span
              style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '11.5px',
                fontWeight: '700',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--color-primary)',
              }}
            >
              Mutual Connection
            </span>
          </div>

          {/* Overlapping Connected Avatars */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '26px',
              height: '100px',
            }}
          >
            {/* User Avatar */}
            <div
              style={{
                width: '88px',
                height: '88px',
                borderRadius: 'var(--radius-full)',
                border: '4px solid #FFFFFF',
                boxShadow: 'var(--shadow-float)',
                overflow: 'hidden',
                marginRight: '-18px',
                position: 'relative',
                zIndex: 2,
                backgroundColor: 'var(--color-canvas)',
              }}
            >
              <img
                src={currentPhoto}
                alt="You"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            {/* Heart Seal in between */}
            <div
              style={{
                position: 'absolute',
                zIndex: 4,
                width: '42px',
                height: '42px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--gradient-romantic)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(184, 50, 79, 0.45)',
                border: '3px solid #FFFFFF',
                animation: 'heartBurst 600ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
              }}
            >
              <Heart size={20} fill="#FFFFFF" color="#FFFFFF" />
            </div>

            {/* Matched Avatar */}
            <div
              style={{
                width: '88px',
                height: '88px',
                borderRadius: 'var(--radius-full)',
                border: '4px solid #FFFFFF',
                boxShadow: 'var(--shadow-float)',
                overflow: 'hidden',
                marginLeft: '-18px',
                position: 'relative',
                zIndex: 3,
                backgroundColor: 'var(--color-canvas)',
              }}
            >
              <img
                src={partnerPhoto}
                alt={partnerName}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>

          {/* Heading */}
          <h2
            id="match-celebration-title"
            style={{
              fontFamily: 'var(--font-family-brand)',
              fontSize: '25px',
              fontWeight: '800',
              letterSpacing: '-0.02em',
              color: 'var(--color-text-primary)',
              marginBottom: '8px',
            }}
          >
            It’s a Match<span style={{ color: 'var(--color-primary)' }}>!</span>
          </h2>

          <p
            style={{
              fontFamily: 'var(--font-family-body)',
              fontSize: '14.5px',
              color: 'var(--color-text-secondary)',
              lineHeight: 1.5,
              marginBottom: '20px',
              padding: '0 12px',
            }}
          >
            You and <strong style={{ color: 'var(--color-text-primary)' }}>{partnerName}</strong> have expressed mutual interest. Start the conversation with an intentional icebreaker.
          </p>

          {compatibilityScore && (
            <div style={{ display: 'inline-flex', marginBottom: '24px' }}>
              <CompatibilityBadge score={compatibilityScore} />
            </div>
          )}

          {/* Action CTAs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <PrimaryButton
              fullWidth
              size="lg"
              icon={MessageCircle}
              onClick={() => {
                onClose();
                if (onStartChat) onStartChat(matchId, matchedUser);
              }}
              style={{
                background: 'var(--gradient-romantic)',
                boxShadow: 'var(--shadow-romantic)',
              }}
            >
              Send High-Signal Message
            </PrimaryButton>

            <SecondaryButton
              fullWidth
              size="md"
              onClick={onClose}
              style={{ backgroundColor: 'var(--color-surface-subtle)' }}
            >
              Keep Reviewing Profiles
            </SecondaryButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchCelebration;
