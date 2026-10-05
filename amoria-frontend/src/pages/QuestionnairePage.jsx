import React, { useState, useEffect } from 'react';
import { compatibilityApi } from '../api/compatibilityApi';
import { useToast } from '../context/ToastContext';
import { PrimaryButton } from '../components/ui/Buttons';
import { Heart, Users, Coffee, Compass, Sparkles } from 'lucide-react';

export const QuestionnairePage = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    // Pillar 1: Relationship Intention
    relationshipIntention: 'COMMITTED_RELATIONSHIP',
    relationshipTimeline: 'Within 1-2 years',

    // Pillar 2: Family & Future
    childrenExpectation: 'Want children someday',
    marriageExpectation: 'Marriage is an important goal',
    familyImportance: 'Very important',
    livingArrangements: 'Own place / independent',

    // Pillar 3: Lifestyle Rhythms
    smoking: 'Never',
    drinking: 'Socially on weekends',
    fitness: '3-4 times a week',
    sleepSchedule: 'Early bird',
    workStyle: 'Balanced 9-5',
    socialLifestyle: 'Mix of quiet nights and intimate dinners',

    // Pillar 4: Values & Principles
    financialResponsibility: 'Proactive saver and mindful spender',
    careerPriorities: 'Important but family comes first',
    communicationStyle: 'Direct, gentle, and transparent',
    loyaltyExpectation: 'Absolute honesty and mutual trust',
    conflictHandling: 'Calm conversation after cooling off',

    // Pillar 5: Passions & Interests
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
    } catch (err) {
      // If none exists yet, defaults are used
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await compatibilityApi.saveMyQuestionnaire(form);
      toast.success('Compatibility Questionnaire saved. Your 5-pillar matching profile has been updated!');
    } catch (err) {
      toast.error('Failed to save questionnaire: ' + (err.message || 'Server error'));
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { label: 'Intention', icon: Heart },
    { label: 'Family', icon: Users },
    { label: 'Lifestyle', icon: Coffee },
    { label: 'Values', icon: Compass },
    { label: 'Interests', icon: Sparkles },
  ];

  if (loading) {
    return (
      <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
        Loading compatibility questionnaire...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Sparkles size={26} color="var(--color-primary)" />
          5-Pillar Compatibility Questionnaire
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Your answers power Amoria's intentional compatibility algorithm: Intention (30%), Family & Values (25%), Lifestyle (20%), Interests (15%), and Proximity (10%).
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--color-border)', marginBottom: '24px', overflowX: 'auto', paddingBottom: '4px' }}>
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          const active = activeTab === idx;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActiveTab(idx)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: active ? '600' : '500',
                color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                borderBottom: active ? '2px solid var(--color-primary)' : '2px solid transparent',
                marginBottom: '-1px',
                whiteSpace: 'nowrap'
              }}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave}>
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          padding: '24px',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          {/* Tab 0: Relationship Intention */}
          {activeTab === 0 && (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Pillar 1: Relationship Intention (30%)</h2>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Primary Intention</label>
                <select
                  value={form.relationshipIntention}
                  onChange={(e) => handleChange('relationshipIntention', e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                >
                  <option value="COMMITTED_RELATIONSHIP">Serious / Committed Relationship</option>
                  <option value="MARRIAGE">Marriage Minded</option>
                  <option value="LIFE_PARTNER">Long-Term Partnership</option>
                  <option value="OPEN_TO_RELATIONSHIP">Open to Relationship</option>
                  <option value="EXPLORING_INTENTIONALLY">Exploring Intentionally</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Target Relationship Timeline</label>
                <input
                  type="text"
                  value={form.relationshipTimeline || ''}
                  onChange={(e) => handleChange('relationshipTimeline', e.target.value)}
                  placeholder="e.g. Within 1-2 years, Ready now, Taking time to know someone deeply"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>
            </>
          )}

          {/* Tab 1: Family & Future */}
          {activeTab === 1 && (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Pillar 2: Family & Future Plans (25%)</h2>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Children Expectations</label>
                <select
                  value={form.childrenExpectation}
                  onChange={(e) => handleChange('childrenExpectation', e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                >
                  <option value="Want children someday">Want children someday</option>
                  <option value="Already have children and want more">Already have children and want more</option>
                  <option value="Already have children and happy as is">Already have children and happy as is</option>
                  <option value="Do not want children">Do not want children</option>
                  <option value="Open to partner's preference">Open to partner's preference</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Marriage Expectations</label>
                <input
                  type="text"
                  value={form.marriageExpectation || ''}
                  onChange={(e) => handleChange('marriageExpectation', e.target.value)}
                  placeholder="e.g. Important milestone, Open to discussion, Traditional ceremony"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Family Importance</label>
                <input
                  type="text"
                  value={form.familyImportance || ''}
                  onChange={(e) => handleChange('familyImportance', e.target.value)}
                  placeholder="e.g. Central to my life, Very close to parents/siblings, Independent"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Living Arrangements & Relocation</label>
                <input
                  type="text"
                  value={form.livingArrangements || ''}
                  onChange={(e) => handleChange('livingArrangements', e.target.value)}
                  placeholder="e.g. Own apartment, Open to relocating for the right partner"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>
            </>
          )}

          {/* Tab 2: Lifestyle Rhythms */}
          {activeTab === 2 && (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Pillar 3: Lifestyle Rhythms (20%)</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Smoking Habit</label>
                  <select
                    value={form.smoking}
                    onChange={(e) => handleChange('smoking', e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                  >
                    <option value="Never">Never</option>
                    <option value="Socially">Socially</option>
                    <option value="Regularly">Regularly</option>
                    <option value="Trying to quit">Trying to quit</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Drinking Habit</label>
                  <select
                    value={form.drinking}
                    onChange={(e) => handleChange('drinking', e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                  >
                    <option value="Never">Never</option>
                    <option value="Socially on weekends">Socially on weekends</option>
                    <option value="Occasionally with meals">Occasionally with meals</option>
                    <option value="Non-drinker">Non-drinker</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Fitness & Activity Rhythm</label>
                <input
                  type="text"
                  value={form.fitness || ''}
                  onChange={(e) => handleChange('fitness', e.target.value)}
                  placeholder="e.g. Daily workout, Gym 3x week, Weekend trails, Casual walks"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Sleep & Daily Schedule</label>
                <input
                  type="text"
                  value={form.sleepSchedule || ''}
                  onChange={(e) => handleChange('sleepSchedule', e.target.value)}
                  placeholder="e.g. Early riser (6am), Night owl, Flexible remote hours"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Social Lifestyle</label>
                <input
                  type="text"
                  value={form.socialLifestyle || ''}
                  onChange={(e) => handleChange('socialLifestyle', e.target.value)}
                  placeholder="e.g. Small group gatherings, Intimate dinner parties, Active explorer"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>
            </>
          )}

          {/* Tab 3: Core Values */}
          {activeTab === 3 && (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Pillar 4: Values & Principles</h2>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Financial Responsibility & Philosophy</label>
                <input
                  type="text"
                  value={form.financialResponsibility || ''}
                  onChange={(e) => handleChange('financialResponsibility', e.target.value)}
                  placeholder="e.g. Proactive saver, Value financial stability, Investing for future"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Career Priorities & Ambition</label>
                <input
                  type="text"
                  value={form.careerPriorities || ''}
                  onChange={(e) => handleChange('careerPriorities', e.target.value)}
                  placeholder="e.g. High ambition with work-life balance, Passionate about creative craft"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Communication Style</label>
                <input
                  type="text"
                  value={form.communicationStyle || ''}
                  onChange={(e) => handleChange('communicationStyle', e.target.value)}
                  placeholder="e.g. Transparent, Honest, Empathetic listener, Speaks up early"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Conflict Resolution Approach</label>
                <input
                  type="text"
                  value={form.conflictHandling || ''}
                  onChange={(e) => handleChange('conflictHandling', e.target.value)}
                  placeholder="e.g. Calm discussion after cooling off, Focus on solution, No holding grudges"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>
            </>
          )}

          {/* Tab 4: Passions & Interests */}
          {activeTab === 4 && (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Pillar 5: Passions & Interests (15%)</h2>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Travel Style</label>
                <input
                  type="text"
                  value={form.travelStyle || ''}
                  onChange={(e) => handleChange('travelStyle', e.target.value)}
                  placeholder="e.g. Road trips, Historical cities, Quiet beach getaways, Hiking peaks"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Food & Culinary Preferences</label>
                <input
                  type="text"
                  value={form.foodPreference || ''}
                  onChange={(e) => handleChange('foodPreference', e.target.value)}
                  placeholder="e.g. Vegetarian, Coffee connoisseur, Home chef, Street food lover"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Music, Art & Entertainment</label>
                <input
                  type="text"
                  value={form.musicPreference || ''}
                  onChange={(e) => handleChange('musicPreference', e.target.value)}
                  placeholder="e.g. Live concerts, Classical music, Reading memoirs, Documentaries"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Core Hobbies & Weekend Passions</label>
                <input
                  type="text"
                  value={form.primaryHobbies || ''}
                  onChange={(e) => handleChange('primaryHobbies', e.target.value)}
                  placeholder="e.g. Photography, Gardening, Tennis, Exploring local bookshops"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>
            </>
          )}

          {/* Navigation & Submit */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--color-border)' }}>
            <div>
              {activeTab > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab(activeTab - 1)}
                  style={{ padding: '8px 16px', background: 'none', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: '13px' }}
                >
                  Previous Pillar
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              {activeTab < tabs.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveTab(activeTab + 1)}
                  style={{ padding: '8px 16px', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}
                >
                  Next Pillar →
                </button>
              ) : null}

              <PrimaryButton type="submit" disabled={saving} size="md">
                {saving ? 'Syncing...' : 'Save & Recalculate Compatibility'}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default QuestionnairePage;