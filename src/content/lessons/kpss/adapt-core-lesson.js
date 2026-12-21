/** Kütüphanedeki özgün ortak kazanımları KPSS yerleşimine taşır. */
export function adaptCoreLesson(source, { subject, topic, order, nextTopic }) {
  const lesson = structuredClone(source)
  const slug = 'kpss-' + source.slug
  const rewrite = (value, key = '') => {
    if (Array.isArray(value)) return value.map((item) => rewrite(item))
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([childKey, item]) => [childKey, rewrite(item, childKey)]))
    }
    if (typeof value !== 'string') return value
    if (key === 'id') return value
    if (/url|src|image/i.test(key)) return value
    return value.replace(/\bTYT\b/g, 'KPSS').replace(/\bYKS\b/g, 'KPSS')
  }
  lesson.document = rewrite(lesson.document)
  lesson.slug = slug
  lesson.placement = { examType: 'KPSS', subject, topic }
  lesson.order = order
  if (subject === 'Tarih' || subject === 'Türkçe') lesson.title = source.title.split(':')[0]
  lesson.partLabel = `KPSS Lisans · ${subject === 'Türkçe' ? 'Genel Yetenek' : 'Genel Kültür'}`
  for (const section of lesson.document.sections) {
    for (const block of section.blocks) {
      if (block.type !== 'next_step') continue
      block.body = nextTopic ? `Sıradaki KPSS konusu: ${nextTopic}.` : 'Bu konunun kısa tekrarını tamamla ve yeni sorularla pekiştir.'
      block.topics = nextTopic ? [nextTopic] : []
    }
  }
  return lesson
}
