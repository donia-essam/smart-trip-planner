const stamp = (entity) => ({ ...entity, version: (entity.version || 0) + 1, lastModifiedAt: new Date().toISOString() })
export const initialState = { trip: null, days: [], hydrated: false, pending: [], toast: null, conflict: null, history: [], future: [], syncError: false, preferences: { currency: 'EUR' } }
function snapshot(state) { return { ...state, history: [...state.history.slice(-29), { trip: state.trip, days: state.days }], future: [] } }
export function tripReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE': return { ...state, trip: action.payload?.trip, days: action.payload?.days || [], pending: action.payload?.pending || [], hydrated: true }
    case 'RESTORE': return { ...state, trip: action.snapshot.trip, days: action.snapshot.days, pending: state.pending.filter((m) => m.id !== action.mutationId), syncError: false }
    case 'SET_HYDRATED': return { ...state, hydrated: true }
    case 'SET_TRIP': return { ...snapshot(state), trip: { ...state.trip, ...action.payload } }
    case 'ADD_DAY': return { ...snapshot(state), days: [...state.days, action.day] }
    case 'UPDATE_DAY': return { ...snapshot(state), days: state.days.map((d) => d.id === action.id ? stamp({ ...d, ...action.patch }) : d) }
    case 'ARCHIVE_DAY': return { ...snapshot(state), days: state.days.map((d) => d.id === action.id ? stamp({ ...d, archived: !d.archived }) : d) }
    case 'ADD_ACTIVITY': return { ...snapshot(state), days: state.days.map((d) => d.id === action.dayId ? stamp({ ...d, activities: [...d.activities, action.activity] }) : d) }
    case 'UPDATE_ACTIVITY': return { ...snapshot(state), days: state.days.map((d) => d.activities.some((a) => a.id === action.id) ? stamp({ ...d, activities: d.activities.map((a) => a.id === action.id ? stamp({ ...a, ...action.patch }) : a) }) : d) }
    case 'DELETE_ACTIVITY': return { ...snapshot(state), days: state.days.map((d) => d.activities.some((a) => a.id === action.id) ? stamp({ ...d, activities: d.activities.filter((a) => a.id !== action.id) }) : d) }
    case 'MOVE_ACTIVITY': {
      const source = state.days.find((d) => d.activities.some((a) => a.id === action.id))
      if (!source) return state
      const activity = source.activities.find((a) => a.id === action.id)
      const sourceIndex = source.activities.findIndex((a) => a.id === action.id)
      return { ...snapshot(state), days: state.days.map((d) => {
        if (d.id === source.id && d.id === action.dayId) { const list = d.activities.filter((a) => a.id !== action.id); const targetIndex = action.index > sourceIndex ? action.index - 1 : action.index; list.splice(Math.max(0, Math.min(targetIndex, list.length)), 0, stamp(activity)); return stamp({ ...d, activities: list }) }
        if (d.id === source.id) return stamp({ ...d, activities: d.activities.filter((a) => a.id !== action.id) })
        if (d.id === action.dayId) { const list = [...d.activities]; list.splice(Math.max(0, Math.min(action.index, list.length)), 0, stamp(activity)); return stamp({ ...d, activities: list }) }
        return d
      }) }
    }
    case 'QUEUE': return { ...state, pending: [...state.pending, action.mutation] }
    case 'DEQUEUE': return { ...state, pending: state.pending.filter((m) => m.id !== action.id) }
    case 'TOAST': return { ...state, toast: action.toast }
    case 'CONFLICT': return { ...state, conflict: action.conflict }
    case 'SYNC_ERROR': return { ...state, syncError: action.value }
    case 'SET_MOCK_FAILURE': return { ...state, mockFailure: action.value }
    case 'SET_PREFERENCE': return { ...state, preferences: { ...state.preferences, [action.key]: action.value } }
    case 'RESOLVE_SERVER': return { ...state, days: state.days.map((d) => d.id === action.server.id ? action.server : d), conflict: null }
    case 'UNDO': { const previous = state.history.at(-1); return previous ? { ...state, ...previous, history: state.history.slice(0, -1), future: [...state.future, { trip: state.trip, days: state.days }] } : state }
    case 'REDO': { const next = state.future.at(-1); return next ? { ...state, ...next, future: state.future.slice(0, -1), history: [...state.history, { trip: state.trip, days: state.days }] } : state }
    default: return state
  }
}
