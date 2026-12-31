import { useLayoutEffect, useRef } from 'react'

// Kaydırma devam ederken listenin başına gelmek aynı hareketle paneli kapatmasın.
function canPull(target, panel) {
  if (target.closest('input, textarea, select, [contenteditable], [role="slider"], canvas, video, audio, [draggable="true"]')) return false
  if (target.closest('[data-sheet-header], [data-sheet-grip]')) return true
  for (let node = target; node; node = node.parentElement) {
    if (node.scrollTop > 1) return false
    if (node === panel) break
  }
  return true
}

export default function useSheetDismiss(ref, onClose, open = true) {
  const close = useRef(onClose)
  useLayoutEffect(() => { close.current = onClose }, [onClose])

  useLayoutEffect(() => {
    const panel = ref.current
    if (!open || !panel) return
    // Tutamak yalnız alttan açılan düzende görünür. Ekran eşikleri CSS'te kalır.
    const grip = panel.querySelector('[data-sheet-grip]')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let gesture = null
    let animation = null
    let closing = false

    function settle(dismiss) {
      const pull = gesture
      gesture = null
      if (!pull?.dragging) return

      const from = panel.style.translate
      panel.style.removeProperty('translate')
      if (reduced.matches || !panel.animate || !pull.distance) {
        if (dismiss) close.current?.()
        return
      }

      closing = dismiss
      const end = dismiss ? window.innerHeight - panel.getBoundingClientRect().top : 0
      const motion = panel.animate([{ translate: from }, { translate: `0 ${end}px` }], {
        duration: dismiss ? 160 : 200,
        easing: dismiss ? 'ease-in' : 'ease-out',
        fill: dismiss ? 'forwards' : 'none',
      })
      animation = motion
      motion.onfinish = () => {
        if (animation !== motion) return
        animation = null
        closing = false
        if (dismiss) {
          close.current?.()
          // React paneli kaldırana kadar son kareyi koru. Kapatma engellendiyse panel geri gelsin.
          requestAnimationFrame(() => motion.cancel())
        }
      }
    }

    function start(event) {
      if (event.touches.length !== 1) return settle(false)
      if (closing || !close.current || !grip?.getClientRects().length) return
      if (event.target === panel && panel.matches('dialog')) return
      if (event.defaultPrevented || window.visualViewport?.scale > 1.01 || !canPull(event.target, panel)) return
      const touch = event.touches[0]
      gesture = { x: touch.clientX, y: touch.clientY, time: event.timeStamp, dragging: false }
    }

    function move(event) {
      if (!gesture) return
      if (event.touches.length !== 1 || !event.cancelable || event.defaultPrevented) return settle(false)
      const touch = event.touches[0]
      const dy = touch.clientY - gesture.y
      if (!gesture.dragging) {
        const dx = Math.abs(touch.clientX - gesture.x)
        if (Math.max(dx, Math.abs(dy)) < 6) return
        if (dy <= dx) {
          gesture = null
          return
        }
        animation?.cancel()
        gesture.dragging = true
      }
      event.preventDefault()
      gesture.distance = Math.max(0, dy)
      // Giriş animasyonunun transform değerini değiştirmeden parmağı izle.
      panel.style.translate = `0 ${gesture.distance}px`
    }

    function end(event) {
      if (!gesture?.dragging || event.touches.length) return settle(false)
      // Sürükleme bir düğmede başladıysa bırakıldığında o düğmeye basılmasın.
      if (event.cancelable) event.preventDefault()
      const threshold = Math.min(104, Math.max(56, panel.offsetHeight * 0.16))
      const flick = gesture.distance >= 48 && gesture.distance > (event.timeStamp - gesture.time) * 0.55
      settle(!!grip.getClientRects().length && (gesture.distance >= threshold || flick))
    }

    const cancel = () => settle(false)
    panel.addEventListener('touchstart', start, { passive: true })
    panel.addEventListener('touchmove', move, { passive: false })
    panel.addEventListener('touchend', end, { passive: false })
    panel.addEventListener('touchcancel', cancel)
    return () => {
      panel.removeEventListener('touchstart', start)
      panel.removeEventListener('touchmove', move)
      panel.removeEventListener('touchend', end)
      panel.removeEventListener('touchcancel', cancel)
      animation?.cancel()
      animation = null
      panel.style.removeProperty('translate')
    }
  }, [ref, open])
}
