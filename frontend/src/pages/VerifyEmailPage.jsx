import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import Loader from '../components/Loader';
import './VerifyEmailPage.css';

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await api.get(`/auth/verify/${token}`);
        setStatus('success');
        setMessage(res.message || 'Email verified successfully!');
      } catch (err) {
        setStatus('error');
        setMessage(err.message || 'Verification failed. The link may be expired or invalid.');
      }
    };
    verify();
  }, [token]);

  if (status === 'loading') {
    return (
      <div className="verify-page">
        <Loader size="lg" />
        <p className="verify-text">Verifying your email...</p>
      </div>
    );
  }

  return (
    <div className="verify-page">
      <div className={`verify-card glass-card glass-card--static animate-scale-in ${status === 'success' ? 'verify-card--success' : 'verify-card--error'}`}>
        <div className="verify-icon">
          {status === 'success' ? '✅' : '❌'}
        </div>
        <h1 className="verify-title">
          {status === 'success' ? 'Email Verified!' : 'Verification Failed'}
        </h1>
        <p className="verify-message">{message}</p>
        <Link to="/login" className="btn btn--primary btn--lg">
          {status === 'success' ? 'Continue to Login' : 'Back to Login'}
        </Link>
      </div>
    </div>
  );
}
