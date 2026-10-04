import React, { useState, useEffect } from 'react';
import {
  User,
  Camera,
  Trash2,
  Star,
  Shield,
  Lock,
  Save,
  Loader2,
  CheckCircle,
} from 'lucide-react';
import profileApi from '../api/profileApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { VerificationBadge } from '../components/ui/Badges';
import { SkeletonLoader } from '../components/ui/Feedback';

export const ProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profileData, setProfileData] = useState(null);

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
    interests: '',
    shieldPrivatePhotos: false,
  });

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await profileApi.getMyProfile();
      if (res.success && res.data) {
        setProfileData(res.data);
        setEditForm({
          firstName: res.data.firstName || '',
          lastName: res.data.lastName || '',
          gender: res.data.gender || '',
          relationshipIntention: res.data.relationshipIntention || 'MARRIAGE',
          city: res.data.city || '',
          country: res.data.country || '',
          profession: res.data.profession || '',
          education: res.data.education || '',
          bio: res.data.bio || '',
          interests: res.data.interests || '',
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
      const res = await profileApi.updateMyProfile(editForm);
      if (res.success) {
        toast.success('Profile dossier updated successfully.');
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
      const res = await profileApi.uploadPhoto(file, false, false);
      if (res.success || res.status === 200) {
        toast.success('Photo uploaded successfully.');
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
        toast.success('Primary photo updated.');
        loadProfile();
        refreshUser();
      } else {
        toast.error(res.message || 'Unable to set primary photo.');
      }
    } catch {
      toast.error('Network error.');
    }
  };

  const handleDeletePhoto = async (photoId) => {
    try {
      const res = await profileApi.deletePhoto(photoId);
      if (res.success) {
        toast.success('Photo removed.');
        loadProfile();
        refreshUser();
      } else {
        toast.error(res.message || 'Unable to delete photo.');
      }
    } catch {
      toast.error('Network error.');
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <SkeletonLoader count={2} type="card" />
      </div>
    );
  }

  const photos = profileData?.photos || [];

  return (
    <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '16px 16px 40px 16px' }}>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700' }}>Your Member Dossier</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Manage your verified credentials, gallery portraits, and intentional profile details.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Gallery & Photo Management Card */}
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
              <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Portraits & Gallery</h2>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                Upload authentic, clear portraits. Your primary photo represents you in Discover.
              </p>
            </div>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                backgroundColor: 'var(--color-primary-soft)',
                color: 'var(--color-primary)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid rgba(184, 50, 79, 0.2)',
                fontSize: '13px',
                fontWeight: '600',
                cursor: uploading ? 'not-allowed' : 'pointer',
              }}
            >
              {uploading ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
              <span>{uploading ? 'Uploading...' : 'Add Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={uploading}
                style={{ display: 'none' }}
              />
            </label>
          </div>

          {photos.length === 0 ? (
            <div
              style={{
                padding: '36px',
                textAlign: 'center',
                backgroundColor: 'var(--color-surface-subtle)',
                borderRadius: 'var(--radius-lg)',
                border: '1.5px dashed var(--color-border)',
              }}
            >
              <Camera size={32} color="var(--color-text-tertiary)" style={{ margin: '0 auto 8px auto' }} />
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>
                No photos added yet. Upload at least one photo to be visible to prospective matches.
              </p>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: '12px',
              }}
            >
              {photos.map((p) => {
                const photoId = p.id;
                const url = p.photoUrl || p.url;
                const isPrimary = p.isPrimary;

                return (
                  <div
                    key={photoId}
                    style={{
                      position: 'relative',
                      aspectRatio: '3/4',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      border: isPrimary ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                    }}
                  >
                    <img
                      src={url}
                      alt="Gallery portrait"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />

                    {isPrimary && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '6px',
                          left: '6px',
                          backgroundColor: 'var(--color-primary)',
                          color: '#FFFFFF',
                          fontSize: '10px',
                          fontWeight: '700',
                          padding: '2px 6px',
                          borderRadius: 'var(--radius-full)',
                        }}
                      >
                        Primary
                      </div>
                    )}

                    <div
                      style={{
                        position: 'absolute',
                        bottom: '0',
                        left: '0',
                        right: '0',
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-around',
                        padding: '4px',
                      }}
                    >
                      {!isPrimary && (
                        <button
                          onClick={() => handleSetPrimary(photoId)}
                          title="Make Primary Photo"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#FFFFFF',
                            cursor: 'pointer',
                            padding: '4px',
                          }}
                        >
                          <Star size={15} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeletePhoto(photoId)}
                        title="Delete Photo"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#FF6B6B',
                          cursor: 'pointer',
                          padding: '4px',
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Profile Information Edit Form */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '24px',
          }}
        >
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Member Details</h2>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
              Accurate details ensure alignment in our 5-pillar compatibility matching.
            </p>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600' }}>First Name</label>
                <input
                  type="text"
                  value={editForm.firstName}
                  onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                  style={{ height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600' }}>Last Name</label>
                <input
                  type="text"
                  value={editForm.lastName}
                  onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                  style={{ height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600' }}>City</label>
                <input
                  type="text"
                  value={editForm.city}
                  onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                  placeholder="e.g. San Francisco"
                  style={{ height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600' }}>Country</label>
                <input
                  type="text"
                  value={editForm.country}
                  onChange={(e) => setEditForm({ ...editForm, country: e.target.value })}
                  placeholder="e.g. United States"
                  style={{ height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600' }}>Profession / Vocation</label>
                <input
                  type="text"
                  value={editForm.profession}
                  onChange={(e) => setEditForm({ ...editForm, profession: e.target.value })}
                  placeholder="e.g. Architectural Designer"
                  style={{ height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600' }}>Education</label>
                <input
                  type="text"
                  value={editForm.education}
                  onChange={(e) => setEditForm({ ...editForm, education: e.target.value })}
                  placeholder="e.g. M.Arch, UC Berkeley"
                  style={{ height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600' }}>Relationship Intention</label>
              <select
                value={editForm.relationshipIntention}
                onChange={(e) => setEditForm({ ...editForm, relationshipIntention: e.target.value })}
                style={{ height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: '#FFFFFF' }}
              >
                <option value="MARRIAGE">Committed Partnership leading to Marriage (1–2 yrs)</option>
                <option value="LONG_TERM">Long-term Intentional Relationship</option>
                <option value="COMPANIONSHIP">Deep Emotional Companionship</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600' }}>About You & Life Rhythm</label>
              <textarea
                value={editForm.bio}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                rows={4}
                placeholder="Share your values, morning rhythms, and what you seek in an enduring partner..."
                style={{
                  padding: '12px',
                  fontSize: '14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600' }}>Interests & Passions (Comma separated)</label>
              <input
                type="text"
                value={editForm.interests}
                onChange={(e) => setEditForm({ ...editForm, interests: e.target.value })}
                placeholder="e.g. Architecture, Hiking, Specialty Coffee, Literature"
                style={{ height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              />
            </div>

            {/* Privacy Controls (Photo Shield) */}
            <div
              style={{
                marginTop: '10px',
                padding: '16px',
                backgroundColor: 'var(--color-surface-subtle)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Lock size={20} color="var(--color-primary)" />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                    Photo Shield Privacy
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                    Blur secondary gallery photos until a mutual match is confirmed.
                  </div>
                </div>
              </div>

              <input
                type="checkbox"
                checked={editForm.shieldPrivatePhotos}
                onChange={(e) => setEditForm({ ...editForm, shieldPrivatePhotos: e.target.checked })}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <PrimaryButton
                type="submit"
                loading={saving}
                disabled={saving}
                icon={Save}
                size="md"
              >
                Save Dossier
              </PrimaryButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
