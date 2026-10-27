import React, { useState, useEffect, useMemo } from 'react';
import { Download, Search, RefreshCw, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Buttons';
import { Modal } from '../../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../../components/ui/Feedback';
import { formatCurrency } from '../../utils/formatters';

export const AdminPaymentsPage = () => {
  const toast = useToast();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [processingId, setProcessingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'SUCCESS' | 'FAILED'
  const [searchTerm, setSearchTerm] = useState('');

  // Verification modal state
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [transactionId, setTransactionId] = useState('');

  // Reject modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('Payment reference could not be verified with banking records');

  // Refund modal state
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundReason, setRefundReason] = useState('Customer requested cancellation');

  const fetchPayments = async (pageIdx = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getPayments(pageIdx, 50);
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

  const underReviewCount = useMemo(
    () => payments.filter((p) => p.status === 'UNDER_REVIEW' || p.status === 'PENDING').length,
    [payments]
  );
  const successCount = useMemo(
    () => payments.filter((p) => p.status === 'SUCCESS' || p.status === 'VERIFIED').length,
    [payments]
  );
  const failedCount = useMemo(
    () => payments.filter((p) => p.status === 'FAILED' || p.status === 'REFUNDED' || p.status === 'CANCELLED').length,
    [payments]
  );

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      // 1. Status Filter
      if (statusFilter === 'PENDING') {
        if (p.status !== 'UNDER_REVIEW' && p.status !== 'PENDING') return false;
      } else if (statusFilter === 'SUCCESS') {
        if (p.status !== 'SUCCESS' && p.status !== 'VERIFIED') return false;
      } else if (statusFilter === 'FAILED') {
        if (p.status !== 'FAILED' && p.status !== 'REFUNDED' && p.status !== 'CANCELLED') return false;
      }

      // 2. Search Term
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const email = (p.user?.email || p.userEmail || '').toLowerCase();
        const utr = (p.customerReference || '').toLowerCase();
        const orderId = (p.providerOrderId || '').toLowerCase();
        const paymentId = String(p.id || p.paymentId || '');
        const txnId = (p.transactionId || p.providerPaymentId || '').toLowerCase();
        return (
          email.includes(q) ||
          utr.includes(q) ||
          orderId.includes(q) ||
          paymentId.includes(q) ||
          txnId.includes(q)
        );
      }
      return true;
    });
  }, [payments, statusFilter, searchTerm]);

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

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return;

    const paymentId = selectedPayment.id || selectedPayment.paymentId;
    setProcessingId(paymentId);
    try {
      const res = await adminApi.refundPayment(paymentId, refundReason);
      if (res.success) {
        const refundStatus = (res.data?.refundStatus || '').toLowerCase();
        if (refundStatus === 'processed' || refundStatus === 'success') {
          toast.success('Genuine refund completed via Razorpay. Subscription cancelled.');
        } else if (refundStatus === 'pending') {
          toast.info('Refund submitted to Razorpay (pending bank processing).');
        } else if (refundStatus === 'failed') {
          toast.error('Provider reported refund failure.');
        } else {
          toast.success('Refund request submitted to Razorpay. Subscription cancelled.');
        }
        setRefundModalOpen(false);
        fetchPayments(page);
      } else {
        toast.error(res.message || 'Refund processing failed.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refund processing failed.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800' }}>Payment Verification Desk</h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Verify member payments and activate premium membership subscriptions.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => fetchPayments(page)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: 'var(--radius-lg, 10px)',
              border: '1px solid var(--color-border)',
              backgroundColor: '#FFFFFF',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '600',
            }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <SecondaryButton
            onClick={() => adminApi.downloadExport('payments')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Download size={15} />
            <span>Export CSV</span>
          </SecondaryButton>
        </div>
      </div>

      {/* Urgent Action Alert for Payments Under Review */}
      {underReviewCount > 0 && (
        <div
          style={{
            backgroundColor: '#FEF3C7',
            border: '1.5px solid #F59E0B',
            borderRadius: 'var(--radius-xl, 16px)',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#FDE68A',
                color: '#D97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <AlertCircle size={22} />
            </div>
            <div>
              <div style={{ fontWeight: '800', color: '#92400E', fontSize: '14px' }}>
                {underReviewCount} Member Payment{underReviewCount > 1 ? 's' : ''} Waiting for Verification
              </div>
              <div style={{ fontSize: '12px', color: '#B45309', marginTop: '2px' }}>
                Members have submitted UPI UTR reference numbers. Click &quot;Verify&quot; below to immediately grant them Premium access.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusFilter('PENDING')}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: '#D97706',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(217, 119, 6, 0.25)',
            }}
          >
            Show Pending Only ({underReviewCount})
          </button>
        </div>
      )}

      {/* Filter Tabs and Search Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: 'All Orders', count: payments.length },
            { id: 'PENDING', label: 'Under Review / Pending', count: underReviewCount, color: '#D97706' },
            { id: 'SUCCESS', label: 'Verified & Active', count: successCount, color: '#16A34A' },
            { id: 'FAILED', label: 'Failed / Refunded', count: failedCount },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(0);
              }}
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-full)',
                border:
                  statusFilter === tab.id
                    ? '1.5px solid var(--color-primary)'
                    : '1px solid var(--color-border)',
                backgroundColor:
                  statusFilter === tab.id ? 'var(--color-primary-soft)' : '#FFFFFF',
                color:
                  statusFilter === tab.id ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                fontWeight: statusFilter === tab.id ? '700' : '500',
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{tab.label}</span>
              {tab.count != null && (
                <span
                  style={{
                    backgroundColor: tab.color ? `${tab.color}22` : 'rgba(0,0,0,0.06)',
                    color: tab.color || 'inherit',
                    padding: '2px 7px',
                    borderRadius: '10px',
                    fontSize: '11px',
                    fontWeight: '700',
                  }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: '260px' }}>
          <Search
            size={14}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-tertiary)',
            }}
          />
          <input
            type="text"
            placeholder="Search by UTR, Email, or Order ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '9px 12px 9px 34px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--color-border)',
              fontSize: '13px',
              outline: 'none',
              backgroundColor: '#FFFFFF',
            }}
          />
        </div>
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
          {/* Desktop / Tablet Table View */}
          <div className="admin-payments-desktop" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-canvas)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Order ID</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Member Email</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Amount</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Gateway & Order ID</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Reference / Submitted UTR</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Status</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>
                      {searchTerm
                        ? `No payments matching "${searchTerm}"`
                        : statusFilter !== 'ALL'
                        ? 'No payments found for this status filter.'
                        : 'No payment orders in queue.'}
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((p) => {
                    const paymentId = p.id || p.paymentId;
                    const isPending = p.status === 'PENDING' || p.status === 'UNDER_REVIEW';
                    const isRefunded = p.status === 'REFUNDED';
                    const isSuccess = (p.status === 'SUCCESS' || p.status === 'VERIFIED') && !isRefunded;

                    return (
                      <tr
                        key={paymentId}
                        style={{
                          borderBottom: '1px solid var(--color-border)',
                          backgroundColor:
                            p.status === 'UNDER_REVIEW'
                              ? 'rgba(245, 158, 11, 0.08)'
                              : isPending
                              ? 'rgba(245, 158, 11, 0.03)'
                              : 'transparent',
                          borderLeft:
                            p.status === 'UNDER_REVIEW'
                              ? '4px solid #D97706'
                              : '4px solid transparent',
                        }}
                      >
                        <td style={{ padding: '12px 16px', fontWeight: '700' }}>#{paymentId}</td>
                        <td style={{ padding: '12px 16px', fontWeight: '600' }}>{p.user?.email || p.userEmail || `User #${p.userId}`}</td>
                        <td style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-primary)' }}>
                          {formatCurrency(p.amount, p.currency || 'INR')}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span style={{ fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                              {p.provider || 'UPI_QR'}
                            </span>
                            {p.providerOrderId ? (
                              <span style={{ fontFamily: 'monospace', fontSize: '11px', color: 'var(--color-primary)' }}>
                                {p.providerOrderId}
                              </span>
                            ) : (
                              <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>—</span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                            {p.customerReference && (
                              <div
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  backgroundColor: '#FEF3C7',
                                  color: '#92400E',
                                  padding: '3px 8px',
                                  borderRadius: '6px',
                                  fontFamily: 'monospace',
                                  fontSize: '12px',
                                  fontWeight: '800',
                                  border: '1px solid #FCD34D',
                                  width: 'fit-content',
                                }}
                              >
                                UTR: {p.customerReference}
                              </div>
                            )}
                            {p.providerPaymentId && (
                              <span style={{ fontFamily: 'monospace', fontSize: '11px', color: 'var(--color-success)', fontWeight: '600' }}>
                                {p.providerPaymentId}
                              </span>
                            )}
                            {!p.providerPaymentId && !p.customerReference && (
                              <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>—</span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '700',
                                padding: '2px 8px',
                                borderRadius: 'var(--radius-full)',
                                display: 'inline-block',
                                width: 'fit-content',
                                backgroundColor: isSuccess
                                  ? 'var(--color-success-soft)'
                                  : isPending
                                  ? 'var(--color-warning-soft)'
                                  : isRefunded
                                  ? (p.refundStatus?.toLowerCase() === 'failed'
                                      ? 'var(--color-danger-soft)'
                                      : p.refundStatus?.toLowerCase() === 'pending'
                                      ? 'var(--color-warning-soft)'
                                      : 'rgba(180, 83, 9, 0.15)')
                                  : 'var(--color-danger-soft)',
                                color: isSuccess
                                  ? 'var(--color-success)'
                                  : isPending
                                  ? 'var(--color-warning)'
                                  : isRefunded
                                  ? (p.refundStatus?.toLowerCase() === 'failed'
                                      ? 'var(--color-danger)'
                                      : p.refundStatus?.toLowerCase() === 'pending'
                                      ? 'var(--color-warning)'
                                      : '#b45309')
                                  : 'var(--color-danger)',
                              }}
                            >
                              {isRefunded
                                ? (p.refundStatus?.toLowerCase() === 'processed' || p.refundStatus?.toUpperCase() === 'SUCCESS'
                                    ? 'REFUND COMPLETED'
                                    : p.refundStatus?.toLowerCase() === 'pending'
                                    ? 'REFUND PENDING'
                                    : p.refundStatus?.toLowerCase() === 'failed'
                                    ? 'REFUND FAILED'
                                    : 'REFUNDED')
                                : p.status}
                            </span>
                            {isRefunded && (
                              <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)' }}>
                                {p.providerRefundId ? `Ref: ${p.providerRefundId}` : p.refundReason || 'Refund recorded'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {isPending ? (
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <PrimaryButton
                                onClick={() => {
                                  setSelectedPayment(p);
                                  setTransactionId(p.customerReference || '');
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
                          ) : isSuccess ? (
                            <SecondaryButton
                              onClick={() => {
                                setSelectedPayment(p);
                                setRefundReason('Customer requested cancellation');
                                setRefundModalOpen(true);
                              }}
                              disabled={processingId === paymentId}
                              size="sm"
                              style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}
                            >
                              Refund
                            </SecondaryButton>
                          ) : isRefunded ? (
                            <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}>
                              Refund Processed
                            </span>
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

          {/* Mobile Card View (<= 768px) */}
          <div className="admin-payments-mobile" style={{ padding: '12px', display: 'none', flexDirection: 'column', gap: '12px' }}>
            {filteredPayments.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: '13px' }}>
                {searchTerm
                  ? `No payments matching "${searchTerm}"`
                  : statusFilter !== 'ALL'
                  ? 'No payments found for this status filter.'
                  : 'No payment orders in queue.'}
              </div>
            ) : (
              filteredPayments.map((p) => {
                const paymentId = p.id || p.paymentId;
                const isPending = p.status === 'PENDING' || p.status === 'UNDER_REVIEW';
                const isRefunded = p.status === 'REFUNDED';
                const isSuccess = (p.status === 'SUCCESS' || p.status === 'VERIFIED') && !isRefunded;

                return (
                  <div
                    key={paymentId}
                    style={{
                      padding: '14px',
                      backgroundColor: 'var(--color-canvas)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: '700', fontSize: '13px' }}>Order #{paymentId}</span>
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
                            : isRefunded
                            ? (p.refundStatus?.toLowerCase() === 'failed'
                                ? 'var(--color-danger-soft)'
                                : p.refundStatus?.toLowerCase() === 'pending'
                                ? 'var(--color-warning-soft)'
                                : 'rgba(180, 83, 9, 0.15)')
                            : 'var(--color-danger-soft)',
                          color: isSuccess
                            ? 'var(--color-success)'
                            : isPending
                            ? 'var(--color-warning)'
                            : isRefunded
                            ? (p.refundStatus?.toLowerCase() === 'failed'
                                ? 'var(--color-danger)'
                                : p.refundStatus?.toLowerCase() === 'pending'
                                ? 'var(--color-warning)'
                                : '#b45309')
                            : 'var(--color-danger)',
                        }}
                      >
                        {isRefunded
                          ? (p.refundStatus?.toLowerCase() === 'processed' || p.refundStatus?.toUpperCase() === 'SUCCESS'
                              ? 'REFUND COMPLETED'
                              : p.refundStatus?.toLowerCase() === 'pending'
                              ? 'REFUND PENDING'
                              : p.refundStatus?.toLowerCase() === 'failed'
                              ? 'REFUND FAILED'
                              : 'REFUNDED')
                          : p.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                      <strong>Member:</strong> {p.user?.email || p.userEmail || `User #${p.userId}`}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                      <span>Amount:</span>
                      <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>
                        {formatCurrency(p.amount, p.currency || 'INR')}
                      </span>
                    </div>

                    {p.providerOrderId && (
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                        <strong>Razorpay Order:</strong>{' '}
                        <span style={{ fontFamily: 'monospace', color: 'var(--color-primary)' }}>{p.providerOrderId}</span>
                      </div>
                    )}

                    {p.providerPaymentId && (
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                        <strong>Razorpay Payment:</strong>{' '}
                        <span style={{ fontFamily: 'monospace', color: 'var(--color-success)' }}>{p.providerPaymentId}</span>
                      </div>
                    )}

                    {p.customerReference && (
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                        <strong>Reference / UTR:</strong>{' '}
                        <span style={{ fontFamily: 'monospace', wordBreak: 'break-all', fontWeight: '600', color: 'var(--color-primary)' }}>
                          {p.customerReference}
                        </span>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                      {isPending && (
                        <>
                          <PrimaryButton
                            onClick={() => {
                              setSelectedPayment(p);
                              setTransactionId(p.customerReference || '');
                              setVerifyModalOpen(true);
                            }}
                            disabled={processingId === paymentId}
                            size="sm"
                            style={{ flex: 1, backgroundColor: 'var(--color-success)' }}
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
                            style={{ flex: 1, color: 'var(--color-danger)' }}
                          >
                            Reject
                          </SecondaryButton>
                        </>
                      )}

                      {isSuccess && (
                        <SecondaryButton
                          onClick={() => {
                            setSelectedPayment(p);
                            setRefundReason('Customer requested cancellation');
                            setRefundModalOpen(true);
                          }}
                          disabled={processingId === paymentId}
                          size="sm"
                          style={{ flex: 1, color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}
                        >
                          Execute Refund
                        </SecondaryButton>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', padding: '14px', borderTop: '1px solid var(--color-border)' }}>
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: '#FFFFFF', cursor: 'pointer' }}
              >
                Previous
              </button>
              <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: '#FFFFFF', cursor: 'pointer' }}
              >
                Next
              </button>
            </div>
          )}

          <style>{`
            @media (max-width: 768px) {
              .admin-payments-desktop { display: none !important; }
              .admin-payments-mobile { display: flex !important; }
            }
          `}</style>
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
          {selectedPayment && (
            <div style={{
              backgroundColor: 'var(--color-canvas)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 14px',
              fontSize: '13px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <div><strong>Member:</strong> {selectedPayment.user?.email || selectedPayment.userEmail || `User #${selectedPayment.userId}`}</div>
              <div><strong>Amount:</strong> {formatCurrency(selectedPayment.amount, selectedPayment.currency || 'INR')}</div>
              {selectedPayment.customerReference && (
                <div style={{
                  marginTop: '4px',
                  padding: '8px 10px',
                  backgroundColor: 'var(--color-warning-soft)',
                  border: '1px solid var(--color-warning-border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--color-warning)',
                  fontWeight: '600',
                  fontSize: '12px'
                }}>
                  Submitted UTR / Ref: <span style={{ fontFamily: 'monospace' }}>{selectedPayment.customerReference}</span>
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Official Transaction ID / Bank Reference</label>
            <input
              type="text"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="e.g. 12-digit UTR or Bank Settlement ID"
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

      {/* Refund Modal */}
      <Modal
        isOpen={refundModalOpen}
        onClose={() => setRefundModalOpen(false)}
        title="Execute Payment Refund"
        subtitle="Initiate authentic refund via Razorpay and cancel the associated membership."
      >
        <form onSubmit={handleRefundSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {selectedPayment && (
            <div
              style={{
                padding: '12px',
                backgroundColor: 'var(--color-canvas)',
                borderRadius: 'var(--radius-md)',
                fontSize: '13px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <div><strong>Payment ID:</strong> #{selectedPayment.id || selectedPayment.paymentId}</div>
              <div><strong>Gateway:</strong> {selectedPayment.provider || 'RAZORPAY'}</div>
              {selectedPayment.providerPaymentId && (
                <div><strong>Razorpay Payment:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedPayment.providerPaymentId}</span></div>
              )}
              {selectedPayment.providerOrderId && (
                <div><strong>Razorpay Order:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedPayment.providerOrderId}</span></div>
              )}
              <div><strong>Amount:</strong> {formatCurrency(selectedPayment.amount, selectedPayment.currency || 'INR')}</div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Refund Reason</label>
            <textarea
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              rows={3}
              required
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
            <SecondaryButton onClick={() => setRefundModalOpen(false)} size="sm">
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              loading={processingId !== null}
              disabled={processingId !== null}
              size="sm"
              style={{ backgroundColor: 'var(--color-danger)' }}
            >
              Confirm Genuine Refund
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminPaymentsPage;
