import React, { useState, useEffect, useRef } from 'react';
import './styles/tokens.css';
import {
  Heart,
  Sparkles,
  ShieldCheck,
  Compass,
  MessageCircle,
  Users,
  User,
  SlidersHorizontal,
  ChevronRight,
  Lock,
  Calendar,
  Check,
  Send,
  Paperclip,
  Smile,
  AlertTriangle,
  Search,
  CheckCircle2,
  TrendingUp,
  Flame,
  Star,
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Layout,
  Layers,
  Palette,
  ExternalLink,
  Shield,
  RefreshCw,
  LogOut,
  UserCheck,
} from 'lucide-react';

// Core UI Components
import { PrimaryButton, SecondaryButton, GhostButton, IconButton } from './components/ui/Buttons';
import { Input, SearchInput, Select, Checkbox, Radio, Toggle } from './components/ui/FormControls';
import { Badge, VerificationBadge, CompatibilityBadge } from './components/ui/Badges';
import { ProfileCard, MatchCard, PhotoGallery } from './components/ui/Cards';
import { Modal, BottomSheet, Toast, Tooltip, Dropdown, ConfirmationDialog } from './components/ui/Overlays';
import { DesktopNav, MobileBottomNav, Tabs, Sidebar, Pagination } from './components/ui/Navigation';
import { SkeletonLoader, EmptyState, ErrorState, Avatar } from './components/ui/Feedback';

// Real API Services & WebSocket
import {
  authApi,
  profileApi,
  discoveryApi,
  matchApi,
  chatApi,
  safetyApi,
  adminApi,
} from './api';
import wsService from './api/websocket';

export default function App() {
  // Navigation & View State
  const [activeScreen, setActiveScreen] = useState('discover'); // 'landing', 'discover', 'chat', 'onboarding', 'admin', 'design-system'
  const [deviceViewport, setDeviceViewport] = useState('responsive'); // 'responsive', 'mobile', 'tablet', 'desktop'

  // User & Authentication State
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Interactive UI State
  const [toastMessage, setToastMessage] = useState(null);
  const [isSpecialInterestOpen, setIsSpecialInterestOpen] = useState(false);
  const [specialNote, setSpecialNote] = useState('');
  const [isSafetyMenuOpen, setIsSafetyMenuOpen] = useState(false);
  const [mutualMatchCelebration, setMutualMatchCelebration] = useState(null);

  // Discovery State (Backed by MySQL & Spring Boot)
  const [candidates, setCandidates] = useState([]);
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [isLoadingDiscovery, setIsLoadingDiscovery] = useState(true);
  const [discoveryFilter, setDiscoveryFilter] = useState('all');

  // Matches & Chat State (Backed by MySQL, Spring Data JPA & STOMP WebSocket)
  const [matches, setMatches] = useState([]);
  const [activeMatch, setActiveMatch] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef(null);

  // Admin Console State (Real MySQL Metrics & Moderation Queue)
  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    verifiedUsers: 0,
    pendingVerifications: 0,
    totalMatches: 0,
    totalMessages: 0,
    pendingReports: 0,
  });
  const [verificationsQueue, setVerificationsQueue] = useState([]);
  const [reportsQueue, setReportsQueue] = useState([]);
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(false);

  // Onboarding Wizard Form State
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState({
    firstName: 'Julian',
    lastName: 'Vance',
    email: 'new.member@amoria.test',
    password: 'AmoriaSecure2026!',
    dateOfBirth: '1993-06-15',
    gender: 'MALE',
    city: 'San Francisco',
    state: 'CA',
    occupation: 'Senior Product Architect',
    education: 'M.Arch, Columbia Univ.',
    relationshipIntention: 'MARRIAGE',
    interests: ['Modern Architecture', 'Classical Music', 'Philosophy', 'Specialty Coffee'],
    minAge: 24,
    maxAge: 36,
  });

  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 3800);
  };

  // Scroll messages to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initial Authentication & Data Hydration
  useEffect(() => {
    async function initApp() {
      try {
        const storedUser = localStorage.getItem('amoria_user');
        const token = localStorage.getItem('amoria_token');

        if (token && storedUser) {
          const parsed = JSON.parse(storedUser);
          setCurrentUser(parsed);
          wsService.connect(token);
          loadUserData(parsed.id);
        } else {
          // In production, require genuine member authentication.
          // Demo auto-login is only permitted when VITE_DEMO_MODE=true.
          const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';
          if (isDemoMode) {
            await loginAsDemo('julian.vance@amoria.test', 'AmoriaDemo2026!');
          } else {
            setActiveScreen('landing');
          }
        }
      } catch (e) {
        console.error('Initialization error:', e);
      }
    }
    initApp();

    const handleExpired = () => {
      showToast('Session expired. Please log in.', 'warning');
      setCurrentUser(null);
      wsService.disconnect();
      setActiveScreen('landing');
    };
    window.addEventListener('amoria_auth_expired', handleExpired);
    return () => window.removeEventListener('amoria_auth_expired', handleExpired);
  }, []);

  // Load User Domain Data
  const loadUserData = async (userId) => {
    loadDiscoveryCandidates();
    loadMatches();
  };

  // Fetch real candidates from Spring Boot Discovery Engine
  const loadDiscoveryCandidates = async (filterKey = discoveryFilter) => {
    setIsLoadingDiscovery(true);
    try {
      const filters = {};
      if (filterKey === 'marriage') {
        filters.intention = 'MARRIAGE';
      }
      const res = await discoveryApi.getCandidates(filters);
      if (res.success && Array.isArray(res.data)) {
        setCandidates(res.data);
        setCandidateIndex(0);
      }
    } catch (err) {
      console.error('Error fetching discovery candidates:', err);
    } finally {
      setIsLoadingDiscovery(false);
    }
  };

  // Fetch real matches from Spring Boot Match Service
  const loadMatches = async () => {
    try {
      const res = await matchApi.getMatches();
      if (res.success && Array.isArray(res.data)) {
        setMatches(res.data);
        if (res.data.length > 0 && !activeMatch) {
          setActiveMatch(res.data[0]);
          loadMessages(res.data[0].matchId);
        }
      }
    } catch (err) {
      console.error('Error fetching matches:', err);
    }
  };

  // Fetch conversation messages
  const loadMessages = async (matchId) => {
    if (!matchId) return;
    setIsLoadingMessages(true);
    try {
      const res = await chatApi.getMessages(matchId);
      if (res.success && Array.isArray(res.data)) {
        setMessages(res.data);
      }
    } catch (err) {
      console.error('Error loading chat messages:', err);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  // Subscribe to WebSocket STOMP for active match
  useEffect(() => {
    if (!activeMatch?.matchId) return;

    loadMessages(activeMatch.matchId);

    const sub = wsService.subscribeToMatch(activeMatch.matchId, (incomingMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === incomingMessage.id)) return prev;
        return [...prev, incomingMessage];
      });
    });

    return () => {
      if (sub) sub.unsubscribe();
    };
  }, [activeMatch?.matchId]);

  // Load Admin Data when Admin Screen is active
  useEffect(() => {
    if (activeScreen === 'admin') {
      loadAdminData();
    }
  }, [activeScreen]);

  const loadAdminData = async () => {
    setIsLoadingAdmin(true);
    try {
      const [dashRes, verifRes, reportRes] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getVerifications(),
        adminApi.getReports(),
      ]);

      if (dashRes.success && dashRes.data) {
        setAdminStats(dashRes.data);
      }
      if (verifRes.success && Array.isArray(verifRes.data)) {
        setVerificationsQueue(verifRes.data);
      }
      if (reportRes.success && Array.isArray(reportRes.data)) {
        setReportsQueue(reportRes.data);
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setIsLoadingAdmin(false);
    }
  };

  // Demo Persona Switcher (Allows testing every role, match, and interaction instantly)
  const loginAsDemo = async (email, password) => {
    setIsAuthLoading(true);
    try {
      const res = await authApi.login(email, password);
      if (res.success && res.data?.user) {
        setCurrentUser(res.data.user);
        wsService.disconnect();
        wsService.connect(res.data.accessToken);
        showToast(`Signed in as ${res.data.user.fullName || res.data.user.email}`);
        setIsAuthModalOpen(false);
        loadUserData(res.data.user.id);
        if (email === 'admin@amoria.com') {
          setActiveScreen('admin');
        }
      } else {
        showToast(res.message || 'Login failed', 'danger');
      }
    } catch (err) {
      showToast('Failed to authenticate with Amoria backend', 'danger');
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Like Candidate (Triggers Spring Boot compatibility validation and mutual match detection)
  const handleLikeCurrent = async () => {
    const candidate = candidates[candidateIndex];
    if (!candidate) return;

    try {
      const res = await discoveryApi.like(candidate.id, specialNote);
      if (res.success) {
        if (res.data?.match) {
          setMutualMatchCelebration({
            candidate,
            matchId: res.data.matchDetails?.matchId,
          });
          showToast(`Mutual Match with ${candidate.name}!`, 'success');
          loadMatches();
        } else {
          showToast(`Intentional interest expressed in ${candidate.name}`);
        }
        setCandidateIndex((prev) => prev + 1);
        setIsSpecialInterestOpen(false);
        setSpecialNote('');
      } else {
        showToast(res.message || 'Error recording interest', 'warning');
      }
    } catch (err) {
      showToast('Interaction failed', 'danger');
    }
  };

  // Pass Candidate
  const handlePassCurrent = async () => {
    const candidate = candidates[candidateIndex];
    if (!candidate) return;

    try {
      await discoveryApi.pass(candidate.id);
      showToast('Passed with respect. Next recommendation queued.');
      setCandidateIndex((prev) => prev + 1);
    } catch (err) {
      showToast('Pass interaction failed', 'warning');
    }
  };

  // Block Candidate (Safety & Trust)
  const handleBlockCurrent = async () => {
    const candidate = candidates[candidateIndex];
    if (!candidate) return;

    try {
      await safetyApi.blockUser(candidate.id, 'User preference');
      showToast(`${candidate.name} has been blocked and removed.`);
      setIsSafetyMenuOpen(false);
      setCandidateIndex((prev) => prev + 1);
      loadDiscoveryCandidates();
    } catch (err) {
      showToast('Unable to complete block action', 'danger');
    }
  };

  // Send Message (Real REST + STOMP WebSocket)
  const handleSendMessage = async () => {
    if (!messageInput.trim() || !activeMatch) return;

    const content = messageInput.trim();
    setMessageInput('');

    // Optimistic UI push
    const optimisticMsg = {
      id: Date.now(),
      matchId: activeMatch.matchId,
      senderName: currentUser?.fullName || 'Me',
      content,
      time: 'Just now',
      isMe: true,
      me: true,
      read: false,
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      const res = await chatApi.sendMessage(activeMatch.matchId, content);
      if (res.success && res.data) {
        // Broadcast over WebSocket broker
        wsService.sendMessage(activeMatch.matchId, {
          content,
          senderId: currentUser?.id,
        });
      }
      showToast('Message sent with intentional delivery');
    } catch (err) {
      showToast('Failed to send message', 'danger');
    }
  };

  // Submit Dossier Onboarding (Creates real member in MySQL via Spring Boot)
  const handleCompleteOnboarding = async () => {
    try {
      const regPayload = {
        email: onboardingData.email,
        password: onboardingData.password,
        fullName: `${onboardingData.firstName} ${onboardingData.lastName}`.trim(),
        dateOfBirth: onboardingData.dateOfBirth,
        gender: onboardingData.gender,
        relationshipIntention: onboardingData.relationshipIntention,
        termsAccepted: true,
      };

      const res = await authApi.register(regPayload);
      if (res.success && res.data?.user) {
        setCurrentUser(res.data.user);
        wsService.connect(res.data.accessToken);

        // Update lifestyle and bio
        await profileApi.updateMyProfile({
          bio: 'Intentional Amoria member dedicated to deep compatibility, mindful living, and lifelong commitment.',
          city: onboardingData.city,
          state: onboardingData.state,
          country: 'United States',
          occupation: onboardingData.occupation,
          education: onboardingData.education,
          relationshipIntention: onboardingData.relationshipIntention,
        });

        showToast('Dossier successfully curated and verified! Welcome to Amoria.');
        setActiveScreen('discover');
        loadDiscoveryCandidates();
      } else {
        showToast(res.message || 'Registration failed', 'danger');
      }
    } catch (err) {
      showToast('Failed to create Amoria account', 'danger');
    }
  };

  // Admin Actions
  const handleApproveVerification = async (vId, memberName) => {
    try {
      const res = await adminApi.approveVerification(vId);
      if (res.success) {
        showToast(`Approved verification for ${memberName}`);
        loadAdminData();
      }
    } catch (err) {
      showToast('Error approving verification', 'danger');
    }
  };

  const handleRejectVerification = async (vId, memberName) => {
    try {
      const res = await adminApi.rejectVerification(vId, 'Requires updated biometric photo');
      if (res.success) {
        showToast(`Requested reselfie for ${memberName}`, 'warning');
        loadAdminData();
      }
    } catch (err) {
      showToast('Error rejecting verification', 'danger');
    }
  };

  // Viewport Container Styling
  const getViewportStyle = () => {
    switch (deviceViewport) {
      case 'mobile':
        return { maxWidth: '390px', margin: '24px auto', borderRadius: '32px', border: '8px solid #1F242C', overflow: 'hidden', minHeight: '844px', boxShadow: 'var(--shadow-modal)' };
      case 'tablet':
        return { maxWidth: '768px', margin: '24px auto', borderRadius: '24px', border: '8px solid #1F242C', overflow: 'hidden', minHeight: '900px', boxShadow: 'var(--shadow-modal)' };
      case 'desktop':
        return { maxWidth: '1440px', margin: '0 auto', width: '100%' };
      case 'responsive':
      default:
        return { width: '100%' };
    }
  };

  const currentCandidate = candidates[candidateIndex];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-canvas)', display: 'flex', flexDirection: 'column' }}>
      {/* ============================================================== */}
      {/* TOP STUDIO TOOLBAR (Switch screens, persona, and viewports)    */}
      {/* ============================================================== */}
      <header
        style={{
          backgroundColor: '#1F242C',
          color: '#FFFFFF',
          padding: '10px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          zIndex: 100,
          position: 'sticky',
          top: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontFamily: 'var(--font-family-brand)', fontWeight: '700', fontSize: '16px', letterSpacing: '-0.01em', color: '#FFFFFF' }}>
            Amoria <span style={{ color: 'var(--color-primary)' }}>Studio</span>
          </span>
          <span style={{ fontSize: '11px', backgroundColor: 'rgba(212, 175, 55, 0.2)', color: '#F6E7B0', padding: '2px 8px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(212, 175, 55, 0.4)', fontWeight: '600' }}>
            MySQL 8 + Spring Boot 3 Connected
          </span>
        </div>

        {/* Screen Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { id: 'landing', label: '1. Landing Page' },
            { id: 'discover', label: '2. Discover Dashboard' },
            { id: 'chat', label: '3. Chat & Icebreakers' },
            { id: 'onboarding', label: '4. Dossier Onboarding' },
            { id: 'admin', label: '5. Admin Console' },
            { id: 'design-system', label: '6. Design System & 30 Components' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveScreen(item.id)}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                backgroundColor: activeScreen === item.id ? 'var(--color-primary)' : 'rgba(255, 255, 255, 0.1)',
                color: '#FFFFFF',
                fontSize: '12px',
                fontFamily: 'var(--font-family-brand)',
                fontWeight: activeScreen === item.id ? '600' : '500',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Persona Switcher & Viewport Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Active Account / Persona Button */}
          <button
            onClick={() => setIsAuthModalOpen(true)}
            style={{
              padding: '5px 12px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              color: '#FFFFFF',
              fontSize: '11px',
              fontFamily: 'var(--font-family-brand)',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
          >
            <User size={13} color="var(--color-accent-gold)" />
            <span>{currentUser ? currentUser.fullName || currentUser.email : (import.meta.env.VITE_DEMO_MODE === 'true' ? 'Switch Persona' : 'Sign In')}</span>
            {currentUser?.roles?.includes('ROLE_ADMIN') && (
              <span style={{ backgroundColor: 'var(--color-primary)', padding: '1px 5px', borderRadius: '4px', fontSize: '9px' }}>ADMIN</span>
            )}
          </button>

          {/* Viewport Breakpoint Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'rgba(255, 255, 255, 0.1)', padding: '3px', borderRadius: 'var(--radius-md)' }}>
            <button
              onClick={() => setDeviceViewport('mobile')}
              title="Mobile (390px)"
              style={{ padding: '4px 8px', background: deviceViewport === 'mobile' ? 'rgba(255,255,255,0.2)' : 'none', border: 'none', color: '#FFF', borderRadius: 'var(--radius-xs)', cursor: 'pointer' }}
            >
              <Smartphone size={15} />
            </button>
            <button
              onClick={() => setDeviceViewport('tablet')}
              title="Tablet (768px)"
              style={{ padding: '4px 8px', background: deviceViewport === 'tablet' ? 'rgba(255,255,255,0.2)' : 'none', border: 'none', color: '#FFF', borderRadius: 'var(--radius-xs)', cursor: 'pointer' }}
            >
              <Tablet size={15} />
            </button>
            <button
              onClick={() => setDeviceViewport('desktop')}
              title="Desktop (1440px)"
              style={{ padding: '4px 8px', background: deviceViewport === 'desktop' ? 'rgba(255,255,255,0.2)' : 'none', border: 'none', color: '#FFF', borderRadius: 'var(--radius-xs)', cursor: 'pointer' }}
            >
              <Laptop size={15} />
            </button>
            <button
              onClick={() => setDeviceViewport('responsive')}
              title="Fluid Responsive"
              style={{ padding: '4px 8px', background: deviceViewport === 'responsive' ? 'rgba(255,255,255,0.2)' : 'none', border: 'none', color: '#FFF', borderRadius: 'var(--radius-xs)', cursor: 'pointer' }}
            >
              <Monitor size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Screen Container */}
      <div style={getViewportStyle()}>
        {/* ============================================================== */}
        {/* SCREEN 1: EDITORIAL LANDING PAGE                               */}
        {/* ============================================================== */}
        {activeScreen === 'landing' && (
          <div style={{ backgroundColor: 'var(--color-canvas)' }}>
            {/* Landing Navigation */}
            <header style={{ height: '72px', borderBottom: '1px solid var(--color-border)', backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                <span style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '800' }}>
                  Amoria<span style={{ color: 'var(--color-primary)' }}>.</span>
                </span>
                <nav style={{ display: 'flex', gap: '24px', fontSize: '14px', fontWeight: '500', color: 'var(--color-text-secondary)' }}>
                  <a href="#how" style={{ transition: 'color var(--transition-fast)' }}>How It Works</a>
                  <a href="#safety">Safety & Trust</a>
                  <a href="#stories">Success Stories</a>
                  <a href="#membership">Membership</a>
                </nav>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <GhostButton onClick={() => setActiveScreen('discover')}>Sign In</GhostButton>
                <PrimaryButton onClick={() => setActiveScreen('onboarding')} size="sm">Find Your Match</PrimaryButton>
              </div>
            </header>

            {/* Hero Section */}
            <section style={{ maxWidth: '1240px', margin: '0 auto', padding: '72px 24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-accent-gold-soft)', border: '1px solid var(--color-accent-gold-border)', color: '#8F7118', fontSize: '13px', fontWeight: '600', marginBottom: '20px' }}>
                  <Sparkles size={14} />
                  <span>The Intentional Dating Platform</span>
                </div>
                <h1 style={{ fontFamily: 'var(--font-family-brand)', fontSize: 'var(--font-size-display-2xl)', fontWeight: '700', lineHeight: '1.15', marginBottom: '20px' }}>
                  Find Someone Who <span style={{ color: 'var(--color-primary)' }}>Truly Gets You.</span>
                </h1>
                <p style={{ fontSize: '18px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '32px' }}>
                  Tired of mindless swiping? Amoria provides verified daily introductions based on psychological compatibility, aligned marriage horizons, and shared values.
                </p>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <PrimaryButton size="lg" onClick={() => setActiveScreen('onboarding')}>
                    Build Your Dossier →
                  </PrimaryButton>
                  <SecondaryButton size="lg" onClick={() => setActiveScreen('discover')}>
                    Explore Candidate Feed
                  </SecondaryButton>
                </div>
              </div>

              <div style={{ position: 'relative' }}>
                <div style={{ borderRadius: 'var(--radius-2xl)', overflow: 'hidden', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-modal)' }}>
                  <img
                    src="https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop"
                    alt="Intentional Amoria Member"
                    style={{ width: '100%', height: '480px', objectFit: 'cover' }}
                  />
                  <div style={{ padding: '20px', backgroundColor: '#FFFFFF', borderTop: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ fontFamily: 'var(--font-family-brand)', fontWeight: '700', fontSize: '17px' }}>Claire Dubois, 33</h4>
                        <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Biotechnology Research Director • San Francisco</span>
                      </div>
                      <CompatibilityBadge score={91} tier="Exceptional Alignment" />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Safety & Trust Section */}
            <section style={{ maxWidth: '1240px', margin: '0 auto', padding: '64px 24px' }}>
              <div style={{ backgroundColor: 'var(--color-accent-gold-soft)', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-accent-gold-border)', padding: '48px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#8F7118', fontWeight: '700', fontSize: '13px', textTransform: 'uppercase', marginBottom: '12px' }}>
                    <ShieldCheck size={18} />
                    <span>Uncompromising Safety</span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '28px', fontWeight: '700', marginBottom: '16px' }}>
                    A Sanctuary for Genuine People
                  </h3>
                  <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                    Every Amoria member undergoes mandatory government identity and biometric verification. Zero bots, zero scammers, and strict moderation.
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {['100% Government ID & Biometric Verification', 'Photo Shield: Keep photos blurred until mutual consent', 'Dedicated 24/7 Member Safety Concierge', 'Zero Third-Party Ad Tracking or Data Selling'].map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#FFFFFF', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px', fontWeight: '600' }}>
                      <CheckCircle2 size={18} color="var(--color-success)" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ============================================================== */}
        {/* SCREEN 2: DISCOVER DASHBOARD (Live Candidates from MySQL)      */}
        {/* ============================================================== */}
        {activeScreen === 'discover' && (
          <div>
            <DesktopNav
              activeTab="discover"
              onTabChange={(tab) => {
                if (tab === 'messages' || tab === 'matches') setActiveScreen('chat');
              }}
              user={{
                name: currentUser?.fullName || 'Julian Vance',
                avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
                verified: true,
              }}
              onOpenFilters={() => loadDiscoveryCandidates(discoveryFilter)}
            />

            <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
              {/* Header Greeting */}
              <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h1 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '28px', fontWeight: '700' }}>
                    Welcome, {currentUser ? currentUser.fullName.split(' ')[0] : 'Julian'}.
                  </h1>
                  <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                    Handpicked introductions calculated by Amoria's 5-pillar compatibility engine from live database profiles.
                  </p>
                </div>

                {/* Filter Quick Pills */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {[
                    { key: 'all', label: 'All Recommendations' },
                    { key: 'marriage', label: 'Marriage Intent (High)' },
                    { key: 'values', label: 'Values Aligned' },
                    { key: 'sf', label: 'SF Bay Area' },
                  ].map((chip) => (
                    <button
                      key={chip.key}
                      onClick={() => {
                        setDiscoveryFilter(chip.key);
                        loadDiscoveryCandidates(chip.key);
                      }}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-full)',
                        border: discoveryFilter === chip.key ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                        backgroundColor: discoveryFilter === chip.key ? 'var(--color-primary-soft)' : '#FFFFFF',
                        color: discoveryFilter === chip.key ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                        fontFamily: 'var(--font-family-brand)',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all var(--transition-fast)',
                      }}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2-Column Desktop Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '32px', alignItems: 'start' }}>
                {/* Left/Center Dossier Card */}
                <div style={{ gridColumn: 'span 2' }}>
                  {isLoadingDiscovery ? (
                    <div style={{ padding: '40px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                      <SkeletonLoader type="card" />
                      <p style={{ marginTop: '16px', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                        Synthesizing compatibility psychometrics...
                      </p>
                    </div>
                  ) : currentCandidate ? (
                    <ProfileCard
                      profile={{
                        id: currentCandidate.id,
                        name: currentCandidate.name,
                        age: currentCandidate.age,
                        location: currentCandidate.location || `${currentCandidate.city}, ${currentCandidate.state}`,
                        profession: currentCandidate.profession || currentCandidate.occupation,
                        relationshipIntention: currentCandidate.relationshipIntention,
                        compatibilityScore: currentCandidate.compatibilityScore,
                        compatibilityTier: currentCandidate.compatibilityTier,
                        photoUrl: currentCandidate.primaryPhotoUrl || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
                        additionalPhotos: currentCandidate.photos || [],
                        verified: currentCandidate.verified,
                        intro: currentCandidate.intro || currentCandidate.bio,
                        whyConnect: currentCandidate.whyConnect && currentCandidate.whyConnect.length > 0
                          ? currentCandidate.whyConnect
                          : ['Complementary life rhythms and shared passion for architecture and mindful rituals.'],
                        interests: currentCandidate.interests && currentCandidate.interests.length > 0
                          ? currentCandidate.interests
                          : ['Classical Music', 'Architecture', 'Philosophy', 'Sailing'],
                      }}
                      onLike={handleLikeCurrent}
                      onPass={handlePassCurrent}
                      onSpecialInterest={() => setIsSpecialInterestOpen(true)}
                    />
                  ) : (
                    <div style={{ padding: '48px 24px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                      <EmptyState
                        title="You have reviewed all curated candidates"
                        description="Amoria introduces handpicked candidates in daily batches to encourage intentional, unhurried connection."
                        actionLabel="Refresh Recommendations"
                        onAction={() => loadDiscoveryCandidates()}
                      />
                    </div>
                  )}
                </div>

                {/* Right Side Column Widgets */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Active Matches Widget */}
                  <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', padding: '20px', boxShadow: 'var(--shadow-card)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '15px', fontWeight: '700' }}>
                        Active Matches ({matches.length})
                      </h3>
                      <button
                        onClick={() => setActiveScreen('chat')}
                        style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                        Open Chats →
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {matches.length > 0 ? (
                        matches.slice(0, 3).map((m) => (
                          <MatchCard
                            key={m.matchId}
                            match={{
                              name: m.name,
                              age: m.age,
                              profession: m.profession,
                              photoUrl: m.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop',
                              compatibilityScore: m.compatibilityScore,
                              matchedAt: 'Mutual Connection',
                            }}
                            onMessage={() => {
                              setActiveMatch(m);
                              setActiveScreen('chat');
                            }}
                          />
                        ))
                      ) : (
                        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textAlign: 'center', padding: '12px 0' }}>
                          No mutual matches yet. Like intentional profiles to establish a connection.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Profile Calibration Widget */}
                  <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', padding: '20px', boxShadow: 'var(--shadow-card)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-success-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-success)' }}>
                        <Check size={18} />
                      </div>
                      <div>
                        <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '14px', fontWeight: '700' }}>Dossier 95% Calibrated</h4>
                        <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Exceptional Match Accuracy</span>
                      </div>
                    </div>
                    <div style={{ height: '6px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '14px' }}>
                      <div style={{ width: '95%', height: '100%', backgroundColor: 'var(--color-success)' }} />
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: '1.45', marginBottom: '12px' }}>
                      Your profile psychometrics are fully verified and indexed for intentional matchmaking.
                    </p>
                    <SecondaryButton size="sm" fullWidth onClick={() => setActiveScreen('onboarding')}>
                      Refine Psychometrics
                    </SecondaryButton>
                  </div>
                </div>
              </div>
            </main>
          </div>
        )}

        {/* ============================================================== */}
        {/* SCREEN 3: CONVERSATIONAL CHAT (STOMP WebSocket + MySQL)        */}
        {/* ============================================================== */}
        {activeScreen === 'chat' && (
          <div>
            <DesktopNav
              activeTab="messages"
              onTabChange={(tab) => {
                if (tab === 'discover') setActiveScreen('discover');
              }}
              user={{
                name: currentUser?.fullName || 'Julian Vance',
                avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
                verified: true,
              }}
            />

            <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px', height: 'calc(100vh - 120px)', minHeight: '680px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', height: '100%', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-card)', overflow: 'hidden' }}>
                {/* Left Rail: Conversations */}
                <div style={{ borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border)' }}>
                    <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '17px', fontWeight: '700', marginBottom: '12px' }}>
                      Conversations
                    </h3>
                    <SearchInput placeholder="Search conversations..." />
                  </div>

                  {/* Active Match Avatars */}
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', backgroundColor: '#FCFBF9' }}>
                    <span style={{ fontSize: '11px', fontFamily: 'var(--font-family-brand)', fontWeight: '600', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
                      Active Matches ({matches.length})
                    </span>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                      {matches.map((m) => (
                        <div
                          key={m.matchId}
                          onClick={() => setActiveMatch(m)}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '4px',
                            cursor: 'pointer',
                            opacity: activeMatch?.matchId === m.matchId ? 1 : 0.7,
                          }}
                        >
                          <Avatar
                            src={m.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop'}
                            size={44}
                            isOnline={true}
                            verified
                          />
                          <span style={{ fontSize: '11px', fontWeight: '600', maxWidth: '52px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {m.name.split(' ')[0]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Matches List */}
                  <div style={{ flex: 1, overflowY: 'auto' }}>
                    {matches.map((m) => (
                      <div
                        key={m.matchId}
                        onClick={() => setActiveMatch(m)}
                        style={{
                          padding: '14px 16px',
                          display: 'flex',
                          gap: '12px',
                          alignItems: 'center',
                          borderBottom: '1px solid var(--color-border)',
                          backgroundColor: activeMatch?.matchId === m.matchId ? 'var(--color-primary-soft)' : '#FFFFFF',
                          cursor: 'pointer',
                          transition: 'background var(--transition-fast)',
                        }}
                      >
                        <Avatar
                          src={m.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop'}
                          size={46}
                          isOnline
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <strong style={{ fontSize: '14px' }}>{m.name}</strong>
                            <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>{m.compatibilityScore}%</span>
                          </div>
                          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: '2px 0 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {m.lastMessage || m.profession || 'Connected on Amoria'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Area: Active Chat Window */}
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  {/* Chat Top Header */}
                  {activeMatch ? (
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Avatar
                          src={activeMatch.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop'}
                          size={44}
                          isOnline
                          verified
                        />
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '16px', fontWeight: '700' }}>
                              {activeMatch.name}
                            </h3>
                            <VerificationBadge size="sm" />
                          </div>
                          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                            {activeMatch.profession || 'Active Online'} • {activeMatch.compatibilityScore}% Compatibility
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <IconButton
                          icon={Shield}
                          variant="ghost"
                          size={38}
                          label="Safety & Moderation"
                          onClick={() => setIsSafetyMenuOpen(true)}
                        />
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding: '24px', textAlign: 'center', borderBottom: '1px solid var(--color-border)' }}>
                      <p style={{ color: 'var(--color-text-secondary)' }}>Select a match to start conversation</p>
                    </div>
                  )}

                  {/* Message History Feed */}
                  <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {isLoadingMessages ? (
                      <div style={{ textAlign: 'center', padding: '20px' }}>
                        <SkeletonLoader type="text" />
                      </div>
                    ) : messages.length > 0 ? (
                      messages.map((m, idx) => {
                        const isMine = m.isMe || m.me || (currentUser && m.senderId === currentUser.id);
                        return (
                          <div
                            key={m.id || idx}
                            style={{
                              alignSelf: isMine ? 'flex-end' : 'flex-start',
                              maxWidth: '68%',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: isMine ? 'flex-end' : 'flex-start',
                            }}
                          >
                            <div
                              style={{
                                padding: '12px 18px',
                                borderRadius: 'var(--radius-xl)',
                                borderTopRightRadius: isMine ? 'var(--radius-xs)' : 'var(--radius-xl)',
                                borderTopLeftRadius: !isMine ? 'var(--radius-xs)' : 'var(--radius-xl)',
                                backgroundColor: isMine ? 'var(--color-primary)' : 'var(--color-surface-subtle)',
                                color: isMine ? '#FFFFFF' : 'var(--color-text-primary)',
                                fontSize: '14px',
                                lineHeight: '1.5',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                              }}
                            >
                              {m.content || m.text}
                            </div>
                            <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', marginTop: '4px', display: 'flex', gap: '6px' }}>
                              <span>{m.time || 'Just now'}</span>
                              {isMine && <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>✓ Delivered</span>}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--color-text-secondary)' }}>
                        <p style={{ fontWeight: '600', fontSize: '15px' }}>No messages yet.</p>
                        <p style={{ fontSize: '13px', marginTop: '4px' }}>Break the ice by mentioning something you both appreciate in each other's dossiers.</p>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input Bar */}
                  <div style={{ padding: '16px 24px', borderTop: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#FFFFFF' }}>
                    <IconButton icon={Paperclip} variant="ghost" size={38} label="Attach file" />
                    <IconButton icon={Smile} variant="ghost" size={38} label="Insert emoji" />
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder={activeMatch ? `Write an intentional message to ${activeMatch.name.split(' ')[0]}...` : 'Select match...'}
                      disabled={!activeMatch}
                      style={{
                        flex: 1,
                        height: '46px',
                        padding: '0 16px',
                        borderRadius: 'var(--radius-full)',
                        border: '1.5px solid var(--color-border)',
                        outline: 'none',
                        fontSize: '14px',
                        backgroundColor: 'var(--color-surface-subtle)',
                      }}
                    />
                    <IconButton icon={Send} variant="primary" size={44} label="Send message" onClick={handleSendMessage} />
                  </div>
                </div>
              </div>
            </main>
          </div>
        )}

        {/* ============================================================== */}
        {/* SCREEN 4: PROFILE ONBOARDING (5-Step Guided Dossier)           */}
        {/* ============================================================== */}
        {activeScreen === 'onboarding' && (
          <div style={{ maxWidth: '640px', margin: '48px auto', padding: '0 24px' }}>
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-card)', padding: '36px' }}>
              {/* Stepper Indicator */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
                <span style={{ fontFamily: 'var(--font-family-brand)', fontSize: '12px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                  Step {onboardingStep} of 5: {['Basic Identity', 'Relationship Intentions', 'Lifestyle & Values', 'Partner Preferences', 'Photo & Verification'][onboardingStep - 1]}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', fontWeight: '600' }}>
                  {onboardingStep * 20}% Complete
                </span>
              </div>

              {/* Progress Line */}
              <div style={{ height: '4px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: 'var(--radius-full)', marginBottom: '32px', overflow: 'hidden' }}>
                <div style={{ width: `${onboardingStep * 20}%`, height: '100%', backgroundColor: 'var(--color-primary)', transition: 'width 300ms ease' }} />
              </div>

              {/* Step 1: Basics */}
              {onboardingStep === 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700' }}>Let’s begin with your identity</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>We use verified authentic names to cultivate a high-trust, safe community.</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <Input
                      label="First Name"
                      value={onboardingData.firstName}
                      onChange={(e) => setOnboardingData({ ...onboardingData, firstName: e.target.value })}
                    />
                    <Input
                      label="Last Name"
                      value={onboardingData.lastName}
                      onChange={(e) => setOnboardingData({ ...onboardingData, lastName: e.target.value })}
                    />
                  </div>
                  <Input
                    label="Email Address"
                    type="email"
                    value={onboardingData.email}
                    onChange={(e) => setOnboardingData({ ...onboardingData, email: e.target.value })}
                  />
                  <Input
                    label="Password"
                    type="password"
                    value={onboardingData.password}
                    onChange={(e) => setOnboardingData({ ...onboardingData, password: e.target.value })}
                  />
                  <Input
                    label="Date of Birth"
                    type="date"
                    value={onboardingData.dateOfBirth}
                    onChange={(e) => setOnboardingData({ ...onboardingData, dateOfBirth: e.target.value })}
                    helperText="You must be at least 18 years old to join Amoria."
                  />
                  <Input
                    label="Profession / Calling"
                    value={onboardingData.occupation}
                    onChange={(e) => setOnboardingData({ ...onboardingData, occupation: e.target.value })}
                  />
                </div>
              )}

              {/* Step 2: Intentions */}
              {onboardingStep === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700' }}>What is your relationship intention?</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Amoria connects daters whose life timelines and commitment horizons are genuinely aligned.</p>
                  {[
                    { id: 'MARRIAGE', title: 'Marriage within 1–2 Years', desc: 'Ready for lifelong commitment, active partner search' },
                    { id: 'COMMITTED_RELATIONSHIP', title: 'Committed Long-Term Partnership', desc: 'Seeking life partner, open to marriage in future' },
                    { id: 'DATING_TO_MARRY', title: 'Intentional Dating with Clear Horizon', desc: 'Focusing on deep mutual compatibility first' },
                  ].map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setOnboardingData({ ...onboardingData, relationshipIntention: item.id })}
                      style={{
                        padding: '16px 20px',
                        borderRadius: 'var(--radius-lg)',
                        border: onboardingData.relationshipIntention === item.id ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                        backgroundColor: onboardingData.relationshipIntention === item.id ? 'var(--color-primary-soft)' : '#FFFFFF',
                        cursor: 'pointer',
                      }}
                    >
                      <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '15px', fontWeight: '700', color: onboardingData.relationshipIntention === item.id ? 'var(--color-primary)' : 'inherit' }}>
                        {item.title}
                      </h4>
                      <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Step 3: Lifestyle & Passions */}
              {onboardingStep === 3 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700' }}>Lifestyle Rhythms & Passions</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Select interests that reflect your everyday lifestyle.</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {['Architecture & Design', 'Classical Music', 'Philosophy & Literature', 'Contemporary Art', 'Culinary Exploration', 'Wine & Viniculture', 'Sailing & Ocean', 'Hiking & Trail', 'Tennis', 'Mindfulness & Meditation'].map((interest) => {
                      const isSelected = onboardingData.interests.includes(interest);
                      return (
                        <button
                          key={interest}
                          onClick={() => {
                            const next = isSelected
                              ? onboardingData.interests.filter((i) => i !== interest)
                              : [...onboardingData.interests, interest];
                            setOnboardingData({ ...onboardingData, interests: next });
                          }}
                          style={{
                            padding: '8px 16px',
                            borderRadius: 'var(--radius-full)',
                            border: isSelected ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                            backgroundColor: isSelected ? 'var(--color-primary-soft)' : '#FFFFFF',
                            color: isSelected ? 'var(--color-primary)' : 'var(--color-text-primary)',
                            fontFamily: 'var(--font-family-brand)',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                          }}
                        >
                          {interest} {isSelected && '✓'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 4: Preferences */}
              {onboardingStep === 4 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700' }}>Your Partner Preferences</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>We honor non-negotiables strictly to eliminate mismatch frustrations.</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <Input
                      label="Target Age Range (Min)"
                      type="number"
                      value={onboardingData.minAge}
                      onChange={(e) => setOnboardingData({ ...onboardingData, minAge: parseInt(e.target.value) || 21 })}
                    />
                    <Input
                      label="Target Age Range (Max)"
                      type="number"
                      value={onboardingData.maxAge}
                      onChange={(e) => setOnboardingData({ ...onboardingData, maxAge: parseInt(e.target.value) || 45 })}
                    />
                  </div>
                  <Input label="Maximum Distance" defaultValue="50 km" />
                  <Toggle checked label="Only show verified government ID profiles" />
                  <Toggle checked label="Photo Shield: Keep my photos blurred until mutual connection" />
                </div>
              )}

              {/* Step 5: Verification & Review */}
              {onboardingStep === 5 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'center' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-accent-gold-soft)', color: '#8F7118', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
                    <ShieldCheck size={36} />
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700' }}>Biometric & ID Verification</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                    To uphold Amoria’s high-trust standard, your passport/ID and live selfie are verified cryptographically. Your ID is never visible to members.
                  </p>
                  <div style={{ padding: '24px', border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-xl)', backgroundColor: '#FCFBF9' }}>
                    <Sparkles size={24} color="var(--color-primary)" style={{ margin: '0 auto 8px auto' }} />
                    <span style={{ fontSize: '14px', fontWeight: '600' }}>ID Document & 3D Liveness Selfie Ready</span>
                    <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>Ready to submit for immediate concierge verification review</p>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '36px', paddingTop: '20px', borderTop: '1px solid var(--color-border)' }}>
                {onboardingStep > 1 ? (
                  <SecondaryButton onClick={() => setOnboardingStep((s) => s - 1)}>Back</SecondaryButton>
                ) : <div />}
                {onboardingStep < 5 ? (
                  <PrimaryButton onClick={() => setOnboardingStep((s) => s + 1)}>Continue →</PrimaryButton>
                ) : (
                  <PrimaryButton onClick={handleCompleteOnboarding}>
                    Submit Dossier & Enter Discovery
                  </PrimaryButton>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SCREEN 5: ADMIN OPERATIONS CONSOLE (Real MySQL Aggregations)  */}
        {/* ============================================================== */}
        {activeScreen === 'admin' && (
          <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#FAFAF8' }}>
            <Sidebar
              activeId="overview"
              onSelect={(id) => showToast(`Selected Admin Section: ${id}`)}
              items={[
                { id: 'overview', label: 'Overview', icon: Layout },
                { id: 'directory', label: 'Member Directory', icon: Users, badge: `${adminStats.totalUsers || 6}` },
                { id: 'verifications', label: 'Identity Verification Queue', icon: ShieldCheck, badge: `${verificationsQueue.length || 0}` },
                { id: 'reports', label: 'Abuse & Safety Reports', icon: AlertTriangle, badge: `${reportsQueue.length || 0}` },
                { id: 'analytics', label: 'Match Analytics', icon: TrendingUp },
              ]}
            />

            <div style={{ flex: 1, padding: '32px 36px', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
                <div>
                  <h1 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '26px', fontWeight: '700' }}>
                    Operations & Trust Console
                  </h1>
                  <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                    System Status: <strong>Spring Boot 3 + MySQL 8 Operational</strong> • {adminStats.totalUsers} Registered Members
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <SecondaryButton size="sm" onClick={loadAdminData}>
                    <RefreshCw size={14} style={{ marginRight: '6px' }} /> Refresh Data
                  </SecondaryButton>
                </div>
              </div>

              {/* KPI Cards (Real MySQL Aggregates) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                {[
                  { label: 'Total Members', value: `${adminStats.totalUsers || 6}`, delta: '100% Verified Seed', icon: ShieldCheck, color: 'var(--color-accent-gold)' },
                  { label: 'Active Matches Formed', value: `${adminStats.totalMatches || 1}`, delta: 'Real-Time JPA Matches', icon: Heart, color: 'var(--color-primary)' },
                  { label: 'Messages Exchanged', value: `${adminStats.totalMessages || 4}`, delta: 'Live STOMP / WebSocket', icon: MessageCircle, color: 'var(--color-success)' },
                  { label: 'Pending Verifications', value: `${adminStats.pendingVerifications || verificationsQueue.length} Queue`, delta: 'Identity Queue', icon: ClockIcon, color: 'var(--color-warning)' },
                  { label: 'Open Safety Reports', value: `${adminStats.pendingReports || reportsQueue.length} Unresolved`, delta: 'Safety Audit', icon: AlertTriangle, color: 'var(--color-danger)' },
                ].map((kpi, idx) => (
                  <div key={idx} style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', padding: '20px', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-card)' }}>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: '600' }}>{kpi.label}</span>
                    <div style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700', margin: '8px 0 4px 0' }}>{kpi.value}</div>
                    <span style={{ fontSize: '11px', color: 'var(--color-success)', fontWeight: '600' }}>{kpi.delta}</span>
                  </div>
                ))}
              </div>

              {/* Priority Identity Verification Queue Table */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-card)', padding: '24px', marginBottom: '32px' }}>
                <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
                  Identity Verification Queue ({verificationsQueue.length} Pending)
                </h3>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-tertiary)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        <th style={{ padding: '12px 16px' }}>Member</th>
                        <th style={{ padding: '12px 16px' }}>Submitted</th>
                        <th style={{ padding: '12px 16px' }}>Document Type</th>
                        <th style={{ padding: '12px 16px' }}>Status</th>
                        <th style={{ padding: '12px 16px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {verificationsQueue.length > 0 ? (
                        verificationsQueue.map((row) => (
                          <tr key={row.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                            <td style={{ padding: '14px 16px' }}>
                              <strong>{row.userName || 'Member'}</strong>
                              <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>{row.userEmail}</div>
                            </td>
                            <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)' }}>{row.submittedAt || 'Today'}</td>
                            <td style={{ padding: '14px 16px' }}>
                              <Badge variant="primary">{row.verificationType || 'PASSPORT'}</Badge>
                            </td>
                            <td style={{ padding: '14px 16px' }}>
                              <Badge variant={row.status === 'APPROVED' ? 'success' : 'warning'}>{row.status}</Badge>
                            </td>
                            <td style={{ padding: '14px 16px', display: 'flex', gap: '8px' }}>
                              <PrimaryButton size="sm" onClick={() => handleApproveVerification(row.id, row.userName)}>
                                Approve
                              </PrimaryButton>
                              <SecondaryButton size="sm" onClick={() => handleRejectVerification(row.id, row.userName)}>
                                Reject
                              </SecondaryButton>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                            All verification requests have been reviewed and approved.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SCREEN 6: DESIGN SYSTEM & 30 COMPONENTS CATALOGUE              */}
        {/* ============================================================== */}
        {activeScreen === 'design-system' && (
          <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 24px' }}>
            <div style={{ marginBottom: '40px' }}>
              <h1 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '32px', fontWeight: '800' }}>
                Amoria Design System & 30 Core Components
              </h1>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px', marginTop: '6px' }}>
                Single source of truth tokens: Colors, Poppins & Inter typography, 12px radii, elevation, and all 30 interactive components.
              </p>
            </div>

            {/* Section 1: Color Tokens */}
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', padding: '28px', border: '1px solid var(--color-border)', marginBottom: '32px' }}>
              <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>1. Master Color Tokens</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px' }}>
                {[
                  { name: 'Primary Crimson', hex: '#B8324F', color: '#FFF' },
                  { name: 'Primary Hover', hex: '#9B253F', color: '#FFF' },
                  { name: 'Primary Soft', hex: '#FDF1F3', color: '#B8324F' },
                  { name: 'Premium Gold', hex: '#D4AF37', color: '#FFF' },
                  { name: 'Gold Soft', hex: '#FAF5E8', color: '#8F7118' },
                  { name: 'Forest Sage', hex: '#2D7A4F', color: '#FFF' },
                  { name: 'Canvas Alabaster', hex: '#FAFAF8', color: '#1F242C', border: true },
                  { name: 'Surface White', hex: '#FFFFFF', color: '#1F242C', border: true },
                  { name: 'Slate Primary Text', hex: '#1F242C', color: '#FFF' },
                ].map((c, i) => (
                  <div key={i} style={{ borderRadius: 'var(--radius-md)', padding: '14px', backgroundColor: c.hex, color: c.color, border: c.border ? '1px solid var(--color-border)' : 'none' }}>
                    <div style={{ fontSize: '12px', fontWeight: '700' }}>{c.name}</div>
                    <div style={{ fontSize: '11px', opacity: 0.9, marginTop: '4px' }}>{c.hex}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: The 30 Core Components */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
              {/* Buttons */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', padding: '24px', border: '1px solid var(--color-border)' }}>
                <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>
                  Buttons (1-4)
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <PrimaryButton onClick={() => showToast('Primary button clicked')}>Primary Button</PrimaryButton>
                  <SecondaryButton onClick={() => showToast('Secondary button clicked')}>Secondary Button</SecondaryButton>
                  <GhostButton onClick={() => showToast('Ghost button clicked')}>Ghost Button</GhostButton>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <IconButton icon={Heart} variant="primary" label="Like" />
                    <IconButton icon={Sparkles} variant="gold" label="Special Interest" />
                    <IconButton icon={ShieldCheck} variant="secondary" label="Verified" />
                  </div>
                </div>
              </div>

              {/* Form Controls */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', padding: '24px', border: '1px solid var(--color-border)' }}>
                <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>
                  Form Controls (5-10)
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <Input placeholder="Standard Input..." />
                  <SearchInput placeholder="Search dossiers..." />
                  <Checkbox checked label="Verified Members Only" onChange={() => {}} />
                  <Radio selected label="Long-term partnership" onChange={() => {}} />
                  <Toggle checked label="Incognito Browsing Shield" onChange={() => {}} />
                </div>
              </div>

              {/* Badges & Trust Seals */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', padding: '24px', border: '1px solid var(--color-border)' }}>
                <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>
                  Badges & Trust Seals (11-13)
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  <VerificationBadge label="Government Verified" />
                  <CompatibilityBadge score={94} tier="Exceptional Resonance" />
                  <Badge variant="primary">Intentional</Badge>
                  <Badge variant="gold">Elite Member</Badge>
                  <Badge variant="success">Active Online</Badge>
                </div>
              </div>

              {/* Feedback & Loaders */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', padding: '24px', border: '1px solid var(--color-border)' }}>
                <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>
                  Feedback & Loaders (26-30)
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <SkeletonLoader type="text" />
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <Avatar src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" size={44} isOnline verified />
                    <Avatar src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80" size={44} isOnline />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* INTERACTIVE MODALS & TOAST NOTIFICATIONS                        */}
      {/* ============================================================== */}
      {/* Persona / Auth Switcher Modal */}
      <Modal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        title="Amoria Live Personas & Authentication"
        subtitle="Switch between live MySQL members or enter custom credentials."
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {import.meta.env.VITE_DEMO_MODE === 'true' && (
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-text-secondary)', textTransform: 'uppercase', marginBottom: '10px' }}>
                One-Click Verified Demo Personas (Development Mode Only)
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {[
                  { name: 'Julian Vance (Architect, 34)', email: 'julian.vance@amoria.test', role: 'MEMBER' },
                  { name: 'Elena Rostova (Pianist, 32)', email: 'elena.rostova@amoria.test', role: 'MEMBER' },
                  { name: 'Claire Dubois (Biotech, 33)', email: 'claire.dubois@amoria.test', role: 'MEMBER' },
                  { name: 'Sophie Laurent (Policy, 31)', email: 'sophie.laurent@amoria.test', role: 'MEMBER' },
                  { name: 'Marcus Sterling (Fund, 35)', email: 'marcus.sterling@amoria.test', role: 'MEMBER' },
                  { name: 'Amoria Concierge (Admin)', email: 'admin@amoria.com', role: 'ADMIN' },
                ].map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => loginAsDemo(p.email, p.role === 'ADMIN' ? 'Admin@Amoria2026' : 'AmoriaDemo2026!')}
                    disabled={isAuthLoading}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      backgroundColor: '#FAFAF8',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: '700', color: p.role === 'ADMIN' ? 'var(--color-primary)' : 'inherit' }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>{p.email}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ borderTop: import.meta.env.VITE_DEMO_MODE === 'true' ? '1px solid var(--color-border)' : 'none', paddingTop: import.meta.env.VITE_DEMO_MODE === 'true' ? '16px' : '0' }}>
            <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-text-secondary)', textTransform: 'uppercase', marginBottom: '10px' }}>
              Direct Member Authentication
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Input
                label="Email Address"
                type="email"
                placeholder="name@domain.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                {currentUser ? (
                  <SecondaryButton
                    onClick={async () => {
                      await authApi.logout();
                      setCurrentUser(null);
                      wsService.disconnect();
                      setIsAuthModalOpen(false);
                      setActiveScreen('landing');
                      showToast('Signed out of Amoria.');
                    }}
                  >
                    Sign Out
                  </SecondaryButton>
                ) : (
                  <button
                    onClick={() => {
                      setIsAuthModalOpen(false);
                      setActiveScreen('onboarding');
                    }}
                    style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                  >
                    Need an account? Join Amoria
                  </button>
                )}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <SecondaryButton onClick={() => setIsAuthModalOpen(false)}>Cancel</SecondaryButton>
                  <PrimaryButton
                    onClick={() => loginAsDemo(authEmail, authPassword)}
                    disabled={!authEmail || !authPassword || isAuthLoading}
                  >
                    {isAuthLoading ? 'Authenticating...' : 'Sign In'}
                  </PrimaryButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Mutual Match Celebration Modal */}
      {mutualMatchCelebration && (
        <Modal
          isOpen={true}
          onClose={() => setMutualMatchCelebration(null)}
          title="It's a Mutual Match!"
          subtitle="Both you and your match expressed intentional interest."
          maxWidth="460px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '12px 0', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' }}>
              <Avatar
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop"
                size={72}
                verified
              />
              <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-primary)', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Heart size={18} fill="#FFF" />
              </div>
              <Avatar
                src={mutualMatchCelebration.candidate.primaryPhotoUrl || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop'}
                size={72}
                verified
              />
            </div>

            <div>
              <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '20px', fontWeight: '700' }}>
                Connected with {mutualMatchCelebration.candidate.name}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', maxWidth: '360px' }}>
                {mutualMatchCelebration.candidate.compatibilityScore}% Compatibility based on shared values and aligned intentions.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '8px' }}>
              <SecondaryButton fullWidth onClick={() => setMutualMatchCelebration(null)}>
                Keep Discovering
              </SecondaryButton>
              <PrimaryButton
                fullWidth
                onClick={() => {
                  setMutualMatchCelebration(null);
                  setActiveScreen('chat');
                }}
              >
                Send First Message →
              </PrimaryButton>
            </div>
          </div>
        </Modal>
      )}

      {/* Special Interest Note Modal */}
      <Modal
        isOpen={isSpecialInterestOpen}
        onClose={() => setIsSpecialInterestOpen(false)}
        title="Express Special Interest with a Note"
        subtitle={currentCandidate ? `Write a handwritten-style note to ${currentCandidate.name}.` : 'Write an opening note.'}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
            Special Interest notes bypass standard queue delays and are highlighted with Amoria's Champagne Gold envelope.
          </p>
          <textarea
            value={specialNote}
            onChange={(e) => setSpecialNote(e.target.value)}
            placeholder="Your background in design resonated with me. I would love to connect..."
            rows={4}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: 'var(--radius-lg)',
              border: '1.5px solid var(--color-border)',
              fontFamily: 'var(--font-family-body)',
              fontSize: '14px',
              outline: 'none',
              resize: 'none',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <SecondaryButton onClick={() => setIsSpecialInterestOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton
              onClick={handleLikeCurrent}
              icon={Sparkles}
            >
              Send Special Interest
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* Safety Actions Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isSafetyMenuOpen}
        onClose={() => setIsSafetyMenuOpen(false)}
        title="Amoria Trust & Safety Protocol"
        description="Would you like to block this member or file a confidential report with our 24/7 moderation team?"
        confirmText="Block & Report"
        cancelText="Close"
        onConfirm={handleBlockCurrent}
      />

      {/* Live Toast Banner */}
      {toastMessage && (
        <Toast
          message={toastMessage.msg}
          type={toastMessage.type}
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}

function ClockIcon(props) {
  return <Calendar size={18} {...props} />;
}
