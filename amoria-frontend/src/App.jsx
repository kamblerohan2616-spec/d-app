import React, { useState } from 'react';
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
} from 'lucide-react';

// Core UI Components
import { PrimaryButton, SecondaryButton, GhostButton, IconButton } from './components/ui/Buttons';
import { Input, SearchInput, Select, Checkbox, Radio, Toggle } from './components/ui/FormControls';
import { Badge, VerificationBadge, CompatibilityBadge } from './components/ui/Badges';
import { ProfileCard, MatchCard, PhotoGallery } from './components/ui/Cards';
import { Modal, BottomSheet, Toast, Tooltip, Dropdown, ConfirmationDialog } from './components/ui/Overlays';
import { DesktopNav, MobileBottomNav, Tabs, Sidebar, Pagination } from './components/ui/Navigation';
import { SkeletonLoader, EmptyState, ErrorState, Avatar } from './components/ui/Feedback';

export default function App() {
  // Navigation & View State
  const [activeScreen, setActiveScreen] = useState('discover'); // 'landing', 'discover', 'chat', 'onboarding', 'admin', 'design-system'
  const [deviceViewport, setDeviceViewport] = useState('responsive'); // 'responsive', 'mobile', 'tablet', 'desktop'
  
  // Interactive UI State
  const [toastMessage, setToastMessage] = useState(null);
  const [isSpecialInterestOpen, setIsSpecialInterestOpen] = useState(false);
  const [specialNote, setSpecialNote] = useState('');
  const [isSafetyMenuOpen, setIsSafetyMenuOpen] = useState(false);
  const [activeChatTab, setActiveChatTab] = useState('elena');
  const [messageInput, setMessageInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'Elena Rostova',
      isMe: false,
      text: 'Hello Julian! Your perspective on architectural harmony in urban living really resonated with me.',
      time: '2:18 PM',
    },
    {
      id: 2,
      sender: 'Julian M.',
      isMe: true,
      text: 'Thank you Elena! I’ve always believed the spaces we build shape the way we connect with people. Are you working on any local restoration projects right now?',
      time: '2:22 PM',
      read: true,
    },
    {
      id: 3,
      sender: 'Elena Rostova',
      isMe: false,
      text: 'Yes! We just began restoring a historic timber pavilion near the Presidio. Here is a rough sketch from this morning.',
      time: '2:25 PM',
      attachment: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80',
      caption: 'The Glen Pavilion — Historic timber restoration.dwg',
      reactions: ['❤️ 1'],
    },
  ]);

  // Onboarding Wizard Step
  const [onboardingStep, setOnboardingStep] = useState(1);

  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 3800);
  };

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    const newMsg = {
      id: Date.now(),
      sender: 'Julian M.',
      isMe: true,
      text: messageInput,
      time: 'Just now',
      read: false,
    };
    setMessages((prev) => [...prev, newMsg]);
    setMessageInput('');
    showToast('Message sent with intentional delivery');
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

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-canvas)', display: 'flex', flexDirection: 'column' }}>
      {/* ============================================================== */}
      {/* TOP STUDIO TOOLBAR (Switch between Stitch screens & viewports) */}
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
            Stitch High-Fidelity Foundation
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
                <p style={{ fontSize: '17px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '32px', maxWidth: '520px' }}>
                  Meaningful connections start with understanding. Amoria combines verified identity, 5-pillar psychological compatibility, and an editorial discovery experience designed for committed relationships.
                </p>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <PrimaryButton size="lg" onClick={() => setActiveScreen('onboarding')} icon={Heart}>
                    Find Your Match
                  </PrimaryButton>
                  <SecondaryButton size="lg" onClick={() => setActiveScreen('discover')}>
                    See How It Works
                  </SecondaryButton>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '36px', paddingTop: '24px', borderTop: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex' }}>
                    {['https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=80&q=80'].map((src, i) => (
                      <img key={i} src={src} alt="member" style={{ width: '36px', height: '36px', borderRadius: '50%', border: '2px solid #FFF', marginLeft: i > 0 ? '-10px' : '0', objectFit: 'cover' }} />
                    ))}
                  </div>
                  <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: '500' }}>
                    <strong>180,000+</strong> intentional daters • 84% achieve committed partnership within 12 months
                  </span>
                </div>
              </div>

              {/* Hero Dossier Card Preview */}
              <div>
                <ProfileCard compact onLike={() => showToast('Connected with Elena!')} onPass={() => showToast('Passed with respect')} onSpecialInterest={() => setIsSpecialInterestOpen(true)} />
              </div>
            </section>

            {/* The 5 Compatibility Pillars Showcase */}
            <section style={{ backgroundColor: '#FFFFFF', padding: '64px 24px', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
              <div style={{ maxWidth: '1240px', margin: '0 auto', textAlign: 'center' }}>
                <span style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-family-brand)', fontWeight: '700', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  The Science of Lasting Chemistry
                </span>
                <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '32px', fontWeight: '700', margin: '10px 0 16px 0' }}>
                  Multi-Dimensional Compatibility
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '0 auto 48px auto', fontSize: '15px' }}>
                  Unlike superficial swipe apps, Amoria measures true alignment across 5 proven pillars of long-term relationship happiness.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '20px' }}>
                  {[
                    { title: 'Relationship Intentions', weight: '30%', desc: 'Marriage timeline, commitment readiness, family vision', icon: Heart, score: '98%' },
                    { title: 'Core Values & Ethics', weight: '25%', desc: 'Financial philosophies, integrity, spiritual grounding', icon: Sparkles, score: '95%' },
                    { title: 'Lifestyle & Habits', weight: '20%', desc: 'Health rhythm, social battery, work-life balance', icon: TrendingUp, score: '91%' },
                    { title: 'Shared Passions', weight: '15%', desc: 'Intellectual pursuits, creative joys, travel desires', icon: Star, score: '88%' },
                    { title: 'Proximity & Roots', weight: '10%', desc: 'Geographic foundation and relocation flexibility', icon: Compass, score: '94%' },
                  ].map((p, idx) => {
                    const Icon = p.icon;
                    return (
                      <div key={idx} style={{ backgroundColor: 'var(--color-surface-subtle)', borderRadius: 'var(--radius-lg)', padding: '24px 20px', border: '1px solid var(--color-border)', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
                            <Icon size={20} />
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-success)', backgroundColor: 'var(--color-success-soft)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                            {p.score} Match
                          </span>
                        </div>
                        <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '16px', fontWeight: '700' }}>{p.title}</h4>
                        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.45' }}>{p.desc}</p>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', fontWeight: '600', marginTop: 'auto' }}>Algorithmic Weight: {p.weight}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Safety & Trust Manifesto */}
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
                    Every Amoria member undergoes mandatory government identity and biometric liveness verification. No bots, no scammers, and zero tolerance for harassment.
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {['100% Government ID & Biometric Verification', 'Photo Shield: Keep photos blurred until mutual match consent', 'Dedicated 24/7 Member Safety Concierge', 'Zero Third-Party Ad Tracking or Data Selling'].map((item, idx) => (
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
        {/* SCREEN 2: DISCOVER DASHBOARD (Primary Experience)              */}
        {/* ============================================================== */}
        {activeScreen === 'discover' && (
          <div>
            <DesktopNav activeTab="discover" onTabChange={(tab) => tab === 'messages' && setActiveScreen('chat')} onOpenFilters={() => showToast('Filter drawer opened')} />

            <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
              {/* Header Greeting */}
              <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h1 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '28px', fontWeight: '700' }}>
                    Good evening, Julian.
                  </h1>
                  <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                    Here is your handpicked introduction based on your 94% alignment in intentions, lifestyle, and values.
                  </p>
                </div>

                {/* Filter Quick Pills */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {['All Recommendations', 'Marriage Intent (High)', 'Values Aligned', 'SF Bay (Within 25km)'].map((chip, idx) => (
                    <button
                      key={idx}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-full)',
                        border: idx === 0 ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                        backgroundColor: idx === 0 ? 'var(--color-primary-soft)' : '#FFFFFF',
                        color: idx === 0 ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                        fontFamily: 'var(--font-family-brand)',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2-Column Desktop Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '32px', alignItems: 'start' }}>
                {/* Left/Center Dossier Card */}
                <div style={{ gridColumn: 'span 2' }}>
                  <ProfileCard
                    onLike={() => {
                      showToast('Connected with Elena! Mutual match established.');
                      setActiveScreen('chat');
                    }}
                    onPass={() => showToast('Passed with respect. Next recommendation queued.')}
                    onSpecialInterest={() => setIsSpecialInterestOpen(true)}
                  />
                </div>

                {/* Right Side Column Widgets */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Today's Queue Widget */}
                  <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', padding: '20px', boxShadow: 'var(--shadow-card)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '15px', fontWeight: '700' }}>
                        Upcoming in Queue
                      </h3>
                      <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', fontWeight: '600' }}>Next in 14h</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <MatchCard
                        match={{
                          name: 'Claire Vance',
                          age: 30,
                          profession: 'Biotechnology Director',
                          photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
                          compatibilityScore: 91,
                          matchedAt: 'Tomorrow',
                        }}
                        onMessage={() => showToast('Queue locked until daily refresh')}
                      />
                      <MatchCard
                        match={{
                          name: 'Sophie Lin',
                          age: 28,
                          profession: 'Ceramic Artist & Curator',
                          photoUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
                          compatibilityScore: 89,
                          matchedAt: 'Thursday',
                        }}
                        onMessage={() => showToast('Queue locked until daily refresh')}
                      />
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
                      Add 1 more lifestyle prompt to achieve 100% calibration and unlock direct concierge matchmaking.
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
        {/* SCREEN 3: CONVERSATIONAL CHAT & MESSAGING                     */}
        {/* ============================================================== */}
        {activeScreen === 'chat' && (
          <div>
            <DesktopNav activeTab="messages" onTabChange={(tab) => tab === 'discover' && setActiveScreen('discover')} />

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

                  {/* Mutual Match Avatars */}
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', backgroundColor: '#FCFBF9' }}>
                    <span style={{ fontSize: '11px', fontFamily: 'var(--font-family-brand)', fontWeight: '600', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
                      Active Matches (3)
                    </span>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                      {[
                        { name: 'Elena', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80', online: true },
                        { name: 'Claire', img: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80', online: false },
                        { name: 'Sophie', img: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=100&q=80', online: false },
                      ].map((m, idx) => (
                        <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                          <Avatar src={m.img} size={44} isOnline={m.online} verified />
                          <span style={{ fontSize: '11px', fontWeight: '600' }}>{m.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Thread List */}
                  <div style={{ flex: 1, overflowY: 'auto' }}>
                    <div
                      style={{
                        padding: '14px 16px',
                        borderLeft: '4px solid var(--color-primary)',
                        backgroundColor: 'var(--color-primary-soft)',
                        display: 'flex',
                        gap: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      <Avatar src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" size={44} isOnline verified />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontFamily: 'var(--font-family-brand)', fontSize: '14px', fontWeight: '700' }}>Elena Rostova</span>
                          <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>2m ago</span>
                        </div>
                        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          Yes! We just began restoring a historic timber...
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Chat Pane */}
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  {/* Chat Header */}
                  <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Avatar src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" size={42} isOnline verified />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '15px', fontWeight: '700' }}>Elena Rostova</h4>
                          <VerificationBadge size="sm" showText={false} />
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Architectural Designer • 94% Compatibility</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <GhostButton icon={Calendar} onClick={() => showToast('Date Concierge reservation tool opened')}>Plan Date</GhostButton>
                      <IconButton icon={ShieldCheck} variant="secondary" size={38} label="Safety Menu" onClick={() => setIsSafetyMenuOpen(true)} />
                    </div>
                  </div>

                  {/* Compatibility Reminder Banner */}
                  <div style={{ padding: '8px 24px', backgroundColor: 'var(--color-accent-gold-soft)', borderBottom: '1px solid var(--color-accent-gold-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: '#8F7118' }}>
                    <span>✨ Matched 2 hours ago • Both seeking: Committed Partnership leading to Marriage</span>
                    <span style={{ fontWeight: '600', cursor: 'pointer' }}>View Shared Values →</span>
                  </div>

                  {/* Icebreaker Suggestions */}
                  <div style={{ padding: '10px 24px', backgroundColor: '#FCFBF9', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '10px', overflowX: 'auto' }}>
                    <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', flexShrink: 0 }}>
                      Icebreakers:
                    </span>
                    {['“What is your ideal Sunday morning?”', '“What architecture project are you most proud of?”', '“Coffee or chai, and what’s your roast?”'].map((starter, idx) => (
                      <button
                        key={idx}
                        onClick={() => setMessageInput(starter.replace(/[“”]/g, ''))}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid var(--color-border)',
                          fontSize: '12px',
                          color: 'var(--color-text-secondary)',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          transition: 'all var(--transition-fast)',
                        }}
                      >
                        {starter}
                      </button>
                    ))}
                  </div>

                  {/* Message Stream */}
                  <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '18px', backgroundColor: 'rgba(250, 250, 248, 0.4)' }}>
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        style={{
                          alignSelf: m.isMe ? 'flex-end' : 'flex-start',
                          maxWidth: '75%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: m.isMe ? 'flex-end' : 'flex-start',
                        }}
                      >
                        <div
                          style={{
                            padding: '12px 18px',
                            borderRadius: m.isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                            backgroundColor: m.isMe ? 'var(--color-primary)' : '#FFFFFF',
                            color: m.isMe ? '#FFFFFF' : 'var(--color-text-primary)',
                            boxShadow: 'var(--shadow-card)',
                            border: m.isMe ? 'none' : '1px solid var(--color-border)',
                            fontSize: '14px',
                            lineHeight: '1.5',
                          }}
                        >
                          <p>{m.text}</p>
                          {m.attachment && (
                            <div style={{ marginTop: '10px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
                              <img src={m.attachment} alt="attachment" style={{ width: '100%', maxHeight: '200px', objectFit: 'cover' }} />
                              {m.caption && <div style={{ padding: '6px 10px', fontSize: '11px', color: 'var(--color-text-secondary)', backgroundColor: '#FFF' }}>{m.caption}</div>}
                            </div>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                          <span>{m.time}</span>
                          {m.isMe && m.read && <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>✓✓ Read</span>}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Rich Message Input Bar */}
                  <div style={{ padding: '16px 24px', borderTop: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#FFFFFF' }}>
                    <IconButton icon={Paperclip} variant="ghost" size={38} label="Attach file" />
                    <IconButton icon={Smile} variant="ghost" size={38} label="Insert emoji" />
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Write an intentional message to Elena..."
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
                    <Input label="First Name" placeholder="e.g. Julian" defaultValue="Julian" />
                    <Input label="Last Name" placeholder="e.g. Miller" defaultValue="Miller" />
                  </div>
                  <Input label="Date of Birth" type="date" defaultValue="1996-04-12" helperText="You must be at least 21 years old." />
                  <Input label="Location (City, State)" placeholder="e.g. San Francisco, CA" defaultValue="San Francisco, CA" />
                  <Input label="Profession / Calling" placeholder="e.g. Architectural Designer" defaultValue="Product Architect" />
                </div>
              )}

              {/* Step 2: Intentions */}
              {onboardingStep === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700' }}>What is your relationship intention?</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Amoria connects daters whose life timelines and commitment horizons are genuinely aligned.</p>
                  {[
                    { title: 'Marriage within 1–2 Years', desc: 'Ready for lifelong commitment, active partner search' },
                    { title: 'Committed Long-Term Partnership', desc: 'Seeking life partner, open to marriage in future' },
                    { title: 'Intentional Dating with Clear Horizon', desc: 'Focusing on deep mutual compatibility first' },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => showToast(`Selected: ${item.title}`)}
                      style={{
                        padding: '16px 20px',
                        borderRadius: 'var(--radius-lg)',
                        border: idx === 0 ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                        backgroundColor: idx === 0 ? 'var(--color-primary-soft)' : '#FFFFFF',
                        cursor: 'pointer',
                      }}
                    >
                      <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '15px', fontWeight: '700', color: idx === 0 ? 'var(--color-primary)' : 'inherit' }}>{item.title}</h4>
                      <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Step 3: Lifestyle & Passions */}
              {onboardingStep === 3 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700' }}>Lifestyle Rhythms & Passions</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Select 5 or more interests that reflect your everyday life.</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {['Modern Architecture', 'Trail Running', 'Specialty Coffee', 'Contemporary Art', 'Mindfulness', 'Acoustic Folk', 'Indie Cinema', 'Weekend Cooking', 'Slow Travel', 'Philosophy'].map((interest, idx) => (
                      <button
                        key={idx}
                        style={{
                          padding: '8px 16px',
                          borderRadius: 'var(--radius-full)',
                          border: idx < 4 ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                          backgroundColor: idx < 4 ? 'var(--color-primary-soft)' : '#FFFFFF',
                          color: idx < 4 ? 'var(--color-primary)' : 'var(--color-text-primary)',
                          fontFamily: 'var(--font-family-brand)',
                          fontSize: '13px',
                          fontWeight: '600',
                          cursor: 'pointer',
                        }}
                      >
                        {interest} {idx < 4 && '✓'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Preferences */}
              {onboardingStep === 4 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h2 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '24px', fontWeight: '700' }}>Your Partner Preferences</h2>
                  <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>We honor non-negotiables strictly to eliminate mismatch frustrations.</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <Input label="Target Age Range (Min)" defaultValue="25" type="number" />
                    <Input label="Target Age Range (Max)" defaultValue="34" type="number" />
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
                    To uphold Amoria’s high-trust standard, your passport/ID and live selfie will be matched cryptographically. Your ID is never visible to members.
                  </p>
                  <div style={{ padding: '24px', border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-xl)', backgroundColor: '#FCFBF9' }}>
                    <Sparkles size={24} color="var(--color-primary)" style={{ margin: '0 auto 8px auto' }} />
                    <span style={{ fontSize: '14px', fontWeight: '600' }}>Take Quick 3D Liveness Selfie</span>
                    <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>Takes 15 seconds using your webcam or phone camera</p>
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
                  <PrimaryButton onClick={() => {
                    showToast('Dossier successfully curated and verified!');
                    setActiveScreen('discover');
                  }}>
                    Submit Dossier & Enter Discovery
                  </PrimaryButton>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SCREEN 5: ADMIN OPERATIONS CONSOLE                             */}
        {/* ============================================================== */}
        {activeScreen === 'admin' && (
          <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#FAFAF8' }}>
            <Sidebar
              activeId="overview"
              onSelect={(id) => showToast(`Selected Admin Section: ${id}`)}
              items={[
                { id: 'overview', label: 'Overview', icon: Layout },
                { id: 'directory', label: 'Member Directory', icon: Users, badge: '12.4k' },
                { id: 'verifications', label: 'Identity Verification Queue', icon: ShieldCheck, badge: '18' },
                { id: 'reports', label: 'Abuse & Safety Reports', icon: AlertTriangle, badge: '5' },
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
                    System Status: <strong>Optimal (99.98% Uptime)</strong> • 14,290 Verified Members
                  </span>
                </div>
                <PrimaryButton size="sm" onClick={() => showToast('Batch verification job executed')}>
                  + Batch Approve (98%+ Confidence)
                </PrimaryButton>
              </div>

              {/* KPI Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                {[
                  { label: 'Total Verified Members', value: '14,290', delta: '+12.4% MoM', icon: ShieldCheck, color: 'var(--color-accent-gold)' },
                  { label: 'Active Matches Formed', value: '3,842', delta: '+18.1% WoW', icon: Heart, color: 'var(--color-primary)' },
                  { label: 'Monthly Recurring Rev', value: '$198,450', delta: '+14.8% Growth', icon: TrendingUp, color: 'var(--color-success)' },
                  { label: 'Pending Verifications', value: '18 Queue', delta: 'Avg SLA 18m', icon: ClockIcon, color: 'var(--color-warning)' },
                  { label: 'Open Safety Reports', value: '5 Unresolved', delta: '98.8% Resolved', icon: AlertTriangle, color: 'var(--color-danger)' },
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
                  Priority Identity Verification Queue (18 Pending)
                </h3>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-tertiary)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        <th style={{ padding: '12px 16px' }}>Member</th>
                        <th style={{ padding: '12px 16px' }}>Submitted</th>
                        <th style={{ padding: '12px 16px' }}>Biometric Match</th>
                        <th style={{ padding: '12px 16px' }}>ID Document</th>
                        <th style={{ padding: '12px 16px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'Elena Rostova', email: 'elena.arch@studio.com', time: '12m ago', score: '99.4% Match', idDoc: 'US Passport #***4812' },
                        { name: 'Arthur Kingsley', email: 'arthur.k@outlook.com', time: '34m ago', score: '89.2% Angle Ambiguity', idDoc: 'California DL #***9021', alert: true },
                        { name: 'David Tanaka', email: 'dtanaka@bay.io', time: '48m ago', score: '98.1% Match', idDoc: 'Japan Passport #***3184' },
                      ].map((row, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                          <td style={{ padding: '14px 16px' }}>
                            <strong>{row.name}</strong>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>{row.email}</div>
                          </td>
                          <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)' }}>{row.time}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <Badge variant={row.alert ? 'warning' : 'success'}>{row.score}</Badge>
                          </td>
                          <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)' }}>{row.idDoc}</td>
                          <td style={{ padding: '14px 16px', display: 'flex', gap: '8px' }}>
                            <PrimaryButton size="sm" onClick={() => showToast(`Approved verification for ${row.name}`)}>
                              Approve
                            </PrimaryButton>
                            <SecondaryButton size="sm" onClick={() => showToast(`Requested reselfie for ${row.name}`)}>
                              Review
                            </SecondaryButton>
                          </td>
                        </tr>
                      ))}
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
      {/* Special Interest Note Modal */}
      <Modal
        isOpen={isSpecialInterestOpen}
        onClose={() => setIsSpecialInterestOpen(false)}
        title="Express Special Interest with a Note"
        subtitle="Write a handwritten-style opening note to Elena Rostova."
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
            Special Interest notes bypass standard queue delays and are highlighted with Amoria's Champagne Gold envelope.
          </p>
          <textarea
            value={specialNote}
            onChange={(e) => setSpecialNote(e.target.value)}
            placeholder="Elena, your architectural work on urban serenity caught my eye. I would love to connect..."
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
              onClick={() => {
                setIsSpecialInterestOpen(false);
                setSpecialNote('');
                showToast('Special Interest note delivered to Elena!');
              }}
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
        description="Would you like to review Elena's verified dossier credentials or report any community standard concern to our 24/7 concierge?"
        confirmText="Contact Safety Concierge"
        cancelText="Close"
        onConfirm={() => showToast('Safety concierge notified')}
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
