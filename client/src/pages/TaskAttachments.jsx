import { useEffect, useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { api } from '../api'

export default function TaskAttachments() {
  const [tasks, setTasks] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    api.get('/api/tasks')
      .then(({ data }) => {
        if (!Array.isArray(data)) throw new TypeError('The task list response was invalid.')
        if (active) setTasks(data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Task attachments could not be loaded.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [refreshKey])

  const attachments = useMemo(() => tasks.flatMap((task) => (
    Array.isArray(task.attachments)
      ? task.attachments.map((attachment) => ({ ...attachment, taskTitle: task.title }))
      : []
  )), [tasks])

  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page">
        <div className="page-heading page-heading-row">
          <div>
            <span className="eyebrow"><span className="eyebrow-line" /> TASK FILES</span>
            <h1>Task Attachments</h1>
            <p>Images uploaded to tasks are listed here.</p>
          </div>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => {
              setError('')
              setIsLoading(true)
              setRefreshKey((key) => key + 1)
            }}
            disabled={isLoading}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        <section className="card attachments-panel" aria-live="polite">
          {isLoading ? (
            <p>Loading task attachments...</p>
          ) : error ? (
            <p className="form-alert" role="alert">{error}</p>
          ) : attachments.length ? (
            <div className="attachments-grid">
              {attachments.map((attachment) => (
                <article className="attachment-card" key={attachment._id || attachment.url}>
                  <a href={attachment.imageUrl || attachment.url} target="_blank" rel="noreferrer">
                    <img
                      className="attachment-preview"
                      src={attachment.imageUrl || attachment.url}
                      alt={attachment.originalName || `Attachment for ${attachment.taskTitle}`}
                      loading="lazy"
                    />
                  </a>
                  <div className="attachment-caption">
                    <strong>{attachment.originalName || 'Task image'}</strong>
                    <span>{attachment.taskTitle}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p>No task images yet. Upload an image to a task using the Postman API, then refresh this page.</p>
          )}
        </section>
      </div>
    </main>
  )
}
