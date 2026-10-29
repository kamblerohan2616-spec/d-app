import React, { useState, useEffect } from 'react';
import {
  Crown,
  Plus,
  RefreshCw,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  Star,
  Shield,
  MessageSquare,
  Sparkles,
  Zap,
  Info,
  Gift,
  ArrowUpDown,
  Download,
  AlertTriangle,
} from 'lucide-react';
import adminApi from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Buttons';
import { Modal } from '../../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../../components/ui/Feedback';
import { formatCurrency } from '../../utils/formatters';

export const AdminPlansPage = () => {
  const toast = useToast();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewPlan, setPreviewPlan] = useState(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingPlan, setDeletingPlan] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [grantModalOpen, setGrantModalOpen] = useState(false);
  const [grantPlan, setGrantPlan] = useState(null);
  const [grantUserId, setGrantUserId] = useState('');
  const [grantDurationDays, setGrantDurationDays] = useState(30);
  const [grantReason, setGrantReason] = useState('Concierge VIP Courtesy');
  const [granting, setGranting] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    monthlyPrice: '499.00',
    annualPrice: '4990.00',
    femaleMonthlyPrice: '499.00',
    femaleAnnualPrice: '4990.00',
    durationDays: 30,
    billingCycle: 'MONTHLY',
    maxDailyLikes: 10,
    maxDailyProfiles: 20,
    displayOrder: 0,
    isActive: true,
    isPublic: true,
    isFeatured: false,
    hasPhotoShield: true,
    hasReadReceipts: false,
    hasConciergeService: false,
    hasPriorityMatching: false,
    featuresText: '',
  });

  const fetchPlans = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getPlans();
      if (res.success && Array.isArray(res.data)) {
        setPlans(res.data);
      } else {
        setError(res.message || 'Unable to load plans.');
      }
    } catch {
      setError('Connection interrupted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const openCreateModal = () => {
    setIsEditing(false);
    setSelectedPlan(null);
    setFormData({
      code: '',
      name: '',
      description: '',
      monthlyPrice: '499.00',
      annualPrice: '4990.00',
      femaleMonthlyPrice: '499.00',
      femaleAnnualPrice: '4990.00',
      durationDays: 30,
      billingCycle: 'MONTHLY',
      maxDailyLikes: 9999,
      maxDailyProfiles: 9999,
      displayOrder: plans.length,
      isActive: true,
      isPublic: true,
      isFeatured: true,
      hasPhotoShield: true,
      hasReadReceipts: true,
      hasConciergeService: true,
      hasPriorityMatching: true,
      featuresText: 'Unlimited connections with verified members\nDirect messaging & unlimited chat\nEncrypted HD audio and video calling\nPriority profile placement\nDedicated concierge support',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (plan) => {
    setIsEditing(true);
    setSelectedPlan(plan);
    let parsedFeatures = '';
    if (plan.features) {
      try {
        const arr = JSON.parse(plan.features);
        if (Array.isArray(arr)) {
          parsedFeatures = arr.join('\n');
        } else {
          parsedFeatures = plan.features;
        }
      } catch {
        parsedFeatures = plan.features;
      }
    }

    setFormData({
      code: plan.code || '',
      name: plan.name || '',
      description: plan.description || '',
      monthlyPrice: plan.monthlyPrice != null ? String(plan.monthlyPrice) : '0.00',
      annualPrice: plan.annualPrice != null ? String(plan.annualPrice) : '0.00',
      femaleMonthlyPrice: plan.femaleMonthlyPrice != null ? String(plan.femaleMonthlyPrice) : String(plan.monthlyPrice || '499.00'),
      femaleAnnualPrice: plan.femaleAnnualPrice != null ? String(plan.femaleAnnualPrice) : String(plan.annualPrice || '4990.00'),
      durationDays: plan.durationDays || 30,
      billingCycle: plan.billingCycle || 'MONTHLY',
      maxDailyLikes: plan.maxDailyLikes != null ? plan.maxDailyLikes : 10,
      maxDailyProfiles: plan.maxDailyProfiles != null ? plan.maxDailyProfiles : 20,
      displayOrder: plan.displayOrder != null ? plan.displayOrder : 0,
      isActive: plan.isActive !== false,
      isPublic: plan.isPublic !== false,
      isFeatured: plan.isFeatured === true,
      hasPhotoShield: plan.hasPhotoShield !== false,
      hasReadReceipts: plan.hasReadReceipts === true,
      hasConciergeService: plan.hasConciergeService === true,
      hasPriorityMatching: plan.hasPriorityMatching === true,
      featuresText: parsedFeatures,
    });
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const featuresArray = formData.featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      code: formData.code.toUpperCase().trim().replace(/\s+/g, '_'),
      name: formData.name.trim(),
      description: formData.description.trim(),
      monthlyPrice: Number(formData.monthlyPrice) || 0,
      annualPrice: Number(formData.annualPrice) || (Number(formData.monthlyPrice) || 0) * 10,
      femaleMonthlyPrice: Number(formData.femaleMonthlyPrice) || (Number(formData.monthlyPrice) || 499),
      femaleAnnualPrice: Number(formData.femaleAnnualPrice) || (Number(formData.femaleMonthlyPrice) || 499) * 10,
      durationDays: Number(formData.durationDays) || 30,
      billingCycle: formData.billingCycle || 'MONTHLY',
      maxDailyLikes: Number(formData.maxDailyLikes) || 10,
      maxDailyProfiles: Number(formData.maxDailyProfiles) || 20,
      displayOrder: Number(formData.displayOrder) || 0,
      isActive: Boolean(formData.isActive),
      isPublic: Boolean(formData.isPublic),
      isFeatured: Boolean(formData.isFeatured),
      hasPhotoShield: Boolean(formData.hasPhotoShield),
      hasReadReceipts: Boolean(formData.hasReadReceipts),
      hasConciergeService: Boolean(formData.hasConciergeService),
      hasPriorityMatching: Boolean(formData.hasPriorityMatching),
      features: JSON.stringify(featuresArray),
    };

    try {
      let res;
      if (isEditing && selectedPlan) {
        res = await adminApi.updatePlan(selectedPlan.id, payload);
      } else {
        res = await adminApi.createPlan(payload);
      }

      if (res.success) {
        toast.success(isEditing ? 'Plan updated successfully' : 'Plan created successfully');
        setFormModalOpen(false);
        fetchPlans();
      } else {
        toast.error(res.message || 'Operation failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving plan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (plan, field) => {
    const newValue = !plan[field];
    try {
      const res = await adminApi.togglePlanStatus(plan.id, { [field]: newValue });
      if (res.success) {
        toast.success(`Updated ${field} for ${plan.name}`);
        setPlans((prev) =>
          prev.map((p) => (p.id === plan.id ? { ...p, [field]: newValue } : p))
        );
      } else {
        toast.error(res.message || 'Failed to toggle status');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const confirmDelete = async () => {
    if (!deletingPlan) return;
    setDeleting(true);
    try {
      const res = await adminApi.deletePlan(deletingPlan.id);
      if (res.success) {
        toast.success('Plan archived successfully');
        setDeleteModalOpen(false);
        fetchPlans();
      } else {
        toast.error(res.message || 'Unable to archive plan');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to archive plan');
    } finally {
      setDeleting(false);
    }
  };

  const handleGrantSubmit = async (e) => {
    e.preventDefault();
    if (!grantPlan || !grantUserId) return;
    setGranting(true);
    try {
      const res = await adminApi.grantUserMembership(grantUserId, {
        planId: grantPlan.id,
        durationDays: Number(grantDurationDays) || 30,
        reason: grantReason,
      });
      if (res.success) {
        toast.success(`Granted ${grantPlan.name} to User ID ${grantUserId}`);
        setGrantModalOpen(false);
        setGrantUserId('');
      } else {
        toast.error(res.message || 'Failed to grant membership');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error granting membership');
    } finally {
      setGranting(false);
    }
  };

  const exportPlansCsv = () => {
    const headers = [
      'ID',
      'Code',
      'Name',
      'Description',
      'Monthly Price (INR)',
      'Annual Price (INR)',
      'Duration (Days)',
      'Billing Cycle',
      'Max Daily Likes',
      'Max Daily Dossiers',
      'Active',
      'Public',
      'Featured',
      'Photo Shield',
      'Read Receipts',
      'Concierge',
      'Display Order',
    ];
    const rows = plans.map((p) => [
      p.id,
      `"${p.code || ''}"`,
      `"${p.name || ''}"`,
      `"${(p.description || '').replace(/"/g, '""')}"`,
      p.monthlyPrice,
      p.annualPrice,
      p.durationDays,
      p.billingCycle,
      p.maxDailyLikes,
      p.maxDailyProfiles,
      p.isActive ? 'YES' : 'NO',
      p.isPublic ? 'YES' : 'NO',
      p.isFeatured ? 'YES' : 'NO',
      p.hasPhotoShield ? 'YES' : 'NO',
      p.hasReadReceipts ? 'YES' : 'NO',
      p.hasConciergeService ? 'YES' : 'NO',
      p.displayOrder,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `lets-meet-plans-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success('Plans exported to CSV');
  };

  const getFeaturesList = (plan) => {
    if (!plan.features) return [];
    try {
      const arr = JSON.parse(plan.features);
      if (Array.isArray(arr)) return arr;
    } catch {
      return plan.features.split('\n').filter(Boolean);
    }
    return [];
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: 'rgba(184, 50, 79, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-primary)',
              }}
            >
              <Crown size={22} />
            </div>
            <div>
              <h1
                style={{
                  fontSize: '24px',
                  fontWeight: '700',
                  color: 'var(--color-text-primary)',
                  margin: 0,
                  fontFamily: 'var(--font-family-brand)',
                }}
              >
                Plans &amp; Pricing Management
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: 'var(--color-text-secondary)' }}>
                Configure membership tiers, pricing models, benefits, and public visibility.
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <SecondaryButton onClick={exportPlansCsv} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Download size={16} />
            <span>Export CSV</span>
          </SecondaryButton>
          <SecondaryButton onClick={fetchPlans} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <RefreshCw size={16} />
            <span>Refresh</span>
          </SecondaryButton>
          <PrimaryButton onClick={openCreateModal} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={18} />
            <span>Create New Plan</span>
          </PrimaryButton>
        </div>
      </div>

      {/* KPI Highlights */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            padding: '16px 20px',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>
            Total Plans
          </div>
          <div style={{ fontSize: '26px', fontWeight: '800', color: 'var(--color-text-primary)', marginTop: '6px' }}>
            {plans.length}
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            padding: '16px 20px',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>
            Active Tiers
          </div>
          <div style={{ fontSize: '26px', fontWeight: '800', color: 'var(--color-success)', marginTop: '6px' }}>
            {plans.filter((p) => p.isActive).length}
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            padding: '16px 20px',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>
            Public on Website
          </div>
          <div style={{ fontSize: '26px', fontWeight: '800', color: 'var(--color-primary)', marginTop: '6px' }}>
            {plans.filter((p) => p.isPublic && p.isActive).length}
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            padding: '16px 20px',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>
            Featured Badge Tier
          </div>
          <div style={{ fontSize: '16px', fontWeight: '700', color: '#B45309', marginTop: '10px' }}>
            {plans.find((p) => p.isFeatured)?.name || 'None Set'}
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      {loading ? (
        <SkeletonLoader count={3} type="table" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchPlans} />
      ) : (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '16px',
            boxShadow: 'var(--shadow-sm)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '18px 24px',
              borderBottom: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                Configured Membership Plans
              </h2>
              <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                Drag order, manage visibility, price changes apply exclusively to prospective purchases.
              </span>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-background)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '14px 20px', fontWeight: '600', color: 'var(--color-text-secondary)', width: '60px' }}>Order</th>
                  <th style={{ padding: '14px 20px', fontWeight: '600', color: 'var(--color-text-secondary)' }}>Plan Details</th>
                  <th style={{ padding: '14px 20px', fontWeight: '600', color: 'var(--color-text-secondary)' }}>Pricing</th>
                  <th style={{ padding: '14px 20px', fontWeight: '600', color: 'var(--color-text-secondary)' }}>Daily Limits</th>
                  <th style={{ padding: '14px 20px', fontWeight: '600', color: 'var(--color-text-secondary)' }}>Privileges</th>
                  <th style={{ padding: '14px 20px', fontWeight: '600', color: 'var(--color-text-secondary)' }}>Status</th>
                  <th style={{ padding: '14px 20px', fontWeight: '600', color: 'var(--color-text-secondary)', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => (
                  <tr
                    key={plan.id}
                    style={{
                      borderBottom: '1px solid var(--color-border)',
                      transition: 'background 0.15s ease',
                    }}
                  >
                    <td style={{ padding: '16px 20px', fontWeight: '700', color: 'var(--color-text-tertiary)' }}>
                      #{plan.displayOrder != null ? plan.displayOrder : 0}
                    </td>

                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '700', color: 'var(--color-text-primary)', fontSize: '14px' }}>
                          {plan.name}
                        </span>
                        {plan.isFeatured && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              backgroundColor: '#FEF3C7',
                              color: '#92400E',
                              fontSize: '11px',
                              fontWeight: '700',
                              padding: '2px 8px',
                              borderRadius: '20px',
                            }}
                          >
                            <Star size={11} fill="#F59E0B" color="#F59E0B" />
                            Popular
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                        Code: <code style={{ backgroundColor: 'var(--color-background)', padding: '2px 6px', borderRadius: '4px' }}>{plan.code}</code>
                      </div>
                      {plan.description && (
                        <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px', maxWidth: '300px' }}>
                          {plan.description}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        {formatCurrency(plan.monthlyPrice, 'INR')} / mo
                      </div>
                      {plan.femaleMonthlyPrice != null && Number(plan.femaleMonthlyPrice) > 0 && (
                        <div style={{ fontSize: '11.5px', color: '#BE185D', fontWeight: '600', marginTop: '2px' }}>
                          Female: {formatCurrency(plan.femaleMonthlyPrice, 'INR')} / mo
                        </div>
                      )}
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                        {formatCurrency(plan.annualPrice, 'INR')} / yr
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                        Cycle: {plan.durationDays || 30} days ({plan.billingCycle || 'MONTHLY'})
                      </div>
                    </td>

                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-primary)' }}>
                        Likes: <strong>{plan.maxDailyLikes >= 999 ? 'Unlimited' : plan.maxDailyLikes}</strong> / day
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                        Profiles: <strong>{plan.maxDailyProfiles >= 999 ? 'Unlimited' : plan.maxDailyProfiles}</strong> / day
                      </div>
                    </td>

                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {plan.hasPhotoShield && (
                          <span style={{ fontSize: '11px', backgroundColor: 'rgba(59,130,246,0.1)', color: '#2563EB', padding: '2px 8px', borderRadius: '12px' }}>
                            Photo Shield
                          </span>
                        )}
                        {plan.hasReadReceipts && (
                          <span style={{ fontSize: '11px', backgroundColor: 'rgba(16,185,129,0.1)', color: '#059669', padding: '2px 8px', borderRadius: '12px' }}>
                            Read Receipts
                          </span>
                        )}
                        {plan.hasConciergeService && (
                          <span style={{ fontSize: '11px', backgroundColor: 'rgba(168,85,247,0.1)', color: '#7E22CE', padding: '2px 8px', borderRadius: '12px' }}>
                            Concierge
                          </span>
                        )}
                        {plan.hasPriorityMatching && (
                          <span style={{ fontSize: '11px', backgroundColor: 'rgba(236,72,153,0.1)', color: '#DB2777', padding: '2px 8px', borderRadius: '12px' }}>
                            Priority Match
                          </span>
                        )}
                      </div>
                    </td>

                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => handleToggle(plan, 'isActive')}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: 0,
                            fontSize: '12px',
                            fontWeight: '600',
                            color: plan.isActive ? 'var(--color-success)' : 'var(--color-text-tertiary)',
                          }}
                        >
                          {plan.isActive ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                          <span>{plan.isActive ? 'Active' : 'Archived'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggle(plan, 'isPublic')}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: 0,
                            fontSize: '12px',
                            fontWeight: '500',
                            color: plan.isPublic ? 'var(--color-primary)' : 'var(--color-text-tertiary)',
                          }}
                        >
                          <Eye size={13} />
                          <span>{plan.isPublic ? 'Public' : 'Hidden'}</span>
                        </button>
                      </div>
                    </td>

                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                        <button
                          type="button"
                          title="Preview Pricing Card"
                          onClick={() => {
                            setPreviewPlan(plan);
                            setPreviewModalOpen(true);
                          }}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '8px',
                            border: '1px solid var(--color-border)',
                            backgroundColor: 'var(--color-surface)',
                            color: 'var(--color-text-secondary)',
                            cursor: 'pointer',
                          }}
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          type="button"
                          title="Grant Plan to User"
                          onClick={() => {
                            setGrantPlan(plan);
                            setGrantModalOpen(true);
                          }}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '8px',
                            border: '1px solid var(--color-border)',
                            backgroundColor: 'var(--color-surface)',
                            color: '#059669',
                            cursor: 'pointer',
                          }}
                        >
                          <Gift size={15} />
                        </button>

                        <button
                          type="button"
                          title="Edit Plan"
                          onClick={() => openEditModal(plan)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '8px',
                            border: '1px solid var(--color-border)',
                            backgroundColor: 'var(--color-surface)',
                            color: 'var(--color-primary)',
                            cursor: 'pointer',
                          }}
                        >
                          <Edit2 size={15} />
                        </button>

                        <button
                          type="button"
                          title="Archive Plan"
                          disabled={plan.code === 'FREE'}
                          onClick={() => {
                            setDeletingPlan(plan);
                            setDeleteModalOpen(true);
                          }}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '8px',
                            border: '1px solid var(--color-border)',
                            backgroundColor: 'var(--color-surface)',
                            color: plan.code === 'FREE' ? 'var(--color-text-tertiary)' : 'var(--color-error)',
                            cursor: plan.code === 'FREE' ? 'not-allowed' : 'pointer',
                            opacity: plan.code === 'FREE' ? 0.4 : 1,
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={isEditing ? `Edit Plan: ${formData.name}` : 'Create New Subscription Plan'}
      >
        <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Price Protection Notice */}
          <div
            style={{
              display: 'flex',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '8px',
              backgroundColor: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              fontSize: '13px',
              color: '#92400E',
            }}
          >
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Historical Price Protection:</strong> Changing prices applies exclusively to future checkouts. Existing active subscriptions and completed transactions will remain protected and decoupled.
            </div>
          </div>

          {/* Form Rows */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Plan Code (e.g. PLUS, PREMIUM)
              </label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                disabled={isEditing && formData.code === 'FREE'}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                  fontFamily: 'monospace',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Display Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Description / Value Proposition
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g. Bespoke human matchmaking & curated quarterly introductions"
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Monthly Price (INR ₹)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.monthlyPrice}
                onChange={(e) => setFormData({ ...formData, monthlyPrice: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Annual Price (INR ₹)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.annualPrice}
                onChange={(e) => setFormData({ ...formData, annualPrice: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Duration (Days)
              </label>
              <input
                type="number"
                min="1"
                value={formData.durationDays}
                onChange={(e) => setFormData({ ...formData, durationDays: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(236, 72, 153, 0.04)', border: '1px solid #FBCFE8' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#BE185D' }}>
                Female Monthly Price (INR ₹)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.femaleMonthlyPrice}
                onChange={(e) => setFormData({ ...formData, femaleMonthlyPrice: e.target.value })}
                placeholder="499.00"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #FBCFE8',
                  backgroundColor: '#FFFFFF',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#BE185D' }}>
                Female Annual Price (INR ₹)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.femaleAnnualPrice}
                onChange={(e) => setFormData({ ...formData, femaleAnnualPrice: e.target.value })}
                placeholder="4990.00"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #FBCFE8',
                  backgroundColor: '#FFFFFF',
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Daily Likes Limit
              </label>
              <input
                type="number"
                min="1"
                value={formData.maxDailyLikes}
                onChange={(e) => setFormData({ ...formData, maxDailyLikes: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Daily Dossiers Limit
              </label>
              <input
                type="number"
                min="1"
                value={formData.maxDailyProfiles}
                onChange={(e) => setFormData({ ...formData, maxDailyProfiles: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Display Sort Order
              </label>
              <input
                type="number"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface)',
                }}
              />
            </div>
          </div>

          {/* Features Multiline */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Features &amp; Benefits List (One feature per line)
            </label>
            <textarea
              rows={4}
              value={formData.featuresText}
              onChange={(e) => setFormData({ ...formData, featuresText: e.target.value })}
              placeholder="5 daily curated introductions&#10;Photo Shield protection&#10;Read receipts on messages"
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
                fontFamily: 'inherit',
                fontSize: '13px',
              }}
            />
          </div>

          {/* Privilege Checkboxes */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.hasPhotoShield}
                onChange={(e) => setFormData({ ...formData, hasPhotoShield: e.target.checked })}
              />
              Photo Shield Access
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.hasReadReceipts}
                onChange={(e) => setFormData({ ...formData, hasReadReceipts: e.target.checked })}
              />
              Read Receipts on Chat
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.hasConciergeService}
                onChange={(e) => setFormData({ ...formData, hasConciergeService: e.target.checked })}
              />
              Concierge Assistance
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.hasPriorityMatching}
                onChange={(e) => setFormData({ ...formData, hasPriorityMatching: e.target.checked })}
              />
              Priority Engine Matching
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              />
              <strong>Active (Allow Subscriptions)</strong>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isPublic}
                onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
              />
              <strong>Public on Pricing Page</strong>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
              />
              <span style={{ color: '#B45309', fontWeight: '700' }}>⭐ Highlight as Recommended/Popular</span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
            <SecondaryButton type="button" onClick={() => setFormModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Update Plan' : 'Create Plan'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* PLAN PREVIEW CARD MODAL */}
      <Modal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        title="Public Pricing Card Preview"
      >
        {previewPlan && (
          <div style={{ padding: '8px 0', maxWidth: '380px', margin: '0 auto' }}>
            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                border: previewPlan.isFeatured ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                borderRadius: '16px',
                padding: '24px',
                position: 'relative',
                boxShadow: previewPlan.isFeatured ? '0 10px 25px -5px rgba(184, 50, 79, 0.15)' : 'none',
              }}
            >
              {previewPlan.isFeatured && (
                <div
                  style={{
                    position: 'absolute',
                    top: '-12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: 'var(--color-primary)',
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    padding: '3px 12px',
                    borderRadius: '20px',
                    letterSpacing: '0.5px',
                  }}
                >
                  Most Popular
                </div>
              )}

              <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                {previewPlan.name}
              </h3>
              <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: 'var(--color-text-secondary)', minHeight: '36px' }}>
                {previewPlan.description || 'Elevated intentional membership tier.'}
              </p>

              <div style={{ marginBottom: '20px' }}>
                <span style={{ fontSize: '28px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
                  {formatCurrency(previewPlan.monthlyPrice, 'INR')}
                </span>
                <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}> / month</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>
                  Tier Inclusions:
                </div>
                {getFeaturesList(previewPlan).map((feat, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-primary)' }}>
                    <CheckCircle2 size={16} color="var(--color-primary)" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <PrimaryButton style={{ width: '100%' }}>
                Select {previewPlan.name}
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>

      {/* DELETE / ARCHIVE CONFIRMATION MODAL */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Archive Subscription Plan"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-primary)' }}>
            Are you sure you want to archive <strong>{deletingPlan?.name}</strong>?
          </p>
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '8px',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              fontSize: '13px',
              color: 'var(--color-error)',
            }}
          >
            Archiving will immediately hide this plan from the public website and prevent any new subscriptions. Existing subscribers and historical receipts will remain safely unaffected.
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
            <SecondaryButton onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton
              onClick={confirmDelete}
              disabled={deleting}
              style={{ backgroundColor: 'var(--color-error)', borderColor: 'var(--color-error)' }}
            >
              {deleting ? 'Archiving...' : 'Confirm Archive'}
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* GRANT MEMBERSHIP MODAL */}
      <Modal
        isOpen={grantModalOpen}
        onClose={() => setGrantModalOpen(false)}
        title={`Grant Membership: ${grantPlan?.name}`}
      >
        <form onSubmit={handleGrantSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            Manually grant complimentary or VIP access of <strong>{grantPlan?.name}</strong> to a member.
          </p>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              User ID
            </label>
            <input
              type="number"
              required
              placeholder="e.g. 10"
              value={grantUserId}
              onChange={(e) => setGrantUserId(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Duration (Days)
            </label>
            <input
              type="number"
              min="1"
              required
              value={grantDurationDays}
              onChange={(e) => setGrantDurationDays(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Administrative Reason
            </label>
            <input
              type="text"
              required
              value={grantReason}
              onChange={(e) => setGrantReason(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
            <SecondaryButton type="button" onClick={() => setGrantModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={granting}>
              {granting ? 'Granting...' : 'Grant Membership'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminPlansPage;
