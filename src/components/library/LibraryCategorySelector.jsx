import { ArrowUpRight, Award, BookOpen, Briefcase, ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react'
import { GRADE_COLLECTIONS } from '../../data/highSchoolCurriculum'
import { slugifyLibraryValue } from '../../lib/libraryRoutes'
import '../../styles/library.css'

const exams = [
  { key: 'LGS', Icon: GraduationCap },
  { key: 'TYT', Icon: BookOpen },
  { key: 'AYT', Icon: Award },
  { key: 'KPSS', Icon: Briefcase },
]

const subjectImages = new Set([
  'matematik', 'turkce', 'geometri', 'fizik', 'kimya', 'biyoloji', 'cografya', 'tarih', 'ingilizce',
])

export function LibraryHeading({ items, children }) {
  return (
    <header className="library-title">
      <nav aria-label="Kütüphane yolu">
        {items.slice(0, -1).map(({ label, onClick }, index) => (
          <span key={index}>
            {index > 0 && <ChevronRight size={14} aria-hidden="true" />}
            <button className="focus-ring" type="button" onClick={onClick}>
              {index === 0 && <ChevronLeft size={16} aria-hidden="true" />}
              {label}
            </button>
          </span>
        ))}
      </nav>
      <h1>{items.at(-1).label}</h1>
      {children}
    </header>
  )
}

export function SubjectChoice({ subject, onSelect, children }) {
  const slug = slugifyLibraryValue(subject.name)
  const art = subjectImages.has(slug) ? slug : 'genel'
  return (
    <button className="library-subject focus-ring" type="button" onClick={() => onSelect(subject)}>
      <img alt="" src={`/images/deniz/${art}.webp`} width="56" height="56" />
      <span><strong>{subject.name}</strong><small>{children}</small></span>
      <ChevronRight size={18} aria-hidden="true" />
    </button>
  )
}

function CollectionSize({ stats }) {
  const { subjects, topics, items } = stats
  return <small>{subjects} ders · {topics} konu{items > 0 && ` · ${items} içerik`}</small>
}

export default function LibraryCategorySelector({ statsForKey, onSelect }) {
  return (
    <div className="library-categories">
      <section aria-labelledby="library-exams">
        <h2 id="library-exams">Sınavlar</h2>
        <div className="library-exams">
          {exams.map(({ key, Icon }) => (
            <button key={key} type="button" className="focus-ring" onClick={() => onSelect(key)}>
              <span><Icon size={23} aria-hidden="true" /><strong>{key}</strong><ArrowUpRight size={20} aria-hidden="true" /></span>
              {statsForKey && <CollectionSize stats={statsForKey(key)} />}
            </button>
          ))}
        </div>
      </section>
      <section aria-labelledby="library-grades">
        <h2 id="library-grades">Lise dersleri</h2>
        <div className="library-grades">
          {GRADE_COLLECTIONS.map(({ key, label }) => (
            <button key={key} type="button" className="focus-ring" onClick={() => onSelect(key)}>
              <strong>{label}</strong>
              {statsForKey && <CollectionSize stats={statsForKey(key)} />}
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          ))}
        </div>
        <p>MEB Türkiye Yüzyılı Maarif Modeli · 2026 öğretim programları</p>
      </section>
    </div>
  )
}
