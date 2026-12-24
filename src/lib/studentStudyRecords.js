import { supabase } from './supabaseClient'
import { readAllRows } from './readAllRows'

// Profildeki rozetler tüm yetkili çalışma geçmişinden hesaplanır.
export async function readStudentStudyRecords(studentId, signal) {
  const sources = {
    dailyLogs: ['daily_logs', 'id, study_date, duration_minutes, correct, incorrect, empty'],
    mockExams: ['mock_exams', 'id, exam_date, exam_type, duration_minutes, mock_exam_subjects(correct, incorrect, empty)'],
    branchExams: ['exams', 'id, exam_date, exam_type, duration_minutes, correct, incorrect, empty, score'],
  }
  const records = await Promise.all(Object.entries(sources).map(async ([key, [table, columns]]) => {
    const { data, error } = await readAllRows(() => supabase.from(table).select(columns)
      .eq('student_id', studentId).order('id').abortSignal(signal))
    if (error) throw error
    return [key, data]
  }))
  return Object.fromEntries(records)
}
