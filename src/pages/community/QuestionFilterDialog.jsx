import { QuestionFilterIcons as Icons } from '../../components/ui/ArtIcon.js'
import QuestionPanel from '../../components/ui/QuestionPanel'

const SORT_ICONS = {
  'Bana uygun': Icons.Suitable,
  'Cevap bekleyen': Icons.Unanswered,
  'Çözülmüş': Icons.Solved,
  'En yeni': Icons.Newest,
  'Popüler': Icons.Popular,
  'Arkadaşlarım': Icons.Friends,
}

export function QuestionFilterSelect({ label, value, options, onChange, disabled = false }) {
  return <label className="cd-question-filter-row">
    <span className="cd-question-filter-label">{label}</span>
    <span className="cd-question-filter-value">
      <select value={value} disabled={disabled} onChange={event => onChange(event.target.value)}>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
      <Icons.Down size={15} />
    </span>
    {disabled && <small>Önce ders seç</small>}
  </label>
}

export function QuestionLevelFilter({ value, onChange, levels }) {
  const classes = levels.filter(level => level.endsWith('. sınıf')).sort((a,b) => parseInt(a) - parseInt(b))
  const exams = levels.filter(level => !classes.includes(level))
  return <label className="cd-question-filter-row">
    <span className="cd-question-filter-label">Düzey</span>
    <span className="cd-question-filter-value">
      <select value={value} onChange={event => onChange(event.target.value)}>
        <option value="">Tüm düzeyler</option>
        {[['Sınıflar', classes], ['Sınavlar', exams]].map(([label, items]) => items.length > 0 &&
          <optgroup key={label} label={label}>{items.map(item => <option key={item}>{item}</option>)}</optgroup>)}
      </select>
      <Icons.Down size={15} />
    </span>
  </label>
}

export function QuestionFilterSearch({ value, onChange }) {
  return <label className="cd-question-filter-search">
    <Icons.Search size={23} />
    <input type="search" aria-label="Soru ara" placeholder="Ders, konu veya soru" maxLength={80} value={value} onChange={event => onChange(event.target.value)} />
  </label>
}

export default function QuestionFilterDialog({ anchor, children, search, sortOptions, sort, onSort, onReset, onApply, onClose, count }) {
  return <QuestionPanel anchor={anchor} title="Soruları filtrele" icon={Icons.Funnel} onClose={onClose} onApply={onApply}>
    <div className="cd-question-filter-body">
      {search}
      <div className="cd-question-filter-fields">{children}</div>
      <fieldset className="cd-question-filter-order">
        <legend>Sıralama</legend>
        <div className="cd-filter-order-options">
          {sortOptions.map(([value, label]) => {
            const Icon = SORT_ICONS[label]
            const selected = sort === value
            return <label key={value} className="cd-question-filter-option" data-selected={selected || undefined}>
              <input type="radio" name="question-filter-sort" value={value} checked={selected} onChange={() => onSort(value)} />
              <Icon size={28} />
              <span>{label}</span>
              <span className="cd-question-filter-check" aria-hidden="true">{selected && <Icons.Check size={14} />}</span>
            </label>
          })}
        </div>
      </fieldset>
    </div>
    <footer className="cd-question-filter-footer">
      <button type="button" className="cd-text-button" onClick={onReset}><Icons.Reset size={20} />Sıfırla</button>
      <button type="submit" className="cd-primary"><span aria-live="polite">{count == null ? 'Soruları göster' : `${count} soruyu göster`}</span><Icons.Apply size={20} /></button>
    </footer>
  </QuestionPanel>
}
