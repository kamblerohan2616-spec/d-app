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
} from 'lucide-react';
import profileApi from '../api/profileApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { PrimaryButton, SecondaryButton, IconButton } from '../components/ui/Buttons';
import { VerificationBadge, Badge } from '../components/ui/Badges';
import { SkeletonLoader } from '../components/ui/Feedback';
import { ConfirmationDialog, Modal } from '../components/ui/Overlays';
import { Input, Textarea, Toggle, ChipSelector } from '../components/ui/FormControls';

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

  // Form editing state
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    gender: '',
    relationshipIntention: '',
    city: '',
    country: '',
    profession: '',
    education: '',
    bio: '',
    interests: [],
    shieldPrivatePhotos: false,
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
          relationshipIntention: res.data.relationshipIntention || 'COMMITTED_RELATIONSHIP',
          city: res.data.city || '',
          country: res.data.country || '',
          profession: res.data.profession || '',
          education: res.data.education || '',
          bio: res.data.bio || '',
          interests: interestList,
          shieldPrivatePhotos: Boolean(res.data.shieldPrivatePhotos),
        });
      }
    } catch {
      toast.error('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...editForm,
        interests: Array.isArray(editForm.interests) ? editForm.interests.join(',') : editForm.interests,
      };

      const res = await profileApi.updateMyProfile(payload);
      if (res.success) {
        toast.success('Profile updated successfully.');
        await refreshUser();
        loadProfile();
      } else {
        toast.error(res.message || 'Failed to update profile.');
      }
    } catch {
      toast.error('Network error during save.');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.warning('Photo file size must be under 5MB.');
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
        <form onSubmit={handleSave}>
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

            {/* Relationship Intention */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                Relationship Intention
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                {[
                  { value: 'COMMITTED_RELATIONSHIP', label: 'Committed Relationship' },
                  { value: 'MARRIAGE', label: 'Marriage Minded' },
                  { value: 'LIFE_PARTNER', label: 'Lifelong Partnership' },
                  { value: 'OPEN_TO_RELATIONSHIP', label: 'Open to Relationship' },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setEditForm((p) => ({ ...p, relationshipIntention: item.value }))}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px solid ' + (editForm.relationshipIntention === item.value ? 'var(--color-primary)' : 'var(--color-border)'),
                      backgroundColor: editForm.relationshipIntention === item.value ? 'var(--color-primary-soft)' : '#FFFFFF',
                      color: editForm.relationshipIntention === item.value ? 'var(--color-primary)' : 'var(--color-text-primary)',
                      fontSize: '13px',
                      fontWeight: editForm.relationshipIntention === item.value ? '600' : '400',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    {item.label}
                  </button>
                ))}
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
