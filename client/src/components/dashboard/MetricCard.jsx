export default function MetricCard({ label, value }) {
  return (
    <article className="reference-metric">
      <h3>{label}</h3>
      <p>{value}</p>
    </article>
  )
}
