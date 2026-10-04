import React, { useEffect } from 'react';
import { X, AlertTriangle, CheckCircle, Info, AlertOctagon } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from './Buttons';

export const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = '520px',
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(31, 36, 44, 0.45)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        zIndex: 'var(--z-modal)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        animation: 'fadeIn 180ms ease forwards',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-modal)',
          maxWidth,
          width: '100%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '18px', fontWeight: '700' }}>
              {title}
            </h3>
            {subtitle && (
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-tertiary)',
              padding: '4px',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body Content */}
        <div style={{ padding: '24px', overflowY: 'auto' }}>{children}</div>
      </div>
    </div>
  );
};

export const BottomSheet = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(31, 36, 44, 0.45)',
        backdropFilter: 'blur(4px)',
        zIndex: 'var(--z-modal)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderTopLeftRadius: 'var(--radius-2xl)',
          borderTopRightRadius: 'var(--radius-2xl)',
          boxShadow: 'var(--shadow-modal)',
          width: '100%',
          maxWidth: '600px',
          maxHeight: '85vh',
          padding: '20px 24px 32px 24px',
          display: 'flex',
          flexDirection: 'column',
          animation: 'fadeIn 200ms ease forwards',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div
          style={{
            width: '40px',
            height: '4px',
            backgroundColor: 'var(--color-border)',
            borderRadius: 'var(--radius-full)',
            margin: '0 auto 16px auto',
          }}
        />
        {title && (
          <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
            {title}
          </h3>
        )}
        <div style={{ overflowY: 'auto' }}>{children}</div>
      </div>
    </div>
  );
};

export const Toast = ({
  type = 'success', // success, error, info, warning
  message,
  onClose,
}) => {
  const config = {
    success: { icon: CheckCircle, color: 'var(--color-success)', bg: 'var(--color-success-soft)', border: 'var(--color-success-border)' },
    error: { icon: AlertOctagon, color: 'var(--color-danger)', bg: 'var(--color-danger-soft)', border: 'var(--color-danger-border)' },
    warning: { icon: AlertTriangle, color: 'var(--color-warning)', bg: 'var(--color-warning-soft)', border: 'var(--color-warning-border)' },
    info: { icon: Info, color: 'var(--color-primary)', bg: 'var(--color-primary-soft)', border: 'rgba(184, 50, 79, 0.15)' },
  }[type];

  const IconComponent = config.icon;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 'var(--z-toast)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 18px',
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-lg)',
        border: `1.5px solid ${config.border}`,
        boxShadow: 'var(--shadow-float)',
        animation: 'fadeIn 200ms ease forwards',
        maxWidth: '380px',
      }}
    >
      <IconComponent size={20} color={config.color} />
      <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--color-text-primary)', flex: 1 }}>
        {message}
      </span>
      {onClose && (
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)' }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export const Tooltip = ({
  text,
  children,
}) => {
  const [show, setShow] = React.useState(false);

  return (
    <div
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%) translateY(-6px)',
            backgroundColor: 'var(--color-text-primary)',
            color: '#FFFFFF',
            fontSize: '11px',
            fontFamily: 'var(--font-family-body)',
            padding: '4px 8px',
            borderRadius: 'var(--radius-xs)',
            whiteSpace: 'nowrap',
            zIndex: 'var(--z-tooltip)',
            pointerEvents: 'none',
          }}
        >
          {text}
        </div>
      )}
    </div>
  );
};

export const Dropdown = ({
  trigger,
  items = [], // { label, icon, onClick, danger }
}) => {
  const [open, setOpen] = React.useState(false);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <div onClick={() => setOpen(!open)}>{trigger}</div>
      {open && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-dropdown)' }}
            onClick={() => setOpen(false)}
          />
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 6px)',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-float)',
              minWidth: '200px',
              padding: '6px',
              zIndex: 'var(--z-dropdown)',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            {items.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    item.onClick && item.onClick();
                    setOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: item.danger ? 'var(--color-danger)' : 'var(--color-text-primary)',
                    fontSize: '13px',
                    fontFamily: 'var(--font-family-body)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                    transition: 'background var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = item.danger
                      ? 'var(--color-danger-soft)'
                      : 'var(--color-surface-subtle)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  {Icon && <Icon size={16} />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export const ConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDanger = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="420px">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
          {description}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <SecondaryButton onClick={onClose} size="sm">
            {cancelText}
          </SecondaryButton>
          <PrimaryButton
            onClick={() => {
              onConfirm();
              onClose();
            }}
            size="sm"
            style={isDanger ? { backgroundColor: 'var(--color-danger)' } : {}}
          >
            {confirmText}
          </PrimaryButton>
        </div>
      </div>
    </Modal>
  );
};
