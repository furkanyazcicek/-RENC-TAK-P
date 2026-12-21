import { TYT_HISTORY_LESSONS } from '../../tarih/tyt-tarih-kutuphanesi.js'
import { adaptCoreLesson } from '../adapt-core-lesson.js'
import { addKpssHistoryPractice } from './uygulamalar.js'

const bySlug = new Map(TYT_HISTORY_LESSONS.map((lesson) => [lesson.slug, lesson]))
const groups = [
  ['İlk ve Orta Çağlarda Türk Tarihi', ['islamiyet-oncesi-turk-tarihi']],
  ['İslamiyet ve Türkler', ['islam-tarihi-ve-uygarligi', 'turk-islam-devletleri']],
  ['Türkiye Selçuklu Devleti', ['turkiye-tarihi-selcuklular-beylikler']],
  ['Osmanlı Kuruluş ve Yükseliş Dönemi', ['osmanli-devleti-kurulus', 'osmanli-yukselme', 'osmanli-kultur-ve-medeniyeti']],
  ['Osmanlı Duraklama ve Gerileme Dönemi', ['on-yedinci-yuzyil-osmanli', 'on-sekizinci-yuzyil-osmanli', 'on-dokuzuncu-yuzyil-osmanli', 'balta-limani-ve-osmanli-ekonomisi']],
  ['XX. Yüzyılda Osmanlı Devleti', ['yirminci-yuzyil-baslarinda-osmanli', 'trablusgarp-savasi', 'balkan-savaslari', 'birinci-dunya-savasi', 'mondros-ve-isgaller']],
  ['Milli Mücadele Dönemi', ['milli-mucadele-hazirlik', 'kurtulus-savasi']],
  ['Atatürk İlke ve İnkılapları', ['ataturk-ilke-ve-inkilaplari', 'ataturk-donemi-ic-dis-politika']],
  ['Atatürk Sonrası Türkiye ve Dünya', ['ikinci-dunya-savasi-ve-sonrasi']],
]

export const KPSS_TARIH_DERSLERI = groups.flatMap(([topic, slugs], groupIndex) => {
  const nextTopic = groups[groupIndex + 1]?.[0]
  return slugs.map((slug, index) => {
    const source = bySlug.get(slug)
    if (!source) throw new Error(`KPSS Tarih kaynak dersi eksik: ${slug}`)
    return addKpssHistoryPractice(adaptCoreLesson(source, {
      subject: 'Tarih', topic, order: index + 1,
      nextTopic: slugs[index + 1] ? topic : nextTopic,
    }), slug, topic, index === slugs.length - 1)
  })
})
