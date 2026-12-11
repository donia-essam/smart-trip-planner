import { Component } from 'react'
import { RefreshCw } from 'lucide-react'
export default class ErrorBoundary extends Component {
  state = { error: false }
  static getDerivedStateFromError() { return { error: true } }
  render() { if (this.state.error) return <main className="error-screen"><div><span className="eyebrow">A small detour</span><h1>Something went wrong.</h1><p>Your trip is saved on this device. Refresh the planner to pick up where you left off.</p><button className="button primary" onClick={() => window.location.reload()}><RefreshCw size={16} /> Reload planner</button></div></main>; return this.props.children }
}
