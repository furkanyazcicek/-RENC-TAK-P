import assert from 'node:assert/strict'
import { protectedQuestionReference, resolveProtectedQuestionMedia, signQuestionMediaPath } from '../src/lib/protectedQuestionMedia.js'

const calls = []
let fail = false
const client = {
  supabaseUrl: 'https://drkoc.example',
  storage: {
    from(bucket) {
      return {
        async createSignedUrl(path, seconds) {
          calls.push({ bucket, path, seconds })
          return fail ? { error: { message: 'Yetki yok' } } : { data: { signedUrl: 'https://drkoc.example/signed' } }
        },
      }
    },
  },
}
const base = `${client.supabaseUrl}/storage/v1/object/public/question-images/`
const source = `${base}replies/teacher/soru%20%C3%B6.png`
assert.deepEqual(protectedQuestionReference(source, client), { bucket: 'question-images', path: 'replies/teacher/soru ö.png' })
assert.equal(await resolveProtectedQuestionMedia(source, client), 'https://drkoc.example/signed')
assert.deepEqual(calls.at(-1), { bucket: 'question-images', path: 'replies/teacher/soru ö.png', seconds: 900 })
assert.equal(await resolveProtectedQuestionMedia(`${client.supabaseUrl}/storage/v1/object/sign/academic-question-images/student/file.png?token=old`, client), 'https://drkoc.example/signed')
assert.equal(calls.at(-1).bucket, 'academic-question-images')
assert.equal(await resolveProtectedQuestionMedia('https://other.example/storage/v1/object/public/question-images/file.png', client), 'https://other.example/storage/v1/object/public/question-images/file.png')
assert.equal(await resolveProtectedQuestionMedia(`${client.supabaseUrl}/storage/v1/object/public/library-files/lesson.pdf`, client), `${client.supabaseUrl}/storage/v1/object/public/library-files/lesson.pdf`)
assert.equal(await resolveProtectedQuestionMedia('/tarih-atlasi', client), '/tarih-atlasi')
assert.equal(await resolveProtectedQuestionMedia('data:image/png;base64,preview', client), 'data:image/png;base64,preview')
assert.equal(await resolveProtectedQuestionMedia(null, client), null)
assert.deepEqual(protectedQuestionReference(`${base}user%2Fother/file.png`, client), { bucket: 'question-images', path: null })
assert.equal(await resolveProtectedQuestionMedia(`${base}user%2Fother/file.png`, client), null)
assert.equal(calls.length, 2, 'Harici veya kamuya açık ders kaynağı için imzalama yapılmamalı')
fail = true
assert.equal(await resolveProtectedQuestionMedia(source, client), null, 'Yetki reddinde açık adrese geri dönülmemeli')
assert.equal(await signQuestionMediaPath('library-files', 'file.pdf', client), null)
assert.equal(await signQuestionMediaPath('question-images', '', client), null)
console.log('Özel medya istemcisi: 16 yerel kontrol geçti.')
