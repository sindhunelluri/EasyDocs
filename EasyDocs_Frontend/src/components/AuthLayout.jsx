import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, ShieldCheck, Users, BellRing } from 'lucide-react'
import { Logo } from './Navbar.jsx'

const points = [
  [ShieldCheck, 'Secure document storage', 'Private cloud storage with controlled access.'],
  [Users, 'Family spaces', 'Keep documents private or share them with selected members.'],
  [BellRing, 'Expiry reminders', 'Never miss a warranty, insurance or licence date.'],
]

export function Field({ label, icon: Icon, type = 'text', name, value, onChange, ...rest }) {
  const [show, setShow] = useState(false)
  const isPw = type === 'password'
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="input-wrap">
        <Icon size={18} className="input-icon" aria-hidden="true" />
        <input id={name} name={name} type={isPw && show ? 'text' : type} value={value} onChange={onChange} {...rest} />
        {isPw && (
          <button type="button" className="pw-toggle" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  )
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Logo light />
        <div className="auth-side-body">
          <h2>All Your Documents. One Easy Place.</h2>
          <p>Securely store, organize, access and share your important personal and family documents.</p>
          <ul>
            {points.map(([Icon, t, d]) => (
              <li key={t}><span><Icon size={20} /></span><div><b>{t}</b><small>{d}</small></div></li>
            ))}
          </ul>
        </div>
        <small className="auth-side-note">EasyDocs is an independent platform, not a government service.</small>
      </aside>

      <main className="auth-main">
        <Link to="/" className="auth-back"><ArrowLeft size={16} /> Back to home</Link>
        <div className="auth-card">
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
          <p className="auth-switch">{footer}</p>
        </div>
      </main>
    </div>
  )
}