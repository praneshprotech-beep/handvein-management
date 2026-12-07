export default function VerificationHistory() {
  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page">
        <div className="page-heading">
          <div><h1>Activity history</h1><p>Verification attempts appear here when the backend audit endpoint is available.</p></div>
        </div>
        <section className="card history-empty-card">
          <h2>Verification history is not available yet</h2>
          <p>The existing API does not store verification attempts or expose a history endpoint. This screen intentionally avoids showing sample activity as if it were real.</p>
          <div className="history-requirement">Connect a scanner and add a backend verification/audit endpoint to enable this history.</div>
          <div className="history-empty-footer">No verification records returned by the backend</div>
        </section>
      </div>
    </main>
  )
}
