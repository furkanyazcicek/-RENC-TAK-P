import { useState } from 'react'
import { Bookmark, EyeOff, Flag, Link2, Undo2 } from 'lucide-react'
import { questionLink } from '../../lib/communityQuestionLink'

export function useHiddenQuestions(account) {
  const key = account && 'drkoc:hidden-questions:' + account
  const [hidden, setHidden] = useState(() => {
    if (!key) return new Set()
    try {
      const ids = JSON.parse(localStorage.getItem(key))
      return new Set(Array.isArray(ids) ? ids : [])
    } catch { return new Set() }
  })
  const [last, setLast] = useState(null)
  function change(id, hide) {
    const next = new Set(hidden)
    if (hide) next.add(id)
    else next.delete(id)
    setHidden(next)
    setLast(hide ? id : null)
    if (!key) return
    try { localStorage.setItem(key, JSON.stringify([...next])) } catch { /* Oturum boyunca uygula. */ }
  }
  return { hidden, last, hide: id => change(id, true), undo: () => change(last, false) }
}

export function HiddenQuestion({ onUndo }) {
  return <div className="cd-hidden-question" role="status">
    <span>Soru akışından gizlendi.</span>
    <button type="button" onClick={onUndo}><Undo2 size={17} />Geri al</button>
  </div>
}

export default function QuestionActions({ post, preview, readOnly, onSave, onHide, onReport, onCopied }) {
  const [manualLink, setManualLink] = useState('')
  async function copy() {
    const url = questionLink(post.id, preview)
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      setManualLink(url)
      return
    }
    onCopied()
  }
  const actions = [
    [Bookmark, post.saved ? 'Kaydı kaldır' : 'Soruyu kaydet', onSave, readOnly],
    [Link2, 'Bağlantıyı kopyala', copy],
    [EyeOff, 'Gizle', onHide, false, 'Yalnızca bu cihazdaki akışından kaldırır.'],
    [Flag, 'Soruyu bildir', !post.own && onReport, readOnly],
  ]
  return <div className="cd-question-actions">
    {actions.map(([Icon, label, handler, disabled, hint]) => handler && <button key={label} type="button"
      aria-label={label} disabled={disabled} onClick={handler} data-report={Icon === Flag || undefined}>
      <Icon size={21} strokeWidth={1.9} aria-hidden="true" />
      <span>{label}{hint && <small>{hint}</small>}</span>
    </button>)}
    {manualLink && <label role="status">Otomatik kopyalanamadı. Bağlantıyı seçip kopyalayabilirsin.
      <input type="text" value={manualLink} readOnly onFocus={event => event.target.select()} />
    </label>}
  </div>
}
