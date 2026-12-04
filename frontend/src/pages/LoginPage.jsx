import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { showToast } from '../components/Toast';
import { APP_NAME, EMAIL_DOMAIN } from '../utils/constants';
import './AuthPages.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!form.email.endsWith(EMAIL_DOMAIN))
      errs.email = `Must be a ${EMAIL_DOMAIN} email`;
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      showToast('Welcome back! 🎉', 'success');
      navigate(from, { replace: true });
    } catch (err) {
      showToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true">
        <div className="auth-bg__orb auth-bg__orb--1" />
        <div className="auth-bg__orb auth-bg__orb--2" />
        <div className="auth-bg__orb auth-bg__orb--3" />
      </div>

      <div className="auth-container animate-fade-in-up">
        <div className="auth-card glass-card glass-card--static">
          <div className="auth-header">
            <h1 className="auth-logo">
              🏠 <span>Uni<span className="text-accent">Flat</span></span>
            </h1>
            <p className="auth-subtitle">Welcome back! Sign in to your account</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label form-label--required" htmlFor="login-email">
                University Email
              </label>
              <input
                id="login-email"
                type="email"
                className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                placeholder={`yourname${EMAIL_DOMAIN}`}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                autoComplete="email"
                aria-describedby={errors.email ? 'login-email-error' : undefined}
              />
              {errors.email && <span className="form-error" id="login-email-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label form-label--required" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className={`form-input ${errors.password ? 'form-input--error' : ''}`}
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="current-password"
                aria-describedby={errors.password ? 'login-password-error' : undefined}
              />
              {errors.password && <span className="form-error" id="login-password-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--lg btn--full"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Don&apos;t have an account?{' '}
              <Link to="/register" className="auth-link">Create one</Link>
            </p>
          </div>
        </div>

        <p className="auth-tagline">
          Find your perfect flatmate at JECRC University ✨
        </p>
      </div>
    </div>
  );
}
