import { Clock3, Pause, Play, Square, Save, X } from 'lucide-react'
import { formatStudyClock, studyDurationMinutes } from '../../lib/studyStopwatch'
import '../../styles/study-session.css'

export default function StudyStopwatchCard({ timer, onFinish, onSave, onDiscard }) {
  const status = timer.session?.status ?? 'idle'
  const running = status === 'running'
  const finished = status === 'finished'
  const minutes = studyDurationMinutes(timer.elapsedMs)
  return <section className="study-clock" data-state={status} aria-label="Ders kronometresi">
    <div className="study-clock-heading">
      <div className="study-clock-title"><span className="study-clock-icon"><Clock3 size={18} aria-hidden="true" /></span><h2>Ders kronometresi</h2></div>
      <span className="study-clock-status"><i aria-hidden="true" />{running ? 'Çalışılıyor' : finished ? 'Kayıt bekliyor' : status === 'paused' ? 'Duraklatıldı' : 'Hazır'}</span>
    </div>
    <output className="study-clock-time" aria-label="Geçen süre" aria-live="off">{formatStudyClock(timer.elapsedMs)}</output>
    <div className="study-clock-units" aria-hidden="true"><span>Saat</span><span>Dakika</span><span>Saniye</span></div>
    <div className="study-clock-actions">
      {status === 'idle' && <button type="button" className="study-clock-primary" onClick={timer.start}><Play size={19} fill="currentColor" />Çalışmaya başla</button>}
      {(running || status === 'paused') && <>
        <button type="button" className="study-clock-secondary" onClick={running ? timer.pause : timer.resume}>{running ? <Pause size={19} /> : <Play size={19} />} {running ? 'Duraklat' : 'Devam et'}</button>
        <button type="button" className="study-clock-primary" onClick={() => { timer.finish(); onFinish?.() }}><Square size={16} fill="currentColor" />Bitir ve kaydet</button>
      </>}
      {finished && <><button type="button" className="study-clock-secondary" onClick={onDiscard}><X size={18} />Sıfırla</button><button type="button" className="study-clock-primary" onClick={onSave}><Save size={19} />Kaydı tamamla</button></>}
    </div>
    <p className="study-clock-note">{finished ? `${minutes} dk kayıt süresi · Ders ve soru sonuçlarını ekle.` : 'Bitirdiğinde süreyi ders ve konu kaydına dönüştür.'}</p>
  </section>
}
