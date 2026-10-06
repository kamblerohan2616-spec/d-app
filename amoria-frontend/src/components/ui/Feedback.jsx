import React from 'react';
import { HeartCrack, AlertCircle, RefreshCw, Check } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { VerificationBadge } from './Badges';

export const SkeletonLoader = ({
  type = 'card', // card, text, avatar, row, discover
  count = 1,
}) => {
  const renderItem = (idx) => {
    switch (type) {
      case 'avatar':
        return (
          <div
            key={idx}
            className="shimmer-loader"
            style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-full)' }}
          />
        );
      case 'text':
        return (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
            <div className="shimmer-loader" style={{ height: '18px', width: '70%', borderRadius: 'var(--radius-xs)' }} />
            <div className="shimmer-loader" style={{ height: '14px', width: '90%', borderRadius: 'var(--radius-xs)' }} />
            <div className="shimmer-loader" style={{ height: '14px', width: '50%', borderRadius: 'var(--radius-xs)' }} />
          </div>
        );
      case 'row':
        return (
          <div
            key={idx}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              width: '100%',
            }}
          >
            <div className="shimmer-loader" style={{ width: '54px', height: '54px', borderRadius: 'var(--radius-full)', flexShrink: 0 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div className="shimmer-loader" style={{ height: '16px', width: '45%', borderRadius: 'var(--radius-xs)' }} />
              <div className="shimmer-loader" style={{ height: '12px', width: '30%', borderRadius: 'var(--radius-xs)' }} />
            </div>
            <div className="shimmer-loader" style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', flexShrink: 0 }} />
          </div>
        );
      case 'discover':
        return (
          <div
            key={idx}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--color-border)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              maxWidth: '540px',
              margin: '0 auto',
            }}
          >
            <div className="shimmer-loader" style={{ width: '100%', height: '380px' }} />
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="shimmer-loader" style={{ height: '26px', width: '60%', borderRadius: 'var(--radius-xs)' }} />
              <div className="shimmer-loader" style={{ height: '14px', width: '40%', borderRadius: 'var(--radius-xs)' }} />
              <div className="shimmer-loader" style={{ height: '40px', width: '100%', borderRadius: 'var(--radius-md)' }} />
              <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', paddingTop: '16px' }}>
                <div className="shimmer-loader" style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-full)' }} />
                <div className="shimmer-loader" style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-full)' }} />
                <div className="shimmer-loader" style={{ height: '48px', flex: 1, maxWidth: '200px', borderRadius: 'var(--radius-lg)' }} />
              </div>
            </div>
          </div>
        );
      case 'card':
      default:
        return (
          <div
            key={idx}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--color-border)',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              width: '100%',
            }}
          >
            <div className="shimmer-loader" style={{ width: '100%', height: '220px', borderRadius: 'var(--radius-lg)' }} />
            <div className="shimmer-loader" style={{ height: '20px', width: '60%', borderRadius: 'var(--radius-xs)' }} />
            <div className="shimmer-loader" style={{ height: '14px', width: '80%', borderRadius: 'var(--radius-xs)' }} />
            <div style={{ display: 'flex', gap: '8px' }}>
              <div className="shimmer-loader" style={{ height: '28px', width: '80px', borderRadius: 'var(--radius-full)' }} />
              <div className="shimmer-loader" style={{ height: '28px', width: '110px', borderRadius: 'var(--radius-full)' }} />
            </div>
          </div>
        );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
      {Array.from({ length: count }).map((_, i) => renderItem(i))}
    </div>
  );
};

export const EmptyState = ({
  icon: Icon = HeartCrack,
  title = 'No Matches Yet',
  description = 'Your daily curated introductions arrive each evening. Check back soon or broaden your partner preferences.',
  actionLabel = 'Adjust Preferences',
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className = '',
}) => (
  <div
    style={{
      padding: '48px 24px',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      maxWidth: '460px',
      margin: '0 auto',
      animation: 'fadeIn var(--transition-base)',
    }}
    className={className}
  >
    <div
      style={{
        width: '68px',
        height: '68px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--color-primary-soft)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-primary)',
        marginBottom: '20px',
        boxShadow: '0 4px 14px rgba(184, 50, 79, 0.12)',
      }}
    >
      <Icon size={32} />
    </div>
    <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '20px', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
      {title}
    </h3>
    <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '24px' }}>
      {description}
    </p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
      {actionLabel && onAction && (
        <PrimaryButton onClick={onAction} size="md">
          {actionLabel}
        </PrimaryButton>
      )}
      {secondaryActionLabel && onSecondaryAction && (
        <SecondaryButton onClick={onSecondaryAction} size="md">
          {secondaryActionLabel}
        </SecondaryButton>
      )}
    </div>
  </div>
);

export const ErrorState = ({
  title = 'Unable to Load Content',
  message = 'We encountered a momentary connection interruption. Please retry or contact our Member Concierge desk.',
  onRetry,
  className = '',
}) => (
  <div
    style={{
      padding: '40px 24px',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      maxWidth: '440px',
      margin: '24px auto',
      backgroundColor: 'var(--color-danger-soft)',
      borderRadius: 'var(--radius-xl)',
      border: '1px solid var(--color-danger-border)',
      animation: 'fadeIn var(--transition-base)',
    }}
    className={className}
  >
    <AlertCircle size={36} color="var(--color-danger)" style={{ marginBottom: '16px' }} />
    <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '18px', fontWeight: '700', color: 'var(--color-danger)', marginBottom: '8px' }}>
      {title}
    </h3>
    <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.55', marginBottom: '20px' }}>
      {message}
    </p>
    {onRetry && (
      <SecondaryButton onClick={onRetry} icon={RefreshCw} size="sm">
        Try Again
      </SecondaryButton>
    )}
  </div>
);

export const Avatar = ({
  src,
  alt = 'Member avatar',
  size = 48,
  isOnline = false,
  verified = false,
  className = '',
}) => (
  <div style={{ position: 'relative', width: `${size}px`, height: `${size}px`, flexShrink: 0 }} className={className}>
    <img
      src={src || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
      alt={alt}
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 'var(--radius-full)',
        objectFit: 'cover',
        border: '1.5px solid var(--color-border)',
      }}
    />
    {isOnline && (
      <div
        style={{
          position: 'absolute',
          bottom: 1,
          right: 1,
          width: `${Math.max(10, Math.round(size * 0.22))}px`,
          height: `${Math.max(10, Math.round(size * 0.22))}px`,
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--color-success)',
          border: '2px solid #FFFFFF',
        }}
      />
    )}
    {verified && (
      <div
        style={{
          position: 'absolute',
          top: -2,
          right: -2,
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-full)',
        }}
      >
        <VerificationBadge status={verified === true || verified === 'APPROVED' ? 'APPROVED' : (verified || 'NOT_SUBMITTED')} size="sm" showText={false} />
      </div>
    )}
  </div>
);

export const ProgressBar = ({
  value = 0,
  max = 100,
  label,
  showPercentage = true,
  color = 'var(--color-primary)',
  className = '',
}) => {
  const percent = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }} className={className}>
      {(label || showPercentage) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontFamily: 'var(--font-family-body)' }}>
          {label && <span style={{ fontWeight: '500', color: 'var(--color-text-secondary)' }}>{label}</span>}
          {showPercentage && <span style={{ fontWeight: '600', color: 'var(--color-text-primary)' }}>{percent}%</span>}
        </div>
      )}
      <div
        style={{
          width: '100%',
          height: '8px',
          backgroundColor: 'var(--color-surface-subtle)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden',
          border: '1px solid var(--color-border)',
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: '100%',
            backgroundColor: color,
            borderRadius: 'var(--radius-full)',
            transition: 'width 0.4s ease',
          }}
        />
      </div>
    </div>
  );
};

export const StepIndicator = ({
  steps = [],
  currentStep = 0,
  onStepClick,
  className = '',
}) => (
  <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '8px' }} className={className}>
    {steps.map((step, idx) => {
      const isCompleted = idx < currentStep;
      const isCurrent = idx === currentStep;

      return (
        <React.Fragment key={idx}>
          <div
            onClick={() => onStepClick && idx <= currentStep && onStepClick(idx)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: onStepClick && idx <= currentStep ? 'pointer' : 'default',
              userSelect: 'none',
            }}
          >
            <div
              style={{
                width: '26px',
                height: '26px',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: '600',
                backgroundColor: isCompleted
                  ? 'var(--color-success)'
                  : isCurrent
                  ? 'var(--color-primary)'
                  : 'var(--color-surface-subtle)',
                color: isCompleted || isCurrent ? '#FFFFFF' : 'var(--color-text-tertiary)',
                border: isCurrent ? 'none' : '1px solid var(--color-border)',
                transition: 'all var(--transition-fast)',
              }}
            >
              {isCompleted ? <Check size={14} strokeWidth={2.5} /> : idx + 1}
            </div>
            {step.label && (
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: isCurrent ? '600' : '500',
                  color: isCurrent ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  display: 'none',
                }}
                className="step-label"
              >
                {step.label}
              </span>
            )}
          </div>
          {idx < steps.length - 1 && (
            <div
              style={{
                flex: 1,
                height: '2px',
                backgroundColor: idx < currentStep ? 'var(--color-success)' : 'var(--color-border)',
                transition: 'background-color var(--transition-fast)',
              }}
            />
          )}
        </React.Fragment>
      );
    })}
  </div>
);
