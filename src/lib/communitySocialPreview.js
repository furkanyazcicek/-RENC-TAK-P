const DAY = 86400000
export const COMMUNITY_USERNAME = /^[a-z0-9_]{3,24}$/
export const SOCIAL_PROFILE_VISIBILITIES = ['community', 'friends', 'private']
const STORAGE_KEY = 'drkoc-community-social-preview-v1'

export const PREVIEW_MEMBERS = [
  { id: 'b', username: 'sayisaliz', subject: 'Matematik', visibility: 'community', studyVisibility: 'community', compareWithFriends: true, studyPeriods: { 7: { minutes: 1020, solved: 510, estimated: false }, 30: { minutes: 3765, solved: 1975, estimated: false } }, studyStats: { currentStreak: 12, longestStreak: 24, totalQuestions: 4380 }, stats: { questions: 5, solutions: 12, helpful: 29, best: 3, xp: 139 } },
  { id: 'c', username: 'fizikkalem', subject: 'Fizik', visibility: 'community', studyVisibility: 'community', compareWithFriends: true, studyPeriods: { 7: { minutes: 690, solved: 310, estimated: false }, 30: { minutes: 2210, solved: 1050, estimated: false } }, studyStats: { currentStreak: 5, longestStreak: 15, totalQuestions: 1820 }, stats: { questions: 8, solutions: 6, helpful: 13, best: 2, xp: 74 } },
  { id: 'e', username: 'moldefteri', subject: 'Kimya', visibility: 'community', studyVisibility: 'community', compareWithFriends: true, studyPeriods: { 7: { minutes: 795, solved: 390, estimated: false }, 30: { minutes: 1770, solved: 860, estimated: false } }, studyStats: { currentStreak: 7, longestStreak: 7, totalQuestions: 1120 }, stats: { questions: 4, solutions: 9, helpful: 21, best: 2, xp: 119 } },
  { id: 'f', username: 'paragrafnotu', subject: 'Türkçe', visibility: 'friends', studyVisibility: 'friends', compareWithFriends: true, studyPeriods: { 7: { minutes: 450, solved: 218, estimated: false }, 30: { minutes: 1485, solved: 710, estimated: false } }, studyStats: { currentStreak: 3, longestStreak: 19, totalQuestions: 780 }, stats: { questions: 3, solutions: 5, helpful: 10, best: 1, xp: 50 } },
  { id: 'g', username: 'hucreatlas', subject: 'Biyoloji', visibility: 'community', studyVisibility: 'community', compareWithFriends: false, studyPeriods: { 7: { minutes: 0, solved: 0, estimated: false }, 30: { minutes: 0, solved: 0, estimated: false } }, studyStats: { currentStreak: 0, longestStreak: 32, totalQuestions: 5640 }, stats: { questions: 6, solutions: 11, helpful: 24, best: 3, xp: 126 } },
]

export function initialSocialPreview(now = Date.now()) {
  return {
    username: 'denizcalisir', visibility: 'friends', studyVisibility: 'friends', compareWithFriends: true,
    relationships: { b: 'friend', e: 'incoming', f: 'friend' },
    blocked: [], reports: [],
    messages: [
      { id: 'demo-1', peer: 'b', sender: 'b', text: 'Merhaba! Fonksiyonlar sorusundaki çözümü inceleyebildin mi?', at: now - DAY, read: true },
      { id: 'demo-2', peer: 'b', sender: 'me', text: 'Evet, bileşke fonksiyonu daha iyi anladım. Teşekkürler!', at: now - DAY + 60000, read: true },
      { id: 'demo-3', peer: 'b', sender: 'b', text: 'Rica ederim. Bugün de birkaç problem çözmeyi düşünüyorum.', at: now - 12 * 60000, read: false },
      { id: 'demo-4', peer: 'f', sender: 'f', text: 'Paragraf çalışmasında düzenli soru çözmek çok işe yarıyor.', at: now - 2 * DAY, read: true },
    ],
  }
}

export function loadSocialPreview() {
  try {
    const data = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null')
    if (data && COMMUNITY_USERNAME.test(data.username) && SOCIAL_PROFILE_VISIBILITIES.includes(data.visibility) && data.relationships && Array.isArray(data.blocked) && Array.isArray(data.messages) && Array.isArray(data.reports)) return { ...data, studyVisibility: SOCIAL_PROFILE_VISIBILITIES.includes(data.studyVisibility) ? data.studyVisibility : 'private', compareWithFriends: data.compareWithFriends === true }
  } catch { /* Preview remains usable without browser storage. */ }
  return initialSocialPreview()
}

export function persistSocialPreview(state) {
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* Preview remains usable in memory. */ }
}

export function usernameError(username) {
  const normalized = username.trim().toLowerCase()
  if (!COMMUNITY_USERNAME.test(normalized)) return '3–24 karakter, küçük harf, rakam veya alt çizgi kullan.'
  if (PREVIEW_MEMBERS.some(person => person.username === normalized)) return 'Bu kullanıcı adı alınmış.'
  return ''
}

export const relationshipFor = (state, id) => state.blocked.includes(id) ? 'blocked' : state.relationships[id] || 'none'
export const canMessage = (state, id) => relationshipFor(state, id) === 'friend'
const canSeeVisibility = (state, person, visibility) => !state.blocked.includes(person.id) && (visibility === 'community' || visibility === 'friends' && canMessage(state, person.id))
export const canSeeAchievements = (state, person) => canSeeVisibility(state, person, person.visibility)
export const canSeeStudyAchievements = (state, person) => canSeeVisibility(state, person, person.studyVisibility)
export const canCompareStudy = (state, person) => canMessage(state, person.id) && person.compareWithFriends === true

export function updateRelationship(state, id, action) {
  const current = relationshipFor(state, id)
  if (action === 'block' && id !== 'me') {
    const relationships = { ...state.relationships }
    delete relationships[id]
    return { ...state, relationships, blocked: [...new Set([...state.blocked, id])] }
  }
  if (action === 'unblock') return { ...state, blocked: state.blocked.filter(value => value !== id) }
  if (!PREVIEW_MEMBERS.some(person => person.id === id) || current === 'blocked') return state
  const relationships = { ...state.relationships }
  if (action === 'request' && current === 'none') relationships[id] = 'outgoing'
  else if (action === 'accept' && current === 'incoming') relationships[id] = 'friend'
  else if ((action === 'cancel' && current === 'outgoing') || (action === 'decline' && current === 'incoming') || (action === 'remove' && current === 'friend')) delete relationships[id]
  else return state
  return { ...state, relationships }
}

export function sendPreviewMessage(state, peer, text, id, at = Date.now()) {
  const content = text.trim()
  if (!canMessage(state, peer) || !content || content.length > 1000 || state.messages.some(message => message.id === id)) return state
  return { ...state, messages: [...state.messages, { id, peer, sender: 'me', text: content, at, read: true }] }
}

export function markPreviewThreadRead(state, peer) {
  if (!canMessage(state, peer) || !state.messages.some(message => message.peer === peer && message.sender !== 'me' && !message.read)) return state
  return { ...state, messages: state.messages.map(message => message.peer === peer && message.sender !== 'me' ? { ...message, read: true } : message) }
}

export function reportPreviewMessage(state, id, reason) {
  const message = state.messages.find(item => item.id === id && item.sender !== 'me')
  if (!message || state.reports.some(item => item.id === id) || !reason) return state
  return { ...state, reports: [...state.reports, { id, reason }] }
}
