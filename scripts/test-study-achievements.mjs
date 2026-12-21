import assert from 'node:assert/strict'
import { buildStudyAchievements, buildStudyPeriodTotals, earnedStudyBadges, nextStudyBadges, STUDY_BADGES, STUDY_BADGE_LEVELS } from '../src/lib/studyAchievements.js'
import { offsetStudyDate } from '../src/lib/studentHomeStats.js'

const today = '2026-12-21'
const log = (offset, minutes, correct, incorrect, empty) => ({ study_date: offsetStudyDate(today, offset), duration_minutes: minutes, correct, incorrect, empty })
const data = {
  dailyLogs: [log(-8, 30, 3, 2, 0), log(-7, 30, 3, 2, 0), log(-6, 30, 3, 2, 0), log(-5, 30, 3, 2, 0), log(-2, 40, 20, 5, 5), log(-1, 0, 0, 0, 0), log(1, 999, 500, 0, 0)],
  branchExams: [{ exam_date: offsetStudyDate(today, -1), correct: 8, incorrect: 2, empty: 0 }],
  mockExams: [{ exam_date: today, exam_type: 'TYT', mock_exam_subjects: [{ subject: 'Türkçe', correct: 30, incorrect: 5, empty: 5 }, { subject: 'Fen Bilimleri', correct: 15, incorrect: 4, empty: 1 }] }],
}
const stats = buildStudyAchievements(data, today)
assert.deepEqual(stats, { currentStreak: 3, longestStreak: 4, totalQuestions: 120, totalCorrect: 85, activeDays: 7, recordedMinutes: 160, mockExamCount: 1, branchExamCount: 1, focusedDays: 5, practiceDays: 2 })
assert.deepEqual(buildStudyPeriodTotals(data, today), { 7: { minutes: 279, solved: 110, estimated: true }, 30: { minutes: 339, solved: 120, estimated: true } })
const earned = earnedStudyBadges(stats).map(b => b.id)
for (const id of ['streak-3', 'questions-100', 'days-5', 'minutes-120', 'correct-50', 'mock-1', 'branch-1', 'focus-3', 'practice-1']) assert.ok(earned.includes(id), id)
for (const id of ['streak-7', 'questions-250', 'mock-3', 'focus-7', 'practice-3']) assert.ok(!earned.includes(id), id)
const withoutFuture = { ...data, dailyLogs: data.dailyLogs.filter(log => log.study_date <= today) }
assert.equal(buildStudyAchievements(data, offsetStudyDate(today, 1)).currentStreak, 4)
assert.equal(buildStudyAchievements(withoutFuture, offsetStudyDate(today, 2)).currentStreak, 0)
assert.equal(buildStudyAchievements(withoutFuture, offsetStudyDate(today, 2)).longestStreak, 4)
const emptyStats = buildStudyAchievements({ dailyLogs: [], mockExams: [], branchExams: [] }, today)
assert.ok(Object.values(emptyStats).every(value => value === 0))
assert.equal(earnedStudyBadges(emptyStats).length, 0)

assert.equal(STUDY_BADGES.length, 50)
assert.equal(new Set(STUDY_BADGES.map(b => b.id)).size, 50)
assert.deepEqual(STUDY_BADGE_LEVELS.map(level => STUDY_BADGES.filter(b => b.difficulty === level.id).length), [17, 18, 15])
for (const badge of STUDY_BADGES) {
  assert.ok(badge.metric in stats, badge.id)
  assert.ok(!earnedStudyBadges({ [badge.metric]: badge.target - 1 }).some(b => b.id === badge.id), badge.id)
  assert.ok(earnedStudyBadges({ [badge.metric]: badge.target }).some(b => b.id === badge.id), badge.id)
}
const oldStats = earnedStudyBadges({ longestStreak: 30, totalQuestions: 5000 }).map(b => b.id)
for (const id of ['streak-3', 'streak-7', 'streak-30', 'questions-100', 'questions-1000', 'questions-5000']) assert.ok(oldStats.includes(id), id)
const next = nextStudyBadges(stats)
assert.equal(new Set(next.map(b => b.metric)).size, next.length)
assert.ok(next.every(b => !earned.includes(b.id)))
assert.equal(next.find(b => b.metric === 'totalQuestions').id, 'questions-250')

const sameDay = buildStudyAchievements({
  dailyLogs: [log(0, 12, 8, 2, 30), log(0, 10, 7, 1, 0), log(1, 1000, 500, 0, 0)],
  mockExams: [{ exam_date: today, duration_minutes: 11, mock_exam_subjects: [{ correct: 3, incorrect: 0 }, { correct: 4, incorrect: 0 }, { correct: 0, incorrect: 0 }] }],
  branchExams: [{ exam_date: today, duration_minutes: 0, correct: 0, incorrect: 0, empty: 0 }, { exam_date: offsetStudyDate(today, 1), correct: 50 }],
}, today)
assert.equal(sameDay.activeDays, 1)
assert.equal(sameDay.recordedMinutes, 33)
assert.equal(sameDay.focusedDays, 1)
assert.equal(sameDay.practiceDays, 1)
assert.equal(sameDay.mockExamCount, 1)
assert.equal(sameDay.branchExamCount, 0)
assert.equal(buildStudyAchievements({ dailyLogs: [log(0, 0, 0, 0, 100)] }, today).practiceDays, 0)

assert.equal(buildStudyAchievements({ branchExams: [{ exam_date: today, score: 70 }] }, today).branchExamCount, 1)

const enough = buildStudyAchievements({
  dailyLogs: Array.from({ length: 100 }, (_, i) => log(-i, 60, 45, 10, 0)),
  mockExams: Array.from({ length: 20 }, (_, i) => ({ exam_date: offsetStudyDate(today, -i), mock_exam_subjects: [{ correct: 20 }] })),
  branchExams: Array.from({ length: 25 }, (_, i) => ({ exam_date: offsetStudyDate(today, -i), correct: 20 })),
}, today)
assert.equal(earnedStudyBadges(enough).length, 50)
assert.equal(nextStudyBadges(enough).length, 0)
console.log('50 çalışma rozeti: seviye dağılımı, bütün eşikler, eski rozetler, tarih, süre, soru ve deneme hesapları doğrulandı.')
