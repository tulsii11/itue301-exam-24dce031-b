import { useState } from 'react'
import { Link } from 'react-router-dom'
import ParcelCard from '../components/ParcelCard'

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([])

  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
    )
  }

  return (
    <section className="page-section">
      <div className="page-header-row">
        <div>
          <h1>My Parcels</h1>
          <p className="subtitle">
            Track your booked shipments and manage active deliveries.
          </p>
        </div>
        <Link to="/book" className="btn-primary">
          Book New Parcel
        </Link>
      </div>

      {parcels.length === 0 ? (
        <div className="card empty-state">
          <h2>No parcels loaded</h2>
          <p>
            Your booked parcels will appear here once connected to the backend
            API in Task 2.
          </p>
          <Link to="/book" className="btn-secondary">
            Go to Book Parcel
          </Link>
        </div>
      ) : (
        <div className="parcel-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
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
