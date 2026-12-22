import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { hasPrivateLessonAccess, lessonArchiveRedirect, moduleAccess, moduleForPath } from '../lib/productScope'
import { homePathForRole } from '../lib/navigation'
import { PageLoader } from './ui'
import { isLessonPreview } from '../lib/liveLesson/preview'

function PrivateLessonBoundary({ children }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [result, setResult] = useState(null)
  // Yalnız özel ders yoluna gidildiğinde ve her oturum/rota geçişinde
  // doğrula. Kullanıcıdan gelen paket adı veya localStorage yetki değildir.
  useEffect(() => {
    if (!user?.id) return
    let current = true
    const key = user.id + ':' + pathname
    supabase.rpc('student_teacher_list').then(({ data, error }) => {
      if (current) setResult({ key, allowed: !error && hasPrivateLessonAccess(data) })
    }).catch(() => {
      if (current) setResult({ key, allowed: false })
    })
    return () => { current = false }
  }, [user?.id, pathname])

  if (!user?.id) return <Navigate to="/login" replace />
  if (result?.key !== user.id + ':' + pathname) return <PageLoader label="Özel ders bağlantısı doğrulanıyor…" />
  if (!result.allowed) return <Navigate to={lessonArchiveRedirect(pathname) ?? '/anasayfa'} replace />
  return children
}

export default function ModuleBoundary({ children }) {
  const { role, loading, session } = useAuth()
  const { pathname } = useLocation()
  const id = moduleForPath(pathname)
  if (!id) return children
  // Sentetik topluluk tasarımı sadece yerel geliştirme sunucusunda erişilebilir.
  if (import.meta.env.DEV && id === 'communityPreview' && pathname === '/topluluk-onizleme') return children
  // Eski sentetik canlı ders önizlemesi yalnız geliştirme ortamında.
  if (isLessonPreview() && ['liveLessons', 'privateLessons'].includes(id)) return children
  if (loading) return <PageLoader />
  // Çıkış veya profil alınamadığında yetki varsayılmaz.
  const decision = moduleAccess(id, role)
  if (decision === 'private' && session) return <PrivateLessonBoundary>{children}</PrivateLessonBoundary>
  if (decision !== 'normal') return <Navigate to={session && role ? homePathForRole(role) : '/login'} replace />
  return children
}
