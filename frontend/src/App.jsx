import { Routes, Route, useLocation } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import DashboardPage from './pages/DashboardPage';
import ListingsPage from './pages/ListingsPage';
import ListingDetailPage from './pages/ListingDetailPage';
import CreateListingPage from './pages/CreateListingPage';
import ProfilePage from './pages/ProfilePage';
import BrokersPage from './pages/BrokersPage';

export default function App() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const hideNavbar = ['/login', '/register'].includes(location.pathname) ||
    location.pathname.startsWith('/verify/');

  return (
    <>
      {/* Animated background orbs */}
      <div className="bg-orbs" aria-hidden="true">
        <div className="bg-orb bg-orb--1" />
        <div className="bg-orb bg-orb--2" />
        <div className="bg-orb bg-orb--3" />
      </div>

      {isAuthenticated && !hideNavbar && <Navbar />}
      <Toast />

      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify/:token" element={<VerifyEmailPage />} />

        {/* Protected */}
        <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/listings" element={<ProtectedRoute><ListingsPage /></ProtectedRoute>} />
        <Route path="/listings/new" element={<ProtectedRoute><CreateListingPage /></ProtectedRoute>} />
        <Route path="/listings/:id" element={<ProtectedRoute><ListingDetailPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/brokers" element={<ProtectedRoute><BrokersPage /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={
          <ProtectedRoute>
            <div className="page container text-center">
              <div className="empty-state">
                <div className="empty-state__icon">🔍</div>
                <h2 className="empty-state__title">Page Not Found</h2>
                <p className="empty-state__text">The page you&apos;re looking for doesn&apos;t exist.</p>
              </div>
            </div>
          </ProtectedRoute>
        } />
      </Routes>
    </>
  );
}
