import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Compass } from '../ui/ArtIcon.js'
import { getBriefing, QUICK_PROMPTS } from '../../lib/aiCoach'
import { formatMinutes } from '../../lib/insights'
import { ProgressBar, Skeleton } from '../ui'

export default function AICoachCard() {
  const navigate = useNavigate()
  const [result, setResult] = useState(undefined)

  useEffect(() => {
    let active = true
    getBriefing()
      .then((data) => { if (active) setResult(data) })
      .catch(() => { if (active) setResult(null) })
    return () => { active = false }
  }, [])

  function ask(prompt) {
    navigate('/ai-koc', { state: { prompt } })
  }

  if (result === undefined) {
    return (
      <section className="study-coach" aria-label="AI Koç" aria-busy="true">
        <p className="study-coach-label">AI Koç’un önerisi</p>
        <p role="status" className="sr-only">Çalışma önerin yükleniyor.</p>
        <Skeleton className="mt-3 h-7 w-4/5" />
        <Skeleton className="mt-3 h-5 w-3/5" />
      </section>
    )
  }

  const suggestion = result?.suggestion
  const progress = result?.progress
  const first = suggestion?.items?.[0]
  const isPlan = suggestion?.kind === 'plan' || suggestion?.kind === 'coaching_task'
  const target = suggestion?.target?.status === 'available' ? suggestion.target : null
  const headline = first?.topic || suggestion?.title || 'AI Koç'
  const itemSummary = [first?.subject || '', first?.activityLabel || '', first?.minutes != null ? formatMinutes(first.minutes) : '']
    .filter(Boolean).join(' · ')

  function openSuggestion() {
    if (target) navigate(target.path)
    else if (!suggestion) navigate('/ai-koc')
    else ask(isPlan
      ? 'Bugünkü planımı gözden geçir. Eksik veya fazla bir şey var mı?'
      : result.hasData
        ? 'Bugün ne çalışmalıyım? Verilerime göre bir plan hazırla.'
        : 'AI Koç nasıl çalışıyor? Nereden başlamalıyım?')
  }

  return (
    <section className="study-coach" aria-labelledby="student-coach-heading">
      <div className="study-coach-copy">
        <span className="study-coach-mark"><Compass aria-hidden="true" /></span>
        <p className="study-coach-label">AI Koç’un önerisi</p>
        <h2 id="student-coach-heading">{headline}</h2>
        {itemSummary && <p className="study-coach-context">{itemSummary}</p>}
      </div>
      <button type="button" className="study-primary" onClick={openSuggestion}>
        {target?.label || (isPlan ? 'Planı gözden geçir' : suggestion ? 'Plan oluştur' : 'AI Koç’u aç')}
        <ArrowRight aria-hidden="true" />
      </button>
      {suggestion?.basis && <p className="study-coach-basis">{suggestion.basis}</p>}
      {!suggestion && <p className="study-coach-basis">Çalışma önerilerini AI Koç’ta inceleyebilirsin.</p>}

      {suggestion && (
        <details className="study-coach-details">
          <summary>Planı ve ayrıntıları gör</summary>
          {suggestion.title !== headline && <p className="font-semibold">{suggestion.title}</p>}
          {(suggestion.items ?? []).length > 0 && (
            <ul>
              {suggestion.items.map(({ subject, topic, activityLabel, minutes }, index) => (
                <li key={`${subject}-${index}`}>
                  <strong>{[subject, topic].filter(Boolean).join(' · ')}</strong>
                  <span>{[activityLabel, minutes != null ? formatMinutes(minutes) : ''].filter(Boolean).join(' · ')}</span>
                </li>
              ))}
            </ul>
          )}
          {suggestion.hint && <p>{suggestion.hint}</p>}
          {progress?.pct != null && (
            <div>
              <p>{progress.label} · %{progress.pct} tamamlandı</p>
              <ProgressBar value={progress.pct} className="mt-1.5" />
            </div>
          )}
          {suggestion.progressRatio != null && (
            <div>
              <p>Kaydedilen ilerleme · %{Math.round(suggestion.progressRatio * 100)}</p>
              <ProgressBar value={Math.round(suggestion.progressRatio * 100)} className="mt-1.5" />
            </div>
          )}
          <ul className="study-coach-prompts">
            {QUICK_PROMPTS.slice(0, 4).map(({ label, prompt }) => (
              <li key={label}><button type="button" onClick={() => ask(prompt)}>{label}</button></li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
