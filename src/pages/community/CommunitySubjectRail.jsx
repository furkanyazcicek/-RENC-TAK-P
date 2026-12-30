import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const illustrations = {
  '': 'genel',
  Matematik: 'matematik',
  Geometri: 'geometri',
  Türkçe: 'turkce',
  Edebiyat: 'turkce',
  'Türk Dili ve Edebiyatı': 'turkce',
  Coğrafya: 'cografya',
  Fizik: 'fizik',
  Kimya: 'kimya',
  Biyoloji: 'biyoloji',
  Tarih: 'tarih',
  İngilizce: 'ingilizce',
  'Din Kültürü ve Ahlak Bilgisi': 'turkce',
  'T.C. İnkılap Tarihi ve Atatürkçülük': 'tarih',
  'Fen Bilimleri': 'teleskop',
  Vatandaşlık: 'sohbet',
  Felsefe: 'sohbet',
  'Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)': 'sohbet',
}

const shortNames = {
  'Din Kültürü ve Ahlak Bilgisi': 'Din Kültürü',
  'Felsefe Grubu (Felsefe, Psikoloji, Sosyoloji, Mantık)': 'Felsefe Grubu',
  'T.C. İnkılap Tarihi ve Atatürkçülük': 'İnkılap Tarihi',
  'Türk Dili ve Edebiyatı': 'Edebiyat',
}

export default function CommunitySubjectRail({ subjects, value, onChange }) {
  const rail = useRef(null)
  const [canScroll, setCanScroll] = useState({ left: false, right: false })

  useEffect(() => {
    const list = rail.current
    const update = () => {
      const left = list.scrollLeft > 1
      const right = list.scrollWidth - list.clientWidth - list.scrollLeft > 1
      setCanScroll(previous => previous.left === left && previous.right === right ? previous : { left, right })
    }
    const observer = new ResizeObserver(update)
    observer.observe(list)
    list.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', update)
    }
  }, [subjects.length])

  useEffect(() => {
    const list = rail.current
    const current = list.querySelector('[aria-pressed="true"]')
    if (!current) return
    const start = current.offsetLeft
    const end = start + current.offsetWidth
    if (start < list.scrollLeft || end > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = start - (list.clientWidth - current.offsetWidth) / 2
    }
  }, [value, subjects.length])

  function page(direction) {
    rail.current.scrollBy({ left: direction * rail.current.clientWidth * .8 })
  }

  return (
    <div className="cd-subject-rail">
      <div className="cd-subjects" ref={rail} role="group" aria-label="Dersler">
        {['', ...subjects].map(subject => (
          <button
            key={subject}
            type="button"
            title={subject || 'Tüm dersler'}
            aria-label={subject || 'Tümü'}
            aria-pressed={subject === value}
            onClick={() => onChange(subject)}
          >
            <span className="cd-subject-illustration">
              <img src={`/images/deniz/${illustrations[subject] || 'genel'}.webp`} alt="" width="52" height="52" />
            </span>
            <span>{shortNames[subject] || subject || 'Tümü'}</span>
          </button>
        ))}
      </div>
      {canScroll.left && <button type="button" className="cd-icon cd-rail-back" aria-label="Önceki dersler" onClick={() => page(-1)}><ChevronLeft size={18} /></button>}
      {canScroll.right && <button type="button" className="cd-icon cd-rail-next" aria-label="Sonraki dersler" onClick={() => page(1)}><ChevronRight size={18} /></button>}
    </div>
  )
}
