import React, { useState } from 'react';
import { ShieldCheck, Sparkles, Check, ChevronDown, ChevronUp } from 'lucide-react';

export const Badge = ({
  children,
  variant = 'neutral', // neutral, primary, gold, success, warning, danger, info
  size = 'md', // sm, md, lg
  icon: Icon,
  className = '',
  style = {},
  onClick,
}) => {
  const styles = {
    neutral: { bg: 'var(--color-surface-subtle)', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)' },
    primary: { bg: 'var(--color-primary-soft)', color: 'var(--color-primary)', border: '1px solid rgba(184, 50, 79, 0.18)' },
    gold: { bg: 'var(--color-accent-gold-soft)', color: 'var(--color-accent-gold-text)', border: '1px solid var(--color-accent-gold-border)' },
    success: { bg: 'var(--color-success-soft)', color: 'var(--color-success)', border: '1px solid var(--color-success-border)' },
    warning: { bg: 'var(--color-warning-soft)', color: 'var(--color-warning)', border: '1px solid var(--color-warning-border)' },
    danger: { bg: 'var(--color-danger-soft)', color: 'var(--color-danger)', border: '1px solid var(--color-danger-border)' },
    info: { bg: 'var(--color-info-soft)', color: 'var(--color-info)', border: '1px solid var(--color-info-border)' },
  }[variant] || { bg: 'var(--color-surface-subtle)', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)' };

  const sizeStyle = {
    sm: { fontSize: '11px', padding: '2px 8px', height: '22px' },
    md: { fontSize: '12px', padding: '4px 12px', height: '26px' },
    lg: { fontSize: '13px', padding: '6px 14px', height: '32px' },
  }[size];

  return (
    <span
      onClick={onClick}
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
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all var(--transition-fast)',
        ...sizeStyle,
        ...style,
      }}
      className={className}
    >
      {Icon && <Icon size={size === 'sm' ? 12 : 14} />}
      <span>{children}</span>
    </span>
  );
};

export const VerificationBadge = ({
  label = 'Verified Identity',
  size = 'md',
  showText = true,
  className = '',
}) => {
  const iconSize = size === 'sm' ? 12 : 14;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: showText ? '3px 10px' : '4px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--color-accent-gold-soft)',
        color: 'var(--color-accent-gold-text)',
        border: '1px solid var(--color-accent-gold-border)',
        fontFamily: 'var(--font-family-brand)',
        fontSize: size === 'sm' ? '11px' : '12px',
        fontWeight: '600',
        boxShadow: '0 1px 3px rgba(197, 160, 89, 0.12)',
        userSelect: 'none',
      }}
      title="Government ID & Biometric Verification Confirmed by Amoria Trust Desk"
      className={className}
    >
      <ShieldCheck size={iconSize} color="var(--color-accent-gold)" strokeWidth={2.4} />
      {showText && <span>{label}</span>}
    </span>
  );
};

export const CompatibilityBadge = ({
  score = 92,
  tier,
  size = 'md',
  interactive = false,
  breakdown,
  className = '',
}) => {
  const [expanded, setExpanded] = useState(false);

  const getTier = (s) => {
    if (tier) return tier;
    if (s >= 90) return 'Exceptional Resonance';
    if (s >= 80) return 'Strong Alignment';
    if (s >= 70) return 'Harmonious Connection';
    return 'Moderate Harmony';
  };

  const currentTier = getTier(score);

  // 5 Pillars breakdown data
  const pillars = breakdown || [
    { label: 'Relationship Intentions', weight: '30%', score: Math.min(100, score + 4) },
    { label: 'Values & Family', weight: '25%', score: Math.max(70, score - 2) },
    { label: 'Lifestyle Rhythms', weight: '20%', score: Math.min(98, score + 1) },
    { label: 'Passions & Interests', weight: '15%', score: Math.max(65, score - 6) },
    { label: 'Local Proximity', weight: '10%', score: Math.min(100, score + 5) },
  ];

  return (
    <div style={{ position: 'relative', display: 'inline-block' }} className={className}>
      <div
        onClick={() => interactive && setExpanded(!expanded)}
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
          cursor: interactive ? 'pointer' : 'default',
          transition: 'all var(--transition-fast)',
          userSelect: 'none',
        }}
        onMouseEnter={(e) => {
          if (interactive) {
            e.currentTarget.style.backgroundColor = '#E2F2E8';
          }
        }}
        onMouseLeave={(e) => {
          if (interactive) {
            e.currentTarget.style.backgroundColor = 'var(--color-success-soft)';
          }
        }}
      >
        <Sparkles size={size === 'sm' ? 13 : 15} color="var(--color-success)" />
        <span>{score}% Match</span>
        {currentTier && (
          <span style={{ opacity: 0.85, fontWeight: '500', marginLeft: '2px' }}>
            • {currentTier}
          </span>
        )}
        {interactive && (
          expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />
        )}
      </div>

      {/* Expanded 5-Pillar Breakdown Drawer / Popover */}
      {interactive && expanded && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            zIndex: 'var(--z-dropdown)',
            width: '280px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-float)',
            padding: '16px',
            animation: 'fadeIn var(--transition-base)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontFamily: 'var(--font-family-brand)', fontSize: '13px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
              5-Pillar Compatibility Breakdown
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {pillars.map((p, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                  <span>{p.label} <span style={{ color: 'var(--color-text-tertiary)' }}>({p.weight})</span></span>
                  <span style={{ fontWeight: '600', color: 'var(--color-text-primary)' }}>{p.score}%</span>
                </div>
                <div style={{ width: '100%', height: '5px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${p.score}%`,
                      height: '100%',
                      backgroundColor: p.score >= 85 ? 'var(--color-success)' : 'var(--color-primary)',
                      borderRadius: 'var(--radius-full)',
                      transition: 'width 0.6s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const StatusBadge = ({
  status = 'active', // active, pending, accepted, scheduled, completed, declined
  label,
  size = 'md',
}) => {
  const configs = {
    active: { label: label || 'Active', color: 'var(--color-success)', bg: 'var(--color-success-soft)', border: 'var(--color-success-border)' },
    pending: { label: label || 'Awaiting Response', color: 'var(--color-warning)', bg: 'var(--color-warning-soft)', border: 'var(--color-warning-border)' },
    accepted: { label: label || 'Confirmed', color: 'var(--color-success)', bg: 'var(--color-success-soft)', border: 'var(--color-success-border)' },
    scheduled: { label: label || 'Scheduled', color: 'var(--color-info)', bg: 'var(--color-info-soft)', border: 'var(--color-info-border)' },
    completed: { label: label || 'Completed', color: 'var(--color-primary)', bg: 'var(--color-primary-soft)', border: 'rgba(184, 50, 79, 0.2)' },
    declined: { label: label || 'Declined', color: 'var(--color-danger)', bg: 'var(--color-danger-soft)', border: 'var(--color-danger-border)' },
  }[status] || { label: label || status, color: 'var(--color-text-secondary)', bg: 'var(--color-surface-subtle)', border: 'var(--color-border)' };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: size === 'sm' ? '2px 8px' : '4px 10px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: configs.bg,
        color: configs.color,
        border: `1px solid ${configs.border}`,
        fontSize: size === 'sm' ? '11px' : '12px',
        fontFamily: 'var(--font-family-brand)',
        fontWeight: '600',
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: configs.color,
        }}
      />
      <span>{configs.label}</span>
    </span>
  );
};

export const InterestChip = ({
  label,
  selected = false,
  onClick,
  icon: Icon,
  disabled = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '7px 14px',
      borderRadius: 'var(--radius-full)',
      fontSize: '13px',
      fontFamily: 'var(--font-family-body)',
      fontWeight: selected ? '600' : '500',
      backgroundColor: selected ? 'var(--color-primary-soft)' : 'var(--color-surface)',
      color: selected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
      border: `1.5px solid ${selected ? 'var(--color-primary)' : 'var(--color-border)'}`,
      cursor: disabled ? 'not-allowed' : 'pointer',
      transition: 'all var(--transition-fast)',
      outline: 'none',
      userSelect: 'none',
    }}
    onMouseEnter={(e) => {
      if (!disabled && !selected) {
        e.currentTarget.style.borderColor = 'var(--color-border-hover)';
        e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)';
      }
    }}
    onMouseLeave={(e) => {
      if (!disabled && !selected) {
        e.currentTarget.style.borderColor = 'var(--color-border)';
        e.currentTarget.style.backgroundColor = 'var(--color-surface)';
      }
    }}
  >
    {Icon && <Icon size={14} />}
    <span>{label}</span>
    {selected && <Check size={13} strokeWidth={2.5} color="var(--color-primary)" />}
  </button>
);
