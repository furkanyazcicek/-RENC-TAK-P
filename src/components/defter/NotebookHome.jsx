import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Archive, FileUp, Folder, FolderInput, FolderPlus, LayoutGrid, List, Mic, Pencil, Smartphone, Star } from 'lucide-react'
import { ArrowLeft, Check, ChevronDown, ChevronRight, Copy, Download, FolderOpen, MoreHorizontal, NotebookPen, Plus, Search, Trash2, Upload, X } from '../ui/ArtIcon'
import { Button, Drawer, IconButton } from '../ui'
import Logo from '../ui/Logo'
import { useStudentTheme } from '../ui/studentTheme'
import { clone, pageText, PAPERS, uid } from '../../lib/defter/model'
import {
  descendantIds, folderDepth, folderPath, folderTree, liveFolders, MAX_DEPTH, newFolder,
} from '../../lib/defter/folders'
import NoteThumb from './NoteThumb'
import { ActionMenu, ConfirmDialog, FolderDialog, FolderDot, MoveDialog, RenameDialog } from './NotebookDialogs'

const TABS = [['tum', 'Tümü'], ['yeni', 'Son 7 gün'], ['favori', 'Favoriler'], ['dosyasiz', 'Klasörsüz']]
const WEEK = 7 * 24 * 60 * 60 * 1000
const OPEN_KEY = 'drkoc-defter-acik-klasorler'
const VIEW_KEY = 'drkoc-defter-gorunum'
const PAPERS_TO_START = ['blank', 'ruled', 'grid', 'dots']
const DRAG_TYPE = 'application/x-drkoc-not'
const dateText = iso => new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })

function FirstNote({ current, hasArchived, onCreate }) {
  const [paper, setPaper] = useState('blank')
  return <div className="defter-empty defter-start">
    <img className="defter-empty-art" src="/images/interface/study-notebook.webp" width="120" height="120" alt=""/>
    <h2>{current ? 'Bu klasör henüz boş' : hasArchived ? 'Yeni bir not oluştur' : 'İlk notunu oluştur'}</h2>
    <p>Kâğıdını seç, yazmaya ya da çizmeye başla.</p>
    <fieldset className="defter-samples">
      <legend className="sr-only">Kâğıt türü</legend>
      {PAPERS_TO_START.map(id => <label key={id}>
        <input className="sr-only" type="radio" name="kagit" value={id} checked={paper === id} onChange={() => setPaper(id)}/>
        <span className={`defter-sample defter-template-${id}`} aria-hidden="true">
          {paper === id && <Check size={16} strokeWidth={3}/>}
        </span>
        <span>{PAPERS[id]}</span>
      </label>)}
    </fieldset>
    <Button icon={Plus} size="lg" className="defter-new" onClick={() => onCreate(current?.id ?? null, paper)}>Yeni not</Button>
  </div>
}

export default function NotebookHome({
  docs, folders, root, homePath, preview, cloud, cloudInfo, firstSync, banners, missing,
  onCreateNote, onImportFile, onImportBackup, onSaveDoc, onSaveFolders, onDeleteFolder, onExport,
}) {
  const studentTheme = useStudentTheme()
  const [params, setParams] = useSearchParams()
  const folderId = params.get('klasor') || null
  const tab = params.get('sekme') || 'tum'
  const [query, setQuery] = useState('')
  const [view, setView] = useState(() => {
    try { return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid' } catch { return 'grid' }
  })
  const searchInput = useRef(null)
  const [drawer, setDrawer] = useState(false)
  const [folderDialog, setFolderDialog] = useState(null)
  const [moveDoc, setMoveDoc] = useState(null), [renameDoc, setRenameDoc] = useState(null), [deleteId, setDeleteId] = useState(null)
  const [dropId, setDropId] = useState(null)
  const [openIds, setOpenIds] = useState(() => { try { return new Set(JSON.parse(localStorage.getItem(OPEN_KEY) || '[]')) } catch { return new Set() } })
  const fileInput = useRef(null), backupInput = useRef(null)
  const canDrag = useMemo(() => typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches, [])

  const live = useMemo(() => liveFolders(folders), [folders])
  const byId = useMemo(() => new Map(live.map(f => [f.id, f])), [live])
  const tree = useMemo(() => folderTree(folders), [folders])
  const current = folderId ? byId.get(folderId) ?? null : null
  const activeDocs = useMemo(() => docs.filter(d => !d.archived), [docs])
  const counts = useMemo(() => {
    const direct = new Map()
    for (const d of activeDocs) if (d.folderId && byId.has(d.folderId)) direct.set(d.folderId, (direct.get(d.folderId) ?? 0) + 1)
    const total = new Map()
    for (const f of live) {
      let n = 0
      for (const id of descendantIds(live, f.id)) n += direct.get(id) ?? 0
      total.set(f.id, n)
    }
    return total
  }, [activeDocs, live, byId])

  const persistOpen = next => { try { localStorage.setItem(OPEN_KEY, JSON.stringify([...next])) } catch { /* tercih bu cihazda tutulamadı */ } }
  function toggle(id) {
    setOpenIds(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); persistOpen(next); return next })
  }
  // Açılan klasörün üst klasörleri ağaçta da açık görünür.
  useEffect(() => {
    if (!current) return
    const ancestors = []
    let cur = current.parentId ? byId.get(current.parentId) : null
    while (cur && !ancestors.includes(cur.id)) { ancestors.push(cur.id); cur = cur.parentId ? byId.get(cur.parentId) : null }
    if (ancestors.some(id => !openIds.has(id))) setOpenIds(prev => { const next = new Set([...prev, ...ancestors]); persistOpen(next); return next })
  }, [current?.id])

  const searching = Boolean(query.trim())
  function clearSearch() {
    setQuery('')
    searchInput.current?.focus()
  }
  function changeView(next) {
    setView(next)
    try { localStorage.setItem(VIEW_KEY, next) } catch { /* Tercih bu oturumda geçerli. */ }
  }

  function go(next) {
    const p = new URLSearchParams(params)
    for (const [key, value] of Object.entries(next)) { if (value) p.set(key, value); else p.delete(key) }
    setParams(p)
    setDrawer(false)
  }

  const list = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    let rows = docs.filter(d => tab === 'arsiv' ? d.archived : !d.archived)
    if (current) { const ids = descendantIds(live, current.id); rows = rows.filter(d => d.folderId && ids.has(d.folderId)) }
    if (tab === 'favori') rows = rows.filter(d => d.favorite)
    if (tab === 'dosyasiz') rows = rows.filter(d => !d.folderId || !byId.has(d.folderId))
    if (tab === 'yeni') rows = rows.filter(d => Date.now() - Date.parse(d.updatedAt) < WEEK)
    if (q) rows = rows.filter(d => `${d.title} ${d.subject} ${d.folderId ? folderPath(live, d.folderId) : ''} ${d.pages.map(p => `${p.title} ${p.section || ''} ${pageText(p)}`).join(' ')}`.toLocaleLowerCase('tr').includes(q))
    return [...rows].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [docs, tab, current, live, byId, query])

  function moveTab(event) {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]')]
    const offset = event.key === 'ArrowRight' ? 1 : -1
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (tabs.indexOf(event.target) + offset + tabs.length) % tabs.length
    tabs[next].focus()
    tabs[next].click()
  }

  const title = current ? current.name : tab === 'arsiv' ? 'Arşiv' : 'Defterim'
  const crumbs = []
  if (current) { let cur = current.parentId ? byId.get(current.parentId) : null; while (cur && crumbs.length < MAX_DEPTH) { crumbs.unshift(cur); cur = cur.parentId ? byId.get(cur.parentId) : null } }
  const children = current ? (findNode(tree, current.id)?.children ?? []) : []

  function saveFolder(values) {
    const initial = folderDialog?.initial
    if (initial?.id) onSaveFolders([{ ...initial, ...values, updatedAt: new Date().toISOString() }])
    else {
      const siblings = live.filter(f => (f.parentId ?? null) === (values.parentId ?? null))
      const folder = newFolder({ ...values, order: Math.max(0, ...siblings.map(s => s.order)) + 1 })
      onSaveFolders([folder])
      if (values.parentId) setOpenIds(prev => { const next = new Set([...prev, values.parentId]); persistOpen(next); return next })
      go({ klasor: folder.id, sekme: null })
    }
    setFolderDialog(null)
  }

  const paperMenu = PAPERS_TO_START.map(id => ({
    label: PAPERS[id], icon: () => <span className={`defter-paper-icon defter-paper-icon-${id}`} aria-hidden="true"/>,
    onSelect: () => onCreateNote(current?.id ?? null, id),
  }))
  const importMenu = [
    { label: 'PDF veya fotoğraf içe aktar', icon: FileUp, onSelect: () => fileInput.current?.click() },
    { label: 'Yedek dosyası aç', icon: Upload, onSelect: () => backupInput.current?.click() },
  ]
  const folderMenu = current && [
    { label: 'Bu klasörde yeni not', icon: Plus, onSelect: () => onCreateNote(current.id) },
    { label: 'Alt klasör ekle', icon: FolderPlus, disabled: folderDepth(live, current.id) >= MAX_DEPTH - 1, onSelect: () => setFolderDialog({ initial: { parentId: current.id, color: current.color } }) },
    { label: 'Adı ve rengi düzenle', icon: Pencil, onSelect: () => setFolderDialog({ initial: current }) },
    { divider: true },
    { label: 'Klasörü sil', icon: Trash2, danger: true, onSelect: () => setDeleteId(current.id) },
  ]
  const docMenu = doc => [
    { label: doc.favorite ? 'Favorilerden çıkar' : 'Favorilere ekle', icon: Star, onSelect: () => onSaveDoc({ ...doc, favorite: !doc.favorite }) },
    { label: 'Klasöre taşı', icon: FolderInput, onSelect: () => setMoveDoc(doc) },
    { label: 'Yeniden adlandır', icon: Pencil, onSelect: () => setRenameDoc(doc) },
    { label: 'Çoğalt', icon: Copy, onSelect: () => { const now = new Date().toISOString(); onSaveDoc({ ...clone(doc), id: uid(), title: `${doc.title.slice(0, 110)} kopyası`, favorite: false, createdAt: now, updatedAt: now }) } },
    { label: 'Yedeğini indir', icon: Download, onSelect: () => onExport(doc) },
    { divider: true },
    { label: doc.archived ? 'Arşivden çıkar' : 'Arşivle', icon: Archive, onSelect: () => onSaveDoc({ ...doc, archived: !doc.archived }) },
  ]

  const dropProps = id => ({
    onDragOver: e => { if (e.dataTransfer.types.includes(DRAG_TYPE)) { e.preventDefault(); setDropId(id) } },
    onDragLeave: () => setDropId(v => (v === id ? null : v)),
    onDrop: e => {
      e.preventDefault(); setDropId(null)
      const doc = docs.find(x => x.id === e.dataTransfer.getData(DRAG_TYPE))
      if (doc && doc.folderId !== id) onSaveDoc({ ...doc, folderId: id })
    },
  })

  function renderNode(node) {
    const f = node.folder, hasChildren = node.children.length > 0, open = openIds.has(f.id)
    return <li key={f.id} role="treeitem" aria-expanded={hasChildren ? open : undefined} aria-selected={current?.id === f.id}>
      <div className={`defter-folder-row ${dropId === f.id ? 'is-drop' : ''}`} data-active={current?.id === f.id} style={{ '--depth': node.depth }} {...dropProps(f.id)}>
        <button type="button" className="defter-folder-open" onClick={() => go({ klasor: f.id, sekme: null })}>
          <Folder className={`defter-folder-icon defter-folder-${f.color}`} size={19} aria-hidden="true"/><span className="defter-folder-name">{f.name}</span>
          {counts.get(f.id) > 0 && <small className="defter-count">{counts.get(f.id)}</small>}
        </button>
        {hasChildren && <button type="button" className="defter-folder-toggle" aria-expanded={open} aria-label={`${f.name} alt klasörlerini ${open ? 'kapat' : 'aç'}`} onClick={() => toggle(f.id)}>
          <ChevronRight size={18} aria-hidden="true"/>
        </button>}
      </div>
      {hasChildren && open && <ul role="group">{node.children.map(renderNode)}</ul>}
    </li>
  }

  function addRootFolder() {
    setDrawer(false)
    setFolderDialog({ initial: { parentId: null } })
  }

  const sidebar = <div className="defter-side-inner">
    <div className="defter-side-top">
      <Link to={homePath} aria-label={preview ? 'Ana sayfa' : 'Panelim'}><Logo/></Link>
    </div>
    <button type="button" className="defter-side-item" aria-current={!current && tab !== 'arsiv'} onClick={() => go({ klasor: null, sekme: null })}>
      <NotebookPen size={20} aria-hidden="true"/><span>Tüm notlar</span><small className="defter-count">{activeDocs.length}</small>
    </button>
    <button type="button" className="defter-side-item" aria-current={tab === 'arsiv'} onClick={() => go({ klasor: null, sekme: 'arsiv' })}>
      <Archive size={20} aria-hidden="true"/><span>Arşiv</span><small className="defter-count">{docs.length - activeDocs.length || ''}</small>
    </button>
    <div className="defter-side-heading">
      <span>Klasörler</span>
      {tree.length > 0 && <IconButton icon={FolderPlus} label="Yeni klasör" size="lg" onClick={addRootFolder}/>}
    </div>
    {tree.length
      ? <ul className="defter-tree" role="tree" aria-label="Klasörler">{tree.map(renderNode)}</ul>
      : <button type="button" className="defter-side-item defter-add-folder" onClick={addRootFolder}><FolderPlus size={20} aria-hidden="true"/>Yeni klasör</button>}
    <Link to={homePath} className="defter-home-link"><ArrowLeft size={19} aria-hidden="true"/>{preview ? 'Ana sayfaya dön' : 'Panele dön'}</Link>
  </div>

  const localOnly = [...(cloudInfo?.issues?.values() ?? [])].filter(v => v === 'too-large').length
  const fetching = firstSync && cloud && !docs.length
  const start = !fetching && tab === 'tum' && !searching && !list.length
  const [emptyTitle, emptyHint, emptyImage] = searching
    ? ['Not bulunamadı', 'Başka bir kelime dene veya aramayı temizle.', 'analysis/inspect']
    : tab === 'arsiv' ? ['Arşivin boş', 'Arşivlediğin notları burada bulabilirsin.', 'account-settings/archive']
    : tab === 'favori' ? ['Henüz favori notun yok', 'Bir notun menüsünden “Favorilere ekle”yi seç.', 'analysis/topics']
    : tab === 'dosyasiz' ? ['Klasörsüz not yok', 'Bir klasöre eklemediğin notlar burada görünür.', 'study-notebook']
    : ['Son 7 günde düzenlenen not yok', 'Diğer notlarını Tümü sekmesinde bulabilirsin.', 'study-calendar']

  return <div className={studentTheme ? 'student-theme defter-root defter-home' : 'defter-root defter-home'}>
    <aside className="defter-side" aria-label="Klasörler">{sidebar}</aside>
    <Drawer open={drawer} onClose={() => setDrawer(false)} title="Defterim" side="left" className="defter-root">{sidebar}</Drawer>

    <main className="defter-main">
      {banners}
      <input hidden ref={fileInput} type="file" accept=".pdf,application/pdf,image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) onImportFile(file, current?.id ?? null) }}/>
      <input hidden ref={backupInput} type="file" accept=".json,application/json" onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) onImportBackup(file) }}/>

      {missing && <div className="defter-message" role="status">Bu not bu cihazda ya da hesabında bulunamadı. Arşive taşınmış olabilir.</div>}

      <header className="defter-main-head">
        <div className="defter-mobile-home-actions">
          <Link to={homePath} className="defter-icon-btn" aria-label={preview ? 'Ana sayfaya dön' : 'Panele dön'}><ArrowLeft size={21} aria-hidden="true"/></Link>
          <IconButton icon={FolderOpen} label="Klasörleri aç" size="lg" onClick={() => setDrawer(true)}/>
        </div>
        {current && <nav className="defter-crumbs" aria-label="Klasör yolu">
          <button type="button" onClick={() => go({ klasor: null })}>Tüm notlar</button>
          {crumbs.map(f => <span key={f.id}><ChevronRight size={14} aria-hidden="true"/><button type="button" onClick={() => go({ klasor: f.id })}>{f.name}</button></span>)}
        </nav>}
        <div className="defter-title-line">
          {current && <Folder className={`defter-folder-icon defter-folder-${current.color}`} size={28} aria-hidden="true"/>}
          <h1 title={title}>{title}</h1>
          {folderMenu && <ActionMenu label="Klasör seçenekleri" icon={MoreHorizontal} items={folderMenu} align="start"/>}
        </div>
        {!start && !fetching && <div className="defter-note-search">
          <Search size={19} aria-hidden="true"/>
          <input ref={searchInput} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Notlarda ara" aria-label="Notlarda ara"/>
          {query && <IconButton icon={X} size="lg" label="Arama metnini sil" onClick={clearSearch}/>}
        </div>}
        <div className="defter-main-top">
          <ActionMenu label="İçe aktar" text="İçe aktar" icon={Upload} items={importMenu} buttonClassName="defter-import"/>
          {!start && <div className="defter-create">
            <Button icon={Plus} className="defter-new" onClick={() => onCreateNote(current?.id ?? null)}>Yeni not</Button>
            <ActionMenu label="Kâğıt türü seç" icon={ChevronDown} items={paperMenu} buttonClassName="defter-choose-paper"/>
          </div>}
        </div>
        {!start && !fetching && <div className="defter-organize">
          {tab !== 'arsiv'
            ? <div className="defter-tabs" role="tablist" aria-label="Not görünümü" onKeyDown={moveTab}>
              {TABS.filter(([id]) => !(current && id === 'dosyasiz')).map(([id, label]) => <button key={id} type="button" role="tab" className="defter-tab" tabIndex={tab === id ? 0 : -1} aria-selected={tab === id} onClick={() => go({ sekme: id === 'tum' ? null : id })}>{label}</button>)}
            </div>
            : <span className="defter-archive-count">{list.length} not</span>}
          <div className="defter-views" role="group" aria-label="Not düzeni">
            <IconButton label="Izgara görünümü" icon={LayoutGrid} aria-pressed={view === 'grid'} onClick={() => changeView('grid')}/>
            <IconButton label="Liste görünümü" icon={List} aria-pressed={view === 'list'} onClick={() => changeView('list')}/>
          </div>
        </div>}
      </header>

      {current && children.length > 0 && <div className="defter-subfolders" aria-label="Alt klasörler">
        {children.map(n => <button key={n.folder.id} type="button" className="defter-subfolder" onClick={() => go({ klasor: n.folder.id })} {...dropProps(n.folder.id)}>
          <FolderDot color={n.folder.color}/><span>{n.folder.name}</span><small className="defter-count">{counts.get(n.folder.id) || ''}</small>
        </button>)}
      </div>}

      {list.length ? <div className={`defter-grid ${view === 'list' ? 'is-list' : ''}`}>
        {list.map((doc, i) => {
          const folder = doc.folderId ? byId.get(doc.folderId) : null
          const name = doc.title.trim() || 'İsimsiz not'
          const deviceOnly = cloudInfo?.issues?.get(doc.id) === 'too-large'
          const date = dateText(doc.updatedAt)
          const details = [folder?.name, date, `${doc.pages.length} sayfa`, doc.favorite && 'Favori', doc.recordings?.length > 0 && 'Ses kaydı var', deviceOnly && 'Yalnız bu cihazda']
          return <article key={doc.id} className={`defter-card defter-folder-${folder?.color ?? 'gri'}`} draggable={canDrag}
            onDragEnd={() => setDropId(null)} onDragStart={e => { e.dataTransfer.setData(DRAG_TYPE, doc.id); e.dataTransfer.effectAllowed = 'move' }}>
            <Link to={`${root}/${doc.id}`} className="defter-card-link" aria-label={`${name} notunu aç`} aria-description={details.filter(Boolean).join(', ')} draggable={false}>
              <div className="defter-cover">
                <NoteThumb page={doc.pages[0]} assets={doc.assets} cacheKey={`${doc.id}:${doc.updatedAt}`} eager={i < 12}/>
                {!doc.pages[0].items.length && <span className="defter-cover-empty">Boş sayfa</span>}
              </div>
              <div className="defter-card-body">
                <div className="defter-card-name">
                  {doc.favorite && <Star className="defter-card-star" size={16} aria-label="Favori"/>}
                  <strong title={name}>{name}</strong>
                  {doc.recordings?.length > 0 && <Mic size={15} aria-label="Ses kaydı var"/>}
                </div>
                {folder && <span className="defter-card-folder"><Folder size={14} className="defter-folder-icon" aria-hidden="true"/><span>{folder.name}</span></span>}
              </div>
              <div className="defter-card-meta">
                <time dateTime={doc.updatedAt}>{date}</time>
                <span>{doc.pages.length} sayfa</span>
              </div>
              {deviceOnly && <span className="defter-card-local" title="Bu not bulut sınırını aşıyor. Yalnız bu cihazda duruyor."><Smartphone size={14} aria-hidden="true"/>Bu cihazda</span>}
            </Link>
            <ActionMenu className="defter-card-menu" label={`${name} seçenekleri`} icon={MoreHorizontal} items={docMenu(doc)}/>
          </article>
        })}
      </div> : fetching ? <div className="defter-empty" role="status"><p>Notların hesabından getiriliyor…</p></div>
        : start ? <FirstNote current={current} hasArchived={docs.length > 0} onCreate={onCreateNote}/>
        : <div className="defter-empty">
          <img className="defter-empty-art" src={`/images/interface/${emptyImage}.webp`} width="100" height="100" alt=""/>
          <h2 aria-live="polite">{emptyTitle}</h2>
          <p>{emptyHint}</p>
          {searching && <Button variant="secondary" onClick={clearSearch}>Aramayı temizle</Button>}
        </div>}

      {!preview && (!cloud || cloudInfo?.unavailable || localOnly > 0) && <footer className="defter-local-note">
        {!cloud ? 'Notların bu cihazda saklanır.'
          : cloudInfo?.unavailable ? 'Notların şimdilik bu cihazda saklanıyor. Hesap eşitlemesi açıldığında kendiliğinden hesabına gönderilecek.'
          : `${localOnly} not boyut sınırını aştığı için yalnız bu cihazda.`}
      </footer>}
    </main>

    <FolderDialog open={Boolean(folderDialog)} onClose={() => setFolderDialog(null)} folders={folders} initial={folderDialog?.initial} onSave={saveFolder}/>
    <MoveDialog open={Boolean(moveDoc)} onClose={() => setMoveDoc(null)} folders={folders} currentId={moveDoc?.folderId && byId.has(moveDoc.folderId) ? moveDoc.folderId : null}
      onMove={target => { onSaveDoc({ ...moveDoc, folderId: target }); setMoveDoc(null) }}/>
    <RenameDialog open={Boolean(renameDoc)} onClose={() => setRenameDoc(null)} value={renameDoc?.title}
      onSave={value => { onSaveDoc({ ...renameDoc, title: value, updatedAt: new Date().toISOString() }); setRenameDoc(null) }}/>
    <ConfirmDialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)} danger confirmLabel="Klasörü sil"
      title={`“${byId.get(deleteId)?.name ?? ''}” silinsin mi?`}
      description="Klasör ve alt klasörleri kaldırılır. Notların silinmez ve “Klasörsüz” sekmesine taşınır."
      onConfirm={() => { const id = deleteId; setDeleteId(null); if (current && descendantIds(live, id).has(current.id)) go({ klasor: null }); onDeleteFolder(id) }}/>
  </div>
}

function findNode(nodes, id) {
  for (const node of nodes) {
    if (node.folder.id === id) return node
    const found = findNode(node.children, id)
    if (found) return found
  }
  return null
}
