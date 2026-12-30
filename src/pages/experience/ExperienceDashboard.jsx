import { Link } from 'react-router-dom'
import { ArrowRight, Bot, CircleAlert } from '../../components/ui/ArtIcon.js'
import { ActivityStrip, Panel, SubjectBars } from '../../components/dashboard'
import { Badge, Button, SoftIcon } from '../../components/ui'
import {
  EXPERIENCE_ACTIVITY,
  EXPERIENCE_AI_SOLVES,
  EXPERIENCE_MONTHS,
  EXPERIENCE_PROBLEMS,
  EXPERIENCE_PROFILE,
  EXPERIENCE_SUBJECTS,
} from './experienceData'

const solvedTotal = EXPERIENCE_MONTHS.reduce((sum, item) => sum + item.solved, 0)
const aiSolveTotal = EXPERIENCE_MONTHS.reduce((sum, item) => sum + item.aiSolves, 0)
const examTotal = EXPERIENCE_MONTHS.reduce((sum, item) => sum + item.exams, 0)
const maxSolved = Math.max(...EXPERIENCE_MONTHS.map(item => item.solved))

export function MonthlyProgress() {
  return (
    <figure className="try-progress">
      <ul>
        {EXPERIENCE_MONTHS.map(item => (
          <li key={item.month}>
            <strong>{item.solved}</strong>
            <span style={{ height: `${(item.solved / maxSolved) * 100}%` }}>
              %{item.accuracy}
            </span>
            <small>{item.month}</small>
          </li>
        ))}
      </ul>
      <figcaption>Sütunlar soru sayısını, yüzdeler doğru yanıt oranını gösterir.</figcaption>
    </figure>
  )
}

export default function ExperienceDashboard() {
  return (
    <>
      <section className="try-welcome">
        <div>
          <p>{EXPERIENCE_PROFILE.grade} · {EXPERIENCE_PROFILE.exam}</p>
          <h1>Merhaba, {EXPERIENCE_PROFILE.fullName.split(' ')[0]}</h1>
        </div>
      </section>

      <dl className="try-metrics" aria-label="Beş aylık özet">
        <div><dt>Çözülen soru</dt><dd>{solvedTotal.toLocaleString('tr-TR')}</dd></div>
        <div><dt>Güncel doğruluk</dt><dd>%{EXPERIENCE_MONTHS.at(-1).accuracy}</dd></div>
        <div><dt>Son TYT neti</dt><dd>72,5</dd></div>
        <div><dt>TYT denemesi</dt><dd>{examTotal}</dd></div>
        <div><dt>Çalışma serisi</dt><dd>8 gün</dd></div>
        <div><dt>Yapay zekâ çözümü</dt><dd>{aiSolveTotal}</dd></div>
      </dl>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(18rem,.85fr)]">
        <Panel title="Beş aylık ilerleme · Mayıs – Eylül 2026">
          <MonthlyProgress />
        </Panel>
        <Panel title="Derslere göre doğruluk">
          <SubjectBars data={EXPERIENCE_SUBJECTS} showAccuracy={false} />
        </Panel>
      </section>

      <Panel title="Son 28 gün">
        <ActivityStrip days={EXPERIENCE_ACTIVITY} periodLabel="Son 28 gün" activeUnitLabel="gün" />
      </Panel>

      <section className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Tekrar edilecek konular"
          action={<Button as={Link} to="/deneyim/analiz" variant="ghost" size="sm" iconRight={ArrowRight}>Tüm analiz</Button>}
          padding={false}
        >
          <ul className="divide-y divide-line">
            {EXPERIENCE_PROBLEMS.slice(0, 4).map((item) => (
              <li key={item.id} className="flex items-start gap-3 px-5 py-4 sm:px-6">
                <SoftIcon icon={CircleAlert} tone={item.attempts >= 3 ? 'amber' : 'slate'} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-ink">{item.topic}</p>
                    <Badge tone={item.attempts >= 3 ? 'warning' : 'neutral'} size="sm">{item.attempts} deneme</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink/56">{item.subject} · {item.note}</p>
                  <p className="mt-2 text-[11px] font-bold text-brand-700">{item.status}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Yapay zekâ ile çözülenler" padding={false}>
          <ul className="divide-y divide-line">
            {EXPERIENCE_AI_SOLVES.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-5 py-4 sm:px-6">
                <SoftIcon icon={Bot} tone="sky" size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{item.topic}</p>
                  <p className="mt-0.5 text-xs text-ink/70">{item.subject} · {item.result}</p>
                </div>
                <div className="shrink-0 text-right text-[11px] text-ink/48">
                  <p>{item.date}</p>
                  <p>{item.duration}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </section>
    </>
  )
}
