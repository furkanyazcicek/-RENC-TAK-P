import { useState } from 'react'
import { ChevronDown, Trash2 } from './ui/ArtIcon.js'
import { Button, Modal } from './ui'

const month = new Intl.DateTimeFormat('tr-TR', { month: 'short', timeZone: 'UTC' })
const number = value => value == null ? '—' : Number(value).toLocaleString('tr-TR', { maximumFractionDigits: 2 })

export default function ExamRecordList({ rows, onDelete }) {
  const [openId, setOpenId] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [busy, setBusy] = useState(false)

  async function confirmDelete() {
    setBusy(true)
    try {
      await onDelete(removing.id)
    } finally {
      setBusy(false)
      setRemoving(null)
    }
  }

  return <div className="exam-records">
    {rows.map(row => {
      const open = row.id === openId
      const date = new Date(row.date || NaN)
      const dated = Number.isFinite(date.getTime())
      const name = row.examName || 'İsimsiz deneme'
      return <article key={row.id}>
        <button type="button" className="exam-summary" aria-expanded={open} onClick={() => setOpenId(open ? null : row.id)}>
          {dated ? <time dateTime={row.date}>
            <b>{date.getUTCDate()}</b>{month.format(date)}
          </time> : <span>—</span>}
          <span className="exam-name">
            <strong>{name}</strong>
            <small>{[row.examType, dated && date.getUTCFullYear()].filter(Boolean).join(' · ')}</small>
          </span>
          {row.totalNet != null
            ? <span className="exam-score">{number(row.totalNet)} <small>net</small></span>
            : <small>{row.fallback}</small>}
          <ChevronDown size={17} aria-hidden="true" />
        </button>
        {open && <div className="exam-breakdown">
          {row.subjects.length ? <table aria-label={name + ' ders sonuçları'}>
            <thead><tr><th>Ders</th><th>Doğru</th><th>Yanlış</th><th>Boş</th><th>Net</th></tr></thead>
            <tbody>{row.subjects.map((item, i) => <tr key={i}>
              <th scope="row">{item.subject}</th>
              <td>{number(item.correct)}</td><td>{number(item.incorrect)}</td>
              <td>{number(item.empty)}</td><td>{number(item.net)}</td>
            </tr>)}</tbody>
          </table> : <p>Bu deneme için ders sonucu kaydedilmemiş.</p>}
          {onDelete && <button type="button" className="exam-delete" onClick={() => setRemoving({ ...row, name })}>
            <Trash2 size={16} />Denemeyi sil
          </button>}
        </div>}
      </article>
    })}
    {removing && <Modal open title="Deneme silinsin mi?" onClose={() => !busy && setRemoving(null)}>
      <p className="wrap-anywhere">{removing.name} ve bu denemeye ait sonuçlar silinecek.</p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" disabled={busy} onClick={() => setRemoving(null)}>Vazgeç</Button>
        <Button variant="danger" disabled={busy} onClick={confirmDelete}>Sil</Button>
      </div>
    </Modal>}
  </div>
}
