import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock } from 'lucide-react'
import { loginUser } from '../services/api'
import AuthLayout, { Field } from '../components/AuthLayout.jsx'

export default function Login() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ identifier: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await loginUser(formData)
      const data = response.data
      sessionStorage.setItem('access_token', data.access)
      sessionStorage.setItem('refresh_token', data.refresh)
      sessionStorage.setItem('user', JSON.stringify(data.user))
      navigate('/get-started')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome Back!"
      subtitle="Login to access your EasyDocs account."
      footer={<>Don't have an account? <Link to="/register">Create Account</Link></>}
    >
      {error && <div className="auth-error" role="alert">{error}</div>}
      <form onSubmit={handleSubmit}>
        <Field label="Email or Mobile Number" icon={Mail} name="identifier" value={formData.identifier}
          onChange={handleChange} placeholder="Enter your email or mobile number" autoComplete="username" required />
        <Field label="Password" icon={Lock} type="password" name="password" value={formData.password}
          onChange={handleChange} placeholder="Enter your password" autoComplete="current-password" required />
        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? <><span className="spinner" /> Logging in...</> : 'Login'}
        </button>
      </form>
    </AuthLayout>
  )
}