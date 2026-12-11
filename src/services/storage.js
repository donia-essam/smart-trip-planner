const KEY = 'wayfarer-trip-v1'
export async function loadTrip() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null } }
export async function saveTrip(state) { try { localStorage.setItem(KEY, JSON.stringify({ trip: state.trip, days: state.days, pending: state.pending })) } catch (error) { console.error('Could not save trip locally', error) } }
