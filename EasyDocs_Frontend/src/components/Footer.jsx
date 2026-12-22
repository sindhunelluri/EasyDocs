import { Link } from 'react-router-dom'
import { Logo } from './Navbar.jsx'

export default function Footer() {
  return (
    <footer className="footer" id="site-footer">
      <div className="container footer-grid">
        <div><Logo light /></div>
        <nav aria-label="Quick links"><h4>Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/features">Features</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
          </ul>
        </nav>
        <nav aria-label="Explore"><h4>Explore</h4>
  <ul>
    <li><Link to="/explore/why">Why EasyDocs?</Link></li>
    <li><Link to="/explore/how">How It Works</Link></li>
    <li><Link to="/explore/family">Family Management</Link></li>
    <li><Link to="/explore/warranty">Warranty Reminders</Link></li>
    <li><Link to="/explore/access">Access Anywhere</Link></li>
  </ul>
</nav>
        <nav aria-label="Support"><h4>Support</h4>
          <ul>
            <li><Link to="/page/contact-us">Contact Us</Link></li>
            <li><Link to="/page/help-center">Help Center</Link></li>
          </ul>
        </nav>
        <nav aria-label="Legal"><h4>Legal</h4>
          <ul>
            <li><Link to="/page/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/page/terms-and-conditions">Terms and Conditions</Link></li>
          </ul>
        </nav>
      </div>
      <div className="container copy">
        © {new Date().getFullYear()} EasyDocs. All rights reserved.
        An independent document management platform, not affiliated with or endorsed by any government authority.
        </div>
    </footer>
  )
}