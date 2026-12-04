import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { showToast } from '../components/Toast';
import { EMAIL_DOMAIN, GENDER_OPTIONS } from '../utils/constants';
import './AuthPages.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: '',
    university_id: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = 'Full name is required';
    if (!form.email) errs.email = 'Email is required';
    else if (!form.email.endsWith(EMAIL_DOMAIN))
      errs.email = `Must be a ${EMAIL_DOMAIN} email`;
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 8) errs.password = 'At least 8 characters';
    if (form.password !== form.confirmPassword)
      errs.confirmPassword = 'Passwords do not match';
    if (!form.gender) errs.gender = 'Select your gender';
    if (!form.university_id.trim()) errs.university_id = 'University ID is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    return score;
  };

  const strength = getPasswordStrength(form.password);
  const strengthLabels = ['', 'weak', 'fair', 'good', 'strong'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { confirmPassword, ...data } = form;
      const res = await register(data);
      const verifyToken = res?.data?.verification_token;
      if (verifyToken) {
        showToast('Account created! Verifying your university email...', 'success');
        navigate(`/verify/${verifyToken}`);
      } else {
        showToast('Registration successful! Check your email to verify. 📧', 'success');
        navigate('/login');
      }
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (key, value) => {
    setForm({ ...form, [key]: value });
    if (errors[key]) setErrors({ ...errors, [key]: '' });
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true">
        <div className="auth-bg__orb auth-bg__orb--1" />
        <div className="auth-bg__orb auth-bg__orb--2" />
        <div className="auth-bg__orb auth-bg__orb--3" />
      </div>

      <div className="auth-container animate-fade-in-up" style={{ maxWidth: '480px' }}>
        <div className="auth-card glass-card glass-card--static">
          <div className="auth-header">
            <h1 className="auth-logo">
              🏠 <span>Uni<span className="text-accent">Flat</span></span>
            </h1>
            <p className="auth-subtitle">Create your account to find flatmates</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label form-label--required" htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                type="text"
                className={`form-input ${errors.full_name ? 'form-input--error' : ''}`}
                placeholder="Your full name"
                value={form.full_name}
                onChange={(e) => updateField('full_name', e.target.value)}
                autoComplete="name"
              />
              {errors.full_name && <span className="form-error">{errors.full_name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label form-label--required" htmlFor="reg-email">University Email</label>
              <input
                id="reg-email"
                type="email"
                className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                placeholder={`yourname${EMAIL_DOMAIN}`}
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                autoComplete="email"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label form-label--required" htmlFor="reg-uid">University ID</label>
              <input
                id="reg-uid"
                type="text"
                className={`form-input ${errors.university_id ? 'form-input--error' : ''}`}
                placeholder="e.g. 2024BTECH001"
                value={form.university_id}
                onChange={(e) => updateField('university_id', e.target.value)}
              />
              {errors.university_id && <span className="form-error">{errors.university_id}</span>}
            </div>

            <div className="form-group">
              <label className="form-label form-label--required">Gender</label>
              <div className="auth-gender-grid">
                {GENDER_OPTIONS.filter((g) => g.value !== 'any').map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`auth-gender-option ${form.gender === opt.value ? 'auth-gender-option--selected' : ''}`}
                    onClick={() => updateField('gender', opt.value)}
                  >
                    {opt.value === 'male' ? '♂️' : '♀️'} {opt.label}
                  </button>
                ))}
              </div>
              {errors.gender && <span className="form-error">{errors.gender}</span>}
            </div>

            <div className="form-group">
              <label className="form-label form-label--required" htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                type="password"
                className={`form-input ${errors.password ? 'form-input--error' : ''}`}
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                autoComplete="new-password"
              />
              {form.password && (
                <div className="password-strength">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`password-strength__bar ${strength >= level ? `password-strength__bar--${strengthLabels[level]}` : ''}`}
                    />
                  ))}
                </div>
              )}
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label className="form-label form-label--required" htmlFor="reg-confirm">Confirm Password</label>
              <input
                id="reg-confirm"
                type="password"
                className={`form-input ${errors.confirmPassword ? 'form-input--error' : ''}`}
                placeholder="Repeat your password"
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                autoComplete="new-password"
              />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--lg btn--full"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">Sign in</Link>
            </p>
          </div>
        </div>

        <p className="auth-tagline">
          Your JECRC University email ensures a safe community 🔒
        </p>
      </div>
    </div>
  );
}
