import { useId, useLayoutEffect, useRef } from 'react'
import { QuestionFilterIcons as Icons } from './ArtIcon.js'
import useSheetDismiss from './useSheetDismiss'
import '../../styles/community-question-filter.css'

export default function QuestionPanel({ anchor, title, icon: Icon, onApply, onClose, children }) {
  const dialogRef = useRef(null)
  const titleId = useId()
  useSheetDismiss(dialogRef, onClose)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    const position = () => {
      if (!anchor || window.innerWidth <= 760) return
      const box = anchor.getBoundingClientRect()
      const width = dialog.offsetWidth
      const height = dialog.offsetHeight
      const left = Math.max(12, Math.min(window.innerWidth - width - 12, box.right - width))
      const below = box.bottom + 8
      const above = box.top - height - 8
      const top = below + height <= window.innerHeight - 12 ? below : above >= 12 ? above : window.innerHeight - height - 12
      dialog.style.setProperty('--cd-filter-left', `${left}px`)
      dialog.style.setProperty('--cd-filter-top', `${Math.max(12, Math.min(window.innerHeight - height - 12, top))}px`)
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(dialog)
    window.addEventListener('resize', position)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', position)
      dialog.close()
      document.body.style.overflow = previousOverflow
      anchor?.focus({ preventScroll: true })
    }
  }, [anchor])

  return <dialog ref={dialogRef} className="cd-question-filter" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <form className="cd-question-filter-form" onSubmit={event => { event.preventDefault(); onApply() }}>
      <header className="cd-question-filter-header" data-sheet-header>
        <span data-sheet-grip className="cd-sheet-grip" aria-hidden="true" />
        <div className="cd-question-filter-title">
          <Icon size={36} />
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="cd-icon cd-question-filter-close" aria-label="Kapat" onClick={onClose}><Icons.Close size={20} /></button>
        </div>
      </header>
      {children}
    </form>
  </dialog>
}
