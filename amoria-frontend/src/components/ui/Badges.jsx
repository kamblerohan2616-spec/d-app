import React from 'react';
import { ShieldCheck, Sparkles, Check } from 'lucide-react';

export const Badge = ({
  children,
  variant = 'neutral', // neutral, primary, gold, success, warning, danger
  size = 'md', // sm, md
  icon: Icon,
  className = '',
}) => {
  const styles = {
    neutral: { bg: 'var(--color-surface-subtle)', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)' },
    primary: { bg: 'var(--color-primary-soft)', color: 'var(--color-primary)', border: '1px solid rgba(184, 50, 79, 0.15)' },
    gold: { bg: 'var(--color-accent-gold-soft)', color: '#8F7118', border: '1px solid var(--color-accent-gold-border)' },
    success: { bg: 'var(--color-success-soft)', color: 'var(--color-success)', border: '1px solid var(--color-success-border)' },
    warning: { bg: 'var(--color-warning-soft)', color: 'var(--color-warning)', border: '1px solid var(--color-warning-border)' },
    danger: { bg: 'var(--color-danger-soft)', color: 'var(--color-danger)', border: '1px solid var(--color-danger-border)' },
  }[variant];

  const sizeStyle = size === 'sm'
    ? { fontSize: '11px', padding: '2px 8px', height: '20px' }
    : { fontSize: '12px', padding: '4px 12px', height: '26px' };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        borderRadius: 'var(--radius-full)',
        fontFamily: 'var(--font-family-body)',
        fontWeight: '500',
        backgroundColor: styles.bg,
        color: styles.color,
        border: styles.border,
        whiteSpace: 'nowrap',
        ...sizeStyle,
      }}
      className={className}
    >
      {Icon && <Icon size={size === 'sm' ? 11 : 13} />}
      {children}
    </span>
  );
};

export const VerificationBadge = ({
  label = 'Verified Identity',
  size = 'md',
  showText = true,
}) => {
  const iconSize = size === 'sm' ? 12 : 14;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: showText ? '4px 10px' : '4px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--color-accent-gold-soft)',
        color: '#8F7118',
        border: '1px solid var(--color-accent-gold-border)',
        fontFamily: 'var(--font-family-brand)',
        fontSize: size === 'sm' ? '11px' : '12px',
        fontWeight: '600',
        boxShadow: '0 1px 4px rgba(212, 175, 55, 0.12)',
      }}
      title="Government ID & Biometric Selfie Verified by Amoria Trust Safety"
    >
      <ShieldCheck size={iconSize} color="#D4AF37" strokeWidth={2.4} />
      {showText && <span>{label}</span>}
    </span>
  );
};

export const CompatibilityBadge = ({
  score = 94,
  tier = 'Exceptional Resonance',
  size = 'md',
}) => {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: size === 'sm' ? '3px 10px' : '5px 14px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--color-success-soft)',
        color: 'var(--color-success)',
        border: '1px solid var(--color-success-border)',
        fontFamily: 'var(--font-family-brand)',
        fontWeight: '600',
        fontSize: size === 'sm' ? '12px' : '13px',
      }}
    >
      <Sparkles size={size === 'sm' ? 13 : 15} color="var(--color-success)" />
      <span>{score}% Match</span>
      {tier && <span style={{ opacity: 0.85, fontWeight: '500' }}>• {tier}</span>}
    </span>
  );
};
