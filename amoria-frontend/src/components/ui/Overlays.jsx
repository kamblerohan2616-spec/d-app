import React, { useEffect } from 'react';
import { X, CheckCircle, AlertOctagon, AlertTriangle, Info } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from './Buttons';

export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = '520px',
  className = '',
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(28, 32, 36, 0.48)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        zIndex: 'var(--z-modal)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn var(--transition-fast)',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-modal)',
          border: '1px solid var(--color-border)',
          width: '100%',
          maxWidth,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'scaleIn var(--transition-spring)',
        }}
        onClick={(e) => e.stopPropagation()}
        className={className}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'var(--color-surface-subtle)',
          }}
        >
          {title && (
            <h3
              style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '17px',
                fontWeight: '700',
                color: 'var(--color-text-primary)',
              }}
            >
              {title}
            </h3>
          )}
          <button
            onClick={onClose}
            aria-label="Close dialog"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-tertiary)',
              padding: '6px',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color var(--transition-fast)',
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
  className = '',
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(28, 32, 36, 0.48)',
        backdropFilter: 'blur(5px)',
        zIndex: 'var(--z-modal)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        animation: 'fadeIn var(--transition-fast)',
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
          maxWidth: '580px',
          maxHeight: '88vh',
          padding: '16px 20px calc(24px + env(safe-area-inset-bottom, 0px)) 20px',
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideUp var(--transition-base)',
        }}
        onClick={(e) => e.stopPropagation()}
        className={className}
      >
        {/* Handle */}
        <div
          style={{
            width: '38px',
            height: '4px',
            backgroundColor: 'var(--color-border)',
            borderRadius: 'var(--radius-full)',
            margin: '0 auto 14px auto',
          }}
        />
        {title && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
              {title}
            </h3>
            <button
              onClick={onClose}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', padding: '4px' }}
            >
              <X size={18} />
            </button>
          </div>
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
    info: { icon: Info, color: 'var(--color-primary)', bg: 'var(--color-primary-soft)', border: 'rgba(184, 50, 79, 0.18)' },
  }[type] || { icon: Info, color: 'var(--color-primary)', bg: 'var(--color-primary-soft)', border: 'rgba(184, 50, 79, 0.18)' };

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
        animation: 'slideUp var(--transition-base)',
        maxWidth: '380px',
      }}
    >
      <IconComponent size={20} color={config.color} style={{ flexShrink: 0 }} />
      <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--color-text-primary)', flex: 1, lineHeight: '1.4' }}>
        {message}
      </span>
      {onClose && (
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', padding: '2px' }}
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
            padding: '5px 9px',
            borderRadius: 'var(--radius-xs)',
            whiteSpace: 'nowrap',
            zIndex: 'var(--z-tooltip)',
            pointerEvents: 'none',
            boxShadow: 'var(--shadow-card)',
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
  items = [], // { label, icon, onClick, danger, active }
  className = '',
}) => {
  const [open, setOpen] = React.useState(false);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }} className={className}>
      <div onClick={() => setOpen(!open)} style={{ cursor: 'pointer' }}>
        {trigger}
      </div>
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
              minWidth: '210px',
              padding: '6px',
              zIndex: 'var(--z-dropdown)',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              animation: 'fadeIn var(--transition-fast)',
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
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    backgroundColor: item.active ? 'var(--color-surface-subtle)' : 'transparent',
                    color: item.danger ? 'var(--color-danger)' : item.active ? 'var(--color-primary)' : 'var(--color-text-primary)',
                    fontSize: '13px',
                    fontFamily: 'var(--font-family-body)',
                    fontWeight: item.active ? '600' : '400',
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
                    e.currentTarget.style.backgroundColor = item.active ? 'var(--color-surface-subtle)' : 'transparent';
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
