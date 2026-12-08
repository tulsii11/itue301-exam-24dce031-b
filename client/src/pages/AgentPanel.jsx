export default function AgentPanel() {
  return (
    <section className="page-section">
      <div className="card">
        <div className="page-header">
          <h1>Delivery Agent Panel</h1>
          <p className="subtitle">
            Restricted operations workspace for authorized delivery agents.
          </p>
        </div>

        <div className="placeholder-box">
          <h2>Parcel Status Management</h2>
          <p>
            Agent status update controls (booked → in-transit →
            out-for-delivery → delivered) and hub operational toggles will be
            connected here.
          </p>
        </div>
      </div>
    </section>
  )
}
