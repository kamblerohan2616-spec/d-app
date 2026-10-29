import React, { useState, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User, Calendar, AlertCircle, MapPin, Camera, X, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton } from '../components/ui/Buttons';
import profileApi from '../api/profileApi';

const MAX_PHOTO_SIZE_MB = 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

import { CONNECTION_CATEGORIES } from '../utils/connectionCategories';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    dateOfBirth: '',
    gender: '',
    city: '',
    country: 'India',
    relationshipIntention: '',
    ageConfirmed: false,
    agreedToTerms: false,
    agreedToPrivacy: false,
    optionalCommunications: false,
  });

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [registeredToken, setRegisteredToken] = useState(null);
  const [photoUploadFailed, setPhotoUploadFailed] = useState(false);
  const [photoUploadError, setPhotoUploadError] = useState('');
  const [retryingUpload, setRetryingUpload] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    setPhotoError('');
    if (!file) return;

    const fileType = (file.type || '').toLowerCase();
    const ext = file.name ? file.name.substring(file.name.lastIndexOf('.') + 1).toLowerCase() : '';
    const isAllowedMime = ALLOWED_TYPES.includes(fileType) || fileType.startsWith('image/jpeg') || fileType.startsWith('image/jpg') || fileType.startsWith('image/png') || fileType.startsWith('image/webp');
    const isAllowedExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext);

    if (!isAllowedMime && !isAllowedExt) {
      setPhotoError('Please upload a valid JPEG, PNG, or WebP image.');
      return;
    }

    if (file.size > MAX_PHOTO_SIZE_MB * 1024 * 1024) {
      setPhotoError(`Photo must be under ${MAX_PHOTO_SIZE_MB}MB.`);
      return;
    }

    // Inspect magic bytes to verify actual image signature
    const slice = file.slice(0, 12);
    const bufferReader = new FileReader();
    bufferReader.onload = () => {
      const arr = new Uint8Array(bufferReader.result);
      const isJpeg = arr.length >= 3 && arr[0] === 0xFF && arr[1] === 0xD8 && arr[2] === 0xFF;
      const isPng = arr.length >= 4 && arr[0] === 0x89 && arr[1] === 0x50 && arr[2] === 0x4E && arr[3] === 0x47;
      const isWebp = arr.length >= 12 && arr[0] === 0x52 && arr[1] === 0x49 && arr[2] === 0x46 && arr[3] === 0x46 &&
                     arr[8] === 0x57 && arr[9] === 0x45 && arr[10] === 0x42 && arr[11] === 0x50;

      if (!isJpeg && !isPng && !isWebp) {
        setPhotoError('Uploaded file signature does not match a valid image format.');
        return;
      }

      // Verify dimensions via Image
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth < 100 || img.naturalHeight < 100) {
          setPhotoError('Image resolution too low. Minimum dimensions are 100x100 pixels.');
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setProfilePhoto(file);
        setPhotoPreview(objectUrl);
      };
      img.onerror = () => {
        setPhotoError('Unable to decode image file. File may be corrupted.');
        URL.revokeObjectURL(objectUrl);
      };
    };
    bufferReader.onerror = () => {
      setPhotoError('Failed to read image file.');
    };
    bufferReader.readAsArrayBuffer(slice);
  };

  const removePhoto = () => {
    if (photoPreview && photoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreview);
    }
    setProfilePhoto(null);
    setPhotoPreview(null);
    setPhotoError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validate = () => {
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      return 'Please enter your full name.';
    }
    if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email)) {
      return 'Please provide a valid email address.';
    }
    if (!formData.gender) {
      return 'Please select your gender.';
    }
    if (!formData.city.trim()) {
      return 'Please enter your city (e.g. Mumbai, Pune, Delhi).';
    }
    if (formData.password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (formData.password !== formData.confirmPassword) {
      return 'Passwords do not match.';
    }
    if (!formData.dateOfBirth) {
      return 'Please provide your date of birth.';
    }
    if (!formData.relationshipIntention) {
      return "Please select your primary community or networking focus.";
    }

    // Check age >= 18
    const birthDate = new Date(formData.dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    if (age < 18) {
      return "Let's Meet requires you to be at least 18 years of age.";
    }

    if (!formData.ageConfirmed) {
      return 'Please confirm you are at least 18 years of age.';
    }
    if (!formData.agreedToTerms) {
      return 'Please accept the Terms & Conditions and Community Guidelines to proceed.';
    }
    if (!formData.agreedToPrivacy) {
      return 'Please acknowledge and agree to the Privacy Policy to proceed.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const validationError = validate();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        city: formData.city.trim(),
        country: formData.country.trim() || 'India',
        relationshipIntention: formData.relationshipIntention,
        termsAccepted: Boolean(formData.agreedToTerms),
        privacyAccepted: Boolean(formData.agreedToPrivacy),
        ageConfirmed: Boolean(formData.ageConfirmed),
        marketingConsent: Boolean(formData.optionalCommunications),
      });

      if (res.success) {
        setRegisteredToken(res.token);
        // Upload profile photo after successful registration if one was selected
        if (profilePhoto) {
          try {
            const photoRes = await profileApi.uploadPhoto(profilePhoto, true, false, res.token);
            if (photoRes && (photoRes.success || photoRes.id || photoRes.status === 200)) {
              toast.success("Account created and profile photo uploaded!");
              navigate('/onboarding');
            } else {
              const reason = photoRes?.message || "Storage error during photo upload.";
              setPhotoUploadFailed(true);
              setPhotoUploadError(reason);
              toast.warning(`Account created! Photo upload did not complete: ${reason}.`);
            }
          } catch (uploadErr) {
            const reason = uploadErr.message || "Network issue during photo upload.";
            setPhotoUploadFailed(true);
            setPhotoUploadError(reason);
            toast.warning(`Account created! Photo upload did not complete: ${reason}.`);
          }
        } else {
          toast.success("Account created! Welcome to Let's Meet.");
          navigate('/onboarding');
        }
      } else {
        const fieldErrors = res.errors && typeof res.errors === 'object'
          ? Object.values(res.errors).join('. ')
          : null;
        setErrorMsg(fieldErrors || res.message || 'Registration failed. Please check your details.');
      }
    } catch {
      setErrorMsg('An unexpected network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetryPhotoUpload = async () => {
    if (!profilePhoto || !registeredToken) return;
    setRetryingUpload(true);
    try {
      const photoRes = await profileApi.uploadPhoto(profilePhoto, true, false, registeredToken);
      if (photoRes && (photoRes.success || photoRes.id || photoRes.status === 200)) {
        toast.success("Profile photo uploaded successfully!");
        setPhotoUploadFailed(false);
        navigate('/onboarding');
      } else {
        const reason = photoRes?.message || "Storage error during photo upload retry.";
        setPhotoUploadError(reason);
        toast.error(reason);
      }
    } catch (err) {
      const reason = err.message || "Network issue during photo upload retry.";
      setPhotoUploadError(reason);
      toast.error(reason);
    } finally {
      setRetryingUpload(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '4px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '6px' }}>
          Create Your Account
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
          Create your profile to start connecting with verified members.
        </p>
      </div>

      {photoUploadFailed && (
        <div
          style={{
            padding: '16px',
            borderRadius: 'var(--radius-lg, 12px)',
            backgroundColor: '#FFFBEB',
            border: '1px solid #F59E0B',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#B45309', fontWeight: '700', fontSize: '14px' }}>
            <AlertCircle size={20} />
            <span>Account Created! Profile Photo Upload Needs Attention</span>
          </div>
          <p style={{ fontSize: '13px', color: '#92400E', margin: 0 }}>
            Your account is verified and ready, but the initial photo upload encountered an issue: {photoUploadError || "Please retry upload or proceed to your dashboard."}
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <PrimaryButton
              type="button"
              onClick={handleRetryPhotoUpload}
              loading={retryingUpload}
              disabled={retryingUpload}
            >
              {retryingUpload ? 'Retrying Upload...' : 'Retry Photo Upload'}
            </PrimaryButton>
            <button
              type="button"
              onClick={() => navigate('/onboarding')}
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-md, 8px)',
                border: '1px solid var(--color-border)',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-text-secondary)',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              Continue to Onboarding
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 14px',
            backgroundColor: 'var(--color-danger-soft)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-danger-border)',
            color: 'var(--color-danger)',
            fontSize: '13px',
          }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

        {/* ── Profile Photo Upload ── */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '6px 0' }}>
          <label style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
            Add Your Profile Photo
          </label>
          <div
            onClick={() => !loading && fileInputRef.current?.click()}
            style={{
              width: '110px',
              height: '110px',
              borderRadius: '50%',
              border: photoPreview ? '3px solid var(--color-primary)' : '2.5px dashed var(--color-border-hover)',
              backgroundColor: photoPreview ? 'transparent' : 'var(--color-surface-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: loading ? 'default' : 'pointer',
              overflow: 'hidden',
              position: 'relative',
              transition: 'all 0.3s ease',
              boxShadow: photoPreview ? '0 0 0 4px var(--color-primary-soft)' : 'none',
            }}
          >
            {photoPreview ? (
              <>
                <img
                  src={photoPreview}
                  alt="Profile preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(0,0,0,0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0,
                    transition: 'opacity 0.2s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}
                >
                  <Camera size={24} color="#fff" />
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <Camera size={30} color="var(--color-text-tertiary)" />
                <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: '600' }}>Add Photo</span>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoSelect}
            style={{ display: 'none' }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {!photoPreview ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 16px',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--color-primary)',
                  backgroundColor: 'var(--color-primary-soft)',
                  border: '1px solid var(--color-primary-border)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <Upload size={14} />
                Upload Photo
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  style={{
                    padding: '6px 14px',
                    fontSize: '11px',
                    fontWeight: '600',
                    color: 'var(--color-primary)',
                    backgroundColor: 'var(--color-primary-soft)',
                    border: '1px solid var(--color-primary-border)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                  }}
                >
                  Change
                </button>
                <button
                  type="button"
                  onClick={removePhoto}
                  disabled={loading}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '6px 14px',
                    fontSize: '11px',
                    fontWeight: '600',
                    color: '#DC3545',
                    backgroundColor: '#FFF0F0',
                    border: '1px solid #FCD2CF',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                  }}
                >
                  <X size={12} />
                  Remove
                </button>
              </>
            )}
          </div>

          {photoError && (
            <span style={{ fontSize: '11px', color: '#DC3545', fontWeight: '500' }}>{photoError}</span>
          )}
          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
            Optional — JPEG, PNG, or WebP (max {MAX_PHOTO_SIZE_MB}MB)
          </span>
        </div>

        {/* Name Fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', width: '100%' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
              First Name *
            </label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="First name"
              required
              disabled={loading}
              style={{
                width: '100%',
                height: '44px',
                padding: '0 12px',
                fontSize: '14px',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                outline: 'none',
              }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
              Last Name *
            </label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Last name"
              required
              disabled={loading}
              style={{
                width: '100%',
                height: '44px',
                padding: '0 12px',
                fontSize: '14px',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Email Field */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Email Address *
          </label>
          <div style={{ position: 'relative' }}>
            <Mail
              size={16}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }}
            />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              disabled={loading}
              style={{
                width: '100%',
                height: '44px',
                padding: '0 12px 0 38px',
                fontSize: '14px',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Date of Birth */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Date of Birth * (Must be 18+)
          </label>
          <div style={{ position: 'relative' }}>
            <Calendar
              size={16}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }}
            />
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              required
              disabled={loading}
              max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0]}
              style={{
                width: '100%',
                height: '44px',
                padding: '0 12px 0 38px',
                fontSize: '14px',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* ── Gender Selection — Red Highlighted ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Gender *
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            {[
              { label: 'Woman', val: 'FEMALE' },
              { label: 'Man', val: 'MALE' },
              { label: 'Non-Binary', val: 'OTHER' },
            ].map((item) => {
              const isSelected = formData.gender === item.val;
              return (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, gender: item.val }))}
                  className="tap-scale"
                  style={{
                    height: '44px',
                    borderRadius: 'var(--radius-md)',
                    border: isSelected ? '2px solid #DC2626' : '1.5px solid var(--color-border)',
                    backgroundColor: isSelected ? '#FEF2F2' : '#fff',
                    color: isSelected ? '#DC2626' : 'var(--color-text-primary)',
                    fontSize: '13px',
                    fontWeight: isSelected ? '700' : '500',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    boxShadow: isSelected ? '0 0 0 3px rgba(220, 38, 38, 0.12)' : 'none',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {isSelected && (
                    <span style={{
                      position: 'absolute',
                      top: '4px',
                      right: '6px',
                      fontSize: '10px',
                      lineHeight: '1',
                    }}>✓</span>
                  )}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* City Field */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Your City / Location *
          </label>
          <div style={{ position: 'relative' }}>
            <MapPin
              size={16}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }}
            />
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="e.g. Mumbai, Pune, Delhi, Bengaluru"
              required
              disabled={loading}
              style={{
                width: '100%',
                height: '44px',
                padding: '0 12px 0 38px',
                fontSize: '14px',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* ── Community & Networking Focus — 8 Categories ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Community & Networking Focus *
          </label>
          <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: 0, marginBottom: '6px' }}>
            Choose your primary focus to discover relevant events, meetups, and members
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '8px' }}>
            {CONNECTION_CATEGORIES.map((item) => {
              const val = item.value || item.val;
              const isSelected = formData.relationshipIntention === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, relationshipIntention: val }))}
                  className="tap-scale"
                  style={{
                    padding: '10px 12px',
                    minHeight: '62px',
                    borderRadius: 'var(--radius-md)',
                    border: isSelected ? '2px solid var(--color-primary)' : '1.5px solid var(--color-border)',
                    backgroundColor: isSelected ? 'var(--color-primary-soft)' : '#fff',
                    color: 'var(--color-text-primary)',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    boxShadow: isSelected ? '0 0 0 3px var(--color-primary-border)' : 'none',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    textAlign: 'left',
                    position: 'relative',
                  }}
                >
                  <span style={{ fontSize: '18px', lineHeight: '1.2', flexShrink: 0 }}>{item.icon}</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                      <span style={{
                        fontSize: '12px',
                        fontWeight: isSelected ? '700' : '600',
                        color: isSelected ? 'var(--color-primary)' : 'var(--color-text-primary)',
                      }}>
                        {item.label}
                      </span>
                      {isSelected && (
                        <span style={{
                          fontSize: '11px',
                          color: 'var(--color-primary)',
                          fontWeight: '800',
                          lineHeight: 1,
                        }}>✓</span>
                      )}
                    </div>
                    {item.description && (
                      <span style={{
                        fontSize: '10.5px',
                        color: isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                        lineHeight: '1.3',
                      }}>
                        {item.description}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Password */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Password * (Min 8 characters)
          </label>
          <div style={{ position: 'relative' }}>
            <Lock
              size={16}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              disabled={loading}
              style={{
                width: '100%',
                height: '44px',
                padding: '0 40px 0 38px',
                fontSize: '14px',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                outline: 'none',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-text-tertiary)',
              }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Confirm Password *
          </label>
          <input
            type={showPassword ? 'text' : 'password'}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="••••••••"
            required
            disabled={loading}
            style={{
              width: '100%',
              height: '44px',
              padding: '0 12px',
              fontSize: '14px',
              border: '1.5px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              outline: 'none',
            }}
          />
        </div>

        {/* Affirmative Statutory Consents (Un-ticked by default) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
          {/* 1. Age Confirmation (Mandatory) */}
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="ageConfirmed"
              checked={formData.ageConfirmed}
              onChange={handleChange}
              disabled={loading}
              style={{ marginTop: '3px', accentColor: 'var(--color-primary)' }}
            />
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: '1.45' }}>
              I confirm that I am at least 18 years of age.
            </span>
          </label>

          {/* 2. Terms & Conditions Mandatory Consent */}
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="agreedToTerms"
              checked={formData.agreedToTerms}
              onChange={handleChange}
              disabled={loading}
              style={{ marginTop: '3px', accentColor: 'var(--color-primary)' }}
            />
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: '1.45' }}>
              I affirmatively agree to Let's Meet's{' '}
              <NavLink to="/terms" target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'underline' }}>
                Terms & Conditions
              </NavLink>{' '}
              and{' '}
              <NavLink to="/community-guidelines" target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'underline' }}>
                Community Guidelines
              </NavLink>.
            </span>
          </label>

          {/* 2. Privacy Policy Mandatory Consent */}
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="agreedToPrivacy"
              checked={formData.agreedToPrivacy}
              onChange={handleChange}
              disabled={loading}
              style={{ marginTop: '3px', accentColor: 'var(--color-primary)' }}
            />
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: '1.45' }}>
              I have read and agree to the collection and processing of my profile personal data in accordance with the{' '}
              <NavLink to="/privacy" target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'underline' }}>
                Privacy Policy
              </NavLink>{' '}
              under the DPDP Act 2023.
            </span>
          </label>

          {/* 3. Optional Communications Permission */}
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="optionalCommunications"
              checked={formData.optionalCommunications}
              onChange={handleChange}
              disabled={loading}
              style={{ marginTop: '3px', accentColor: 'var(--color-primary)' }}
            />
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted, #9BA4B2)', lineHeight: '1.45' }}>
              (Optional) Keep me informed about curated local Meetups and editorial relationship reflections.
            </span>
          </label>
        </div>

        <PrimaryButton
          type="submit"
          loading={loading}
          disabled={loading}
          fullWidth
          size="md"
          style={{ marginTop: '8px' }}
        >
          Create Account
        </PrimaryButton>
      </form>

      <div style={{ textAlign: 'center', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
        Already have an account?{' '}
        <NavLink to="/login" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
          Sign In
        </NavLink>
      </div>
    </div>
  );
};

export default RegisterPage;
