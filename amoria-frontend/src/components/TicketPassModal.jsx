import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Calendar, MapPin, Clock, ShieldCheck, Download, Share2, CheckCircle2, AlertCircle } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';

export const TicketPassModal = ({ isOpen, onClose, ticket }) => {
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (ticket?.qrPayload) {
      QRCode.toDataURL(ticket.qrPayload, {
        width: 320,
        margin: 1,
        color: {
          dark: '#1C2024',
          light: '#FFFFFF',
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('Failed to generate QR', err));
    }
  }, [ticket?.qrPayload]);

  if (!isOpen || !ticket) return null;

  const formatDate = (isoStr) => {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return isoStr;
    }
  };

  const formatTime = (isoStr) => {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(28, 32, 36, 0.65)',
        backdropFilter: 'blur(8px)',
        zIndex: 'var(--z-modal, 1000)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        className="ticket-pass-card"
        style={{ width: '100%', maxWidth: '420px', animation: 'scaleIn 0.25s ease-out' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pass Top Bar */}
        <div className="ticket-pass-header">
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#FFFFFF',
            }}
          >
            <X size={18} />
          </button>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-accent-gold, #C5A059)' }}>
              Official Admission Pass
            </span>
          </div>

          <h3 style={{ fontSize: '18px', fontWeight: '800', margin: '0 0 6px', color: '#FFFFFF', lineHeight: 1.3 }}>
            {ticket.meetupTitle || "Let's Meet Meetup"}
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', fontSize: '12px', color: '#B6B9BD' }}>
            <span>{formatDate(ticket.meetupStartDateTime)}</span>
            <span>•</span>
            <span>{formatTime(ticket.meetupStartDateTime)}</span>
          </div>
        </div>

        {/* Notched cutouts between ticket header & QR body */}
        <div className="ticket-pass-cutouts">
          <div className="ticket-pass-dashed-line" />
        </div>

        {/* QR Code & Credential */}
        <div className="ticket-pass-qr-wrap">
          <div style={{ marginBottom: '12px', textAlign: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Attendee
            </span>
            <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
              {ticket.attendeeName}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
              {ticket.ticketTypeName || 'Standard Admission'}
            </div>
          </div>

          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Admission QR Pass" className="ticket-pass-qr-img" />
          ) : (
            <div style={{ width: '200px', height: '200px', background: '#F8F7F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>Loading Pass...</span>
            </div>
          )}

          <div style={{ marginTop: '14px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'monospace', fontSize: '13px', fontWeight: '800', letterSpacing: '0.08em', color: 'var(--color-text-primary)' }}>
              {ticket.ticketNumber}
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '6px', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '11px', fontWeight: '700', backgroundColor: ticket.status === 'CHECKED_IN' ? '#EBFBEE' : '#F1F3F5', color: ticket.status === 'CHECKED_IN' ? '#2D8A66' : 'var(--color-text-primary)' }}>
              {ticket.status === 'CHECKED_IN' ? (
                <>
                  <CheckCircle2 size={13} color="#2D8A66" /> Checked In
                </>
              ) : ticket.status === 'VALID' ? (
                <>
                  <ShieldCheck size={13} color="#2D8A66" /> Verified Pass
                </>
              ) : (
                <>
                  <AlertCircle size={13} color="#E03131" /> {ticket.status}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Venue Information footer */}
        <div style={{ padding: '16px 20px', backgroundColor: '#FAF9F6', borderTop: '1px solid var(--color-border)', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
            <MapPin size={15} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ color: 'var(--color-text-primary)' }}>{ticket.meetupVenueName}</strong>
              <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                {ticket.meetupVenueAddress}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <SecondaryButton size="sm" icon={Download} onClick={handlePrint} style={{ flex: 1 }}>
              Print / Save
            </SecondaryButton>
            <PrimaryButton size="sm" onClick={onClose} style={{ flex: 1 }}>
              Done
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketPassModal;
