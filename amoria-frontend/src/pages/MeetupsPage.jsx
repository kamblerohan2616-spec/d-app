import React, { useState, useEffect, useTransition } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Compass,
  Heart,
  Briefcase,
  Users,
  BookOpen,
  Calendar,
  MapPin,
  Search,
  Filter,
  Sparkles,
  ArrowRight,
  Ticket,
  Clock,
} from 'lucide-react';
import { meetupApi } from '../api/meetupApi';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import '../styles/meetups.css';

export const MeetupsPage = () => {
  const [categories, setCategories] = useState([]);
  const [meetups, setMeetups] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedTimeFilter, setSelectedTimeFilter] = useState('');
  const [selectedPriceFilter, setSelectedPriceFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();

  // Load categories and initial meetups
  useEffect(() => {
    const fetchInit = async () => {
      try {
        const catRes = await meetupApi.getCategories();
        if (catRes.data?.data) {
          setCategories(catRes.data.data);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchInit();
  }, []);

  useEffect(() => {
    const fetchMeetups = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = {
          category: selectedCategory === 'ALL' ? '' : selectedCategory,
          city: selectedCity,
          timeFilter: selectedTimeFilter,
          search: searchQuery,
          page: 0,
          size: 24,
        };

        if (selectedPriceFilter === 'FREE') {
          params.freeOnly = true;
        } else if (selectedPriceFilter === 'UNDER_500') {
          params.maxPrice = 500;
        } else if (selectedPriceFilter === 'UNDER_1000') {
          params.maxPrice = 1000;
        }

        const res = await meetupApi.getMeetups(params);
        if (res.data?.data?.content) {
          setMeetups(res.data.data.content);
        } else {
          setMeetups([]);
        }
      } catch (err) {
        console.error('Failed to fetch meetups', err);
        setError('Unable to load meetups at this time. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchMeetups();
  }, [selectedCategory, selectedCity, selectedTimeFilter, selectedPriceFilter, searchQuery]);

  const categoryIcons = {
    EXPLORE: Compass,
    CONNECT: Heart,
    GROW: Briefcase,
    BELONG: Users,
    LEARN: BookOpen,
  };

  const formatDateBadge = (isoStr) => {
    if (!isoStr) return { month: 'OCT', day: '15' };
    const d = new Date(isoStr);
    return {
      month: d.toLocaleString('en-IN', { month: 'short' }).toUpperCase(),
      day: d.getDate(),
      time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-canvas)', paddingBottom: '60px' }}>
      {/* 1. Header / Hero Section */}
      <section className="meetups-hero">
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div className="meetups-hero-tag">
            <Sparkles size={14} color="var(--color-primary)" /> Official Let's Meet Gatherings
          </div>
          <h1 className="meetups-hero-title">
            Business Networking, Learning &amp; Real-Life Meetups
          </h1>
          <p className="meetups-hero-subtitle">
            Connect beyond screens: participate in founder roundtables, professional networking, skill-sharing masterclasses, city explorations, and community meetups.
          </p>

          {/* 5 Core Category Navigation Pills */}
          <div className="meetups-category-pills">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`meetup-cat-pill ${selectedCategory === 'ALL' ? 'active' : ''}`}
            >
              <span>All Gatherings</span>
            </button>
            {categories.map((cat) => {
              const Icon = categoryIcons[cat.code] || Compass;
              return (
                <button
                  key={cat.code}
                  onClick={() => setSelectedCategory(cat.code)}
                  className={`meetup-cat-pill ${selectedCategory === cat.code ? 'active' : ''}`}
                >
                  <Icon size={15} />
                  <span>{cat.name}</span>
                  {cat.activeMeetupCount > 0 && (
                    <span className="meetup-cat-pill-count">{cat.activeMeetupCount}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Filter & Search Toolbar */}
      <div className="meetups-filter-bar">
        <div className="meetups-filter-card">
          <div className="meetups-search-wrap">
            <Search size={18} color="var(--color-text-tertiary)" />
            <input
              type="text"
              placeholder="Search by title, neighborhood or venue..."
              className="meetups-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <select
              className="meetups-filter-select"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
            >
              <option value="">All Cities</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Delhi NCR">Delhi NCR</option>
              <option value="Pune">Pune</option>
            </select>

            <select
              className="meetups-filter-select"
              value={selectedTimeFilter}
              onChange={(e) => setSelectedTimeFilter(e.target.value)}
            >
              <option value="">Any Time</option>
              <option value="today">Today</option>
              <option value="this_weekend">This Weekend</option>
              <option value="this_month">This Month</option>
            </select>

            <select
              className="meetups-filter-select"
              value={selectedPriceFilter}
              onChange={(e) => setSelectedPriceFilter(e.target.value)}
            >
              <option value="">All Pricing</option>
              <option value="FREE">Complimentary / Free</option>
              <option value="UNDER_500">Under ₹500</option>
              <option value="UNDER_1000">Under ₹1,000</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Meetup Grid */}
      <main className="meetups-grid">
        {loading ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px' }}>
            <div className="spinner-romantic" style={{ margin: '0 auto 16px' }} />
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px' }}>
              Curating official Let's Meet Gatherings...
            </p>
          </div>
        ) : error ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px', background: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
            <p style={{ color: '#E03131', marginBottom: '16px' }}>{error}</p>
            <SecondaryButton onClick={() => window.location.reload()}>Retry</SecondaryButton>
          </div>
        ) : meetups.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px', background: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
            <Calendar size={48} color="var(--color-text-tertiary)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>No Gatherings Found</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', maxWidth: '400px', margin: '0 auto 20px' }}>
              We could not find meetups matching your exact filter combination. Try resetting your search or exploring other categories.
            </p>
            <SecondaryButton onClick={() => { setSelectedCategory('ALL'); setSelectedCity(''); setSelectedPriceFilter(''); setSearchQuery(''); }}>
              Reset Filters
            </SecondaryButton>
          </div>
        ) : (
          meetups.map((item) => {
            const dateBadge = formatDateBadge(item.startDateTime);
            return (
              <NavLink key={item.id} to={`/meetups/${item.slug}`} className="meetup-card">
                <div className="meetup-card-media">
                  <img src={item.coverImageUrl} alt={item.title} className="meetup-card-img" />
                  <div className="meetup-card-badge">
                    {item.categoryName || item.categoryCode}
                  </div>
                  <div className="meetup-card-date-badge">
                    <div className="meetup-card-date-month">{dateBadge.month}</div>
                    <div className="meetup-card-date-day">{dateBadge.day}</div>
                  </div>
                </div>

                <div className="meetup-card-body">
                  <div className="meetup-card-meta">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={13} color="var(--color-primary)" /> {item.city}
                    </span>
                    <span>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={13} /> {dateBadge.time}
                    </span>
                  </div>

                  <h3 className="meetup-card-title">{item.title}</h3>
                  <p className="meetup-card-desc">{item.shortSummary}</p>

                  <div className="meetup-card-footer">
                    <div>
                      {item.isFree ? (
                        <div className="meetup-card-price-free">Complimentary Pass</div>
                      ) : (
                        <div className="meetup-card-price">
                          ₹{item.minPrice}
                          {item.minPrice !== item.maxPrice && ` - ₹${item.maxPrice}`}
                        </div>
                      )}
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                        {item.isSoldOut ? (
                          <span style={{ color: '#E03131', fontWeight: '700' }}>Sold Out</span>
                        ) : (
                          `${item.remainingCapacity} spots remaining`
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)', fontWeight: '600', fontSize: '13px' }}>
                      <span>View Pass</span>
                      <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
              </NavLink>
            );
          })
        )}
      </main>
    </div>
  );
};

export default MeetupsPage;
