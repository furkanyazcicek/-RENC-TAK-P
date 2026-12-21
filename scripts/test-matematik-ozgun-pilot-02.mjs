import assert from 'node:assert/strict'
import { access, readFile, readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'

const ROOT = process.cwd()
const BANK_ROOT = join(ROOT, 'TYT_Matematik_Soru_Bankasi')
const PILOT_ROOT = join(BANK_ROOT, '00_curriculum_and_research', 'ozgun_pilot_02')
const PRIOR_PILOT_ROOT = join(BANK_ROOT, '00_curriculum_and_research', 'ozgun_pilot_01')

function parseSections(markdown) {
  const parts = String(markdown).split(/^## Soru (\d+)\s*$/m)
  const sections = []
  for (let index = 1; index < parts.length; index += 2) {
    sections.push({ number: Number(parts[index]), body: parts[index + 1].trim() })
  }
  return sections
}

function parseQuestion(section) {
  const optionMatches = [...section.body.matchAll(/^([A-E])\)\s+(.+)$/gm)]
  const firstOptionIndex = optionMatches[0]?.index ?? section.body.length
  return {
    ...section,
    id: section.body.match(/`([^`]+)`/)?.[1],
    stem: section.body.slice(0, firstOptionIndex).replace(/`[^`]+`/, '').trim(),
    options: optionMatches.map((match) => ({ id: match[1], text: match[2].trim() })),
    visuals: [...section.body.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)].map((match) => ({
      alt: match[1].trim(),
      path: match[2].trim(),
    })),
  }
}

function normalize(value, { maskNumbers = false } = {}) {
  let text = String(value)
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/`[^`]+`/g, ' ')
    .toLocaleLowerCase('tr-TR')
  if (maskNumbers) text = text.replace(/\d+(?:[.,]\d+)?/g, 'SAYI')
  return text
    .replace(/\\(?:dfrac|frac|sqrt|left|right|cdot|equiv|pmod|in|mathbb|overline)/g, ' ')
    .replace(/[^a-zçğıöşü0-9]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function shingles(value, size = 3) {
  const tokens = normalize(value, { maskNumbers: true }).split(' ').filter(Boolean)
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

async function collectBankFiles() {
  const topicDirectories = (await readdir(BANK_ROOT, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && /^\d{2}_/.test(entry.name) && !entry.name.startsWith('00_'))
  const files = []
  for (const directory of topicDirectories) {
    const directoryPath = join(BANK_ROOT, directory.name)
    const entries = await readdir(directoryPath, { withFileTypes: true })
    entries.forEach((entry) => {
      if (entry.isFile() && /^test_\d+_questions\.md$/.test(entry.name)) {
        files.push(join(directoryPath, entry.name))
      }
    })
  }
  return files.sort()
}

function permutations(values) {
  if (values.length <= 1) return [values]
  return values.flatMap((value, index) => permutations(values.filter((_, itemIndex) => itemIndex !== index))
    .map((tail) => [value, ...tail]))
}

const [questionMarkdown, solutionMarkdown, manifestText, priorPilotMarkdown] = await Promise.all([
  readFile(join(PILOT_ROOT, 'pilot_questions.md'), 'utf8'),
  readFile(join(PILOT_ROOT, 'pilot_solutions.md'), 'utf8'),
  readFile(join(PILOT_ROOT, 'pilot_manifest.json'), 'utf8'),
  readFile(join(PRIOR_PILOT_ROOT, 'pilot_questions.md'), 'utf8'),
])

const questions = parseSections(questionMarkdown).map(parseQuestion)
const solutions = parseSections(solutionMarkdown)
const manifest = JSON.parse(manifestText)

assert.equal(manifest.schemaVersion, 'drkoc-math-authoring-pilot@1')
assert.equal(manifest.status, 'editorial_review', 'Editör onayı olmadan paket kataloğa açılamaz.')
assert.equal(manifest.topic, 'Sayı Basamakları')
assert.equal(questions.length, 10)
assert.equal(solutions.length, 10)
assert.equal(manifest.questions.length, 10)

questions.forEach((question, index) => {
  const expectedId = `MP-K02-P02-Q${String(index + 1).padStart(2, '0')}`
  assert.equal(question.number, index + 1)
  assert.equal(question.id, expectedId)
  assert.deepEqual(question.options.map((option) => option.id), ['A', 'B', 'C', 'D', 'E'])
  assert.equal(
    new Set(question.options.map((option) => option.text.replace(/\s+/g, '').toLocaleLowerCase('tr-TR'))).size,
    5,
    `${expectedId} seçenekleri farklı olmalı.`
  )
  question.visuals.forEach((visual) => assert.ok(visual.alt.length >= 24, `${expectedId} alternatif metni kısa.`))
})

const requiredFields = ['Doğru cevap', 'Kazanım', 'Çözüm', 'Neden doğru?', 'Çeldirici notu']
solutions.forEach((solution, index) => {
  requiredFields.forEach((field) => assert.ok(solution.body.includes(`**${field}`), `Soru ${index + 1}: ${field} eksik.`))
  const answer = solution.body.match(/\*\*Doğru cevap:\*\*\s*([A-E])/)?.[1]
  assert.equal(answer, manifest.questions[index].correctOptionId)
})

const answerDistribution = Object.fromEntries(['A', 'B', 'C', 'D', 'E'].map((letter) => [letter, 0]))
manifest.questions.forEach((question) => { answerDistribution[question.correctOptionId] += 1 })
assert.deepEqual(answerDistribution, { A: 2, B: 2, C: 2, D: 2, E: 2 })

const difficultyDistribution = manifest.questions.reduce((counts, question) => {
  counts[question.difficulty] = (counts[question.difficulty] || 0) + 1
  return counts
}, {})
assert.deepEqual(difficultyDistribution, { easy: 2, medium: 5, hard: 3 })

const referencedVisuals = questions.flatMap((question) => question.visuals.map((visual) => visual.path)).sort()
const manifestVisuals = manifest.questions.flatMap((question) => question.visual ? [question.visual] : []).sort()
assert.deepEqual(referencedVisuals, manifestVisuals)
assert.equal(referencedVisuals.length, 2)
await Promise.all(referencedVisuals.map(async (visualPath) => {
  assert.ok(!visualPath.startsWith('/') && !visualPath.includes('..'))
  await access(join(PILOT_ROOT, visualPath))
}))

assert.doesNotMatch(questionMarkdown, /\b(?:345|acil|bilgi\s+sarmal|elit(?:\s+karma)?|rehber(?:\s+matematik)?)\b/i)

// Bağımsız matematik kontrolleri
assert.equal((9 - 6) * 1000, 3000)
assert.equal(7 * 10 ** 5 + 4 * 10 ** 3 + 9 * 10 + 2, 704092)
assert.equal(4367 - 436, 3931)
const swappedSolutions = []
for (let a = 0; a <= 9; a += 1) {
  for (let b = 0; b <= 9; b += 1) {
    const original = 4000 + 100 * a + 10 * b + 6
    const swapped = 4000 + 100 * b + 10 * a + 6
    if (original - swapped === 270 && a + b === 11) swappedSolutions.push(original)
  }
}
assert.deepEqual(swappedSolutions, [4746])

const digitPermutations = permutations([0, 2, 4, 7])
const validFourDigitNumbers = digitPermutations
  .filter((digits) => digits[0] !== 0 && digits[0] > digits[3])
  .map((digits) => Number(digits.join('')))
assert.equal(validFourDigitNumbers.length, 12)
assert.equal(2 * 100000 + 13 * 10000 + 4 * 100 + 17 * 10 + 8, 330578)
assert.equal(9 + 90 * 2 + 151 * 3, 642)

const rotationOptions = [1429, 2496, 2857, 3751, 4998]
const matchingRotations = rotationOptions.filter((number) => {
  const text = String(number)
  const rotated = Number(`${text.slice(1)}${text[0]}`)
  return rotated === 3 * number + 1
})
assert.deepEqual(matchingRotations, [2857])

assert.equal(639 + 396 + 963, 1998)
assert.equal(6, 2 * 3)
assert.equal(9, 6 + 3)

const constrainedNumbers = permutations([0, 1, 2, 5, 7, 9])
  .filter((digits) => digits[0] !== 0 && digits.every((digit, index) => index === 0 || Math.abs(digit - digits[index - 1]) >= 3))
  .map((digits) => Number(digits.join('')))
assert.equal(Math.min(...constrainedNumbers), 150729)

// Mevcut 16.000 soru ve önceki özgün pilot ile tekrar/benzerlik taraması
const bankFiles = await collectBankFiles()
const comparisonQuestions = []
for (const file of bankFiles) {
  const markdown = await readFile(file, 'utf8')
  parseSections(markdown).map(parseQuestion).forEach((question) => {
    comparisonQuestions.push({ ...question, reference: `${relative(BANK_ROOT, file)}#Soru-${question.number}` })
  })
}
parseSections(priorPilotMarkdown).map(parseQuestion).forEach((question) => {
  comparisonQuestions.push({ ...question, reference: `ozgun_pilot_01#${question.id}` })
})

assert.equal(bankFiles.length, 1600)
assert.equal(comparisonQuestions.length, 16010)
const exactBodies = new Set(comparisonQuestions.map((question) => normalize(question.body)))
questions.forEach((question) => assert.ok(!exactBodies.has(normalize(question.body)), `${question.id} birebir tekrar ediyor.`))

const preparedComparisons = comparisonQuestions.map((question) => ({ ...question, grams: shingles(question.stem) }))
let closestMatch = { score: 0, pilotId: '', reference: '' }
questions.forEach((question) => {
  const grams = shingles(question.stem)
  preparedComparisons.forEach((candidate) => {
    const score = jaccard(grams, candidate.grams)
    if (score > closestMatch.score) closestMatch = { score, pilotId: question.id, reference: candidate.reference }
  })
})
assert.ok(closestMatch.score < 0.86, `${closestMatch.pilotId} fazla benzer: ${closestMatch.reference} (${closestMatch.score.toFixed(3)})`)

console.log(JSON.stringify({
  pilot: manifest.pilotId,
  questions: questions.length,
  solutions: solutions.length,
  visuals: referencedVisuals.length,
  answerDistribution,
  difficultyDistribution,
  comparedAgainst: comparisonQuestions.length,
  closestStructuralMatch: { ...closestMatch, score: Number(closestMatch.score.toFixed(3)) },
  status: 'passed',
}, null, 2))
