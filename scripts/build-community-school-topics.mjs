import { writeFile } from 'node:fs/promises'
import { schoolTopics } from '../src/lib/communitySchoolTopics.js'

const quote = value => "'" + value.replaceAll("'", "''") + "'"
const rows = schoolTopics().map(({id, context, subject, topic}) =>
  '(' + [id, 'school:2027:' + context + ':' + subject, context, subject, topic].map(quote).join(',') + ')'
)
const sql = `-- scripts/build-community-school-topics.mjs ile üretilir. Mevcut sorulara dokunmaz.
begin;
insert into community_private.topics(id,subject_id,context,subject,name) values
${rows.join(',\n')}
on conflict (id) do nothing;

-- Sınıf düzeyini istemciden değil kayıtlı konudan al. Sınav soruları üye sınıfını korur.
create or replace function community_private.set_question_school_grade()
returns trigger language plpgsql set search_path='' as $$
declare target smallint;
begin
  select split_part(context,'.',1)::smallint into target
    from community_private.topics where id=new.topic_id and context ~ '^([5-9]|1[0-2])[.] sınıf$';
  if target is not null then new.grade:=target; end if;
  return new;
end $$;
revoke all on function community_private.set_question_school_grade() from public,anon,authenticated;
drop trigger if exists community_question_school_grade on community_private.questions;
create trigger community_question_school_grade before insert on community_private.questions
  for each row execute function community_private.set_question_school_grade();
commit;
`
await writeFile(new URL('../supabase/migration_community_school_topics.sql',import.meta.url),sql)
