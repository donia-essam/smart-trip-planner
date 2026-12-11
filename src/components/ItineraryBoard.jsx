import { useMemo } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import DayColumn from './DayColumn'
export default function ItineraryBoard({ days, currency, getDayOptions, query, tags, onAddDay, onSeed, onAdd, onEdit, onDelete, onMove, onRename, onArchive }) {
  const activeDays = useMemo(() => days.filter((d) => !d.archived), [days])
  return <section className="board-section"><div className="board-title"><div><span className="eyebrow">THE PLAN</span><h2>Your itinerary <span>{activeDays.length} days</span></h2></div><div className="board-actions"><button className="button quiet seed-button" onClick={onSeed}><Sparkles size={14}/> Load 520-card demo</button><button className="button outline" onClick={onAddDay}><Plus size={15}/> Add a day</button></div></div>{activeDays.length ? <div className="itinerary-board">{activeDays.map((day) => <DayColumn key={day.id} day={day} getDayOptions={getDayOptions} currency={currency} query={query} tags={tags} onAdd={onAdd} onEdit={onEdit} onDelete={onDelete} onMove={onMove} onRename={onRename} onArchive={onArchive}/>)}</div> : <div className="board-empty"><span><Sparkles size={22}/></span><h3>Your next chapter starts here</h3><p>Add a day to start shaping your trip.</p><button className="button primary" onClick={onAddDay}><Plus size={15}/> Add your first day</button></div>}</section>
}
