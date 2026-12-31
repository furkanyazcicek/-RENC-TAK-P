import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft } from './ArtIcon'
import './swipe-back.css'

const overlays = 'dialog[open], [role="dialog"], [role="alertdialog"], [role="menu"], .defter-audio-dock:not([hidden])'
const ownGestures = [
  'input', 'textarea', 'select', '[contenteditable]', '[role="slider"]', '[role="toolbar"]',
  'canvas', 'video', 'audio', 'iframe', '[draggable="true"]', '[data-no-swipe-back]',
  '.mobile-glass-dock', '.cd-subject-rail', '.recharts-wrapper', '.cd-chart-hit-area', '.touch-none', '.defter-flow', '.ders-studyo',
].join(',')

function hasHorizontalScroll(target) {
  for (let el = target; el && el !== document.body; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true
  }
  return false
}

// Bazı ayrıntılar adresi değiştirmeden açılır. Önce o ekranın kendi geri işlemini kullan.
function backTarget() {
  if (Array.from(document.querySelectorAll(overlays)).some(el => el.getClientRects().length)) return null
  const buttons = Array.from(document.querySelectorAll('[data-swipe-back]:not(:disabled)'))
  const button = buttons.find(el => el.getClientRects().length)
  if (button?.dataset.swipeBack === 'local') return button
  // history.length başka siteleri ve ileri geçmişini de sayar. idx, BrowserRouter'a aittir.
  return window.history.state?.idx > 0 ? 'history' : button
}

export default function SwipeBack() {
  const { key } = useLocation()
  const navigate = useNavigate()
  const indicator = useRef(null)

  useEffect(() => {
    const arrow = indicator.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let swipe = null

    function reset() {
      if (!swipe) return
      swipe = null
      document.removeEventListener('touchmove', move)
      arrow.removeAttribute('data-active')
    }

    function start(event) {
      reset()
      if (event.touches.length !== 1 || event.defaultPrevented || window.visualViewport?.scale > 1.01) return
      const touch = event.touches[0]
      if (touch.touchType === 'stylus' || event.target.closest(ownGestures) || window.getSelection()?.isCollapsed === false) return
      const target = backTarget()
      if (!target || hasHorizontalScroll(event.target)) return
      const threshold = Math.min(120, Math.max(76, window.innerWidth * 0.25))
      swipe = { target, x: touch.clientX, y: touch.clientY, threshold, distance: 0 }
      document.addEventListener('touchmove', move, { passive: false })
    }

    function move(event) {
      if (!swipe || event.defaultPrevented || !event.cancelable || event.touches.length !== 1) return reset()
      const dx = event.touches[0].clientX - swipe.x
      const dy = Math.abs(event.touches[0].clientY - swipe.y)
      if (!swipe.dragging) {
        if (Math.max(Math.abs(dx), dy) < 8) return
        if (dx < dy * 1.6 || dx <= 0) return reset()
        swipe.dragging = true
        arrow.style.top = Math.max(48, Math.min(innerHeight - 48, swipe.y)) + 'px'
      }
      event.preventDefault()
      swipe.distance = dx > dy * 1.4 ? dx : 0
      const progress = Math.min(1, swipe.distance / swipe.threshold)
      arrow.style.setProperty('--pull', reduced.matches ? 1 : progress)
      arrow.toggleAttribute('data-ready', progress === 1)
      arrow.toggleAttribute('data-active', progress > 0)
    }

    function end(event) {
      const current = swipe
      reset()
      if (!current?.dragging || event.touches.length || event.defaultPrevented) return
      if (event.cancelable) event.preventDefault()
      if (current.distance < current.threshold || current.target !== backTarget()) return
      if (current.target === 'history') navigate(-1)
      else current.target.click()
    }

    document.addEventListener('touchstart', start, { passive: true })
    document.addEventListener('touchend', end, { passive: false })
    document.addEventListener('touchcancel', reset)
    window.addEventListener('pagehide', reset)
    return () => {
      reset()
      document.removeEventListener('touchstart', start)
      document.removeEventListener('touchend', end)
      document.removeEventListener('touchcancel', reset)
      window.removeEventListener('pagehide', reset)
    }
  }, [key, navigate])

  return <span ref={indicator} aria-hidden="true" className="swipe-back-indicator">
    <ArrowLeft size={22} strokeWidth={2.4} />
  </span>
}
