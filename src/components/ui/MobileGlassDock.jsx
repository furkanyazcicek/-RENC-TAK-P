import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import './mobile-glass-dock.css'

export default function MobileGlassDock({ className, children, ...props }) {
  const [compact, setCompact] = useState(false)
  const compactRef = useRef(false)
  const gestureRef = useRef(null)
  const suppressClickRef = useRef(false)

  useEffect(() => {
    let previous = Math.max(0, window.scrollY)
    let turn = previous
    let direction = 0

    function handleScroll() {
      const limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const position = Math.min(limit, Math.max(0, window.scrollY))
      if (position === previous) return

      const nextDirection = Math.sign(position - previous)
      if (direction !== nextDirection) turn = previous
      direction = nextDirection
      previous = position

      if (gestureRef.current?.dragging) return
      let next = compactRef.current
      if (position <= 12 || turn - position >= 16) next = false
      else if (position - turn >= 20) next = true

      if (next !== compactRef.current) {
        compactRef.current = next
        setCompact(next)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      cancelAnimationFrame(gestureRef.current?.dropFrame ?? 0)
    }
  }, [])

  function expandDock() {
    compactRef.current = false
    setCompact(false)
  }

  function followDrop(dock, gesture, target) {
    gesture.dropTarget = target
    if (gesture.dropPosition === undefined || gesture.reducedMotion) {
      gesture.dropPosition = target
      dock.style.setProperty('--dock-drop-x', `${target}px`)
      return
    }
    if (gesture.dropFrame) return

    let previousTime = performance.now()
    function animateDrop(time) {
      const elapsed = Math.max(0, time - previousTime)
      previousTime = time
      const remaining = gesture.dropTarget - gesture.dropPosition
      const settled = Math.abs(remaining) < .25
      gesture.dropPosition = settled
        ? gesture.dropTarget
        : gesture.dropPosition + remaining * (1 - Math.exp(-elapsed / 22))
      dock.style.setProperty('--dock-drop-x', `${gesture.dropPosition}px`)
      gesture.dropFrame = settled ? 0 : requestAnimationFrame(animateDrop)
    }
    gesture.dropFrame = requestAnimationFrame(animateDrop)
  }

  function moveDrop(event, gesture, follow = true) {
    const dock = event.currentTarget
    const bounds = dock.getBoundingClientRect()
    if (follow) {
      const offset = event.clientX - bounds.left - bounds.width / 2
      const limit = bounds.width / 2 - Math.min(33, bounds.width * .095) - 2
      followDrop(dock, gesture, Math.max(-limit, Math.min(limit, offset)))
    }

    const inside = event.clientX >= bounds.left && event.clientX < bounds.right
      && event.clientY >= bounds.top && event.clientY < bounds.bottom
    const index = Math.floor((event.clientX - bounds.left) / bounds.width * dock.childElementCount)
    const target = inside ? dock.children[index] : null

    if (target !== gesture.target) {
      gesture.target?.removeAttribute('data-dock-target')
      target?.setAttribute('data-dock-target', '')
      gesture.target = target
    }
  }

  function startGesture(event) {
    if (!event.isPrimary || event.button !== 0) return
    suppressClickRef.current = false
    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dragging: false,
      target: null,
    }
  }

  function moveGesture(event) {
    const gesture = gestureRef.current
    if (gesture?.pointerId !== event.pointerId) return

    if (!gesture.dragging) {
      const horizontal = Math.abs(event.clientX - gesture.startX)
      const vertical = Math.abs(event.clientY - gesture.startY)
      if (vertical > 8 && vertical > horizontal) {
        gestureRef.current = null
        return
      }
      if (horizontal < 7 || horizontal <= vertical) return

      gesture.dragging = true
      gesture.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      suppressClickRef.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.setAttribute('data-dock-dragging', '')
      expandDock()
    }

    moveDrop(event, gesture)
  }

  function finishGesture(event, activate = false) {
    const gesture = gestureRef.current
    if (gesture?.pointerId !== event.pointerId) return

    gestureRef.current = null
    if (!gesture.dragging) return

    if (activate) moveDrop(event, gesture, false)
    cancelAnimationFrame(gesture.dropFrame ?? 0)
    gesture.target?.removeAttribute('data-dock-target')
    event.currentTarget.removeAttribute('data-dock-dragging')
    if (activate) gesture.target?.click()
  }

  function handleClick(event) {
    if (suppressClickRef.current && event.nativeEvent.isTrusted && event.detail > 0) {
      suppressClickRef.current = false
      event.preventDefault()
      event.stopPropagation()
      return
    }
    expandDock()
  }

  return (
    <nav
      {...props}
      className={cn('mobile-glass-dock', className)}
      data-compact={compact}
      onClickCapture={handleClick}
      onFocus={event => {
        if (event.target.matches(':focus-visible')) expandDock()
      }}
      onPointerDown={startGesture}
      onPointerMove={moveGesture}
      onPointerUp={event => finishGesture(event, true)}
      onPointerCancel={event => finishGesture(event)}
      onLostPointerCapture={event => {
        if (event.target === event.currentTarget) finishGesture(event)
      }}
      onPointerLeave={event => {
        if (!gestureRef.current?.dragging) finishGesture(event)
      }}
    >
      {children}
    </nav>
  )
}
