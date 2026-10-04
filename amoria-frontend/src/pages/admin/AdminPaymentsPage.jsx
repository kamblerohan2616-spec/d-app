import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Check,
  X,
  Clock,
  ShieldCheck,
  AlertCircle,
  DollarSign,
} from 'lucide-react';
import adminApi from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Buttons';
import { Modal } from '../../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../../components/ui/Feedback';

export const AdminPaymentsPage = () => {
  const toast = useToast();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [processingId, setProcessingId] = useState(null);

  // Verification modal state
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [transactionId, setTransactionId] = useState('');

  // Reject modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('Payment reference could not be verified with banking records');

  const fetchPayments = async (pageIdx = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getPayments(pageIdx, 20);
      if (res.success && res.data) {
        if (Array.isArray(res.data)) {
          setPayments(res.data);
          setTotalPages(1);
        } else if (res.data.content) {
          setPayments(res.data.content);
          setTotalPages(res.data.totalPages || 1);
        }
      } else {
        setError(res.message || 'Unable to retrieve payment records.');
      }
    } catch {
      setError('Connection interrupted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments(page);
  }, [page]);

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return;

    const paymentId = selectedPayment.id || selectedPayment.paymentId;
    setProcessingId(paymentId);
    try {
      const res = await adminApi.verifyPayment(paymentId, transactionId.trim() || null);
      if (res.success) {
        toast.success('Payment verified. Member subscription has been activated.');
        setVerifyModalOpen(false);
        setTransactionId('');
        fetchPayments(page);
      } else {
        toast.error(res.message || 'Payment verification failed.');
      }
    } catch {
      toast.error('Network error during verification.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return;

    const paymentId = selectedPayment.id || selectedPayment.paymentId;
    setProcessingId(paymentId);
    try {
      const res = await adminApi.rejectPayment(paymentId, rejectionReason);
      if (res.success) {
        toast.info('Payment order rejected.');
        setRejectModalOpen(false);
        fetchPayments(page);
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
        <h1 style={{ fontSize: '24px', fontWeight: '800' }}>Payment Authorization Desk</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Super Administrator authorization required for payment verification and subscription activation.
        </p>
      </div>

      {loading ? (
        <SkeletonLoader count={3} type="card" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchPayments(page)} />
      ) : (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-subtle)',
            overflow: 'hidden',
          }}
        >
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-canvas)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Order ID</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Member Email</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Amount</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Customer Reference</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Status</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>
                      No payment orders in queue.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => {
                    const paymentId = p.id || p.paymentId;
                    const isPending = p.status === 'PENDING';
                    const isSuccess = p.status === 'SUCCESS' || p.status === 'VERIFIED';
                    const isFailed = p.status === 'FAILED' || p.status === 'REJECTED';

                    return (
                      <tr key={paymentId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '12px 16px', fontWeight: '600' }}>#{paymentId}</td>
                        <td style={{ padding: '12px 16px' }}>{p.user?.email || p.userEmail || `User #${p.userId}`}</td>
                        <td style={{ padding: '12px 16px', fontWeight: '700' }}>${p.amount}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}>
                            {p.customerReference || '—'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: '700',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: isSuccess
                                ? 'var(--color-success-soft)'
                                : isPending
                                ? 'var(--color-warning-soft)'
                                : 'var(--color-danger-soft)',
                              color: isSuccess
                                ? 'var(--color-success)'
                                : isPending
                                ? 'var(--color-warning)'
                                : 'var(--color-danger)',
                            }}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {isPending ? (
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <PrimaryButton
                                onClick={() => {
                                  setSelectedPayment(p);
                                  setVerifyModalOpen(true);
                                }}
                                disabled={processingId === paymentId}
                                size="sm"
                                style={{ backgroundColor: 'var(--color-success)' }}
                              >
                                Verify
                              </PrimaryButton>
                              <SecondaryButton
                                onClick={() => {
                                  setSelectedPayment(p);
                                  setRejectModalOpen(true);
                                }}
                                disabled={processingId === paymentId}
                                size="sm"
                                style={{ color: 'var(--color-danger)' }}
                              >
                                Reject
                              </SecondaryButton>
                            </div>
                          ) : (
                            <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                              Processed
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Verify Modal */}
      <Modal
        isOpen={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        title="Verify Payment & Activate Membership"
        subtitle="Confirm receipt of external funds and optionally link official transaction identifier."
      >
        <form onSubmit={handleVerifySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Official Transaction ID (Optional)</label>
            <input
              type="text"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="e.g. BANK-SETTLEMENT-129038"
              style={{
                height: '42px',
                padding: '0 12px',
                fontSize: '13px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <SecondaryButton onClick={() => setVerifyModalOpen(false)} size="sm">
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              loading={processingId !== null}
              disabled={processingId !== null}
              size="sm"
              style={{ backgroundColor: 'var(--color-success)' }}
            >
              Confirm Verification
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Payment Order"
        subtitle="Confirm payment rejection reason."
      >
        <form onSubmit={handleRejectSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Rejection Reason</label>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={3}
              style={{
                padding: '10px 12px',
                fontSize: '13px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                outline: 'none',
              }}
            />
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

export default AdminPaymentsPage;
