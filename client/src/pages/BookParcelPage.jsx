import { useState } from 'react'

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [serviceType, setServiceType] = useState('standard')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const numericWeight = Number(weightKg)
  const hasValidWeight =
    weightKg !== '' && !Number.isNaN(numericWeight) && numericWeight > 0
  const baseCharge = hasValidWeight ? 50 + 20 * numericWeight : 0
  const estimatedCharge = hasValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!originHub.trim() || !destinationCity.trim() || !hasValidWeight) {
      setError('Please provide an origin hub, destination city, and positive weight.')
      setMessage('')
      return
    }

    if (numericWeight < 0.1 || numericWeight > 30) {
      setError('Parcel weight must be between 0.1 kg and 30 kg.')
      setMessage('')
      return
    }

    setError('')
    setMessage(
      `Booking details validated (${serviceType}, ${numericWeight} kg, estimated charge ₹${estimatedCharge}). Backend submission will be connected in Task 2.`
    )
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
            <input
              id="origin-hub"
              type="text"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
              placeholder="e.g., Ahmedabad Central Hub"
              required
            />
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
          {message && (
            <p className="form-success" role="status">
              {message}
            </p>
          )}

          <button type="submit" className="btn-primary">
            Book Parcel
          </button>
        </form>
      </div>
    </section>
  )
}
