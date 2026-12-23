import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { PGlite } from '@electric-sql/pglite'
import { initialSocialPreview, usernameError, updateRelationship, canMessage, sendPreviewMessage, markPreviewThreadRead, canSeeAchievements, canSeeStudyAchievements, canCompareStudy, PREVIEW_MEMBERS } from '../src/lib/communitySocialPreview.js'
let preview=initialSocialPreview(1000000000)
assert.equal(usernameError('SAYISALIZ'),'Bu kullanıcı adı alınmış.')
assert.equal(usernameError('yeni_ad'),'')
assert.equal(canMessage(preview,'c'),false)
preview=updateRelationship(preview,'c','request'); assert.equal(preview.relationships.c,'outgoing')
assert.equal(updateRelationship(preview,'c','accept'),preview)
preview=updateRelationship(preview,'e','accept'); assert.equal(canMessage(preview,'e'),true)
preview=sendPreviewMessage(preview,'e',' Test mesajı ','test',1000000001); assert.equal(preview.messages.at(-1).text,'Test mesajı')
assert.equal(sendPreviewMessage(preview,'e','Tekrar','test'),preview)
preview=markPreviewThreadRead(preview,'b'); assert.equal(preview.messages.filter(m=>m.peer==='b'&&!m.read).length,0)
assert.equal(canSeeAchievements(preview,PREVIEW_MEMBERS.find(p=>p.id==='f')),true)
assert.equal(canSeeStudyAchievements(preview,PREVIEW_MEMBERS.find(p=>p.id==='f')),true)
assert.equal(canCompareStudy(preview,PREVIEW_MEMBERS.find(p=>p.id==='b')),true)
assert.equal(canCompareStudy(preview,PREVIEW_MEMBERS.find(p=>p.id==='c')),false)
preview=updateRelationship(preview,'e','block'); assert.equal(canMessage(preview,'e'),false)
assert.equal(sendPreviewMessage(preview,'e','Engel','other'),preview)

const db=new PGlite(); const a=randomUUID(),b=randomUUID(),c=randomUUID(),t=randomUUID()
let checks=0
const eq=(actual,expected)=>{assert.deepEqual(actual,expected);checks++}
const denied=async action=>{await assert.rejects(action);checks++}
const as=async(id,role='authenticated')=>{await db.exec('reset role');await db.query("select set_config('app.uid',$1,false)",[id||'']);await db.exec(`set role ${role}`)}
const read=async(kind,alias=null,query=null)=>(await db.query('select public.community_social_read($1,$2,$3) result',[kind,alias,query])).rows[0].result
const write=async(action,payload,request=randomUUID())=>(await db.query('select public.community_social_write($1,$2,$3::jsonb) result',[action,request,JSON.stringify(payload)])).rows[0].result
try {
  await db.exec(`create schema auth; create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid',true),'')::uuid $$; create table auth.users(id uuid primary key); create table public.profiles(id uuid primary key,role text not null); create role anon nologin; create role authenticated nologin; grant usage on schema public,auth to authenticated,anon;
    create table public.daily_logs(id uuid primary key default gen_random_uuid(),student_id uuid,study_date date, duration_minutes integer,correct integer,incorrect integer,empty integer);
    create table public.exams(id uuid primary key default gen_random_uuid(),student_id uuid,exam_date date,duration_minutes integer,correct integer,incorrect integer,empty integer);
    create table public.mock_exams(id uuid primary key default gen_random_uuid(),student_id uuid,exam_date date,exam_type text,duration_minutes integer);
    create table public.mock_exam_subjects(id uuid primary key default gen_random_uuid(),mock_exam_id uuid,correct integer,incorrect integer,empty integer);`)
  for (const [id,role] of [[a,'student'],[b,'student'],[c,'student'],[t,'teacher']]) {await db.query('insert into auth.users values($1)',[id]);await db.query('insert into public.profiles values($1,$2)',[id,role])}
  const foundation=await readFile(new URL('../supabase/migration_community_foundation.sql',import.meta.url),'utf8'), social=await readFile(new URL('../supabase/migration_community_social.sql',import.meta.url),'utf8'); await db.exec(foundation); await db.exec(social); await db.exec(social)
  await db.query("insert into community_private.members(account_id,alias,grade,admission,rules_version,admitted_at) values($1,'deniz',11,'active','v1',now()),($2,'sayisaliz',11,'active','v1',now()),($3,'fizik',10,'active','v1',now()),($4,'ogretmen',11,'active','v1',now())",[a,b,c,t]);
  await db.exec('update community_private.control set read_enabled=true,write_enabled=true');await as(a);await denied(read('directory'))
  await db.exec('reset role;update community_private.social_control set enabled=true'); await as(null,'anon');await denied(read('directory'));await as(t);await denied(read('directory'))
  await as(a);eq((await read('settings')).discoverable,false);await denied(db.query('select * from community_private.direct_messages'));await denied(db.query('select * from community_private.friendships'));await denied(db.query('select community_private.social_profile($1,$2)',[a,b]));eq(await read('directory'),[])
  await write('profile_update',{username:'deniz',discoverable:true,visibility:'friends'});await as(b);await denied(write('profile_update',{username:'DENIZ',visibility:'community'}));await write('profile_update',{username:'sayisaliz',discoverable:true,visibility:'friends'});await as(c);await write('profile_update',{username:'fizik',discoverable:true,visibility:'community'});
  await as(a);eq((await read('directory',null,'sayisal')).map(r=>r.username),['sayisaliz']);eq((await read('profile','sayisaliz')).stats,null);await denied(write('send',{username:'sayisaliz',text:'Merhaba'}));await denied(read('thread','sayisaliz'))
  const req=randomUUID();eq(await write('request',{username:'sayisaliz'},req),{status:'ok'});eq(await write('request',{username:'sayisaliz'},req),{status:'ok'});await denied(write('accept',{username:'sayisaliz'}));await as(b);eq((await read('requests'))[0].relationship,'incoming');await write('accept',{username:'deniz'});eq((await read('profile','deniz')).relationship,'friend');eq((await read('profile','deniz')).stats.solutions,0);eq((await read('profile','deniz')).studyStats,null)
  await db.exec('reset role');const today=(await db.query("select (now() at time zone 'Europe/Istanbul')::date::text today")).rows[0].today;
  await db.query(`insert into public.daily_logs(student_id,study_date,duration_minutes,correct,incorrect,empty) values ($1,$2::date-8,30,3,2,0),($1,$2::date-7,30,3,2,0),($1,$2::date-6,30,3,2,0),($1,$2::date-5,30,3,2,0),($1,$2::date-2,40,20,5,5),($1,$2::date-1,0,0,0,0),($1,$2::date+1,999,500,0,0),($3,$2::date,10,900,0,0)`,[a,today,c]);
  await db.query('insert into public.exams(student_id,exam_date,duration_minutes,correct,incorrect,empty) values($1,$2::date-1,null,8,2,0)',[a,today]);
  const mockId=(await db.query("insert into public.mock_exams(student_id,exam_date,exam_type,duration_minutes) values($1,$2,'TYT',null) returning id",[a,today])).rows[0].id;
  await db.query('insert into public.mock_exam_subjects(mock_exam_id,correct,incorrect,empty) values($1,30,5,5),($1,15,4,1)',[mockId]);
  await as(b);eq((await read('profile','deniz')).studyStats,null);await denied(db.query('select community_private.social_study_profile($1,$2)',[b,a]));
  await as(a);await write('profile_update',{username:'deniz',discoverable:true,visibility:'friends',studyVisibility:'friends'});eq((await read('settings')).studyVisibility,'friends');
  await as(b);eq((await read('profile','deniz')).studyStats,{currentStreak:3,longestStreak:4,totalQuestions:120});
  await as(c);eq((await read('profile','deniz')).studyStats,null);eq((await read('directory',null,'deniz'))[0].studyStats,undefined);
  await as(a);await write('profile_update',{username:'deniz',discoverable:true,visibility:'friends',studyVisibility:'community'});await write('profile_update',{username:'deniz',discoverable:true,visibility:'friends'});eq((await read('settings')).studyVisibility,'community');
  await as(c);eq((await read('profile','deniz')).studyStats,{currentStreak:3,longestStreak:4,totalQuestions:120});
  await as(a);await write('profile_update',{username:'deniz',discoverable:true,visibility:'friends',studyVisibility:'private'});await as(b);eq((await read('profile','deniz')).studyStats,null)
  eq((await read('study_comparison',null,'7')).friends,[]);await denied(read('study_comparison',null,'14'));
  await as(a);await write('profile_update',{username:'deniz',discoverable:true,visibility:'friends',compareWithFriends:true});eq((await read('settings')).compareWithFriends,true);
  const ownWeek=await read('study_comparison',null,'7');eq(ownWeek.own,{minutes:279,solved:110,estimated:true});eq(ownWeek.friends,[]);
  await as(b);const weekly=await read('study_comparison','deniz','7');eq(weekly.days,7);eq(weekly.friends,[{username:'deniz',minutes:279,solved:110,estimated:true}]);eq((await read('study_comparison','deniz','30')).friends,[{username:'deniz',minutes:339,solved:120,estimated:true}]);
  await denied(db.query('select community_private.social_period_totals($1,$2::date-6,$2::date)',[a,today]));
  await as(c);eq((await read('study_comparison','deniz','7')).friends,[]);
  await as(a);await write('profile_update',{username:'deniz',discoverable:true,visibility:'friends'});eq((await read('settings')).compareWithFriends,true);await write('profile_update',{username:'deniz',discoverable:true,visibility:'friends',compareWithFriends:false});await as(b);eq((await read('study_comparison','deniz','7')).friends,[]);
  await as(a);await write('profile_update',{username:'deniz',discoverable:true,visibility:'friends',compareWithFriends:true});await as(b);
  // Named and anonymous contributions are kept separate; anonymous activity never enters public stats.
  await db.exec('reset role');await db.exec("insert into community_private.topics values('demo','math','TYT','Matematik','Fonksiyonlar')");await db.query("insert into community_private.questions(author_id,topic_id,grade,anonymous,body,visibility) values($1,'demo',11,true,'Anonim soru','published'),($1,'demo',11,false,'Açık soru','published')",[a]);await as(b);eq((await read('profile','deniz')).stats.questions,1);assert.ok(!JSON.stringify(await read('profile','deniz')).includes(a));checks++
  const sendReq=randomUUID();const sent=await write('send',{username:'deniz',text:'Örnek mesaj'},sendReq);eq(await write('send',{username:'deniz',text:'Örnek mesaj'},sendReq),sent);await denied(write('send',{username:'deniz',text:'Farklı'},sendReq));eq((await read('thread','deniz'))[0].own,true);await denied(write('report_message',{messageId:sent.id,reason:'spam'}));await as(a);eq((await read('inbox'))[0].unread,1);eq((await read('thread','sayisaliz'))[0].text,'Örnek mesaj');await write('read',{username:'sayisaliz'});eq((await read('inbox'))[0].unread,0);await write('report_message',{messageId:sent.id,reason:'spam'});await as(c);await denied(read('thread','deniz'));await denied(write('report_message',{messageId:sent.id,reason:'spam'}));await denied(write('send',{username:'sayisaliz',text:'Yetkisiz'}));
  await as(a);await write('block',{username:'sayisaliz'});eq(await read('profile','sayisaliz'),null);await denied(read('thread','sayisaliz'));await as(b);await denied(write('send',{username:'deniz',text:'Engel sonrası'}));await as(a);eq(await read('friends'),[]);const unblockId=randomUUID();await write('unblock',{username:'sayisaliz'},unblockId);eq(await write('unblock',{username:'sayisaliz'},unblockId),{status:'ok'});eq((await read('profile','sayisaliz')).relationship,'none');await denied(read('thread','sayisaliz'))
  // A block made from an anonymous post must remove the friendship without revealing its owner by alias.
  await write('request',{username:'sayisaliz'});await as(b);await write('accept',{username:'deniz'});
  await db.exec('reset role');const anonymousQuestion=(await db.query('select id from community_private.questions where author_id=$1 and anonymous',[a])).rows[0].id;
  await as(b);await db.query('select public.community_write($1,$2,$3::jsonb)',['block',randomUUID(),JSON.stringify({questionId:anonymousQuestion})]);eq(await read('friends'),[]);await denied(write('unblock',{username:'deniz'}));await as(a);await denied(write('send',{username:'sayisaliz',text:'Engel sonrası'}));
  console.log(`Sosyal bağlantı: ${checks} SQL kontrolü ve önizleme durum testleri geçti.`)
} finally {await db.close()}
