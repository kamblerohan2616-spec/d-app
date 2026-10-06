import React, { useState, useEffect } from 'react';
import {
  HeartHandshake,
  UserCheck,
  Sparkles,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Send,
  User,
  FileText
} from 'lucide-react';
import adminApi from '../../api/adminApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Buttons';
import { Modal } from '../../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../../components/ui/Feedback';
import { Badge } from '../../components/ui/Badges';

export const AdminMatchmakerPage = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [processingId, setProcessingId] = useState(null);

  // Recommend Modal State
  const [recommendModalOpen, setRecommendModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [candidateId, setCandidateId] = useState('');
  const [reason, setReason] = useState('');
  const [matchmakerNote, setMatchmakerNote] = useState('');
  const [privateNote, setPrivateNote] = useState('');
  const [submittingRec, setSubmittingRec] = useState(false);

  // View Details Modal State
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [viewingRequest, setViewingRequest] = useState(null);

  const fetchRequests = async (pageNumber = 0) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getMatchmakerRequests(pageNumber, 15);
      if (res && res.success && res.data) {
        const pageData = res.data;
        setRequests(pageData.content || []);
        setTotalPages(pageData.totalPages || 1);
        setTotalElements(pageData.totalElements || 0);
        setPage(pageData.number || pageNumber);
      } else {
        setError(res?.message || 'Unable to retrieve matchmaker queue.');
      }
    } catch {
      setError('Connection failure loading matchmaker queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests(page);
  }, [page]);

  const handleAssignToSelf = async (reqId) => {
    setProcessingId(reqId);
    try {
      const res = await adminApi.assignMatchmaker(reqId, user?.id || 1);
      if (res && res.success) {
        toast.success('Assigned to your concierge docket.');
        fetchRequests(page);
      } else {
        toast.error(res?.message || 'Failed to assign matchmaker.');
      }
    } catch {
      toast.error('Network error assigning matchmaker.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleOpenRecommend = (req) => {
    setSelectedRequest(req);
    setCandidateId('');
    setReason('Curated based on shared relationship intentions and values alignment.');
    setMatchmakerNote('');
    setPrivateNote('');
    setRecommendModalOpen(true);
  };

  const handleRecommendSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRequest || !candidateId) {
      toast.error('Candidate Member ID is required.');
      return;
    }

    const candIdNum = parseInt(candidateId.trim(), 10);
    if (isNaN(candIdNum) || candIdNum <= 0) {
      toast.error('Please enter a valid numeric Candidate User ID.');
      return;
    }

    if (candIdNum === selectedRequest.userId) {
      toast.error('Cannot recommend a user to themselves.');
      return;
    }

    setSubmittingRec(true);
    try {
      const payload = {
        userId: selectedRequest.userId,
        candidateId: candIdNum,
        reason: reason.trim() || 'Curated by personal human matchmaker.',
        matchmakerNote: matchmakerNote.trim() || undefined,
        privateNote: privateNote.trim() || undefined,
      };

      const res = await adminApi.recommendCandidate(payload);
      if (res && res.success) {
        toast.success(`Candidate #${candIdNum} recommended to ${selectedRequest.userName || 'Member'}.`);
        setRecommendModalOpen(false);
        fetchRequests(page);
      } else {
        toast.error(res?.message || 'Recommendation failed.');
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Network error submitting recommendation.';
      toast.error(msg);
    } finally {
      setSubmittingRec(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED') {
      return <Badge variant="success" icon={CheckCircle2}>Completed</Badge>;
    }
    if (s === 'ASSIGNED') {
      return <Badge variant="accent" icon={UserCheck}>Assigned</Badge>;
    }
    return <Badge variant="warning" icon={Clock}>Pending</Badge>;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
            <HeartHandshake size={15} />
            <span>VIP Concierge Services</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text-primary)', margin: 0 }}>
            Human Matchmaker Queue
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
            Review personalized assistance requests, assign dedicated matchmakers, and dispatch high-harmony candidate recommendations.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-tertiary)' }}>
            Total Requests: <strong style={{ color: 'var(--color-text-primary)' }}>{totalElements}</strong>
          </span>
        </div>
      </div>

      {loading ? (
        <SkeletonLoader count={4} type="card" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchRequests(page)} />
      ) : requests.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            padding: '60px 24px',
            textAlign: 'center',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
            }}
          >
            <Sparkles size={28} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
            Queue is Empty
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '6px', maxWidth: '400px', margin: '6px auto 0 auto', lineHeight: 1.5 }}>
            No active matchmaker requests awaiting attention at this time. New concierge requests will appear here immediately.
          </p>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            overflow: 'hidden',
          }}
        >
          {/* Desktop Table View */}
          <div className="admin-matchmaker-desktop" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-canvas)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-tertiary)', fontWeight: '700', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '14px 16px' }}>Request ID</th>
                  <th style={{ padding: '14px 16px' }}>Member</th>
                  <th style={{ padding: '14px 16px' }}>Status</th>
                  <th style={{ padding: '14px 16px' }}>Dedicated Matchmaker</th>
                  <th style={{ padding: '14px 16px' }}>Requested At</th>
                  <th style={{ padding: '14px 16px' }}>Preferences Summary</th>
                  <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => {
                  const isAssigned = !!req.matchmakerId;
                  const isAssignedToMe = isAssigned && req.matchmakerId === user?.id;

                  return (
                    <tr
                      key={req.id}
                      style={{ borderBottom: '1px solid var(--color-border)', transition: 'background-color var(--transition-fast)' }}
                    >
                      <td style={{ padding: '14px 16px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        #{req.id}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: 'var(--color-primary-soft)',
                              color: 'var(--color-primary)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: '700',
                              fontSize: '11px',
                            }}
                          >
                            <User size={14} />
                          </div>
                          <div>
                            <span style={{ fontWeight: '600', color: 'var(--color-text-primary)', display: 'block' }}>
                              {req.userName || `User #${req.userId}`}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                              ID: {req.userId}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        {getStatusBadge(req.status)}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        {isAssigned ? (
                          <span style={{ fontWeight: '600', color: 'var(--color-text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <UserCheck size={14} color="var(--color-success)" />
                            {req.matchmakerName || `Staff #${req.matchmakerId}`}
                            {isAssignedToMe && <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontWeight: '700' }}>(You)</span>}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}>
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)', fontSize: '12px' }}>
                        {formatDate(req.createdAt)}
                      </td>
                      <td style={{ padding: '14px 16px', maxWidth: '240px' }}>
                        <p style={{ margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--color-text-secondary)', fontSize: '12px' }} title={req.preferencesSummary || 'No summary'}>
                          {req.preferencesSummary || 'Standard serious relationship profile preferences'}
                        </p>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                          <SecondaryButton
                            size="sm"
                            icon={FileText}
                            onClick={() => {
                              setViewingRequest(req);
                              setDetailsModalOpen(true);
                            }}
                          >
                            Details
                          </SecondaryButton>

                          {!isAssigned && (
                            <SecondaryButton
                              size="sm"
                              icon={UserCheck}
                              disabled={processingId === req.id}
                              onClick={() => handleAssignToSelf(req.id)}
                            >
                              Assign to Me
                            </SecondaryButton>
                          )}

                          <PrimaryButton
                            size="sm"
                            icon={Send}
                            onClick={() => handleOpenRecommend(req)}
                          >
                            Recommend
                          </PrimaryButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="admin-matchmaker-mobile" style={{ padding: '12px', display: 'none', flexDirection: 'column', gap: '12px' }}>
            {requests.map((req) => {
              const isAssigned = !!req.matchmakerId;
              const isAssignedToMe = isAssigned && req.matchmakerId === user?.id;

              return (
                <div
                  key={req.id}
                  style={{
                    padding: '16px',
                    backgroundColor: 'var(--color-canvas)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontWeight: '800', fontSize: '14px', color: 'var(--color-text-primary)' }}>
                          #{req.id} • {req.userName || `User #${req.userId}`}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                        Member ID: #{req.userId} • {formatDate(req.createdAt)}
                      </div>
                    </div>
                    {getStatusBadge(req.status)}
                  </div>

                  <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', backgroundColor: '#FFFFFF', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                    <span style={{ fontWeight: '700', color: 'var(--color-text-primary)', display: 'block', marginBottom: '2px' }}>Preferences:</span>
                    {req.preferencesSummary || 'Standard serious relationship profile preferences'}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                    <span>Matchmaker:</span>
                    <strong style={{ color: isAssigned ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)' }}>
                      {req.matchmakerName || (isAssigned ? `Staff #${req.matchmakerId}` : 'Unassigned')}
                      {isAssignedToMe && ' (You)'}
                    </strong>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                    <SecondaryButton
                      size="sm"
                      icon={FileText}
                      style={{ flex: 1 }}
                      onClick={() => {
                        setViewingRequest(req);
                        setDetailsModalOpen(true);
                      }}
                    >
                      Details
                    </SecondaryButton>

                    {!isAssigned && (
                      <SecondaryButton
                        size="sm"
                        icon={UserCheck}
                        style={{ flex: 1 }}
                        disabled={processingId === req.id}
                        onClick={() => handleAssignToSelf(req.id)}
                      >
                        Assign to Me
                      </SecondaryButton>
                    )}

                    <PrimaryButton
                      size="sm"
                      icon={Send}
                      style={{ flex: 1 }}
                      onClick={() => handleOpenRecommend(req)}
                    >
                      Recommend
                    </PrimaryButton>
                  </div>
                </div>
              );
            })}
          </div>

          <style>{`
            @media (max-width: 768px) {
              .admin-matchmaker-desktop { display: none !important; }
              .admin-matchmaker-mobile { display: flex !important; }
            }
          `}</style>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 20px',
                borderTop: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-canvas)',
              }}
            >
              <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                Page {page + 1} of {totalPages}
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <SecondaryButton
                  size="sm"
                  icon={ChevronLeft}
                  disabled={page === 0}
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                >
                  Previous
                </SecondaryButton>
                <SecondaryButton
                  size="sm"
                  icon={ChevronRight}
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage(p => p + 1)}
                >
                  Next
                </SecondaryButton>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recommend Candidate Modal */}
      <Modal
        isOpen={recommendModalOpen}
        onClose={() => setRecommendModalOpen(false)}
        title={`Recommend Candidate for ${selectedRequest?.userName || 'Member'}`}
        subtitle={`Select a verified candidate from the directory to present as a personalized introduction.`}
      >
        <form onSubmit={handleRecommendSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '6px' }}>
              Candidate User ID <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <input
              type="number"
              required
              min="1"
              placeholder="e.g. 42"
              value={candidateId}
              onChange={(e) => setCandidateId(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                fontSize: '14px',
                backgroundColor: '#FFFFFF',
              }}
            />
            <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '4px', display: 'block' }}>
              Enter the numeric User ID of the candidate member from the User Directory.
            </span>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '6px' }}>
              Reason for Recommendation <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <textarea
              rows={2}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Highlight mutual values, life goals, and lifestyle alignment..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                fontSize: '13px',
                resize: 'vertical',
                backgroundColor: '#FFFFFF',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '6px' }}>
              Curated Matchmaker Note (Visible to Member)
            </label>
            <textarea
              rows={3}
              value={matchmakerNote}
              onChange={(e) => setMatchmakerNote(e.target.value)}
              placeholder="e.g. I personally hand-selected this introduction for you because you both share deep family values and a passion for design..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                fontSize: '13px',
                resize: 'vertical',
                backgroundColor: '#FFFFFF',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '6px' }}>
              Private Concierge Note (Staff Only Audit Trail)
            </label>
            <textarea
              rows={2}
              value={privateNote}
              onChange={(e) => setPrivateNote(e.target.value)}
              placeholder="Internal verification notes, alignment justification, or concierge observations..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                fontSize: '13px',
                resize: 'vertical',
                backgroundColor: '#FFFFFF',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <SecondaryButton type="button" onClick={() => setRecommendModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={submittingRec} icon={Send}>
              {submittingRec ? 'Dispatching...' : 'Dispatch Recommendation'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        title={`Request Details — ${viewingRequest?.userName || 'Member'}`}
        subtitle={`Complete dossier and preferences submitted for concierge matchmaking.`}
      >
        {viewingRequest && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '13px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', padding: '14px', backgroundColor: 'var(--color-canvas)', borderRadius: 'var(--radius-md)' }}>
              <div>
                <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px', textTransform: 'uppercase', fontWeight: '700' }}>Member</span>
                <p style={{ margin: '2px 0 0 0', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                  {viewingRequest.userName} (ID: #{viewingRequest.userId})
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px', textTransform: 'uppercase', fontWeight: '700' }}>Status</span>
                <div style={{ marginTop: '2px' }}>{getStatusBadge(viewingRequest.status)}</div>
              </div>
              <div>
                <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px', textTransform: 'uppercase', fontWeight: '700' }}>Assigned Matchmaker</span>
                <p style={{ margin: '2px 0 0 0', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                  {viewingRequest.matchmakerName || (viewingRequest.matchmakerId ? `Staff #${viewingRequest.matchmakerId}` : 'Unassigned')}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px', textTransform: 'uppercase', fontWeight: '700' }}>Created At</span>
                <p style={{ margin: '2px 0 0 0', color: 'var(--color-text-secondary)' }}>
                  {formatDate(viewingRequest.createdAt)}
                </p>
              </div>
            </div>

            <div>
              <span style={{ fontWeight: '700', color: 'var(--color-text-primary)', display: 'block', marginBottom: '4px' }}>
                Preferences Summary:
              </span>
              <p style={{ margin: 0, padding: '12px', backgroundColor: '#FFFFFF', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                {viewingRequest.preferencesSummary || 'Standard serious relationship profile preferences.'}
              </p>
            </div>

            {viewingRequest.notes && (
              <div>
                <span style={{ fontWeight: '700', color: 'var(--color-text-primary)', display: 'block', marginBottom: '4px' }}>
                  Member Notes / Special Instructions:
                </span>
                <p style={{ margin: 0, padding: '12px', backgroundColor: '#FFFFFF', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  {viewingRequest.notes}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <SecondaryButton onClick={() => setDetailsModalOpen(false)}>
                Close
              </SecondaryButton>
              <PrimaryButton
                icon={Send}
                onClick={() => {
                  setDetailsModalOpen(false);
                  handleOpenRecommend(viewingRequest);
                }}
              >
                Recommend Candidate
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminMatchmakerPage;
