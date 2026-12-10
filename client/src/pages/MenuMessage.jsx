export default function MenuMessage({ title, message }) {
  return (
    <main className="dashboard-main">
      <section className="simple-message">
        <h1>{title}</h1>
        <p>{message}</p>
      </section>
    </main>
  )
}
