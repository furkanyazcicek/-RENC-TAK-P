export const HAM_BILGI_NOTLARI = Object.freeze([])

/**
 * Bir konunun ham bilgi notlarını döndürür; yoksa boş dizi.
 *
 * Bir konu birden çok not taşıyabilir: MEB üniteleri kimi derste
 * çok geniştir ("Devrimler Çağı" gibi) ve tek PDF'e sığmaz.
 */
export function hamBilgiNotlariBul({ examType, subject, topic }) {
  return HAM_BILGI_NOTLARI.filter(
    (kayit) =>
      kayit.sinav === examType &&
      kayit.ders === subject &&
      kayit.konu === topic,
  )
}

/** Konunun ilk ham bilgi notunu döndürür; yoksa null. */
export function hamBilgiNotuBul(secim) {
  return hamBilgiNotlariBul(secim)[0] ?? null
}

export default HAM_BILGI_NOTLARI
