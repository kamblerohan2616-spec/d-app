import React, { useState } from 'react';
import { Search, X, Check } from 'lucide-react';

export const Input = ({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  error,
  helperText,
  disabled = false,
  required = false,
  className = '',
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }} className={className}>
      {label && (
        <label style={{
          fontFamily: 'var(--font-family-brand)',
          fontSize: '13px',
          fontWeight: '600',
          color: disabled ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
        }}>
          {label} {required && <span style={{ color: 'var(--color-primary)' }}>*</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{
          width: '100%',
          height: '48px',
          padding: '0 16px',
          fontSize: '14px',
          fontFamily: 'var(--font-family-body)',
          color: 'var(--color-text-primary)',
          backgroundColor: disabled ? 'var(--color-surface-subtle)' : '#FFFFFF',
          border: `1.5px solid ${
            error
              ? 'var(--color-danger)'
              : isFocused
              ? 'var(--color-primary)'
              : 'var(--color-border)'
          }`,
          borderRadius: 'var(--radius-lg)',
          outline: 'none',
          boxShadow: isFocused && !error ? '0 0 0 3px var(--color-primary-soft)' : 'none',
          transition: 'all var(--transition-fast)',
          cursor: disabled ? 'not-allowed' : 'text',
        }}
        {...props}
      />
      {error ? (
        <span style={{ fontSize: '12px', color: 'var(--color-danger)', fontWeight: '500' }}>{error}</span>
      ) : helperText ? (
        <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>{helperText}</span>
      ) : null}
    </div>
  );
};

export const SearchInput = ({
  value,
  onChange,
  onClear,
  placeholder = 'Search...',
  className = '',
  ...props
}) => (
  <div style={{
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  }} className={className}>
    <Search
      size={18}
      style={{
        position: 'absolute',
        left: '16px',
        color: 'var(--color-text-tertiary)',
        pointerEvents: 'none',
      }}
    />
    <input
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      style={{
        width: '100%',
        height: '44px',
        padding: '0 40px 0 44px',
        fontSize: '14px',
        fontFamily: 'var(--font-family-body)',
        color: 'var(--color-text-primary)',
        backgroundColor: 'var(--color-surface-subtle)',
        border: '1.5px solid transparent',
        borderRadius: 'var(--radius-full)',
        outline: 'none',
        transition: 'all var(--transition-fast)',
      }}
      onFocus={(e) => {
        e.currentTarget.style.backgroundColor = '#FFFFFF';
        e.currentTarget.style.borderColor = 'var(--color-border)';
        e.currentTarget.style.boxShadow = '0 2px 10px rgba(31, 36, 44, 0.06)';
      }}
      onBlur={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)';
        e.currentTarget.style.borderColor = 'transparent';
        e.currentTarget.style.boxShadow = 'none';
      }}
      {...props}
    />
    {value && (
      <button
        onClick={onClear}
        type="button"
        style={{
          position: 'absolute',
          right: '12px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--color-text-tertiary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '4px',
        }}
      >
        <X size={16} />
      </button>
    )}
  </div>
);

export const Select = ({
  label,
  options = [],
  value,
  onChange,
  disabled = false,
  required = false,
  error,
  className = '',
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }} className={className}>
    {label && (
      <label style={{
        fontFamily: 'var(--font-family-brand)',
        fontSize: '13px',
        fontWeight: '600',
        color: 'var(--color-text-primary)',
      }}>
        {label} {required && <span style={{ color: 'var(--color-primary)' }}>*</span>}
      </label>
    )}
    <div style={{ position: 'relative' }}>
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        style={{
          width: '100%',
          height: '48px',
          padding: '0 40px 0 16px',
          fontSize: '14px',
          fontFamily: 'var(--font-family-body)',
          color: 'var(--color-text-primary)',
          backgroundColor: '#FFFFFF',
          border: `1.5px solid ${error ? 'var(--color-danger)' : 'var(--color-border)'}`,
          borderRadius: 'var(--radius-lg)',
          outline: 'none',
          appearance: 'none',
          WebkitAppearance: 'none',
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <div style={{
        position: 'absolute',
        right: '16px',
        top: '50%',
        transform: 'translateY(-50%)',
        pointerEvents: 'none',
        color: 'var(--color-text-secondary)',
        fontSize: '12px',
      }}>
        ▼
      </div>
    </div>
    {error && <span style={{ fontSize: '12px', color: 'var(--color-danger)' }}>{error}</span>}
  </div>
);

export const Checkbox = ({
  checked,
  onChange,
  label,
  disabled = false,
  id,
}) => (
  <label style={{
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    userSelect: 'none',
  }}>
    <div
      onClick={() => !disabled && onChange(!checked)}
      style={{
        width: '20px',
        height: '20px',
        borderRadius: 'var(--radius-sm)',
        border: `1.5px solid ${checked ? 'var(--color-primary)' : 'var(--color-border)'}`,
        backgroundColor: checked ? 'var(--color-primary)' : '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all var(--transition-fast)',
        flexShrink: 0,
      }}
    >
      {checked && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
    </div>
    {label && (
      <span style={{
        fontSize: '14px',
        color: disabled ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
      }}>
        {label}
      </span>
    )}
  </label>
);

export const Radio = ({
  selected,
  onChange,
  label,
  name,
  disabled = false,
}) => (
  <label style={{
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    userSelect: 'none',
  }}>
    <div
      onClick={() => !disabled && onChange()}
      style={{
        width: '20px',
        height: '20px',
        borderRadius: 'var(--radius-full)',
        border: `2px solid ${selected ? 'var(--color-primary)' : 'var(--color-border)'}`,
        backgroundColor: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all var(--transition-fast)',
        flexShrink: 0,
      }}
    >
      {selected && (
        <div style={{
          width: '9px',
          height: '9px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--color-primary)',
        }} />
      )}
    </div>
    {label && (
      <span style={{
        fontSize: '14px',
        color: disabled ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
      }}>
        {label}
      </span>
    )}
  </label>
);

export const Toggle = ({
  checked,
  onChange,
  label,
  disabled = false,
}) => (
  <label style={{
    display: 'inline-flex',
    alignItems: 'center',
    gap: '12px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    userSelect: 'none',
  }}>
    <div
      onClick={() => !disabled && onChange(!checked)}
      style={{
        width: '44px',
        height: '24px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: checked ? 'var(--color-primary)' : 'var(--color-border)',
        position: 'relative',
        transition: 'all var(--transition-base)',
        flexShrink: 0,
      }}
    >
      <div style={{
        position: 'absolute',
        top: '2px',
        left: checked ? '22px' : '2px',
        width: '20px',
        height: '20px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
        transition: 'all var(--transition-base)',
      }} />
    </div>
    {label && (
      <span style={{
        fontSize: '14px',
        fontWeight: '500',
        color: disabled ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
      }}>
        {label}
      </span>
    )}
  </label>
);
