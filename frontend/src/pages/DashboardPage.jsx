import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../utils/api';
import ListingCard from '../components/ListingCard';
import Loader from '../components/Loader';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [myListings, setMyListings] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [myRes, recRes] = await Promise.allSettled([
        api.get('/listings/my'),
        api.get('/listings', {
          params: { gender_pref: user?.gender || '' },
        }),
      ]);
      if (myRes.status === 'fulfilled') {
        const myData = myRes.value?.data;
        setMyListings(Array.isArray(myData) ? myData : []);
      }
      if (recRes.status === 'fulfilled') {
        const recData = recRes.value?.data;
        // getListings returns { listings: [...], pagination: {...} }
        const listings = recData?.listings ?? (Array.isArray(recData) ? recData : []);
        setRecommended(listings);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const firstName = user?.full_name?.split(' ')[0] || 'there';
  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  if (loading) {
    return (
      <div className="page container">
        <Loader variant="skeleton" count={4} />
      </div>
    );
  }

  return (
    <div className="page dashboard">
      <div className="container">
        {/* Welcome Banner */}
        <section className="dashboard__banner glass-card glass-card--static animate-fade-in-up">
          <div className="dashboard__banner-content">
            <h1 className="dashboard__greeting">
              {greeting}, <span className="text-accent">{firstName}</span> 👋
            </h1>
            <p className="dashboard__welcome-text">
              Find your perfect flatmate or list your place for others to discover.
            </p>
            <div className="dashboard__actions">
              <Link to="/listings/new" className="btn btn--primary">
                ＋ Create Listing
              </Link>
              <Link to="/listings" className="btn btn--secondary">
                🔍 Browse All
              </Link>
            </div>
          </div>
          <div className="dashboard__banner-art" aria-hidden="true">
            <span className="dashboard__banner-emoji">🏠</span>
          </div>
        </section>

        {/* Quick Stats */}
        <section className="dashboard__stats animate-fade-in-up stagger-1">
          <div className="dashboard__stat glass-card glass-card--static">
            <span className="dashboard__stat-icon">📋</span>
            <div>
              <p className="dashboard__stat-value">{myListings.length}</p>
              <p className="dashboard__stat-label">My Listings</p>
            </div>
          </div>
          <div className="dashboard__stat glass-card glass-card--static">
            <span className="dashboard__stat-icon">🏘️</span>
            <div>
              <p className="dashboard__stat-value">{recommended.length}</p>
              <p className="dashboard__stat-label">Available</p>
            </div>
          </div>
          <div className="dashboard__stat glass-card glass-card--static">
            <span className="dashboard__stat-icon">🤝</span>
            <div>
              <p className="dashboard__stat-value">
                {recommended.filter((l) => l.listing_type === 'flatmate_request').length}
              </p>
              <p className="dashboard__stat-label">Flatmate Requests</p>
            </div>
          </div>
        </section>

        {/* Your Listings */}
        <section className="dashboard__section animate-fade-in-up stagger-2">
          <div className="dashboard__section-header">
            <h2>Your Listings</h2>
            {myListings.length > 0 && (
              <Link to="/listings" className="btn btn--ghost btn--sm">View All →</Link>
            )}
          </div>
          {myListings.length === 0 ? (
            <div className="dashboard__empty glass-card glass-card--static">
              <span className="dashboard__empty-icon">📝</span>
              <p>You haven&apos;t created any listings yet.</p>
              <Link to="/listings/new" className="btn btn--primary btn--sm">Create Your First Listing</Link>
            </div>
          ) : (
            <div className="hscroll">
              {myListings.slice(0, 6).map((listing) => (
                <div key={listing.id} className="dashboard__scroll-card">
                  <ListingCard listing={listing} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recommended */}
        <section className="dashboard__section animate-fade-in-up stagger-3">
          <div className="dashboard__section-header">
            <h2>Recommended For You</h2>
            <Link to="/listings" className="btn btn--ghost btn--sm">View All →</Link>
          </div>
          {recommended.length === 0 ? (
            <div className="dashboard__empty glass-card glass-card--static">
              <span className="dashboard__empty-icon">🔍</span>
              <p>No listings match your preferences yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid--3">
              {recommended.slice(0, 6).map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
