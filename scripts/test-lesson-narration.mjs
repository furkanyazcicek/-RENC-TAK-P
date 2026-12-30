import assert from 'node:assert/strict'
import { buildVoiceInstructions, createTtsProvider } from '../api/_lib/tts/index.js'
import { legacyHandler as narrateHandler } from '../api/lessons/narrate.js'
import { registerAudioElement, stopAllLessonAudio } from '../src/lib/lessonAudioBus.js'
import {
  buildNarrationItems,
  findAdjacentSectionIndex,
  isNarrationEnabled,
  narrationAudioUrl,
  readNarrationProgress,
  writeNarrationProgress,
} from '../src/lib/lessonNarration.js'

const checks = []
async function check(label, test) {
  try {
    await test()
    checks.push([label, true])
  } catch (error) {
    checks.push([label, false, error])
  }
}

const slug = 'test-narration'
await check('Uygulamada paketli sesli ders yok', () => {
  assert.equal(isNarrationEnabled(slug), false)
  assert.deepEqual(buildNarrationItems({ sections: [] }, slug), [])
})

await check('Bölüm atlama ilk anlatım bloğuna gider', () => {
  const items = Array.from({ length: 8 }, (_, sectionIndex) => ({ sectionIndex }))
  assert.equal(findAdjacentSectionIndex(items, 0, 1), 1)
  assert.equal(findAdjacentSectionIndex(items, 4, -1), 3)
  assert.equal(findAdjacentSectionIndex(items, 0, -1), -1)
  assert.equal(findAdjacentSectionIndex(items, items.length - 1, 1), -1)
})

await check('Tekrar oynatma aynı sürümlü ses URL’sini kullanır', () => {
  const args = { lessonSlug: slug, blockId: 'audio-1', script: 'aynı anlatım' }
  assert.equal(narrationAudioUrl(args), narrationAudioUrl(args))
  assert.notEqual(narrationAudioUrl(args), narrationAudioUrl({ ...args, script: 'değişen anlatım' }))
  assert.ok(!narrationAudioUrl(args).includes(args.script))
})

await check('Sayfa yenilemede konum ve hız geri gelir, oynatma kendiliğinden başlamaz', () => {
  const values = new Map()
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
  writeNarrationProgress(storage, slug, { index: 3, currentTime: 18.4, rate: 1.5 })
  const restored = readNarrationProgress(storage, slug, 8)
  assert.deepEqual(restored, { index: 3, currentTime: 18.4, rate: 1.5 })
  assert.equal('playing' in restored, false)
})

await check('OpenAI adapter mevcut sunucu anahtarını kullanıp ses akışını korur', async () => {
  let request
  const provider = createTtsProvider({
    env: { TTS_PROVIDER: 'openai', OPENAI_API_KEY: 'test-only', TTS_VOICE_ID: 'coral' },
    fetchImpl: async (url, options) => {
      request = { url, options }
      return new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'audio/mpeg' } })
    },
  })
  const audio = await provider.generateSpeech({ text: 'Merhaba', language: 'tr-TR' })
  const bytes = new Uint8Array(await new Response(audio.body).arrayBuffer())
  const body = JSON.parse(request.options.body)
  assert.equal(provider.available, true)
  assert.match(request.url, /\/audio\/speech$/)
  assert.equal(body.input, 'Merhaba')
  assert.equal(body.voice, 'coral')
  assert.deepEqual([...bytes], [1, 2, 3])
})

/**
 * PARA GÜVENLİĞİ
 * Projede AI koç için zaten bir OPENAI_API_KEY tanımlı. Sağlayıcı yalnızca
 * anahtar var diye kendiliğinden açılsaydı, seslendirme kimse istemeden
 * çalışmaya ve fatura üretmeye başlardı. Bu yüzden açılış AÇIK BİR TERCİHE
 * bağlıdır: TTS_PROVIDER yazılmadıkça ses üretilmez.
 */
await check('Ses sağlayıcısı açıkça seçilmeden kendiliğinden açılmaz', () => {
  const provider = createTtsProvider({ env: { OPENAI_API_KEY: 'test-only' }, fetchImpl: async () => new Response() })
  assert.equal(provider.available, false)
  assert.equal(provider.reason, 'not_configured')
})

await check('Sağlayıcı seçiliyse mevcut OPENAI_API_KEY yeniden kullanılır', () => {
  const provider = createTtsProvider({
    env: { TTS_PROVIDER: 'openai', OPENAI_API_KEY: 'test-only' },
    fetchImpl: async () => new Response(),
  })
  assert.equal(provider.id, 'openai')
  assert.equal(provider.available, true)
})

await check('Geçersiz anahtar yukarı akış hatasına çevrilir', async () => {
  const provider = createTtsProvider({
    env: { TTS_PROVIDER: 'openai', OPENAI_API_KEY: 'invalid-test-only' },
    fetchImpl: async () => new Response('{}', { status: 401, headers: { 'content-type': 'application/json' } }),
  })
  await assert.rejects(provider.generateSpeech({ text: 'Merhaba' }), (error) => error.code === 'upstream_error')
})

await check('Yapılandırılmamış adapter güvenli hata verir', async () => {
  const provider = createTtsProvider({ env: { TTS_PROVIDER: 'none' } })
  assert.equal(provider.available, false)
  await assert.rejects(provider.generateSpeech({ text: 'x' }), /not_configured/)
})

await check('Sesli anlatımı kapalı bir ders API’den ses alamaz', async () => {
  const response = mockResponse()
  await narrateHandler({ method: 'GET', query: { lesson: 'hucre-organeller', block: 'or-giris-audio' } }, response)
  assert.equal(response.statusCode, 404)
})

await check('ElevenLabs adapteri aynı sözleşmeyle çalışır', async () => {
  let istek
  const provider = createTtsProvider({
    env: { TTS_PROVIDER: 'elevenlabs', ELEVENLABS_API_KEY: 'test-only', TTS_VOICE_ID: 'ses-1' },
    fetchImpl: async (url, options) => {
      istek = { url, options }
      return new Response(new Uint8Array([1]), { headers: { 'content-type': 'audio/mpeg' } })
    },
  })
  const audio = await provider.generateSpeech({ text: 'Merhaba', language: 'tr-TR', style: 'yavaş konuş' })
  const body = JSON.parse(istek.options.body)
  assert.equal(provider.id, 'elevenlabs')
  assert.match(istek.url, /text-to-speech\/ses-1/)
  assert.equal(body.text, 'Merhaba')
  assert.equal(body.language_code, 'tr')
  assert.equal(audio.provider, 'elevenlabs')
})

await check('ElevenLabs ses kimliği verilmezse sessizce devre dışı kalır', () => {
  const provider = createTtsProvider({ env: { TTS_PROVIDER: 'elevenlabs', ELEVENLABS_API_KEY: 'x' }, fetchImpl: async () => new Response() })
  assert.equal(provider.available, false)
})

await check('Öğretmen tonu yönergesi her seslendirmede gönderilir', () => {
  const instructions = buildVoiceInstructions({ language: 'tr-TR', style: 'Sakin ol.' })
  assert.match(instructions, /öğretmen/)
  assert.match(instructions, /Sakin ol\./)
})

/* ==================================================================
   AYNI ANDA TEK SES
   ================================================================== */

/** Gerçek <audio> öğesinin ortak hat için kullandığı yüzeyini taklit eder. */
function sahteSesOgesi() {
  const dinleyiciler = {}
  return {
    paused: true,
    addEventListener: (ad, islev) => { dinleyiciler[ad] = islev },
    removeEventListener: (ad) => { delete dinleyiciler[ad] },
    pause() { this.paused = true },
    play() { this.paused = false; dinleyiciler.play?.() },
  }
}

await check('İkinci ses başlayınca birincisi susar', () => {
  const birinci = sahteSesOgesi()
  const ikinci = sahteSesOgesi()
  const birinciBirak = registerAudioElement(birinci)
  const ikinciBirak = registerAudioElement(ikinci)

  birinci.play()
  assert.equal(birinci.paused, false)

  ikinci.play()
  assert.equal(ikinci.paused, false)
  assert.equal(birinci.paused, true, 'iki ses aynı anda çalıyor')

  stopAllLessonAudio()
  assert.equal(ikinci.paused, true)

  birinciBirak()
  ikinciBirak()
})

await check('Hattan ayrılan oynatıcı başkalarını artık durduramaz', () => {
  const kalan = sahteSesOgesi()
  const ayrilan = sahteSesOgesi()
  const kalanBirak = registerAudioElement(kalan)
  const ayrilanBirak = registerAudioElement(ayrilan)
  ayrilanBirak()

  kalan.play()
  ayrilan.play()
  assert.equal(kalan.paused, false, 'ayrılmış oynatıcı hâlâ hatta duruyor')
  kalanBirak()
})

checks.forEach(([label, pass, error]) => {
  console.log(`${pass ? '✓' : '✗'} ${label}`)
  if (!pass) console.error(error)
})
process.exitCode = checks.some(([, pass]) => !pass) ? 1 : 0

function mockResponse() {
  return {
    statusCode: 200,
    headers: {},
    chunks: [],
    jsonBody: null,
    setHeader(name, value) { this.headers[name.toLowerCase()] = value },
    status(value) { this.statusCode = value; return this },
    json(value) { this.jsonBody = value; return this },
    write(value) { this.chunks.push(Buffer.from(value)) },
    end(value) { if (value) this.chunks.push(Buffer.from(value)); return this },
  }
}

function restoreEnv(key, value) {
  if (value === undefined) delete process.env[key]
  else process.env[key] = value
}
