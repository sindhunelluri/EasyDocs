import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, UserRound, Mail, Phone, Lock, Languages } from 'lucide-react'
import { registerUser } from '../services/api'
import AuthLayout, { Field } from '../components/AuthLayout.jsx'

const languages = [
  ['en', 'English'], ['te', 'Telugu'], ['hi', 'Hindi'], ['ta', 'Tamil'], ['kn', 'Kannada'],
  ['ml', 'Malayalam'], ['bn', 'Bengali'], ['mr', 'Marathi'], ['gu', 'Gujarati'],
  ['pa', 'Punjabi'], ['or', 'Odia'], ['as', 'Assamese'], ['ur', 'Urdu'],
]

export default function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '', first_name: '', last_name: '', email: '', mobile_number: '',
    password: '', confirm_password: '', preferred_language: 'en',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await registerUser(formData)
      alert('Registration successful! Please login.')
      navigate('/login')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create Your EasyDocs Account"
      subtitle="Keep all your important documents in one secure place."
      footer={<>Already have an account? <Link to="/login">Login</Link></>}
    >
      {error && <div className="auth-error" role="alert">{error}</div>}
      <form onSubmit={handleSubmit}>
        <Field label="Username" icon={User} name="username" value={formData.username} onChange={handleChange}
          placeholder="Choose a username" autoComplete="username" required />

        <div className="auth-row">
          <Field label="First Name" icon={UserRound} name="first_name" value={formData.first_name}
            onChange={handleChange} autoComplete="given-name" required />
          <Field label="Last Name" icon={UserRound} name="last_name" value={formData.last_name}
            onChange={handleChange} autoComplete="family-name" required />
        </div>

        <Field label="Email Address" icon={Mail} type="email" name="email" value={formData.email}
          onChange={handleChange} placeholder="Enter your email" autoComplete="email" required />
        <Field label="Mobile Number" icon={Phone} type="tel" name="mobile_number" value={formData.mobile_number}
          onChange={handleChange} placeholder="Enter your mobile number" autoComplete="tel" required />

        <div className="field">
          <label htmlFor="preferred_language">Preferred Language</label>
          <div className="input-wrap">
            <Languages size={18} className="input-icon" aria-hidden="true" />
            <select id="preferred_language" name="preferred_language" value={formData.preferred_language} onChange={handleChange}>
              {languages.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>

        <div className="auth-row">
          <Field label="Password" icon={Lock} type="password" name="password" value={formData.password}
            onChange={handleChange} placeholder="Minimum 8 characters" minLength={8} autoComplete="new-password" required />
          <Field label="Confirm Password" icon={Lock} type="password" name="confirm_password" value={formData.confirm_password}
            onChange={handleChange} placeholder="Re-enter password" autoComplete="new-password" required />
        </div>

        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? <><span className="spinner" /> Creating Account...</> : 'Create Account'}
        </button>
      </form>
    </AuthLayout>
  )
}