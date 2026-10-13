import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import LegalLayout from './LegalLayout';
import { legalApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Trash2,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Send,
  CheckCircle2,
  Lock,
  Database,
  ArrowRight
} from 'lucide-react';
import { PrimaryButton, DangerButton } from '../../components/ui/Buttons';

export const AccountDeletionPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const [formData, setFormData] = useState({
    userEmail: user?.email || '',
    requestType: 'ERASE_ACCOUNT',
    reason: '',
    confirmedAcknowledgement: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.confirmedAcknowledgement) {
      toast.warning('Please confirm your acknowledgement before submitting.');
      return;
    }

    if (!formData.userEmail.trim()) {
      toast.warning('Please provide your registered account email.');
      return;
    }

    setLoading(true);
    try {
      const res = await legalApi.submitPrivacyRequest({
        userEmail: formData.userEmail.trim().toLowerCase(),
        requestType: formData.requestType,
        reason: formData.reason.trim(),
      });

      if (res.success && res.data) {
        setSubmittedRequest(res.data);
        toast.success('Data Principal privacy request submitted.');
      } else {
        toast.error(res.message || 'Failed to submit request. Please try again.');
      }
    } catch {
      toast.error('Network error submitting request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LegalLayout
      title="Data Principal Rights & Account Erasure"
      subtitle="Exercise your statutory rights under Section 12 of the Digital Personal Data Protection Act, 2023, or initiate immediate account erasure."
      badgeText="DPDP Act Sec 12"
      effectiveDate="October 2026"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Quick Self-Serve Banner if Logged In */}
        {user && (
          <div style={{
            padding: '20px 24px',
            borderRadius: 'var(--radius-xl, 16px)',
            backgroundColor: 'var(--color-primary-soft, #FDF2F4)',
            border: '1.5px solid var(--color-primary-border, rgba(184, 50, 79, 0.25))',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--color-primary)', letterSpacing: '0.05em' }}>
                Instant Self-Serve Option
              </div>
              <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary)', margin: '4px 0 2px' }}>
                Signed in as {user.email}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
                You can immediately terminate and anonymize your account without waiting for manual verification.
              </p>
            </div>
            <button
              onClick={() => navigate('/settings')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-danger, #C53030)',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: '700',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              <Trash2 size={16} />
              <span>Go to Account Settings</span>
            </button>
          </div>
        )}

        {/* What Happens During Erasure */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '14px' }}>
            What Happens When You Request Account Erasure
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            <div style={{ padding: '18px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-subtle)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <CheckCircle2 size={18} style={{ color: 'var(--color-success)' }} />
                <h4 style={{ fontSize: '15px', fontWeight: '700', margin: 0 }}>Permanently Erased & Anonymized</h4>
              </div>
              <ul style={{ paddingLeft: '20px', fontSize: '13px', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li>Your profile details, personal answers, and preferences;</li>
                <li>All public photos and private shielded photos;</li>
                <li>Your chat conversations and message history;</li>
                <li>Active matching score calculations and favorites;</li>
                <li>Your discover profile visibility is immediately removed.</li>
              </ul>
            </div>

            <div style={{ padding: '18px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-subtle)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Lock size={18} style={{ color: 'var(--color-warning)' }} />
                <h4 style={{ fontSize: '15px', fontWeight: '700', margin: 0 }}>Statutory Lawful Retention Exceptions</h4>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Under Indian law, certain records cannot be immediately erased:
              </p>
              <ul style={{ paddingLeft: '20px', marginTop: '6px', fontSize: '13px', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li><strong>Tax & GST Invoices:</strong> Retained for 72 months under Section 36 of the Central Goods and Services Tax Act, 2017.</li>
                <li><strong>Payment Transaction Records:</strong> Retained under PMLA and RBI guidelines to prevent financial fraud.</li>
                <li><strong>Active Abuse Investigations:</strong> Records subject to ongoing criminal inquiry or court orders.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Data Principal Request Form */}
        <section>
          {submittedRequest ? (
            <div style={{
              padding: '28px 24px',
              borderRadius: 'var(--radius-xl, 16px)',
              backgroundColor: 'var(--color-success-soft, #EDF7F1)',
              border: '2px solid var(--color-success-border, #BCE2CE)',
              textAlign: 'center',
            }}>
              <CheckCircle2 size={44} style={{ color: 'var(--color-success)', margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '6px' }}>
                Data Principal Request Registered
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', maxWidth: '540px', margin: '0 auto 16px' }}>
                Your request has been logged under Section 12 of the DPDP Act, 2023. Our privacy coordination team will process your request within the statutory timeline.
              </p>
              <div style={{
                display: 'inline-block',
                padding: '10px 20px',
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                fontWeight: '800',
                color: 'var(--color-primary)',
                fontSize: '16px',
                marginBottom: '18px',
              }}>
                Request Reference: {submittedRequest.requestNumber}
              </div>
              <div>
                <button
                  onClick={() => setSubmittedRequest(null)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: '#FFFFFF',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '600',
                  }}
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl, 16px)',
              border: '1px solid var(--color-border, #E8E5DD)',
              padding: '28px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                  Submit a Statutory Data Principal Request
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                  Use this form to request personal data export, correction, consent withdrawal, or account erasure if you cannot access your account.
                </p>
              </div>

              {/* Email & Request Type */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '600' }}>
                    Registered Let's Meet Account Email *
                  </label>
                  <input
                    type="email"
                    name="userEmail"
                    value={formData.userEmail}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    required
                    disabled={loading}
                    style={{
                      height: '42px',
                      padding: '0 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px solid var(--color-border)',
                      fontSize: '14px',
                      outline: 'none',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '600' }}>
                    Request Category *
                  </label>
                  <select
                    name="requestType"
                    value={formData.requestType}
                    onChange={handleChange}
                    disabled={loading}
                    style={{
                      height: '42px',
                      padding: '0 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px solid var(--color-border)',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#FFFFFF',
                    }}
                  >
                    <option value="ERASE_ACCOUNT">Complete Account & Data Erasure (Sec 12(3))</option>
                    <option value="ACCESS_DATA">Access Summary of Personal Data (Sec 11)</option>
                    <option value="RECTIFY_DATA">Correction / Rectification of Inaccurate Data (Sec 12(1))</option>
                    <option value="WITHDRAW_CONSENT">Withdraw Processing Consent (Sec 6(4))</option>
                    <option value="NOMINATION">Nominate Data Representative (Sec 14)</option>
                  </select>
                </div>
              </div>

              {/* Additional Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600' }}>
                  Reason or Specific Instructions (Optional)
                </label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Provide any specific context or details regarding your request..."
                  rows={3}
                  disabled={loading}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--color-border)',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical',
                  }}
                />
              </div>

              {/* Confirmation Checkbox */}
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="confirmedAcknowledgement"
                  checked={formData.confirmedAcknowledgement}
                  onChange={handleChange}
                  disabled={loading}
                  style={{ marginTop: '3px' }}
                />
                <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  I understand that fulfilling an erasure or consent withdrawal request will result in permanent deactivation of my Let's Meet profile and forfeiture of any remaining membership benefits without refund.
                </span>
              </label>

              <div>
                <PrimaryButton
                  type="submit"
                  disabled={loading || !formData.confirmedAcknowledgement}
                  loading={loading}
                  icon={Send}
                  size="md"
                >
                  Submit Request
                </PrimaryButton>
              </div>
            </form>
          )}
        </section>
      </div>
    </LegalLayout>
  );
};

export default AccountDeletionPage;
