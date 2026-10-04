import React from 'react';
import { HeartCrack, AlertCircle, RefreshCw, UserCheck } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { VerificationBadge } from './Badges';

export const SkeletonLoader = ({
  type = 'card', // card, text, avatar, row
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
              maxWidth: '480px',
            }}
          >
            <div className="shimmer-loader" style={{ width: '100%', height: '260px', borderRadius: 'var(--radius-lg)' }} />
            <div className="shimmer-loader" style={{ height: '22px', width: '60%', borderRadius: 'var(--radius-xs)' }} />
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
}) => (
  <div
    style={{
      padding: '48px 24px',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      maxWidth: '440px',
      margin: '0 auto',
    }}
  >
    <div
      style={{
        width: '64px',
        height: '64px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--color-primary-soft)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-primary)',
        marginBottom: '20px',
      }}
    >
      <Icon size={32} />
    </div>
    <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
      {title}
    </h3>
    <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '24px' }}>
      {description}
    </p>
    {actionLabel && onAction && (
      <PrimaryButton onClick={onAction} size="md">
        {actionLabel}
      </PrimaryButton>
    )}
  </div>
);

export const ErrorState = ({
  title = 'Unable to Load Content',
  message = 'We encountered a momentary connection interruption. Please retry or contact our Member Concierge desk.',
  onRetry,
}) => (
  <div
    style={{
      padding: '40px 24px',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      maxWidth: '400px',
      margin: '0 auto',
      backgroundColor: 'var(--color-danger-soft)',
      borderRadius: 'var(--radius-xl)',
      border: '1px solid var(--color-danger-border)',
    }}
  >
    <AlertCircle size={36} color="var(--color-danger)" style={{ marginBottom: '16px' }} />
    <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '18px', fontWeight: '700', color: 'var(--color-danger)', marginBottom: '8px' }}>
      {title}
    </h3>
    <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5', marginBottom: '20px' }}>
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
}) => (
  <div style={{ position: 'relative', width: `${size}px`, height: `${size}px`, flexShrink: 0 }}>
    <img
      src={src}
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
          bottom: 0,
          right: 0,
          width: `${Math.max(10, size * 0.22)}px`,
          height: `${Math.max(10, size * 0.22)}px`,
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
        <VerificationBadge size="sm" showText={false} />
      </div>
    )}
  </div>
);
