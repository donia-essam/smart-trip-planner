import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowDownToLine, Check, Sparkles, Wifi } from 'lucide-react'
import Header from './components/Header'
import Toolbar from './components/Toolbar'
import ItineraryBoard from './components/ItineraryBoard'
import ConfirmDialog from './components/ConfirmDialog'
import Toast from './components/Toast'
import { useTrip } from './context/TripProvider'
import { uid } from './utils/helpers'
const ActivityDetailModal = lazy(() => import('./components/ActivityDetailModal'))
const ConflictModal = lazy(() => import('./components/ConflictModal'))

function Loading() { return <div className="modal-panel loading-modal"><div className="skeleton-line"/><div className="skeleton-line short"/><div className="skeleton-line"/></div> }
function BudgetDialog({ trip, onClose, onSave }) {
  const [name, setName] = useState(trip?.name || '')
  const [destination, setDestination] = useState(trip?.destination || '')
  const [budget, setBudget] = useState(trip?.budget || 0)
  const [currency, setCurrency] = useState(trip?.currency || 'EUR')
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="budget-title"><div className="modal-head"><div><span className="eyebrow">MAKE IT YOURS</span><h2 id="budget-title">Trip settings</h2></div><button className="icon-button" onClick={onClose} aria-label="Close">×</button></div><form onSubmit={(e) => { e.preventDefault(); onSave({ name, destination, budget: Number(budget), currency }) }}><label className="field-label">Trip name<input value={name} onChange={(e) => setName(e.target.value)} required /></label><label className="field-label">Destination<input value={destination} onChange={(e) => setDestination(e.target.value)} required /></label><div className="field-two"><label className="field-label">Trip budget<input type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} /></label><label className="field-label">Currency<select value={currency} onChange={(e) => setCurrency(e.target.value)}><option value="EUR">EUR · Euro</option><option value="USD">USD · US Dollar</option><option value="EGP">EGP · Egyptian Pound</option></select></label></div><div className="modal-actions"><button type="button" className="button quiet" onClick={onClose}>Cancel</button><button className="button primary"><Check size={15}/> Save trip</button></div></form></section></div>
}
function SkeletonBoard() { return <div className="skeleton-board" aria-label="Loading your itinerary"><div className="skeleton-card"/><div className="skeleton-card"/><div className="skeleton-card"/></div> }
export default function App() {
  const { state, dispatch, commit, toast, resolveConflict, getDayOptions } = useTrip()
  const initial = new URLSearchParams(window.location.search)
  const [query, setQuery] = useState(initial.get('q') || '')
  const [tags, setTags] = useState(initial.getAll('tag'))
  const [selected, setSelected] = useState(null)
  const [addDayId, setAddDayId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [budgetOpen, setBudgetOpen] = useState(false)
  const activities = useMemo(() => state.days.filter((d) => !d.archived).reduce((sum, d) => sum + d.activities.length, 0), [state.days])
  const filteredActivities = useMemo(() => state.days.filter((d) => !d.archived).flatMap((d) => d.activities).filter((item) => {
    const matchesQuery = !query || `${item.title} ${item.notes} ${item.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())
    const matchesTags = !tags.length || tags.some((tag) => item.tags.includes(tag))
    return matchesQuery && matchesTags
  }).length, [state.days, query, tags])
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    query ? params.set('q', query) : params.delete('q')
    params.delete('tag'); tags.forEach((tag) => params.append('tag', tag))
    const suffix = params.toString()
    window.history.replaceState({}, '', `${window.location.pathname}${suffix ? `?${suffix}` : ''}${window.location.hash}`)
  }, [query, tags])
  useEffect(() => { const read = () => { const params = new URLSearchParams(window.location.search); setQuery(params.get('q') || ''); setTags(params.getAll('tag')) }; window.addEventListener('popstate', read); return () => window.removeEventListener('popstate', read) }, [])
  const addActivity = useCallback((dayId) => { const target = dayId || state.days.find((d) => !d.archived)?.id; if (target) { setAddDayId(target); setSelected({ mode: 'new' }) } else toast('Add a day before planning an activity.', 'error') }, [state.days, toast])
  const saveActivity = useCallback((form, targetDay) => {
    if (selected?.mode === 'new') commit({ type: 'ADD_ACTIVITY', dayId: targetDay, activity: { ...form, id: uid(), version: 1, lastModifiedAt: new Date().toISOString() } })
    else if (selected?.activity) {
      const oldDay = state.days.find((d) => d.activities.some((a) => a.id === selected.activity.id))
      if (oldDay?.id !== targetDay) commit({ type: 'MOVE_ACTIVITY', id: selected.activity.id, dayId: targetDay, index: state.days.find((d) => d.id === targetDay)?.activities.length || 0 })
      commit({ type: 'UPDATE_ACTIVITY', id: selected.activity.id, patch: form })
    }
    setSelected(null); toast('Your itinerary has been updated.')
  }, [selected, state.days, commit, toast])
  const addDay = useCallback(() => {
    const last = state.days.filter((d) => !d.archived).at(-1)
    const next = last ? new Date(`${last.date}T12:00:00`) : new Date()
    next.setDate(next.getDate() + (last ? 1 : 0))
    commit({ type: 'ADD_DAY', day: { id: uid(), title: `Day ${state.days.length + 1}`, date: next.toISOString().slice(0, 10), activities: [], archived: false, version: 1, lastModifiedAt: new Date().toISOString() } })
    toast('A new day is ready to plan.')
  }, [state.days, commit, toast])
  const loadDemo = useCallback(async () => { try { const response = await fetch('/seed-data.json'); if (!response.ok) throw new Error('Seed file not found'); const payload = await response.json(); dispatch({ type: 'HYDRATE', payload }); toast('Loaded the 520-activity performance dataset.') } catch { toast('Run npm run seed to create the demo dataset first.', 'error') } }, [dispatch, toast])
  const onKey = useCallback((e) => {
    const typing = e.target.matches('input, textarea, select, [contenteditable="true"]')
    const mod = e.metaKey || e.ctrlKey
    if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); document.querySelector('input[type="search"]')?.focus(); return }
    if (typing && !(mod && ['z', 'y'].includes(e.key.toLowerCase()))) return
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); dispatch({ type: e.shiftKey ? 'REDO' : 'UNDO' }) }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); dispatch({ type: 'REDO' }) }
    if (mod && e.key.toLowerCase() === 'n') { e.preventDefault(); addActivity() }
  }, [dispatch, addActivity])
  useEffect(() => { window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [onKey])
  const editActivity = useCallback((activity) => { const parent = state.days.find((day) => day.activities.some((item) => item.id === activity.id)); setAddDayId(parent?.id || null); setSelected({ mode: 'edit', activity }) }, [state.days])
  const moveActivity = useCallback((id, dayId, index) => { commit({ type: 'MOVE_ACTIVITY', id, dayId, index }); toast('Activity moved.') }, [commit, toast])
  const renameDay = useCallback((id, title) => commit({ type: 'UPDATE_DAY', id, patch: { title } }), [commit])
  const archiveDay = useCallback((id) => { commit({ type: 'ARCHIVE_DAY', id }); toast('Day archived.') }, [commit, toast])
  if (!state.hydrated || !state.trip) return <main className="app-shell"><Header onAdd={() => {}}/><div className="main-wrap"><div className="page-skeleton"><div className="skeleton-line short"/><div className="skeleton-line title"/><div className="skeleton-stats"><div/><div/><div/></div><SkeletonBoard/></div></div></main>
  return <main className="app-shell" id="top"><Header onAdd={() => addActivity()}/><div className="main-wrap"><Toolbar query={query} setQuery={setQuery} tags={tags} setTags={setTags} onBudget={() => setBudgetOpen(true)}/><div className="board-topline"><span><Sparkles size={14}/> Take the scenic route</span><div className="topline-actions"><span className="connection-indicator"><Wifi size={13}/> Available offline</span><button className="text-button" onClick={() => { const data = new Blob([JSON.stringify({ trip: state.trip, days: state.days }, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(data); const a = document.createElement('a'); a.href = url; a.download = 'wayfarer-trip.json'; a.click(); URL.revokeObjectURL(url) }}><ArrowDownToLine size={14}/> Export plan</button></div></div><p className="sr-only" aria-live="polite" aria-atomic="true">Showing {filteredActivities} of {activities} activities{query ? ` matching ${query}` : ''}{tags.length ? ` in ${tags.join(', ')}` : ''}.</p><ItineraryBoard days={state.days} currency={state.preferences.currency} getDayOptions={getDayOptions} query={query} tags={tags} onSeed={loadDemo} onAddDay={addDay} onAdd={addActivity} onEdit={editActivity} onDelete={setDeleteTarget} onMove={moveActivity} onRename={renameDay} onArchive={archiveDay}/><footer className="page-footer"><span>Made for the long way around <span className="footer-heart">✳</span></span><span>{activities} activities planned <i/> Saved on this device</span></footer></div>
    {selected && <Suspense fallback={<div className="modal-backdrop"><Loading/></div>}><ActivityDetailModal activity={selected.activity} dayId={addDayId || state.days.find((d) => d.activities.some((a) => a.id === selected.activity?.id))?.id} days={state.days} onClose={() => setSelected(null)} onSave={saveActivity}/></Suspense>}
    {deleteTarget && <ConfirmDialog title="Delete this activity?" message={`“${deleteTarget.title}” will be removed from your itinerary.`} onCancel={() => setDeleteTarget(null)} onConfirm={() => { commit({ type: 'DELETE_ACTIVITY', id: deleteTarget.id }); setDeleteTarget(null); toast('Activity deleted.') }}/>} 
    {budgetOpen && <BudgetDialog trip={state.trip} onClose={() => setBudgetOpen(false)} onSave={(patch) => { commit({ type: 'SET_TRIP', payload: patch }); localStorage.setItem('wayfarer-currency', patch.currency); dispatch({ type: 'SET_PREFERENCE', key: 'currency', value: patch.currency }); setBudgetOpen(false); toast('Trip settings saved.') }}/>} 
    {state.conflict && <Suspense fallback={<div className="modal-backdrop"><Loading/></div>}><ConflictModal conflict={state.conflict} onClose={() => dispatch({ type: 'CONFLICT', conflict: null })} onResolve={resolveConflict}/></Suspense>}
    <Toast/>
  </main>
}
