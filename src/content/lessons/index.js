// Bu sürümde uygulama ile birlikte ders dağıtılmıyor.
export const LESSONS = Object.freeze([])

/** Belirli bir dersi slug ile getirir. */
export function lessonBySlug(slug) {
  return LESSONS.find((lesson) => lesson.slug === slug) ?? null
}

/** Kütüphane yerleşimine göre gruplar — üretim durumunu görmek için. */
export function lessonsByPlacement() {
  const map = new Map()
  LESSONS.forEach((lesson) => {
    const key = `${lesson.placement.examType} · ${lesson.placement.subject} · ${lesson.placement.topic}`
    const list = map.get(key) ?? []
    list.push(lesson)
    map.set(key, list)
  })
  map.forEach((list) => list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)))
  return map
}
