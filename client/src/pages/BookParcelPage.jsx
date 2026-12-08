import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

export default function BookParcelPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  const [hubs, setHubs] = useState([])
  const [originHubId, setOriginHubId] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [serviceType, setServiceType] = useState('standard')
  const [submitting, setSubmitting] = useState(false)
  const [bookedTrackingId, setBookedTrackingId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let isCancelled = false

    const loadHubs = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/v1/hubs`)
        if (!response.ok) return
        const data = await response.json()
        const list = Array.isArray(data) ? data : data.hubs ?? data.data ?? []
        if (!isCancelled && list.length > 0) {
          setHubs(list)
          const defaultHub =
            list.find((hub) => hub.isOperational !== false) || list[0]
          setOriginHubId((current) => current || defaultHub._id || '')
        }
      } catch {
        // Fallback to manual originHubId input when hubs API is unavailable
      }
    }

    loadHubs()

    return () => {
      isCancelled = true
    }
  }, [])

  const numericWeight = Number(weightKg)
  const hasValidWeight =
    weightKg !== '' && !Number.isNaN(numericWeight) && numericWeight > 0
  const baseCharge = hasValidWeight ? 50 + 20 * numericWeight : 0
  const estimatedCharge = hasValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!originHubId.trim() || !destinationCity.trim() || !hasValidWeight) {
      setError('Please provide an origin hub, destination city, and positive weight.')
      setBookedTrackingId('')
      return
    }

    if (numericWeight < 0.1 || numericWeight > 30) {
      setError('Parcel weight must be between 0.1 kg and 30 kg.')
      setBookedTrackingId('')
      return
    }

    setSubmitting(true)
    setError('')
    setBookedTrackingId('')

    try {
      const response = await fetch(`${API_BASE}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId: originHubId.trim(),
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        }),
      })

      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.message || 'Unable to book parcel. Please try again.')
      }

      const trackingId =
        data.trackingId ?? data.parcel?.trackingId ?? data.data?.trackingId ?? ''

      setBookedTrackingId(trackingId)
      setDestinationCity('')
      setWeightKg('')
      setServiceType('standard')
    } catch (err) {
      setError(err.message || 'Unable to book parcel. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="card form-card">
        <div className="page-header">
          <h1>Book a Parcel</h1>
          <p className="subtitle">
            Enter shipment details to preview your estimated courier charge.
          </p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="origin-hub">Origin Hub</label>
            {hubs.length > 0 ? (
              <select
                id="origin-hub"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                required
              >
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city}
                    {hub.isOperational === false ? ' (Unavailable)' : ''}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="origin-hub"
                type="text"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                placeholder="Enter Origin Hub ID"
                required
              />
            )}
          </div>

          <div className="form-field">
            <label htmlFor="destination-city">Destination City</label>
            <input
              id="destination-city"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g., Surat"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="weight-kg">Weight (kg)</label>
              <input
                id="weight-kg"
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g., 2.5"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="service-type">Service Type</label>
              <select
                id="service-type"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5×)</option>
              </select>
            </div>
          </div>

          <div className="estimate-box" aria-live="polite">
            <span className="estimate-label">Live Fare Preview</span>
            <p className="estimate-value">Estimated charge: ₹{estimatedCharge}</p>
            <p className="estimate-formula">
              Base: ₹50 + ₹20/kg · Express: 1.5× base (rounded to nearest rupee)
            </p>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {bookedTrackingId && (
            <p className="form-success" role="status">
              Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
            </p>
          )}

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Booking…' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </section>
  )
}
