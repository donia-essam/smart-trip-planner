import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { initialState, tripReducer } from './tripReducer'
import { seedTrip, uid } from '../utils/helpers'
import { loadTrip, saveTrip } from '../services/storage'
import { saveMutation } from '../services/api'
import { mockOptions } from '../mocks/handlers'

const TripContext = createContext(null)
export const useTrip = () => useContext(TripContext)
export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState)
  const stateRef = useRef(state)
  stateRef.current = state
  useEffect(() => { let active = true; loadTrip().then((saved) => { if (active) dispatch({ type: 'HYDRATE', payload: saved || seedTrip() }) }); return () => { active = false } }, [])
  useEffect(() => { const currency = localStorage.getItem('wayfarer-currency'); const theme = localStorage.getItem('wayfarer-theme'); if (currency) dispatch({ type: 'SET_PREFERENCE', key: 'currency', value: currency }); if (theme) dispatch({ type: 'SET_PREFERENCE', key: 'theme', value: theme }) }, [])
  useEffect(() => { if (state.hydrated) saveTrip(state) }, [state, state.hydrated])
  const toast = useCallback((message, tone = 'success') => { dispatch({ type: 'TOAST', toast: { id: uid(), message, tone } }) }, [])
  const sync = useCallback(async (mutation) => {
    const snapshot = { trip: stateRef.current.trip, days: stateRef.current.days }
    const id = uid()
    const queued = { ...mutation, id, createdAt: new Date().toISOString(), _rollbackSnapshot: snapshot }
    if (!navigator.onLine) { dispatch({ type: 'QUEUE', mutation: queued }); dispatch({ type: 'SYNC_ERROR', value: false }); return }
    const relevantDay = () => stateRef.current.days.find((d) => d.id === mutation.dayId || d.id === mutation.id || d.activities.some((a) => a.id === mutation.id))
    dispatch({ type: 'QUEUE', mutation: queued })
    try { await saveMutation({ ...queued, serverVersion: relevantDay() }); dispatch({ type: 'DEQUEUE', id }); dispatch({ type: 'SYNC_ERROR', value: false }) }
    catch (error) {
      if (error.status === 409) { dispatch({ type: 'DEQUEUE', id }); mockOptions.failure = 'none'; dispatch({ type: 'SET_MOCK_FAILURE', value: 'none' }); dispatch({ type: 'CONFLICT', conflict: { mutation: queued, local: relevantDay(), server: error.server || null } }); return }
      if (error.status === 500) { dispatch({ type: 'RESTORE', snapshot, mutationId: id }); mockOptions.failure = 'none'; dispatch({ type: 'SET_MOCK_FAILURE', value: 'none' }); toast(error.message, 'error') }
      else { dispatch({ type: 'SYNC_ERROR', value: true }) }
    }
  }, [toast])
  const commit = useCallback((action, mutation = action) => { dispatch(action); sync({ type: action.type, ...mutation }) }, [sync])
  const flush = useCallback(async () => { if (!navigator.onLine) return; const queued = [...stateRef.current.pending]; for (const item of queued) { try { await saveMutation(item); dispatch({ type: 'DEQUEUE', id: item.id }) } catch (error) { if (error.status === 500 && item._rollbackSnapshot) { dispatch({ type: 'RESTORE', snapshot: item._rollbackSnapshot, mutationId: item.id }); mockOptions.failure = 'none'; dispatch({ type: 'SET_MOCK_FAILURE', value: 'none' }); toast(error.message, 'error') } else if (error.status === 409) { dispatch({ type: 'DEQUEUE', id: item.id }); mockOptions.failure = 'none'; dispatch({ type: 'SET_MOCK_FAILURE', value: 'none' }); dispatch({ type: 'CONFLICT', conflict: { mutation: item, local: stateRef.current.days.find((d) => d.id === item.dayId || d.id === item.id || d.activities.some((a) => a.id === item.id)), server: error.server || null } }) } break } } }, [toast])
  const getDayOptions = useCallback(() => stateRef.current.days.map(({ id, title, archived }) => ({ id, title, archived })), [])
  useEffect(() => { const online = () => flush(); window.addEventListener('online', online); const timer = window.setInterval(flush, 45000); return () => { window.removeEventListener('online', online); window.clearInterval(timer) } }, [flush])
  const resolveConflict = useCallback((choice) => { const conflict = stateRef.current.conflict; if (!conflict) return; if (choice === 'server' && conflict.server) dispatch({ type: 'RESOLVE_SERVER', server: conflict.server }); else if (conflict.server) sync({ ...conflict.mutation, serverVersion: conflict.server }); dispatch({ type: 'CONFLICT', conflict: null }) }, [sync])
  const value = useMemo(() => ({ state, dispatch, commit, toast, flush, resolveConflict, getDayOptions, mockOptions }), [state, commit, toast, flush, resolveConflict, getDayOptions])
  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}
