import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, Info, MessageCircle, X } from 'lucide-react'
import { Modal } from '../../components/ui'
import {
  QuestionPoint, SolutionBest, SolutionCamera, SolutionDiscussion, SolutionGallery,
  SolutionHelpful, SolutionPrivacy, SolutionVerified, SolutionWrite,
} from '../../components/ui/ArtIcon.js'
import '../../styles/community-share.css'

export function SolutionStatus({ solved, count }) {
  const Icon = solved ? CheckCircle2 : count ? MessageCircle : Clock3
  const total = count ? count.toLocaleString('tr-TR') + ' çözüm' : ''
  return <span className="cd-answer-status" data-solved={solved || undefined}>
    <Icon size={17} />
    <span>{solved ? ['Çözüldü', total].filter(Boolean).join(' · ') : total || 'Çözüm bekliyor'}</span>
  </span>
}

export function SolutionHeader({ onBack, backRef, canSolve, hasSolutions, mediaEnabled, reward }) {
  const [showInfo, setShowInfo] = useState(false)
  const closeInfo = useCallback(() => setShowInfo(false), [])
  return <header className="cd-page-title">
    <button ref={backRef} type="button" className="cd-icon community-question-back" aria-label="Sorulara dön" data-swipe-back="local" onClick={onBack}>
      <ArrowLeft size={23} />
    </button>
    <h1>{canSolve && !hasSolutions ? 'Çözüm ekle' : 'Soru ayrıntısı'}</h1>
    {canSolve && <button type="button" className="cd-icon" aria-label="Çözüm paylaşma bilgileri" aria-haspopup="dialog" onClick={() => setShowInfo(true)}>
      <Info size={21} />
    </button>}
    <Modal community open={showInfo} onClose={closeInfo} title="Çözüm paylaşma bilgileri">
      <div className="cd-share-info">
        <p>Çözüm doğrudan paylaşılır. Bildirilen içerikler inceleme süresince gizlenir. Kişisel bilgilerini paylaşma.</p>
        {mediaEnabled && <p>Çözümünü yazabilir veya en fazla 10 MB boyutunda bir JPG, PNG ya da WebP fotoğrafı ekleyebilirsin.</p>}
        <p>Anonim paylaşımı seçersen kullanıcı adın gizlenir.</p>
        {reward > 0 && <p>Soru sahibinden başka bir öğrencinin ilk yayımlanan çözümü {reward} soru puanı kazanır.</p>}
        <button type="button" className="cd-primary" onClick={closeInfo}>Tamam</button>
      </div>
    </Modal>
  </header>
}

// Cevap bekleyen soruda doğrudan yazılabilir. Diğerlerinde önce çözümler okunur.
export function SolutionSection({ hasSolutions, canSolve, renderEditor }) {
  const [editing, setEditing] = useState(!hasSolutions)
  const trigger = useRef(null)
  const field = useRef(null)
  function changeMode(open) {
    setEditing(open)
    requestAnimationFrame(() => (open ? field : trigger).current?.focus())
  }
  if (!canSolve && !hasSolutions) return null
  return <div className="cd-solution-section">
    {canSolve && editing && renderEditor({ field, onClose: () => changeMode(false) })}
    {(hasSolutions || !editing) && <div className="cd-solutions-heading">
      <h2><SolutionDiscussion size={34} />Çözümler</h2>
      {canSolve && !editing && <button type="button" className="cd-add-solution" ref={trigger} onClick={() => changeMode(true)}>
        <SolutionWrite size={30} />Çözüm ekle
      </button>}
    </div>}
  </div>
}

export function SolutionReply({ solution, author, media, reward, stateLabel, busy, onVote, onBest, children }) {
  const { best, verified, votes, voted, own, text } = solution
  const showText = text && !(media && text === 'Fotoğraflı çözüm')
  return <article className="cd-solution">
    <header className="cd-reply-heading">
      {author}
      {best && <span className="cd-reply-best"><SolutionBest size={24} />En iyi çözüm</span>}
      {stateLabel && <span className="cd-state" data-tone="waiting">{stateLabel}</span>}
    </header>
    {showText && <p className="cd-reply-text">{text}</p>}
    {media}
    {(verified || reward > 0) && <div className="cd-reply-details">
      {verified && <span className="cd-reply-verified"><SolutionVerified size={21} />Akademik olarak doğrulandı</span>}
      {reward > 0 && <span className="cd-solution-reward"><QuestionPoint size={18} />+{reward} soru puanı<span className="sr-only"> kazanıldı</span></span>}
    </div>}
    <footer className="cd-reply-actions">
      {onVote && <button type="button" className="cd-reply-vote" disabled={own || busy}
        aria-pressed={Boolean(voted)} onClick={onVote}>
        <SolutionHelpful size={25} />Faydalı <span>{Number(votes ?? 0).toLocaleString('tr-TR')}</span>
        {voted && <Check size={16} aria-hidden="true" />}
      </button>}
      {onBest && <button type="button" className="cd-reply-choose" disabled={busy} onClick={onBest}>
        <SolutionBest size={22} />{best ? 'Seçimi kaldır' : 'En iyi çözüm seç'}
      </button>}
      {children}
    </footer>
  </article>
}

// Fotoğraf ya da hata metni alanı büyüttüğünde gönderme düğmesini alt menünün üstünde tut.
function showSubmit(form) {
  if (!form) return
  const margin = parseFloat(getComputedStyle(form).scrollMarginBottom) || 0
  if (form.getBoundingClientRect().bottom > window.innerHeight - margin) {
    form.scrollIntoView({ block: 'end' })
  }
}

export function SolutionPhotoActions({ image, disabled, onChange, onRemove, processing }) {
  const camera = useRef(null)
  const gallery = useRef(null)
  const replace = useRef(null)
  return <div className="cd-composer-upload" aria-busy={processing}>
    <input ref={camera} type="file" accept="image/*" capture="environment" hidden disabled={disabled} onChange={onChange} />
    <input ref={gallery} type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={disabled} onChange={onChange} />
    {image && <div className="cd-upload-preview">
      <img src={image} alt="Seçilen çözüm fotoğrafı"
        onLoad={e => showSubmit(e.currentTarget.closest('.cd-solution-editor'))} />
      <button type="button" className="cd-icon" aria-label="Görseli kaldır" disabled={disabled}
        onClick={() => { onRemove(); replace.current?.focus() }}><X size={20} /></button>
    </div>}
    <span role="status" className={processing ? 'cd-form-hint' : 'sr-only'}>{processing ? 'Görsel hazırlanıyor…' : image ? 'Fotoğraf hazır' : ''}</span>
    <div className="cd-photo-actions" role="group" aria-label="Çözüm fotoğrafı ekle">
      <button type="button" disabled={disabled} onClick={() => camera.current.click()}><SolutionCamera size={34} />Kamera</button>
      <button ref={replace} type="button" disabled={disabled} onClick={() => gallery.current.click()}><SolutionGallery size={34} />{image ? 'Değiştir' : 'Galeri'}</button>
    </div>
  </div>
}

const LIMIT = 3000

export function SolutionEditor({ field, text, setText, anonymous, setAnonymous, onSubmit, onClose,
  ready, busy, created, error, children }) {
  const id = useId()
  const form = useRef(null)
  const locked = busy || created
  useEffect(() => {
    if (error) showSubmit(form.current)
  }, [error])
  return <form ref={form} className="cd-form cd-composer cd-hybrid-composer cd-solution-editor" onSubmit={onSubmit} aria-busy={busy}>
    <div className="cd-share-editor">
      <div className="cd-share-heading">
        <label htmlFor={id}><SolutionWrite size={36} />Çözümün</label>
        <span id={id + '-limit'}>{text.length} / {LIMIT}<span className="sr-only"> karakter</span></span>
      </div>
      <textarea ref={field} id={id} aria-describedby={id + '-limit'} maxLength={LIMIT} rows={4} value={text} disabled={locked}
        onChange={e => setText(e.target.value)} placeholder={children ? 'Çözüm adımlarını yaz veya fotoğraf ekle…' : 'Çözüm adımlarını yaz…'} />
    </div>
    {children}
    <label className="cd-toggle-row">
      <SolutionPrivacy size={32} />
      <span><strong>Anonim paylaş</strong><small>{anonymous ? 'Kullanıcı adın gizlenir.' : 'Kullanıcı adın çözümünde görünür.'}</small></span>
      <input type="checkbox" checked={anonymous} disabled={locked} onChange={e => setAnonymous(e.target.checked)} />
      <span className="cd-switch" aria-hidden="true" />
    </label>
    {created && <p className="cd-form-hint" role="status">Çözümün kaydedildi. Fotoğraf yüklenince paylaşılacak.</p>}
    {error && <p role="alert" className="cd-form-error">{error}</p>}
    <footer className="cd-composer-footer">
      <button type="button" className="cd-secondary" onClick={onClose} disabled={busy}>{created ? 'Kapat' : 'Vazgeç'}</button>
      <button className="cd-primary cd-submit" type="submit" disabled={!ready || busy}>
        {busy ? 'Gönderiliyor…' : created ? 'Yüklemeyi yeniden dene' : 'Paylaş'}<ArrowRight size={18} />
      </button>
    </footer>
  </form>
}
