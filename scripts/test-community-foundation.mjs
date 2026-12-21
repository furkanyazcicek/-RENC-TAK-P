/** Yalnız geçici yerel PostgreSQL. Canlı Supabase bağlantısı yoktur. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { PGlite } from '@electric-sql/pglite'
const db = new PGlite()
const student = randomUUID(), solver = randomUUID(), outsider = randomUUID(), teacher = randomUUID(), moderator = randomUUID()
const topic = 'topic-demo'
const sql = await readFile(new URL('../supabase/migration_community_foundation.sql', import.meta.url), 'utf8')
let checks = 0
function eq(actual,expected) { assert.deepEqual(actual,expected); checks++ }
async function denied(action) { await assert.rejects(action); checks++ }
async function as(id, role='authenticated') {
  await db.exec('reset role')
  await db.query("select set_config('app.uid',$1,false)",[id || ''])
  await db.exec(`set role ${role}`)
}
async function write(action, payload, request=randomUUID()) {
  return (await db.query('select public.community_write($1,$2,$3::jsonb) as result',[action,request,JSON.stringify(payload)])).rows[0].result
}
async function read(kind='feed', id=null) {
  return (await db.query('select public.community_read($1,$2) as result',[kind,id])).rows[0].result
}
async function moderate(question, solution, decision) {
  return (await db.query('select public.community_moderate($1,$2,$3,$4) as result',[question,solution,decision,'Yerel inceleme'])).rows[0].result
}
try {
  await db.exec(`create schema auth;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid',true),'')::uuid $$;
    create table auth.users(id uuid primary key);
    create table public.profiles(id uuid primary key, role text not null);
    create role anon nologin; create role authenticated nologin;
    grant usage on schema public,auth to authenticated,anon;`)
  for (const [id,role] of [[student,'student'],[solver,'student'],[outsider,'student'],[teacher,'teacher'],[moderator,'teacher']]) {
    await db.query('insert into auth.users values($1)',[id]); await db.query('insert into public.profiles values($1,$2)',[id,role])
  }
  await db.exec(sql); await db.exec(sql)
  await db.query("insert into community_private.topics values($1,'math','TYT','Matematik','Fonksiyonlar')",[topic])
  await db.query("insert into community_private.members(account_id,alias,grade,admission,rules_version,admitted_at) values($1,'deniz',11,'active','v1',now()),($2,'cozucu',11,'active','v1',now()),($3,'ogretmen',11,'active','v1',now())",[student,solver,teacher])
  await db.query('insert into community_private.moderators values($1,true,true)',[moderator])
  await as(student); await denied(read()); await denied(write('create_question',{topicId:topic,question:'Bir soru'}))
  await db.exec('reset role; update community_private.control set read_enabled=true,write_enabled=true')
  await as(null,'anon'); await denied(read()); await denied(write('create_question',{topicId:topic,question:'Soru'}))
  await as(outsider); await denied(read())
  await as(teacher); await denied(read()); await denied(moderate(randomUUID(),null,'published'))
  await as(student); eq(await read(),[]); await denied(db.query('select * from community_private.members')); await denied(db.query('select * from community_private.questions')); await denied(db.query('select community_private.get_question($1,$2,true)',[randomUUID(),solver]))
  const request=randomUUID(), payload={topicId:topic,question:'f(2) kaçtır?',caption:'İlk adım',anonymous:true,authorId:solver,grade:5}
  const created=await write('create_question',payload,request); eq(created.status,'pending'); eq(await write('create_question',payload,request),created)
  await denied(write('create_question',{...payload,question:'Farklı'},request)); eq((await read('mine')).length,1); eq(await read(),[])
  await as(solver); eq(await read('detail',created.id),null); await denied(write('like',{questionId:created.id,enabled:true})); await denied(moderate(created.id,null,'published'))
  await as(moderator); eq(await moderate(created.id,null,'published'),{status:'ok'}); await denied(read())
  await as(solver); const feed=await read(); eq(feed.length,1); eq(feed[0].author,'Anonim öğrenci'); eq(feed[0].grade,11); eq(feed[0].own,false)
  assert.ok(!JSON.stringify(feed).includes(student)); checks++
  const likeReq=randomUUID(); eq(await write('like',{questionId:created.id,enabled:true},likeReq),{status:'ok'}); eq(await write('like',{questionId:created.id,enabled:true},likeReq),{status:'ok'}); eq((await read('detail',created.id)).likes,1)
  eq(await write('save',{questionId:created.id,enabled:true}),{status:'ok'}); eq((await read('saved')).length,1)
  const solution=await write('create_solution',{questionId:created.id,text:'Önce içteki fonksiyon.',anonymous:true}); eq(solution.status,'pending'); await denied(write('create_solution',{questionId:created.id,text:'Tekrar'}))
  await as(student); eq((await read('detail',created.id)).solutions,[]); await denied(write('like',{questionId:created.id,enabled:true})); await denied(write('accept',{questionId:created.id,solutionId:solution.id}))
  await as(moderator); eq(await moderate(created.id,solution.id,'published'),{status:'ok'}); eq(await moderate(created.id,solution.id,'verify'),{status:'ok'})
  await as(student); let detail=await read('detail',created.id); eq(detail.solutions[0].author,'Anonim öğrenci'); eq(detail.solutions[0].verified,true); assert.ok(!JSON.stringify(detail).includes(solver)); checks++
  eq(await write('vote',{questionId:created.id,solutionId:solution.id,enabled:true}),{status:'ok'}); eq(await write('accept',{questionId:created.id,solutionId:solution.id}),{status:'ok'}); eq((await read('detail',created.id)).solutions[0].best,true)
  await as(solver); await denied(write('vote',{questionId:created.id,solutionId:solution.id,enabled:true})); await denied(write('accept',{questionId:created.id,solutionId:solution.id})); eq((await read('detail',created.id)).solutions[0].votes,1)
  await as(moderator); eq(await moderate(created.id,solution.id,'hidden'),{status:'ok'})
  await as(student); eq((await read('detail',created.id)).solutionCount,0); eq((await read('detail',created.id)).solutions,[])
  await as(solver); eq(await write('report',{questionId:created.id,reason:'academic'}),{status:'ok'}); eq(await write('block',{questionId:created.id}),{status:'ok'}); eq(await read(),[]); eq(await read('detail',created.id),null); await denied(write('save',{questionId:created.id,enabled:true}))
  await as(student); eq((await read('mine')).length,1)
  await db.exec('reset role; update community_private.control set write_enabled=false'); await as(student); eq((await read('mine')).length,1); await denied(write('withdraw',{questionId:created.id}))
  await db.exec('reset role; update community_private.control set read_enabled=false'); await as(student); await denied(read('mine'))
  console.log(`Topluluk yerel veri temeli: ${checks} kontrol geçti. Canlı bağlantı yok.`)
} finally { await db.close() }
