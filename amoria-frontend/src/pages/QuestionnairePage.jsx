import React, { useState, useEffect } from 'react';
import { compatibilityApi } from '../api/compatibilityApi';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { PrimaryButton } from '../components/ui/Buttons';
import { SelectableCard } from '../components/ui/Cards';
import { ChipSelector } from '../components/ui/FormControls';
import { Heart, Users, Coffee, Compass, Sparkles, Check, BookmarkCheck } from 'lucide-react';

export const QuestionnairePage = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    // Pillar 1: Relationship Intention (30%)
    relationshipIntention: 'COMMITTED_RELATIONSHIP',
    relationshipTimeline: 'Within 1-2 years',

    // Pillar 2: Family & Future (25%)
    marriageExpectation: 'Marriage is an important goal',
    childrenExpectation: 'Want children someday',
    familyImportance: 'Very important and supportive',
    livingArrangements: 'Own place / independent living',

    // Pillar 3: Lifestyle Rhythms (20%)
    workStyle: 'Balanced 9-5',
    socialLifestyle: 'Mix of quiet nights and intimate dinners',
    sleepSchedule: 'Early bird / morning person',
    fitness: '3-4 times a week',
    smoking: 'Never',
    drinking: 'Socially on weekends',

    // Pillar 4: Values & Principles (15%)
    communicationStyle: 'Direct, gentle, and transparent',
    conflictHandling: 'Calm conversation after cooling off',
    financialResponsibility: 'Proactive saver and mindful spender',
    careerPriorities: 'Important but family comes first',
    loyaltyExpectation: 'Absolute honesty and mutual trust',

    // Pillar 5: Passions & Interests (10%)
    travelStyle: 'Cultural exploration and nature escapes',
    foodPreference: 'Adventurous foodie who loves cooking at home',
    entertainmentPreference: 'Documentaries, indie films, and theatre',
    sportsActivity: 'Hiking, cycling, and yoga',
    musicPreference: 'Jazz, acoustic, and classical',
    primaryHobbies: 'Reading, specialty coffee, and photography',
  });

  useEffect(() => {
    fetchQuestionnaire();
  }, []);

  const fetchQuestionnaire = async () => {
    try {
      setLoading(true);
      const res = await compatibilityApi.getMyQuestionnaire();
      if (res && res.data) {
        setForm((prev) => ({ ...prev, ...res.data }));
      }
    } catch {
      // Default initial states are gracefully used
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    try {
      setSaving(true);
      await compatibilityApi.saveMyQuestionnaire(form);
      toast.success(t('questionnaire.savedSuccess', 'Compatibility Questionnaire saved successfully! Your 5-pillar scores are updated.'));
    } catch (err) {
      toast.error('Failed to save questionnaire: ' + (err.message || 'Server error'));
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { label: t('questionnaire.tabIntention', 'Intentions (30%)'), icon: Heart },
    { label: t('questionnaire.tabFamily', 'Values & Family (25%)'), icon: Users },
    { label: t('questionnaire.tabLifestyle', 'Lifestyle (20%)'), icon: Coffee },
    { label: t('questionnaire.tabValues', 'Principles (15%)'), icon: Compass },
    { label: t('questionnaire.tabInterests', 'Passions (10%)'), icon: Sparkles },
  ];

  if (loading) {
    return (
      <div style={{ maxWidth: '780px', margin: '40px auto', padding: '0 20px', textAlign: 'center' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px' }}>{t('common.loading', 'Loading compatibility questionnaire...')}</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '820px', width: '100%', margin: '0 auto', padding: '24px 20px 48px 20px' }}>
      {/* Title & Introduction */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
            <Sparkles size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
              {t('questionnaire.title', '5-Pillar Compatibility Questionnaire')}
            </h1>
            <p style={{ fontSize: '13.5px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              {t('questionnaire.subtitle', "Your responses guide Let's Meet’s multi-dimensional matchmaking engine across each relationship pillar.")}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid var(--color-border)',
          marginBottom: '24px',
          overflowX: 'auto',
          paddingBottom: '4px',
        }}
      >
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          const active = activeTab === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveTab(idx)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontSize: '13.5px',
                fontFamily: 'var(--font-family-brand)',
                fontWeight: active ? '700' : '500',
                color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                borderBottom: active ? '2.5px solid var(--color-primary)' : '2.5px solid transparent',
                marginBottom: '-1px',
                whiteSpace: 'nowrap',
                transition: 'all var(--transition-fast)',
              }}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form Container */}
      <form onSubmit={handleSave}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            padding: '28px',
            boxShadow: 'var(--shadow-card)',
            display: 'flex',
            flexDirection: 'column',
            gap: '28px',
          }}
        >
          {/* TAB 0: RELATIONSHIP INTENTION */}
          {activeTab === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                  Pillar 1: Relationship Intention (30% Compatibility Weight)
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  Alignment on marriage, partnership, and timeline is the foundation of enduring compatibility.
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '10px', color: 'var(--color-text-primary)' }}>
                  Primary Relationship Goal:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                  {[
                    { value: 'MARRIAGE', title: 'Marriage Minded', desc: 'Looking for a committed life partner to marry.' },
                    { value: 'COMMITTED_RELATIONSHIP', title: 'Serious / Committed Relationship', desc: 'Seeking long-term love leading toward a future together.' },
                    { value: 'LIFE_PARTNER', title: 'Life Partnership', desc: 'Devoted, lifelong companionship and emotional union.' },
                    { value: 'OPEN_TO_RELATIONSHIP', title: 'Open to Relationship', desc: 'Focused on deep connection, naturally building toward commitment.' },
                  ].map((opt) => (
                    <SelectableCard
                      key={opt.value}
                      title={opt.title}
                      description={opt.desc}
                      selected={form.relationshipIntention === opt.value}
                      onClick={() => handleChange('relationshipIntention', opt.value)}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Target Relationship Timeline:
                </label>
                <ChipSelector
                  options={[
                    'Ready now for the right person',
                    'Within 6 months to 1 year',
                    'Within 1-2 years',
                    'Taking time to know someone deeply first',
                  ]}
                  value={form.relationshipTimeline}
                  onChange={(val) => handleChange('relationshipTimeline', val)}
                />
              </div>
            </div>
          )}

          {/* TAB 1: VALUES & FAMILY */}
          {activeTab === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                  Pillar 2: Core Values & Family (25% Compatibility Weight)
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  Shared perspective on family closeness, children, and long-term home life.
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Children & Family Planning:
                </label>
                <ChipSelector
                  options={[
                    'Want children someday',
                    'Have children and want more',
                    'Have children and fulfilled',
                    'Do not want children',
                    'Open to partner having children',
                  ]}
                  value={form.childrenExpectation}
                  onChange={(val) => handleChange('childrenExpectation', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Perspective on Marriage:
                </label>
                <ChipSelector
                  options={[
                    'Marriage is an essential goal',
                    'Committed partnership with or without legal marriage',
                    'Open to marriage for the right partner',
                    'Taking things step by step',
                  ]}
                  value={form.marriageExpectation}
                  onChange={(val) => handleChange('marriageExpectation', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Family Closeness:
                </label>
                <ChipSelector
                  options={[
                    'Extremely close & daily contact',
                    'Very important & supportive',
                    'Independent but loving connection',
                    'Prioritizing creating our own family unit',
                  ]}
                  value={form.familyImportance}
                  onChange={(val) => handleChange('familyImportance', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Current Living Arrangements:
                </label>
                <ChipSelector
                  options={[
                    'Own place / independent living',
                    'Live with family / parents',
                    'Open to relocating for the right partner',
                    'Prefer metropolitan city center',
                  ]}
                  value={form.livingArrangements}
                  onChange={(val) => handleChange('livingArrangements', val)}
                />
              </div>
            </div>
          )}

          {/* TAB 2: LIFESTYLE RHYTHMS */}
          {activeTab === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                  Pillar 3: Lifestyle Rhythms (20% Compatibility Weight)
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  Harmonious daily habits, wellness, and social calendars reduce friction in co-living.
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Social Calendar & Weekend Style:
                </label>
                <ChipSelector
                  options={[
                    'Homebody who loves quiet cozy nights',
                    'Mix of quiet nights and intimate dinners',
                    'Social butterfly with active circle',
                    'Outdoor & weekend escape seeker',
                  ]}
                  value={form.socialLifestyle}
                  onChange={(val) => handleChange('socialLifestyle', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Work Schedule & Career Rhythm:
                </label>
                <ChipSelector
                  options={[
                    'Balanced 9-5',
                    'Ambitious entrepreneur / startup pace',
                    'Flexible remote / work from anywhere',
                    'Creative / artistic freelance hours',
                  ]}
                  value={form.workStyle}
                  onChange={(val) => handleChange('workStyle', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Sleep Schedule:
                </label>
                <ChipSelector
                  options={[
                    'Early bird / morning person',
                    'Night owl',
                    'Flexible rhythm',
                  ]}
                  value={form.sleepSchedule}
                  onChange={(val) => handleChange('sleepSchedule', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Fitness & Physical Activity:
                </label>
                <ChipSelector
                  options={[
                    'Daily dedicated athlete',
                    '3-4 times a week',
                    'Casual walks & weekend yoga',
                    'Relaxed / occasional activity',
                  ]}
                  value={form.fitness}
                  onChange={(val) => handleChange('fitness', val)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                    Smoking:
                  </label>
                  <ChipSelector
                    options={['Never', 'Socially', 'Regularly']}
                    value={form.smoking}
                    onChange={(val) => handleChange('smoking', val)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                    Drinking:
                  </label>
                  <ChipSelector
                    options={['Never / Non-drinker', 'Socially on weekends', 'Fine wine / cocktail enthusiast']}
                    value={form.drinking}
                    onChange={(val) => handleChange('drinking', val)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: VALUES & PRINCIPLES */}
          {activeTab === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                  Pillar 4: Principles & Communication (15% Compatibility Weight)
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  Emotional maturity, transparency, and collaborative problem-solving style.
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Communication Style:
                </label>
                <ChipSelector
                  options={[
                    'Direct, gentle, and transparent',
                    'Thoughtful and reflective listener',
                    'Expressive, emotionally open',
                    'Calm and solution-oriented',
                  ]}
                  value={form.communicationStyle}
                  onChange={(val) => handleChange('communicationStyle', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Handling Disagreements:
                </label>
                <ChipSelector
                  options={[
                    'Calm conversation after cooling off',
                    'Immediate open dialogue',
                    'Thoughtful written reflection',
                    'Seeking mutual compromise gently',
                  ]}
                  value={form.conflictHandling}
                  onChange={(val) => handleChange('conflictHandling', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Financial Philosophy:
                </label>
                <ChipSelector
                  options={[
                    'Proactive saver and mindful spender',
                    'Balanced: Enjoy now and save for future',
                    'Growth and investment oriented',
                    'Entrepreneurial risk taker',
                  ]}
                  value={form.financialResponsibility}
                  onChange={(val) => handleChange('financialResponsibility', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Career & Personal Priorities:
                </label>
                <ChipSelector
                  options={[
                    'Family and personal life always come first',
                    'Balanced integration of ambition and love',
                    'Career building phase with loving support',
                    'Purpose & passion driven impact',
                  ]}
                  value={form.careerPriorities}
                  onChange={(val) => handleChange('careerPriorities', val)}
                />
              </div>
            </div>
          )}

          {/* TAB 4: PASSIONS & INTERESTS */}
          {activeTab === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                  Pillar 5: Shared Passions & Leisure (10% Compatibility Weight)
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  The joyful experiences, culture, and interests you look forward to sharing together.
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Travel Style:
                </label>
                <ChipSelector
                  options={[
                    'Cultural exploration & historic architecture',
                    'Nature retreats, mountains & hiking',
                    'Relaxing beach resorts & coastal escapes',
                    'Spontaneous road trips & local discoveries',
                  ]}
                  value={form.travelStyle}
                  onChange={(val) => handleChange('travelStyle', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Food & Dining Philosophy:
                </label>
                <ChipSelector
                  options={[
                    'Adventurous foodie who loves cooking at home',
                    'Specialty café culture & street food exploration',
                    'Plant-based / wholesome conscious dining',
                    'Fine dining & wine tasting experiences',
                  ]}
                  value={form.foodPreference}
                  onChange={(val) => handleChange('foodPreference', val)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                  Arts, Entertainment & Music:
                </label>
                <ChipSelector
                  options={[
                    'Documentaries, indie cinema & literature',
                    'Live acoustic, jazz & classical concerts',
                    'Museums, design exhibits & theatre',
                    'Outdoor comedy, picnics & board games',
                  ]}
                  value={form.entertainmentPreference}
                  onChange={(val) => handleChange('entertainmentPreference', val)}
                />
              </div>
            </div>
          )}

          {/* Bottom Save & Tab Navigation Suite */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '20px',
              borderTop: '1px solid var(--color-border)',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', gap: '8px' }}>
              {activeTab > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab((prev) => prev - 1)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1.5px solid var(--color-border)',
                    backgroundColor: 'transparent',
                    fontSize: '13.5px',
                    fontFamily: 'var(--font-family-brand)',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Previous Pillar
                </button>
              )}
              {activeTab < tabs.length - 1 && (
                <button
                  type="button"
                  onClick={() => setActiveTab((prev) => prev + 1)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1.5px solid var(--color-border)',
                    backgroundColor: 'var(--color-surface-subtle)',
                    fontSize: '13.5px',
                    fontFamily: 'var(--font-family-brand)',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Next Pillar
                </button>
              )}
            </div>

            <PrimaryButton
              type="submit"
              loading={saving}
              disabled={saving}
              icon={BookmarkCheck}
              size="md"
            >
              {t('questionnaire.saveBtn', 'Save Questionnaire & Update Profile')}
            </PrimaryButton>
          </div>
        </div>
      </form>
    </div>
  );
};

export default QuestionnairePage;
