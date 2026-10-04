import React, { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Buttons';
import { Modal } from '../../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../../components/ui/Feedback';

export const AdminReportsPage = () => {
  const toast = useToast();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Resolve modal state
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [resolveAction, setResolveAction] = useState('WARNING_ISSUED');
  const [resolveNotes, setResolveNotes] = useState('');
  const [submittingResolve, setSubmittingResolve] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getReports();
      if (res.success && Array.isArray(res.data)) {
        setReports(res.data);
      } else {
        setError(res.message || 'Unable to retrieve reports.');
      }
    } catch {
      setError('Connection interrupted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!selectedReportId) return;

    setSubmittingResolve(true);
    try {
      const res = await adminApi.resolveReport(selectedReportId, resolveAction, resolveNotes.trim());
      if (res.success) {
        toast.success('Safety report resolved.');
        setResolveModalOpen(false);
        setResolveNotes('');
        fetchReports();
      } else {
        toast.error(res.message || 'Failed to resolve report.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setSubmittingResolve(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: '800' }}>Member Safety Reports</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Triage allegations of guideline violations, harassment, and deceptive behaviors.
        </p>
      </div>

      {loading ? (
        <SkeletonLoader count={3} type="card" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchReports} />
      ) : reports.length === 0 ? (
        <div
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
          }}
        >
          <CheckCircle size={36} color="var(--color-success)" style={{ margin: '0 auto 12px auto' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '700' }}>No Pending Reports</h3>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            All reported incident tickets have been triaged and resolved.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {reports.map((r) => {
            const reportId = r.id || r.reportId;
            const isResolved = r.status === 'RESOLVED' || r.status === 'DISMISSED';

            return (
              <div
                key={reportId}
                style={{
                  padding: '20px 24px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-subtle)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: '700',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: 'var(--color-danger-soft)',
                        color: 'var(--color-danger)',
                      }}
                    >
                      {r.reason || 'VIOLATION'}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                      Ticket #{reportId} • Reported: {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recent'}
                    </span>
                  </div>

                  <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text-primary)', marginTop: '6px' }}>
                    Reported User ID: {r.reportedUserId} (Reporter ID: {r.reporterUserId || 'Anonymous'})
                  </div>

                  {r.description && (
                    <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', fontStyle: 'italic' }}>
                      “{r.description}”
                    </p>
                  )}
                </div>

                <div>
                  {!isResolved ? (
                    <PrimaryButton
                      onClick={() => {
                        setSelectedReportId(reportId);
                        setResolveModalOpen(true);
                      }}
                      size="sm"
                    >
                      Triage & Resolve
                    </PrimaryButton>
                  ) : (
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: '600',
                        color: 'var(--color-success)',
                      }}
                    >
                      Resolved: {r.resolutionAction || 'Action taken'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Resolve Report Modal */}
      <Modal
        isOpen={resolveModalOpen}
        onClose={() => setResolveModalOpen(false)}
        title="Resolve Safety Report"
        subtitle="Select disciplinary or dismissal action for this incident."
      >
        <form onSubmit={handleResolveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Resolution Action *</label>
            <select
              value={resolveAction}
              onChange={(e) => setResolveAction(e.target.value)}
              style={{ height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            >
              <option value="WARNING_ISSUED">Issue Formal Warning to Member</option>
              <option value="ACCOUNT_SUSPENDED">Suspend Member Account</option>
              <option value="PERMANENT_BAN">Permanently Ban Member</option>
              <option value="DISMISSED">Dismiss Report (No Violation Found)</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Moderator Notes</label>
            <textarea
              value={resolveNotes}
              onChange={(e) => setResolveNotes(e.target.value)}
              placeholder="Internal record of rationale and evidence review..."
              rows={3}
              style={{ padding: '10px 12px', fontSize: '13px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <SecondaryButton onClick={() => setResolveModalOpen(false)} size="sm">
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={submittingResolve} disabled={submittingResolve} size="sm">
              Confirm Resolution
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminReportsPage;
