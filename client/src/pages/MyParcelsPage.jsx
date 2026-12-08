import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ParcelCard from '../components/ParcelCard'
import { useAuth } from '../context/useAuth'

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')
const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
]

export default function MyParcelsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(Boolean(token))
  const [error, setError] = useState('')
  const [cancelError, setCancelError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    if (!token) {
      return
    }

    let isCancelled = false

    const fetchParcels = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.status === 401) {
          if (!isCancelled) {
            logout()
            navigate('/', { replace: true })
          }
          return
        }

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const data = await response.json()
        const list = Array.isArray(data)
          ? data
          : data.parcels ?? data.data ?? []

        if (!isCancelled) {
          setParcels(list)
        }
      } catch {
        if (!isCancelled) {
          setError('Unable to load your parcels. Please try again.')
        }
      } finally {
        if (!isCancelled) {
          setLoading(false)
        }
      }
    }

    fetchParcels()

    return () => {
      isCancelled = true
    }
  }, [token, logout, navigate])

  const handleCancel = async (trackingId) => {
    const targetParcel = parcels.find((p) => p.trackingId === trackingId)
    if (!targetParcel?._id) {
      setCancelError('Unable to cancel parcel: missing parcel ID.')
      return
    }

    setCancelError('')

    try {
      const response = await fetch(
        `${API_BASE}/api/v1/parcels/${targetParcel._id}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => null)
        throw new Error(errData?.message || 'Unable to cancel parcel.')
      }

      const data = await response.json()
      const updatedParcel = data.parcel ?? data.data ?? data

      setParcels((prev) =>
        prev.map((parcel) =>
          parcel._id === targetParcel._id
            ? { ...parcel, ...updatedParcel }
            : parcel
        )
      )
    } catch (err) {
      setCancelError(err.message || 'Unable to cancel parcel.')
    }
  }

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter)

  return (
    <section className="page-section">
      <div className="page-header-row">
        <div>
          <h1>My Parcels</h1>
          <p className="subtitle">
            Track your booked shipments and manage active deliveries.
          </p>
        </div>
        <div className="toolbar-actions">
          <div className="filter-group">
            <label htmlFor="status-filter">Status</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <Link to="/book" className="btn-primary">
            Book New Parcel
          </Link>
        </div>
      </div>

      {loading && (
        <div className="card status-panel" role="status" aria-live="polite">
          <p>Loading your parcels…</p>
        </div>
      )}

      {!loading && error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {!loading && cancelError && (
        <div className="form-error" role="alert">
          {cancelError}
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card empty-state">
          <h2>
            {parcels.length === 0
              ? 'No parcels found'
              : 'No parcels match this status'}
          </h2>
          <p>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : `No shipments currently have status "${statusFilter}".`}
          </p>
          {parcels.length === 0 && (
            <Link to="/book" className="btn-secondary">
              Go to Book Parcel
            </Link>
          )}
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  )
}
