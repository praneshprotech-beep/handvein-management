import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unexpected Hand Vein UI error.', error, errorInfo)
  }

  reloadPage = () => window.location.reload()

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-boundary-page" role="alert">
          <section className="error-boundary-card">
            <span className="error-boundary-code">Application error</span>
            <h1>We could not load this page.</h1>
            <p>Please try again. If the problem continues, refresh the application or contact the administrator.</p>
            <button type="button" onClick={this.reloadPage}>Reload application</button>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
