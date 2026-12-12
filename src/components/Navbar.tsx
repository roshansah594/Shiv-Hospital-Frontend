import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, Phone, Clock, AlertTriangle, LockKeyhole } from 'lucide-react'
import './Navbar.css'

const navLinks = [
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
  { to: '/find-a-doctor', label: 'Find a Doctor' },
  { to: '/services', label: 'Services' },
  { to: '/appointments', label: 'Appointments' },
  { to: '/locations', label: 'Locations' },
  { to: '/patient-portal', label: 'Patient Portal' },
  { to: '/admin', label: 'Admin', secure: true },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {/* Top emergency bar */}
      <div className="top-bar">
        <div className="container top-bar-inner">
          <span className="top-bar-item">
            <Phone size={13} />
            <strong>Emergency:</strong> +977-9111111111
          </span>
          <span className="top-bar-item">
            <Clock size={13} />
            Sun–Fri 8am–6pm · Urgent Care 24/7
          </span>
        </div>
      </div>

      {/* Main nav */}
      <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar-inner">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <div className="logo-icon">
              <img src="/my-logo.png" alt="Shiv Hospital Pvt.Ltd." />
            </div>
            <div>
              <div className="logo-name">Shiv Hospital</div>
              <div className="logo-sub">Pvt.Ltd.</div>
            </div>
          </Link>

          {/* Desktop nav links */}
          <ul className="navbar-links">
            {navLinks.map(link => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
                >
                  {link.secure && <LockKeyhole size={14} aria-label="Secure admin area" />}
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* ER button */}
          <button
            className="btn btn-orange btn-sm er-btn"
            onClick={() => navigate('/emergency')}
          >
            <AlertTriangle size={14} />
            Emergency/ER Wait Times
          </button>

          {/* Mobile hamburger */}
          <button
            className="hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <div className="mobile-menu">
            {navLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-link--active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {link.secure && <LockKeyhole size={14} aria-label="Secure admin area" />}
                {link.label}
              </NavLink>
            ))}
            <button
              className="btn btn-orange btn-sm"
              style={{ margin: '12px 16px 8px' }}
              onClick={() => { setMenuOpen(false); navigate('/emergency') }}
            >
              <AlertTriangle size={14} />
              Emergency/ER Wait Times
            </button>
          </div>
        )}
      </nav>
    </>
  )
}
