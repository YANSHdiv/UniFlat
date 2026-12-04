import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import Avatar from './Avatar';
import ThemeToggle from './ThemeToggle';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/', label: 'Dashboard', icon: '🏠' },
    { to: '/listings', label: 'Listings', icon: '🏘️' },
    { to: '/brokers', label: 'Brokers', icon: '🤝' },
  ];

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="navbar__inner container">
        {/* Logo */}
        <Link to="/" className="navbar__logo" aria-label="UniFlat home">
          <span className="navbar__logo-icon">🏠</span>
          <span className="navbar__logo-text">Uni<span className="text-accent">Flat</span></span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="navbar__links" role="menubar">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
              role="menuitem"
            >
              <span className="navbar__link-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Right side */}
        <div className="navbar__right">
          <ThemeToggle />

          <Link to="/listings/new" className="btn btn--primary btn--sm navbar__cta" aria-label="Create new listing">
            <span>＋</span> Post
          </Link>

          {/* User dropdown */}
          <div className="navbar__user" ref={dropdownRef}>
            <button
              className="navbar__avatar-btn"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              aria-label="User menu"
            >
              <Avatar name={user?.full_name} size={36} />
            </button>

            {dropdownOpen && (
              <div className="navbar__dropdown animate-fade-in-down" role="menu">
                <div className="navbar__dropdown-header">
                  <p className="navbar__dropdown-name">{user?.full_name}</p>
                  <p className="navbar__dropdown-email">{user?.email}</p>
                </div>
                <div className="navbar__dropdown-divider" />
                <Link
                  to="/profile"
                  className="navbar__dropdown-item"
                  role="menuitem"
                  onClick={() => setDropdownOpen(false)}
                >
                  👤 Profile
                </Link>
                <Link
                  to="/listings"
                  className="navbar__dropdown-item"
                  role="menuitem"
                  onClick={() => setDropdownOpen(false)}
                >
                  📋 My Listings
                </Link>
                <div className="navbar__dropdown-divider" />
                <button
                  className="navbar__dropdown-item navbar__dropdown-item--danger"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile hamburger */}
        <button
          className={`navbar__hamburger ${menuOpen ? 'navbar__hamburger--open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="navbar__mobile animate-fade-in-down" role="menu">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
              }
              role="menuitem"
              onClick={() => setMenuOpen(false)}
            >
              <span>{link.icon}</span> {link.label}
            </NavLink>
          ))}
          <div className="navbar__dropdown-divider" />
          <Link to="/listings/new" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>
            ＋ Post Listing
          </Link>
          <Link to="/profile" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>
            👤 Profile
          </Link>
          <button className="navbar__mobile-link navbar__dropdown-item--danger" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      )}
    </nav>
  );
}
