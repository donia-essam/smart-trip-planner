import { mkdir, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'

const cities = ['Belém', 'Alfama', 'Baixa', 'Chiado', 'Graça', 'Bairro Alto', 'Cascais', 'Sintra', 'Cais do Sodré', 'Estrela', 'Príncipe Real', 'Parque das Nações']
const activities = ['Walk through', 'Visit', 'Explore', 'Coffee near', 'Lunch at', 'Sunset by', 'Browse', 'Take the tram to', 'Photo stop at', 'Dinner in']
const tags = ['Sightseeing', 'Food', 'Transit', 'Hotel', 'Activity', 'Shopping']
const start = new Date('2026-09-12T12:00:00')
const days = Array.from({ length: 13 }, (_, dayIndex) => {
  const date = new Date(start); date.setDate(start.getDate() + dayIndex)
  return { id: randomUUID(), title: dayIndex === 0 ? 'Arrival day' : `Day ${dayIndex + 1} · ${cities[dayIndex % cities.length]}`, date: date.toISOString().slice(0, 10), archived: false, version: 1, lastModifiedAt: new Date().toISOString(), activities: Array.from({ length: dayIndex < 12 ? 40 : 40 }, (_, i) => {
    const category = tags[(i + dayIndex) % tags.length]
    return { id: randomUUID(), title: `${activities[(i + dayIndex) % activities.length]} ${cities[(i * 3 + dayIndex) % cities.length]}`, notes: `A locally curated idea for ${cities[(i + dayIndex) % cities.length]}. Leave a little time to explore nearby streets.`, duration: [45, 60, 75, 90, 120, 150][(i * 2 + dayIndex) % 6], cost: [0, 8, 14, 22, 35, 48, 72][(i + dayIndex) % 7], tags: [category], version: 1, lastModifiedAt: new Date().toISOString() }
  }) }
})
const payload = { trip: { name: 'Lisbon, at your own pace', destination: 'Lisbon, Portugal', startDate: '2026-09-12', endDate: '2026-09-24', budget: 4200, currency: 'EUR' }, days }
await mkdir(new URL('../public/', import.meta.url), { recursive: true })
await writeFile(new URL('../public/seed-data.json', import.meta.url), JSON.stringify(payload))
console.log(`Wrote ${days.reduce((sum, day) => sum + day.activities.length, 0)} activities to public/seed-data.json`)
