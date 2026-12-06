import { useEffect, useState } from 'react'
import { Bot, Send, Sparkles } from 'lucide-react'
import { aiApi, api } from '../api'

export default function AiChat() {
  const [message, setMessage] = useState('')
  const [answer, setAnswer] = useState('')
  const [tasks, setTasks] = useState([])
  const [selectedTaskId, setSelectedTaskId] = useState('')
  const [summary, setSummary] = useState('')
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isSummarizing, setIsSummarizing] = useState(false)

  useEffect(() => {
    let active = true
    api.get('/api/tasks')
      .then(({ data }) => {
        if (active) setTasks(data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Tasks could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [])

  async function sendMessage(event) {
    event.preventDefault()
    const trimmedMessage = message.trim()
    if (!trimmedMessage) return

    setError('')
    setIsSending(true)
    try {
      const { data } = await aiApi.chat(trimmedMessage)
      setAnswer(data.answer)
      setMessage('')
    } catch (requestError) {
      setError(requestError.message || 'The assistant could not answer right now.')
    } finally {
      setIsSending(false)
    }
  }

  async function summarizeTask(event) {
    event.preventDefault()
    if (!selectedTaskId) return

    setError('')
    setIsSummarizing(true)
    try {
      const { data } = await aiApi.summarizeTask(selectedTaskId)
      setSummary(data.summary)
    } catch (requestError) {
      setError(requestError.message || 'The task could not be summarized.')
    } finally {
      setIsSummarizing(false)
    }
  }

  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page ai-assistant">
        <div className="page-heading">
          <div>
            <span className="eyebrow"><span className="eyebrow-line" /> AI WORKSPACE</span>
            <h1>AI Assistant</h1>
            <p>Ask a question or create a concise summary of a task.</p>
          </div>
        </div>

        {error && <p className="form-alert" role="alert">{error}</p>}

        <div className="ai-assistant-grid">
          <section className="card ai-panel" aria-labelledby="ai-chat-title">
            <div className="ai-panel-heading">
              <span className="ai-icon"><Bot size={19} /></span>
              <div>
                <h2 id="ai-chat-title">Chat</h2>
                <p>AI requests are limited to 5 per minute.</p>
              </div>
            </div>
            <div className="ai-answer" aria-live="polite">
              {answer || 'Your response will appear here.'}
            </div>
            <form className="ai-form" onSubmit={sendMessage}>
              <label className="sr-only" htmlFor="ai-message">Message</label>
              <textarea
                id="ai-message"
                maxLength={2000}
                placeholder="Ask a question..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                required
              />
              <button className="button button-primary" type="submit" disabled={isSending || !message.trim()}>
                <Send size={15} /> {isSending ? 'Thinking...' : 'Send'}
              </button>
            </form>
          </section>

          <section className="card ai-panel" aria-labelledby="ai-summary-title">
            <div className="ai-panel-heading">
              <span className="ai-icon"><Sparkles size={19} /></span>
              <div>
                <h2 id="ai-summary-title">Task auto-summarizer</h2>
                <p>Only task text is sent to Gemini; attachments and profiles are excluded.</p>
              </div>
            </div>
            <form className="ai-form ai-summary-form" onSubmit={summarizeTask}>
              <label htmlFor="ai-task">Task</label>
              <select
                id="ai-task"
                value={selectedTaskId}
                onChange={(event) => {
                  setSelectedTaskId(event.target.value)
                  setSummary('')
                }}
                required
              >
                <option value="">Select a task</option>
                {tasks.map((task) => (
                  <option key={task._id} value={task._id}>{task.title}</option>
                ))}
              </select>
              <button className="button button-primary" type="submit" disabled={isSummarizing || !selectedTaskId}>
                <Sparkles size={15} /> {isSummarizing ? 'Summarizing...' : 'Summarize task'}
              </button>
            </form>
            <div className="ai-answer" aria-live="polite">
              {summary || (tasks.length ? 'The task summary will appear here.' : 'No tasks are available yet.')}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
