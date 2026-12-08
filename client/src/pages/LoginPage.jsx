import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function LoginPage() {
  const { token, role: activeRole, login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState('customer')
  const [error, setError] = useState('')

  if (token) {
    return (
      <Navigate
        to={activeRole === 'agent' ? '/agent' : '/my-parcels'}
        replace
      />
    )
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password.trim()) {
      setError('Please enter both email and password.')
      return
    }

    setError('')
    const displayName = trimmedEmail.split('@')[0] || 'SwiftParcel User'

    login({
      customer: {
        name: displayName,
        email: trimmedEmail,
        role: selectedRole,
      },
      token: 'task1-session-token',
      role: selectedRole,
    })

    navigate(selectedRole === 'agent' ? '/agent' : '/my-parcels')
  }

  return (
    <section className="page-section auth-page">
      <div className="card auth-card">
        <div className="page-header">
          <h1>Sign in to SwiftParcel</h1>
          <p className="subtitle">
            Access parcel booking, live tracking, and courier operations.
          </p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-role">Session role</label>
            <select
              id="login-role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="agent">Delivery Agent</option>
            </select>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary btn-full">
            Sign In
          </button>
        </form>
      </div>
    </section>
  )
}
