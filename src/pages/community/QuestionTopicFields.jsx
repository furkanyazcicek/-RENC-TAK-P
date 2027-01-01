import { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'

const schoolLevel = value => /^([5-9]|1[0-2])[.] sınıf$/.test(value)

export default function QuestionTopicFields({ catalog, grade, disabled, onChange, children }) {
  const { classes, exams } = useMemo(() => {
    const levels = [...new Set(catalog.map(item => item.context))]
    return {
      classes: levels.filter(schoolLevel).sort((a,b) => parseInt(a) - parseInt(b)),
      exams: levels.filter(level => !schoolLevel(level)),
    }
  }, [catalog])
  const ownClass = grade + '. sınıf'
  const defaultExam = grade <= 8 ? 'LGS' : 'TYT'
  const firstExam = exams.includes(defaultExam) ? defaultExam : exams[0]
  const firstClass = classes.includes(ownClass) ? ownClass : classes[0]
  const [level, setLevel] = useState(classes.includes(ownClass) ? ownClass : firstExam || firstClass)
  const [subject, setSubject] = useState('')
  const [topicId, setTopicId] = useState('')
  const school = schoolLevel(level)
  const rows = useMemo(() => catalog.filter(row => row.context === level), [catalog, level])
  const subjects = [...new Set(rows.map(row => row.subject))]
  const topics = rows.filter(row => row.subject === subject)
  const topic = topics.find(row => row.id === topicId)

  function changeLevel(value) {
    if (level === value) return
    setLevel(value)
    changeSubject('')
  }
  function changeSubject(value) {
    setSubject(value)
    setTopicId('')
    onChange(null)
  }
  return <fieldset className="cd-composer-details" disabled={disabled}>
    <legend className="sr-only">Soru bilgileri</legend>
    {classes.length > 0 && exams.length > 0 && <div className="cd-segment cd-question-level" role="group" aria-label="Soru düzeyi">
      <button type="button" aria-pressed={school} onClick={() => !school && changeLevel(firstClass)}>Sınıf</button>
      <button type="button" aria-pressed={!school} onClick={() => school && changeLevel(firstExam)}>Sınav</button>
    </div>}
    <div className="cd-composer-detail-grid">
      <label>{school ? 'Sınıf düzeyi' : 'Sınav türü'}<span className="cd-filter-select">
        <select value={level} onChange={event => changeLevel(event.target.value)}>
          {(school ? classes : exams).map(item => <option key={item}>{item}</option>)}
        </select><ChevronDown size={16} aria-hidden="true" />
      </span></label>
      <label>Ders<span className="cd-filter-select cd-topic-choice">
        {subject && <span aria-hidden="true">{subject}</span>}
        <select required value={subject} onChange={event => changeSubject(event.target.value)}>
          <option value="">Ders seç</option>
          {subjects.map(item => <option key={item}>{item}</option>)}
        </select><ChevronDown size={16} aria-hidden="true" />
      </span></label>
      <label className="cd-question-topic">Konu<span className="cd-filter-select cd-topic-choice">
        {topic && <span aria-hidden="true">{topic.topic}</span>}
        <select required disabled={!subject} value={topicId} onChange={event => {
          const id = event.target.value
          setTopicId(id)
          onChange(topics.find(item => item.id === id) || null)
        }}>
          <option value="">Konu seç</option>
          {topics.map(item => <option key={item.id} value={item.id}>{item.topic}</option>)}
        </select><ChevronDown size={16} aria-hidden="true" />
      </span></label>
      {children}
    </div>
  </fieldset>
}
