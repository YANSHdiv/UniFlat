import { useState } from 'react';
import { GENDER_OPTIONS, LISTING_TYPES } from '../utils/constants';
import './FilterBar.css';

export default function FilterBar({ filters, onChange, onClear }) {
  const [expanded, setExpanded] = useState(false);

  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="filter-bar glass-card glass-card--static" role="search" aria-label="Filter listings">
      <div className="filter-bar__row">
        <div className="filter-bar__search">
          <span className="filter-bar__search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            className="filter-bar__search-input"
            placeholder="Search listings..."
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
            aria-label="Search listings"
          />
        </div>

        <button
          className="btn btn--secondary btn--sm filter-bar__toggle"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-label="Toggle filters"
        >
          🎛️ Filters {expanded ? '▲' : '▼'}
        </button>

        {(filters.search || filters.gender_pref || filters.min_price || filters.max_price || filters.listing_type) && (
          <button
            className="btn btn--ghost btn--sm"
            onClick={onClear}
            aria-label="Clear all filters"
          >
            ✕ Clear
          </button>
        )}
      </div>

      {expanded && (
        <div className="filter-bar__filters animate-fade-in-down">
          <div className="form-group">
            <label className="form-label" htmlFor="filter-gender">Gender Preference</label>
            <select
              id="filter-gender"
              className="form-select"
              value={filters.gender_pref || ''}
              onChange={(e) => handleChange('gender_pref', e.target.value)}
            >
              <option value="">All</option>
              {GENDER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-type">Listing Type</label>
            <select
              id="filter-type"
              className="form-select"
              value={filters.listing_type || ''}
              onChange={(e) => handleChange('listing_type', e.target.value)}
            >
              <option value="">All Types</option>
              {LISTING_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-min-price">Min Price (₹)</label>
            <input
              id="filter-min-price"
              type="number"
              className="form-input"
              placeholder="0"
              value={filters.min_price || ''}
              onChange={(e) => handleChange('min_price', e.target.value)}
              min="0"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-max-price">Max Price (₹)</label>
            <input
              id="filter-max-price"
              type="number"
              className="form-input"
              placeholder="50000"
              value={filters.max_price || ''}
              onChange={(e) => handleChange('max_price', e.target.value)}
              min="0"
            />
          </div>
        </div>
      )}
    </div>
  );
}
