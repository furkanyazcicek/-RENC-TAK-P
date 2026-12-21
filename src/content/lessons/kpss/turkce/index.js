import { TURKISH_LESSONS } from '../../turkce/catalog.js'
import { adaptCoreLesson } from '../adapt-core-lesson.js'

const bySlug = new Map(TURKISH_LESSONS.map((lesson) => [lesson.slug, lesson]))
const compactTables = {
  'turkce-ses-bilgisi': [
    ['Ünsüz yumuşaması', 'kitap + ı → kitabı', 'Sert ünsüz ünlüyle başlayan ek önünde değişir.'],
    ['Ünsüz benzeşmesi', 'ağaç + da → ağaçta', 'Ek başındaki ünsüz sertleşir.'],
    ['Ünlü düşmesi', 'burun + u → burnu', 'İkinci hecedeki dar ünlü düşebilir.'],
    ['Ünlü daralması', 'başla + yor → başlıyor', 'a/e, -yor önünde daralabilir.'],
  ],
  'turkce-yapi-bilgisi': [
    ['Kök', 'göz', 'Anlamlı en küçük yapı.'],
    ['Yapım eki', 'göz + lük', 'Yeni sözcük/gövde kurar.'],
    ['Çekim eki', 'ev + ler', 'Yeni sözlük anlamı üretmeden görev kurar.'],
    ['Gövde', 'gözlük', 'Köke yapım eki gelmiş biçim.'],
  ],
  'turkce-anlatim-bozuklugu': [
    ['Gereksiz sözcük', 'Geri iade etti.', 'İade zaten geri verme anlamı taşır.'],
    ['Anlam belirsizliği', 'Onu gördüğünü söyledi.', 'Kimin gördüğü bağlam olmadan açık olmayabilir.'],
    ['Özne-yüklem uyumu', 'Ben ve o geldi.', 'Birinci kişi ortak öznede yüklem “geldik” olmalı.'],
    ['Yanlış sözcük seçimi', 'Sorunu çözmek için çaba tüketti.', '“Çaba harcadı” ifadesi bağlama uygundur.'],
  ],
}
const groups = [
  ['Sözcükte Anlam', ['turkce-sozcukte-anlam']],
  ['Cümlede Anlam', ['turkce-cumlede-anlam']],
  ['Paragraf', ['turkce-paragraf-okuma', 'turkce-paragraf-ana-dusunce', 'turkce-paragraf-yapisi', 'turkce-paragraf-anlatim', 'turkce-dusunceyi-gelistirme']],
  ['Ses Bilgisi', ['turkce-ses-bilgisi']],
  ['Yapı Bilgisi', ['turkce-yapi-bilgisi']],
  ['Cümlenin Öğeleri', ['turkce-cumlenin-ogeleri']],
  ['Anlatım Bozuklukları', ['turkce-anlatim-bozuklugu']],
  ['Yazım Kuralları', ['turkce-yazim-kurallari']],
  ['Noktalama İşaretleri', ['turkce-noktalama']],
]

export const KPSS_TURKCE_DERSLERI = groups.flatMap(([topic, slugs], groupIndex) => {
  const nextTopic = groups[groupIndex + 1]?.[0]
  return slugs.map((slug, index) => {
    const source = bySlug.get(slug)
    if (!source) throw new Error(`KPSS Türkçe kaynak dersi eksik: ${slug}`)
    const lesson = adaptCoreLesson(source, {
      subject: 'Türkçe', topic, order: index + 1,
      nextTopic: slugs[index + 1] ? topic : nextTopic,
    })
    lesson.qualityProfile = 'kpss'
    if (slug === 'turkce-sozcukte-anlam') {
      const examNote = lesson.document.sections.flatMap((section) => section.blocks).find((block) => block.id === 'sozcuk-osym-exam')
      if (!examNote) throw new Error('KPSS Türkçe soru biçimi bloğu eksik')
      examNote.title = 'Soru biçimlerini tanı'
      examNote.body = 'Sözcükte anlam sorusu boşluğa uygun söz, altı çizili ifadenin karşılığı, aynı anlamda kullanım veya paragraf tonuna uygunluk üzerinden kurulabilir. Hedef, terimi ezberlemek kadar bağlamdaki kanıtı bulmaktır.'
    }
    if (compactTables[slug]) lesson.document.sections[1].blocks.push({
      id: lesson.slug + '-kpss-hizli-ayrim', type: 'table',
      title: 'Hızlı ayrım', columns: ['Kavram', 'Örnek', 'Kontrol'],
      rows: compactTables[slug], caption: 'Etiketi söylemeden önce örnekteki değişimi veya görevi göster.',
    })
    return lesson
  })
})
