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
  style = {},
  type = 'button',
  ...props
}) => {
  const sizeStyles = {
    sm: { padding: '8px 16px', fontSize: '13px', height: '38px', minHeight: '38px' },
    md: { padding: '12px 24px', fontSize: '14px', height: '46px', minHeight: '46px' },
    lg: { padding: '15px 32px', fontSize: '15px', height: '52px', minHeight: '52px' },
  }[size];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        background: disabled ? '#EAE7E1' : 'var(--gradient-romantic)',
        color: disabled ? '#9BA4B2' : '#FFFFFF',
        fontFamily: 'var(--font-family-brand)',
        fontWeight: '600',
        borderRadius: 'var(--radius-lg)',
        border: 'none',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        boxShadow: disabled ? 'none' : 'var(--shadow-romantic)',
        transition: 'all var(--transition-base)',
        width: fullWidth ? '100%' : 'auto',
        outline: 'none',
        ...sizeStyles,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.filter = 'brightness(1.05)';
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = 'var(--shadow-romantic-hover)';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.filter = 'none';
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'var(--shadow-romantic)';
        }
      }}
      onMouseDown={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.transform = 'scale(0.97)';
        }
      }}
      onMouseUp={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      className={`btn-press ${className}`}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon && <Icon size={18} />}
      <span>{children}</span>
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
  style = {},
  type = 'button',
  ...props
}) => {
  const sizeStyles = {
    sm: { padding: '8px 16px', fontSize: '13px', height: '38px', minHeight: '38px' },
    md: { padding: '12px 24px', fontSize: '14px', height: '46px', minHeight: '46px' },
    lg: { padding: '15px 32px', fontSize: '15px', height: '52px', minHeight: '52px' },
  }[size];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        backgroundColor: 'var(--color-surface)',
        color: disabled ? '#9BA4B2' : 'var(--color-text-primary)',
        fontFamily: 'var(--font-family-brand)',
        fontWeight: '600',
        borderRadius: 'var(--radius-lg)',
        border: `1.5px solid ${disabled ? '#EAE7E1' : 'var(--color-border)'}`,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        boxShadow: 'var(--shadow-subtle)',
        transition: 'all var(--transition-base)',
        width: fullWidth ? '100%' : 'auto',
        outline: 'none',
        ...sizeStyles,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)';
          e.currentTarget.style.borderColor = 'var(--color-border-hover)';
          e.currentTarget.style.transform = 'translateY(-1.5px)';
          e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = 'var(--color-surface)';
          e.currentTarget.style.borderColor = 'var(--color-border)';
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'var(--shadow-subtle)';
        }
      }}
      onMouseDown={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.transform = 'scale(0.98)';
        }
      }}
      onMouseUp={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.transform = 'translateY(-1.5px)';
        }
      }}
      className={`btn-press ${className}`}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon && <Icon size={18} />}
      <span>{children}</span>
    </button>
  );
};

export const GhostButton = ({
  children,
  onClick,
  disabled = false,
  icon: Icon,
  className = '',
  style = {},
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      backgroundColor: 'transparent',
      color: disabled ? '#9BA4B2' : 'var(--color-text-secondary)',
      fontFamily: 'var(--font-family-brand)',
      fontWeight: '500',
      fontSize: '14px',
      padding: '8px 16px',
      borderRadius: 'var(--radius-md)',
      border: 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      transition: 'all var(--transition-fast)',
      outline: 'none',
      minHeight: '38px',
      ...style,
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
    <span>{children}</span>
  </button>
);

export const DangerButton = ({
  children,
  onClick,
  disabled = false,
  loading = false,
  size = 'md',
  fullWidth = false,
  icon: Icon,
  className = '',
  style = {},
  type = 'button',
  ...props
}) => {
  const sizeStyles = {
    sm: { padding: '8px 16px', fontSize: '13px', height: '38px', minHeight: '38px' },
    md: { padding: '12px 24px', fontSize: '14px', height: '46px', minHeight: '46px' },
    lg: { padding: '15px 32px', fontSize: '15px', height: '52px', minHeight: '52px' },
  }[size];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        backgroundColor: disabled ? '#EAE7E1' : 'var(--color-danger)',
        color: disabled ? '#9BA4B2' : '#FFFFFF',
        fontFamily: 'var(--font-family-brand)',
        fontWeight: '600',
        borderRadius: 'var(--radius-lg)',
        border: 'none',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        boxShadow: disabled ? 'none' : '0 2px 8px rgba(197, 48, 48, 0.22)',
        transition: 'all var(--transition-base)',
        width: fullWidth ? '100%' : 'auto',
        outline: 'none',
        ...sizeStyles,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = 'var(--color-danger-hover)';
          e.currentTarget.style.transform = 'translateY(-1px)';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = 'var(--color-danger)';
          e.currentTarget.style.transform = 'translateY(0)';
        }
      }}
      className={`btn-press ${className}`}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon && <Icon size={18} />}
      <span>{children}</span>
    </button>
  );
};

export const IconButton = ({
  icon: Icon,
  onClick,
  variant = 'secondary', // primary, secondary, ghost, gold, danger
  size = 46,
  disabled = false,
  label,
  className = '',
  style = {},
  type = 'button',
  ...props
}) => {
  const getColors = () => {
    switch (variant) {
      case 'primary':
        return {
          bg: 'var(--gradient-romantic)',
          color: '#FFFFFF',
          border: 'none',
          shadow: 'var(--shadow-romantic)',
          hoverBg: 'var(--gradient-romantic-hover)',
        };
      case 'romantic':
        return {
          bg: 'var(--color-primary-soft)',
          color: 'var(--color-primary)',
          border: '1.5px solid var(--color-primary-border)',
          shadow: '0 2px 8px rgba(184, 50, 79, 0.12)',
          hoverBg: '#FCE7EB',
        };
      case 'gold':
        return {
          bg: 'var(--color-accent-gold-soft)',
          color: 'var(--color-accent-gold-text)',
          border: '1.5px solid var(--color-accent-gold-border)',
          shadow: '0 2px 8px rgba(197, 160, 89, 0.16)',
          hoverBg: '#F5EDDC',
        };
      case 'gold-fill':
        return {
          bg: 'var(--gradient-gold)',
          color: '#FFFFFF',
          border: 'none',
          shadow: '0 4px 14px rgba(197, 160, 89, 0.32)',
          hoverBg: 'var(--gradient-gold)',
        };
      case 'danger':
        return {
          bg: 'var(--color-danger-soft)',
          color: 'var(--color-danger)',
          border: '1.5px solid var(--color-danger-border)',
          shadow: 'none',
          hoverBg: '#FCE4E4',
        };
      case 'ghost':
        return {
          bg: 'transparent',
          color: 'var(--color-text-secondary)',
          border: 'none',
          shadow: 'none',
          hoverBg: 'var(--color-surface-subtle)',
        };
      case 'secondary':
      default:
        return {
          bg: 'var(--color-surface)',
          color: 'var(--color-text-primary)',
          border: '1.5px solid var(--color-border)',
          shadow: 'var(--shadow-subtle)',
          hoverBg: 'var(--color-surface-subtle)',
        };
    }
  };

  const c = getColors();

  return (
    <button
      type={type}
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
        background: c.bg,
        color: c.color,
        border: c.border,
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: c.shadow,
        transition: 'all var(--transition-base)',
        outline: 'none',
        flexShrink: 0,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'scale(1.08) translateY(-1px)';
          e.currentTarget.style.filter = 'brightness(1.04)';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'scale(1) translateY(0)';
          e.currentTarget.style.filter = 'none';
        }
      }}
      onMouseDown={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'scale(0.94)';
        }
      }}
      onMouseUp={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'scale(1.08) translateY(-1px)';
        }
      }}
      className={`btn-press ${className}`}
      {...props}
    >
      <Icon size={Math.round(size * 0.44)} />
    </button>
  );
};

export const GoldButton = ({
  children,
  onClick,
  disabled = false,
  loading = false,
  size = 'md',
  fullWidth = false,
  icon: Icon,
  className = '',
  style = {},
  type = 'button',
  ...props
}) => {
  const sizeStyles = {
    sm: { padding: '8px 16px', fontSize: '13px', height: '38px', minHeight: '38px' },
    md: { padding: '12px 24px', fontSize: '14px', height: '46px', minHeight: '46px' },
    lg: { padding: '15px 32px', fontSize: '15px', height: '52px', minHeight: '52px' },
  }[size];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        background: disabled ? '#EAE7E1' : 'var(--gradient-gold)',
        color: disabled ? '#9BA4B2' : '#FFFFFF',
        fontFamily: 'var(--font-family-brand)',
        fontWeight: '700',
        borderRadius: 'var(--radius-lg)',
        border: 'none',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        boxShadow: disabled ? 'none' : '0 4px 16px rgba(197, 160, 89, 0.32)',
        transition: 'all var(--transition-base)',
        width: fullWidth ? '100%' : 'auto',
        outline: 'none',
        ...sizeStyles,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.filter = 'brightness(1.06)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.filter = 'none';
          e.currentTarget.style.transform = 'translateY(0)';
        }
      }}
      className={`btn-press ${className}`}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon && <Icon size={18} />}
      <span>{children}</span>
    </button>
  );
};

