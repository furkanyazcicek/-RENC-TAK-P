import { lazy, Suspense } from 'react'
import { Button, Drawer } from '../ui'
import { normalizeLessonDocument } from '../../lib/lesson/schema'

// Önceden kaydedilmiş kaynak kopyaları, kütüphaneyi açmadan okunabilir.
const LessonDocument=lazy(()=>import('../lessons/reader/LessonDocument'))

export function NotebookSource({source,onClose}) {
  return <Drawer open={!!source} onClose={onClose} title={source?.title||'Kütüphane notu'} width="xl" description="Defterine alınan kaynak kopyası. Kişisel notlarını kaynakla aynı bölümde tutabilirsin."><Button variant="ghost" onClick={onClose}>Kaynağı kapat ve not al</Button><Suspense fallback={<p>Kaynak açılıyor…</p>}>{source&&<LessonDocument document={normalizeLessonDocument(source.document)}/>}</Suspense></Drawer>
}
