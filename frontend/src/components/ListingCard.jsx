import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { showToast } from './Toast';
import './ListingCard.css';

export default function ListingCard({ listing, onSaveToggle }) {
  const [saved, setSaved] = useState(listing.is_saved || false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (saving) return;
    setSaving(true);
    try {
      await api.post(`/listings/${listing.id}/save`);
      setSaved(!saved);
      showToast(saved ? 'Removed from saved' : 'Saved to favorites', 'success');
      if (onSaveToggle) onSaveToggle(listing.id, !saved);
    } catch {
      showToast('Failed to save listing', 'error');
    } finally {
      setSaving(false);
    }
  };

  const genderLabel = {
    male: 'Male',
    female: 'Female',
    any: 'Any',
  };

  const typeLabel = {
    room: 'Room',
    flat: 'Flat',
    pg: 'PG',
    shared: 'Shared',
  };

  const thumbnail = listing.images?.[0]?.url || null;

  return (
    <Link to={`/listings/${listing.id}`} className="listing-card glass-card" aria-label={`View listing: ${listing.title}`}>
      <div className="listing-card__image-wrap">
        {thumbnail ? (
          <img src={thumbnail} alt={listing.title} className="listing-card__image" loading="lazy" />
        ) : (
          <div className="listing-card__image-placeholder">
            <span>🏠</span>
          </div>
        )}
        <div className="listing-card__badges">
          {listing.listing_type && (
            <span className="badge badge--any">{typeLabel[listing.listing_type] || listing.listing_type}</span>
          )}
        </div>
        <button
          className={`listing-card__save ${saved ? 'listing-card__save--active' : ''}`}
          onClick={handleSave}
          aria-label={saved ? 'Remove from saved' : 'Save listing'}
          disabled={saving}
        >
          {saved ? '❤️' : '🤍'}
        </button>
      </div>

      <div className="listing-card__body">
        <h3 className="listing-card__title">{listing.title}</h3>

        <div className="listing-card__price">
          <span className="listing-card__price-amount">₹{Number(listing.rent).toLocaleString()}</span>
          <span className="listing-card__price-period">/month</span>
        </div>

        <div className="listing-card__meta">
          {listing.rooms && (
            <span className="listing-card__meta-item">
              🛏️ {listing.rooms} {listing.rooms === 1 ? 'Room' : 'Rooms'}
            </span>
          )}
          {listing.gender_pref && (
            <span className={`badge badge--${listing.gender_pref}`}>
              {genderLabel[listing.gender_pref]}
            </span>
          )}
        </div>

        {listing.move_in_date && (
          <div className="listing-card__date">
            📅 {new Date(listing.move_in_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
          </div>
        )}
      </div>
    </Link>
  );
}
