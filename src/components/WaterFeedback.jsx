import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import '../styles/water-feedback.css'

// Keep the lens independent of the control so it can finish when a sheet closes.
function ripple(x, y, diameter, type, parent) {
  const ring = document.createElement('span')
  ring.ariaHidden = 'true'
  ring.className = 'water-feedback water-feedback--' + type
  Object.assign(ring.style, {
    left: x + 'px',
    top: y + 'px',
    width: Math.min(diameter, 720) + 'px',
    height: Math.min(diameter, 720) + 'px',
    '--wave-scale': Math.max(1, diameter / 720),
  })
  parent.appendChild(ring)
  const remove = () => ring.remove()
  ring.addEventListener('animationend', remove, { once: true })
  window.setTimeout(remove, 850)
}

export default function WaterFeedback() {
  const { pathname } = useLocation()
  // Ana sayfadaki geri bildirim düğmelerin kendi stilleriyle sınırlı.
  return pathname === '/' ? null : <RouteFeedback pathname={pathname} />
}

function RouteFeedback({ pathname }) {
  const previous = useRef(pathname)
  const point = useRef(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    function activate(event) {
      if (reduced.matches || event.button !== 0 || !event.isPrimary) return
      const control = event.target.closest('button, a[href], [role="tab"], [role="button"], summary')
      if (!control || control.matches(':disabled, [aria-disabled="true"]')) return
      // Drawing, drag and range interactions keep their own feedback.
      if (control.closest('[contenteditable="true"]') || control.draggable && control.tagName !== 'A') return
      const { clientX: x, clientY: y } = event
      point.current = { x, y, time: performance.now() }
      ripple(x, y, 88, 'touch', control.closest('dialog[open]') || document.body)
    }
    document.addEventListener('pointerdown', activate, { passive: true, capture: true })
    return () => document.removeEventListener('pointerdown', activate, true)
  }, [])

  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const last = point.current
    const recent = last && performance.now() - last.time < 900
    const x = recent ? last.x : innerWidth / 2
    const y = recent ? last.y : innerHeight / 2
    ripple(x, y, Math.hypot(innerWidth, innerHeight) * 2, 'route', document.body)
  }, [pathname])
  return null
}
