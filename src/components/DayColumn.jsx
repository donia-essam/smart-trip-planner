import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Clock3, MoreHorizontal, Plus, Sparkles } from 'lucide-react'
import ActivityCard from './ActivityCard'
import InlineEditor from './InlineEditor'
import { formatDate, formatDuration, money, totalCost, totalMinutes } from '../utils/helpers'
function DayColumn({ day, currency, getDayOptions, query, tags, onAdd, onEdit, onDelete, onMove, onRename, onArchive }) {
  const [dragOver, setDragOver] = useState(false)
  const [scrollTop, setScrollTop] = useState(0)
  const listRef = useRef(null)
  const activities = useMemo(() => day.activities.filter((a) => (!query || `${a.title} ${a.notes} ${a.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())) && (!tags.length || tags.some((t) => a.tags.includes(t)))), [day.activities, query, tags])
  const duration = totalMinutes(day.activities)
  const symbol = { EUR: '€', USD: '$', EGP: 'L.E.' }[currency || 'EUR']
  const drop = useCallback((e, index = day.activities.length) => { try { const data = JSON.parse(e.dataTransfer.getData('text/plain')); if (data.id) onMove(data.id, day.id, index) } catch { /* ignore non-activity drops */ } setDragOver(false) }, [day.id, day.activities.length, onMove])
  const cardDrop = useCallback((e, index) => drop(e, index), [drop])
  useEffect(() => { if (listRef.current) listRef.current.scrollTop = 0; setScrollTop(0) }, [query, tags])
  const virtual = activities.length > 30
  const rowHeight = 140
  const windowHeight = 520
  const start = virtual ? Math.max(0, Math.floor(scrollTop / rowHeight) - 2) : 0
  const end = virtual ? Math.min(activities.length, start + Math.ceil(windowHeight / rowHeight) + 4) : activities.length
  return <section className={`day-column ${dragOver ? 'drag-over' : ''}`} onDragEnter={(e) => { e.preventDefault(); setDragOver(true) }} onDragOver={(e) => e.preventDefault()} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(false) }} onDrop={(e) => drop(e)} aria-label={`${day.title} itinerary column`}>
    <div className="day-heading"><div className="day-title-row"><span className="day-index">{String(new Date(`${day.date}T12:00:00`).getDate()).padStart(2, '0')}</span><div><InlineEditor value={day.title} onSave={(title) => onRename(day.id, title)} className="day-title"/><span className="day-date">{formatDate(day.date)} <i>·</i> {day.activities.length} {day.activities.length === 1 ? 'activity' : 'activities'}</span></div><button className="day-menu" aria-label={`Archive ${day.title}`} title="Archive day" onClick={() => onArchive(day.id)}><MoreHorizontal size={17} /></button></div><div className="day-totals"><span><Clock3 size={13} />{formatDuration(duration)}</span><b>{money(totalCost(day.activities), symbol)}</b></div>{duration > 720 && <div className="overpacked" role="status">⚠ Overpacked day · over 12 hours</div>}</div>
    <div className={virtual ? 'activity-list virtual-list' : 'activity-list'} ref={listRef} style={virtual ? { height: windowHeight } : undefined} onScroll={virtual ? (e) => setScrollTop(e.currentTarget.scrollTop) : undefined}>{virtual && <div className="virtual-inner" style={{ height: activities.length * rowHeight }}>{activities.slice(start, end).map((a, filteredIndex) => { const index = day.activities.findIndex((item) => item.id === a.id); return <div className="virtual-row" key={a.id} style={{ top: filteredIndex * rowHeight, height: rowHeight }}><ActivityCard activity={a} index={index} dayId={day.id} getDayOptions={getDayOptions} currency={currency} onEdit={onEdit} onDelete={onDelete} onDrop={cardDrop} onMove={onMove} /></div> })}</div>}{!virtual && activities.map((a) => { const index = day.activities.findIndex((item) => item.id === a.id); return <ActivityCard key={a.id} activity={a} index={index} dayId={day.id} getDayOptions={getDayOptions} currency={currency} onEdit={onEdit} onDelete={onDelete} onDrop={cardDrop} onMove={onMove} /> })}{activities.length === 0 && <div className="empty-day"><span className="empty-icon"><Sparkles size={17} /></span><strong>{day.activities.length ? 'No matching plans' : 'Room for a little magic'}</strong><p>{day.activities.length ? 'Try another search or remove a filter.' : 'Add your first activity to this day.'}</p></div>}</div><button className="add-day-activity" onClick={() => onAdd(day.id)}><Plus size={15} /> Add activity</button>
  </section>
}
export default memo(DayColumn)
