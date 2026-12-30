import { supabase } from './supabaseClient.js'
import { indexLatestQuestionProgress } from './questionProgress.js'
import { readPublishedQuestionSets } from './questionLibraryRemote.js'

export async function loadQuestionSet(testId) {
  const { data, error } = await readPublishedQuestionSets(supabase, { id: testId })

  // Migration henüz uygulanmadıysa eski test deneyimi bozulmasın.
  if (error || !data) return null
  return {
    ...data,
    source_code: 'db_question_test',
    content_id: data.id,
    content_revision: `db-${data.content_revision}`,
    questions: data.questions ?? [],
  }
}

export async function loadQuestionProgressForSets(studentId, questionSets = []) {
  const contentIds = [...new Set(questionSets
    .map((questionSet) => questionSet?.content_id ?? questionSet?.id)
    .filter(Boolean)
    .map(String))]

  if (!studentId || contentIds.length === 0) {
    return { status: 'available', progressByKey: {} }
  }

  try {
    const { data, error } = await supabase
      .from('student_question_set_attempts')
      .select('id, source_code, content_id, content_revision, status, marked_count, total_count, correct_count, wrong_count, empty_count, started_at, updated_at, active_answers:student_question_attempt_answers!student_question_answer_attempt_student_fk(count)')
      .eq('student_id', studentId)
      .eq('active_answers.active', true)
      .in('source_code', ['db_question_test', 'bundled_question_test'])
      .in('status', ['in_progress', 'completed'])
      .in('content_id', contentIds)
      .order('updated_at', { ascending: false })

    if (error) return { status: 'unavailable', progressByKey: {} }
    return {
      status: 'available',
      progressByKey: indexLatestQuestionProgress(data ?? []),
    }
  } catch {
    return { status: 'unavailable', progressByKey: {} }
  }
}
