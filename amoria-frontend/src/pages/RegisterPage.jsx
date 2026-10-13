import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User, Calendar, AlertCircle, MapPin, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton } from '../components/ui/Buttons';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    dateOfBirth: '',
    gender: 'MALE',
    city: '',
    country: 'India',
    relationshipIntention: 'MARRIAGE',
    agreedToTerms: false,
    agreedToPrivacy: false,
    optionalCommunications: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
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

    // Check age >= 18
    const birthDate = new Date(formData.dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    if (age < 18) {
      return 'Let's Meet Membership requires you to be at least 18 years of age.';
    }

    if (!formData.agreedToTerms) {
      return 'Please confirm you are at least 18 years old and agree to the Terms & Conditions.';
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
        relationshipIntention: formData.relationshipIntention || 'MARRIAGE',
        termsAccepted: Boolean(formData.agreedToTerms && formData.agreedToPrivacy),
      });

      if (res.success) {
        toast.success('Account created! Welcome to Let's Meet.');
        navigate('/onboarding');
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '4px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '6px' }}>
          Apply for Membership
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
          Create your verified profile to join intentional introductions.
        </p>
      </div>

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

        {/* Gender Selection */}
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
                    height: '42px',
                    borderRadius: 'var(--radius-md)',
                    border: isSelected ? '1.5px solid var(--color-crimson)' : '1px solid var(--color-border)',
                    backgroundColor: isSelected ? 'var(--color-crimson-soft)' : '#fff',
                    color: isSelected ? 'var(--color-crimson)' : 'var(--color-text-primary)',
                    fontSize: '13px',
                    fontWeight: isSelected ? '600' : '500',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                >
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

        {/* Relationship Intention */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Relationship Intention *
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
            {[
              { label: '💍 Marriage', val: 'MARRIAGE' },
              { label: '❤️ Committed Relationship', val: 'COMMITTED_RELATIONSHIP' },
            ].map((item) => {
              const isSelected = formData.relationshipIntention === item.val;
              return (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, relationshipIntention: item.val }))}
                  className="tap-scale"
                  style={{
                    height: '42px',
                    padding: '0 8px',
                    borderRadius: 'var(--radius-md)',
                    border: isSelected ? '1.5px solid var(--color-crimson)' : '1px solid var(--color-border)',
                    backgroundColor: isSelected ? 'var(--color-crimson-soft)' : '#fff',
                    color: isSelected ? 'var(--color-crimson)' : 'var(--color-text-primary)',
                    fontSize: '12px',
                    fontWeight: isSelected ? '600' : '500',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  {item.label}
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
          {/* 1. Terms & 18+ Mandatory Affirmation */}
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
              I confirm that I am at least 18 years of age and affirmatively agree to Let's Meet’s{' '}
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
          Create Member Account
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
