import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(
  /\/$/,
  ''
)

export default function LoginPage() {
  const { token, role: activeRole, login } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState('login')
  const [selectedRole, setSelectedRole] = useState('customer')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  if (token) {
    return (
      <Navigate
        to={activeRole === 'agent' ? '/agent' : '/my-parcels'}
        replace
      />
    )
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    setSuccessMsg('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password.trim()) {
      setError('Please enter both email and password.')
      return
    }

    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.')
      return
    }

    setSubmitting(true)
    setError('')
    setSuccessMsg('')

    try {
      if (mode === 'register') {
        const regRes = await fetch(`${API_BASE}/api/v1/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: trimmedEmail,
            password,
            phone: phone.trim(),
          }),
        })
        const regData = await regRes.json().catch(() => ({}))
        if (!regRes.ok) {
          throw new Error(regData.message || 'Registration failed.')
        }

        setMode('login')
        setSelectedRole('customer')
        setSuccessMsg(
          'Customer account registered! Please sign in with your password.'
        )
        return
      }

      const response = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.message || 'Invalid email or password.')
      }

      const resolvedRole = data.role ?? data.customer?.role ?? 'customer'

      if (
        selectedRole === 'agent' &&
        resolvedRole !== 'agent' &&
        resolvedRole !== 'admin'
      ) {
        throw new Error(
          'This account does not have Admin / Agent privileges. Select Customer to sign in.'
        )
      }

      login({
        customer: data.customer,
        token: data.token,
        role: resolvedRole,
      })

      navigate(selectedRole === 'agent' ? '/agent' : '/my-parcels')
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot reach the SwiftParcel backend server. Ensure the backend is running on port 5000.'
          : err.message || 'Authentication failed.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section auth-page">
      <div className="card auth-card">
        <div className="page-header">
          <h1>
            {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create Customer Account'}
          </h1>
          <p className="subtitle">
            Access parcel booking, live tracking, and courier operations.
          </p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={mode === 'register' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => switchMode('register')}
          >
            Register
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="auth-role">Role</label>
            <select
              id="auth-role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="agent">Admin / Agent</option>
            </select>
            {mode === 'register' && (
              <span className="field-hint">
                Public registration always assigns the Customer role.
              </span>
            )}
          </div>

          {mode === 'register' && (
            <>
              <div className="form-field">
                <label htmlFor="register-name">Full name</label>
                <input
                  id="register-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Tulsi Dhameliya"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="register-phone">Phone (optional)</label>
                <input
                  id="register-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., 9876543210"
                />
              </div>
            </>
          )}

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
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {successMsg && (
            <p className="form-success" role="status">
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary btn-full"
            disabled={submitting}
          >
            {submitting
              ? mode === 'login'
                ? 'Signing in…'
                : 'Registering…'
              : mode === 'login'
                ? 'Sign In'
                : 'Register'}
          </button>
        </form>
      </div>
    </section>
  )
}
