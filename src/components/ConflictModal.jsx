import { useEffect, useRef } from 'react'
import { ArrowRightLeft, Check, Server, UserRound, X } from 'lucide-react'
export default function ConflictModal({ conflict, onResolve, onClose }) {
  const ref = useRef(null)
  useEffect(() => { ref.current?.querySelector('button')?.focus(); const key = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'Tab') { const items = [...ref.current.querySelectorAll('button')]; if (!items.length) return; if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1).focus() } else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0].focus() } } }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key) }, [onClose])
  const local = conflict?.local || {}
  const remote = conflict?.server || {}
  const fields = [['Day title', local.title, remote.title], ['Activities', local.activities?.length, remote.activities?.length]]
  for (const item of local.activities || []) {
    const serverItem = remote.activities?.find((activity) => activity.id === item.id)
    if (serverItem && (item.title !== serverItem.title || item.cost !== serverItem.cost || item.duration !== serverItem.duration)) {
      fields.push(['Activity title', item.title, serverItem.title], ['Estimated cost', item.cost, serverItem.cost], ['Duration', `${item.duration} min`, `${serverItem.duration} min`])
      break
    }
  }
  fields.push(['Last updated', local.lastModifiedAt ? new Date(local.lastModifiedAt).toLocaleString() : 'Your latest edit', remote.lastModifiedAt ? new Date(remote.lastModifiedAt).toLocaleString() : 'Server version'])
  return <div className="modal-backdrop"><section className="modal-panel conflict-panel" role="dialog" aria-modal="true" aria-labelledby="conflict-title" tabIndex="-1" ref={ref}><div className="modal-head"><div><span className="eyebrow">SYNC CONFLICT</span><h2 id="conflict-title">Two versions, one trip.</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18}/></button></div><p className="conflict-intro">This day changed while you were offline. Compare versions, then choose which one to keep.</p><div className="version-headings"><span><UserRound size={15}/> Your version</span><span><Server size={15}/> Server version</span></div><div className="comparison">{fields.map(([label, a, b]) => <div className="compare-row" key={label}><span>{label}</span><strong>{a ?? '—'}</strong><strong>{b ?? '—'}</strong></div>)}</div><div className="modal-actions"><button className="button quiet" onClick={() => onResolve('server')}><Server size={15}/> Use server version</button><button className="button primary" onClick={() => onResolve('local')}><Check size={15}/> Keep my version <ArrowRightLeft size={14}/></button></div></section></div>
}
