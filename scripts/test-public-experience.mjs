import assert from 'node:assert/strict'
import { subjects, questions, findQuestions } from '../src/content/discover.js'
import { moduleAccess, moduleForPath } from '../src/lib/productScope.js'
import { readFile, access } from 'node:fs/promises'
import {
  EXPERIENCE_ACTIVITY,
  EXPERIENCE_EXAMS,
  EXPERIENCE_MONTHS,
  EXPERIENCE_PROFILE,
} from '../src/pages/experience/experienceData.js'

assert.equal(EXPERIENCE_MONTHS.length, 5, 'Örnek öğrenci geçmişi beş aylık olmalı.')
assert.ok(EXPERIENCE_EXAMS.length >= 5, 'Beş aya yayılan deneme geçmişi olmalı.')
assert.equal(EXPERIENCE_PROFILE.school, 'Örnek öğrenci profili', 'Profil sentetik olduğunu açıkça söylemeli.')
assert.ok(EXPERIENCE_ACTIVITY.every((item) => !Number.isNaN(Date.parse(item.date))), 'Etkinlik tarihleri geçerli olmalı.')

const appSource = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8')
assert.ok(appSource.includes('<LandingPage />'), 'Ziyaretçilerin keşif ekranı olmalı.')
assert.ok(appSource.includes('path="/deneyim/*"'), 'Deneyim rotası korunmalı.')
const experienceId = moduleForPath('/deneyim')
assert.equal(moduleAccess(experienceId, null), 'blocked')
assert.equal(moduleAccess(experienceId, 'teacher'), 'normal')

const checkImage = name => access(new URL('../public/images/deniz/' + name + '.webp', import.meta.url))
assert.equal(new Set(questions.map(q => q.id)).size, questions.length, 'Paylaşım kimlikleri benzersiz olmalı.')
for (const [id, name] of subjects) {
  await checkImage(id)
  if (id === 'genel') continue
  assert.ok(questions.some(q => q.subject === id), name + ' için örnek soru olmalı.')
  assert.ok(findQuestions(name.toLocaleUpperCase('tr')).some(q => q.subject === id), name + ' aranabilmeli.')
}
for (const q of questions) {
  assert.ok(q.question && q.author && q.steps.length && q.steps.every(Boolean))
  await checkImage('ogrenci-' + q.portrait)
}
assert.deepEqual(findQuestions(' FIZIK  '), findQuestions('fizik'))
assert.equal(findQuestions('fonksiyonlar matematik')[0].id, 'fonksiyon')
assert.equal(findQuestions('xyzabcde').length, 0)
for (const file of ['pages/LandingPageEnhanced.jsx', 'components/landing/DiscoverDialogs.jsx']) {
  const source = await readFile(new URL('../src/' + file, import.meta.url), 'utf8')
  assert.doesNotMatch(source, /AtlasDialog|onAtlas|discover-atlas|Günün sorusu/, 'Soru akışı ders ve cevaplarla sınırlı kalmalı.')
}

const demoFlowFiles = [
  'ExperienceRoutes.jsx',
  'ExperienceShell.jsx',
  'ExperienceDashboard.jsx',
  'ExperienceAnalytics.jsx',
]
const demoFlowSource = (await Promise.all(demoFlowFiles.map((file) => (
  readFile(new URL(`../src/pages/experience/${file}`, import.meta.url), 'utf8')
)))).join('\n')
assert.doesNotMatch(demoFlowSource, /supabaseClient|useContentActivity/, 'Demo akışı canlı veri yazma katmanına bağlanmamalı.')

assert.doesNotMatch(demoFlowSource, /KimyaAtlasi|ExperienceLesson|ExperienceTest|ExperienceLibraries|content\/(?:lessons|tests)/)
console.log('Public experience checks passed.')
