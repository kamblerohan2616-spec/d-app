import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Lock,
  ArrowRight,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import safetyApi from '../api/safetyApi';
import { useTranslation } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { VerificationBadge, Badge } from '../components/ui/Badges';
import { SkeletonLoader } from '../components/ui/Feedback';

const DOC_TYPES = [
  { value: 'PASSPORT', label: 'Passport (International Standard)' },
  { value: 'NATIONAL_ID', label: 'National ID / Government Issued Card' },
  { value: 'DRIVING_LICENSE', label: 'Driving License' },
];

export const VerificationPage = () => {
  const { t } = useTranslation();
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [documentType, setDocumentType] = useState('PASSPORT');
  const [documentNumber, setDocumentNumber] = useState('');

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await safetyApi.getVerificationStatus();
      if (res.success && res.data) {
        setStatusData(res.data);
      } else if (res.data) {
        setStatusData(res.data);
      }
    } catch {
      // Soft fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!documentNumber.trim()) {
      toast.warning('Please enter your document identification number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await safetyApi.submitVerification({
        documentType,
        documentNumber: documentNumber.trim(),
      });

      if (res.success) {
        toast.success('Verification details submitted. Our safety team will review your credentials within 24 hours.');
        if (refreshUser) refreshUser();
        fetchStatus();
      } else {
        toast.error(res.message || 'Unable to submit verification.');
      }
    } catch (err) {
      toast.error('Network error during verification submission.');
    } finally {
      setSubmitting(false);
    }
  };

  const status = statusData?.status || user?.verificationStatus || 'NOT_SUBMITTED';

  return (
    <div style={{ maxWidth: '800px', width: '100%', margin: '0 auto', padding: '24px 16px 80px 16px' }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        maxWidth: '640px',
        margin: '0 auto 36px auto'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>
          <ShieldCheck size={16} />
          <span>Trust & Identity Integrity</span>
        </div>
        <h1 style={{ fontSize: '30px', fontWeight: '700', color: 'var(--color-text-primary)', fontFamily: 'var(--font-brand)', margin: 0 }}>
          Community Verification
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '8px', lineHeight: 1.6 }}>
          {t('verification.subtitle', "Let's Meet provides trust-focused member verification to cultivate an authentic, intentional community. Submit your identity details for confidential review by our safety team.")}
        </p>
      </div>

      {loading ? (
        <SkeletonLoader count={2} type="card" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {/* Status Display Card */}
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '28px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: status === 'APPROVED' ? 'rgba(45, 138, 102, 0.12)' : status === 'REJECTED' ? 'rgba(224, 49, 49, 0.12)' : 'var(--color-primary-soft)',
                color: status === 'APPROVED' ? 'var(--color-success)' : status === 'REJECTED' ? 'var(--color-danger)' : 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <ShieldCheck size={30} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                    Verification Status
                  </h3>
                  <VerificationBadge status={status} />
                </div>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
                  {status === 'APPROVED' && t('verification.approvedDesc', 'Your profile displays the verified emblem. Fellow members know you are authentic.')}
                  {status === 'UNDER_REVIEW' && t('verification.underReviewDesc', 'Your credentials have been submitted and are currently undergoing manual compliance review by our trust team.')}
                  {status === 'REJECTED' && (statusData?.rejectionReason || t('verification.rejectedDesc', 'Document could not be validated. Please resubmit with clear details.'))}
                  {status === 'NOT_SUBMITTED' && t('verification.notSubmittedDesc', 'You have not submitted identity details yet. Complete below to request verification.')}
                </p>
              </div>
            </div>

            {status === 'APPROVED' && (
              <Badge variant="success" icon={CheckCircle2}>
                Verified Member
              </Badge>
            )}
          </div>

          {/* Verification Journey Steps */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px'
          }}>
            {[
              {
                step: '01',
                title: 'Select Document',
                desc: 'Government-issued Passport, Driving License, or National ID.'
              },
              {
                step: '02',
                title: 'Manual Review',
                desc: 'Reviewed confidentially by our internal safety team.'
              },
              {
                step: '03',
                title: 'Earn Verified Badge',
                desc: 'Elevate your credibility and attract intentional connections.'
              }
            ].map(item => (
              <div
                key={item.step}
                style={{
                  backgroundColor: '#FFFFFF',
                  padding: '20px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-subtle)'
                }}
              >
                <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--color-primary)', letterSpacing: '0.05em' }}>
                  {item.step}
                </span>
                <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)', margin: '6px 0 4px 0' }}>
                  {item.title}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.4 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Submission Form (Shown if not approved or if rejected) */}
          {status !== 'APPROVED' && (
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-card)',
              padding: '28px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <FileText size={20} style={{ color: 'var(--color-primary)' }} />
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                  {status === 'REJECTED' ? 'Resubmit Verification' : 'Submit Identity Details'}
                </h3>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface-subtle)',
                color: 'var(--color-text-secondary)',
                fontSize: '12px',
                marginBottom: '20px'
              }}>
                <Lock size={16} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                <span>
                  {t('verification.privacyNotice', 'Submit your identity document details for manual review. Reviewed confidentially by our internal safety team. Details are never visible on your public discover profile.')}
                </span>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
                      Document Type
                    </label>
                    <select
                      value={documentType}
                      onChange={(e) => setDocumentType(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--color-border)',
                        backgroundColor: '#FFFFFF',
                        fontSize: '14px',
                        fontFamily: 'inherit',
                        boxSizing: 'border-box'
                      }}
                    >
                      {DOC_TYPES.map(doc => (
                        <option key={doc.value} value={doc.value}>{doc.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
                      Document Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., A1234567"
                      value={documentNumber}
                      onChange={(e) => setDocumentNumber(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--color-border)',
                        backgroundColor: '#FFFFFF',
                        fontSize: '14px',
                        fontFamily: 'inherit',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <PrimaryButton type="submit" disabled={submitting}>
                    {submitting ? 'Submitting for Review...' : 'Submit for Verification'}
                  </PrimaryButton>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VerificationPage;
