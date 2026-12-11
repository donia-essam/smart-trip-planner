import { useEffect } from 'react'
import { Check, CircleAlert, X } from 'lucide-react'
import { useTrip } from '../context/TripProvider'
export default function Toast() {
  const { state, dispatch } = useTrip()
  useEffect(() => { if (!state.toast) return; const timer = setTimeout(() => dispatch({ type: 'TOAST', toast: null }), 4200); return () => clearTimeout(timer) }, [state.toast, dispatch])
  if (!state.toast) return null
  const Icon = state.toast.tone === 'error' ? CircleAlert : Check
  return <div className={`toast ${state.toast.tone}`} role="status"><Icon size={17} />{state.toast.message}<button aria-label="Dismiss notification" onClick={() => dispatch({ type: 'TOAST', toast: null })}><X size={16} /></button></div>
}
