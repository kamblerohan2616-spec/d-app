import React, { useState, useEffect } from 'react';
import {
  User,
  Camera,
  Trash2,
  Star,
  Shield,
  Lock,
  Unlock,
  Save,
  Loader2,
  CheckCircle,
  Plus,
  Heart,
  Briefcase,
  GraduationCap,
  MapPin,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
} from 'lucide-react';
import matchmakerApi from '../api/matchmakerApi';
import profileApi from '../api/profileApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { PrimaryButton, SecondaryButton, IconButton } from '../components/ui/Buttons';
import { VerificationBadge, Badge } from '../components/ui/Badges';
import { SkeletonLoader } from '../components/ui/Feedback';
import { ConfirmationDialog, Modal } from '../components/ui/Overlays';
import { Input, Textarea, Toggle, ChipSelector } from '../components/ui/FormControls';
import { CONNECTION_CATEGORIES, getIntentionLabel, getIntentionIcon } from '../utils/connectionCategories';

export const ProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [deletePhotoId, setDeletePhotoId] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadIsPrivate, setUploadIsPrivate] = useState(false);
  const [coachData, setCoachData] = useState(null);
  const [loadingCoach, setLoadingCoach] = useState(false);

  // Form editing state
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    gender: '',
    relationshipIntention: '',
    city: '',
    state: '',
    country: '',
    profession: '',
    company: '',
    education: '',
    university: '',
    heightCm: '',
    bio: '',
    interests: [],
    lifestyleSmoking: '',
    lifestyleDrinking: '',
    lifestyleExercise: '',
    shieldPrivatePhotos: false,
    maritalStatus: '',
    childrenStatus: '',
    childrenCount: '',
    childrenLivingArrangement: '',
    futureChildrenPreference: '',
    remarriageTimeline: '',
    blendedFamilyReadiness: '',
    religion: '',
    community: '',
    secondChancePrivacy: 'PUBLIC',
  });

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await profileApi.getMyProfile();
      if (res.success && res.data) {
        setProfileData(res.data);
        const rawInterests = res.data.interests;
        const interestList = Array.isArray(rawInterests)
          ? rawInterests
          : typeof rawInterests === 'string' && rawInterests.trim().length > 0
          ? rawInterests.split(',').map((s) => s.trim())
          : [];

        setEditForm({
          firstName: res.data.firstName || '',
          lastName: res.data.lastName || '',
          gender: res.data.gender || '',
          relationshipIntention: res.data.relationshipIntention || 'FRIENDSHIP_SOCIAL',
          city: res.data.city || '',
          state: res.data.state || '',
          country: res.data.country || '',
          profession: res.data.profession || res.data.occupation || '',
          company: res.data.company || '',
          education: res.data.education || res.data.educationLevel || '',
          university: res.data.university || '',
          heightCm: res.data.heightCm !== null && res.data.heightCm !== undefined ? res.data.heightCm : '',
          bio: res.data.bio || res.data.aboutMe || '',
          interests: interestList,
          lifestyleSmoking: res.data.lifestyleSmoking || '',
          lifestyleDrinking: res.data.lifestyleDrinking || '',
          lifestyleExercise: res.data.lifestyleExercise || '',
          shieldPrivatePhotos: Boolean(res.data.shieldPrivatePhotos !== undefined ? res.data.shieldPrivatePhotos : res.data.photoShieldEnabled),
          maritalStatus: res.data.maritalStatus || '',
          childrenStatus: res.data.childrenStatus || '',
          childrenCount: res.data.childrenCount !== null && res.data.childrenCount !== undefined ? res.data.childrenCount : '',
          childrenLivingArrangement: res.data.childrenLivingArrangement || '',
          futureChildrenPreference: res.data.futureChildrenPreference || '',
          remarriageTimeline: res.data.remarriageTimeline || '',
          blendedFamilyReadiness: res.data.blendedFamilyReadiness || '',
          religion: res.data.religion || '',
          community: res.data.community || '',
          secondChancePrivacy: res.data.secondChancePrivacy || res.data.remarriagePrivacy || 'PUBLIC',
        });
      }
    } catch {
      toast.error('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const loadCoach = async () => {
    setLoadingCoach(true);
    try {
      const res = await matchmakerApi.getProfileCoachEvaluation();
      if (res.success && res.data) {
        setCoachData(res.data);
      }
    } catch {
      // Background evaluation
    } finally {
      setLoadingCoach(false);
    }
  };

  useEffect(() => {
    loadProfile();
    loadCoach();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const isEntitledToShield = profileData?.subscriptionPlan === 'PLUS' || profileData?.subscriptionPlan === 'PREMIUM';
      const shieldValue = isEntitledToShield ? Boolean(editForm.shieldPrivatePhotos) : false;

      const payload = {
        ...editForm,
        heightCm: editForm.heightCm ? parseInt(editForm.heightCm, 10) : null,
        childrenCount: editForm.childrenCount ? parseInt(editForm.childrenCount, 10) : null,
        interests: Array.isArray(editForm.interests) ? editForm.interests.join(',') : editForm.interests,
        maritalStatus: editForm.maritalStatus || null,
        childrenStatus: editForm.childrenStatus || null,
        childrenLivingArrangement: editForm.childrenLivingArrangement || null,
        futureChildrenPreference: editForm.futureChildrenPreference || null,
        remarriageTimeline: editForm.remarriageTimeline || null,
        gender: editForm.gender || null,
        relationshipIntention: editForm.relationshipIntention || null,
        shieldPrivatePhotos: shieldValue,
        photoShieldEnabled: shieldValue,
        secondChancePrivacy: editForm.secondChancePrivacy || 'PUBLIC',
        remarriagePrivacy: editForm.secondChancePrivacy || 'PUBLIC',
      };

      const res = await profileApi.updateMyProfile(payload);
      if (res.success) {
        toast.success('Profile updated successfully.');
        await refreshUser();
        loadProfile();
      } else {
        let msg = res.message || 'Failed to update profile.';
        if (res.errors && typeof res.errors === 'object') {
          const details = Object.entries(res.errors)
            .map(([k, v]) => `${k}: ${v}`)
            .join(', ');
          msg = `${msg} (${details})`;
        }
        toast.error(msg);
      }
    } catch (err) {
      toast.error(err.message || 'Error occurred while saving profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.warning('Photo file size must be under 10MB.');
      return;
    }

    setUploading(true);
    try {
      const res = await profileApi.uploadPhoto(file, false, uploadIsPrivate);
      if (res.success || res.status === 200) {
        toast.success(uploadIsPrivate ? 'Private photo uploaded.' : 'Photo added to gallery.');
        setUploadModalOpen(false);
        loadProfile();
        refreshUser();
      } else {
        toast.error(res.message || 'Photo upload failed.');
      }
    } catch {
      toast.error('Network error while uploading photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSetPrimary = async (photoId) => {
    try {
      const res = await profileApi.setPrimaryPhoto(photoId);
      if (res.success) {
        toast.success('Primary profile portrait updated.');
        loadProfile();
        refreshUser();
      } else {
        toast.error(res.message || 'Unable to set primary photo.');
      }
    } catch {
      toast.error('Network error.');
    }
  };

  const handleDeletePhoto = async () => {
    if (!deletePhotoId) return;
    try {
      const res = await profileApi.deletePhoto(deletePhotoId);
      if (res.success) {
        toast.success('Photo removed from gallery.');
        setDeletePhotoId(null);
        loadProfile();
        refreshUser();
      } else {
        toast.error(res.message || 'Unable to delete photo.');
      }
    } catch {
      toast.error('Network error.');
    }
  };

  const allInterests = [
    'Architecture & Design',
    'Literature & Philosophy',
    'Specialty Coffee',
    'Hiking & Alpine Outdoors',
    'Fine Arts & Museums',
    'Classical, Acoustic & Jazz',
    'Culinary Arts & Cooking',
    'Mindfulness & Meditation',
    'Travel & Global Exploration',
    'Fitness, Running & Yoga',
    'Entrepreneurship & Innovation',
    'Social Impact & Volunteering',
  ];

  if (loading) {
    return (
      <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <SkeletonLoader count={2} type="card" />
      </div>
    );
  }

  const photos = profileData?.photos || [];

  return (
    <div style={{ maxWidth: '800px', width: '100%', margin: '0 auto', padding: '16px 16px 48px 16px' }}>
      {/* Title */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
              {t('nav.profile', 'Your Profile & Gallery')}
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              Manage your verified credentials, curated gallery, and personal story.
            </p>
          </div>
          <VerificationBadge status={user?.verificationStatus || (user?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="md" />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Profile Coach Card */}
        {coachData && (
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "var(--radius-xl)",
              border: "1.5px solid var(--color-accent-gold-border)",
              boxShadow: "var(--shadow-card)",
              padding: "24px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--color-accent-gold-soft)",
                    color: "var(--color-accent-gold-text)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: "16px", fontWeight: "700", color: "var(--color-text-primary)" }}>
                    Let's Meet Profile Coach
                  </h3>
                  <p style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>
                    Objective completeness analysis & alignment recommendations
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: "800",
                    fontFamily: "var(--font-family-brand)",
                    color: (coachData.completenessScore ?? coachData.overallCompleteness ?? 0) >= 80 ? "var(--color-success)" : "var(--color-accent-gold-text)",
                  }}
                >
                  {coachData.completenessScore ?? coachData.overallCompleteness ?? 0}% Complete
                </span>
                <SecondaryButton size="sm" onClick={loadCoach} disabled={loadingCoach}>
                  <span>{loadingCoach ? "Analyzing..." : "Improve My Profile"}</span>
                </SecondaryButton>
              </div>
            </div>

            <div style={{ width: "100%", height: "6px", backgroundColor: "var(--color-surface-subtle)", borderRadius: "var(--radius-full)", overflow: "hidden", marginBottom: "16px" }}>
              <div
                style={{
                  width: (coachData.completenessScore ?? coachData.overallCompleteness ?? 0) + "%",
                  height: "100%",
                  backgroundColor: (coachData.completenessScore ?? coachData.overallCompleteness ?? 0) >= 80 ? "var(--color-success)" : "var(--color-primary)",
                  borderRadius: "var(--radius-full)",
                  transition: "width 0.6s ease",
                }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
              {coachData.recommendations && coachData.recommendations.length > 0 && (
                <div style={{ padding: "12px 14px", borderRadius: "var(--radius-md)", backgroundColor: "var(--color-canvas)", border: "1px solid var(--color-border)" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--color-primary)", display: "block", marginBottom: "8px" }}>
                    Priority Next Steps:
                  </span>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px" }}>
                    {coachData.recommendations.map((rec, i) => (
                      <li key={i} style={{ fontSize: "12px", color: "var(--color-text-secondary)", display: "flex", alignItems: "flex-start", gap: "6px", lineHeight: "1.4" }}>
                        <AlertCircle size={13} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: "2px" }} />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {coachData.strengths && coachData.strengths.length > 0 && (
                <div style={{ padding: "12px 14px", borderRadius: "var(--radius-md)", backgroundColor: "var(--color-success-soft)", border: "1px solid var(--color-success-border)" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--color-success)", display: "block", marginBottom: "8px" }}>
                    Profile Strengths:
                  </span>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px" }}>
                    {coachData.strengths.map((str, i) => (
                      <li key={i} style={{ fontSize: "12px", color: "var(--color-text-primary)", display: "flex", alignItems: "flex-start", gap: "6px", lineHeight: "1.4" }}>
                        <CheckCircle2 size={13} color="var(--color-success)" style={{ flexShrink: 0, marginTop: "2px" }} />
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Photo Gallery Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '24px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                Portrait & Photo Gallery
              </h2>
              <p style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                Up to 6 high-resolution photos. Star to designate your primary portrait.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setUploadModalOpen(true)}
              disabled={photos.length >= 6 || uploading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-primary-soft)',
                color: 'var(--color-primary)',
                border: '1px solid rgba(184, 50, 79, 0.2)',
                fontSize: '13px',
                fontFamily: 'var(--font-family-brand)',
                fontWeight: '600',
                cursor: photos.length >= 6 ? 'not-allowed' : 'pointer',
              }}
            >
              <Plus size={16} />
              <span>Add Photo</span>
            </button>
          </div>

          {photos.length === 0 ? (
            <div style={{ padding: '36px 16px', textAlign: 'center', border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-lg)' }}>
              <Camera size={32} color="var(--color-text-tertiary)" style={{ margin: '0 auto 10px auto' }} />
              <p style={{ fontSize: '13.5px', color: 'var(--color-text-secondary)', fontWeight: '500' }}>
                No photos in your gallery yet. Upload your first portrait to complete your verified profile.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '14px' }}>
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  style={{
                    position: 'relative',
                    aspectRatio: '3/4',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    border: photo.isPrimary ? '2.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                    boxShadow: 'var(--shadow-subtle)',
                  }}
                >
                  <img
                    src={photo.photoUrl}
                    alt="Gallery portrait"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />

                  {/* Primary & Private status badges */}
                  <div style={{ position: 'absolute', top: '8px', left: '8px', display: 'flex', gap: '4px' }}>
                    {photo.isPrimary && (
                      <span style={{ fontSize: '10px', fontWeight: '700', backgroundColor: 'var(--color-primary)', color: '#FFFFFF', padding: '2px 6px', borderRadius: 'var(--radius-full)' }}>
                        Primary
                      </span>
                    )}
                    {photo.isPrivate && (
                      <span style={{ fontSize: '10px', fontWeight: '700', backgroundColor: 'rgba(28, 32, 36, 0.75)', backdropFilter: 'blur(4px)', color: '#FFFFFF', padding: '2px 6px', borderRadius: 'var(--radius-full)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <Lock size={10} /> Shielded
                      </span>
                    )}
                  </div>

                  {/* Actions overlay */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '6px',
                      right: '6px',
                      display: 'flex',
                      gap: '4px',
                    }}
                  >
                    {!photo.isPrimary && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(photo.id)}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: 'rgba(255, 255, 255, 0.92)',
                          color: 'var(--color-accent-gold)',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        title="Set as primary portrait"
                      >
                        <Star size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeletePhotoId(photo.id)}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: 'rgba(255, 255, 255, 0.92)',
                        color: 'var(--color-danger)',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      title="Delete photo"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile Details Edit Form */}
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Section: Second-Chance & Remarriage Preferences */}
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "var(--radius-xl)",
              border: "1px solid var(--color-border)",
              boxShadow: "var(--shadow-card)",
              padding: "28px",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Heart size={18} color="var(--color-primary)" />
                  <h2 style={{ fontSize: "18px", fontWeight: "700", color: "var(--color-text-primary)" }}>
                    Second-Chance & Family Dynamics
                  </h2>
                </div>
                <p style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginTop: "2px" }}>
                  Thoughtful information for remarriage, blended families, and clear personal expectations. All fields optional.
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Eye size={14} color="var(--color-text-tertiary)" />
                <select
                  value={editForm.secondChancePrivacy}
                  onChange={(e) => setEditForm((p) => ({ ...p, secondChancePrivacy: e.target.value }))}
                  style={{
                    padding: "6px 10px",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--color-border)",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "var(--color-text-primary)",
                    backgroundColor: "var(--color-canvas)",
                  }}
                  title="Control visibility of this section"
                >
                  <option value="PUBLIC">Public to Verified Members</option>
                  <option value="MATCHES_ONLY">Mutual Matches Only</option>
                  <option value="PRIVATE">Private / Confidential</option>
                </select>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px" }}>Marital History</label>
                <select
                  value={editForm.maritalStatus}
                  onChange={(e) => setEditForm((p) => ({ ...p, maritalStatus: e.target.value }))}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", fontSize: "13px", backgroundColor: "#FFFFFF" }}
                >
                  <option value="">Select marital history...</option>
                  <option value="NEVER_MARRIED">Never Married</option>
                  <option value="DIVORCED">Divorced</option>
                  <option value="WIDOWED">Widowed</option>
                  <option value="SEPARATED">Separated</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px" }}>Children Status</label>
                <select
                  value={editForm.childrenStatus}
                  onChange={(e) => setEditForm((p) => ({ ...p, childrenStatus: e.target.value }))}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", fontSize: "13px", backgroundColor: "#FFFFFF" }}
                >
                  <option value="">Select children status...</option>
                  <option value="NO_CHILDREN">No Children</option>
                  <option value="HAS_CHILDREN">Has Children</option>
                  <option value="PREFER_NOT_TO_SAY">Prefer Not To Say</option>
                </select>
              </div>
            </div>

            {editForm.childrenStatus === "HAS_CHILDREN" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
                <Input
                  label="Number of Children"
                  type="number"
                  min="1"
                  max="10"
                  value={editForm.childrenCount}
                  onChange={(e) => setEditForm((p) => ({ ...p, childrenCount: e.target.value }))}
                />
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px" }}>Living Arrangement</label>
                  <select
                    value={editForm.childrenLivingArrangement}
                    onChange={(e) => setEditForm((p) => ({ ...p, childrenLivingArrangement: e.target.value }))}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", fontSize: "13px", backgroundColor: "#FFFFFF" }}
                  >
                    <option value="">Select arrangement...</option>
                    <option value="WITH_ME">Children Live With Me</option>
                    <option value="WITH_OTHER_PARENT">Live With Other Parent</option>
                    <option value="SHARED">Shared Arrangement</option>
                    <option value="OTHER">Other Arrangement</option>
                    <option value="PRIVATE">Private / Disclose in Conversation</option>
                  </select>
                </div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px" }}>Future Children Preference</label>
                <select
                  value={editForm.futureChildrenPreference}
                  onChange={(e) => setEditForm((p) => ({ ...p, futureChildrenPreference: e.target.value }))}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", fontSize: "13px", backgroundColor: "#FFFFFF" }}
                >
                  <option value="">Select preference...</option>
                  <option value="WANT">Want Future Children</option>
                  <option value="MAYBE">Open / Maybe</option>
                  <option value="DO_NOT_WANT">Do Not Want Children</option>
                  <option value="UNDECIDED">Undecided</option>
                  <option value="PRIVATE">Private</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px" }}>Remarriage / Partnership Timeline</label>
                <select
                  value={editForm.remarriageTimeline}
                  onChange={(e) => setEditForm((p) => ({ ...p, remarriageTimeline: e.target.value }))}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", fontSize: "13px", backgroundColor: "#FFFFFF" }}
                >
                  <option value="">Select timeline...</option>
                  <option value="ASAP">Ready Now</option>
                  <option value="WITHIN_1_YEAR">Within 1 Year</option>
                  <option value="WITHIN_2_YEARS">Within 2 Years</option>
                  <option value="OPEN_TO_IT">Open / Natural Pace</option>
                  <option value="NOT_SURE">Taking Time to Align</option>
                </select>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
              <Input
                label="Religion / Spiritual Orientation"
                value={editForm.religion}
                onChange={(e) => setEditForm((p) => ({ ...p, religion: e.target.value }))}
                placeholder="e.g. Hindu / Spiritual, Jain, Sikh..."
              />
              <Input
                label="Community / Background (Optional)"
                value={editForm.community}
                onChange={(e) => setEditForm((p) => ({ ...p, community: e.target.value }))}
                placeholder="e.g. Cosmopolitan, Maratha, Punjabi..."
              />
            </div>

            <Input
              label="Blended Family Readiness & Perspectives"
              value={editForm.blendedFamilyReadiness}
              onChange={(e) => setEditForm((p) => ({ ...p, blendedFamilyReadiness: e.target.value }))}
              placeholder="e.g. Warmly welcoming / experienced with blended family dynamics."
            />
          </div>


          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-card)',
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                Personal Credentials & Intentional Details
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                Keep your profile authentic and up to date for better mutual resonance.
              </p>
            </div>

            {/* Names */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <Input
                label="First Name"
                value={editForm.firstName}
                onChange={(e) => setEditForm((p) => ({ ...p, firstName: e.target.value }))}
                required
              />
              <Input
                label="Last Name"
                value={editForm.lastName}
                onChange={(e) => setEditForm((p) => ({ ...p, lastName: e.target.value }))}
              />
            </div>

            {/* City, Country */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <Input
                label="Current City"
                icon={MapPin}
                value={editForm.city}
                onChange={(e) => setEditForm((p) => ({ ...p, city: e.target.value }))}
              />
              <Input
                label="Country"
                value={editForm.country}
                onChange={(e) => setEditForm((p) => ({ ...p, country: e.target.value }))}
              />
            </div>

            {/* Profession & Education */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <Input
                label="Profession / Calling"
                icon={Briefcase}
                value={editForm.profession}
                onChange={(e) => setEditForm((p) => ({ ...p, profession: e.target.value }))}
              />
              <Input
                label="Education / Alma Mater"
                icon={GraduationCap}
                value={editForm.education}
                onChange={(e) => setEditForm((p) => ({ ...p, education: e.target.value }))}
              />
            </div>

            {/* Relationship / Connection Intention */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                Relationship Intention
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '10px' }}>
                {CONNECTION_CATEGORIES.map((item) => {
                  const isSelected = editForm.relationshipIntention === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setEditForm((p) => ({ ...p, relationshipIntention: item.value }))}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        border: '1.5px solid ' + (isSelected ? 'var(--color-primary)' : 'var(--color-border)'),
                        backgroundColor: isSelected ? 'var(--color-primary-soft)' : '#FFFFFF',
                        color: isSelected ? 'var(--color-primary)' : 'var(--color-text-primary)',
                        fontSize: '13px',
                        fontWeight: isSelected ? '600' : '400',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span style={{ fontSize: '16px' }}>{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bio */}
            <Textarea
              label="Personal Bio & Core Values"
              value={editForm.bio}
              onChange={(e) => setEditForm((p) => ({ ...p, bio: e.target.value }))}
              rows={4}
              helperText="Share what makes you feel alive, what you cherish in partnership, and how you spend intentional weekends."
            />

            {/* Interests Chips */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                Core Passions & Hobbies ({editForm.interests.length}/6)
              </label>
              <ChipSelector
                options={allInterests}
                value={editForm.interests}
                multiple={true}
                onChange={(newInterests) => {
                  if (newInterests.length <= 6) {
                    setEditForm((p) => ({ ...p, interests: newInterests }));
                  } else {
                    toast.warning('Up to 6 core interests can be highlighted.');
                  }
                }}
              />
            </div>

            {/* Photo Shield Privacy Setting */}
            <div style={{ padding: '16px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '14px', color: 'var(--color-text-primary)', marginBottom: '2px' }}>
                  Enable Photo Shield Privacy
                </strong>
                <span style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)' }}>
                  Shield your secondary photos from public view until you mutually approve access.
                </span>
              </div>
              <Toggle
                checked={editForm.shieldPrivatePhotos}
                onChange={(val) => setEditForm((p) => ({ ...p, shieldPrivatePhotos: val }))}
              />
            </div>

            {/* Save Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '12px', borderTop: '1px solid var(--color-border)' }}>
              <PrimaryButton
                type="submit"
                loading={saving}
                disabled={saving}
                icon={Save}
                size="md"
              >
                {t('common.save', 'Save Changes')}
              </PrimaryButton>
            </div>
          </div>
        </form>
      </div>

      {/* Upload Photo Modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Add Portrait to Gallery"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ padding: '12px', backgroundColor: 'var(--color-canvas)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span style={{ display: 'block', fontSize: '13px', fontWeight: '600' }}>Shield as Private Photo</span>
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Only visible upon your mutual approval.</span>
            </div>
            <Toggle
              checked={uploadIsPrivate}
              onChange={(val) => setUploadIsPrivate(val)}
            />
          </div>

          <label
            style={{
              padding: '36px 16px',
              border: '2px dashed var(--color-primary)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-primary-soft)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            <Camera size={32} color="var(--color-primary)" />
            <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-primary)' }}>
              Choose photo from device
            </span>
            <span style={{ fontSize: '11.5px', color: 'var(--color-text-secondary)' }}>
              PNG, JPG, WebP up to 5MB
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              disabled={uploading}
              style={{ display: 'none' }}
            />
          </label>

          {uploading && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--color-primary)', fontSize: '13px' }}>
              <Loader2 size={16} className="animate-spin" />
              <span>Uploading portrait...</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <SecondaryButton onClick={() => setUploadModalOpen(false)} size="sm">
              {t('common.cancel', 'Cancel')}
            </SecondaryButton>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={Boolean(deletePhotoId)}
        onClose={() => setDeletePhotoId(null)}
        onConfirm={handleDeletePhoto}
        title="Remove photo from gallery?"
        description="This photo will be permanently deleted from your profile."
        confirmText="Remove Photo"
        isDanger={true}
      />
    </div>
  );
};

export default ProfilePage;
