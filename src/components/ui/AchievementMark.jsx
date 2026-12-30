import { LockKeyhole } from './ArtIcon.js'
import './achievement-mark.css'

export default function AchievementMark({ badgeId, earned }) {
  return (
    <span className="achievement-mark" data-earned={earned} aria-hidden="true">
      <img src={`/images/interface/achievements/${badgeId}.webp`} width="52" height="52" alt="" draggable="false" />
      {!earned && <span className="achievement-mark__lock"><LockKeyhole size={11} /></span>}
    </span>
  )
}
