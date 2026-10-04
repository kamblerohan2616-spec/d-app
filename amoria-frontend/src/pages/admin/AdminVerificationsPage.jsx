import React, { useState, useEffect } from 'react';
import { ShieldCheck, Check } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Buttons';
import { Modal } from '../../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../../components/ui/Feedback';

export const AdminVerificationsPage = () => {
  const toast = useToast();

  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  // Reject modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedVerifId, setSelectedVerifId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('Document image blurry or expired');

  const fetchVerifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getVerifications();
      if (res.success && Array.isArray(res.data)) {
        setVerifications(res.data);
      } else {
        setError(res.message || 'Unable to load verification queue.');
      }
    } catch {
      setError('Connection failure.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  const handleApprove = async (verifId) => {
    setProcessingId(verifId);
    try {
      const res = await adminApi.approveVerification(verifId);
      if (res.success) {
        toast.success('Verification approved. User verified badge granted.');
        fetchVerifications();
      } else {
        toast.error(res.message || 'Approval failed.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!selectedVerifId) return;

    setProcessingId(selectedVerifId);
    try {
      const res = await adminApi.rejectVerification(selectedVerifId, rejectionReason);
      if (res.success) {
        toast.info('Verification rejected with notice sent to member.');
        setRejectModalOpen(false);
        fetchVerifications();
      } else {
        toast.error(res.message || 'Rejection failed.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: '800' }}>Verification Review Queue</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Evaluate submitted government credentials and grant verified member badges.
        </p>
      </div>

      {loading ? (
        <SkeletonLoader count={3} type="card" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchVerifications} />
      ) : verifications.length === 0 ? (
        <div
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
          }}
        >
          <ShieldCheck size={36} color="var(--color-success)" style={{ margin: '0 auto 12px auto' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Queue Clean</h3>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            There are no pending identity verification dossiers requiring administrative review.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {verifications.map((v) => {
            const verifId = v.id || v.verificationId;
            const user = v.user || {};
            const isProcessing = processingId === verifId;

            return (
              <div
                key={verifId}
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
                    <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                      {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.email || 'Member'}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: '700',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: 'var(--color-accent-gold-soft)',
                        color: 'var(--color-accent-gold)',
                      }}
                    >
                      {v.documentType || 'GOVERNMENT_ID'}
                    </span>
                  </div>

                  <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                    User ID: {user.id || v.userId} • Email: {user.email || '—'}
                  </div>

                  <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
                    Doc ID / Ref: {v.documentNumber || 'Provided in submission'} • Submitted: {v.createdAt ? new Date(v.createdAt).toLocaleDateString() : 'Recent'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <SecondaryButton
                    onClick={() => {
                      setSelectedVerifId(verifId);
                      setRejectModalOpen(true);
                    }}
                    disabled={isProcessing}
                    size="sm"
                    style={{ color: 'var(--color-danger)' }}
                  >
                    Reject
                  </SecondaryButton>

                  <PrimaryButton
                    onClick={() => handleApprove(verifId)}
                    loading={isProcessing}
                    disabled={isProcessing}
                    icon={Check}
                    size="sm"
                    style={{ backgroundColor: 'var(--color-success)' }}
                  >
                    Approve
                  </PrimaryButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Verification Submission"
        subtitle="Select or input the reason for document rejection."
      >
        <form onSubmit={handleRejectSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Rejection Reason *</label>
            <select
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              style={{ height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            >
              <option value="Document image blurry or unreadable">Document image blurry or unreadable</option>
              <option value="Identification document expired">Identification document expired</option>
              <option value="Name on document does not match profile">Name on document does not match profile</option>
              <option value="Unsupported document type">Unsupported document type</option>
              <option value="Suspected fraudulent or altered document">Suspected fraudulent or altered document</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <SecondaryButton onClick={() => setRejectModalOpen(false)} size="sm">
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" size="sm" style={{ backgroundColor: 'var(--color-danger)' }}>
              Confirm Rejection
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminVerificationsPage;
