import React, { useState, useEffect } from 'react';
import { useParams, NavLink } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  QrCode,
  Download,
  RotateCcw,
} from 'lucide-react';
import { meetupApi } from '../../api/meetupApi';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Buttons';
import { Modal } from '../../components/ui/Overlays';

export const AdminAttendeesPage = () => {
  const { id } = useParams();
  const toast = useToast();

  const [meetup, setMeetup] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);

  // Refund Modal State
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [selectedAttendee, setSelectedAttendee] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [refunding, setRefunding] = useState(false);

  const fetchMeetupAndAttendees = async () => {
    setLoading(true);
    try {
      const meetupRes = await meetupApi.getAdminMeetupDetail(id);
      if (meetupRes.data?.data) {
        setMeetup(meetupRes.data.data);
      }

      const res = await meetupApi.getAttendees(id, {
        status: statusFilter,
        search,
        page,
        size: 50,
      });
      if (res.data?.data?.content) {
        setAttendees(res.data.data.content);
      } else {
        setAttendees([]);
      }
    } catch (err) {
      console.error('Failed to load attendees', err);
      toast.error('Could not load attendees list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetupAndAttendees();
  }, [id, statusFilter, search, page]);

  const handleOpenRefund = (att) => {
    setSelectedAttendee(att);
    setRefundReason('Administrative concession / attendee request');
    setRefundModalOpen(true);
  };

  const handleConfirmRefund = async () => {
    if (!selectedAttendee) return;
    setRefunding(true);
    try {
      await meetupApi.processRefund(selectedAttendee.bookingReference, {
        reason: refundReason.trim(),
      });
      toast.success(`Refund processed for ${selectedAttendee.attendeeName}`);
      setRefundModalOpen(false);
      fetchMeetupAndAttendees();
    } catch (err) {
      console.error('Refund failed', err);
      toast.error(err.response?.data?.message || 'Failed to process refund');
    } finally {
      setRefunding(false);
    }
  };

  const handleExportCSV = () => {
    if (attendees.length === 0) return;
    const headers = ['Ticket Number', 'Attendee Name', 'Attendee Email', 'Tier', 'Status', 'Booking Ref', 'Checked In At'];
    const rows = attendees.map((a) => [
      a.ticketNumber,
      `"${a.attendeeName}"`,
      a.attendeeEmail,
      `"${a.ticketTypeName}"`,
      a.ticketStatus,
      a.bookingReference,
      a.checkedInAt || '',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `attendees-${meetup?.slug || id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (isoStr) => {
    if (!isoStr) return '—';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoStr;
    }
  };

  return (
    <div style={{ padding: '24px 28px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <NavLink to="/admin/meetups" style={{ color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center' }}>
            <ArrowLeft size={18} />
          </NavLink>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: '800', margin: 0, color: 'var(--color-text-primary)' }}>
              Attendee Roster
            </h1>
            <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              {meetup?.title} ({meetup?.city})
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <SecondaryButton size="sm" icon={Download} onClick={handleExportCSV}>
            Export CSV
          </SecondaryButton>
          <NavLink to={`/admin/meetups/${id}/checkin`}>
            <PrimaryButton size="sm" icon={QrCode}>
              Open Scanner Gate
            </PrimaryButton>
          </NavLink>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ background: '#FFFFFF', padding: '16px 20px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '240px', display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--color-surface, #F8F7F5)', padding: '8px 14px', borderRadius: 'var(--radius-md)' }}>
          <Search size={16} color="var(--color-text-tertiary)" />
          <input
            type="text"
            placeholder="Search attendees by name, email or ticket code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ border: 'none', background: 'transparent', width: '100%', fontSize: '13px', outline: 'none' }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: '8px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', background: '#FFFFFF', outline: 'none' }}
        >
          <option value="">All Statuses</option>
          <option value="VALID">VALID (Not Checked In)</option>
          <option value="CHECKED_IN">CHECKED_IN</option>
          <option value="CANCELLED">CANCELLED</option>
          <option value="REFUNDED">REFUNDED</option>
        </select>
      </div>

      {/* Attendee Roster Table */}
      <div style={{ background: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface, #F8F7F5)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', fontWeight: '700' }}>
              <th style={{ padding: '14px 18px' }}>Attendee Name & Email</th>
              <th style={{ padding: '14px 18px' }}>Ticket Code & Tier</th>
              <th style={{ padding: '14px 18px' }}>Purchase Time</th>
              <th style={{ padding: '14px 18px' }}>Admission Status</th>
              <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>
                  Loading attendee roster...
                </td>
              </tr>
            ) : attendees.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>
                  No attendees found matching filter.
                </td>
              </tr>
            ) : (
              attendees.map((att) => {
                const statusColors = {
                  CHECKED_IN: { bg: '#EBFBEE', text: '#2D8A66' },
                  VALID: { bg: '#F8F9FA', text: '#1C2024' },
                  CANCELLED: { bg: '#FFF5F5', text: '#E03131' },
                  REFUNDED: { bg: '#FFF5F5', text: '#C92A2A' },
                }[att.ticketStatus] || { bg: '#F1F3F5', text: '#495057' };

                return (
                  <tr key={att.ticketId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        {att.attendeeName}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                        {att.attendeeEmail}
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontFamily: 'monospace', fontWeight: '700' }}>{att.ticketNumber}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-primary)', marginTop: '2px' }}>
                        {att.ticketTypeName} (₹{att.unitPrice})
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div>{formatDate(att.purchasedAt)}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                        Ref: {att.bookingReference}
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 8px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '11px',
                          fontWeight: '700',
                          backgroundColor: statusColors.bg,
                          color: statusColors.text,
                        }}
                      >
                        {att.ticketStatus}
                      </span>
                      {att.checkedInAt && (
                        <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', marginTop: '3px' }}>
                          At {formatDate(att.checkedInAt)}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      {att.ticketStatus !== 'CANCELLED' && att.ticketStatus !== 'REFUNDED' && (
                        <button
                          onClick={() => handleOpenRefund(att)}
                          style={{
                            padding: '5px 10px',
                            borderRadius: '6px',
                            border: 'none',
                            background: '#FFF5F5',
                            color: '#E03131',
                            fontWeight: '600',
                            fontSize: '11px',
                            cursor: 'pointer',
                          }}
                        >
                          Process Refund
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Refund Modal */}
      <Modal
        isOpen={refundModalOpen}
        onClose={() => setRefundModalOpen(false)}
        title="Process Ticket Refund"
        maxWidth="440px"
      >
        <div style={{ padding: '20px' }}>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '16px', lineHeight: '1.6' }}>
            Process refund of <strong>₹{selectedAttendee?.unitPrice}</strong> for{' '}
            <strong>{selectedAttendee?.attendeeName}</strong> ({selectedAttendee?.ticketNumber})? This will immediately invalidate the digital admission pass.
          </p>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Reason for Refund *
            </label>
            <input
              type="text"
              required
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              placeholder="e.g. Requested cancellation before deadline"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <SecondaryButton fullWidth onClick={() => setRefundModalOpen(false)}>
              Back
            </SecondaryButton>
            <PrimaryButton fullWidth loading={refunding} onClick={handleConfirmRefund} style={{ background: '#E03131' }}>
              Confirm Refund
            </PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminAttendeesPage;
