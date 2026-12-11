export async function saveMutation(mutation) {
  const { _rollbackSnapshot, ...payload } = mutation
  const response = await fetch('/api/mutations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
  const body = await response.json()
  if (!response.ok) { const error = new Error(body.message || 'Could not sync your change.'); error.status = response.status; error.server = body.server; throw error }
  return body
}
