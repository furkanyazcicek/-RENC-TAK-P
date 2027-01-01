export const LEVEL_TITLES = ['Katılımcı', 'Asistan', 'Doktor', 'Doçent', 'Profesör']

// İlk geçiş 100 TP, sonraki her geçiş bir öncekinden 20 TP daha fazla.
export const POINT_LEVELS = Array.from({ length: 50 }, (_, index) => ({
  number: index + 1,
  name: LEVEL_TITLES[Math.floor(index / 10)],
  minimum: 100 * index + 10 * index * (index - 1),
}))

export const POINT_RANK_PERIODS = [
  { id: 'weekly', label: 'Haftalık', description: 'Son 7 gün', days: 7 },
  { id: 'monthly', label: 'Aylık', description: 'Son 30 gün', days: 30 },
]

export const QUESTION_REWARDS = [5, 10, 15, 20, 30, 50]

export function pointLevel(xp = 0) {
  const total = Number.isFinite(Number(xp)) ? Math.max(0, Number(xp)) : 0
  const level = POINT_LEVELS.findLast(item => total >= item.minimum) || POINT_LEVELS[0]
  const next = POINT_LEVELS[level.number] || null
  const progress = next ? Math.min(100, Math.max(0, (total - level.minimum) / (next.minimum - level.minimum) * 100)) : 100
  return { ...level, next, progress }
}

