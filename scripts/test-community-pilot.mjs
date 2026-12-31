import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { PGlite } from '@electric-sql/pglite'
import sharp from 'sharp'
import { encodeCommunityPhoto } from '../api/community-media.js'

const db = new PGlite()
const [student, friend, outsider, teacher, otherTeacher, parent] = Array.from({ length: 6 }, randomUUID)
let count = 0
const eq = (a, b) => { assert.deepEqual(a, b); count++ }
const denied = async (p) => { await assert.rejects(p); count++ }
async function as(id, role = 'authenticated') {
  await db.exec('reset role')
  await db.query("select set_config('app.uid',$1,false)", [id || ''])
  await db.exec(`set role ${role}`)
}
async function rpc(name, ...args) {
  const result = await db.query(`select public.${name}(${args.map((_, i) => '$' + (i + 1)).join(',')}) result`, args)
  return result.rows[0].result
}
const write = (action, data, request = randomUUID()) => rpc('community_write', action, request, JSON.stringify(data))
const social = (action, data, request = randomUUID()) => rpc('community_social_write', action, request, JSON.stringify(data))
try {
  await db.exec(`
    create schema auth; create schema storage;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid',true),'')::uuid $$;
    create table auth.users(id uuid primary key,email_confirmed_at timestamptz);
    create table public.profiles(id uuid primary key,role text,full_name text);
    create table public.daily_logs(student_id uuid,study_date date,duration_minutes numeric,correct numeric,incorrect numeric,empty numeric);
    create table public.mock_exams(id uuid,student_id uuid,exam_date date,exam_type text,duration_minutes numeric);
    create table public.mock_exam_subjects(id uuid default gen_random_uuid(),mock_exam_id uuid,correct numeric,incorrect numeric,empty numeric);
    create table public.exams(student_id uuid,exam_date date,duration_minutes numeric,correct numeric,incorrect numeric,empty numeric);
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(bucket_id text,name text);
    create role anon nologin; create role authenticated nologin; create role service_role nologin;
    grant usage on schema public,auth to authenticated,anon,service_role;
  `)
  for (const [id, role, confirmed] of [[student,'student',true],[friend,'student',true],[outsider,'student',false],[teacher,'teacher',true],[otherTeacher,'teacher',true],[parent,'parent',true]]) {
    await db.query('insert into auth.users values($1,case when $2 then now() else null end)',[id,confirmed])
    await db.query('insert into public.profiles values($1,$2,$3)',[id,role,'Özel kimlik'])
  }
  await db.query('insert into public.daily_logs values($1,current_date,30,12,3,0)',[student])
  for (const migration of ['foundation','social','pilot']) {
    const sql = await readFile(new URL(`../supabase/migration_community_${migration}.sql`, import.meta.url),'utf8')
    await db.exec(sql)
    if (migration === 'pilot') await db.exec(sql)
  }
  await db.query('insert into community_private.moderators values($1,true,true)',[teacher])
  await as(student)
  eq((await rpc('community_pilot_status')).joinEnabled,false)
  await denied(rpc('community_join','ogrenci_a',11,'community-rules@1'))
  await db.exec('reset role;update community_private.control set join_enabled=true,read_enabled=true,write_enabled=true,media_enabled=true;update community_private.social_control set enabled=true')
  await as(null,'anon'); await denied(rpc('community_pilot_status'))
  await as(parent); await denied(rpc('community_pilot_status')); await denied(rpc('community_join','veli_a',11,'community-rules@1'))
  await as(outsider); await denied(rpc('community_join','unconfirmed',12,'community-rules@1'))
  await as(student); await denied(rpc('community_join','student_a',11,'wrong'))
  eq((await rpc('community_join','student_a',11,'community-rules@1')).status,'pending')
  await denied(rpc('community_catalog')); await denied(rpc('community_review_queue','members'))
  await as(otherTeacher); await denied(rpc('community_review_queue','members')); await denied(rpc('community_review_member','student_a','active','İnceleme',true))
  await as(teacher); eq((await rpc('community_review_queue','members')).length,1)
  await denied(rpc('community_review_member','student_a','active','İnceleme',false))
  await db.exec('reset role')
  const automaticSql=await readFile(new URL('../supabase/migration_community_automatic_admission.sql',import.meta.url),'utf8')
  await db.exec(automaticSql); await db.exec(automaticSql)
  await as(student); eq((await rpc('community_pilot_status')).status,'pending')
  eq((await rpc('community_pilot_status')).automaticAdmission,true)
  await denied(rpc('community_catalog'))
  eq((await rpc('community_join','student_a',11,'community-rules@1')).status,'active')
  eq((await rpc('community_join','different_alias',12,'community-rules@1')).username,'student_a')
  await as(null,'anon'); await denied(rpc('community_join','anon_test',11,'community-rules@1'))
  await as(parent); await denied(rpc('community_join','veli_a',11,'community-rules@1'))
  await as(outsider); await denied(rpc('community_join','unconfirmed',12,'community-rules@1'))
  await as(friend); await denied(rpc('community_join','STUDENT_A',11,'community-rules@1'))
  await denied(rpc('community_join','student_b',12,'wrong'))
  eq((await rpc('community_join','student_b',12,'community-rules@1')).status,'active')
  await as(teacher); eq((await rpc('community_review_queue','members')).length,2)
  await as(student); const topics=await rpc('community_catalog'); eq(topics.length,330)
  const topicId=topics[0].id
  await denied(write('create_question',{topicId,question:'telefon 0555 123 4567'}))
  const q=await write('create_question',{topicId,question:'Bir denklem?',hasMedia:true}); eq(q.status,'pending')
  await denied(rpc('community_media_attach',student,q.id,null,randomUUID()+'.jpg'))
  eq((await rpc('community_media_access',q.id,null,true)).ready,false)
  await as(friend); await denied(rpc('community_media_access',q.id,null,false)); await denied(rpc('community_media_access',q.id,null,true))
  await as(teacher); eq((await rpc('community_review_queue','content'))[0].media_ready,false)
  await denied(rpc('community_review_content',q.id,null,'published','İnceleme'))
  await db.exec('reset role'); const path=randomUUID()+'.jpg'; await db.query("insert into storage.objects values('community-media',$1)",[path])
  await as(null,'service_role'); eq(await rpc('community_media_attach',student,q.id,null,path),{ready:true})
  await as(teacher); await rpc('community_review_content',q.id,null,'published','İnceleme')
  await as(friend); eq((await rpc('community_media_access',q.id,null,false)).path,path)
  const feed=await rpc('community_read','feed');eq(feed[0].hasMedia,true);eq((await rpc('community_feed',topics[0].subject,topicId,null,null,'newest','denklem',null,null,15)).length,1);eq(feed[0].author,'Anonim öğrenci');assert.ok(!JSON.stringify(feed).includes(student));count++
  await write('report',{questionId:q.id,reason:'privacy'})
  await as(teacher);eq((await rpc('community_review_queue','content'))[0].reasons,['privacy'])
  await rpc('community_review_content',q.id,null,'hidden','İnceleme')
  await as(friend);await denied(rpc('community_media_access',q.id,null,false))
  await as(student);eq((await rpc('community_social_read','settings')).discoverable,false)
  await social('profile_update',{username:'student_a',visibility:'private',discoverable:true})
  await as(friend);await social('profile_update',{username:'student_b',visibility:'private',discoverable:true})
  await social('request',{username:'student_a'});await as(student);await social('accept',{username:'student_b'})
  await denied(social('send',{username:'student_b',text:'https://example.com'}))
  const message=await social('send',{username:'student_b',text:'Matematik çalışalım mı?'})
  await as(friend);await social('report_message',{messageId:message.id,reason:'safety'})
  await as(otherTeacher);await denied(rpc('community_review_queue','messages'))
  await as(teacher);eq((await rpc('community_review_queue','messages'))[0].id,message.id)
  await rpc('community_review_message',message.id,'hidden','İnceleme')
  await as(friend);eq((await rpc('community_social_read','thread','student_a'))[0].hidden,true)
  await as(student);eq((await rpc('community_own_summary')).xp,0)
  eq((await rpc('community_leave')).status,'suspended');await denied(rpc('community_read','feed'))
  await as(teacher);await denied(rpc('community_review_member','student_a','active','İnceleme',true));
  await as(student);eq((await rpc('community_join','student_a',11,'community-rules@1')).status,'active')
  await as(teacher);await rpc('community_review_member','student_a','suspended','Güvenlik incelemesi',false)
  await as(student);eq((await rpc('community_pilot_status')).moderationRequired,true)
  eq((await rpc('community_leave')).leftAt,null)
  eq((await rpc('community_join','student_a',11,'community-rules@1')).status,'suspended')
  await denied(rpc('community_read','feed'))
  // Önceki ayrılma işlevinin askıya alınmış hesaba bırakmış olabileceği kayıt.
  await db.exec('reset role')
  await db.query('update community_private.members set left_at=now() where account_id=$1',[student])
  await as(student);eq((await rpc('community_join','student_a',11,'community-rules@1')).status,'pending')
  await denied(rpc('community_read','feed'))
  await as(teacher);await rpc('community_review_member','student_a','active','İnceleme tamamlandı',true)
  await as(student);eq((await rpc('community_pilot_status')).moderationRequired,false)
  // Geçici kararın geri alınması yeni katılımları yeniden incelemeye gönderir.
  await as(friend);await rpc('community_leave')
  await db.exec('reset role;update community_private.control set automatic_admission=false')
  await as(friend);eq((await rpc('community_join','student_b',12,'community-rules@1')).status,'pending')
  await db.exec('reset role;update community_private.control set automatic_admission=true,join_enabled=false')
  await as(friend);await denied(rpc('community_join','student_b',12,'community-rules@1'))
  await db.exec('reset role;update community_private.control set join_enabled=true')
  await as(friend);eq((await rpc('community_join','student_b',12,'community-rules@1')).status,'active')
  const raw=await sharp({create:{width:2200,height:150,channels:3,background:'#ffffff'}}).withMetadata({orientation:1}).png().toBuffer();
  const meta=await sharp(await encodeCommunityPhoto(raw)).metadata();
  eq([meta.format,meta.width,meta.exif],['jpeg',2000,undefined]);
  await denied(encodeCommunityPhoto(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>')));
  await denied(encodeCommunityPhoto(Buffer.alloc(2000001)));
  await db.exec('reset role');eq((await db.query('select count(*)::int n from public.daily_logs')).rows[0].n,1)
  eq((await db.query('select count(*)::int n from public.profiles')).rows[0].n,6)
  const pointsSql=await readFile(new URL('../supabase/migration_community_points.sql',import.meta.url),'utf8')
  await db.exec(pointsSql);await db.exec(pointsSql)
  eq((await db.query('select reward_points from community_private.questions where id=$1',[q.id])).rows[0].reward_points,0)
  await as(student);eq((await rpc('community_own_summary')).pointBalance,60)
  await db.exec('reset role')
  const previous=(await db.query('select id,visibility,published_at from community_private.questions order by id')).rows
  const directSql=await readFile(new URL('../supabase/migration_community_direct_publish.sql',import.meta.url),'utf8')
  await db.exec(directSql);await db.exec(directSql)
  eq((await db.query('select id,visibility,published_at from community_private.questions order by id')).rows,previous)
  console.log(`Topluluk pilotu: ${count} katılım, erişim, moderasyon, görsel ve kayıt koruma kontrolü geçti.`)
} finally { await db.close() }
