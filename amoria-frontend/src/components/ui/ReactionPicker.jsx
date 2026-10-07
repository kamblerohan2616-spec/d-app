import React from 'react';

export const EMOJI_REACTIONS = [
  { emoji: '❤️', label: 'Heart' },
  { emoji: '💕', label: 'Double Heart' },
  { emoji: '✨', label: 'Sparkles' },
  { emoji: '🥰', label: 'Adore' },
  { emoji: '😍', label: 'Love Eyes' },
  { emoji: '🔥', label: 'Attraction' },
  { emoji: '💌', label: 'Love Note' },
  { emoji: '🎉', label: 'Celebrate' },
];

export const ReactionPicker = ({
  onSelect,
  onClose,
  position = 'top', // 'top' | 'bottom'
  className = '',
  style = {},
}) => {
  return (
    <>
      {onClose && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-dropdown)' }}
        />
      )}
      <div
        role="menu"
        aria-label="Reaction picker"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'absolute',
          [position === 'top' ? 'bottom' : 'top']: 'calc(100% + 8px)',
          left: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '6px 10px',
          backgroundColor: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: 'var(--radius-full)',
          border: '1.5px solid var(--color-border)',
          boxShadow: 'var(--shadow-float)',
          zIndex: 'calc(var(--z-dropdown) + 1)',
          animation: 'reactionPop 240ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
          ...style,
        }}
        className={className}
      >
        {EMOJI_REACTIONS.map(({ emoji, label }) => (
          <button
            key={emoji}
            type="button"
            title={label}
            aria-label={label}
            onClick={() => onSelect(emoji)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              lineHeight: 1,
              padding: '6px 7px',
              borderRadius: 'var(--radius-full)',
              cursor: 'pointer',
              transition: 'transform var(--transition-fast), background-color var(--transition-fast)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.32) translateY(-2px)';
              e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1) translateY(0)';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            {emoji}
          </button>
        ))}
      </div>
    </>
  );
};

export default ReactionPicker;
