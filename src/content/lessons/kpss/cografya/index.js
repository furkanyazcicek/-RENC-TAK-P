import { KPSS_COGRAFYA_ORTAK_DERSLERI } from './ortak-dersler.js'
import tarimHayvancilikOrmancilik from './tarim-hayvancilik-ormancilik.js'
import bolgeler from './bolgeler.js'

const topicLessons = (topic) => KPSS_COGRAFYA_ORTAK_DERSLERI.filter((lesson) => lesson.placement.topic === topic)

export const KPSS_COGRAFYA_DERSLERI = [
  ...topicLessons("Türkiye'nin Yer Şekilleri"),
  ...topicLessons('İklim ve Bitki Örtüsü'),
  ...topicLessons('Nüfus ve Yerleşme'),
  tarimHayvancilikOrmancilik,
  ...topicLessons('Sanayi, Ulaşım ve Ticaret'),
  bolgeler,
  ...topicLessons("Türkiye'nin Jeopolitik Konumu"),
]
