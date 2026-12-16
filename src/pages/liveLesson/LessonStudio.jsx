import { useStudentTheme } from '../../components/ui/studentTheme'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  BookOpen,
  Check,
  Clock3,
  Copy,
  Laptop,
  Maximize2,
  Minimize2,
  Radio,
  RefreshCw,
  Loader2,
  MonitorUp,
  PenLine,
  ShieldAlert,
  UsersRound,
  Video as VideoIcon,
} from 'lucide-react'
import { cn } from '../../lib/cn'
import { Alert, Badge, Button, Drawer, EmptyState, Modal, Textarea, Field, useToast } from '../../components/ui'
import CallControls from '../../components/liveLesson/CallControls'
import DeviceSetup from '../../components/liveLesson/DeviceSetup'
import DeviceRolePicker from '../../components/liveLesson/DeviceRolePicker'
import LessonBoard from '../../components/liveLesson/LessonBoard'
import LessonCameraDock from '../../components/liveLesson/LessonCameraDock'
import LessonChatPanel from '../../components/liveLesson/LessonChatPanel'
import LessonStatusBadge from '../../components/liveLesson/LessonStatusBadge'
import MaterialPanel from '../../components/liveLesson/MaterialPanel'
import MaterialViewer from '../../components/liveLesson/MaterialViewer'
import StudentContextPanel from '../../components/liveLesson/StudentContextPanel'
import VideoTile from '../../components/liveLesson/VideoTile'
import { isLessonPreview, useLessonAuth } from '../../lib/liveLesson/preview'
import {
  addMaterial,
  fetchLesson,
  fetchMaterials,
  fetchPrivateNote,
  isSchemaMissing,
  joinLesson,
  leaveLesson,
  removeMaterial,
  savePrivateNote,
  saveSummary,
  setLessonStatus,
  updateMaterial,
} from '../../lib/liveLesson/api'
import { CHANNEL_EVENTS, useLessonChannel } from '../../lib/liveLesson/channel'
import { useLessonMedia } from '../../lib/liveLesson/useLessonMedia'
import { DEVICE_ROLES, deviceRoleInfo, loadDeviceRole, saveDeviceRole } from '../../lib/liveLesson/deviceRole'
import { odakDurumu, odakTercihiOku, odakTercihiYaz, telefonDuzeni } from '../../lib/liveLesson/boardFocus'
import { CONNECTION_LABELS } from '../../lib/liveLesson/rtc/provider'
import { canJoin } from '../../lib/liveLesson/status'
import { formatClock } from '../../lib/liveLesson/time'
import { formatFileSize, MAX_UPLOAD_MB, uploadLessonFile } from '../../lib/liveLesson/materialSources'
import '../../styles/canli-ders.css'

/**
 * CANLI DERS STÜDYOSU
 *
 * ═══════════════════════════════════════════════════════════════════
 * NEDEN `AppShell` DEĞİL
 * ═══════════════════════════════════════════════════════════════════
 * AppShell sidebar, üst şerit, mobil alt çubuk ve sayfa dolgusu ekler;
 * bunların toplamı 1440 px'lik bir ekranda tahtaya kalan alanı belirgin
 * biçimde daraltıyor. Stüdyo bunun yerine kendi tam ekran kabuğunu
 * kullanır (`src/styles/canli-ders.css`). Genel gezinme kasten yok:
 * ders sırasında yanlışlıkla "Ödevler"e tıklamak dersten düşmek demek.
 * Çıkış yolu tek ve açık: "Ayrıl" düğmesi.
 *
 * ═══════════════════════════════════════════════════════════════════
 * KAHRAMAN: ÖĞRENME NESNESİ
 * ═══════════════════════════════════════════════════════════════════
 * Merkez alan her zaman tahta veya materyaldir. Hiçbir düzende video
 * tahtadan büyük olamaz.
 *
 * ═══════════════════════════════════════════════════════════════════
 * TAHTA ODAK MODU
 * ═══════════════════════════════════════════════════════════════════
 * 1024×768 gibi yaygın YATAY TABLETLERDE eski düzen tahtaya ekranın
 * yalnızca üçte birini bırakıyordu: sağda 240 px sabit katılımcı sütunu,
 * 81 px üst şerit, 78 px alt şerit ve 142 px'e varan iki satırlı araç
 * çubuğu. Öğretmen dersi bu ekrandan kalemle anlatıyor.
 *
 * Tahta odak modu bunu tersine çevirir:
 *   • sabit katılımcı sütunu tahtadan GENİŞLİK ALMAZ,
 *   • kamera, tahtanın ölçüsünü değiştirmeyen yüzen bir katmana döner,
 *   • üst ve alt şeritler tek satırlık kompakt hâle iner,
 *   • ikincil araçlar tek bir "Ders araçları" menüsünde toplanır.
 *
 * Mod, CİHAZ TAHMİN EDİLEREK değil KULLANILABİLİR ALANA bakılarak açılır
 * (`lib/liveLesson/boardFocus.js`). Masaüstünde "Tahtayı büyüt" düğmesiyle
 * elle açılır, "Normal görünüm" ile kapanır. Tercih cihazda hatırlanır;
 * dersin veri modeline yazılmaz.
 */

const DRAWERS = { NONE: null, MATERIALS: 'materials', CONTEXT: 'context', CHAT: 'chat', DEVICES: 'devices', NOTE: 'note' }

export default function LessonStudio() {
  const studentTheme = useStudentTheme()
  const { sessionId } = useParams()
  const { user, profile, role } = useLessonAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [accessError, setAccessError] = useState(null)
  const [schemaMissing, setSchemaMissing] = useState(false)
  const [materials, setMaterials] = useState([])
  const [openMaterial, setOpenMaterial] = useState(null)
  const [drawer, setDrawer] = useState(DRAWERS.NONE)
  const [mobileView, setMobileView] = useState('board')
  const [unreadChat, setUnreadChat] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [endAsk, setEndAsk] = useState(false)
  const [privateNote, setPrivateNote] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [ending, setEnding] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const boardApiRef = useRef(null)
  const joinedAtRef = useRef(Date.now())
  const myJoinedAtRef = useRef(new Date().toISOString())
  const [autoMuted, setAutoMuted] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const [deviceRole, setDeviceRole] = useState(() => loadDeviceRole())

  /* ---------------- Tahta odak modu ---------------- */
  const [odakTercihi, setOdakTercihi] = useState(() => odakTercihiOku())
  const [ekran, setEkran] = useState(() => ({
    genislik: typeof window === 'undefined' ? 1280 : window.innerWidth,
    yukseklik: typeof window === 'undefined' ? 900 : window.innerHeight,
    kokYaziBoyutu:
      typeof window === 'undefined'
        ? 16
        : Number.parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16,
  }))
  useEffect(() => {
    const olc = () =>
      setEkran({
        genislik: window.innerWidth,
        yukseklik: window.innerHeight,
        kokYaziBoyutu:
          Number.parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16,
      })
    window.addEventListener('resize', olc)
    window.addEventListener('orientationchange', olc)
    window.visualViewport?.addEventListener('resize', olc)
    return () => {
      window.removeEventListener('resize', olc)
      window.removeEventListener('orientationchange', olc)
      window.visualViewport?.removeEventListener('resize', olc)
    }
  }, [])
  const telefon = telefonDuzeni(ekran.genislik)
  const tahtaOdak = odakDurumu(
    ekran.genislik,
    odakTercihi,
    ekran.yukseklik,
    ekran.kokYaziBoyutu
  )

  /** Kamera yerleşiği: açık mı, hangi köşede? Cihazda hatırlanır. */
  const [kameraAcik, setKameraAcik] = useState(() => {
    try {
      return window.localStorage.getItem('drk-tahta-kamera') === 'acik'
    } catch {
      return false
    }
  })
  /**
   * Varsayılan köşe SAĞ ALT: sayfa yukarıdan aşağıya yazılıyor, sağ üst
   * ise yeni sayfanın başlık bölgesi. Kullanıcı dört köşeden birine
   * taşıyabilir ve tercih cihazda kalır.
   */
  const [kameraKose, setKameraKose] = useState(() => {
    try {
      return window.localStorage.getItem('drk-tahta-kamera-kose') ?? 'sag-alt'
    } catch {
      return 'sag-alt'
    }
  })
  const kamerayiDegistir = useCallback((acik) => {
    setKameraAcik(acik)
    try {
      window.localStorage.setItem('drk-tahta-kamera', acik ? 'acik' : 'kapali')
    } catch {
      /* gizli sekme */
    }
  }, [])
  const koseyiDegistir = useCallback((kose) => {
    setKameraKose(kose)
    try {
      window.localStorage.setItem('drk-tahta-kamera-kose', kose)
    } catch {
      /* gizli sekme */
    }
  }, [])
  const leftRef = useRef(false)
  const joinedRecordRef = useRef(false)
  const lobbyMediaState = useMemo(() => {
    const stored = window.sessionStorage.getItem(`drk-lesson-media-attempted-${sessionId}`)
    if (!stored) return null
    try {
      const parsed = JSON.parse(stored)
      return {
        video: Boolean(parsed?.video),
        audio: Boolean(parsed?.audio),
      }
    } catch {
      return null
    }
  }, [sessionId])
  const mediaAttemptedInLobby = lobbyMediaState !== null
  const mediaAutoStartOptions = useMemo(
    () => ({
      withVideo: Boolean(lobbyMediaState?.video),
      withAudio: Boolean(lobbyMediaState?.audio),
    }),
    [lobbyMediaState?.video, lobbyMediaState?.audio]
  )

  const isTeacher = role === 'teacher'

  /* ---------------- Ders yükleme ve yetki ---------------- */
  const load = useCallback(async () => {
    try {
      const data = await fetchLesson(sessionId)
      if (!data) {
        setAccessError('Ders bulunamadı veya bu derse erişim yetkin yok.')
        return null
      }
      setSession(data)
      return data
    } catch (err) {
      if (isSchemaMissing(err.cause ?? err)) setSchemaMissing(true)
      else setAccessError(err.message)
      return null
    }
  }, [sessionId])

  useEffect(() => {
    let cancelled = false

    async function boot() {
      // Stüdyo kamera/mikrofon iznini kendiliğinden istemez. Doğrudan
      // adresle gelindiyse kullanıcıyı açıklamalı izin ekranına al.
      if (!mediaAttemptedInLobby) {
        navigate(`/canli-ders/${sessionId}`, { replace: true })
        return
      }

      const data = await load()
      if (cancelled || !data) {
        setLoading(false)
        return
      }

      // Bekleme odasından gelinmediyse katılım kaydını burada aç.
      const flag = `drk-lesson-joined-${sessionId}`
      if (!window.sessionStorage.getItem(flag)) {
        try {
          await joinLesson(sessionId)
          window.sessionStorage.setItem(flag, '1')
          joinedRecordRef.current = true
        } catch (err) {
          if (!cancelled) {
            setAccessError(err.message)
            setLoading(false)
          }
          return
        }
        if (!cancelled) await load()
      } else {
        joinedRecordRef.current = true
      }

      if (!cancelled) {
        try {
          setMaterials(await fetchMaterials(sessionId))
        } catch {
          /* materyaller kritik değil */
        }
        if (isTeacher) {
          const note = await fetchPrivateNote(sessionId).catch(() => null)
          if (!cancelled) setPrivateNote(note?.outcome_note ?? '')
        }
        setLoading(false)
      }
    }

    boot()
    return () => {
      cancelled = true
    }
  }, [sessionId, load, isTeacher, mediaAttemptedInLobby, navigate])

  /* ---------------- Medya ve kanal ---------------- */
  const media = useLessonMedia({
    session,
    user,
    role,
    displayName: profile?.full_name,
    deviceRole,
    autoStart: Boolean(session) && mediaAttemptedInLobby,
    autoStartOptions: mediaAutoStartOptions,
  })
  const channel = useLessonChannel({
    roomId: session?.provider_room_id,
    user,
    role,
    displayName: profile?.full_name,
    enabled: Boolean(session?.provider_room_id),
  })

  /**
   * DURUM BİLDİRİMİ — SONSUZ DÖNGÜYE DİKKAT.
   *
   * Bağımlılıkta `channel` NESNESİ vardı; o nesne her karede yeniden
   * üretildiği için bu etki her karede çalışıyor, her çalışmasında
   * "buradayım" bildirimi gönderiyordu. Bildirim karşı tarafta bir
   * eşitleme olayı doğuruyor, o olay yeni bir kare çizdiriyor ve etki
   * yeniden çalışıyordu: saniyede onlarca gereksiz bildirim. Anlık
   * kanalın saniyelik mesaj hakkı bununla dolup taşıyor, sunucu kanalı
   * kapatıyor ve ekranda sürekli "Yeniden bağlanılıyor" yazıyordu.
   * Artık yalnızca GERÇEKTEN değişen bilgiler bildirimi tetikler.
   */
  const bildirDurum = channel.updateState
  const kanalDurumu = channel.status
  useEffect(() => {
    bildirDurum({
      micOn: media.micOn,
      camOn: media.camOn,
      screenOn: media.screenOn,
      connection: kanalDurumu,
    })
  }, [media.micOn, media.camOn, media.screenOn, bildirDurum, kanalDurumu])

  /**
   * GERÇEK GÖRÜŞME ODASINA KATIL.
   *
   * Bekleme odası yalnızca yerel önizleme yapar; sesin ve görüntünün
   * karşı tarafa gitmesi buradan başlar. Sağlayıcı yapılandırılmamışsa
   * bu çağrı sessizce "yerel önizleme" modunda kalır — hata gösterip
   * öğretmeni korkutmaz, arayüz zaten durumu açıkça yazar.
   */
  const joinedRoomRef = useRef(false)
  useEffect(() => {
    joinedRoomRef.current = false
  }, [deviceRole, session?.id])

  useEffect(() => {
    if (
      !session ||
      !mediaAttemptedInLobby ||
      !media.prepared ||
      !media.remoteMediaAvailable ||
      joinedRoomRef.current
    ) return
    joinedRoomRef.current = true
    media.join()
  }, [session?.id, mediaAttemptedInLobby, media.prepared, media.remoteMediaAvailable, media.join])

  /* Süre sayacı */
  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - joinedAtRef.current) / 1000))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  /* Ayrılırken katılım süresini yaz ve medyayı kapat */
  useEffect(() => {
    return () => {
      if (leftRef.current || !joinedRecordRef.current) return
      leftRef.current = true
      const seconds = Math.floor((Date.now() - joinedAtRef.current) / 1000)
      leaveLesson(sessionId, seconds)
      window.sessionStorage.removeItem(`drk-lesson-joined-${sessionId}`)
      window.sessionStorage.removeItem(`drk-lesson-media-attempted-${sessionId}`)
    }
  }, [sessionId])

  /* Ders durumu değişikliğini anlık dinle (öğretmen dersi bitirirse
     öğrenci de özet ekranına düşsün) */
  useEffect(() => {
    if (!session?.id) return undefined
    const timer = window.setInterval(async () => {
      const fresh = await load()
      if (fresh && ['completed', 'cancelled', 'no_show'].includes(fresh.status)) {
        navigate(`/canli-ders/${sessionId}/ozet`, { replace: true })
      }
    }, 15_000)
    return () => window.clearInterval(timer)
  }, [session?.id, load, navigate, sessionId])

  /* Okunmamış mesaj sayacı */
  useEffect(() => {
    if (!channel?.subscribe) return undefined
    return channel.subscribe(CHANNEL_EVENTS.CHAT, (payload) => {
      if (payload?.from === channel.deviceId) return
      setUnreadChat((n) => (drawer === DRAWERS.CHAT ? 0 : n + 1))
    })
  }, [channel, drawer])

  /* Karşı tarafın gelişi/gidişi — aşırı bildirim üretmeden tek cümle */
  // "Karşı taraf" yalnızca DİĞER kişidir. Kendi ikinci cihazın
  // (bilgisayar + tablet) katılımcı sayılmaz, yoksa öğretmen kendini
  // öğrenci sanır ve ders kendiliğinden "başladı" olurdu.
  const peerPresent = channel.remotePeers.length > 0
  const otherOwnDevices = channel.ownDevices
  const counterpart = isTeacher ? session?.student : session?.teacher
  useEffect(() => {
    if (!counterpart?.full_name) return
    setAnnouncement(
      peerPresent ? `${counterpart.full_name} derse katıldı.` : `${counterpart.full_name} odadan ayrıldı.`
    )
  }, [peerPresent, counterpart?.full_name])

  /**
   * İKİ CİHAZDAN BAĞLANMA — YANKI ÖNLEME
   *
   * Öğretmen bilgisayardan kamerayı açıp tabletten tahtaya yazabiliyor.
   * İki cihaz aynı odadaysa ve ikisinin de mikrofonu açıksa biri
   * diğerinin hoparlörünü duyar; ortaya çığlık gibi bir yankı çıkar.
   * Bu yüzden SONRA katılan cihaz mikrofonunu kendiliğinden kapatır.
   * Karar tarafsız: iki cihaz da aynı katılım zamanlarına bakıp aynı
   * sonuca varır, ikisi birden susmaz. Öğretmen isterse elle açar.
   */
  useEffect(() => {
    // Rol açıkça seçildiyse karışma: kullanıcı ne istediğini söylemiş.
    if (deviceRole !== DEVICE_ROLES.SOLO) return
    if (autoMuted || !media.micOn || otherOwnDevices.length === 0) return
    const iAmLater = otherOwnDevices.some((d) => d.joinedAt && d.joinedAt < myJoinedAtRef.current)
    if (!iAmLater) return
    setAutoMuted(true)
    media.toggleMic(false)
  }, [otherOwnDevices, media, autoMuted, deviceRole])

  /**
   * Öğrenci odaya girdiğinde ders kendiliğinden "Devam ediyor" olur.
   *
   * Bağımlılık `session` NESNESİ DEĞİL, `session.status`: ders bilgisi
   * 15 saniyede bir yeniden okunuyor ve her okumada yeni bir nesne
   * üretiyor. Nesneye bağlanınca efekt her tazelemede yeniden çalışıp
   * aynı isteği tekrar tekrar gönderiyordu.
   */
  const liveMarkedRef = useRef(false)
  useEffect(() => {
    if (!isTeacher || !session || liveMarkedRef.current) return
    if (session.status === 'lobby_open' && peerPresent) {
      liveMarkedRef.current = true
      setLessonStatus(sessionId, 'live')
        .then(load)
        .catch(() => {
          liveMarkedRef.current = false
        })
    }
  }, [isTeacher, session?.status, peerPresent, sessionId, load])

  /* ---------------- Materyal işlemleri ---------------- */
  const reloadMaterials = useCallback(async () => {
    try {
      setMaterials(await fetchMaterials(sessionId))
    } catch {
      /* yoksay */
    }
  }, [sessionId])

  /**
   * Tahtadaki "PDF aç" düğmesi için kısa yol.
   * Dosya önce ortak depoya gider; böylece öğrenci de aynı PDF sayfasını
   * kendi cihazında çizer. Yalnızca yerel bir dosya adresi kullanmak,
   * öğrenci tarafında boş sayfa gösterirdi.
   */
  const importPdfToBoard = useCallback(
    async (file) => {
      if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
        throw new Error(
          `Bu PDF ${formatFileSize(file.size)}. Üst sınır ${MAX_UPLOAD_MB} MB; dosyayı sıkıştırıp tekrar dene.`
        )
      }
      const title = file.name.replace(/\.pdf$/i, '')
      // Geliştirici önizlemesinde canlı depoya dosya yazmayız.
      if (isLessonPreview()) return { url: URL.createObjectURL(file), title }

      const url = await uploadLessonFile(sessionId, file)
      await addMaterial(sessionId, user.id, {
        kind: 'pdf',
        title,
        url,
        visible_to_student: true,
        order_index: materials.length,
      })
      await reloadMaterials()
      return { url, title }
    },
    [materials.length, reloadMaterials, sessionId, user?.id]
  )

  const handleOpenMaterial = useCallback(
    (material) => {
      setOpenMaterial(material)
      setMobileView('material')
      setDrawer(DRAWERS.NONE)
      channel.send(CHANNEL_EVENTS.FOCUS, { materialId: material.id, by: user?.id })
    },
    [channel, user?.id]
  )

  /**
   * ODAK KANALI — materyal odağı ve tahta odak modu aynı olayı paylaşır.
   *
   * Öğretmen "Tahtayı büyüt" dediğinde öğrencinin ekranı da öğrenme
   * yüzeyi öncelikli hâle gelir. Bu BİR KEZ yapılır: öğrenci sonradan
   * kendi kamerasını açıp inceleyebilir, normal görünüme dönebilir.
   * Cihaza özel kamera/mikrofon tercihleri ve kaydırma konumu asla
   * eşitlenmez.
   */
  useEffect(() => {
    if (!channel?.subscribe) return undefined
    return channel.subscribe(CHANNEL_EVENTS.FOCUS, (payload) => {
      if (!payload || payload.from === channel.deviceId) return

      if (typeof payload.boardFocus === 'boolean') {
        if (!isTeacher) {
          setOdakTercihi(payload.boardFocus)
          odakTercihiYaz(payload.boardFocus)
        }
        if (!('materialId' in payload)) return
      }

      if (payload.materialId === null) {
        setOpenMaterial(null)
        setMobileView('board')
        return
      }
      const found = materials.find((m) => m.id === payload.materialId)
      if (found && (isTeacher || found.visible_to_student)) {
        setOpenMaterial(found)
        setMobileView('material')
      }
    })
  }, [channel, materials, isTeacher])

  /**
   * TAHTA ODAK MODUNU AÇ/KAPA.
   *
   * Tercih cihazda saklanır (`localStorage`), dersin veri modeline
   * YAZILMAZ. Öğretmen açtığında öğrenciye tek bir bildirim gider.
   */
  const odakDegistir = useCallback(
    (acik) => {
      setOdakTercihi(acik)
      odakTercihiYaz(acik)
      if (isTeacher) channel?.send?.(CHANNEL_EVENTS.FOCUS, { boardFocus: acik, by: user?.id })
    },
    [channel, isTeacher, user?.id]
  )

  /**
   * BELGEYİ TAHTAYA AÇ — dersin asıl çalışma biçimi.
   *
   * PDF'in her sayfası, o sayfayı zemin alan bir tahta sayfasına dönüşür;
   * öğretmen üstüne kalemle yazar. Görselde ise tek sayfa açılır.
   * Materyal aynı zamanda derse eklenir ve öğrenciyle paylaşılır — yoksa
   * öğrenci belgeyi kendi tarafında çizemez.
   */
  const openOnBoard = useCallback(
    async (item) => {
      const url = item.meta?.imageUrl ?? item.url
      if (!url) return { ok: false }

      /**
       * ÖNCE TAHTAYA DÖN.
       *
       * Merkez alanda bir materyal açıkken tahta bileşeni SÖKÜLÜ olur ve
       * `boardApiRef.current` boştur. Sıra ters olsaydı "Tahtada aç"
       * materyal görüntüleyicisi açıkken hiçbir şey yapmazdı.
       */
      setOpenMaterial(null)
      setMobileView('board')
      setDrawer(DRAWERS.NONE)
      channel.send(CHANNEL_EVENTS.FOCUS, { materialId: null, by: user?.id })
      // Tahtanın monte olup kendini ölçmesi için bir kare bekle.
      await new Promise((resolve) => window.setTimeout(resolve, 80))
      if (!boardApiRef.current) return { ok: false }

      const isPdf = item.kind === 'pdf' || /\.pdf($|\?)/i.test(url)
      let result
      if (isPdf) {
        result = await boardApiRef.current.openPdf(url, { title: item.title })
      } else {
        boardApiRef.current.placeImage(url, item.title)
        result = { ok: true }
      }

      if (result?.ok) {

        // Öğrencinin de belgeyi görebilmesi için derse ekli ve paylaşılmış olmalı.
        const existing = materials.find((m) => m.url === url)
        try {
          if (!existing) {
            await addMaterial(sessionId, user.id, {
              kind: isPdf ? 'pdf' : 'image',
              title: item.title,
              url,
              visible_to_student: true,
              order_index: materials.length,
            })
            await reloadMaterials()
          } else if (!existing.visible_to_student) {
            await updateMaterial(existing.id, { visible_to_student: true })
            await reloadMaterials()
          }
        } catch {
          // Paylaşım yazılamadıysa ders durmaz; öğretmen çekmeceden elle paylaşabilir.
        }
        toast.success(
          isPdf && result.count > 1 ? `${result.count} sayfa tahtaya açıldı` : 'Tahtaya açıldı'
        )
      }
      return result ?? { ok: false }
    },
    [channel, materials, reloadMaterials, sessionId, toast, user?.id]
  )

  const sendToBoard = useCallback(
    async (material) => {
      const url = material.meta?.imageUrl ?? material.url
      if (!url) {
        toast.error('Bu materyalin tahtaya aktarılabilir bir görseli yok.')
        return
      }
      // Tahta sökülüyse önce geri getir (bkz. openOnBoard'daki aynı not).
      setOpenMaterial(null)
      setMobileView('board')
      channel.send(CHANNEL_EVENTS.FOCUS, { materialId: null, by: user?.id })
      await new Promise((resolve) => window.setTimeout(resolve, 80))
      boardApiRef.current?.placeImage(url, material.title)
      toast.success('Görsel tahtaya eklendi')
    },
    [channel, toast, user?.id]
  )

  /** Öğrenciye gönderilecek ders bağlantısı. */
  async function copyLessonLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/canli-ders/${sessionId}`)
      setLinkCopied(true)
      toast.success('Ders bağlantısı kopyalandı')
      window.setTimeout(() => setLinkCopied(false), 2500)
    } catch {
      toast.error('Bağlantı kopyalanamadı', {
        description: 'Adres çubuğundaki bağlantıyı elle kopyalayabilirsin.',
      })
    }
  }

  /* ---------------- Ayrılma ve bitirme ---------------- */
  async function handleLeave() {
    leftRef.current = true
    const seconds = Math.floor((Date.now() - joinedAtRef.current) / 1000)
    await boardApiRef.current?.flush()
    await leaveLesson(sessionId, seconds)
    await media.leave()
    window.sessionStorage.removeItem(`drk-lesson-joined-${sessionId}`)
    navigate(isTeacher ? '/ogretmen/canli-dersler' : '/canli-dersler')
  }

  async function handleEndForEveryone() {
    setEnding(true)
    try {
      await boardApiRef.current?.flush()

      // Tahta çıktısını özete iliştir — ders bitince kaybolmasın.
      let boardImage = null
      try {
        if (boardApiRef.current?.hasContent()) {
          const canvas = boardApiRef.current.exportCurrentPage(0.9)
          boardImage = canvas.toDataURL('image/webp', 0.72)
          // Veri URL'i çok büyükse özete koymuyoruz: satır şişer ve
          // öğrencinin özet sayfası ağırlaşır.
          if (boardImage.length > 900_000) boardImage = null
        }
      } catch {
        boardImage = null
      }

      await saveSummary(sessionId, {
        teacherId: session.teacher_id,
        studentId: session.student_id,
        completed_at: new Date().toISOString(),
        board_image_url: boardImage,
      })
      await setLessonStatus(sessionId, 'completed')
      leftRef.current = true
      await leaveLesson(sessionId, Math.floor((Date.now() - joinedAtRef.current) / 1000))
      await media.leave()
      window.sessionStorage.removeItem(`drk-lesson-joined-${sessionId}`)
      navigate(`/canli-ders/${sessionId}/ozet`, { replace: true })
    } catch (err) {
      toast.error('Ders bitirilemedi', { description: err.message })
      setEnding(false)
      setEndAsk(false)
    }
  }

  /* ---------------- Erken çıkışlar ---------------- */
  if (schemaMissing || accessError) {
    return (
      <div className={cn("grid min-h-screen place-items-center bg-paper p-6", studentTheme && "student-theme")}>
        <EmptyState
          icon={ShieldAlert}
          title={schemaMissing ? 'Canlı ders altyapısı kurulmadı' : 'Bu derse erişemiyorsun'}
          description={
            schemaMissing
              ? 'Veritabanı kurulumu (supabase/migration_live_lessons.sql) henüz uygulanmadı.'
              : accessError
          }
          action={
            <Button onClick={() => navigate(isTeacher ? '/ogretmen/canli-dersler' : '/canli-dersler')}>
              Derslerime dön
            </Button>
          }
        />
      </div>
    )
  }

  if (loading || !session) {
    return (
      <div className={cn("grid min-h-screen place-items-center bg-ink text-white", studentTheme && "student-theme")}>
        <p className="flex items-center gap-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Ders stüdyosu hazırlanıyor…
        </p>
      </div>
    )
  }

  if (!canJoin(session, role)) {
    return (
      <div className={cn("grid min-h-screen place-items-center bg-paper p-6", studentTheme && "student-theme")}>
        <EmptyState
          icon={ShieldAlert}
          title="Ders sona erdi"
          description="Bu ders artık açık değil. Ders özetine bakabilirsin."
          action={
            <Button onClick={() => navigate(`/canli-ders/${sessionId}/ozet`)}>Ders özetini gör</Button>
          }
        />
      </div>
    )
  }

  const peerState = channel.remotePeers[0] ?? null
  // Karşı tarafın GERÇEK görüntüsü: LiveKit katılımcıları kimlik olarak
  // Supabase kullanıcı numarasını taşır, bu yüzden eşleştirme kesindir.
  const counterpartId = isTeacher ? session?.student_id : session?.teacher_id
  /**
   * Karşı taraf iki cihazdan bağlanmış olabilir (öğretmenin bilgisayarı +
   * tableti). Kamerası açık olanı tercih ediyoruz; hiçbiri açık değilse
   * ilkini alıyoruz. Aksi hâlde öğrenci, öğretmenin kamerasız tabletine
   * bakıp "hocam görünmüyor" derdi.
   */
  const counterpartDevices = media.remoteParticipants.filter((p) => p.userId === counterpartId)
  const remote = counterpartDevices.find((p) => p.camOn || p.screenOn) ?? counterpartDevices[0] ?? null
  const showMaterial = Boolean(openMaterial) && (mobileView === 'material' || window.innerWidth >= 768)

  /**
   * Video kutuları üç yerde görünür: masaüstü şeridi, telefonun tahta
   * altındaki şeridi ve telefonun "Görüntü" sekmesi. Üçünde de yükseklik
   * kuralı farklı olduğu için kutu sınıfı dışarıdan verilir.
   */
  const renderTiles = (tileClass) => (
    <>
      <VideoTile
        stream={media.stream}
        name={profile?.full_name ?? 'Sen'}
        label="Sen"
        muted
        mirrored
        cameraOn={media.camOn}
        micOn={media.micOn}
        connection="connected"
        placeholder={media.camOn ? 'Kamera açılıyor…' : 'Kameran kapalı'}
        className={tileClass}
      />
      <VideoTile
        stream={remote?.stream ?? null}
        /* Kamera cihazında uzak ses ÇALINMAZ: tabletin sesi buradan
           çıkıp tabletin mikrofonuna geri girer ve yankı olurdu. */
        muted={!media.audioOutputEnabled}
        name={counterpart?.full_name ?? (isTeacher ? 'Öğrenci' : 'Öğretmen')}
        cameraOn={remote?.camOn ?? false}
        micOn={remote?.micOn ?? peerState?.micOn ?? false}
        speaking={remote?.speaking ?? false}
        connection={remote || peerPresent ? 'connected' : 'closed'}
        placeholder={
          remote
            ? 'Kamerası kapalı'
            : peerPresent
              ? media.remoteMediaAvailable
                ? 'Görüntü bekleniyor…'
                : 'Odada — görüntü bu sürümde aktarılmıyor'
              : 'Henüz katılmadı'
        }
        className={tileClass}
      />
    </>
  )

  /**
   * KAMERA YERLEŞİĞİ — öğrenme yüzeyinin ÜSTÜNDE, ölçüsünü değiştirmeden.
   *
   * Yalnız tahta odak modunda kurulur. Normal masaüstü görünümünde
   * katılımcı sütunu zaten var; ikisini birden göstermek aynı görüntüyü
   * iki kez basardı. Telefonda mevcut Tahta / Materyal / Görüntü yapısı
   * korunur.
   *
   * "Tablet — anlatım ve tahta" rolünde kendi kamera önizlemesi hiç
   * kurulmaz: o cihazda kamera zaten kapalıdır ve boş bir kutu tahtanın
   * üstünde yer kaplamamalıdır.
   */
  const kameraYerlesigi =
    tahtaOdak && !telefon ? (
      <LessonCameraDock
        open={kameraAcik}
        onToggle={() => kamerayiDegistir(!kameraAcik)}
        corner={kameraKose}
        onCornerChange={koseyiDegistir}
        remoteStream={remote?.stream ?? null}
        remoteName={counterpart?.full_name ?? (isTeacher ? 'Öğrenci' : 'Öğretmen')}
        remoteCamOn={remote?.camOn ?? false}
        remoteMicOn={remote?.micOn ?? peerState?.micOn ?? false}
        remoteSpeaking={remote?.speaking ?? false}
        remotePresent={Boolean(remote) || peerPresent}
        remoteMediaAvailable={media.remoteMediaAvailable}
        audioOutputEnabled={media.audioOutputEnabled}
        selfStream={media.stream}
        selfName={profile?.full_name ?? 'Sen'}
        selfCamOn={media.camOn}
        showSelf={deviceRole !== DEVICE_ROLES.BOARD}
      />
    ) : null

  return (
    <div className={cn('ders-studyo', studentTheme && 'student-theme', tahtaOdak && 'is-odak')}>
      {/* Üst şerit — ders kimliği solda, teknik durumlar sağda.
          Tahta odak modunda tek satırlık kompakt ders durum şeridine iner;
          süre, bağlantı ve çıkış yolu KAYBOLMAZ. */}
      <header className="ders-studyo__ust text-white">
        <div className="ders-studyo__kimlik min-w-0 flex-1">
          <div className="ders-studyo__rozetler mb-0.5 flex items-center gap-2">
            <span className="ders-studyo__canli-etiket">
              <Radio className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
              Ders stüdyosu
            </span>
            <span className="hidden text-2xs font-medium text-white/35 sm:inline">DRKOÇ</span>
          </div>
          <p className="ders-studyo__baslik font-display text-sm font-bold sm:text-base">{session.title}</p>
          <p className="ders-studyo__baslik ders-studyo__altbaslik text-2xs text-white/55">
            {counterpart?.full_name}
            {session.subject ? ` · ${session.subject}` : ''}
            {session.topic ? ` · ${session.topic}` : ''}
          </p>
        </div>

        <div className="ders-studyo__durumlar">
          {isTeacher && (
            <button
              type="button"
              onClick={copyLessonLink}
              aria-label="Ders bağlantısını kopyala"
              title="Ders bağlantısını kopyala — öğrenciye gönder"
              className="ders-studyo__ust-dugme focus-ring"
            >
              {linkCopied ? (
                <Check className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              )}
              <span className="hidden lg:inline">{linkCopied ? 'Kopyalandı' : 'Davet bağlantısı'}</span>
            </button>
          )}

          {/* Bu cihazın rolü — yanlış cihazdan girildiyse hemen görülsün */}
          {deviceRole !== DEVICE_ROLES.SOLO && (
            <button
              type="button"
              onClick={() => setDrawer(DRAWERS.DEVICES)}
              title="Cihaz rolünü değiştir"
              className="ders-studyo__ust-dugme focus-ring hidden sm:inline-flex"
            >
              {deviceRoleInfo(deviceRole).short}
            </button>
          )}

          <span className="hidden sm:block">
            <LessonStatusBadge status={session.status} size="sm" />
          </span>

          <span className="ders-studyo__sure" aria-label={`Ders süresi ${formatClock(elapsed)}`}>
            <Clock3 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            {formatClock(elapsed)}
          </span>

          <span
            className={cn(
              'ders-studyo__baglanti hidden sm:inline-flex',
              channel.status === 'connected' ? 'is-connected' : 'is-warning'
            )}
          >
            <span className="ders-studyo__baglanti-nokta" aria-hidden="true" />
            {CONNECTION_LABELS[channel.status] ?? 'Bağlantı'}
          </span>

          {/* Tahta odak modu — telefonda zaten tek odak var, orada gizli. */}
          {!telefon && (
            <button
              type="button"
              onClick={() => odakDegistir(!tahtaOdak)}
              aria-pressed={tahtaOdak}
              aria-label={tahtaOdak ? 'Normal görünüme dön' : 'Tahtayı büyüt'}
              title={
                tahtaOdak
                  ? 'Normal görünüme dön — katılımcı sütunu geri gelir'
                  : 'Tahtayı büyüt — yardımcı paneller küçülür'
              }
              className="ders-studyo__ust-dugme focus-ring"
            >
              {tahtaOdak ? (
                <Minimize2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Maximize2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              )}
              <span className="ders-studyo__ust-dugme-metin">
                {tahtaOdak ? 'Normal görünüm' : 'Tahtayı büyüt'}
              </span>
            </button>
          )}

          {/* Bağlantı toparlanmadıysa elle deneme yolu AÇIK olmalı —
              "sayfayı yenile" ders ortasında kabul edilebilir bir çözüm değil. */}
          {(channel.status === 'failed' || channel.status === 'reconnecting') && (
            <button
              type="button"
              onClick={() => channel.reconnect()}
              className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-btn bg-warning-500/20 px-2.5 text-2xs font-semibold text-warning-500 transition-colors hover:bg-warning-500/30"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              Yeniden bağlan
            </button>
          )}
        </div>
      </header>

      {/* Ekran okuyucu duyuruları — tek, sakin bölge */}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {/* Mobil odak seçici */}
      <div className="ders-studyo__odak md:hidden">
        {[
          { key: 'board', label: 'Tahta', Icon: PenLine },
          { key: 'material', label: 'Materyal', Icon: BookOpen, disabled: !openMaterial },
          { key: 'video', label: 'Görüntü', Icon: VideoIcon },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            disabled={item.disabled}
            onClick={() => setMobileView(item.key)}
            aria-pressed={mobileView === item.key}
            className={cn(
              'focus-ring flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-btn px-2 text-xs font-semibold transition-[background-color,color,box-shadow] duration-150',
              'disabled:opacity-35',
              mobileView === item.key ? 'bg-white/[0.14] text-white shadow-xs' : 'text-white/55 hover:bg-white/[0.07] hover:text-white/80'
            )}
          >
            <item.Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>

      {/* Ana alan */}
      <main className="ders-studyo__ana">
        <section className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <div
            className={cn(
              'ders-studyo__sahne relative',
              mobileView === 'video' && 'hidden md:flex'
            )}
          >
            {media.screenOn ? (
              <div className="flex min-h-0 flex-1 flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Badge tone="info" icon={MonitorUp} size="sm">
                    Ekranını paylaşıyorsun
                  </Badge>
                  <Button size="xs" variant="ghost" onClick={media.stopScreen}>
                    Paylaşımı durdur
                  </Button>
                  <Button size="xs" variant="secondary" icon={PenLine} onClick={media.stopScreen} className="ml-auto">
                    Tahtaya dön
                  </Button>
                </div>
                {/* Ekran paylaşımında da aynı kural: öğrenme yüzeyi önce,
                    kamera onun üstünde küçük bir katman. */}
                <div className="relative min-h-0 flex-1">
                  <VideoTile
                    stream={media.screenStream}
                    name="Paylaşılan ekran"
                    muted
                    cameraOn
                    micOn
                    connection="connected"
                    className="h-full w-full"
                  />
                  {kameraYerlesigi}
                </div>
              </div>
            ) : showMaterial ? (
              <div className="relative flex min-h-0 flex-1 flex-col">
                <MaterialViewer
                  material={openMaterial}
                  onSendToBoard={isTeacher ? sendToBoard : undefined}
                  onClose={() => {
                    setOpenMaterial(null)
                    setMobileView('board')
                    channel.send(CHANNEL_EVENTS.FOCUS, { materialId: null, by: user?.id })
                  }}
                />
                {kameraYerlesigi}
              </div>
            ) : (
              <LessonBoard
                sessionId={sessionId}
                userId={user?.id}
                deviceId={channel.deviceId}
                canEdit
                isTeacher={isTeacher}
                channel={channel}
                boardApiRef={boardApiRef}
                onImportPdf={isTeacher ? importPdfToBoard : undefined}
                /* TELEFONDA TAHTA EN-BOY ORANINA SABİTLENİR.
                   Sayfa 16:10 yatay, telefon ekranı ise dikey. Tahtayı
                   kalan bütün yüksekliğe yaymak, sayfayı ortada küçük
                   bırakıp altında ve üstünde bomboş bir alan üretiyordu.
                   Kabı sayfanın oranına sabitleyince boşluk kalmıyor ve
                   kazanılan alan katılımcı şeridine gidiyor. */
                wrapperClassName="max-md:flex-none max-md:aspect-[16/10]"
                /* Kamera, tuval kabının İÇİNE mutlak konumda basılır:
                   açılıp kapanması tahtanın ölçüsünü değiştirmez. */
                overlay={kameraYerlesigi}
              />
            )}
          </div>

          {/* Telefonda tahta altındaki katılımcı şeridi — tahtanın en-boy
              kısıtından kazanılan alan burada değerlendirilir. */}
          {mobileView === 'board' && !media.screenOn && !showMaterial && (
            /* Şerit kalan yüksekliği ALIR: tahta oranına sabitlendiği için
               artan alan boş koyu bir bant olarak kalmasın, karşı tarafın
               kutusu büyüsün. */
            <div className="mt-2.5 grid min-h-[6rem] flex-1 grid-cols-2 gap-2.5 md:hidden">
              {renderTiles('h-full w-full')}
            </div>
          )}

          {/* Telefonda "Görüntü" sekmesi */}
          {mobileView === 'video' && (
            <div className="flex min-h-0 flex-1 flex-col gap-2.5 md:hidden">
              {renderTiles('aspect-video w-full')}
              {!media.remoteMediaAvailable && (
                <Alert tone="info" title="Yerel önizleme">
                  Karşı tarafın görüntüsü bu sürümde aktarılmıyor. Sesli anlatım için telefonla
                  arama, tahta ve mesajlar için bu ekran kullanılabilir.
                </Alert>
              )}
            </div>
          )}
        </section>

        {/* Masaüstü video şeridi — tahta odak modunda hiç oluşturulmaz:
            gizlemek yetmez, DOM'da kalırsa da ölçülür ve genişlik ayırırdı. */}
        {!tahtaOdak && (
        <aside className="ders-studyo__seritler" aria-label="Katılımcılar">
          <div className="ders-studyo__serit-baslik">
            <span className="inline-flex items-center gap-1.5">
              <UsersRound className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              Katılımcılar
            </span>
            <span className="tabular-nums">2</span>
          </div>
          {renderTiles('aspect-video w-full')}
          {!media.remoteMediaAvailable && (
            <p className="rounded-card bg-white/[0.06] px-3 py-2 text-2xs leading-relaxed text-white/60">
              Görüntülü görüşme sağlayıcısı bağlanmadı. Tahta, materyaller ve mesajlar canlı
              çalışıyor; karşı tarafın görüntüsü ve sesi aktarılmıyor.
            </p>
          )}
        </aside>
        )}
      </main>

      {/* Kontrol şeridi */}
      {/* İkinci cihaz bilgisi — öğretmen bilgisayar + tablet kullanırken */}
      {otherOwnDevices.length > 0 && (
        <div className="shrink-0 px-2.5 pb-1.5 sm:px-3">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-btn bg-white/[0.07] px-3 py-2 text-2xs text-white/70">
            <Laptop className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span className="font-semibold text-white/85">
              Bu derse {otherOwnDevices.length + 1} cihazından bağlısın.
            </span>
            <span>
              {autoMuted
                ? 'Yankı olmasın diye bu cihazın mikrofonu kapatıldı — anlatımı diğer cihazdan yap.'
                : 'İki cihazın mikrofonu birden açıksa yankı olur; birini kapalı tut.'}
            </span>
          </p>
        </div>
      )}

      <footer className="ders-studyo__alt">
        <CallControls
          className="ders-studyo__kontroller"
          compact={tahtaOdak}
          role={role}
          micOn={media.micOn}
          camOn={media.camOn}
          screenOn={media.screenOn}
          allowMic={media.wantsMicrophone}
          allowCamera={media.wantsCamera}
          onToggleMic={() => media.toggleMic()}
          onToggleCam={() => media.toggleCam()}
          onToggleScreen={() => (media.screenOn ? media.stopScreen() : media.startScreen())}
          onOpenDevices={() => setDrawer(DRAWERS.DEVICES)}
          onOpenMaterials={() => setDrawer(DRAWERS.MATERIALS)}
          onOpenContext={() => setDrawer(DRAWERS.CONTEXT)}
          onOpenChat={() => {
            setDrawer(DRAWERS.CHAT)
            setUnreadChat(0)
          }}
          onOpenNote={() => setDrawer(DRAWERS.NOTE)}
          onBackToBoard={() => {
            setOpenMaterial(null)
            setMobileView('board')
            channel.send(CHANNEL_EVENTS.FOCUS, { materialId: null, by: user?.id })
          }}
          showBackToBoard={Boolean(openMaterial)}
          unreadChat={unreadChat}
          onLeave={handleLeave}
          onEnd={() => setEndAsk(true)}
        />
      </footer>

      {/* ---------------- Çekmeceler ---------------- */}
      <Drawer
        open={drawer === DRAWERS.MATERIALS}
        onClose={() => setDrawer(DRAWERS.NONE)}
        title="Materyaller"
        description="Derste açılacak soru, not ve kaynaklar"
        width="lg"
      >
        <MaterialPanel
          sessionId={sessionId}
          teacherId={isTeacher ? user?.id : null}
          studentId={session.student_id}
          materials={isTeacher ? materials : materials.filter((m) => m.visible_to_student)}
          onAdd={async (material) => {
            await addMaterial(sessionId, user.id, { ...material, order_index: materials.length })
            await reloadMaterials()
          }}
          onRemove={async (m) => {
            await removeMaterial(m.id)
            await reloadMaterials()
          }}
          onToggleVisible={async (m) => {
            await updateMaterial(m.id, { visible_to_student: !m.visible_to_student })
            await reloadMaterials()
          }}
          onOpen={handleOpenMaterial}
          onSendToBoard={sendToBoard}
          onOpenOnBoard={openOnBoard}
        />
      </Drawer>

      {isTeacher && (
        <Drawer
          open={drawer === DRAWERS.CONTEXT}
          onClose={() => setDrawer(DRAWERS.NONE)}
          title={counterpart?.full_name ?? 'Öğrenci'}
          description="Ders bağlamı"
          width="md"
        >
          <StudentContextPanel
            sessionId={sessionId}
            teacherId={session.teacher_id}
            studentId={session.student_id}
            studentName={counterpart?.full_name}
          />
        </Drawer>
      )}

      <Drawer
        open={drawer === DRAWERS.CHAT}
        onClose={() => setDrawer(DRAWERS.NONE)}
        title="Ders mesajları"
        description={`${counterpart?.full_name ?? ''} ile yazışma`}
        width="md"
        className="sm:max-w-md"
      >
        <div className="h-[60vh] sm:h-[calc(100vh-11rem)]">
          <LessonChatPanel
            userId={user?.id}
            deviceId={channel.deviceId}
            peerId={isTeacher ? session.student_id : session.teacher_id}
            peerName={counterpart?.full_name ?? ''}
            channel={channel}
            onRead={() => setUnreadChat(0)}
          />
        </div>
      </Drawer>

      <Drawer
        open={drawer === DRAWERS.DEVICES}
        onClose={() => setDrawer(DRAWERS.NONE)}
        title="Kamera ve mikrofon"
        description="Cihaz rolü, seçim ve test"
        width="md"
      >
        <div className="flex flex-col gap-5">
          <div>
            <p className="label-base">Bu cihazın rolü</p>
            <DeviceRolePicker
              value={deviceRole}
              onChange={(next) => {
                setDeviceRole(next)
                saveDeviceRole(next)
              }}
            />
            {deviceRole === DEVICE_ROLES.CAMERA && (
              <p className="mt-2 rounded-input bg-surface-muted px-3.5 py-2.5 text-sm leading-relaxed text-ink/70">
                Bu cihaz sessiz: mikrofonu ve hoparlörü kapalı. Anlatımı ve sesi diğer cihazdan
                yapıyorsun.
              </p>
            )}
          </div>
          <DeviceSetup media={media} name={profile?.full_name} />
        </div>
      </Drawer>

      {isTeacher && (
        <Drawer
          open={drawer === DRAWERS.NOTE}
          onClose={() => setDrawer(DRAWERS.NONE)}
          title="Ders özeti notun"
          description="Yalnızca sen görürsün"
          width="md"
        >
          <div className="flex flex-col gap-3">
            <Field
              label="Ders sırasında aklına geleni buraya yaz"
              hint="Ders sonu ekranında karşına gelir. Öğrenciye hiçbir zaman gösterilmez."
            >
              {({ id, describedBy }) => (
                <Textarea
                  id={id}
                  aria-describedby={describedBy}
                  value={privateNote}
                  onChange={(e) => setPrivateNote(e.target.value)}
                  rows={8}
                  placeholder="Örn. Limit tanımını hâlâ ezberden söylüyor, kavramsal anlatım gerekiyor."
                />
              )}
            </Field>
            <Button
              loading={savingNote}
              onClick={async () => {
                setSavingNote(true)
                try {
                  await savePrivateNote(sessionId, session.teacher_id, {
                    outcome_note: privateNote.trim() || null,
                  })
                  toast.success('Not kaydedildi')
                } catch (err) {
                  toast.error('Not kaydedilemedi', { description: err.message })
                } finally {
                  setSavingNote(false)
                }
              }}
            >
              Notu Kaydet
            </Button>
          </div>
        </Drawer>
      )}

      {/* Dersi herkes için bitir — yanlış dokunuşa karşı onay */}
      <Modal
        open={endAsk}
        onClose={() => setEndAsk(false)}
        title="Dersi herkes için bitir"
        description="Öğrencinin de ders odası kapanır."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEndAsk(false)}>
              Vazgeç
            </Button>
            <Button variant="danger" loading={ending} onClick={handleEndForEveryone}>
              Dersi Bitir
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink/70">
          Ders tamamlandı olarak işaretlenir, tahtanın son hâli kaydedilir ve ders sonu özeti
          ekranı açılır. Yalnızca sen çıkmak istiyorsan bunun yerine <strong>Ayrıl</strong>{' '}
          düğmesini kullan — ders devam eder.
        </p>
      </Modal>
    </div>
  )
}
