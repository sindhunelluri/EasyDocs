import { Link } from 'react-router-dom'

export function Logo({ light }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="EasyDocs home">
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="10" fill="#1D5FD1" />
        <path d="M12 8h11l7 7v15a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z" fill="#fff" />
        <path d="M23 8v5a2 2 0 0 0 2 2h5z" fill="#BFD4FF" />
        <rect x="16" y="21" width="8" height="7" rx="1.5" fill="#0B2A5B" />
        <path d="M17.8 21v-1.8a2.2 2.2 0 0 1 4.4 0V21" fill="none" stroke="#0B2A5B" strokeWidth="1.6" />
      </svg>
      <span className="logo-text">
        <span className="logo-name"><span className="logo-easy">Easy</span>Docs</span>
        <small>All Your Documents. One Easy Place.</small>
      </span>
    </Link>
  )
}

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Logo />
        <div className="nav-right">
          <Link to="/explore" className="btn btn-pill btn-outline">Explore EasyDocs</Link>
          <Link to="/login" className="btn btn-pill btn-primary">Login / Register</Link>
        </div>
      </div>
    </header>
  )
}