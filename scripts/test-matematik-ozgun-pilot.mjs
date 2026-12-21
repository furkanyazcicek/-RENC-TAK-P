import assert from 'node:assert/strict'
import { access, readFile, readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'

const ROOT = process.cwd()
const BANK_ROOT = join(ROOT, 'TYT_Matematik_Soru_Bankasi')
const PILOT_ROOT = join(BANK_ROOT, '00_curriculum_and_research', 'ozgun_pilot_01')
const QUESTIONS_PATH = join(PILOT_ROOT, 'pilot_questions.md')
const SOLUTIONS_PATH = join(PILOT_ROOT, 'pilot_solutions.md')
const MANIFEST_PATH = join(PILOT_ROOT, 'pilot_manifest.json')

function parseQuestionSections(markdown) {
  const parts = markdown.split(/^## Soru (\d+)\s*$/m)
  const sections = []

  for (let index = 1; index < parts.length; index += 2) {
    sections.push({ number: Number(parts[index]), body: parts[index + 1].trim() })
  }

  return sections
}

function parsePilotQuestion(section) {
  const id = section.body.match(/`([^`]+)`/)?.[1]
  const optionMatches = [...section.body.matchAll(/^([A-E])\)\s+(.+)$/gm)]
  const firstOptionIndex = optionMatches[0]?.index ?? section.body.length
  const stem = section.body
    .slice(0, firstOptionIndex)
    .replace(/`[^`]+`/, '')
    .trim()

  return {
    ...section,
    id,
    stem,
    options: optionMatches.map((match) => ({ id: match[1], text: match[2].trim() })),
    visuals: [...section.body.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)].map((match) => ({
      alt: match[1].trim(),
      path: match[2].trim(),
    })),
  }
}

function normalizeText(value, { maskNumbers = false } = {}) {
  let normalized = String(value)
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/`[^`]+`/g, ' ')
    .toLocaleLowerCase('tr-TR')

  if (maskNumbers) normalized = normalized.replace(/\d+(?:[.,]\d+)?/g, 'SAYI')

  return normalized
    .replace(/\\(?:dfrac|frac|sqrt|left|right|cdot|equiv|pmod|in|mathbb|overline)/g, ' ')
    .replace(/[^a-zçğıöşü0-9]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function shingles(value, size = 3) {
  const tokens = normalizeText(value, { maskNumbers: true }).split(' ').filter(Boolean)
  if (tokens.length < size) return new Set([tokens.join(' ')])
  return new Set(tokens.slice(0, -size + 1).map((_, index) => tokens.slice(index, index + size).join(' ')))
}

function jaccard(left, right) {
  let intersection = 0
  left.forEach((item) => {
    if (right.has(item)) intersection += 1
  })
  return intersection / (left.size + right.size - intersection || 1)
}

async function collectBankQuestionFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []

  for (const entry of entries) {
    if (!entry.isDirectory() || !/^\d{2}_/.test(entry.name) || entry.name.startsWith('00_')) continue
    const topicPath = join(directory, entry.name)
    const topicEntries = await readdir(topicPath, { withFileTypes: true })
    topicEntries.forEach((topicEntry) => {
      if (topicEntry.isFile() && /^test_\d+_questions\.md$/.test(topicEntry.name)) {
        files.push(join(topicPath, topicEntry.name))
      }
    })
  }

  return files.sort()
}

const [questionMarkdown, solutionMarkdown, manifestText] = await Promise.all([
  readFile(QUESTIONS_PATH, 'utf8'),
  readFile(SOLUTIONS_PATH, 'utf8'),
  readFile(MANIFEST_PATH, 'utf8'),
])

const manifest = JSON.parse(manifestText)
const questions = parseQuestionSections(questionMarkdown).map(parsePilotQuestion)
const solutions = parseQuestionSections(solutionMarkdown)

assert.equal(manifest.schemaVersion, 'drkoc-math-authoring-pilot@1')
assert.equal(manifest.status, 'editorial_review', 'Pilot, editör onayından önce öğrenci kataloğuna açılamaz.')
assert.equal(questions.length, 10, 'Pilot tam olarak 10 soru içermeli.')
assert.equal(solutions.length, 10, 'Her pilot sorusunun çözümü bulunmalı.')
assert.equal(manifest.questionCount, 10)
assert.equal(manifest.questions.length, 10)

questions.forEach((question, index) => {
  const expectedId = `MP-K01-P01-Q${String(index + 1).padStart(2, '0')}`
  assert.equal(question.number, index + 1, 'Soru numaraları sıralı olmalı.')
  assert.equal(question.id, expectedId, `Soru ${index + 1} için kalıcı kimlik hatalı.`)
  assert.deepEqual(
    question.options.map((option) => option.id),
    ['A', 'B', 'C', 'D', 'E'],
    `${expectedId} tam A-E seçenek setine sahip olmalı.`
  )
  assert.equal(
    new Set(question.options.map((option) => option.text.replace(/\s+/g, '').toLocaleLowerCase('tr-TR'))).size,
    5,
    `${expectedId} seçenekleri birbirinden farklı olmalı.`
  )
  question.visuals.forEach((visual) => {
    assert.ok(visual.alt.length >= 24, `${expectedId} görselinin alternatif metni açıklayıcı olmalı.`)
  })
})

const requiredSolutionFields = ['Doğru cevap', 'Kazanım', 'Çözüm', 'Neden doğru?', 'Çeldirici notu']
solutions.forEach((solution, index) => {
  requiredSolutionFields.forEach((field) => {
    assert.ok(solution.body.includes(`**${field}`), `Soru ${index + 1} çözümünde “${field}” eksik.`)
  })
  const answer = solution.body.match(/\*\*Doğru cevap:\*\*\s*([A-E])/)?.[1]
  assert.equal(answer, manifest.questions[index].correctOptionId, `Soru ${index + 1} cevap anahtarı manifest ile uyuşmalı.`)
})

const answerDistribution = Object.fromEntries(['A', 'B', 'C', 'D', 'E'].map((letter) => [letter, 0]))
manifest.questions.forEach((question) => {
  assert.match(question.correctOptionId, /^[A-E]$/)
  answerDistribution[question.correctOptionId] += 1
})
assert.deepEqual(answerDistribution, { A: 2, B: 2, C: 2, D: 2, E: 2 }, 'Doğru cevaplar A-E arasında dengeli olmalı.')

const difficultyDistribution = manifest.questions.reduce((counts, question) => {
  counts[question.difficulty] = (counts[question.difficulty] || 0) + 1
  return counts
}, {})
assert.deepEqual(difficultyDistribution, { easy: 2, medium: 5, hard: 3 }, 'Pilotun zorluk dağılımı 2-5-3 olmalı.')

const referencedVisuals = questions.flatMap((question) => question.visuals.map((visual) => visual.path)).sort()
const manifestVisuals = manifest.questions.flatMap((question) => question.visual ? [question.visual] : []).sort()
assert.deepEqual(referencedVisuals, manifestVisuals, 'Soru ve manifest görsel yolları aynı olmalı.')
await Promise.all(referencedVisuals.map(async (visualPath) => {
  assert.ok(!visualPath.startsWith('/') && !visualPath.includes('..'), 'Görsel yolu pilot klasörü içinde kalmalı.')
  await access(join(PILOT_ROOT, visualPath))
}))

assert.doesNotMatch(
  questionMarkdown,
  /\b(?:345|acil|bilgi\s+sarmal|elit(?:\s+karma)?|rehber(?:\s+matematik)?)\b/i,
  'Kaynak yayın adları soru metnine taşınmamalı.'
)

// Bağımsız matematik doğrulamaları: cevap anahtarının yalnız metinle eşleşmesi yeterli değildir.
assert.equal(3 - 11, -8)
assert.equal(3 * (8 - (6 - 2 * -3)) + 5, -7)

const parityExpressions = {
  A: (x, y) => x + y,
  B: (x, y) => x ** 2 + y,
  C: (x, y) => (x + 1) * (y + 2),
  D: (x, y) => x ** 2 + 2 * y + 1,
  E: (_x, y) => y * (y + 2),
}
const parityInputs = []
for (let x = -9; x <= 9; x += 2) {
  for (let y = -10; y <= 10; y += 2) parityInputs.push([x, y])
}
const alwaysTwoModuloFour = Object.entries(parityExpressions)
  .filter(([, expression]) => parityInputs.every(([x, y]) => {
    const value = expression(x, y)
    return value % 2 === 0 && value % 4 !== 0
  }))
  .map(([letter]) => letter)
assert.deepEqual(alwaysTwoModuloFour, ['D'])

assert.equal(26 * 28, 728)
assert.equal(Math.sqrt(3) + -Math.sqrt(3), 0)
assert.ok(Math.abs(Math.sqrt(3) * -Math.sqrt(3) + 3) < Number.EPSILON * 4)
assert.deepEqual(
  Array.from({ length: 41 }, (_, index) => index - 20).filter((value) => Math.abs(value - 0.5) < 4),
  [-3, -2, -1, 0, 1, 2, 3, 4]
)
assert.equal((-3) ** 2, 9)
const operation = (a, b) => 2 * a - b
assert.equal(operation(operation(2, -1), 4), 6)
assert.equal([24, 28, 32, 36, 40].reduce((sum, value) => sum + value, 0), 160)
for (let n = -50; n <= 50; n += 1) {
  const output = (n - 2) * (n - 1) * n * (n + 1) + 1
  assert.ok(Number.isInteger(Math.sqrt(output)), `Soru 10 özdeşliği n=${n} için tam kare üretmeli.`)
}

// Mevcut 16.000 soruya karşı tam ve yüksek yapısal benzerlik taraması.
const bankFiles = await collectBankQuestionFiles(BANK_ROOT)
const bankQuestions = []
for (const file of bankFiles) {
  const markdown = await readFile(file, 'utf8')
  parseQuestionSections(markdown).forEach((section) => {
    const parsed = parsePilotQuestion(section)
    bankQuestions.push({ file, number: section.number, body: section.body, stem: parsed.stem })
  })
}
assert.equal(bankFiles.length, 1600, 'Karşılaştırma için 1.600 mevcut test dosyası okunmalı.')
assert.equal(bankQuestions.length, 16000, 'Karşılaştırma 16.000 mevcut sorunun tamamını kapsamalı.')

const existingExactBodies = new Set(bankQuestions.map((question) => normalizeText(question.body)))
questions.forEach((question) => {
  assert.ok(!existingExactBodies.has(normalizeText(question.body)), `${question.id} mevcut bankada birebir tekrar ediyor.`)
})

let closestMatch = { score: 0, pilotId: '', bankRef: '' }
const preparedBankStems = bankQuestions.map((question) => ({ ...question, grams: shingles(question.stem) }))
questions.forEach((question) => {
  const pilotGrams = shingles(question.stem)
  preparedBankStems.forEach((candidate) => {
    const score = jaccard(pilotGrams, candidate.grams)
    if (score > closestMatch.score) {
      closestMatch = {
        score,
        pilotId: question.id,
        bankRef: `${relative(BANK_ROOT, candidate.file)}#Soru-${candidate.number}`,
      }
    }
  })
})
assert.ok(
  closestMatch.score < 0.86,
  `${closestMatch.pilotId}, mevcut bankadaki ${closestMatch.bankRef} ile fazla benzer (${closestMatch.score.toFixed(3)}).`
)

console.log(JSON.stringify({
  pilot: manifest.pilotId,
  questions: questions.length,
  solutions: solutions.length,
  visuals: referencedVisuals.length,
  answerDistribution,
  difficultyDistribution,
  comparedAgainst: bankQuestions.length,
  closestStructuralMatch: {
    ...closestMatch,
    score: Number(closestMatch.score.toFixed(3)),
  },
  status: 'passed',
}, null, 2))
