import { http, HttpResponse, delay } from 'msw'
export const mockOptions = { latency: 650, failure: 'none' }
const serverWrites = new Map()
export const handlers = [http.post('/api/mutations', async ({ request }) => {
  await delay(mockOptions.latency)
  const mutation = await request.json()
  if (mockOptions.failure === '500') return HttpResponse.json({ message: 'The change could not be saved. Your local plan is still available.' }, { status: 500 })
  if (mockOptions.failure === '409') {
    const server = mutation.serverVersion ? { ...mutation.serverVersion, activities: mutation.serverVersion.activities?.map((activity, index) => index === 0 ? { ...activity, cost: Number(activity.cost || 0) + 10, version: (activity.version || 0) + 1, lastModifiedAt: new Date().toISOString() } : activity), version: (mutation.serverVersion.version || 0) + 1, lastModifiedAt: new Date().toISOString() } : null
    return HttpResponse.json({ message: 'A newer version exists on the server.', server }, { status: 409 })
  }
  const key = mutation.serverVersion?.id || mutation.dayId || mutation.id || 'trip'
  const incomingAt = Date.parse(mutation.createdAt || new Date().toISOString())
  const current = serverWrites.get(key)
  if (!current || incomingAt >= current.modifiedAt) serverWrites.set(key, { modifiedAt: incomingAt, version: Math.max(current?.version || 0, mutation.serverVersion?.version || 0) + 1, mutation })
  const accepted = serverWrites.get(key)
  return HttpResponse.json({ ok: true, id: mutation.id, version: accepted.version, policy: 'last-write-wins', applied: accepted.modifiedAt === incomingAt, savedAt: new Date().toISOString() })
})]
