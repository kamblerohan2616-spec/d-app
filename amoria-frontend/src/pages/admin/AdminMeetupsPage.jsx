import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  Edit,
  QrCode,
  Users,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  MapPin,
  Clock,
  Download,
} from 'lucide-react';
import { meetupApi } from '../../api/meetupApi';
import adminApi from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Buttons';
import { Modal } from '../../components/ui/Overlays';

export const AdminMeetupsPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [overview, setOverview] = useState(null);
  const [meetups, setMeetups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Cancel Modal State
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedMeetupForCancel, setSelectedMeetupForCancel] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const fetchOverview = async () => {
    try {
      const res = await meetupApi.getAdminOverview();
      if (res.data?.data) {
        setOverview(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load overview', err);
    }
  };

  const fetchMeetups = async () => {
    setLoading(true);
    try {
      const res = await meetupApi.getAdminMeetups({
        status: statusFilter,
        search,
        page,
        size: 15,
      });
      if (res.data?.data?.content) {
        setMeetups(res.data.data.content);
        setTotalPages(res.data.data.totalPages || 1);
      } else {
        setMeetups([]);
      }
    } catch (err) {
      console.error('Failed to load admin meetups', err);
      toast.error('Could not load meetups list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  useEffect(() => {
    fetchMeetups();
  }, [statusFilter, search, page]);

  const handleTogglePublish = async (meetup) => {
    try {
      if (meetup.status === 'DRAFT') {
        await meetupApi.publishMeetup(meetup.id);
        toast.success(`Published "${meetup.title}"`);
      } else {
        await meetupApi.unpublishMeetup(meetup.id);
        toast.info(`Unpublished "${meetup.title}" to DRAFT`);
      }
      fetchMeetups();
      fetchOverview();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleOpenCancelModal = (meetup) => {
    setSelectedMeetupForCancel(meetup);
    setCancelReason('');
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedMeetupForCancel) return;
    setCancelling(true);
    try {
      await meetupApi.cancelMeetup(selectedMeetupForCancel.id, cancelReason);
      toast.success(`Cancelled "${selectedMeetupForCancel.title}". Attendees notified.`);
      setCancelModalOpen(false);
      fetchMeetups();
      fetchOverview();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel meetup');
    } finally {
      setCancelling(false);
    }
  };

  const formatDate = (isoStr) => {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return isoStr;
    }
  };

  const formatCurrency = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amt || 0);
  };

  return (
    <div style={{ padding: '24px 28px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text-primary)', margin: '0 0 6px' }}>
            Meetups & Ticket Management
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
            Curate official gatherings, manage multi-tier ticket capacity, and monitor entrance check-in gates.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <SecondaryButton
            onClick={() => adminApi.downloadExport('meetups')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Download size={16} />
            <span>Export Meetups CSV</span>
          </SecondaryButton>
          <NavLink to="/admin/meetups/new">
            <PrimaryButton icon={Plus}>Create New Meetup</PrimaryButton>
          </NavLink>
        </div>
      </div>

      {/* KPI Overview Grid */}
      {overview && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
          <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: '600' }}>
              <span>Total Gatherings</span>
              <Calendar size={16} color="var(--color-primary)" />
            </div>
            <div style={{ fontSize: '24px', fontWeight: '800', marginTop: '8px', color: 'var(--color-text-primary)' }}>
              {overview.totalMeetups}
            </div>
            <div style={{ fontSize: '11px', color: '#2D8A66', marginTop: '4px' }}>
              {overview.upcomingMeetups} upcoming active
            </div>
          </div>

          <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: '600' }}>
              <span>Tickets Issued</span>
              <Users size={16} color="var(--color-accent-gold, #C5A059)" />
            </div>
            <div style={{ fontSize: '24px', fontWeight: '800', marginTop: '8px', color: 'var(--color-text-primary)' }}>
              {overview.totalTicketsSold}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
              confirmed bookings
            </div>
          </div>

          <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: '600' }}>
              <span>Total Revenue</span>
              <CreditCard size={16} color="#2D8A66" />
            </div>
            <div style={{ fontSize: '24px', fontWeight: '800', marginTop: '8px', color: 'var(--color-text-primary)' }}>
              {formatCurrency(overview.totalConfirmedRevenue)}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
              Refunds: {formatCurrency(overview.totalRefundedAmount)}
            </div>
          </div>

          <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: '600' }}>
              <span>Total Check-Ins</span>
              <QrCode size={16} color="#4C6EF5" />
            </div>
            <div style={{ fontSize: '24px', fontWeight: '800', marginTop: '8px', color: 'var(--color-text-primary)' }}>
              {overview.totalCheckIns}
            </div>
            <div style={{ fontSize: '11px', color: '#4C6EF5', marginTop: '4px' }}>
              verified entrance admissions
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div style={{ background: '#FFFFFF', padding: '16px 20px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '240px', display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--color-surface, #F8F7F5)', padding: '8px 14px', borderRadius: 'var(--radius-md)' }}>
          <Search size={16} color="var(--color-text-tertiary)" />
          <input
            type="text"
            placeholder="Search meetups by title or city..."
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
          <option value="DRAFT">DRAFT</option>
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="SOLD_OUT">SOLD OUT</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>

      {/* Meetups Table */}
      <div style={{ background: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface, #F8F7F5)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', fontWeight: '700' }}>
              <th style={{ padding: '14px 18px' }}>Meetup Title & Category</th>
              <th style={{ padding: '14px 18px' }}>Location & Date</th>
              <th style={{ padding: '14px 18px' }}>Capacity & Sold</th>
              <th style={{ padding: '14px 18px' }}>Status</th>
              <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>
                  Loading platform meetups...
                </td>
              </tr>
            ) : meetups.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>
                  No meetups found matching query.
                </td>
              </tr>
            ) : (
              meetups.map((m) => {
                const sold = m.totalCapacity - m.remainingCapacity;
                const statusColors = {
                  PUBLISHED: { bg: '#EBFBEE', text: '#2D8A66' },
                  DRAFT: { bg: '#F1F3F5', text: '#495057' },
                  SOLD_OUT: { bg: '#FFF5F5', text: '#E03131' },
                  CANCELLED: { bg: '#FFF5F5', text: '#C92A2A' },
                  COMPLETED: { bg: '#E7F5FF', text: '#1971C2' },
                }[m.status] || { bg: '#F1F3F5', text: '#495057' };

                return (
                  <tr key={m.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    {/* Title & Media */}
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {m.coverImageUrl && (
                          <img
                            src={m.coverImageUrl}
                            alt=""
                            style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }}
                          />
                        )}
                        <div>
                          <div style={{ fontWeight: '700', color: 'var(--color-text-primary)' }}>
                            {m.title}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                            {m.categoryName || m.categoryCode}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Location & Date */}
                    <td style={{ padding: '14px 18px' }}>
                      <div>{m.city}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                        {formatDate(m.startDateTime)}
                      </div>
                    </td>

                    {/* Capacity */}
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: '600' }}>
                        {sold} / {m.totalCapacity} spots
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                        {m.remainingCapacity} remaining
                      </div>
                    </td>

                    {/* Status Badge */}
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
                        {m.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                        <NavLink
                          to={`/admin/meetups/${m.id}/checkin`}
                          title="Entrance QR Scanner"
                          style={{
                            padding: '6px',
                            borderRadius: '6px',
                            background: '#F1F3F5',
                            color: 'var(--color-text-primary)',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <QrCode size={16} />
                        </NavLink>

                        <NavLink
                          to={`/admin/meetups/${m.id}/attendees`}
                          title="Attendees Roster"
                          style={{
                            padding: '6px',
                            borderRadius: '6px',
                            background: '#F1F3F5',
                            color: 'var(--color-text-primary)',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <Users size={16} />
                        </NavLink>

                        <NavLink
                          to={`/admin/meetups/${m.id}/edit`}
                          title="Edit Configuration"
                          style={{
                            padding: '6px',
                            borderRadius: '6px',
                            background: '#F1F3F5',
                            color: 'var(--color-text-primary)',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <Edit size={16} />
                        </NavLink>

                        {m.status === 'DRAFT' && (
                          <button
                            onClick={() => handleTogglePublish(m)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '6px',
                              border: 'none',
                              background: '#EBFBEE',
                              color: '#2D8A66',
                              fontWeight: '600',
                              fontSize: '11px',
                              cursor: 'pointer',
                            }}
                          >
                            Publish
                          </button>
                        )}

                        {m.status === 'PUBLISHED' && (
                          <button
                            onClick={() => handleTogglePublish(m)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '6px',
                              border: 'none',
                              background: '#FFF4E6',
                              color: '#D9480F',
                              fontWeight: '600',
                              fontSize: '11px',
                              cursor: 'pointer',
                            }}
                          >
                            Unpublish
                          </button>
                        )}

                        {m.status !== 'CANCELLED' && m.status !== 'COMPLETED' && (
                          <button
                            onClick={() => handleOpenCancelModal(m)}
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
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Cancel Event Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Official Meetup"
        maxWidth="440px"
      >
        <div style={{ padding: '20px' }}>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '16px', lineHeight: '1.6' }}>
            Are you sure you want to cancel{' '}
            <strong>{selectedMeetupForCancel?.title}</strong>? This action will invalidate all issued tickets, close ticket sales, and automatically notify all registered attendees.
          </p>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Cancellation Reason *
            </label>
            <input
              type="text"
              required
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Unforeseen venue maintenance"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <SecondaryButton fullWidth onClick={() => setCancelModalOpen(false)}>
              Back
            </SecondaryButton>
            <PrimaryButton fullWidth loading={cancelling} onClick={handleConfirmCancel} style={{ background: '#E03131' }}>
              Confirm & Cancel Event
            </PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminMeetupsPage;
