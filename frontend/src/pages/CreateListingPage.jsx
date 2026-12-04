import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import ImageUploader from '../components/ImageUploader';
import { showToast } from '../components/Toast';
import { GENDER_OPTIONS, LISTING_TYPES } from '../utils/constants';
import './CreateListingPage.css';

const STEPS = ['Basic Info', 'Details', 'Photos', 'Review'];

export default function CreateListingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    listing_type: 'flat',
    rent: '',
    rooms: '',
    gender_pref: 'any',
    move_in_date: '',
    address: '',
  });
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validateStep = () => {
    const errs = {};
    if (step === 0) {
      if (!form.title.trim()) errs.title = 'Title is required';
      if (!form.description.trim()) errs.description = 'Description is required';
    }
    if (step === 1) {
      if (!form.rent || Number(form.rent) <= 0) errs.rent = 'Valid rent is required';
      if (!form.rooms || Number(form.rooms) <= 0) errs.rooms = 'Number of rooms is required';
      if (!form.address.trim()) errs.address = 'Address is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const nextStep = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        listing_type: form.listing_type,
        rent_price: Number(form.rent),
        num_rooms: Number(form.rooms),
        gender_pref: form.gender_pref,
        move_in_date: form.move_in_date || null,
        address: form.address,
      };
      const res = await api.post('/listings', payload);
      const listingId = res?.data?.id;

      // Upload staged images once the listing exists
      if (listingId && images.length > 0) {
        const pendingImages = images.filter((img) => img.pending && img.file);
        try {
          for (let i = 0; i < pendingImages.length; i++) {
            const formData = new FormData();
            formData.append('image', pendingImages[i].file);
            formData.append('listing_id', listingId);
            formData.append('position', String(i));
            await api.post('/images/upload', formData, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
          }
        } catch (imgErr) {
          showToast(
            imgErr.message || 'Listing created, but photo upload failed (check Cloudinary config).',
            'warning'
          );
          navigate('/');
          return;
        }
      }
      showToast('Listing created successfully! 🎉', 'success');
      navigate('/');
    } catch (err) {
      showToast(err.message || 'Failed to create listing', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const typeLabel = {};
  LISTING_TYPES.forEach((t) => { typeLabel[t.value] = t.label; });
  const genderLabel = {};
  GENDER_OPTIONS.forEach((g) => { genderLabel[g.value] = g.label; });

  return (
    <div className="page create-listing">
      <div className="container container--narrow">
        <div className="animate-fade-in-up">
          <h1 className="create-listing__title">Create Listing</h1>
          <p className="text-muted mb-xl">Share your place and find the perfect flatmate</p>
        </div>

        {/* Progress Bar */}
        <div className="create-listing__progress animate-fade-in-up stagger-1" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={STEPS.length}>
          {STEPS.map((label, i) => (
            <div key={label} className={`create-listing__step ${i <= step ? 'create-listing__step--active' : ''} ${i < step ? 'create-listing__step--done' : ''}`}>
              <div className="create-listing__step-circle">
                {i < step ? '✓' : i + 1}
              </div>
              <span className="create-listing__step-label">{label}</span>
            </div>
          ))}
          <div className="create-listing__progress-line">
            <div className="create-listing__progress-fill" style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
          </div>
        </div>

        {/* Form Card */}
        <div className="glass-card glass-card--static create-listing__card animate-fade-in-up stagger-2">
          {/* Step 0: Basic Info */}
          {step === 0 && (
            <div className="create-listing__fields animate-fade-in">
              <div className="form-group">
                <label className="form-label form-label--required" htmlFor="cl-title">Title</label>
                <input
                  id="cl-title"
                  type="text"
                  className={`form-input ${errors.title ? 'form-input--error' : ''}`}
                  placeholder="e.g. Spacious Room near JECRC Campus"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                />
                {errors.title && <span className="form-error">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label className="form-label form-label--required" htmlFor="cl-desc">Description</label>
                <textarea
                  id="cl-desc"
                  className={`form-textarea ${errors.description ? 'form-textarea--error' : ''}`}
                  placeholder="Describe your place, amenities, nearby landmarks..."
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  rows={5}
                />
                {errors.description && <span className="form-error">{errors.description}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cl-type">Listing Type</label>
                <select
                  id="cl-type"
                  className="form-select"
                  value={form.listing_type}
                  onChange={(e) => updateField('listing_type', e.target.value)}
                >
                  {LISTING_TYPES.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Step 1: Details */}
          {step === 1 && (
            <div className="create-listing__fields animate-fade-in">
              <div className="create-listing__row">
                <div className="form-group">
                  <label className="form-label form-label--required" htmlFor="cl-rent">Monthly Rent (₹)</label>
                  <input
                    id="cl-rent"
                    type="number"
                    className={`form-input ${errors.rent ? 'form-input--error' : ''}`}
                    placeholder="e.g. 5000"
                    value={form.rent}
                    onChange={(e) => updateField('rent', e.target.value)}
                    min="0"
                  />
                  {errors.rent && <span className="form-error">{errors.rent}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label form-label--required" htmlFor="cl-rooms">Number of Rooms</label>
                  <input
                    id="cl-rooms"
                    type="number"
                    className={`form-input ${errors.rooms ? 'form-input--error' : ''}`}
                    placeholder="e.g. 2"
                    value={form.rooms}
                    onChange={(e) => updateField('rooms', e.target.value)}
                    min="1"
                  />
                  {errors.rooms && <span className="form-error">{errors.rooms}</span>}
                </div>
              </div>

              <div className="create-listing__row">
                <div className="form-group">
                  <label className="form-label" htmlFor="cl-gender">Gender Preference</label>
                  <select
                    id="cl-gender"
                    className="form-select"
                    value={form.gender_pref}
                    onChange={(e) => updateField('gender_pref', e.target.value)}
                  >
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="cl-date">Move-in Date</label>
                  <input
                    id="cl-date"
                    type="date"
                    className="form-input"
                    value={form.move_in_date}
                    onChange={(e) => updateField('move_in_date', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label form-label--required" htmlFor="cl-address">Address</label>
                <input
                  id="cl-address"
                  type="text"
                  className={`form-input ${errors.address ? 'form-input--error' : ''}`}
                  placeholder="Full address near JECRC University"
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                />
                {errors.address && <span className="form-error">{errors.address}</span>}
              </div>
            </div>
          )}

          {/* Step 2: Photos */}
          {step === 2 && (
            <div className="create-listing__fields animate-fade-in">
              <ImageUploader images={images} onChange={setImages} />
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="create-listing__review animate-fade-in">
              <div className="create-listing__review-section">
                <h3>Basic Info</h3>
                <div className="create-listing__review-grid">
                  <div className="create-listing__review-item">
                    <span className="create-listing__review-label">Title</span>
                    <span className="create-listing__review-value">{form.title}</span>
                  </div>
                  <div className="create-listing__review-item">
                    <span className="create-listing__review-label">Type</span>
                    <span className="create-listing__review-value">{typeLabel[form.listing_type]}</span>
                  </div>
                </div>
                <div className="create-listing__review-item" style={{ marginTop: 'var(--space-sm)' }}>
                  <span className="create-listing__review-label">Description</span>
                  <p className="create-listing__review-value">{form.description}</p>
                </div>
              </div>

              <div className="create-listing__review-section">
                <h3>Details</h3>
                <div className="create-listing__review-grid">
                  <div className="create-listing__review-item">
                    <span className="create-listing__review-label">Rent</span>
                    <span className="create-listing__review-value text-teal font-bold">₹{Number(form.rent).toLocaleString()}/mo</span>
                  </div>
                  <div className="create-listing__review-item">
                    <span className="create-listing__review-label">Rooms</span>
                    <span className="create-listing__review-value">{form.rooms}</span>
                  </div>
                  <div className="create-listing__review-item">
                    <span className="create-listing__review-label">Gender Pref</span>
                    <span className="create-listing__review-value">{genderLabel[form.gender_pref]}</span>
                  </div>
                  <div className="create-listing__review-item">
                    <span className="create-listing__review-label">Move-in</span>
                    <span className="create-listing__review-value">{form.move_in_date || 'Flexible'}</span>
                  </div>
                </div>
                <div className="create-listing__review-item" style={{ marginTop: 'var(--space-sm)' }}>
                  <span className="create-listing__review-label">Address</span>
                  <span className="create-listing__review-value">{form.address}</span>
                </div>
              </div>

              <div className="create-listing__review-section">
                <h3>Photos</h3>
                <p className="text-muted">{images.length} image(s) uploaded</p>
                {images.length > 0 && (
                  <div className="create-listing__review-images">
                    {images.map((img, i) => (
                      <img key={img.id || i} src={img.url} alt={`Preview ${i + 1}`} className="create-listing__review-thumb" />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="create-listing__nav">
            {step > 0 && (
              <button className="btn btn--secondary" onClick={prevStep} type="button">
                ← Previous
              </button>
            )}
            <div className="create-listing__nav-spacer" />
            {step < STEPS.length - 1 ? (
              <button className="btn btn--primary" onClick={nextStep} type="button">
                Next →
              </button>
            ) : (
              <button
                className="btn btn--primary btn--lg"
                onClick={handleSubmit}
                disabled={submitting}
                type="button"
              >
                {submitting ? 'Publishing...' : '🚀 Publish Listing'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
