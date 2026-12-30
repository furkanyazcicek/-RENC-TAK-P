import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { LESSONS } from '../src/content/lessons/index.js'
import { LEGACY_BUNDLED_QUESTION_SETS } from '../src/content/tests/bundledCatalog.js'
import { NARRATION_MANIFEST } from '../src/content/lessons/narrationManifest.js'
import { HAM_BILGI_NOTLARI } from '../src/content/hamBilgiNotlari.js'

const repo = new URL('../', import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('src/generated/learning-content-manifest.json', repo)))
assert.deepEqual(LESSONS, [])
assert.deepEqual(HAM_BILGI_NOTLARI, [])
assert.deepEqual(NARRATION_MANIFEST, {})
assert.deepEqual(LEGACY_BUNDLED_QUESTION_SETS, {})
assert.deepEqual(manifest.entries, [])

for (const base of ['public', 'dist']) {
  const folder = new URL(base + '/', repo)
  if (base === 'dist' && !existsSync(folder)) continue
  const forbidden = /^(?:atlas(?:-assets)?|lesson-assets|geometri-pilot|kutuphane-notlari|audio\/reels|TYT_[^/]*|LGS_[^/]*)(?:\/|$)|^assets\/(?:\w+Atlasi|PadisahGecidi|GeometriPilot|ders-icerikleri|QuestionBankReview|LessonPreview|Ingilizce|Fransizca|Almanca|Ispanyolca|ReelsSabitIvmeli\w*)-/
  for (const name of readdirSync(folder, { recursive: true })) {
    assert.doesNotMatch(name.replaceAll('\\', '/'), forbidden, `${base}/${name} pakete dahil edilmemeli`)
  }
}
console.log('Hazır ders, soru seti, not, anlatım ve atlas içeriği yok.')
