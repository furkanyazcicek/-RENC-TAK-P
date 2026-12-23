// Yalnız yerel sentetik tarayıcı testi: canlı Supabase'e bağlanmaz.
// node scripts/stage-1-ui-fixture.mjs (Ctrl+C ile kapat).
import http from 'node:http'
import { randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
const web = 'http://127.0.0.1:43167'
const api = 'http://127.0.0.1:43168'
const student = '44000000-0000-4000-8000-000000000001'
const other = '44000000-0000-4000-8000-000000000002'
const teacher = '44000000-0000-4000-8000-000000000010'
const parent = '44000000-0000-4000-8000-000000000020'
const bulkStudents = ['44000000-0000-4000-8000-000000000031','44000000-0000-4000-8000-000000000032']
const profiles = [
  { id: student, full_name: 'Deniz Test', email: 'ogrenci@example.test', role: 'student', grade: 12, target_exam: 'YKS', exam_year: 2027 },
  { id: other, full_name: 'Ada Test', email: 'ikinci@example.test', role: 'student', grade: 12, target_exam: 'YKS', exam_year: 2027 },
  { id: teacher, full_name: 'Örnek Öğretmen', email: 'ogretmen@example.test', role: 'teacher' },
  { id: parent, full_name: 'Örnek Veli', email: 'veli@example.test', role: 'parent' },
  { id: bulkStudents[0], full_name: 'Çalışkan Öğrenci A', role: 'student', target_exam: 'YKS' },
  { id: bulkStudents[1], full_name: 'Çalışkan Öğrenci B', role: 'student', target_exam: 'YKS' },
]
const today = new Date().toISOString().slice(0, 10)
const timestamp = new Date().toISOString()
const row = (owner, data) => ({ id:randomUUID(), student_id:owner, created_at:timestamp, ...data })
const formerLesson = '44000000-0000-4000-8000-000000000101'
const otherLesson = '44000000-0000-4000-8000-000000000102'
const oldStart = new Date(Date.now() - 120 * 86400000).toISOString()
const oldEnd = new Date(Date.parse(oldStart) + 45 * 60000).toISOString()
const fixtureTeacher = { id: teacher, full_name: 'Örnek Öğretmen' }
const teacherLinks = bulkStudents.map((id) => ({link_id:randomUUID(),student_id:id,teacher_id:teacher,student_name:profiles.find(p=>p.id===id).full_name,status:'active'}))
const parentLinks = [{link_id:randomUUID(),student_id:bulkStudents[0],parent_id:parent,student_name:profiles.find(p=>p.id===bulkStudents[0]).full_name,status:'active'}]
const tables = {
  profiles,
  daily_logs: [
    row(student, { study_date: today, topic:'Matematik - Problemler',duration_minutes:45,correct:18,incorrect:3,empty:1,notes:'Yerel örnek' }),
    row(other, { study_date:today, topic:'Diğer hesap kaydı',duration_minutes:99,correct:90,incorrect:0,empty:0 }),
    ...bulkStudents.flatMap(id=>Array.from({length:808},()=>row(id,{study_date:today,topic:'Matematik - Problemler',duration_minutes:1,correct:1,incorrect:0,empty:0}))),
  ],
  mock_exams:[row(student,{exam_date:today,exam_type:'TYT',exam_name:'Örnek TYT',duration_minutes:165,mock_exam_subjects:[{subject:'Matematik',correct:30,incorrect:6,empty:4,net:28.5},{subject:'Türkçe',correct:32,incorrect:5,empty:3,net:30.75}]})],
  exams:[row(student,{exam_date:today,exam_name:'Örnek Branş',subject:'Fizik',topic:'Hareket',correct:9,incorrect:2,empty:1,net:8.5,duration_minutes:40})],
  questions:[row(student,{subject:'Matematik',topic:'Denklem',content:'Örnek soru kaydı',status:'Çözüldü',origin:'student_submitted',teacher_reply:'Örnek öğretmen açıklaması'})],
  lesson_sessions:[
    row(student,{id:formerLesson,teacher_id:fixtureTeacher.id,teacher:fixtureTeacher,title:'Eski matematik dersi',subject:'Matematik',topic:'Denklemler',status:'completed',scheduled_start:oldStart,scheduled_end:oldEnd}),
    row(other,{id:otherLesson,teacher_id:fixtureTeacher.id,teacher:fixtureTeacher,title:'Diğer öğrencinin dersi',status:'completed',scheduled_start:oldStart,scheduled_end:oldEnd}),
  ],
  lesson_board_pages:[row(student,{lesson_session_id:formerLesson,page_index:0,background:{kind:'blank'},content:{v:1,items:[{id:'sample-text',kind:'text',text:'2x + 4 = 10',x:180,y:160,size:48,c:'#131329'}]}})],
  lesson_materials:[row(student,{lesson_session_id:formerLesson,kind:'lesson_note',title:'Paylaşılan denklem notu',visible_to_student:true})],
  lesson_participants:[],lesson_summaries:[],homeworks:[],
  library_subjects:[],library_topics:[],student_notebooks:[],student_notebook_folders:[],account_notifications:[],
}
const communityFixture = process.env.DRKOC_COMMUNITY_FIXTURE === '1' ? await (await import('./community-ui-fixture-db.mjs')).createCommunityFixture(tables,teacher) : null
const counts = {}
const jwt = (uid) => [Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'),Buffer.from(JSON.stringify({sub:uid,role:'authenticated',aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),'local-fixture'].join('.')
const authUser = (profile) => ({ id:profile.id, aud:'authenticated', role:'authenticated', email:profile.email, app_metadata:{provider:'email'},user_metadata:{},created_at:timestamp })
const server = http.createServer(async (req,res) => {
  const url = new URL(req.url,api)
  res.setHeader('Access-Control-Allow-Origin',web)
  res.setHeader('Access-Control-Allow-Headers','*')
  res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,PATCH,DELETE,HEAD,OPTIONS')
  res.setHeader('Access-Control-Expose-Headers','Content-Range')
  res.setHeader('Content-Type','application/json; charset=utf-8')
  const send=(data,status=200)=>{res.statusCode=status;res.end(req.method==='HEAD'?'':JSON.stringify(data))}
  if(req.method==='OPTIONS')return send(null,204)
  counts[url.pathname]=(counts[url.pathname]??0)+1
  if(url.pathname==='/__summary')return send({counts, daily_logs:tables.daily_logs.map(x=>({student_id:x.student_id,topic:x.topic,duration:x.duration_minutes})), questions:tables.questions.length, notebooks:tables.student_notebooks.length})
  let body={}
  try { let raw='';for await(const b of req)raw+=b;if(raw) body=JSON.parse(raw) } catch {}
  let uid
  try{uid=JSON.parse(Buffer.from((req.headers.authorization??'').split('.')[1],'base64url').toString()).sub}catch{}
  const profile=profiles.find(p=>p.id===uid)
  if(url.pathname==='/auth/v1/token'){
    const who=profiles.find(p=>p.email===body.email)
    if(!who||body.password!=='test-only-123')return send({msg:'Yerel test girişi geçersiz',error_code:'invalid_credentials'},400)
    return send({access_token:jwt(who.id),token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'test-only-refresh',user:authUser(who)})
  }
  if(url.pathname==='/auth/v1/logout')return send(null,204)
  if(url.pathname==='/auth/v1/user'&&profile)return send(authUser(profile))
  if(!profile)return send({code:'42501',message:'Sentetik test oturumu gerekli'},401)
  const name=url.pathname.split('/').at(-1)
  if(url.pathname.startsWith('/rest/v1/rpc/')){
    if(communityFixture && name.startsWith('community_')) {
      try { return send(await communityFixture.call(name,body,uid)) }
      catch(error) { return send({code:error.code||'fixture_error',message:error.message},error.code==='42501'?403:400) }
    }
    const payload=Object.fromEntries(Object.entries(body).map(([k,v])=>[k.replace(/^p_/,''),v]))
    if(name==='student_teacher_list')return send(teacherLinks.filter(l=>l.student_id===uid))
    if(name==='teacher_student_list')return send(teacherLinks.filter(l=>l.teacher_id===uid))
    if(name==='parent_linked_students')return send(parentLinks.filter(l=>l.parent_id===uid))
    if(name==='student_parent_links')return send(parentLinks.filter(l=>l.student_id===uid))
    if(name==='teacher_unlinked_students')return send([])
    if(name==='create_academic_daily_log'){
      const record=row(uid,{study_date:payload.study_date,topic:payload.topic,duration_minutes:payload.duration_minutes,correct:payload.correct,incorrect:payload.incorrect,empty:payload.empty,notes:payload.notes})
      tables.daily_logs.push(record); return send({status:'created',record_id:record.id})
    }
    if(name==='update_academic_daily_log'){
      const record=tables.daily_logs.find(x=>x.id===payload.record_id&&x.student_id===uid)
      if(!record)return send({status:'unauthorized'})
      for(const k of ['duration_minutes','correct','incorrect','empty'])record[k]=payload[k]
      return send({status:'completed',record_id:record.id})
    }
    if(name==='submit_academic_question'){
      const record=row(uid,{content:payload.content,subject:payload.subject,topic:payload.topic,status:'İnceleniyor',origin:'student_submitted'})
      tables.questions.push(record); return send({status:'created',record_id:record.id})
    }
    if(name==='save_student_notebook'){
      const old=tables.student_notebooks.find(x=>x.id===payload.id&&x.owner_id===uid)
      const revision=(old?.revision??0)+1
      if(old)Object.assign(old,{document:payload.document,revision})
      else tables.student_notebooks.push({id:payload.id,owner_id:uid,document:payload.document,revision})
      return send({conflict:false,revision})
    }
    if(name==='save_student_notebook_folders')return send(null)
    return send({code:'PGRST202',message:'Sentetik fixture: RPC tanımlı değil'},404)
  }
  if(!(name in tables))return send({code:'PGRST205',message:'Sentetik fixture: tablo yok'},404)
  if(!['GET','HEAD'].includes(req.method))return send({code:'42501',message:'Sentetik fixture: tablo yazımı kapalı'},403)
  const allowedStudents=profile.role==='teacher'?teacherLinks.filter(l=>l.teacher_id===uid).map(l=>l.student_id):profile.role==='parent'?parentLinks.filter(l=>l.parent_id===uid).map(l=>l.student_id):[uid]
  let rows=tables[name].filter(r=>{
    if(name==='profiles')return r.id===uid||r.role==='teacher'||allowedStudents.includes(r.id)
    if(name.startsWith('lesson_'))return r.student_id===uid||r.teacher_id===uid
    if(r.student_id)return allowedStudents.includes(r.student_id)&&(name!=='questions'||profile.role!=='parent')
    return !r.owner_id||r.owner_id===uid
  })
  for(const [key,val] of url.searchParams){
    if(val.startsWith('eq.'))rows=rows.filter(r=>String(r[key])===val.slice(3))
    if(val.startsWith('in.('))rows=rows.filter(r=>val.slice(4,-1).split(',').includes(String(r[key])))
  }
  const order=url.searchParams.get('order')
  if(order?.startsWith('id.'))rows.sort((a,b)=>a.id.localeCompare(b.id))
  const total=rows.length
  const offset=Number(url.searchParams.get('offset')??0)
  const limit=Number(url.searchParams.get('limit')??1000)
  rows=rows.slice(offset,offset+limit)
  res.setHeader('Content-Range',rows.length?offset+'-'+(offset+rows.length-1)+'/'+total:'*/'+total)
  return send(req.headers.accept?.includes('vnd.pgrst.object')?rows[0]??null:rows)
})
await new Promise(resolve=>server.listen(43168,'127.0.0.1',resolve))
console.log('Yerel sentetik Supabase:',api)
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','43167','--strictPort'],{stdio:'inherit',env:{...process.env,VITE_SUPABASE_URL:api,VITE_SUPABASE_ANON_KEY:'local-fixture-no-real-secret',VITE_NOTEBOOK_CLOUD_ENABLED:'true'}})
function stop(){vite.kill('SIGTERM');server.close();communityFixture?.close();process.exit(0)}
process.on('SIGINT',stop);process.on('SIGTERM',stop)
vite.on('exit',()=>{server.close();process.exit(0)})
