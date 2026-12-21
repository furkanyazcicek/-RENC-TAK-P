export const MAX_STUDY_MS = 24 * 60 * 60 * 1000

export function elapsedStudyMs(session, now = Date.now()) {
  if (!session) return 0
  const runningMs = session.status === 'running' ? Math.max(0, now - session.resumedAt) : 0
  return Math.min(MAX_STUDY_MS, session.elapsedMs + runningMs)
}

export function studyDurationMinutes(ms) {
  return ms > 0 ? Math.min(1440, Math.max(1, Math.round(ms / 60000))) : 0
}

export function formatStudyClock(ms) {
  const seconds = Math.floor(Math.max(0, ms) / 1000)
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':')
}

export function createStudySession(now, id) {
  return { id, status: 'running', startedAt: now, resumedAt: now, elapsedMs: 0, stoppedAt: null }
}

export function updateStudySession(session, action, now = Date.now()) {
  if (!session || session.status === 'finished') return session
  const elapsedMs = elapsedStudyMs(session, now)
  if (action === 'finish' || elapsedMs >= MAX_STUDY_MS) {
    return { ...session, status: 'finished', elapsedMs, resumedAt: null, stoppedAt: now }
  }
  if (action === 'pause' && session.status === 'running') {
    return { ...session, status: 'paused', elapsedMs, resumedAt: null }
  }
  if (action === 'resume' && session.status === 'paused') {
    return { ...session, status: 'running', resumedAt: now }
  }
  return session
}

export function validStudySession(session) {
  return Boolean(session && typeof session.id === 'string' && session.id.length > 0 &&
    ['running', 'paused', 'finished'].includes(session.status) &&
    Number.isFinite(session.startedAt) && Number.isFinite(session.elapsedMs) &&
    session.elapsedMs >= 0 && session.elapsedMs <= MAX_STUDY_MS &&
    (session.status !== 'running' || Number.isFinite(session.resumedAt)) &&
    (session.status !== 'finished' || Number.isFinite(session.stoppedAt)))
}
