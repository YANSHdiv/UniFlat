import { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import api from '../utils/api';
import Avatar from '../components/Avatar';
import ListingCard from '../components/ListingCard';
import Loader from '../components/Loader';
import { showToast } from '../components/Toast';
import { GENDER_OPTIONS } from '../utils/constants';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    gender: '',
    bio: '',
  });
  const [saving, setSaving] = useState(false);
  const [savedListings, setSavedListings] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(true);

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || '',
        gender: user.gender || '',
        bio: user.bio || '',
      });
    }
    fetchSaved();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchSaved = async () => {
    try {
      const res = await api.get('/listings/saved/all');
      setSavedListings(res.data || []);
    } catch {
      // silent
    } finally {
      setLoadingSaved(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.patch('/users/me', form);
      updateUser(res.data);
      setEditing(false);
      showToast('Profile updated! ✨', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page profile-page">
      <div className="container">
        <h1 className="profile-page__title animate-fade-in-up">Profile</h1>

        {/* Profile Card */}
        <div className="profile-card glass-card glass-card--static animate-fade-in-up stagger-1">
          <div className="profile-card__header">
            <Avatar name={user?.full_name} size={80} />
            <div className="profile-card__info">
              <h2 className="profile-card__name">{user?.full_name}</h2>
              <p className="profile-card__email">{user?.email}</p>
              {user?.university_id && (
                <p className="profile-card__uid">🎓 {user.university_id}</p>
              )}
            </div>
            <button
              className={`btn ${editing ? 'btn--ghost' : 'btn--secondary'} btn--sm`}
              onClick={() => setEditing(!editing)}
            >
              {editing ? 'Cancel' : '✏️ Edit'}
            </button>
          </div>

          {editing ? (
            <div className="profile-card__form animate-fade-in">
              <div className="profile-card__form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="profile-name">Full Name</label>
                  <input
                    id="profile-name"
                    type="text"
                    className="form-input"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="profile-gender">Gender</label>
                  <select
                    id="profile-gender"
                    className="form-select"
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  >
                    <option value="">Select</option>
                    {GENDER_OPTIONS.filter((g) => g.value !== 'any').map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-bio">Bio</label>
                <textarea
                  id="profile-bio"
                  className="form-textarea"
                  placeholder="Tell others about yourself, your lifestyle, preferences..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  rows={4}
                />
              </div>

              <button
                className="btn btn--primary"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          ) : (
            <div className="profile-card__details">
              {user?.bio && (
                <div className="profile-card__detail">
                  <span className="profile-card__detail-label">Bio</span>
                  <p className="profile-card__detail-value">{user.bio}</p>
                </div>
              )}
              <div className="profile-card__detail">
                <span className="profile-card__detail-label">Gender</span>
                <p className="profile-card__detail-value">
                  {user?.gender === 'male' ? '♂️ Male' : user?.gender === 'female' ? '♀️ Female' : '—'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Saved Listings */}
        <div className="profile-saved animate-fade-in-up stagger-2">
          <h2 className="profile-saved__title">❤️ Saved Listings</h2>
          {loadingSaved ? (
            <Loader variant="skeleton" count={3} />
          ) : savedListings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon">💾</div>
              <h3 className="empty-state__title">No Saved Listings</h3>
              <p className="empty-state__text">Listings you save will appear here.</p>
            </div>
          ) : (
            <div className="grid grid--3">
              {savedListings.map((listing) => (
                <ListingCard key={listing.id} listing={{ ...listing, is_saved: true }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
