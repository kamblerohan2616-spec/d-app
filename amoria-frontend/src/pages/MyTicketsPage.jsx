import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Ticket,
  Calendar,
  Clock,
  MapPin,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  XCircle,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { meetupApi } from '../api/meetupApi';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Modal } from '../components/ui/Overlays';
import TicketPassModal from '../components/TicketPassModal';
import '../styles/meetups.css';

export const MyTicketsPage = () => {
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('UPCOMING'); // UPCOMING, PAST, CANCELLED

  // Pass Modal State
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [passModalOpen, setPassModalOpen] = useState(false);

  // Cancellation Modal State
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [ticketToCancel, setTicketToCancel] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await meetupApi.getMyTickets({ page: 0, size: 50 });
      if (res.data?.data?.content) {
        setTickets(res.data.data.content);
      } else {
        setTickets([]);
      }
    } catch (err) {
      console.error('Failed to load tickets', err);
      toast.error('Unable to fetch your ticket passes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleOpenPass = (ticket) => {
    setSelectedTicket(ticket);
    setPassModalOpen(true);
  };

  const handleOpenCancel = (ticket) => {
    setTicketToCancel(ticket);
    setCancelReason('');
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!ticketToCancel) return;
    setCancelling(true);
    try {
      await meetupApi.cancelBooking(ticketToCancel.bookingReference, cancelReason);
      toast.success('Ticket admission cancelled successfully.');
      setCancelModalOpen(false);
      fetchTickets();
    } catch (err) {
      console.error('Cancellation failed', err);
      const msg = err.response?.data?.message || 'Failed to cancel ticket pass.';
      toast.error(msg);
    } finally {
      setCancelling(false);
    }
  };

  const now = new Date();

  const filteredTickets = tickets.filter((t) => {
    const isCancelledOrRefunded = t.status === 'CANCELLED' || t.status === 'REFUNDED';
    const eventEnd = t.meetupEndDateTime ? new Date(t.meetupEndDateTime) : new Date(t.meetupStartDateTime);
    const isPast = eventEnd < now;

    if (activeTab === 'CANCELLED') {
      return isCancelledOrRefunded;
    }
    if (activeTab === 'PAST') {
      return !isCancelledOrRefunded && (isPast || t.status === 'CHECKED_IN');
    }
    // UPCOMING
    return !isCancelledOrRefunded && !isPast && t.status !== 'CHECKED_IN';
  });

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
      return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-canvas)', padding: '36px 16px 80px' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '28px', fontWeight: '800', margin: '0 0 6px', color: 'var(--color-text-primary)' }}>
              My Admission Passes
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', margin: 0 }}>
              Digital passes, secure QR credentials, and venue check-in details.
            </p>
          </div>

          <NavLink to="/meetups">
            <SecondaryButton icon={Compass} size="sm">
              Explore More Gatherings
            </SecondaryButton>
          </NavLink>
        </div>

        {/* Tab Selector */}
        <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px', marginBottom: '24px' }}>
          <button
            onClick={() => setActiveTab('UPCOMING')}
            style={{
              padding: '8px 18px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: activeTab === 'UPCOMING' ? 'var(--color-primary)' : 'transparent',
              color: activeTab === 'UPCOMING' ? '#FFFFFF' : 'var(--color-text-secondary)',
              fontWeight: '600',
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
            }}
          >
            Upcoming Passes ({tickets.filter((t) => t.status === 'VALID' && (!t.meetupEndDateTime || new Date(t.meetupEndDateTime) >= now)).length})
          </button>

          <button
            onClick={() => setActiveTab('PAST')}
            style={{
              padding: '8px 18px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: activeTab === 'PAST' ? 'var(--color-primary)' : 'transparent',
              color: activeTab === 'PAST' ? '#FFFFFF' : 'var(--color-text-secondary)',
              fontWeight: '600',
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
            }}
          >
            Past Gatherings
          </button>

          <button
            onClick={() => setActiveTab('CANCELLED')}
            style={{
              padding: '8px 18px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: activeTab === 'CANCELLED' ? 'var(--color-primary)' : 'transparent',
              color: activeTab === 'CANCELLED' ? '#FFFFFF' : 'var(--color-text-secondary)',
              fontWeight: '600',
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
            }}
          >
            Cancelled / Refunded
          </button>
        </div>

        {/* List of Tickets */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div className="spinner-romantic" style={{ margin: '0 auto 16px' }} />
            <p style={{ color: 'var(--color-text-secondary)' }}>Loading your tickets...</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
            <Ticket size={48} color="var(--color-text-tertiary)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
              No {activeTab.toLowerCase()} passes found
            </h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', maxWidth: '400px', margin: '0 auto 20px' }}>
              You don't have any {activeTab.toLowerCase()} event passes right now. Discover exciting real-world gatherings in your city!
            </p>
            <NavLink to="/meetups">
              <PrimaryButton icon={Compass}>Browse All Meetups</PrimaryButton>
            </NavLink>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                style={{
                  background: '#FFFFFF',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  padding: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '20px',
                  flexWrap: 'wrap',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
                }}
              >
                {/* Left Media & Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '18px', minWidth: '280px', flex: 1 }}>
                  {ticket.meetupCoverImageUrl && (
                    <img
                      src={ticket.meetupCoverImageUrl}
                      alt={ticket.meetupTitle}
                      style={{ width: '90px', height: '90px', borderRadius: 'var(--radius-lg)', objectFit: 'cover', flexShrink: 0 }}
                    />
                  )}
                  <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                      {ticket.ticketTypeName}
                    </div>
                    <h3 style={{ fontSize: '17px', fontWeight: '800', margin: '0 0 6px', color: 'var(--color-text-primary)' }}>
                      {ticket.meetupTitle}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', color: 'var(--color-text-secondary)', flexWrap: 'wrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={13} color="var(--color-accent-gold, #C5A059)" />
                        {formatDate(ticket.meetupStartDateTime)}
                      </span>
                      <span>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={13} />
                        {formatTime(ticket.meetupStartDateTime)}
                      </span>
                      <span>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={13} color="var(--color-primary)" />
                        {ticket.meetupCity}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '6px', fontFamily: 'monospace' }}>
                      Pass ID: {ticket.ticketNumber}
                    </div>
                  </div>
                </div>

                {/* Right Status & Action Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ textAlign: 'right', marginRight: '6px' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '11px',
                        fontWeight: '700',
                        backgroundColor:
                          ticket.status === 'CHECKED_IN'
                            ? '#EBFBEE'
                            : ticket.status === 'VALID'
                            ? '#F8F9FA'
                            : '#FFF5F5',
                        color:
                          ticket.status === 'CHECKED_IN'
                            ? '#2D8A66'
                            : ticket.status === 'VALID'
                            ? '#1C2024'
                            : '#E03131',
                      }}
                    >
                      {ticket.status === 'CHECKED_IN' ? (
                        <>
                          <CheckCircle2 size={13} color="#2D8A66" /> Checked In
                        </>
                      ) : ticket.status === 'VALID' ? (
                        <>
                          <ShieldCheck size={13} color="#2D8A66" /> Valid Pass
                        </>
                      ) : (
                        <>
                          <XCircle size={13} color="#E03131" /> {ticket.status}
                        </>
                      )}
                    </div>
                  </div>

                  <PrimaryButton size="sm" icon={QrCode} onClick={() => handleOpenPass(ticket)}>
                    View QR Pass
                  </PrimaryButton>

                  {ticket.status === 'VALID' && (
                    <SecondaryButton size="sm" onClick={() => handleOpenCancel(ticket)}>
                      Cancel
                    </SecondaryButton>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Code Pass Modal */}
      <TicketPassModal
        isOpen={passModalOpen}
        onClose={() => setPassModalOpen(false)}
        ticket={selectedTicket}
      />

      {/* Cancel Pass Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Ticket Pass"
        maxWidth="440px"
      >
        <div style={{ padding: '20px' }}>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '16px', lineHeight: '1.6' }}>
            Are you sure you want to cancel your admission pass for{' '}
            <strong>{ticketToCancel?.meetupTitle}</strong>? In accordance with event policy, applicable refunds are processed back to your original payment method.
          </p>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Reason for Cancellation (Optional)
            </label>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Schedule conflict"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <SecondaryButton fullWidth onClick={() => setCancelModalOpen(false)}>
              Keep My Ticket
            </SecondaryButton>
            <PrimaryButton fullWidth loading={cancelling} onClick={handleConfirmCancel} style={{ background: '#E03131' }}>
              Confirm Cancellation
            </PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MyTicketsPage;
