import { supabase } from './supabaseClient.js'
import { readAllRows } from './readAllRows.js'

// Profildeki rozetler tüm yetkili çalışma geçmişinden hesaplanır.
export async function readStudentStudyRecords(studentId, signal) {
  const sources = {
    dailyLogs: ['daily_logs', 'id, study_date, duration_minutes, correct, incorrect, empty'],
    mockExams: ['mock_exams', 'id, exam_date, exam_type, duration_minutes, mock_exam_subjects(correct, incorrect, empty)'],
    branchExams: ['exams', 'id, exam_date, exam_type, duration_minutes, correct, incorrect, empty, score'],
  }
  const records = await Promise.all(Object.entries(sources).map(async ([key, [table, columns]]) => {
    const read = selectedColumns => readAllRows(() => supabase.from(table).select(selectedColumns)
      .eq('student_id', studentId).order('id').abortSignal(signal))
    let result = await read(columns)
    // Eski branş denemelerinde score bulunabilir. Güncel canlı şemada kaldırıldı.
    if (key === 'branchExams' && result.error?.code === '42703' && /\bscore\b/i.test(result.error.message || '')) {
      result = await read(columns.replace(/, score$/, ''))
    }
    if (result.error) throw result.error
    return [key, result.data]
  }))
  return Object.fromEntries(records)
}
