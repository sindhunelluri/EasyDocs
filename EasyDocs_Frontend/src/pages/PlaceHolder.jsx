import { Link, useParams } from 'react-router-dom'
import { Logo } from '../components/Navbar.jsx'
export default function Placeholder({ title }) {
  const { slug } = useParams()
  const name = title || (slug || 'Page').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  return (
    <div className="placeholder">
      <Logo />
      <h1>{name}</h1>
      <p>This page is under development and will be connected soon.</p>
      <Link className="btn btn-primary" to="/">Back to home</Link>
    </div>
  )
}
