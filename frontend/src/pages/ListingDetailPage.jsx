import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import ImageCarousel from '../components/ImageCarousel';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';
import { showToast } from '../components/Toast';
import './ListingDetailPage.css';

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchListing();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchListing = async () => {
    try {
      const res = await api.get(`/listings/${id}`);
      setListing(res.data);
      setSaved(res.data.is_saved || false);
    } catch {
      showToast('Failed to load listing', 'error');
      navigate('/listings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await api.post(`/listings/${id}/save`);
      setSaved(!saved);
      showToast(saved ? 'Removed from saved' : 'Saved to favorites!', 'success');
    } catch {
      showToast('Failed to save', 'error');
    }
  };

  if (loading) {
    return (
      <div className="page container">
        <Loader size="lg" />
      </div>
    );
  }

  if (!listing) return null;

  const genderLabel = { male: 'Male', female: 'Female', any: 'Any' };
  const typeLabel = { room: 'Room', flat: 'Flat', pg: 'PG', shared: 'Shared' };

  return (
    <div className="page listing-detail">
      <div className="container">
        {/* Back button */}
        <button className="btn btn--ghost listing-detail__back animate-fade-in" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <div className="listing-detail__layout">
          {/* Left: Images */}
          <div className="listing-detail__images animate-fade-in-up">
            <ImageCarousel images={listing.images || []} />
          </div>

          {/* Right: Info */}
          <div className="listing-detail__info animate-fade-in-up stagger-1">
            {/* Title & Price */}
            <div className="listing-detail__header">
              <div>
                <div className="listing-detail__badges">
                  {listing.listing_type && (
                    <span className="badge badge--any">{typeLabel[listing.listing_type] || listing.listing_type}</span>
                  )}
                  {listing.gender_pref && (
                    <span className={`badge badge--${listing.gender_pref}`}>
                      {genderLabel[listing.gender_pref]}
                    </span>
                  )}
                </div>
                <h1 className="listing-detail__title">{listing.title}</h1>
              </div>
              <button
                className={`listing-detail__save-btn ${saved ? 'listing-detail__save-btn--active' : ''}`}
                onClick={handleSave}
                aria-label={saved ? 'Remove from saved' : 'Save listing'}
              >
                {saved ? '❤️' : '🤍'}
              </button>
            </div>

            <div className="listing-detail__price-row">
              <span className="listing-detail__price">₹{Number(listing.rent).toLocaleString()}</span>
              <span className="listing-detail__price-period">/month</span>
            </div>

            {/* Description */}
            {listing.description && (
              <div className="listing-detail__section">
                <h3>Description</h3>
                <p className="listing-detail__desc">{listing.description}</p>
              </div>
            )}

            {/* Details Grid */}
            <div className="listing-detail__section">
              <h3>Details</h3>
              <div className="listing-detail__grid">
                {listing.rooms && (
                  <div className="listing-detail__detail glass-card glass-card--static">
                    <span className="listing-detail__detail-icon">🛏️</span>
                    <div>
                      <p className="listing-detail__detail-label">Rooms</p>
                      <p className="listing-detail__detail-value">{listing.rooms}</p>
                    </div>
                  </div>
                )}
                {listing.gender_pref && (
                  <div className="listing-detail__detail glass-card glass-card--static">
                    <span className="listing-detail__detail-icon">👥</span>
                    <div>
                      <p className="listing-detail__detail-label">Gender Pref</p>
                      <p className="listing-detail__detail-value">{genderLabel[listing.gender_pref]}</p>
                    </div>
                  </div>
                )}
                {listing.move_in_date && (
                  <div className="listing-detail__detail glass-card glass-card--static">
                    <span className="listing-detail__detail-icon">📅</span>
                    <div>
                      <p className="listing-detail__detail-label">Move-in</p>
                      <p className="listing-detail__detail-value">
                        {new Date(listing.move_in_date).toLocaleDateString('en-IN', {
                          year: 'numeric', month: 'short', day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                )}
                {listing.address && (
                  <div className="listing-detail__detail glass-card glass-card--static">
                    <span className="listing-detail__detail-icon">📍</span>
                    <div>
                      <p className="listing-detail__detail-label">Address</p>
                      <p className="listing-detail__detail-value">{listing.address}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Owner */}
            {listing.owner && (
              <div className="listing-detail__section">
                <h3>Listed By</h3>
                <div className="listing-detail__owner glass-card glass-card--static">
                  <Avatar name={listing.owner.full_name} size={48} />
                  <div>
                    <p className="listing-detail__owner-name">{listing.owner.full_name}</p>
                    <p className="listing-detail__owner-email">{listing.owner.email}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Broker */}
            {listing.broker && (
              <div className="listing-detail__section">
                <h3>Broker Contact</h3>
                <div className="listing-detail__owner glass-card glass-card--static">
                  <div className="listing-detail__broker-avatar">🤝</div>
                  <div>
                    <p className="listing-detail__owner-name">{listing.broker.name}</p>
                    <p className="listing-detail__owner-email">
                      📞 {listing.broker.phone} · ✉️ {listing.broker.email}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
