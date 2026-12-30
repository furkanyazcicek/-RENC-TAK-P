import { useEffect, useRef, useState } from 'react'
import { createClientActionId } from './useContentActivity'
import { createStudySession, elapsedStudyMs, MAX_STUDY_MS, updateStudySession, validStudySession } from '../lib/studyStopwatch'

function browserStore(preview) {
  try { return preview ? window.sessionStorage : window.localStorage } catch { return null }
}

function readSession(store, key) {
  try {
    const value = JSON.parse(store?.getItem(key) ?? 'null')
    return validStudySession(value) ? value : null
  } catch { return null }
}

/** Saat farkıyla ölçülür; sekme arka plandayken interval gecikse bile süre kaybolmaz. */
export default function useStudyStopwatch({ scope, preview = false }) {
  const key = `drkoc-study-stopwatch-v1:${scope}`
  const store = browserStore(preview)
  const [session, setSession] = useState(() => readSession(store, key))
  const [now, setNow] = useState(Date.now)
  const sessionRef = useRef(session)

  function write(next) {
    sessionRef.current = next
    try {
      if (next) store?.setItem(key, JSON.stringify(next))
      else store?.removeItem(key)
    } catch { /* Depolama kapalıysa aynı açık oturumda çalışır. */ }
    setSession(next)
    setNow(Date.now())
  }

  useEffect(() => {
    // Ayrı hesaplar aynı cihazda birbirlerinin kronometresini göremez.
    const current = readSession(store, key)
    sessionRef.current = current
    setSession(current)
    setNow(Date.now())
    const sync = event => {
      if (event.key !== key || event.storageArea !== store) return
      const next = readSession(store, key)
      sessionRef.current = next
      setSession(next)
      setNow(Date.now())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key, store])

  useEffect(() => {
    if (session?.status !== 'running') return
    const tick = () => setNow(Date.now())
    const interval = window.setInterval(tick, 1000)
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [session?.status])

  const elapsedMs = elapsedStudyMs(session, now)
  useEffect(() => {
    if (session?.status === 'running' && elapsedMs >= MAX_STUDY_MS) {
      write(updateStudySession(session, 'finish', Date.now()))
    }
  }, [session, elapsedMs])

  function start() {
    if (sessionRef.current) return
    write(createStudySession(Date.now(), createClientActionId()))
  }
  function update(action) {
    const current = sessionRef.current
    if (current) write(updateStudySession(current, action, Date.now()))
  }
  function reset(expectedId) {
    if (sessionRef.current?.id === expectedId) write(null)
  }

  return { session, elapsedMs, start, pause: () => update('pause'), resume: () => update('resume'), finish: () => update('finish'), reset }
}
