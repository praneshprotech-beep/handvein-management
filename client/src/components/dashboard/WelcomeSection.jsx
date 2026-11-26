export default function WelcomeSection({ title, description }) {
  return (
    <>
      <h2>{title}</h2>
      <p className="reference-overview-description">{description}</p>
    </>
  )
}
