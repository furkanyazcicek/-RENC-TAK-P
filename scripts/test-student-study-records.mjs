import assert from 'node:assert/strict'

const originalFetch = globalThis.fetch
const selected = []
let scenario = 'current'
const studentId = '00000000-0000-4000-8000-000000000001'
globalThis.fetch = async (input) => {
  const url = new URL(typeof input === 'string' ? input : input.url)
  const table = url.pathname.split('/').at(-1)
  assert.ok(['exams', 'daily_logs', 'mock_exams'].includes(table))
  assert.equal(url.searchParams.get('student_id'), 'eq.' + studentId)
  if (table !== 'exams') return Response.json([])
  const columns = url.searchParams.get('select').split(',')
  selected.push(columns.includes('score'))
  if (scenario === 'current' && columns.includes('score')) {
    return Response.json({code:'42703',message:'column exams.score does not exist'}, {status:400})
  }
  if (scenario === 'other-error') {
    return Response.json({code:'42501',message:'permission denied'}, {status:403})
  }
  return Response.json([scenario === 'legacy' ? {id:'legacy',score:75} : {id:'current',correct:6,incorrect:2,empty:0}])
}
try {
  const {readStudentStudyRecords} = await import('../src/lib/studentStudyRecords.js')
  const signal = new AbortController().signal
  const current = await readStudentStudyRecords(studentId,signal)
  assert.deepEqual(selected,[true,false])
  assert.equal(current.branchExams[0].correct,6)
  selected.length=0
  scenario='legacy'
  const legacy = await readStudentStudyRecords(studentId,signal)
  assert.deepEqual(selected,[true])
  assert.equal(legacy.branchExams[0].score,75)
  selected.length=0
  scenario='other-error'
  await assert.rejects(readStudentStudyRecords(studentId,signal),error=>error.code==='42501')
  assert.deepEqual(selected,[true])
  console.log('Çalışma rozetleri: güncel ve eski branş denemesi şemaları ile izin hatası doğrulandı.')
} finally {
  globalThis.fetch = originalFetch
}
