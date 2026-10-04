import React from 'react';
import { Loader2 } from 'lucide-react';

export const PrimaryButton = ({
  children,
  onClick,
  disabled = false,
  loading = false,
  size = 'md', // sm, md, lg
  fullWidth = false,
  icon: Icon,
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: { padding: '8px 16px', fontSize: '13px', height: '36px' },
    md: { padding: '12px 24px', fontSize: '14px', height: '48px' },
    lg: { padding: '16px 32px', fontSize: '16px', height: '56px' },
  }[size];

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        backgroundColor: disabled ? '#E8E5DF' : 'var(--color-primary)',
        color: disabled ? '#8C94A0' : '#FFFFFF',
        fontFamily: 'var(--font-family-brand)',
        fontWeight: '600',
        borderRadius: 'var(--radius-lg)',
        border: 'none',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        boxShadow: disabled ? 'none' : '0 2px 8px rgba(184, 50, 79, 0.2)',
        transition: 'all var(--transition-base)',
        width: fullWidth ? '100%' : 'auto',
        outline: 'none',
        ...sizeStyles,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = 'var(--color-primary-hover)';
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0 6px 16px rgba(184, 50, 79, 0.28)';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = 'var(--color-primary)';
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(184, 50, 79, 0.2)';
        }
      }}
      onFocus={(e) => {
        if (!disabled) {
          e.currentTarget.style.boxShadow = '0 0 0 3px var(--color-primary-soft)';
        }
      }}
      onBlur={(e) => {
        if (!disabled) {
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(184, 50, 79, 0.2)';
        }
      }}
      className={className}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon && <Icon size={18} />}
      {children}
    </button>
  );
};

export const SecondaryButton = ({
  children,
  onClick,
  disabled = false,
  loading = false,
  size = 'md',
  fullWidth = false,
  icon: Icon,
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: { padding: '8px 16px', fontSize: '13px', height: '36px' },
    md: { padding: '12px 24px', fontSize: '14px', height: '48px' },
    lg: { padding: '16px 32px', fontSize: '16px', height: '56px' },
  }[size];

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        backgroundColor: 'var(--color-surface)',
        color: disabled ? '#8C94A0' : 'var(--color-text-primary)',
        fontFamily: 'var(--font-family-brand)',
        fontWeight: '600',
        borderRadius: 'var(--radius-lg)',
        border: `1.5px solid ${disabled ? '#E8E5DF' : 'var(--color-border)'}`,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        boxShadow: 'var(--shadow-subtle)',
        transition: 'all var(--transition-base)',
        width: fullWidth ? '100%' : 'auto',
        outline: 'none',
        ...sizeStyles,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)';
          e.currentTarget.style.borderColor = 'var(--color-border-hover)';
          e.currentTarget.style.transform = 'translateY(-1px)';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = 'var(--color-surface)';
          e.currentTarget.style.borderColor = 'var(--color-border)';
          e.currentTarget.style.transform = 'translateY(0)';
        }
      }}
      className={className}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon && <Icon size={18} />}
      {children}
    </button>
  );
};

export const GhostButton = ({
  children,
  onClick,
  disabled = false,
  icon: Icon,
  className = '',
  ...props
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      backgroundColor: 'transparent',
      color: disabled ? '#8C94A0' : 'var(--color-text-secondary)',
      fontFamily: 'var(--font-family-brand)',
      fontWeight: '500',
      fontSize: '14px',
      padding: '8px 16px',
      borderRadius: 'var(--radius-md)',
      border: 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      transition: 'all var(--transition-fast)',
      outline: 'none',
    }}
    onMouseEnter={(e) => {
      if (!disabled) {
        e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)';
        e.currentTarget.style.color = 'var(--color-text-primary)';
      }
    }}
    onMouseLeave={(e) => {
      if (!disabled) {
        e.currentTarget.style.backgroundColor = 'transparent';
        e.currentTarget.style.color = 'var(--color-text-secondary)';
      }
    }}
    className={className}
    {...props}
  >
    {Icon && <Icon size={16} />}
    {children}
  </button>
);

export const IconButton = ({
  icon: Icon,
  onClick,
  variant = 'secondary', // primary, secondary, ghost, gold
  size = 44,
  disabled = false,
  label,
  className = '',
  ...props
}) => {
  const getColors = () => {
    switch (variant) {
      case 'primary':
        return { bg: 'var(--color-primary)', color: '#FFFFFF', border: 'none' };
      case 'gold':
        return { bg: 'var(--color-accent-gold-soft)', color: 'var(--color-accent-gold)', border: '1px solid var(--color-accent-gold-border)' };
      case 'ghost':
        return { bg: 'transparent', color: 'var(--color-text-secondary)', border: 'none' };
      case 'secondary':
      default:
        return { bg: 'var(--color-surface)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' };
    }
  };

  const c = getColors();

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: 'var(--radius-full)',
        backgroundColor: c.bg,
        color: c.color,
        border: c.border,
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: variant === 'primary' ? '0 2px 8px rgba(184, 50, 79, 0.25)' : 'var(--shadow-subtle)',
        transition: 'all var(--transition-base)',
        outline: 'none',
        flexShrink: 0,
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'scale(1.06)';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'scale(1)';
        }
      }}
      className={className}
      {...props}
    >
      <Icon size={size * 0.46} />
    </button>
  );
};
