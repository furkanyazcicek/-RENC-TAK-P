import { STUDY_TOPICS_2027 } from '../../data/studyTopics2027.js'
import { HIGH_SCHOOL_CURRICULUM } from '../../data/highSchoolCurriculum.js'
import { listCurriculumTopics, normalizeIdentityLabel } from '../learning/curriculumIdentity.js'
import { splitSubjectTopic } from '../subjectSplit.js'

// 2026–27'de 8 ve 12 önceki programda. 5–7 ve 9–11'de sınav hedefi
// yıllar sonrasına ait olabilir, bu yüzden öğrencinin sınıfı öncelikli.
export function studyProgram(profile, mockExams = [], branchExams = []) {
  const target = profile?.target_exam
  const grade = Number(profile?.grade)
  if (target === 'KPSS') return 'KPSS'
  if ([5, 6, 7, 9, 10, 11].includes(grade)) return String(grade)
  if (grade === 8) return 'LGS'
  if (grade === 12) return 'YKS'
  if (target === 'LGS' || target === 'YKS') return target
  const latest = [...(mockExams ?? []), ...(branchExams ?? [])].reduce((last, row) => {
    if (!examProgram(row.exam_type)) return last
    return !last || row.exam_date > last.exam_date ? row : last
  }, null)
  return examProgram(latest?.exam_type) || 'YKS'
}

export function examProgram(type) {
  if (type === 'LGS' || type === 'KPSS') return type
  if (type === 'TYT' || type === 'AYT' || type === 'YKS') return 'YKS'
  return null
}

const subjectAliases = new Map([
  ['Türk Dili ve Edebiyatı', 'Edebiyat'],
  ['Din Kültürü ve Ahlak Bilgisi', 'Din Kültürü'],
  ['T.C. İnkılap Tarihi', 'T.C. İnkılap Tarihi ve Atatürkçülük'],
].map(([name, value]) => [normalizeIdentityLabel(name), value]))

export function studySubject(name) {
  return subjectAliases.get(normalizeIdentityLabel(name)) ?? name
}

// Yalnız aynı kapsamlı adlar. Ünite sonucunu alt konulara dağıtma.
const aliases = {
  YKS: {
    'mat.9.3.2.2': ['EBOB EKOK', 'OBEB OKEK'],
    'mat.9.3.4.1': ['Üslü Sayılar'],
    'mat.9.3.4.2': ['Köklü Sayılar'],
    'mat.9.3.5.1': ['Oran Orantı'],
    'mat.10.2': ['Fonksiyon Kavramı'],
    'mat.11.3.2': ['Parabol'],
    'mat.12.1.2': ['Logaritma'],
    'mat.12.2.1': ['Diziler'],
    'mat.9.4.5': ['Üçgende Alan'],
    'fiz.9.4.1': ['İş, Güç ve Enerji'],
    'kim.10.1.2': ['Mol'],
    'kim.12.1': ['Elektrokimya'],
    'bio.10.2.1': ['Kalıtım'],
    'tr.3': ['Paragraf', 'Paragrafta Anlam'],
    'tr.12': ['Fiilimsi'],
  },
  LGS: {
    'm.5': ['Olasılık'],
    'tr.4': ['Paragraf'],
    'tr.9': ['Fiilimsi'],
    'fen.2': ['İklim ve Hava Olayları'],
  },
}

const cache = new Map()
const keyOf = (subject, topic) => normalizeIdentityLabel(subject) + '|' + normalizeIdentityLabel(topic)

export function studyCatalog(program) {
  if (program !== 'KPSS' && !Object.hasOwn(STUDY_TOPICS_2027, program)) program = 'YKS'
  if (cache.has(program)) return cache.get(program)
  const entries = []
  const index = new Map()
  const grade = Number(program)
  const title = grade ? grade + '. sınıf' : program === 'KPSS' ? 'KPSS' : program + ' 2027'
  function add(subjectName, code, name, alternatives = []) {
    const subject = studySubject(subjectName)
    const key = program === 'KPSS' ? code : 'meb:2027:' + program + ':' + code
    // Sınıf bilgisi olmayan eski metin alanında aynı adlı temaları ayırt et.
    const topic = grade ? name + ' · ' + title : name
    const searchText = normalizeIdentityLabel([topic, ...alternatives].join(' '))
    const entry = { key, subject, topic, searchText, label: subject + ' - ' + topic }
    entries.push(entry)
    // Eski LGS kütüphanesinde geometri, matematiğin dışında tutuluyordu.
    if (program === 'LGS' && ['m.9', 'm.10', 'm.11', 'm.12'].includes(code)) {
      index.set(keyOf('Geometri', name), entry)
    }
    for (const variant of [topic, ...alternatives]) {
      const lookup = keyOf(subject, variant)
      index.set(lookup, index.has(lookup) && index.get(lookup) !== entry ? null : entry)
    }
  }

  if (program === 'KPSS') {
    for (const row of listCurriculumTopics({ examTypes: ['KPSS'] })) {
      add(row.subject, row.id, row.displayName)
    }
  } else {
    for (const [subject, topics] of Object.entries(STUDY_TOPICS_2027[program])) {
      for (const [code, name] of Object.entries(topics)) {
        add(subject, code, name, aliases[program]?.[code])
      }
    }
    if (grade >= 9) {
      HIGH_SCHOOL_CURRICULUM[grade].forEach(([subject, names], i) => {
        names.forEach((name, j) => {
          const topic = name + ' · ' + title
          if (!index.has(keyOf(studySubject(subject), topic))) add(subject, 'tema.' + i + '.' + j, name)
        })
      })
    }
  }
  function match(label) {
    const { subject, topic } = splitSubjectTopic(label)
    const lookup = keyOf(studySubject(subject), topic)
    return index.get(lookup) || null
  }
  const subjects = [...new Set(entries.map(entry => entry.subject))]
  const catalog = { program, title, entries, subjects, match }
  cache.set(program, catalog)
  return catalog
}
