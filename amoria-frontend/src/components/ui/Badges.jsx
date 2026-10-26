import React, { useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Heart,
  CheckCircle,
  XCircle,
  Clock,
  Lock,
  AlertCircle,
} from 'lucide-react';

export const Badge = ({
  children,
  variant = 'neutral', // primary, gold, success, warning, danger, neutral
  size = 'md', // sm, md
  icon: Icon,
  onClick,
  style = {},
  className = '',
}) => {
  const variantStyles = {
    primary: {
      bg: 'var(--color-primary-soft)',
      color: 'var(--color-primary)',
      border: '1px solid rgba(184, 50, 79, 0.2)',
    },
    gold: {
      bg: 'var(--color-accent-gold-soft)',
      color: 'var(--color-accent-gold-text)',
      border: '1px solid var(--color-accent-gold-border)',
    },
    success: {
      bg: 'var(--color-success-soft)',
      color: 'var(--color-success)',
      border: '1px solid var(--color-success-border)',
    },
    warning: {
      bg: 'var(--color-warning-soft)',
      color: 'var(--color-warning)',
      border: '1px solid var(--color-warning-border)',
    },
    danger: {
      bg: 'var(--color-danger-soft)',
      color: 'var(--color-danger)',
      border: '1px solid var(--color-danger-border)',
    },
    neutral: {
      bg: 'var(--color-surface-subtle)',
      color: 'var(--color-text-secondary)',
      border: '1px solid var(--color-border)',
    },
  };

  const sizeStyle = size === 'sm'
    ? { padding: '2px 8px', fontSize: '11px', borderRadius: 'var(--radius-full)' }
    : { padding: '4px 12px', fontSize: '12px', borderRadius: 'var(--radius-full)' };

  const styles = variantStyles[variant] || variantStyles.neutral;

  return (
    <span
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        fontFamily: 'var(--font-family-brand)',
        fontWeight: '600',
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
  status = 'NOT_SUBMITTED',
  label,
  size = 'md',
  showText = true,
  className = '',
}) => {
  const normStatus = (status || '').toString().toUpperCase();
  const isApproved = normStatus === 'APPROVED' || normStatus === 'VERIFIED';
  const isPending = normStatus === 'PENDING' || normStatus === 'UNDER_REVIEW';
  const isRejected = normStatus === 'REJECTED';

  // If unverified/not submitted and showText is false (e.g. icon-only badge on card/avatar), do not display anything
  if (!isApproved && !isPending && !isRejected && !showText) {
    return null;
  }

  const iconSize = size === 'sm' ? 12 : 14;

  const displayLabel = label || (
    isApproved ? 'Verified Member' :
    isPending ? 'Under Review' :
    isRejected ? 'Verification Required' :
    'Not Verified'
  );

  const bg = isApproved
    ? 'var(--color-accent-gold-soft)'
    : isPending
    ? 'var(--color-warning-soft)'
    : isRejected
    ? 'rgba(224, 49, 49, 0.08)'
    : 'var(--color-surface-subtle)';

  const color = isApproved
    ? 'var(--color-accent-gold-text)'
    : isPending
    ? 'var(--color-warning)'
    : isRejected
    ? 'var(--color-danger, #E03131)'
    : 'var(--color-text-tertiary)';

  const border = isApproved
    ? 'var(--color-accent-gold-border)'
    : isPending
    ? 'var(--color-warning-border)'
    : isRejected
    ? 'rgba(224, 49, 49, 0.25)'
    : 'var(--color-border)';

  const IconComponent = isApproved ? ShieldCheck : isPending ? Clock : AlertCircle;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: showText ? '3px 10px' : '4px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: bg,
        color: color,
        border: `1px solid ${border}`,
        fontFamily: 'var(--font-family-brand)',
        fontSize: size === 'sm' ? '11px' : '12px',
        fontWeight: '600',
        boxShadow: isApproved ? '0 1px 3px rgba(197, 160, 89, 0.12)' : 'none',
        userSelect: 'none',
      }}
      title={
        isApproved
          ? "Identity details reviewed and verified by Let's Meet staff"
          : isPending
          ? 'Identity details currently under review by safety team'
          : isRejected
          ? 'Identity verification requires resubmission'
          : 'Identity not verified'
      }
      className={className}
    >
      <IconComponent size={iconSize} color={color} strokeWidth={2.4} />
      {showText && <span>{displayLabel}</span>}
    </span>
  );
};

export const CompatibilityBadge = ({
  score = null,
  tier,
  size = 'md',
  interactive = false,
  breakdown,
  className = '',
}) => {
  const [expanded, setExpanded] = useState(false);

  const getTier = (s) => {
    if (tier) return tier;
    if (s === null || s === undefined) return null;
    if (s >= 85) return 'Exceptional Resonance';
    if (s >= 70) return 'Strong Alignment';
    if (s >= 55) return 'Harmonious Potential';
    return 'Promising Connection';
  };

  const currentTier = getTier(score);

  // Parse 5 Pillars real breakdown data (NEVER fabricate scores)
  let pillars = null;
  if (Array.isArray(breakdown) && breakdown.length > 0) {
    pillars = breakdown;
  } else if (breakdown && typeof breakdown === 'object') {
    pillars = [
      { label: 'Relationship Intentions', weight: '30%', score: breakdown.relationshipIntentions ?? null },
      { label: 'Core Values & Family', weight: '25%', score: breakdown.coreValuesFamily ?? null },
      { label: 'Lifestyle Rhythms', weight: '20%', score: breakdown.lifestyle ?? breakdown.lifestylePillar ?? null },
      { label: 'Passions & Interests', weight: '15%', score: breakdown.interests ?? breakdown.interestsScore ?? null },
      { label: 'Local Proximity', weight: '10%', score: breakdown.proximity ?? breakdown.proximityScore ?? null },
    ];
  }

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
      >
        <Sparkles size={size === 'sm' ? 13 : 15} color="var(--color-success)" />
        <span>{score !== null && score !== undefined ? `${score}% Match` : 'Compatibility pending'}</span>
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
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-modal)',
            padding: '20px',
            width: '320px',
            animation: 'fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontFamily: 'var(--font-family-brand)', fontWeight: '700', fontSize: '14px', color: 'var(--color-text-primary)' }}>
              5-Pillar Compatibility Breakdown
            </span>
            <span style={{ fontSize: '14px', fontWeight: '800', color: 'var(--color-primary)' }}>
              {score !== null && score !== undefined ? `${score}%` : 'Pending'}
            </span>
          </div>

          {pillars && pillars.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {pillars.map((p, idx) => (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}>
                    <span style={{ color: 'var(--color-text-secondary)', fontWeight: '500' }}>
                      {p.label} <span style={{ opacity: 0.6, fontSize: '10px' }}>({p.weight})</span>
                    </span>
                    <span style={{ fontWeight: '700', color: 'var(--color-text-primary)' }}>
                      {p.score !== undefined && p.score !== null ? `${p.score}%` : 'Not enough data'}
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${p.score || 0}%`,
                        height: '100%',
                        backgroundColor: (p.score || 0) >= 80 ? 'var(--color-primary)' : (p.score || 0) >= 60 ? 'var(--color-accent-gold)' : 'var(--color-text-tertiary)',
                        borderRadius: 'var(--radius-full)',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Breakdown unavailable for this introduction
            </p>
          )}

          <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid var(--color-border)', fontSize: '11px', color: 'var(--color-text-tertiary)', textAlign: 'center' }}>
            Verified Authentic Alignment Metrics
          </div>
        </div>
      )}
    </div>
  );
};

export const StatusBadge = ({
  status = 'active',
  label,
  size = 'md',
}) => {
  const norm = (status || '').toLowerCase();

  const configs = {
    active: { label: label || 'Active', color: 'var(--color-success)', bg: 'var(--color-success-soft)', border: 'var(--color-success-border)' },
    pending: { label: label || 'Awaiting Response', color: 'var(--color-warning)', bg: 'var(--color-warning-soft)', border: 'var(--color-warning-border)' },
    under_review: { label: label || 'Under Review', color: 'var(--color-warning)', bg: 'var(--color-warning-soft)', border: 'var(--color-warning-border)' },
    proposed: { label: label || 'Proposed', color: 'var(--color-warning)', bg: 'var(--color-warning-soft)', border: 'var(--color-warning-border)' },
    accepted: { label: label || 'Confirmed', color: 'var(--color-success)', bg: 'var(--color-success-soft)', border: 'var(--color-success-border)' },
    scheduled: { label: label || 'Scheduled', color: 'var(--color-info)', bg: 'var(--color-info-soft)', border: 'var(--color-info-border)' },
    completed: { label: label || 'Completed', color: 'var(--color-primary)', bg: 'var(--color-primary-soft)', border: 'rgba(184, 50, 79, 0.2)' },
    declined: { label: label || 'Declined', color: 'var(--color-danger)', bg: 'var(--color-danger-soft)', border: 'var(--color-danger-border)' },
    cancelled: { label: label || 'Cancelled', color: 'var(--color-danger)', bg: 'var(--color-danger-soft)', border: 'var(--color-danger-border)' },
    reschedule_requested: { label: label || 'Reschedule Requested', color: 'var(--color-accent-gold-text)', bg: 'var(--color-accent-gold-soft)', border: 'var(--color-accent-gold-border)' },
    reschedule: { label: label || 'Reschedule Requested', color: 'var(--color-accent-gold-text)', bg: 'var(--color-accent-gold-soft)', border: 'var(--color-accent-gold-border)' },
  }[norm] || { label: label || status, color: 'var(--color-text-secondary)', bg: 'var(--color-surface-subtle)', border: 'var(--color-border)' };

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
      padding: '8px 16px',
      borderRadius: 'var(--radius-full)',
      border: selected ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
      backgroundColor: selected ? 'var(--color-primary-soft)' : '#FFFFFF',
      color: selected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
      fontFamily: 'var(--font-family-body)',
      fontSize: '13px',
      fontWeight: selected ? '600' : '400',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.6 : 1,
      transition: 'all var(--transition-fast)',
      boxShadow: selected ? 'var(--shadow-subtle)' : 'none',
    }}
  >
    {Icon && <Icon size={14} color={selected ? 'var(--color-primary)' : 'var(--color-text-tertiary)'} />}
    <span>{label}</span>
  </button>
);
