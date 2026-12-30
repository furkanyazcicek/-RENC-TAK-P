import { Pause, Play, Square, Check, RotateCcw } from 'lucide-react'
import { formatStudyClock, studyDurationMinutes } from '../../lib/studyStopwatch'
import '../../styles/study-session.css'

export default function StudyStopwatchCard({ timer, onFinish, onSave, onDiscard }) {
  const status = timer.session?.status ?? 'idle'
  const running = status === 'running'
  const finished = status === 'finished'
  const minutes = studyDurationMinutes(timer.elapsedMs)
  return <section className="study-clock" data-state={status} aria-label="Ders kronometresi">
    <div className="study-clock-heading">
      <div className="study-clock-title"><img className="study-clock-icon" src="/images/interface/study-timer.webp" alt="" width="40" height="40" /><h2>Ders kronometresi</h2></div>
      <span className="study-clock-status"><i aria-hidden="true" />{running ? 'Çalışılıyor' : finished ? 'Kayıt bekliyor' : status === 'paused' ? 'Duraklatıldı' : 'Hazır'}</span>
    </div>
    <output className="study-clock-time" aria-label="Geçen süre" aria-live="off">{formatStudyClock(timer.elapsedMs)}</output>
    <div className="study-clock-units" aria-hidden="true"><span>Saat</span><span>Dakika</span><span>Saniye</span></div>
    <div className="study-clock-actions">
      {status === 'idle' && <button type="button" className="study-clock-primary" onClick={timer.start}><Play aria-hidden="true" size={17} fill="currentColor" />Çalışmaya başla</button>}
      {(running || status === 'paused') && <>
        <button type="button" className="study-clock-secondary" onClick={running ? timer.pause : timer.resume}>{running ? <Pause size={17} fill="currentColor" aria-hidden="true" /> : <Play aria-hidden="true" size={17} />} {running ? 'Duraklat' : 'Devam et'}</button>
        <button type="button" className="study-clock-primary" onClick={() => { timer.finish(); onFinish?.() }}><Square size={15} aria-hidden="true" fill="currentColor" />Bitir ve kaydet</button>
      </>}
      {finished && <><button type="button" className="study-clock-secondary" onClick={onDiscard}><RotateCcw size={17} aria-hidden="true" />Sıfırla</button><button type="button" className="study-clock-primary" onClick={onSave}><Check size={19} aria-hidden="true" />Kaydı tamamla</button></>}
    </div>
    {finished && <p className="study-clock-note">{minutes} dk kayıt süresi</p>}
  </section>
}
