import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Modal } from '../ui'

export function AskDialog({ onClose, initial }) {
  const [draft, setDraft] = useState(initial)
  const [error, setError] = useState('')
  function saveDraft(event) {
    const text = draft.trim()
    if (!text) {
      event.preventDefault()
      setError('Önce sorunu yaz.')
      return
    }
    try {
      sessionStorage.setItem('drkoc:question-draft', text)
    } catch {
      event.preventDefault()
      setError('Tarayıcın taslağı saklayamadı. Sorunu kopyalayıp giriş yaptıktan sonra yapıştırabilirsin.')
    }
  }
  return (
    <Modal open title="Topluluğa sor" onClose={onClose}>
      <div className="discover-sheet">
        <textarea value={draft} maxLength={2000} aria-label="Sorun" placeholder="Nerede takıldığını anlat…"
          onChange={event => { setDraft(event.target.value); setError('') }} />
        <small>{draft.length} / 2000</small>
        {error && <p role="alert">{error} <Link to="/login">Giriş yap</Link></p>}
        <div className="discover-choices">
          <Link to="/register" onClick={saveDraft}>Yeni hesap aç</Link>
          <Link to="/login" onClick={saveDraft} className="discover-blue">Giriş yap <ArrowRight size={17} /></Link>
        </div>
      </div>
    </Modal>
  )
}

export function GuideDialog({ onClose, onAsk }) {
  return (
    <Modal open title="Dr. Koç nasıl çalışır?" onClose={onClose}>
      <div className="discover-sheet">
        <div className="discover-guide"><img src="/images/deniz/teleskop.webp" width="40" height="40" alt="" /><p><b>Çözüm ara</b>Dersini seç veya bir konu ara. Çözümleri adım adım incele.</p></div>
        <button className="discover-guide" onClick={onAsk}><img src="/images/deniz/sohbet.webp" width="40" height="40" alt="" /><p><b>Topluluğa sor</b></p><ArrowRight /></button>
        <div className="discover-guide"><img src="/images/deniz/turkce.webp" width="40" height="40" alt="" /><p><b>Cevapları sakla</b>Yer işaretine dokun. Sakladığın örnek sorulara aynı tarayıcıdan tekrar ulaşabilirsin.</p></div>
        <Link className="discover-blue" to="/register">Ücretsiz hesap aç <ArrowRight size={17} /></Link>
      </div>
    </Modal>
  )
}
