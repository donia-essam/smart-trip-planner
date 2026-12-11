import { useState } from 'react'
export default function InlineEditor({ value, onSave, className = '' }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  if (!editing) return <button className={className} onClick={() => { setDraft(value); setEditing(true) }} aria-label={`Rename ${value}`}>{value}</button>
  return <input autoFocus className="inline-editor" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => { if (draft.trim()) onSave(draft.trim()); setEditing(false) }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setEditing(false) }} aria-label="Edit name" />
}
