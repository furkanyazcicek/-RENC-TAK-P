import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

export async function createCommunityFixture(tables, teacher) {
  const db = new PGlite()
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
  for (const profile of tables.profiles) {
    await db.query('insert into auth.users values($1,now())',[profile.id])
    await db.query('insert into public.profiles values($1,$2,$3)',[profile.id,profile.role,profile.full_name])
  }
  for (const row of tables.daily_logs.filter(row=>tables.profiles.find(p=>p.id===row.student_id)?.email)) {
    await db.query('insert into public.daily_logs values($1,$2,$3,$4,$5,$6)',[row.student_id,row.study_date,row.duration_minutes,row.correct,row.incorrect,row.empty])
  }
  for (const row of tables.mock_exams) {
    await db.query('insert into public.mock_exams values($1,$2,$3,$4,$5)',[row.id,row.student_id,row.exam_date,row.exam_type,row.duration_minutes])
    for(const subject of row.mock_exam_subjects)await db.query('insert into public.mock_exam_subjects(mock_exam_id,correct,incorrect,empty) values($1,$2,$3,$4)',[row.id,subject.correct,subject.incorrect,subject.empty])
  }
  for (const row of tables.exams) {
    await db.query('insert into public.exams values($1,$2,$3,$4,$5,$6)',[row.student_id,row.exam_date,row.duration_minutes,row.correct,row.incorrect,row.empty])
  }
  for (const migration of ['foundation','social','pilot','automatic_admission','points','direct_publish','board_xp','school_topics','feed_level']) {
    await db.exec(await readFile(new URL(`../supabase/migration_community_${migration}.sql`,import.meta.url),'utf8'))
  }
  await db.query('insert into community_private.moderators values($1,true,true)',[teacher])
  await db.exec('update community_private.control set join_enabled=true,read_enabled=true,write_enabled=true,media_enabled=true; update community_private.social_control set enabled=true')
  let sequence=Promise.resolve()
  return {
    db,
    call(name, params, uid) {
      const operation=sequence.then(async()=>{
        if(!/^community_[a-z_]+$/.test(name))throw new Error('Geçersiz RPC')
        const entries=Object.entries(params).filter(([,value])=>value!==undefined)
        if(entries.some(([key])=>!/^p_[a-z_]+$/.test(key)))throw new Error('Geçersiz parametre')
        await db.exec('reset role')
        await db.query("select set_config('app.uid',$1,false)",[uid||''])
        await db.exec(uid?'set role authenticated':'set role anon')
        const statement=`select public.${name}(${entries.map(([key],i)=>key+' => $'+(i+1)).join(',')}) result`
        const result=await db.query(statement,entries.map(([,value])=>value!=null&&typeof value==='object'?JSON.stringify(value):value))
        return result.rows[0].result
      })
      sequence=operation.catch(()=>{})
      return operation
    },
    close:()=>db.close(),
  }
}
