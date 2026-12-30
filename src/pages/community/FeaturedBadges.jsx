import { useCallback, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button, Modal } from '../../components/ui'
import AchievementMark from '../../components/ui/AchievementMark'
import { useAuth } from '../../context/AuthContext'
import { earnedStudyBadges, STUDY_HORIZONS } from '../../lib/studyAchievements'
import { isProductCapture } from '../../lib/productCapture'
import { supabase } from '../../lib/supabaseClient'
import { communityBadges } from '../../lib/communityBadges'

const LIMIT = 3
const FIELD = 'featured_badges'

function readPreview(key) {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}

export default function FeaturedBadges({ stats, study, earnedPoints, preview = false, failed, retry }) {
  const { user } = useAuth()
  const localKey = preview ? 'drkoc:preview:badges' : isProductCapture() ? 'drkoc:capture:badges' : null
  const [sample, setSample] = useState(() => localKey && readPreview(localKey))
  const saved = localKey ? sample : user?.user_metadata?.[FIELD]
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const close = useCallback(() => {
    if (!saving) setDraft(null)
  }, [saving])

  const ready = !!stats && !!study
  const contribution = stats ? communityBadges(stats, earnedPoints).filter(item => item.earned) : []
  const learning = study ? earnedStudyBadges(study) : []
  const available = [...contribution, ...learning]
  const byId = new Map(available.map(badge => [badge.id, badge]))
  const selected = Array.isArray(saved)
    ? [...new Set(saved)].filter(id => byId.has(id)).slice(0, LIMIT)
    : available.slice(0, LIMIT).map(item => item.id)
  const names = selected.map(id => byId.get(id).name || byId.get(id).title)
  const chosen = draft?.filter(id => byId.has(id)) || []
  const full = chosen.length === LIMIT

  function toggle(id) {
    setError('')
    if (chosen.includes(id)) setDraft(chosen.filter(value => value !== id))
    else if (!full) setDraft([...chosen, id])
  }

  async function save() {
    if (saving || !ready) return
    setSaving(true)
    setError('')
    try {
      if (localKey) {
        localStorage.setItem(localKey, JSON.stringify(chosen))
        setSample(chosen)
      } else {
        const { error } = await supabase.auth.updateUser({ data: { [FIELD]: chosen } })
        if (error) throw error
      }
      setDraft(null)
    } catch {
      setError('Rozetlerin kaydedilemedi. Tekrar dene.')
    } finally {
      setSaving(false)
    }
  }

  if (!ready) return failed
    ? <button className="cd-text-button cd-badges-retry" type="button" onClick={retry}>Rozetleri yeniden yükle</button>
    : <span className="cd-badges-loading" role="status">Rozetler yükleniyor…</span>

  return <>
    <button className="cd-featured-badges" type="button" aria-haspopup="dialog"
      aria-label={names.length ? 'Profil rozetlerini düzenle, ' + names.join(', ') : 'Rozet seç'}
      title={names.join(' · ') || 'Rozet seç'} onClick={event => {
        event.currentTarget.focus({ preventScroll: true })
        setDraft(selected)
        setError('')
      }}>
      {selected.length ? Array.from({ length: LIMIT }, (_, index) => selected[index]
        ? <AchievementMark key={selected[index]} badgeId={selected[index]} earned />
        : <span className="cd-badge-slot" key={index}><Plus size={15} aria-hidden="true" /></span>
      ) : <span className="cd-badge-add"><Plus size={16} aria-hidden="true" /> Rozet seç</span>}
    </button>
    <Modal community open={draft !== null} onClose={close} title="Profil rozetleri"
      footer={available.length > 0 && <>
        <span className="mr-auto text-sm font-semibold tabular-nums" role="status">{chosen.length} / {LIMIT} seçildi</span>
        <Button variant="secondary" disabled={saving} onClick={close}>Vazgeç</Button>
        <Button loading={saving} onClick={save}>Kaydet</Button>
      </>}>
      {draft && <div className="cd-badge-picker">
        {!available.length && <p>Henüz rozet kazanmadın. İlk çalışmanı kaydettiğinde veya ilk çözümün yayımlandığında rozetini burada seçebilirsin.</p>}
        {error && <p role="alert">{error}</p>}
        {available.length > 0 && <div className="cd-picked-badges">
          {Array.from({ length: LIMIT }, (_, i) => {
            const item = byId.get(chosen[i])
            return item
              ? <button type="button" key={item.id} disabled={saving} onClick={() => toggle(item.id)}
                  aria-label={(item.name || item.title) + ' rozetini kaldır'}>
                  <AchievementMark badgeId={item.id} earned /><X size={16} aria-hidden="true" />
                </button>
              : <span key={i} aria-hidden="true">{i + 1}</span>
          })}
        </div>}
        {full && available.length > LIMIT && <p>Başka bir rozet seçmek için önce seçtiklerinden birini kaldır.</p>}
        {[
          ['Katkı rozetleri', contribution],
          ...STUDY_HORIZONS.map(({ id, label }) => [label + ' rozetler', learning.filter(badge => badge.horizon === id)]),
        ].map(([label, badges]) => badges.length > 0 &&
          <section key={label}>
            <h4>{label}</h4>
            <div className="cd-badge-options">
              {badges.map(badge => {
                const order = chosen.indexOf(badge.id)
                return <button type="button" key={badge.id} disabled={saving || (full && order < 0)}
                  aria-pressed={order >= 0} title={badge.requirement || badge.description}
                  onClick={() => toggle(badge.id)}>
                  <AchievementMark badgeId={badge.id} earned />
                  {badge.name || badge.title}
                  {order >= 0 && <span className="cd-badge-order">{order + 1}</span>}
                </button>
              })}
            </div>
          </section>
        )}
      </div>}
    </Modal>
  </>
}
