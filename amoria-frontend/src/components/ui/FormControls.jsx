import React, { useState } from 'react';
import { Search, X, Eye, EyeOff, Check, ChevronDown } from 'lucide-react';

export const Input = ({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  helperText,
  disabled = false,
  required = false,
  icon: Icon,
  className = '',
  id,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }} className={className}>
      {label && (
        <label
          htmlFor={id}
          style={{
            fontFamily: 'var(--font-family-brand)',
            fontSize: '13px',
            fontWeight: '600',
            color: 'var(--color-text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span>{label}</span>
          {required && <span style={{ color: 'var(--color-primary)' }}>*</span>}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
        {Icon && (
          <div
            style={{
              position: 'absolute',
              left: '14px',
              color: isFocused ? 'var(--color-primary)' : 'var(--color-text-tertiary)',
              display: 'flex',
              alignItems: 'center',
              pointerEvents: 'none',
              transition: 'color var(--transition-fast)',
            }}
          >
            <Icon size={18} />
          </div>
        )}
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={{
            width: '100%',
            height: '46px',
            paddingLeft: Icon ? '42px' : '16px',
            paddingRight: isPassword ? '44px' : '16px',
            fontSize: '14px',
            fontFamily: 'var(--font-family-body)',
            color: 'var(--color-text-primary)',
            backgroundColor: disabled ? 'var(--color-surface-subtle)' : '#FFFFFF',
            border: '1.5px solid ' + (error ? 'var(--color-danger)' : isFocused ? 'var(--color-primary)' : 'var(--color-border)'),
            borderRadius: 'var(--radius-lg)',
            outline: 'none',
            boxShadow: isFocused && !error ? '0 0 0 3px var(--color-primary-soft)' : 'none',
            transition: 'all var(--transition-fast)',
            cursor: disabled ? 'not-allowed' : 'text',
          }}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            style={{
              position: 'absolute',
              right: '12px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-tertiary)',
              display: 'flex',
              alignItems: 'center',
              padding: '4px',
            }}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error ? (
        <span style={{ fontSize: '12px', color: 'var(--color-danger)', fontWeight: '500' }}>{error}</span>
      ) : helperText ? (
        <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>{helperText}</span>
      ) : null}
    </div>
  );
};

export const Textarea = ({
  label,
  value,
  onChange,
  placeholder,
  error,
  helperText,
  rows = 4,
  disabled = false,
  required = false,
  className = '',
  id,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }} className={className}>
      {label && (
        <label
          htmlFor={id}
          style={{
            fontFamily: 'var(--font-family-brand)',
            fontSize: '13px',
            fontWeight: '600',
            color: 'var(--color-text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span>{label}</span>
          {required && <span style={{ color: 'var(--color-primary)' }}>*</span>}
        </label>
      )}
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{
          width: '100%',
          padding: '12px 16px',
          fontSize: '14px',
          fontFamily: 'var(--font-family-body)',
          color: 'var(--color-text-primary)',
          backgroundColor: disabled ? 'var(--color-surface-subtle)' : '#FFFFFF',
          border: '1.5px solid ' + (error ? 'var(--color-danger)' : isFocused ? 'var(--color-primary)' : 'var(--color-border)'),
          borderRadius: 'var(--radius-lg)',
          outline: 'none',
          boxShadow: isFocused && !error ? '0 0 0 3px var(--color-primary-soft)' : 'none',
          transition: 'all var(--transition-fast)',
          cursor: disabled ? 'not-allowed' : 'text',
          resize: 'vertical',
          lineHeight: '1.5',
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

export const Select = ({
  label,
  options = [],
  value,
  onChange,
  disabled = false,
  required = false,
  error,
  helperText,
  className = '',
  id,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }} className={className}>
    {label && (
      <label
        htmlFor={id}
        style={{
          fontFamily: 'var(--font-family-brand)',
          fontSize: '13px',
          fontWeight: '600',
          color: 'var(--color-text-primary)',
        }}
      >
        {label} {required && <span style={{ color: 'var(--color-primary)' }}>*</span>}
      </label>
    )}
    <div style={{ position: 'relative', width: '100%' }}>
      <select
        id={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        style={{
          width: '100%',
          height: '46px',
          padding: '0 40px 0 16px',
          fontSize: '14px',
          fontFamily: 'var(--font-family-body)',
          color: 'var(--color-text-primary)',
          backgroundColor: disabled ? 'var(--color-surface-subtle)' : '#FFFFFF',
          border: '1.5px solid ' + (error ? 'var(--color-danger)' : 'var(--color-border)'),
          borderRadius: 'var(--radius-lg)',
          outline: 'none',
          appearance: 'none',
          WebkitAppearance: 'none',
          cursor: disabled ? 'not-allowed' : 'pointer',
          transition: 'all var(--transition-fast)',
        }}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <div
        style={{
          position: 'absolute',
          right: '14px',
          top: '50%',
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
          color: 'var(--color-text-tertiary)',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <ChevronDown size={18} />
      </div>
    </div>
    {error ? (
      <span style={{ fontSize: '12px', color: 'var(--color-danger)' }}>{error}</span>
    ) : helperText ? (
      <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>{helperText}</span>
    ) : null}
  </div>
);

export const Checkbox = ({
  checked,
  onChange,
  label,
  disabled = false,
  id,
}) => (
  <label
    htmlFor={id}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '10px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      userSelect: 'none',
    }}
  >
    <div
      onClick={() => !disabled && onChange && onChange(!checked)}
      style={{
        width: '20px',
        height: '20px',
        borderRadius: 'var(--radius-sm)',
        border: '1.5px solid ' + (checked ? 'var(--color-primary)' : 'var(--color-border)'),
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
      <span
        style={{
          fontSize: '14px',
          color: disabled ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
        }}
      >
        {label}
      </span>
    )}
  </label>
);

export const Radio = ({
  selected,
  onChange,
  label,
  disabled = false,
}) => (
  <label
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '10px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      userSelect: 'none',
    }}
  >
    <div
      onClick={() => !disabled && onChange && onChange()}
      style={{
        width: '20px',
        height: '20px',
        borderRadius: 'var(--radius-full)',
        border: '2px solid ' + (selected ? 'var(--color-primary)' : 'var(--color-border)'),
        backgroundColor: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all var(--transition-fast)',
        flexShrink: 0,
      }}
    >
      {selected && (
        <div
          style={{
            width: '9px',
            height: '9px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-primary)',
          }}
        />
      )}
    </div>
    {label && (
      <span
        style={{
          fontSize: '14px',
          color: disabled ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
        }}
      >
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
  <label
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '12px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      userSelect: 'none',
    }}
  >
    <div
      onClick={() => !disabled && onChange && onChange(!checked)}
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
      <div
        style={{
          position: 'absolute',
          top: '2px',
          left: checked ? '22px' : '2px',
          width: '20px',
          height: '20px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
          transition: 'all var(--transition-base)',
        }}
      />
    </div>
    {label && (
      <span
        style={{
          fontSize: '14px',
          fontWeight: '500',
          color: disabled ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
        }}
      >
        {label}
      </span>
    )}
  </label>
);

export const SearchInput = ({
  value,
  onChange,
  onClear,
  placeholder = 'Search...',
  className = '',
  ...props
}) => (
  <div
    style={{
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      width: '100%',
    }}
    className={className}
  >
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
        e.currentTarget.style.boxShadow = '0 2px 10px rgba(28, 32, 36, 0.06)';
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

export const SegmentedControl = ({
  options = [], // [{ value, label, mobileLabel, icon: Icon }]
  value,
  onChange,
  fullWidth = false,
  className = '',
  style = {},
}) => (
  <div
    style={{
      display: fullWidth ? 'flex' : 'inline-flex',
      width: fullWidth ? '100%' : 'auto',
      minWidth: 0,
      backgroundColor: 'var(--color-surface-subtle)',
      padding: '4px',
      borderRadius: 'var(--radius-full)',
      border: '1px solid var(--color-border)',
      gap: '2px',
      boxSizing: 'border-box',
      ...style,
    }}
    className={className}
  >
    {options.map((opt) => {
      const active = opt.value === value;
      const Icon = opt.icon;
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          style={{
            flex: fullWidth ? 1 : 'initial',
            minWidth: 0,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '7px 12px',
            borderRadius: 'var(--radius-full)',
            border: 'none',
            fontSize: '13px',
            fontFamily: 'var(--font-family-brand)',
            fontWeight: active ? '600' : '500',
            color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            backgroundColor: active ? '#FFFFFF' : 'transparent',
            boxShadow: active ? '0 2px 6px rgba(28, 32, 36, 0.08)' : 'none',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            whiteSpace: 'nowrap',
            boxSizing: 'border-box',
          }}
        >
          {Icon && <Icon size={15} style={{ flexShrink: 0 }} />}
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
            {opt.label}
          </span>
        </button>
      );
    })}
  </div>
);

export const ChipSelector = ({
  options = [],
  value,
  onChange,
  multiple = false,
  className = '',
}) => {
  const isSelected = (optVal) => {
    if (multiple) {
      return Array.isArray(value) && value.includes(optVal);
    }
    return value === optVal;
  };

  const handleToggle = (optVal) => {
    if (multiple) {
      const arr = Array.isArray(value) ? [...value] : [];
      if (arr.includes(optVal)) {
        onChange(arr.filter((v) => v !== optVal));
      } else {
        onChange([...arr, optVal]);
      }
    } else {
      onChange(optVal);
    }
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }} className={className}>
      {options.map((opt) => {
        const val = typeof opt === 'string' ? opt : opt.value;
        const label = typeof opt === 'string' ? opt : opt.label;
        const Icon = opt.icon;
        const active = isSelected(val);

        return (
          <button
            key={val}
            type="button"
            onClick={() => handleToggle(val)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              border: '1.5px solid ' + (active ? 'var(--color-primary)' : 'var(--color-border)'),
              backgroundColor: active ? 'var(--color-primary-soft)' : '#FFFFFF',
              color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              fontSize: '13px',
              fontFamily: 'var(--font-family-body)',
              fontWeight: active ? '600' : '500',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
              outline: 'none',
              boxShadow: active ? '0 1px 4px rgba(184, 50, 79, 0.12)' : 'none',
            }}
          >
            {Icon && <Icon size={14} />}
            <span>{label}</span>
            {active && <Check size={13} strokeWidth={2.5} />}
          </button>
        );
      })}
    </div>
  );
};
