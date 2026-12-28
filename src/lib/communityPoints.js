export const POINT_LEVELS = [
  { number: 1, name: 'Başlangıç', minimum: 0 },
  { number: 2, name: 'Katılımcı', minimum: 50 },
  { number: 3, name: 'Aktif çözücü', minimum: 150 },
  { number: 4, name: 'Deneyimli çözücü', minimum: 400 },
  { number: 5, name: 'Topluluk öncüsü', minimum: 1000 },
]

export const POINT_RANK_PERIODS = [
  { id: 'weekly', label: 'Haftalık', description: 'Son 7 gün', days: 7 },
  { id: 'monthly', label: 'Aylık', description: 'Son 30 gün', days: 30 },
]

export const QUESTION_REWARDS = [5, 10, 15, 20, 30, 50]

export function pointLevel(total = 0) {
  const level = POINT_LEVELS.findLast(item => total >= item.minimum) || POINT_LEVELS[0]
  const next = POINT_LEVELS[level.number] || null
  const progress = next ? Math.min(100, Math.max(0, (total - level.minimum) / (next.minimum - level.minimum) * 100)) : 100
  return { ...level, next, progress }
}

