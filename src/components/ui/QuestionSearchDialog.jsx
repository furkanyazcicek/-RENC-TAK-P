import { Link } from 'react-router-dom'
import { COMMUNITY_CONNECTIONS } from '../../lib/communityFeatures'
import { STUDENT_NAV } from '../../lib/navigation'
import { ArrowRight, ChevronRight, QuestionFilterIcons, SearchShortcutIcons } from './ArtIcon.js'
import QuestionPanel from './QuestionPanel'
import '../../styles/community-question-search.css'

const shortcutIcons = {
  '/anasayfa': SearchShortcutIcons.Home,
  '/gunluk-takip': SearchShortcutIcons.Study,
  '/analiz': SearchShortcutIcons.Analysis,
  '/defterim': SearchShortcutIcons.Notebook,
}

function Shortcut({ to, icon: Icon, label, onClose, onSelect }) {
  const content = <>
    <Icon size={30} aria-hidden="true" />
    <span>{label}</span>
    <ChevronRight size={17} aria-hidden="true" />
  </>
  return onSelect
    ? <button className="cd-search-shortcut" type="button" onClick={() => onSelect(to)}>{content}</button>
    : <Link className="cd-search-shortcut" to={to} onClick={onClose}>{content}</Link>
}

export default function QuestionSearchDialog({ anchor, query, onChange, onSearch, onClose, onShortcut, onDirectory }) {
  return <QuestionPanel anchor={anchor} title="Soru ara" icon={QuestionFilterIcons.Search} onApply={onSearch} onClose={onClose}>
    <div className="cd-question-filter-body cd-search-body">
      <div className="cd-search-bar">
        <input type="search" enterKeyHint="search" aria-label="Ders, konu veya soru" placeholder="Ders, konu veya soru"
          value={query} onChange={event => onChange(event.target.value)} maxLength={80} />
        <button type="submit" className="cd-primary" aria-label="Soru ara"><ArrowRight size={22} aria-hidden="true" /></button>
      </div>
      {COMMUNITY_CONNECTIONS && <Shortcut label="Kullanıcı adı ile öğrenci bul" icon={QuestionFilterIcons.Friends}
        to={'/anasayfa?' + new URLSearchParams({ bolum: 'arkadaslar', ara: query.trim() })}
        onClose={onClose} onSelect={onDirectory} />}
      <nav aria-label="Hızlı erişim" className="cd-search-shortcuts">
        <h3>Hızlı erişim</h3>
        {STUDENT_NAV.map(({ to, label, Icon }) => (
          <Shortcut key={to} to={to} icon={shortcutIcons[to] ?? Icon} label={to === '/anasayfa' ? 'Ana sayfa' : label}
            onClose={onClose} onSelect={onShortcut} />
        ))}
      </nav>
    </div>
  </QuestionPanel>
}
