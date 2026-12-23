import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Clock3, LockKeyhole, Minus, Target, UsersRound } from 'lucide-react'
import { PREVIEW_MEMBERS, canCompareStudy } from '../../lib/communitySocialPreview'
import { offsetStudyDate } from '../../lib/studentHomeStats'
import { displayStudyMinutes } from './CommunityStudyPanels'

const number = value => Number(value).toLocaleString('tr-TR')
const dateLabel = date => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))
const formatMetric = (row, metric) => metric === 'minutes' ? `${row.estimated ? '≈ ' : ''}${displayStudyMinutes(row.minutes)}` : `${number(row.solved)} soru`

export function PeriodBars({ metric, rows, selected, onSelect }) {
  const Icon = metric === 'minutes' ? Clock3 : Target
  const title = metric === 'minutes' ? 'Çalışma süresi' : 'Toplam soru'
  const maximum = Math.max(1, ...rows.map(row => row[metric]))
  return <div className="cd-friend-chart">
    <h3><Icon size={18} strokeWidth={1.9} />{title}</h3>
    <div className="cd-friend-bars" role="group" aria-label={`${title} karşılaştırma grafiği`}>
      {rows.map(row => <button type="button" key={row.id} className="cd-friend-bar-row" data-own={row.id === 'me'} aria-pressed={selected === row.id} onClick={() => onSelect(row.id)}>
        <span className="cd-friend-bar-name">{row.id === 'me' ? 'Sen' : `@${row.username}`}</span>
        <span className="cd-friend-bar-track" aria-hidden="true"><i style={{ width: `${row[metric] / maximum * 100}%` }} /></span>
        <strong>{formatMetric(row, metric)}</strong>
      </button>)}
    </div>
  </div>
}

function Difference({ value, metric, estimated = false }) {
  const Icon = value > 0 ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus
  const formatted = metric === 'minutes' ? displayStudyMinutes(Math.abs(value)) : `${number(Math.abs(value))} soru`
  return <span><Icon size={16} strokeWidth={2} aria-hidden="true" />{estimated ? '≈ ' : ''}{value > 0 ? '+' : value < 0 ? '−' : ''}{formatted}</span>
}

export default function FriendStudyComparison({ social, periods, today, person = null, onFindFriends, onEdit }) {
  const [days, setDays] = useState(7)
  const [chosen, setChosen] = useState(null)
  const [active, setActive] = useState(null)
  const friends = (person ? [person] : PREVIEW_MEMBERS).filter(candidate => canCompareStudy(social, candidate))
  const chosenFriends = chosen == null ? friends.slice(0, 1) : friends.filter(friend => chosen.includes(friend.id))
  const selectedFriends = chosenFriends.length ? chosenFriends : friends.slice(0, 1)
  const own = { id: 'me', username: social.username, ...periods[days] }
  const rows = [own, ...selectedFriends.map(friend => ({ id: friend.id, username: friend.username, ...friend.studyPeriods[days] }))]
  const selection = rows.find(row => row.id === active) || rows[1] || own
  const chooseFriend = id => {
    const current = selectedFriends.map(friend => friend.id)
    const next = current.includes(id) ? current.filter(value => value !== id) : [...current, id]
    if (next.length) setChosen(next)
    setActive(id)
  }
  return <section id="cd-friend-study-comparison" className="cd-section cd-friend-comparison" aria-label="Arkadaşlarla çalışma karşılaştırması">
    <div className="cd-friend-compare-heading"><div><h2>{person ? 'Çalışmanızı karşılaştır' : 'Arkadaşlarla karşılaştır'}</h2><p>Aynı dönemin çalışma toplamları</p></div><div className="cd-segment cd-friend-period" role="group" aria-label="Arkadaş karşılaştırma dönemi">{[[7,'Haftalık'],[30,'Aylık']].map(([value,label]) => <button type="button" key={value} aria-pressed={days === value} onClick={() => setDays(value)}>{label}</button>)}</div></div>
    {!friends.length ? <div className="cd-friend-comparison-empty"><LockKeyhole size={24} /><p>{person ? 'Bu arkadaş çalışma karşılaştırmalarını paylaşmıyor.' : 'Karşılaştırma paylaşan arkadaşın henüz yok.'}</p>{!person && onFindFriends && <button type="button" className="cd-secondary" onClick={onFindFriends}><UsersRound size={17} />Arkadaşlarını gör</button>}</div> : <>
      <div className="cd-friend-period-date"><span>Son {days} gün</span><strong>{dateLabel(offsetStudyDate(today,1-days))} – {dateLabel(today)}</strong></div>
      {!person && <div className="cd-friend-picker" role="group" aria-label="Karşılaştırılacak arkadaşlar">{friends.map(friend => <button type="button" key={friend.id} aria-pressed={selectedFriends.some(p => p.id === friend.id)} onClick={() => chooseFriend(friend.id)}><span>{friend.username.slice(0,2).toLocaleUpperCase('tr')}</span>@{friend.username}</button>)}</div>}
      <PeriodBars metric="minutes" rows={rows} selected={selection.id} onSelect={setActive} />
      <PeriodBars metric="solved" rows={rows} selected={selection.id} onSelect={setActive} />
      <div className="cd-chart-selection cd-friend-selection" role="status">
        <div><h3>{selection.id === 'me' ? 'Senin çalışma toplamın' : `@${selection.username}`}</h3><small>{selection.id === 'me' ? `Son ${days} gün` : 'Senin toplamına göre fark'}</small></div>
        <div className="cd-friend-selection-values"><div><small>Çalışma süresi</small><strong>{formatMetric(selection,'minutes')}</strong>{selection.id !== 'me' && <Difference value={selection.minutes-own.minutes} metric="minutes" estimated={selection.estimated || own.estimated} />}</div><div><small>Toplam soru</small><strong>{formatMetric(selection,'solved')}</strong>{selection.id !== 'me' && <Difference value={selection.solved-own.solved} metric="solved" />}</div></div>
      </div>
      <p className="cd-chart-note">Günlük çalışma ve deneme kayıtları dahil.{rows.some(row => row.estimated) ? ' ≈ Tahmini süre içerir.' : ''}</p>
    </>}
    {!person && onEdit && <button type="button" className="cd-text-button cd-friend-share-setting" onClick={onEdit}>{social.compareWithFriends ? 'Arkadaşlarına açık · Paylaşım ayarı' : 'Kendi karşılaştırma verilerin gizli · Paylaşım ayarı'}</button>}
  </section>
}
