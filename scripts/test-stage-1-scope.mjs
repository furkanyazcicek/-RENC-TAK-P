import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MODULES, moduleForPath, moduleAccess, hasPrivateLessonAccess, moduleApiEnabled, studentNotificationKinds } from '../src/lib/productScope.js'
import { STUDENT_NAV, activeNavPath, navForRole } from '../src/lib/navigation.js'
import { guardedModuleHandler } from '../api/_lib/moduleGate.js'

const paths = ['/anasayfa', '/gunluk-takip', '/analiz', '/sorular', '/defterim']
assert.deepEqual(STUDENT_NAV.map(x => x.to), paths)
assert.ok(STUDENT_NAV.every(x => x.primary))
assert.equal(activeNavPath(STUDENT_NAV, '/analiz/denemeler'), '/analiz')
assert.equal(activeNavPath(STUDENT_NAV, '/defterim/abc'), '/defterim')
for (const path of [...paths, '/analiz/denemeler', '/denemeler', '/profil', '/update-password']) {
  assert.equal(moduleAccess(moduleForPath(path), 'student'), 'normal', path)
}
for (const [id, mod] of Object.entries(MODULES)) {
  for (const path of mod.paths) {
    assert.equal(moduleForPath(path), id, path)
    assert.equal(moduleForPath(path.toUpperCase() + '/'), id)
    assert.equal(moduleForPath(path + '/example'), id)
    if (!mod.student) {
      assert.equal(moduleAccess(id, 'student'), mod.privateLesson ? 'private' : 'blocked')
      assert.equal(moduleAccess(id, null), 'blocked')
      assert.equal(moduleAccess(id, 'student', true), mod.privateLesson ? 'normal' : 'blocked')
    }
  }
}
assert.equal(moduleForPath('/%73oru%2Dcoz/gecmis'), 'aiSolve')
assert.equal(moduleForPath('/kutuphane/%73orular/tyt'), 'questionLibrary')
assert.equal(moduleForPath('/kutuphane/notlar/ders/abc'), 'lessonLibrary')
assert.equal(moduleForPath('/notlar/test/konu/test'), 'questionLibrary')
assert.deepEqual(studentNotificationKinds(), ['question_replied'])
assert.deepEqual(studentNotificationKinds(true), ['question_replied', 'message', 'homework_assigned'])
assert.equal(moduleForPath('/ogretmen/ogrenci/abc'), null)
assert.equal(moduleForPath('/soru-coz-extra'), null)
assert.equal(hasPrivateLessonAccess([{teacher_id:'t',status:'pending'}]), false)
assert.equal(hasPrivateLessonAccess([{teacher_id:'t',status:'active'}]), true)
assert.equal(hasPrivateLessonAccess(null), false)
for (const id of ['messages','homework','liveLessons','lessonLibrary','questionLibrary','notebooks','questions']) {
  assert.equal(moduleAccess(id, 'teacher'), 'normal', id)
}
assert.equal(moduleAccess('account', 'parent'), 'normal')
assert.equal(moduleAccess('messages', 'parent'), 'normal')
assert.ok(navForRole('teacher').length > 0 && navForRole('parent').length > 0)
for (const id of ['aiSolve','aiCoach','narration','lessonGeneration']) assert.equal(moduleApiEnabled(id), false)
let called = false
const sentinel = guardedModuleHandler('aiCoach', () => { called = true })
function response() {
  return { headers: {}, setHeader(k,v){this.headers[k]=v}, status(n){this.code=n;return this}, json(b){this.body=b;return this} }
}
const res = response()
await sentinel({}, res)
assert.equal(called, false)
assert.equal(res.code, 403)
const files = [
  ...['solve','check','ask','sessions'].map(x => 'ai-solve/'+x),
  ...['chat','briefing','action','conversations','free-guide'].map(x => 'ai-coach/'+x),
  'lessons/narrate','lessons/regenerate-section',
]
let network = 0
const originalFetch = globalThis.fetch
globalThis.fetch = async () => { network++; throw new Error('Dış ağ isteği yasak') }
try {
  for (const file of files) {
    const { default: handler } = await import('../api/'+file+'.js')
    for (const method of ['GET','POST','DELETE','OPTIONS']) {
      const result = response()
      await handler({ method, headers: {}, body: {}, query: {} }, result)
      assert.equal(result.code, 403, file)
      assert.equal(result.body.error.code, 'module_disabled', file)
      assert.equal(result.headers['Cache-Control'], 'private, no-store')
    }
  }
  assert.equal(network, 0)
} finally { globalThis.fetch = originalFetch }
const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
assert.match(app, /<ModuleBoundary><Suspense/)
for (const route of ['/ai-koc','/soru-coz','/kutuphane','/ingilizce','/canli-dersler','/odevler','/mesajlar','/tarih-atlasi','/deneyim']) {
  assert.ok(moduleForPath(route), route)
}
const exceptions = new Set(['/', '/login', '/register', '/gizlilik', '/veli', '/ogrenci', '*', '/defterim-onizleme/:defterId?'])
for (const [, route] of app.matchAll(/path="([^"]+)"/g)) {
  if (exceptions.has(route) || route.startsWith('/ogretmen') || route.startsWith('/davet/ogretmen/')) continue
  assert.ok(moduleForPath(route.replace(/\/:[^/]+|\/\*$/g, '')), 'Kapsam dışı kayıtsız rota: ' + route)
}
const editor = readFileSync(new URL('../src/components/defter/NotebookEditor.jsx', import.meta.url), 'utf8')
assert.match(editor, /studentModuleEnabled\(['"]lessonLibrary['"]\)/)
console.log('Aşama 1: 5 sekme, rota/rol/ilişki erişimi, 11 uç × 4 yöntem, dış ağ çağrısı: 0.')
