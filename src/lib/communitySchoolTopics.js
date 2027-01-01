import { studyCatalog } from './curriculum/studyCatalog.js'

// Günlük çalışma ile aynı 2026–27 programları. 8 ve 12'de sınav yılı kataloğu kullanılır.
export function schoolTopics() {
  return ['5','6','7','LGS','9','10','11','YKS'].flatMap((program, index) => {
    const context = (index + 5) + '. sınıf'
    return studyCatalog(program).entries.map(({key, subject, topic}) => ({
      id: key, context, subject, topic: topic.replace(' · ' + context, ''),
    }))
  })
}
