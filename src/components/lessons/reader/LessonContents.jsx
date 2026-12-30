import { Check } from '../../ui/ArtIcon.js'
import { Inline } from './Prose'

function ContentsList({ sections, completedSections, documentTitle }) {
  return (
    <ol className="lesson-book-contents-list">
      {sections.map((section, index) => {
        const completed = completedSections?.has(section.id)
        return (
          <li key={section.id}>
            <a href={`#${section.id}`} className="lesson-book-contents-link">
              <span className="lesson-book-contents-number" aria-hidden="true">
                {completed ? <Check size={14} strokeWidth={2.5} /> : String(index + 1).padStart(2, '0')}
              </span>
              <span><Inline text={index === 0 && section.title === documentTitle ? 'Konuya giriş' : section.title} /></span>
              {completed && <span className="sr-only">, tamamlandı</span>}
            </a>
          </li>
        )
      })}
    </ol>
  )
}

export default function LessonContents({ document, title, completedSections }) {
  const sections = document.sections ?? []
  if (!sections.length) return null

  const completedCount = sections.filter((section) => completedSections?.has(section.id)).length

  return (
    <nav className="lesson-book-contents" aria-label="Ders içindekiler">
      <div className="lesson-book-contents-desktop">
        <p className="lesson-book-contents-eyebrow">İçindekiler</p>
        <ContentsList sections={sections} completedSections={completedSections} documentTitle={title} />
        <p className="lesson-book-contents-progress">{completedCount} / {sections.length} bölüm tamamlandı</p>
      </div>
      <details className="lesson-book-contents-mobile">
        <summary>İçindekiler <span>{completedCount} / {sections.length}</span></summary>
        <ContentsList sections={sections} completedSections={completedSections} documentTitle={title} />
      </details>
    </nav>
  )
}
