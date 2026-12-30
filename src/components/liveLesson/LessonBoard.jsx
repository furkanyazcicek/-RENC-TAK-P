import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { Loader2 } from '../ui/ArtIcon.js'
import { cn } from '../../lib/cn'
import { Button, Modal } from '../ui'
import BoardToolbar from './BoardToolbar'
import { CHANNEL_EVENTS } from '../../lib/liveLesson/channel'
import { fetchBoardPages } from '../../lib/liveLesson/api'
import { createBoardSync, LIVE_POINT_INTERVAL_MS } from '../../lib/liveLesson/board/sync'
import {
  BOARD_COLORS,
  BOARD_TOOLS,
  HIGHLIGHT_COLORS,
  appendStrokePoint,
  beginStrokeItem,
  createPage,
  deserializePage,
  drawBoardBackground,
  drawItem,
  drawPageItems,
  duplicateItems,
  eraseStrokeParts,
  finishStrokeItem,
  itemBounds,
  itemsInsideLasso,
  isShapeTool,
  itemHitsEraser,
  makeShapeItem,
  makeTextItem,
  makeImageItem,
  PAGE_WIDTH,
  pageSize,
  renderPageToCanvas,
  translateItem,
  widthSpec,
} from '../../lib/liveLesson/board/model'
import { readPdfPages } from '../../lib/liveLesson/board/pdfBackground'
import {
  EDGE_PAD,
  boxForIndex,
  buildPageLayout,
  canPanHorizontally,
  clampView,
  createVelocityTracker,
  decayVelocity,
  dominantPage,
  easeOutCubic,
  glideDuration,
  glideFinished,
  pageAtDocY,
  scrollOffsetForPage,
  shouldGlide,
  visiblePages,
} from '../../lib/liveLesson/board/pageFlow'
import {
  DEFAULT_PRESSURE,
  applyRemotePoints,
  boostFaintStroke,
  isStaleRemoteStroke,
  normalizePressure,
  shouldAcceptSample,
  shouldAppendLiftPoint,
  smoothPressure,
} from '../../lib/liveLesson/board/inkStroke'
import {
  findIosStylusTouch,
  findTouchById,
  iosTouchKind,
  rawIosTouchPressure,
  shouldUseIosTouchInput,
} from '../../lib/liveLesson/board/iosTouchInput'
import { MAX_SCALE, MIN_SCALE } from '../../lib/solutionCanvas'
import { resolveProtectedQuestionMedia } from '../../lib/protectedQuestionMedia'

/**
 * Ortak dijital ders tahtası — canlı dersin KAHRAMANI.
 *
 * ═══════════════════════════════════════════════════════════════════
 * PERFORMANS — NEDEN REACT STATE'İ ÇİZİM İÇİN KULLANILMIYOR
 * ═══════════════════════════════════════════════════════════════════
 * Kalem saniyede 100+ nokta üretir. Her noktayı state'e yazmak bütün
 * stüdyoyu (video kutuları, kontroller, paneller dahil) o kadar kez
 * yeniden render ederdi. Bunun yerine:
 *   • sayfa verisi `pagesRef` içinde yaşar,
 *   • çizim doğrudan canvas'a yapılır,
 *   • React state'i yalnız ARAYÜZÜN bilmesi gerekenleri taşır
 *     (seçili araç, sayfa numarası, geri al durumu, kayıt durumu).
 *
 * İKİ KATMAN
 * ----------
 *   base → sayfa zemini + bitmiş nesneler
 *   live → o an çizilen çizgi (kendi ve karşı tarafın)
 * Çizgi elden bırakılınca base'e "damgalanır"; her karede 300 çizgiyi
 * baştan çizmek yerine tek çizgi çizilir.
 *
 * ═══════════════════════════════════════════════════════════════════
 * EŞİTLEME SINIRI
 * ═══════════════════════════════════════════════════════════════════
 * Anlık: broadcast (çizerken ~12/sn yalnızca YENİ noktalar, bitince
 *        tamamlanmış çizgi). Tüm sayfa asla yayınlanmaz.
 * Kalıcı: veritabanına sayfa başına birkaç saniyede bir (board/sync.js).
 */

const PALM_GUARD_MS = 350
/**
 * SİSTEM KESİNTİSİNİ İNSAN HAREKETİNDEN AYIRAN EŞİKLER.
 *
 * iPad çizimi kendi kararıyla kestiğinde yeni çizim ANINDA ve kalemin
 * bulunduğu noktanın DİBİNDE başlar. İnsan ise kalemi kaldırıp yeni bir
 * çizgiye geçerken hem zaman kaybeder hem de mesafe kateder.
 *
 * ESKİ EŞİKLER (150 ms / 40 piksel) EL YAZISINI BOZUYORDU: hızlı yazılan
 * bir "F" harfinin üç çizgisi hem 150 milisaniyeden kısa aralıklarla hem
 * de 40 pikselden yakın başlıyor. Tahta bunları "kesinti" sanıp hepsini
 * TEK çizgiye bağlıyor, aralarına da birleştirici çizgiler atıyordu.
 * Kalemle hızlı yazınca harflerin çıkmamasının sebebi buydu; parmak ve
 * fare bu yola hiç girmediği için orada sorun görünmüyordu.
 *
 * Yeni eşikler çok dar. Tercih bilinçli: kesintiyi kaçırırsak sonuç
 * neredeyse aynı görünür (aynı noktada iki çizgi ≈ tek çizgi), ama
 * yanlışlıkla birleştirirsek iki ayrı harf birbirine yapışır.
 */
const KESINTI_SURESI_MS = 40
const KESINTI_MESAFE_PX = 6
/**
 * İptalden sonra çizginin kapatılması için beklenen HAREKETSİZLİK süresi.
 *
 * Eskiden bu bir geri sayımdı: iptalden N milisaniye sonra çizgi
 * kapanıyordu — kalem hâlâ ekranda yazıyor olsa bile. Sistem çizimi
 * ortasında iptal ettiğinde çizginin geri kalanı sessizce çöpe gidiyordu.
 * Artık sayaç her harekette sıfırlanır: kalem yazdığı sürece çizgi
 * kapanmaz, gerçekten durunca kapanır.
 */
const KESINTI_BOSTA_MS = 120
const MIN_SAMPLE_PX = 0.65
const SIMPLIFY_TOLERANCE = 0.7

/**
 * TEŞHİS KİPİ — yalnızca adresin sonuna `?tahta-teshis=1` eklenince açılır.
 *
 * Kalem sorunlarının kaynağı cihazdan cihaza değişiyor ve tahmin yürütmek
 * zaman kaybı. Bu kip açıkken tahtanın üstünde küçük bir kutu, tarayıcının
 * GERÇEKTE gönderdiği işaretçi olaylarını sayar. Bir ekran görüntüsü,
 * sorunun kalemin verisinde mi yoksa tahtanın işleyişinde mi olduğunu
 * kesin olarak söyler.
 */
/**
 * Teşhis kipi üç yoldan açılır — hangisi elin altındaysa:
 *   1. adresin sonuna `#teshis` yazmak (tablette en kolayı)
 *   2. adrese `?tahta-teshis=1` eklemek
 * Bir kez açıldığında sekme kapanana kadar açık kalır; ders içinde
 * sayfa değiştirmek kipi düşürmez. `#teshis-kapat` ile kapanır.
 */
function teshisAcikMi() {
  try {
    const hash = (window.location.hash || '').toLowerCase()
    if (hash.includes('teshis-kapat')) {
      window.sessionStorage.removeItem('tahta-teshis')
      return false
    }
    const acik =
      hash.includes('teshis') ||
      new URLSearchParams(window.location.search).get('tahta-teshis') === '1'
    if (acik) window.sessionStorage.setItem('tahta-teshis', '1')
    return acik || window.sessionStorage.getItem('tahta-teshis') === '1'
  } catch {
    return false
  }
}

export default function LessonBoard({
  sessionId,
  userId,
  deviceId,
  canEdit = true,
  isTeacher = false,
  channel,
  boardApiRef,
  onSaveStateChange,
  onImportPdf,
  overlay,
  className,
  wrapperClassName,
}) {
  /**
   * Gerçek iPad testi Pointer Events yolunun hızlı Pencil temaslarını
   * kestiğini, aynı Canvas'ın doğrudan Touch Events ile akıcı çalıştığını
   * gösterdi. Bu karar bir kez verilir; masaüstü ve Android mevcut
   * Pointer motorunda kalır.
   */
  const iosTouchInput = useMemo(
    () =>
      typeof window !== 'undefined' &&
      shouldUseIosTouchInput(window.navigator, 'ontouchstart' in window),
    []
  )

  /* ---------------- Arayüz durumu ---------------- */
  const [tool, setTool] = useState(canEdit ? BOARD_TOOLS.PEN : BOARD_TOOLS.PAN)
  /**
   * Kalem ve fosforlu AYRI renk hatırlar. Tek bir renk durumu tutulduğunda
   * fosforluya geçince kalem rengi (siyah) fosforlu gibi çiziliyor ve
   * ekranda gri bir bant çıkıyordu — vurgulanan yer okunmuyordu.
   */
  const [penColor, setPenColor] = useState(BOARD_COLORS[0].value)
  const [highlightColor, setHighlightColor] = useState(HIGHLIGHT_COLORS[0].value)
  const [widthKey, setWidthKey] = useState('orta')
  const [eraserMode, setEraserMode] = useState('partial')
  const [pressureEnabled, setPressureEnabled] = useState(true)
  // Not uygulamalarındaki varsayılan: kalem yazar, parmak sayfayı taşır.
  // Kalemi olmayan kullanıcı isterse araç ayarından parmakla çizimi açar.
  const [fingerDraw, setFingerDraw] = useState(false)
  const [selectionIds, setSelectionIds] = useState([])
  const [importingPdf, setImportingPdf] = useState(false)
  const [importNotice, setImportNotice] = useState(null)
  const [pageIndex, setPageIndex] = useState(0)
  const [pageCount, setPageCount] = useState(1)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [saveState, setSaveState] = useState('saved')
  const [loading, setLoading] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [textDraft, setTextDraft] = useState(null) // { x, y, screenX, screenY, value }
  const [clearAsk, setClearAsk] = useState(false)
  const [teshis, setTeshis] = useState(() =>
    teshisAcikMi()
      ? {
          indi: 0,
          hareket: 0,
          kalkti: 0,
          iptal: 0,
          bitti: 0,
          tur: '—',
          nokta: 0,
          cizgi: 0,
          sayfada: 0,
          zemin: '—',
          baslangic: '—',
          islem: '—',
          basinc: '—',
          yakalama: '—',
        }
      : null
  )

  /* ---------------- Referanslar ---------------- */
  const wrapRef = useRef(null)
  const pdfInputRef = useRef(null)
  const baseRef = useRef(null)
  const liveRef = useRef(null)
  const rectRef = useRef(null)
  const dprRef = useRef(1)
  const viewRef = useRef({ scale: 1, tx: 0, ty: 0 })

  const pagesRef = useRef([createPage(0)])
  const pageIndexRef = useRef(0)
  const historyRef = useRef(new Map())

  /**
   * DİKEY BELGE YERLEŞİMİ.
   *
   * Sayfalar alt alta dizilir; `layoutRef` her sayfanın belge içindeki
   * y konumunu ve ölçüsünü tutar. Sayfa listesi her değiştiğinde
   * `yerlesimiKur()` ile tazelenir.
   */
  const layoutRef = useRef(buildPageLayout([createPage(0)], pageSize))
  /** O an çizilen nesnenin AİT OLDUĞU sayfa. Etkin sayfadan farklı olabilir. */
  const drawPageRef = useRef(0)
  /** Seçimin (lasso) yaşadığı sayfa. */
  const selectionPageRef = useRef(0)
  /** Parmak bırakıldıktan sonra süren kaydırma. */
  const glideRef = useRef(null)
  /** Programatik sayfa geçişi animasyonu. */
  const pageGlideRef = useRef(null)
  const velocityRef = useRef(createVelocityTracker())
  const zoomYuzdeRef = useRef(100)
  const sayfaYayinRef = useRef({ at: 0, timer: 0, page: -1 })
  /**
   * Etkin sayfa denetimi `setView` içinden çağrılır ama geçmiş bayrakları
   * ve kanal yayını AŞAĞIDA tanımlı. Döngüsel bağımlılık olmasın diye
   * geç bağlanan bir referans üzerinden çağrılıyor (repaintSoonRef ile
   * aynı kalıp).
   */
  const etkinSayfaRef = useRef(null)
  /** Yazılan sayfayı etkin sayfa yapar; `applyItems` içinden çağrılır. */
  const sayfaSabitleRef = useRef(null)

  const activeRef = useRef(null) // devam eden kendi çizgimiz
  const shapeRef = useRef(null) // devam eden şekil önizlemesi
  const remoteLiveRef = useRef(new Map()) // karşı tarafın devam eden çizgileri
  // Karşı tarafta BİTMİŞ çizgilerin kimlikleri: geç gelen parçaları eler.
  const bitmisCizgilerRef = useRef(new Map())
  const eraseRef = useRef(null)
  const lassoRef = useRef(null)
  const selectionRef = useRef(new Set())

  const pointersRef = useRef(new Map())
  const penDownRef = useRef(false)
  const palmGuardRef = useRef(0)
  // Çizgi boyunca son GEÇERLİ basınç. Kalem, çizginin sonunda 0 bildirdiğinde
  // buradaki değer sürdürülür; nokta atılmaz, uç birden şişmez.
  const sonBasincRef = useRef(null)
  const pinchRef = useRef(null)
  const panRef = useRef(null)
  const pointerUpRef = useRef(null)
  const touchStartRef = useRef(null)
  const touchMoveRef = useRef(null)
  const touchEndRef = useRef(null)
  const activeTouchIdRef = useRef(null)
  /**
   * ÇİZİMİ BAŞLATAN İŞARETÇİNİN KİMLİĞİ.
   *
   * iPad kalemle yazarken avucun temaslarını kendi avuç reddiyle
   * ANINDA İPTAL EDİYOR ve her iptal için bir "işaretçi bitti" olayı
   * gönderiyor. Tahta bu olayın hangi işaretçiden geldiğine bakmadığı
   * için, avuçtan gelen her iptal KALEMİN çizgisini bitiriyordu: yazı
   * yazılamıyor, ekranda yalnızca birkaç piksellik kopuk parçalar
   * kalıyordu. Çizgiyi artık yalnızca onu başlatan işaretçi bitirebilir.
   */
  const activePointerIdRef = useRef(null)
  /**
   * SİSTEM İPTALİNDEN SONRA ÇİZGİYİ SÜRDÜRME.
   *
   * iPad, kalem ekrandan kalkmadığı hâlde çizimi "iptal edildi" diye
   * kesebiliyor (avuç, sistem hareketi, tarayıcının kaydırma tahmini).
   * İptal geldiğinde çizgiyi hemen bitirmek yerine kısa bir süre açık
   * tutuyoruz: kalem yazmaya devam ediyorsa aynı çizgi kaldığı yerden
   * sürer, gerçekten kalktıysa süre dolunca normal biçimde biter.
   */
  const iptalSurdurRef = useRef(null)
  const iptalZamanRef = useRef(0)
  const teshisRef = useRef(null)
  const kayitRef = useRef([])
  const pointerMoveRef = useRef(null)

  const baseRafRef = useRef(0)
  // paintBase, repaintSoon'dan önce tanımlanıyor; döngüsel bağımlılık
  // olmasın diye geç bağlanan bir referans üzerinden çağrılır.
  const repaintSoonRef = useRef(null)
  const liveRafRef = useRef(0)
  const lastSentRef = useRef(0)
  const syncRef = useRef(null)
  /**
   * Kullanıcı yakınlaştırma/kaydırma yaptı mı? Ekran döndüğünde veya
   * panel açılıp kapandığında tahtayı KÖRLEMESİNE yeniden sığdırmak,
   * öğretmenin yakınlaştırdığı yeri kaybettirir. Bu yüzden yeniden
   * sığdırma yalnızca görünüm hiç elle değiştirilmediyse yapılır.
   */
  const userAdjustedRef = useRef(false)
  const toolRef = useRef(tool)
  const colorRef = useRef(penColor)
  const widthRef = useRef(widthKey)

  const color = tool === BOARD_TOOLS.HIGHLIGHT ? highlightColor : penColor
  const setColor = (value) =>
    tool === BOARD_TOOLS.HIGHLIGHT ? setHighlightColor(value) : setPenColor(value)

  toolRef.current = tool
  colorRef.current = color
  widthRef.current = widthKey

  const spec = widthSpec(widthKey)

  /* ================================================================ */
  /*  Canvas altyapısı                                                 */
  /* ================================================================ */

  const boardRect = useCallback(() => {
    if (!rectRef.current && wrapRef.current) {
      rectRef.current = wrapRef.current.getBoundingClientRect()
    }
    return rectRef.current
  }, [])

  /** Sayfa listesi değiştiğinde dikey yerleşimi yeniden kurar. */
  const yerlesimiKur = useCallback(() => {
    layoutRef.current = buildPageLayout(pagesRef.current, pageSize)
    return layoutRef.current
  }, [])

  /**
   * GÖRÜNEN SAYFALARI ÇİZ — hepsini değil.
   *
   * Belge 40 sayfalık bir PDF olabilir. Tamamını her karede çizmek
   * tableti kilitler; tamamını tek dev Canvas'a almak ise bellek
   * sınırlarını aşar. Bu yüzden tuval EKRAN KADARDIR ve yalnız görünür
   * (artı bir ekran payı) sayfalar boyanır.
   *
   * Zeminler önce, nesneler sonra: bir sayfanın alt kenarını aşan çizgi,
   * bir sonraki sayfanın beyaz zemini altında kaybolmasın.
   */
  const paintBase = useCallback(() => {
    const canvas = baseRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const dpr = dprRef.current
    const view = viewRef.current
    const rect = boardRect()
    if (!rect) return
    ctx.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, dpr * view.tx, dpr * view.ty)

    const layout = layoutRef.current
    const kutular = visiblePages(layout, view, rect)
    const tazele = () => repaintSoonRef.current?.()

    for (const box of kutular) {
      const page = pagesRef.current[box.at]
      if (!page) continue
      ctx.save()
      ctx.translate(0, box.y)
      drawBoardBackground(ctx, page, { grid: true, onPdfReady: tazele })
      // Sayfa kenarı: koyu stüdyo zemininde beyaz sayfanın sınırı belli olsun.
      ctx.strokeStyle = 'rgba(19, 19, 41, 0.22)'
      ctx.lineWidth = 1 / view.scale
      ctx.strokeRect(0, 0, box.w, box.h)
      ctx.restore()
    }

    for (const box of kutular) {
      const page = pagesRef.current[box.at]
      if (!page) continue
      ctx.save()
      ctx.translate(0, box.y)
      drawPageItems(ctx, page, tazele)
      ctx.restore()
    }

    if (teshisRef.current) {
      teshisRef.current.sayfada = (pagesRef.current[pageIndexRef.current]?.items.length) ?? 0
      teshisRef.current.zemin = `tam boya · ${kutular.length} sayfa`
    }
  }, [boardRect])

  const schedulePaint = useCallback(() => {
    if (baseRafRef.current) return
    baseRafRef.current = requestAnimationFrame(() => {
      baseRafRef.current = 0
      paintBase()
    })
  }, [paintBase])

  /**
   * BİTEN ÇİZGİYİ ZEMİNE DAMGALA.
   *
   * Kalem her kalktığında sayfanın tamamını yeniden çizmek, PDF zemini ve
   * yüzlerce çizgi varken iPad'de her harften sonra gözle görülür bir
   * takılma yaratıyordu. Hızlı yazarken bu takılma el yazısını kopuk
   * gösteriyordu. Yeni çizgi, var olan görüntünün ÜSTÜNE tek başına
   * çizilir — zemin ve eski çizgiler olduğu yerde kalır.
   *
   * Tam yeniden çizim yalnız gerçekten gerektiğinde yapılır: silgi,
   * geri al, sayfa değişimi, yakınlaştırma.
   */
  const stampToBase = useCallback((item, pageIndex) => {
    const canvas = baseRef.current
    if (!canvas || !item) return false
    const box = boxForIndex(layoutRef.current, pageIndex ?? pageIndexRef.current)
    if (!box) return false
    const ctx = canvas.getContext('2d')
    const dpr = dprRef.current
    const { scale, tx, ty } = viewRef.current
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * tx, dpr * ty)
    ctx.save()
    ctx.translate(0, box.y)
    drawItem(ctx, item)
    ctx.restore()
    if (teshisRef.current) teshisRef.current.zemin = 'tek damga'
    return true
  }, [])

  /**
   * Geç gelen kaynak (PDF sayfası, görsel) hazır olduğunda HEMEN boya.
   *
   * `requestAnimationFrame` sekme arka plandayken ya da tarayıcı kareleri
   * kıstığında tetiklenmeyebiliyor; o zaman belge yüklendiği hâlde ekranda
   * boş sayfa kalıyor. Zamanlayıcı bu duruma bağışık.
   */
  const repaintSoon = useCallback(() => {
    window.setTimeout(() => paintBase(), 0)
  }, [paintBase])
  repaintSoonRef.current = repaintSoon

  /** Sayfa uzayındaki bir çizimi belge uzayına taşıyıp çizer. */
  function sayfadaCiz(ctx, pageIndex, ciz) {
    const box = boxForIndex(layoutRef.current, pageIndex)
    if (!box) return
    ctx.save()
    ctx.translate(0, box.y)
    ciz()
    ctx.restore()
  }

  function drawSelectionGuide(ctx) {
    const lasso = lassoRef.current
    if (lasso?.points?.length > 1 && !lasso.moving) {
      sayfadaCiz(ctx, lasso.page ?? selectionPageRef.current, () => {
        ctx.save()
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.9)'
        ctx.fillStyle = 'rgba(124, 58, 237, 0.06)'
        ctx.lineWidth = 2 / viewRef.current.scale
        ctx.setLineDash([9 / viewRef.current.scale, 7 / viewRef.current.scale])
        ctx.beginPath()
        ctx.moveTo(lasso.points[0].x, lasso.points[0].y)
        for (let i = 1; i < lasso.points.length; i++) ctx.lineTo(lasso.points[i].x, lasso.points[i].y)
        ctx.stroke()
        ctx.fill()
        ctx.restore()
      })
    }

    const ids = selectionRef.current
    if (!ids.size) return
    const secimSayfasi = pagesRef.current[selectionPageRef.current]
    if (!secimSayfasi) return
    const boxes = secimSayfasi.items.map((item) => (ids.has(item.id) ? itemBounds(item) : null)).filter(Boolean)
    if (!boxes.length) return
    const minX = Math.min(...boxes.map((box) => box.x))
    const minY = Math.min(...boxes.map((box) => box.y))
    const maxX = Math.max(...boxes.map((box) => box.x + box.w))
    const maxY = Math.max(...boxes.map((box) => box.y + box.h))
    const pad = 10 / viewRef.current.scale
    sayfadaCiz(ctx, selectionPageRef.current, () => {
      ctx.save()
      ctx.strokeStyle = 'rgba(124, 58, 237, 0.95)'
      ctx.fillStyle = 'rgba(124, 58, 237, 0.05)'
      ctx.lineWidth = 2 / viewRef.current.scale
      ctx.setLineDash([8 / viewRef.current.scale, 6 / viewRef.current.scale])
      ctx.fillRect(minX - pad, minY - pad, maxX - minX + pad * 2, maxY - minY + pad * 2)
      ctx.strokeRect(minX - pad, minY - pad, maxX - minX + pad * 2, maxY - minY + pad * 2)
      ctx.restore()
    })
  }

  const paintLive = useCallback(() => {
    const canvas = liveRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const dpr = dprRef.current
    const { scale, tx, ty } = viewRef.current
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * tx, dpr * ty)

    // Devam eden çizimler SAYFA uzayındadır; belge uzayına taşınır.
    if (activeRef.current) sayfadaCiz(ctx, drawPageRef.current, () => drawItem(ctx, activeRef.current, undefined, true))
    if (shapeRef.current) sayfadaCiz(ctx, drawPageRef.current, () => drawItem(ctx, shapeRef.current))
    for (const item of remoteLiveRef.current.values()) {
      sayfadaCiz(ctx, item._page ?? pageIndexRef.current, () => drawItem(ctx, item, undefined, true))
    }
    drawSelectionGuide(ctx)

    // Silgi halkası — nereyi sileceğini görsün.
    if (eraseRef.current) {
      const state = eraseRef.current
      sayfadaCiz(ctx, state.page, () => {
        ctx.save()
        ctx.strokeStyle = 'rgba(225, 29, 72, 0.7)'
        ctx.lineWidth = 2 / viewRef.current.scale
        ctx.beginPath()
        ctx.arc(state.x, state.y, state.r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      })
    }
  }, [])

  const scheduleLive = useCallback(() => {
    if (liveRafRef.current) return
    liveRafRef.current = requestAnimationFrame(() => {
      liveRafRef.current = 0
      paintLive()
    })
  }, [paintLive])

  // Yerel kalem izi ekran karesi kuyruğunu beklemez. Birleştirilmiş
  // hareket örnekleri tamamlandıktan sonra olay başına yalnız bir kez çizilir.
  const paintLiveNow = useCallback(() => {
    cancelAnimationFrame(liveRafRef.current)
    liveRafRef.current = 0
    paintLive()
  }, [paintLive])

  const resizeCanvases = useCallback(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const onceki = { ...viewRef.current }
    rectRef.current = null
    const rect = wrap.getBoundingClientRect()
    rectRef.current = rect
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    dprRef.current = dpr
    for (const canvas of [baseRef.current, liveRef.current]) {
      if (!canvas) continue
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      canvas.style.width = `${rect.width}px`
      canvas.style.height = `${rect.height}px`
    }
    /**
     * EKRAN ÖLÇÜSÜ DEĞİŞTİ — KAYDIRMA KONUMU KORUNUR.
     *
     * Kamera açılması, araç panelinin kapanması, ekranın dönmesi ve tahta
     * odak moduna geçiş hep buraya düşüyor. Eskiden her seferinde tahta
     * baştan sığdırılıyordu; öğretmen 12. sayfada yazarken kamera açsa
     * belgenin başına dönüyordu.
     *
     * Artık ekranın ÜST KENARINDAKİ belge noktası çıpa alınır: ölçek
     * değişse bile aynı nokta yine üstte kalır.
     */
    yerlesimiKur()
    const ankrajY = onceki.scale > 0 ? -onceki.ty / onceki.scale : 0
    const ankrajX = onceki.scale > 0 ? -onceki.tx / onceki.scale : 0
    const scale = userAdjustedRef.current ? onceki.scale : genislikOlcegi(rect)
    viewRef.current = clampView(
      layoutRef.current,
      rect,
      { scale, tx: -ankrajX * scale, ty: -ankrajY * scale },
      { minScale: MIN_SCALE, maxScale: MAX_SCALE }
    )
    zoomYaz(viewRef.current.scale)
    // Ölçek ve kap değişti: ekranda en çok görünen sayfa da değişmiş
    // olabilir. Yapılmazsa gösterge eski sayfada takılı kalıyordu.
    etkinSayfaRef.current?.()
    paintBase()
    paintLive()
  }, [paintBase, paintLive, yerlesimiKur])

  /* ================================================================ */
  /*  Görünüm                                                          */
  /* ================================================================ */

  /**
   * Görünüm değişimi React state'i GÜNCELLEMEZ.
   *
   * Kaydırma saniyede 60 kare üretir; her karede `setZoom` çağırmak bütün
   * tahtayı (araç çubuğu, sayfa göstergesi, kayıt durumu) yeniden render
   * ediyordu. Yüzde değeri gerçekten değiştiğinde bir kez yazılır.
   */
  function zoomYaz(scale) {
    const yuzde = Math.round(scale * 100)
    if (yuzde === zoomYuzdeRef.current) return
    zoomYuzdeRef.current = yuzde
    setZoom(scale)
  }

  const setView = useCallback(
    (next) => {
      const rect = boardRect()
      if (!rect) return
      viewRef.current = clampView(layoutRef.current, rect, next, {
        minScale: MIN_SCALE,
        maxScale: MAX_SCALE,
      })
      zoomYaz(viewRef.current.scale)
      etkinSayfaRef.current?.()
      schedulePaint()
      scheduleLive()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [boardRect, schedulePaint, scheduleLive]
  )

  /**
   * SAYFA GENİŞLİĞİNE SIĞDIR.
   *
   * Dikey belgede doğru ölçek genişlik ölçeğidir: yazı en büyük hâliyle
   * görünür, öğretmen aşağı kaydırarak ilerler. Yüksekliğe sığdırmak
   * çok sayfalı PDF'te yazıyı okunmaz hâle getiriyordu.
   */
  function genislikOlcegi(rect) {
    const layout = layoutRef.current
    const w = layout.width || PAGE_WIDTH
    return Math.min(MAX_SCALE, Math.max(MIN_SCALE, (rect.width - EDGE_PAD * 2) / w))
  }

  const fitBoard = useCallback(() => {
    const rect = boardRect()
    if (!rect) return
    userAdjustedRef.current = false
    durdurKaydirma()
    const scale = genislikOlcegi(rect)
    setView({ scale, tx: 0, ty: scrollOffsetForPage(layoutRef.current, pageIndexRef.current, scale) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardRect, setView])

  const zoomAt = useCallback(
    (factor, clientX, clientY) => {
      const rect = boardRect()
      if (!rect) return
      userAdjustedRef.current = true
      const view = viewRef.current
      const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, view.scale * factor))
      const k = scale / view.scale
      const px = clientX - rect.left
      const py = clientY - rect.top
      setView({ scale, tx: px - (px - view.tx) * k, ty: py - (py - view.ty) * k })
    },
    [boardRect, setView]
  )

  const zoomCenter = useCallback(
    (factor) => {
      const rect = boardRect()
      if (!rect) return
      zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2)
    },
    [boardRect, zoomAt]
  )

  /** Ekran koordinatını BELGE koordinatına çevirir. */
  const toDoc = useCallback(
    (clientX, clientY) => {
      const rect = boardRect()
      const { scale, tx, ty } = viewRef.current
      return {
        x: (clientX - rect.left - tx) / scale,
        y: (clientY - rect.top - ty) / scale,
      }
    },
    [boardRect]
  )

  /**
   * Ekran koordinatını SAYFA koordinatına çevirir ve hangi sayfa olduğunu
   * söyler. Çizim verisi her zaman sayfa uzayında saklanır; belge
   * kaydırma miktarı ya da üstteki sayfaların yüksekliği bu hesabı
   * etkilemez.
   */
  const toBoard = useCallback(
    (clientX, clientY) => {
      const doc = toDoc(clientX, clientY)
      const box = pageAtDocY(layoutRef.current, doc.y)
      if (!box) return { x: doc.x, y: doc.y, page: 0 }
      return { x: doc.x, y: doc.y - box.y, page: box.index }
    },
    [toDoc]
  )

  /**
   * SÜREN BİR ÇİZİM SAYFA DEĞİŞTİRMEZ.
   *
   * `toBoard` ekrandaki noktanın DÜŞTÜĞÜ sayfayı bulur; yeni bir çizim
   * başlatırken doğrusu budur. Ama devam eden bir çizgi sayfa sınırını
   * aşarsa aynı hesap koordinatı bir anda komşu sayfanın sıfırına
   * döndürür ve çizgi ekranda zıplardı. Süren jest, kendi sayfasının
   * uzayında ölçülmeyi sürdürür.
   */
  const toActivePage = useCallback(
    (clientX, clientY) => {
      const doc = toDoc(clientX, clientY)
      const box = boxForIndex(layoutRef.current, drawPageRef.current)
      if (!box) return { x: doc.x, y: doc.y, page: drawPageRef.current }
      return { x: doc.x, y: doc.y - box.y, page: box.index }
    },
    [toDoc]
  )

  /* ================================================================ */
  /*  Dikey kaydırma: ivme ve programatik geçiş                        */
  /* ================================================================ */

  /** Süren her kaydırma hareketini durdurur (yeni temas, zoom, geçiş). */
  function durdurKaydirma() {
    if (glideRef.current) {
      cancelAnimationFrame(glideRef.current.raf)
      glideRef.current = null
    }
    if (pageGlideRef.current) {
      cancelAnimationFrame(pageGlideRef.current.raf)
      pageGlideRef.current = null
    }
  }

  function hareketAzaltilsin() {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  }

  /* ---- Tek parmak / kalem ile belge kaydırma ---- */

  /**
   * KAYDIRMANIN ANA YÖNÜ DİKEYDİR.
   *
   * Normal ölçekte belge ekrandan dar olduğu için yatay hareket
   * KİLİTLİDİR: parmak eğik kaydığında sayfa yana savrulmaz. Kullanıcı
   * bir PDF sayfasını yakınlaştırdığında belge ekrandan genişler ve
   * yatay konumlandırma kendiliğinden serbest kalır.
   */
  function panBaslat(clientX, clientY, type, pointerId) {
    durdurKaydirma()
    const rect = boardRect()
    velocityRef.current.reset()
    velocityRef.current.sample(performance.now(), clientX, clientY)
    panRef.current = {
      x: clientX,
      y: clientY,
      view: { ...viewRef.current },
      yatay: rect ? canPanHorizontally(layoutRef.current, rect, viewRef.current.scale) : false,
      type,
      pointerId,
    }
  }

  function panSurdur(clientX, clientY) {
    const start = panRef.current
    if (!start) return
    velocityRef.current.sample(performance.now(), clientX, clientY)
    setView({
      scale: start.view.scale,
      tx: start.yatay ? start.view.tx + (clientX - start.x) : start.view.tx,
      ty: start.view.ty + (clientY - start.y),
    })
  }

  function panBitir() {
    const start = panRef.current
    panRef.current = null
    if (!start) return
    const { vx, vy } = velocityRef.current.velocity()
    velocityRef.current.reset()
    ivmeBaslat(start.yatay ? vx : 0, vy)
  }

  /**
   * PARMAK BIRAKILDIKTAN SONRA HAREKET SÜRER.
   *
   * Hız `pageFlow.js` içindeki sönümlemeyle azalır; belge sınırına
   * çarpınca durur. `prefers-reduced-motion` açıkken hiç başlamaz.
   */
  function ivmeBaslat(vx, vy) {
    durdurKaydirma()
    if (hareketAzaltilsin() || !shouldGlide(vy, vx)) return
    const state = { vx, vy, last: performance.now(), raf: 0 }
    glideRef.current = state
    const adim = () => {
      if (glideRef.current !== state) return
      const now = performance.now()
      const dt = Math.min(64, now - state.last)
      state.last = now
      const rect = boardRect()
      if (!rect) {
        glideRef.current = null
        return
      }
      const onceki = viewRef.current
      setView({ scale: onceki.scale, tx: onceki.tx + state.vx * dt, ty: onceki.ty + state.vy * dt })
      const sonra = viewRef.current
      // Sınıra çarptıysak hız boşa harcanmasın; hemen dur.
      const durduY = Math.abs(sonra.ty - (onceki.ty + state.vy * dt)) > 0.5
      const durduX = Math.abs(sonra.tx - (onceki.tx + state.vx * dt)) > 0.5
      if (durduY) state.vy = 0
      if (durduX) state.vx = 0
      state.vx = decayVelocity(state.vx, dt)
      state.vy = decayVelocity(state.vy, dt)
      if (glideFinished(state.vy, state.vx)) {
        glideRef.current = null
        return
      }
      state.raf = requestAnimationFrame(adim)
    }
    state.raf = requestAnimationFrame(adim)
  }

  /* ================================================================ */
  /*  Sayfa ve geçmiş                                                  */
  /* ================================================================ */

  const currentPage = () => pagesRef.current[pageIndexRef.current] ?? pagesRef.current[0]

  /**
   * ÇİZİLEN SAYFA, BAKILAN SAYFADAN FARKLI OLABİLİR.
   *
   * Dikey akışta ekranda iki sayfa birden görünebiliyor. Kalem hangi
   * sayfaya değdiyse çizim ORAYA yazılır; sayfa göstergesi ise ekranda
   * en çok yer kaplayan sayfayı gösterir.
   */
  const drawPage = () => pagesRef.current[drawPageRef.current] ?? currentPage()

  const historyFor = (index) => {
    if (!historyRef.current.has(index)) {
      historyRef.current.set(index, { stack: [pagesRef.current[index]?.items ?? []], cursor: 0 })
    }
    return historyRef.current.get(index)
  }

  const refreshHistoryFlags = useCallback((index) => {
    const h = historyFor(index)
    setCanUndo(h.cursor > 0)
    setCanRedo(h.cursor < h.stack.length - 1)
  }, [])

  /**
   * Sayfanın nesnelerini değiştirir: geçmişe yazar, kalıcı kayda işaret
   * koyar ve gerekiyorsa karşı tarafa FARKI gönderir (tüm sayfayı değil).
   */
  const applyItems = useCallback(
    (index, nextItems, { broadcast = true, previous = null, stamp = null } = {}) => {
      const page = pagesRef.current[index]
      if (!page) return
      const before = previous ?? page.items
      page.items = nextItems

      const h = historyFor(index)
      const trimmed = h.stack.slice(0, h.cursor + 1)
      trimmed.push(nextItems)
      if (trimmed.length > 50) trimmed.shift()
      historyRef.current.set(index, { stack: trimmed, cursor: trimmed.length - 1 })

      /**
       * YAZILAN SAYFA, BAKILAN SAYFA OLUR.
       *
       * Etkin sayfa normalde "ekranda en çok görünen sayfa"dır. Öğretmen
       * iki sayfanın göründüğü anda alttakinin şeridine yazarsa, sayfa
       * göstergesi ve "geri al" başka sayfayı işaret eder ve geri alma
       * hiçbir şey yapmamış gibi görünürdü. Kalem nereye yazdıysa etkin
       * sayfa orasıdır; bir sonraki kaydırmada gösterge yine kendini
       * günceller.
       */
      if (index !== pageIndexRef.current) sayfaSabitleRef.current?.(index)
      refreshHistoryFlags(index)

      syncRef.current?.markDirty(index)
      /**
       * KALEM HER KALKTIĞINDA SAYFANIN TAMAMINI ÇİZMEK EL YAZISINI KOPARIR.
       *
       * PDF zemini ve yüzlerce çizgi varken tam yeniden çizim iPad'de
       * 30-80 ms sürüyor. Hızlı yazarken harf başına bir kez yaşanan bu
       * duraklama, bekleyen kalem olaylarını biriktirip yazının kopuk
       * görünmesine yol açıyordu. Yeni biten çizgi tek başına zemine
       * damgalanır; geri kalan görüntüye dokunulmaz.
       *
       * Dikey akışta görünmeyen sayfaya gelen değişiklik de kaydedilir;
       * yalnız o sayfa ekranda değilse boyamaya gerek yoktur.
       */
      if (stamp && !baseRafRef.current && stampToBase(stamp, index)) {
        /* zemin damgalandı, tam yeniden çizime gerek yok */
      } else {
        schedulePaint()
      }

      if (broadcast && channel?.send) {
        const beforeIds = new Set(before.map((i) => i.id))
        const afterIds = new Set(nextItems.map((i) => i.id))
        const removed = before.filter((i) => !afterIds.has(i.id)).map((i) => i.id)
        const added = nextItems.filter((i) => !beforeIds.has(i.id))
        const beforeById = new Map(before.map((item) => [item.id, item]))
        // Lasso ile taşınan nesnelerin kimliği değişmez. Yalnızca ekle/sil
        // farkına bakmak karşı tarafta taşımayı görünmez yapıyordu.
        const updated = nextItems.filter(
          (item) =>
            beforeById.has(item.id) &&
            beforeById.get(item.id) !== item &&
            JSON.stringify(beforeById.get(item.id)) !== JSON.stringify(item)
        )
        if (removed.length || added.length || updated.length) {
          channel.send(CHANNEL_EVENTS.BOARD_PATCH, { page: index, remove: removed, add: added, update: updated, by: userId })
        }
      }
    },
    [channel, refreshHistoryFlags, schedulePaint, stampToBase, userId]
  )

  const travelHistory = useCallback(
    (step) => {
      const index = pageIndexRef.current
      const h = historyFor(index)
      const next = h.cursor + step
      if (next < 0 || next >= h.stack.length) return
      const before = pagesRef.current[index].items
      h.cursor = next
      const items = h.stack[next]
      pagesRef.current[index].items = items
      selectionRef.current = new Set()
      setSelectionIds([])
      lassoRef.current = null
      refreshHistoryFlags(index)
      syncRef.current?.markDirty(index)
      schedulePaint()

      if (channel?.send) {
        const beforeIds = new Set(before.map((i) => i.id))
        const afterIds = new Set(items.map((i) => i.id))
        const beforeById = new Map(before.map((item) => [item.id, item]))
        channel.send(CHANNEL_EVENTS.BOARD_PATCH, {
          page: index,
          remove: before.filter((i) => !afterIds.has(i.id)).map((i) => i.id),
          add: items.filter((i) => !beforeIds.has(i.id)),
          update: items.filter(
            (item) =>
              beforeById.has(item.id) &&
              beforeById.get(item.id) !== item &&
              JSON.stringify(beforeById.get(item.id)) !== JSON.stringify(item)
          ),
          by: userId,
        })
      }
    },
    [channel, refreshHistoryFlags, schedulePaint, userId]
  )

  /**
   * SAYFA DEĞİŞİMİ ARTIK BİR KAYDIRMADIR.
   *
   * Önceki/sonraki düğmeleri, öğrencinin öğretmeni takibi ve "yeni sayfa"
   * hep buradan geçer: belge o sayfaya kadar YUMUŞAKÇA kaydırılır. Sayfa
   * gizlenip yenisi gösterilmez — akış kesilmez.
   *
   * `prefers-reduced-motion` açıkken geçiş anlıktır.
   */
  const goToPage = useCallback(
    (index, { broadcast = true, smooth = true } = {}) => {
      const clamped = Math.max(0, Math.min(index, pagesRef.current.length - 1))
      const rect = boardRect()
      durdurKaydirma()
      pageIndexRef.current = clamped
      setPageIndex(clamped)
      refreshHistoryFlags(clamped)

      if (rect) {
        const hedefTy = scrollOffsetForPage(layoutRef.current, clamped, viewRef.current.scale)
        const baslangic = viewRef.current.ty
        const mesafe = hedefTy - baslangic
        const sure = smooth && !hareketAzaltilsin() ? glideDuration(mesafe) : 0
        if (sure <= 0) {
          setView({ scale: viewRef.current.scale, tx: viewRef.current.tx, ty: hedefTy })
        } else {
          const basladi = performance.now()
          const state = { raf: 0 }
          pageGlideRef.current = state
          const adim = () => {
            if (pageGlideRef.current !== state) return
            const t = (performance.now() - basladi) / sure
            const k = easeOutCubic(t)
            setView({ scale: viewRef.current.scale, tx: viewRef.current.tx, ty: baslangic + mesafe * k })
            if (t >= 1) {
              pageGlideRef.current = null
              return
            }
            state.raf = requestAnimationFrame(adim)
          }
          state.raf = requestAnimationFrame(adim)
        }
      }

      schedulePaint()
      scheduleLive()
      // `broadcast: false` = karşı tarafı TAKİP ederken kullanılır; yoksa
      // iki taraf birbirinin sayfa değişimini sonsuza kadar yankılardı.
      if (broadcast) {
        channel?.send?.(CHANNEL_EVENTS.BOARD_PAGE, {
          page: clamped,
          count: pagesRef.current.length,
          by: userId,
          teacher: isTeacher,
        })
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [boardRect, channel, refreshHistoryFlags, schedulePaint, scheduleLive, setView, userId, isTeacher]
  )

  /**
   * ETKİN SAYFA = ekranda en çok yer kaplayan sayfa.
   *
   * Kaydırma sırasında her karede React state'i yazılmaz; yalnız sayfa
   * gerçekten değiştiğinde gösterge ve geri al bayrakları tazelenir.
   * Öğretmende ayrıca öğrenciye SINIRLI SIKLIKTA sayfa odağı bildirilir
   * (her kaydırma karesinde değil — kanal hakkı buna yetmez).
   */
  function etkinSayfaDenetle() {
    const rect = rectRef.current
    if (!rect) return
    const box = dominantPage(layoutRef.current, viewRef.current, rect)
    if (!box || box.index === pageIndexRef.current) return
    pageIndexRef.current = box.index
    setPageIndex(box.index)
    refreshHistoryFlags(box.index)
    if (!isTeacher || !channel?.send) return
    sayfaOdagiBildir(box.index)
  }
  etkinSayfaRef.current = etkinSayfaDenetle

  function etkinSayfayiSabitle(index) {
    pageIndexRef.current = index
    setPageIndex(index)
    if (isTeacher && channel?.send) sayfaOdagiBildir(index)
  }
  sayfaSabitleRef.current = etkinSayfayiSabitle

  const SAYFA_YAYIN_ARALIGI_MS = 400
  function sayfaOdagiBildir(index) {
    const durum = sayfaYayinRef.current
    durum.page = index
    const gonder = () => {
      durum.at = performance.now()
      durum.timer = 0
      channel?.send?.(CHANNEL_EVENTS.BOARD_PAGE, {
        page: durum.page,
        count: pagesRef.current.length,
        by: userId,
        teacher: true,
      })
    }
    const gecen = performance.now() - durum.at
    if (gecen >= SAYFA_YAYIN_ARALIGI_MS) {
      if (durum.timer) window.clearTimeout(durum.timer)
      gonder()
      return
    }
    if (durum.timer) return
    durum.timer = window.setTimeout(gonder, SAYFA_YAYIN_ARALIGI_MS - gecen)
  }

  /**
   * YENİ SAYFA AKIŞIN ALTINA EKLENİR.
   *
   * Defterde olduğu gibi: yeni sayfa belgenin sonuna gelir ve ekran
   * güvenli biçimde oraya kaydırılır. Öğretmen yazmaya devam eder.
   */
  const addPage = useCallback(() => {
    const next = createPage(pagesRef.current.length)
    pagesRef.current = [...pagesRef.current, next]
    setPageCount(pagesRef.current.length)
    yerlesimiKur()
    syncRef.current?.markDirty(next.index)
    goToPage(next.index)
  }, [goToPage, yerlesimiKur])

  /* ================================================================ */
  /*  Nesne ekleme                                                     */
  /* ================================================================ */

  /**
   * NESNE, BAKILAN SAYFAYA DEĞİL AİT OLDUĞU SAYFAYA EKLENİR.
   *
   * Dikey akışta ekranda iki sayfa birden görünebiliyor ve "etkin sayfa"
   * ekranda en çok yer kaplayan sayfadır. Kalem alttaki sayfanın görünen
   * şeridine yazdığında nesne etkin sayfaya eklenseydi yazı komşu sayfaya
   * düşerdi. `page` verilmediğinde etkin sayfa kullanılır (materyalden
   * görsel yerleştirme gibi durumlar).
   */
  const addItem = useCallback(
    (item, { page: hedef, ...options } = {}) => {
      const index = hedef ?? pageIndexRef.current
      const page = pagesRef.current[index]
      if (!page) return
      applyItems(index, [...page.items, item], { previous: page.items, ...options })
    },
    [applyItems]
  )

  /**
   * PDF'İ TAHTAYA AÇAR — dersin asıl çalışma biçimi.
   *
   * Her PDF sayfası, o sayfayı ZEMİN alan bir tahta sayfasına dönüşür.
   * Üstüne kalemle yazılır; silgi belgeye dokunamaz. Veri tabanına yalnız
   * "şu adresin şu sayfası" bilgisi gider, görsel değil.
   *
   * Sayfalar hemen kaydedilir ve karşı tarafa bildirilir; öğrenci aynı
   * belgeyi kendi tarafında çizer.
   */
  const openPdf = useCallback(
    async (url, { replace = true, title } = {}) => {
      if (!url) return { ok: false }
      try {
        const { pages: pdfPages } = await readPdfPages(url)
        if (!pdfPages.length) return { ok: false }

        const startIndex = replace ? 0 : pagesRef.current.length
        const created = pdfPages.map((p, i) =>
          createPage(startIndex + i, { kind: 'pdf', url, page: p.page, aspect: p.aspect, title: title ?? null })
        )

        pagesRef.current = replace ? created : [...pagesRef.current, ...created]
        historyRef.current = new Map()
        setPageCount(pagesRef.current.length)
        yerlesimiKur()

        // Kalıcı kayda hemen yaz: öğrenci ders ortasında katılsa bile
        // belgeyi veri tabanından bulur.
        for (const page of pagesRef.current) syncRef.current?.markDirty(page.index)
        await syncRef.current?.flushNow()

        pageIndexRef.current = startIndex
        setPageIndex(startIndex)
        refreshHistoryFlags(startIndex)
        userAdjustedRef.current = false
        // Belge açıldı: genişliğe sığdır ve ilk sayfanın üstünden başla.
        fitBoard()
        schedulePaint()

        channel?.send?.(CHANNEL_EVENTS.BOARD_PAGE, {
          page: startIndex,
          count: pagesRef.current.length,
          reload: true,
          teacher: isTeacher,
        })
        return { ok: true, count: created.length }
      } catch (err) {
        console.warn('PDF tahtaya açılamadı:', err?.message)
        return { ok: false, error: err }
      }
    },
    [channel, fitBoard, refreshHistoryFlags, schedulePaint, isTeacher, yerlesimiKur]
  )

  const importPdfFile = useCallback(
    async (event) => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (!file) return
      if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
        setImportNotice({ tone: 'error', text: 'Yalnızca PDF dosyası açabilirsin.' })
        return
      }
      setImportingPdf(true)
      setImportNotice({ tone: 'info', text: 'PDF yükleniyor ve sayfalar hazırlanıyor…' })
      try {
        const source = await onImportPdf?.(file)
        if (!source?.url) throw new Error('PDF yüklenemedi.')
        const meaningful = pagesRef.current.some(
          (page) => page.items.length > 0 || page.background?.kind === 'pdf'
        )
        // Boş ilk tahtayı belgeyle değiştir; derste yazılmış bir şey varsa
        // onu kaybetmeden belgeyi sona ekle.
        const result = await openPdf(source.url, {
          title: source.title ?? file.name.replace(/\.pdf$/i, ''),
          replace: !meaningful,
        })
        if (!result?.ok) throw new Error('PDF sayfaları okunamadı.')
        setImportNotice({
          tone: 'success',
          text: `${result.count} sayfa tahtaya açıldı. Kalemle doğrudan üzerine yazabilirsin.`,
        })
        window.setTimeout(() => setImportNotice(null), 5000)
      } catch (error) {
        setImportNotice({ tone: 'error', text: error?.message || 'PDF açılamadı. Bağlantını kontrol edip tekrar dene.' })
      } finally {
        setImportingPdf(false)
      }
    },
    [onImportPdf, openPdf]
  )

  /** Materyalden veya dosyadan tahtaya görsel yerleştirir. */
  const placeImage = useCallback(
    (url, title) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        const size = pageSize(pagesRef.current[pageIndexRef.current])
        const maxW = size.w * 0.62
        const maxH = size.h * 0.72
        const ratio = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1)
        const w = Math.round(img.naturalWidth * ratio)
        const h = Math.round(img.naturalHeight * ratio)
        addItem(makeImageItem({ url, title, userId, x: 60, y: 70, w, h }))
      }
      img.onerror = () => {
        // Boyut okunamadıysa makul bir kutu kullan; öğretmen elle
        // silebilir. Sessizce hiçbir şey yapmamak daha kötü.
        addItem(makeImageItem({ url, title, userId, x: 60, y: 70, w: 800, h: 600 }))
      }
      resolveProtectedQuestionMedia(url).then((authorizedUrl) => {
        if (authorizedUrl) img.src = authorizedUrl
        else img.onerror()
      })
    },
    [addItem, userId]
  )

  /* ================================================================ */
  /*  İşaretçi olayları                                                */
  /* ================================================================ */

  /**
   * Teşhis sayacı. Kapalıyken hiçbir iş yapmaz; açıkken sayımlar bir
   * referansta birikir ve saniyede birkaç kez ekrana yansır — her olayda
   * arayüzü yeniden çizmek çizimin kendisini yavaşlatırdı.
   */
  /**
   * OLAY KAYDI — kalemin gönderdiği her sinyal ve tahtanın verdiği karar.
   *
   * Kalemle hızlı yazarken çizginin neden oluşmadığını cihazın kendisinde
   * görebilmek için var. Kapalıyken hiçbir iş yapmaz. Açıkken son satırlar
   * tahtanın üstünde görünür; ekran görüntüsü tek başına yeterli veridir.
   */
  function kayit(satir) {
    if (!teshisRef.current) return
    const liste = kayitRef.current
    liste.push(satir)
    if (liste.length > 26) liste.shift()
  }

  function teshisSay(alan, ek) {
    const sayac = teshisRef.current
    if (!sayac) return
    sayac[alan] = (sayac[alan] ?? 0) + 1
    if (ek) Object.assign(sayac, ek)
    sayac.cizgi = activeRef.current ? 1 : 0
    sayac.nokta = activeRef.current ? activeRef.current.p.length / 3 : 0
  }

  function beginErase(point) {
    drawPageRef.current = point.page ?? drawPageRef.current
    eraseRef.current = {
      page: drawPageRef.current,
      x: point.x,
      y: point.y,
      r: spec.eraser / viewRef.current.scale,
      removed: new Set(),
      before: drawPage().items,
      changed: false,
    }
    // Not uygulamalarındaki gibi tek dokunuş da siler; hareket beklenmez.
    continueErase(point)
  }

  function continueErase(point) {
    const state = eraseRef.current
    if (!state) return
    /**
     * SİLGİ SAYFA SINIRINI GEÇEBİLİR.
     *
     * Belge akışında parmak bir sayfadan diğerine kayabiliyor. Koordinat
     * her sayfanın KENDİ uzayında olduğu için, sayfa değiştiğinde eski
     * sayfadaki silme işlemi kapatılıp yenisi açılır — yoksa silgi
     * komşu sayfanın yanlış yerine vururdu.
     */
    if (point.page != null && point.page !== state.page) {
      endErase()
      beginErase(point)
      return
    }
    state.x = point.x
    state.y = point.y
    const page = drawPage()
    const survivors = []
    let changed = false
    for (const item of page.items) {
      if (eraserMode === 'partial' && item.kind === 'stroke') {
        const parts = eraseStrokeParts(item, point.x, point.y, state.r, userId)
        if (parts.length !== 1 || parts[0] !== item) changed = true
        survivors.push(...parts)
      } else if (itemHitsEraser(item, point.x, point.y, state.r)) {
        state.removed.add(item.id)
        changed = true
      } else {
        survivors.push(item)
      }
    }
    if (changed) {
      state.changed = true
      page.items = survivors
      schedulePaint()
    }
    scheduleLive()
  }

  function endErase() {
    const state = eraseRef.current
    eraseRef.current = null
    scheduleLive()
    if (!state || !state.changed) return
    applyItems(state.page, pagesRef.current[state.page]?.items ?? [], { previous: state.before })
  }

  function beginStroke(point, pressure) {
    // Çizgi, kalemin İLK değdiği sayfaya aittir; sonradan komşu sayfaya
    // taşsa bile aynı nesnede kalır ve doğru sayfaya kaydedilir.
    if (point.page != null) drawPageRef.current = point.page
    const active = beginStrokeItem({
      tool: toolRef.current,
      color: colorRef.current,
      width:
        (toolRef.current === BOARD_TOOLS.HIGHLIGHT ? spec.highlight : spec.pen) / viewRef.current.scale,
      userId,
    })
    appendStrokePoint(active, point.x, point.y, pressure)
    active._smoothPressure = pressure
    activeRef.current = active
    lastSentRef.current = 0
    paintLiveNow()
  }

  function continueStroke(point, pressure) {
    const active = activeRef.current
    if (!active) return
    if (!shouldAcceptSample(active.p, point.x, point.y, MIN_SAMPLE_PX / viewRef.current.scale)) return
    // Apple Pencil basıncı milisaniyelik sıçramalar yapabilir. Düşük
    // gecikmeli yumuşatma, harf kenarlarındaki titreşimi azaltır fakat
    // kalemin doğal incelip kalınlaşmasını korur.
    const smoothed = smoothPressure(active._smoothPressure, pressure)
    active._smoothPressure = smoothed
    // İptal sonrası "hâlâ yazıyor mu?" kontrolü bu damgayı okur.
    active._sonHareket = performance.now()
    appendStrokePoint(active, point.x, point.y, smoothed)
    scheduleLive()

    // Karşı tarafa YALNIZCA yeni noktaları gönder — tüm çizgiyi değil.
    const now = performance.now()
    if (channel?.send && now - (active._lastSend ?? 0) > LIVE_POINT_INTERVAL_MS) {
      active._lastSend = now
      const offset = lastSentRef.current
      const points = active.p.slice(offset)
      lastSentRef.current = active.p.length
      channel.send(CHANNEL_EVENTS.BOARD_STROKE, {
        phase: 'draw',
        page: drawPageRef.current,
        id: active.id,
        t: active.t,
        c: active.c,
        w: active.w,
        /**
         * BU ALAN `from` OLAMAZ.
         *
         * Kanal sarmalayıcısı her yayına gönderen CİHAZIN kimliğini
         * `from` alanıyla ekliyor ve buradaki sayısal ofseti eziyordu.
         * Alıcı taraf ofset yerine bir metin görünce hiçbir noktayı
         * eklemiyor, karşı taraf çizgiyi ancak kalem kaldırıldığında
         * görüyordu — canlı çizim eşitlemesi baştan sona ölüydü.
         */
        off: offset,
        pts: points,
        by: userId,
      })
    }
  }

  /**
   * @param {{x:number,y:number}|null} kalkis  Kalemin ekrandan AYRILDIĞI nokta.
   */
  function endStroke(kalkis = null) {
    const islemBaslangici = performance.now()
    const active = activeRef.current
    activeRef.current = null
    if (!active) return

    /**
     * KALEMİN KALKTIĞI NOKTA ÇİZGİYE DAHİLDİR.
     *
     * `pointerup` olayı, son `pointermove` örneğinden birkaç piksel
     * ötede gelebiliyor — hızlı yazarken bu mesafe bir harfin kuyruğu
     * kadar oluyordu. Kalkış noktası eklenmediği için "l", "t", "i"
     * gibi harflerin bitişi kırpık çıkıyordu.
     */
    if (kalkis && shouldAppendLiftPoint(active.p, kalkis.x, kalkis.y)) {
      appendStrokePoint(active, kalkis.x, kalkis.y, active._smoothPressure ?? DEFAULT_PRESSURE)
    }

    if (active.p.length < 3) {
      scheduleLive()
      return
    }
    // Kalem hiç basınç bildirmediyse iz görünür kalınlığa çekilir.
    boostFaintStroke(active)
    let enDusukBasinc = 1
    let enYuksekBasinc = 0
    for (let i = 2; i < active.p.length; i += 3) {
      enDusukBasinc = Math.min(enDusukBasinc, active.p[i])
      enYuksekBasinc = Math.max(enYuksekBasinc, active.p[i])
    }
    delete active._lastSend
    delete active._smoothPressure
    delete active._sonHareket
    finishStrokeItem(active, SIMPLIFY_TOLERANCE / viewRef.current.scale)
    /**
     * BİTEN ÇİZGİ KANALA TEK KEZ GİRER.
     *
     * `addItem` kendi başına bir "sayfa değişti" yayını da yapıyordu;
     * hemen altındaki "çizgi bitti" yayınıyla birlikte her çizgi kanala
     * İKİ KEZ gidiyordu. Anlık kanalın saniyelik mesaj hakkı sınırlı:
     * gereksiz ikinci mesaj, hızlı yazarken haktan taşıp bağlantının
     * kopmasına ve "Yeniden bağlanılıyor" uyarısına yol açıyordu.
     */
    addItem(active, { broadcast: false, stamp: active, page: drawPageRef.current })
    const islemSuresi = performance.now() - islemBaslangici
    teshisSay('bitti', {
      sayfada: drawPage().items.length,
      islem: `${islemSuresi.toFixed(1)} ms`,
      basinc: `${enDusukBasinc.toFixed(2)}–${enYuksekBasinc.toFixed(2)}`,
    })
    kayit(
      `  ● BİTTİ #${teshisRef.current?.bitti ?? '—'} · ${active.p.length / 3} nokta · ${islemSuresi.toFixed(1)}ms`
    )
    paintLiveNow()
    channel?.send?.(CHANNEL_EVENTS.BOARD_STROKE, {
      phase: 'end',
      page: drawPageRef.current,
      item: active,
      by: userId,
    })
  }

  function beginShape(point) {
    if (point.page != null) drawPageRef.current = point.page
    shapeRef.current = makeShapeItem({
      shape: toolRef.current,
      x1: point.x,
      y1: point.y,
      x2: point.x,
      y2: point.y,
      color: colorRef.current,
      width: spec.pen / viewRef.current.scale,
      userId,
    })
    scheduleLive()
  }

  function continueShape(point) {
    if (!shapeRef.current) return
    shapeRef.current.x2 = point.x
    shapeRef.current.y2 = point.y
    scheduleLive()
  }

  function endShape() {
    const shape = shapeRef.current
    shapeRef.current = null
    scheduleLive()
    if (!shape) return
    if (Math.hypot(shape.x2 - shape.x1, shape.y2 - shape.y1) < 4) return
    addItem(shape, { page: drawPageRef.current })
  }

  function selectionBounds() {
    const ids = selectionRef.current
    const sayfa = pagesRef.current[selectionPageRef.current]
    if (!sayfa) return null
    const boxes = sayfa.items.map((item) => (ids.has(item.id) ? itemBounds(item) : null)).filter(Boolean)
    if (!boxes.length) return null
    const x = Math.min(...boxes.map((box) => box.x))
    const y = Math.min(...boxes.map((box) => box.y))
    const right = Math.max(...boxes.map((box) => box.x + box.w))
    const bottom = Math.max(...boxes.map((box) => box.y + box.h))
    return { x, y, w: right - x, h: bottom - y }
  }

  function beginLasso(point) {
    const box = selectionBounds()
    const pad = 18 / viewRef.current.scale
    const ayniSayfa = point.page == null || point.page === selectionPageRef.current
    const insideSelection =
      ayniSayfa &&
      box && point.x >= box.x - pad && point.x <= box.x + box.w + pad && point.y >= box.y - pad && point.y <= box.y + box.h + pad
    if (insideSelection) {
      drawPageRef.current = selectionPageRef.current
      lassoRef.current = {
        moving: true,
        page: selectionPageRef.current,
        start: point,
        before: pagesRef.current[selectionPageRef.current].items,
      }
    } else {
      if (point.page != null) drawPageRef.current = point.page
      selectionPageRef.current = drawPageRef.current
      selectionRef.current = new Set()
      setSelectionIds([])
      lassoRef.current = { moving: false, page: drawPageRef.current, points: [point] }
    }
    scheduleLive()
  }

  function continueLasso(point) {
    const lasso = lassoRef.current
    if (!lasso) return
    if (lasso.moving) {
      const dx = point.x - lasso.start.x
      const dy = point.y - lasso.start.y
      const ids = selectionRef.current
      const sayfa = pagesRef.current[lasso.page]
      if (sayfa) sayfa.items = lasso.before.map((item) => (ids.has(item.id) ? translateItem(item, dx, dy) : item))
      schedulePaint()
    } else {
      const previous = lasso.points[lasso.points.length - 1]
      if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) > 2 / viewRef.current.scale) {
        lasso.points.push(point)
      }
    }
    scheduleLive()
  }

  function endLasso() {
    const lasso = lassoRef.current
    lassoRef.current = null
    if (!lasso) return
    const sayfa = pagesRef.current[lasso.page]
    if (!sayfa) return
    if (lasso.moving) {
      applyItems(lasso.page, sayfa.items, { previous: lasso.before })
    } else {
      const selected = itemsInsideLasso(sayfa.items, lasso.points ?? [])
      const ids = selected.map((item) => item.id)
      selectionPageRef.current = lasso.page
      selectionRef.current = new Set(ids)
      setSelectionIds(ids)
    }
    scheduleLive()
  }

  const deleteSelection = useCallback(() => {
    const ids = selectionRef.current
    if (!ids.size) return
    const index = selectionPageRef.current
    const page = pagesRef.current[index]
    if (!page) return
    applyItems(index, page.items.filter((item) => !ids.has(item.id)), { previous: page.items })
    selectionRef.current = new Set()
    setSelectionIds([])
    scheduleLive()
  }, [applyItems, scheduleLive])

  const duplicateSelection = useCallback(() => {
    const ids = selectionRef.current
    if (!ids.size) return
    const index = selectionPageRef.current
    const page = pagesRef.current[index]
    if (!page) return
    const copies = duplicateItems(page.items, ids, userId, 28 / viewRef.current.scale)
    applyItems(index, [...page.items, ...copies], { previous: page.items })
    const nextIds = copies.map((item) => item.id)
    selectionRef.current = new Set(nextIds)
    setSelectionIds(nextIds)
    scheduleLive()
  }, [applyItems, scheduleLive, userId])

  /**
   * BASINCI TEK BİR YERDEN OKU.
   *
   * Apple Pencil çizginin İLK ve SON örneğinde çoğu zaman 0 basınç
   * bildiriyor. Eski kod bu değeri 0.5'e çeviriyordu: çizginin başı ve
   * sonu birden kalınlaşıyor, kısa harflerde bütün çizgi tek kalın leke
   * gibi görünüyordu. Artık başlangıç ince, bitiş ise son geçerli
   * basıncı sürdürür — hiçbir nokta basınç yüzünden atılmaz.
   */
  function okuBasinc(e, tur = e.pointerType) {
    const deger = normalizePressure(e.pressure, {
      pointerType: tur,
      previous: sonBasincRef.current,
      enabled: pressureEnabled,
    })
    if (tur === 'pen') sonBasincRef.current = deger
    return deger
  }

  /** Apple Pencil'in Touch nesnesindeki basıncı mevcut kalem kuralına uyarlar. */
  function okuIosBasinc(touch) {
    const deger = normalizePressure(rawIosTouchPressure(touch), {
      pointerType: 'pen',
      previous: sonBasincRef.current,
      enabled: pressureEnabled,
    })
    sonBasincRef.current = deger
    return deger
  }

  /**
   * iPadOS APPLE PENCIL — DOĞRUDAN TOUCH EVENTS MOTORU
   *
   * Burada React'in sentetik olayı ya da Pointer Events kullanılmaz.
   * Laboratuvar A/B testinde akıcı çalışan yol aynen mevcut tahta
   * komutlarına bağlanır. Parmak teması seçilmez; mevcut parmakla
   * kaydırma/yakınlaştırma davranışı Pointer yolunda kalır.
   */
  /**
   * TAHTANIN ÜSTÜNDE YÜZEN ARAYÜZ ÇİZİM BAŞLATMAZ.
   *
   * Kamera kutusu ve metin girişi tuvalin İÇİNE basılıyor (sahnenin
   * köşesine konsa araç çubuğunu örterdi). Onlara dokunmak tahtaya
   * çizgi atmamalı.
   */
  function ustKatmanMi(target) {
    return target instanceof Element && Boolean(target.closest('[data-tahta-ustu]'))
  }

  function handleIosTouchStart(event) {
    if (!iosTouchInput || activeTouchIdRef.current !== null) return
    if (ustKatmanMi(event.target)) return
    const touch = findIosStylusTouch(event.changedTouches)
    if (!touch) return
    if (event.cancelable) event.preventDefault()

    // Önceki temasın bitiş olayı sistem tarafından kaybedildiyse yeni
    // Pencil inişi onu ezmez; normal biçimde kapatıp ayrı bir iz açar.
    if (eraseRef.current) endErase()
    else if (lassoRef.current) endLasso()
    else if (shapeRef.current) endShape()
    else if (activeRef.current) endStroke(null)

    iptalSurdurRef.current = null
    window.clearTimeout(iptalZamanRef.current)

    const secim = window.getSelection?.()
    if (secim && !secim.isCollapsed) secim.removeAllRanges()

    const sahip = `ios-touch:${touch.identifier}`
    activeTouchIdRef.current = touch.identifier
    activePointerIdRef.current = sahip
    penDownRef.current = true
    pinchRef.current = null
    if (panRef.current?.type === 'touch') panRef.current = null
    for (const [id, tracked] of pointersRef.current) {
      if (tracked.type === 'touch') pointersRef.current.delete(id)
    }

    const hamBasinc = rawIosTouchPressure(touch)
    const tur = iosTouchKind(touch)
    teshisSay('indi', {
      tur: `ios-touch ${tur} p:${hamBasinc.toFixed(2)}`,
      baslangic: 'kapsayıcı · doğrudan',
      giris: 'iOS Touch',
      yakalama: 'gerekmiyor',
    })
    kayit(`▼ İNDİ ios-touch ${tur} id:${touch.identifier} p:${hamBasinc.toFixed(2)}`)

    const activeTool = toolRef.current
    if (activeTool === BOARD_TOOLS.PAN) {
      panBaslat(touch.clientX, touch.clientY, 'ios-touch', sahip)
      return
    }
    // Kalem yazmaya başlıyor: süren kaydırma anında durur, yoksa sayfa
    // kalemin altından kayar ve çizgi eğri çıkardı.
    durdurKaydirma()

    if (!canEdit) return

    const point = toBoard(touch.clientX, touch.clientY)
    sonBasincRef.current = null
    const pressure = okuIosBasinc(touch)
    kayit(`  ✔ ÇİZGİ BAŞLADI (${activeTool}) iOS Touch id:${touch.identifier}`)
    if (activeTool === BOARD_TOOLS.ERASER) beginErase(point)
    else if (activeTool === BOARD_TOOLS.LASSO) beginLasso(point)
    else if (activeTool === BOARD_TOOLS.TEXT) {
      drawPageRef.current = point.page ?? drawPageRef.current
      setTextDraft({
        x: point.x,
        y: point.y,
        page: drawPageRef.current,
        clientX: touch.clientX,
        clientY: touch.clientY,
        value: '',
      })
    } else if (isShapeTool(activeTool)) beginShape(point)
    else beginStroke(point, pressure)
  }

  function handleIosTouchMove(event) {
    if (!iosTouchInput || activeTouchIdRef.current === null) return
    const touch = findTouchById(event.changedTouches, activeTouchIdRef.current)
    if (!touch) return
    if (event.cancelable) event.preventDefault()

    teshisSay('hareket', {
      tur: `ios-touch move p:${rawIosTouchPressure(touch).toFixed(2)}`,
      giris: 'iOS Touch',
    })

    if (panRef.current?.type === 'ios-touch') {
      panSurdur(touch.clientX, touch.clientY)
      return
    }

    if (!canEdit) return
    if (eraseRef.current) continueErase(toBoard(touch.clientX, touch.clientY))
    else if (lassoRef.current) continueLasso(toActivePage(touch.clientX, touch.clientY))
    else if (shapeRef.current) continueShape(toActivePage(touch.clientX, touch.clientY))
    else if (activeRef.current) {
      continueStroke(toActivePage(touch.clientX, touch.clientY), okuIosBasinc(touch))
      paintLiveNow()
    }
  }

  function handleIosTouchEnd(event) {
    if (!iosTouchInput || activeTouchIdRef.current === null) return
    const touchId = activeTouchIdRef.current
    const touch = findTouchById(event.changedTouches, touchId)
    if (!touch && findTouchById(event.touches, touchId)) return
    if (event.cancelable) event.preventDefault()

    const iptalMi = event.type === 'touchcancel'
    teshisSay(iptalMi ? 'iptal' : 'kalkti', {
      tur: `ios-touch ${event.type}`,
      giris: 'iOS Touch',
    })
    kayit(`▲ ${iptalMi ? 'İPTAL' : 'KALKTI'} ios-touch id:${touchId}`)

    activeTouchIdRef.current = null
    activePointerIdRef.current = null
    penDownRef.current = false
    palmGuardRef.current = performance.now()
    iptalSurdurRef.current = null
    window.clearTimeout(iptalZamanRef.current)
    for (const [id, tracked] of pointersRef.current) {
      if (tracked.type === 'touch') pointersRef.current.delete(id)
    }

    if (panRef.current?.type === 'ios-touch') {
      panBitir()
      return
    }

    if (eraseRef.current) endErase()
    else if (lassoRef.current) endLasso()
    else if (shapeRef.current) endShape()
    else if (activeRef.current) {
      // Touch Events yolunda iptal de eldeki tüm örnekleri hemen
      // tamamlar. Pointer yolundaki askı/bekleme hilesine gerek yoktur.
      endStroke(touch ? toActivePage(touch.clientX, touch.clientY) : null)
    }
  }

  function handlePointerDown(e) {
    // iPad'de Pencil'in sahibi doğrudan Touch motorudur. Aynı fiziksel
    // temasın ardından gelen uyumluluk Pointer olayı ikinci kez işlenmez.
    if (iosTouchInput && (e.pointerType === 'pen' || activeTouchIdRef.current !== null)) {
      if (e.cancelable) e.preventDefault()
      return
    }
    const wrap = wrapRef.current
    if (!wrap) return
    if (ustKatmanMi(e.target)) return
    teshisSay('indi', { tur: `${e.pointerType} b:${e.buttons} p:${(e.pressure ?? 0).toFixed(2)}` })
    kayit(`▼ İNDİ ${e.pointerType} id:${e.pointerId} b:${e.buttons} p:${(e.pressure ?? 0).toFixed(2)}`)

    /**
     * SİSTEM ÇİZİMİ KESTİYSE AYNI ÇİZGİYE DEVAM ET.
     *
     * iPad kalem ekrandan kalkmadığı hâlde çizimi iptal edip hemen yeni
     * bir çizim başlatabiliyor. Bu durumda tahta her seferinde YENİ bir
     * çizgi açtığı için ekranda birkaç piksellik kopuk parçalar kalıyordu.
     * İptalden hemen sonra, aynı yerin yakınına inen kalem eski çizgiyi
     * sürdürür.
     */
    const surdur = iptalSurdurRef.current
    if (surdur && e.pointerType === 'pen' && activeRef.current && activeRef.current === surdur.item) {
      const nokta = toActivePage(e.clientX, e.clientY)
      const n = surdur.item.p.length
      const uzaklik = Math.hypot(nokta.x - surdur.item.p[n - 3], nokta.y - surdur.item.p[n - 2])
      if (
        performance.now() - surdur.at < KESINTI_SURESI_MS &&
        uzaklik < KESINTI_MESAFE_PX / viewRef.current.scale
      ) {
        kayit('  ↻ ESKİ ÇİZGİYE DEVAM (kesinti sürdürüldü)')
        iptalSurdurRef.current = null
        window.clearTimeout(iptalZamanRef.current)
        activePointerIdRef.current = e.pointerId
        penDownRef.current = true
        pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType })
        continueStroke(nokta, okuBasinc(e))
        if (e.cancelable) e.preventDefault()
        return
      }
      /**
       * Uzağa inildi: askıdaki çizgi normal biçimde kapansın.
       *
       * Buraya KALKIŞ NOKTASI GEÇİLMEZ. `nokta` kalemin YENİDEN indiği
       * yerdir, eski çizginin bittiği yer değil. Geçilseydi eski
       * çizginin sonuna, yeni harfin başladığı yere kadar uzanan bir
       * birleştirme çizgisi eklenirdi.
       */
      iptalSurdurRef.current = null
      window.clearTimeout(iptalZamanRef.current)
      activePointerIdRef.current = null
      endStroke(null)
    }

    /**
     * YENİ KALEM TEMASI, ÖNCEKİ TEMASTAN KALAN ÇİZGİYİ DEVRALMAZ.
     *
     * Apple Pencil hover desteklediği için art arda temaslarda aynı
     * `pointerId` değerini kullanabiliyor. Önceki temastan `pointerup` /
     * `pointercancel` kaçmışsa açık çizgiyi burada kapatmadan yeni
     * çizgiye başlamak `activeRef`'i ezer ve ilk çizgiyi kaybettirir.
     *
     * Askıdaki sistem iptali yukarıda ayrıca ele alındı. Buraya kalan
     * açık çizgi gerçekten eski temasa aittir; yeni temas için bekleme
     * koymadan bitirilir.
     */
    if (e.pointerType === 'pen' && activeRef.current) {
      kayit('  ■ ESKİ TEMAS KAPATILDI — yeni kalem inişi ayrı çizgi')
      activePointerIdRef.current = null
      iptalSurdurRef.current = null
      window.clearTimeout(iptalZamanRef.current)
      endStroke(null)
    }

    /**
     * ═════════════════════════════════════════════════════════════
     * KALEM HER ŞEYDEN ÖNCE GELİR — iPad'de yazamamanın sebebi buydu
     * ═════════════════════════════════════════════════════════════
     * Kalemle yazarken avuç kaçınılmaz olarak ekrana dayanır ve iPad
     * avucu ÇOĞU ZAMAN İKİ AYRI DOKUNUŞ olarak bildirir. Eski sırada
     * avuç dokunuşları önce haritaya yazılıyor, "iki parmak" sayılıp
     * tahtayı yakınlaştırma kipine sokuyordu. Yakınlaştırma kipi
     * açıkken kalemden gelen bütün hareketler yok sayıldığı için
     * Apple Pencil ile TEK BİR ÇİZGİ BİLE atılamıyordu.
     *
     * Artık kalem ekrana değdiği anda bekleyen dokunuşlar silinir,
     * yakınlaştırma ve kaydırma iptal edilir. Kalem varken avuç yok.
     */
    if (e.pointerType === 'pen') {
      /**
       * AÇIK METİN SEÇME MENÜSÜNÜ DAĞIT.
       *
       * iPadOS, hızlı kalem dokunuşlarını çift dokunuş sanıp
       * "Kopyala / Araştır / Çeviri" çubuğunu açabiliyor. Çubuk
       * açıkken kalemin bir sonraki hareketi tahtaya ulaşmıyor ve
       * yazı yarıda kesiliyordu. Kalem her indiğinde varsa seçim
       * temizlenir; çubuk da onunla birlikte kapanır.
       */
      const secim = window.getSelection?.()
      if (secim && !secim.isCollapsed) secim.removeAllRanges()

      penDownRef.current = true
      pinchRef.current = null
      if (panRef.current?.type === 'touch') panRef.current = null
      for (const [id, tracked] of pointersRef.current) {
        if (tracked.type === 'touch') pointersRef.current.delete(id)
      }
    }

    // Avuç reddi: kalem ekrandayken (ya da kalkalı çok olmamışken) dokunma
    // HARİTAYA BİLE GİRMEZ — girseydi az sonraki "iki parmak" sayımına
    // dahil olur ve yakınlaştırmayı yeniden tetiklerdi.
    if (e.pointerType === 'touch' && (penDownRef.current || performance.now() - palmGuardRef.current < PALM_GUARD_MS)) {
      kayit('  ✗ avuç reddedildi')
      return
    }

    /**
     * iOS'UN VARSAYILAN DAVRANIŞI KESİLİR.
     *
     * `touch-action: none` yalnızca kaydırmayı durdurur; Safari'nin
     * metin seçme ve büyüteç davranışını durdurmaz. Kalem ekranda bir
     * an sabit kaldığında Safari seçim kipine geçip çizimi `pointercancel`
     * ile yarıda kesiyordu. Metin kutusu ve düğmeler bunun dışında.
     */
    if (e.cancelable && !(e.target instanceof HTMLElement && e.target.closest('textarea, input, button'))) {
      e.preventDefault()
    }

    // Yakalama başarısız olabilir (işaretçi artık etkin değilse tarayıcı
    // hata atar). Hata yakalanmazsa buradan sonraki HİÇBİR satır çalışmaz
    // ve çizim sessizce başlamaz.
    try {
      wrap.setPointerCapture?.(e.pointerId)
    } catch {
      /* yakalama olmadan da çizim çalışır */
    }
    if (teshisRef.current) {
      const hedef = e.target === wrap ? 'kapsayıcı' : (e.target?.tagName?.toLowerCase?.() ?? '?')
      const yakalandi = wrap.hasPointerCapture?.(e.pointerId) ? 'yakalandı' : 'yakalanmadı'
      teshisRef.current.baslangic = `${hedef} · ${yakalandi}`
    }
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType })

    // İki parmak → yakınlaştır/kaydır. Kalem ekrandayken ASLA.
    const touches = [...pointersRef.current.values()].filter((p) => p.type === 'touch')
    if (touches.length === 2 && !penDownRef.current) {
      kayit('  ✗ İKİ PARMAK → yakınlaştırma kipi')
      durdurKaydirma()
      activeRef.current = null
      shapeRef.current = null
      lassoRef.current = null
      panRef.current = null
      const [a, b] = touches
      userAdjustedRef.current = true
      pinchRef.current = {
        distance: Math.hypot(a.x - b.x, a.y - b.y),
        center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        view: { ...viewRef.current },
      }
      return
    }

    const activeTool = toolRef.current
    const panning =
      activeTool === BOARD_TOOLS.PAN ||
      e.button === 1 ||
      (e.pointerType === 'touch' && !fingerDraw)

    if (panning) {
      kayit(`  ✗ KAYDIRMA kipi (${e.pointerType})`)
      // Kaydırmayı KİM başlattı: kalem indiğinde yalnızca dokunmayla
      // açılmış kaydırma iptal edilir, kalemle "el" aracı kullanmak
      // çalışmaya devam eder.
      panBaslat(e.clientX, e.clientY, e.pointerType, e.pointerId)
      return
    }

    // Çizim başlıyor: süren ivmeli kaydırma hemen durur.
    durdurKaydirma()

    if (!canEdit) return

    const point = toBoard(e.clientX, e.clientY)
    // Yeni çizgi: önceki çizginin basınç hatırası taşınmaz, aksi hâlde
    // yeni harf bir öncekinin kalınlığıyla başlardı.
    sonBasincRef.current = null
    const pressure = okuBasinc(e)

    activePointerIdRef.current = e.pointerId
    kayit(`  ✔ ÇİZGİ BAŞLADI (${activeTool}) id:${e.pointerId}`)
    if (activeTool === BOARD_TOOLS.ERASER) beginErase(point)
    else if (activeTool === BOARD_TOOLS.LASSO) beginLasso(point)
    else if (activeTool === BOARD_TOOLS.TEXT) {
      drawPageRef.current = point.page ?? drawPageRef.current
      setTextDraft({ x: point.x, y: point.y, page: drawPageRef.current, clientX: e.clientX, clientY: e.clientY, value: '' })
    } else if (isShapeTool(activeTool)) beginShape(point)
    else beginStroke(point, pressure)
  }

  function handlePointerMove(e) {
    if (iosTouchInput && (e.pointerType === 'pen' || activeTouchIdRef.current !== null)) {
      if (e.cancelable) e.preventDefault()
      return
    }
    teshisSay('hareket')
    /**
     * HAVADA GEZEN KALEM ÇİZMEZ.
     *
     * Apple Pencil ekrana değmeden de hareket olayı üretir (hover).
     * Bunlar hiçbir şey yapmamalı; aşağıdaki hesapların hepsi boşuna
     * çalışırdı.
     */
    if (
      e.pointerType === 'pen' &&
      e.buttons === 0 &&
      // `buttons` TEK BAŞINA YETMİYOR: Safari, kalem ekrana basılıyken
      // de 0 bildirebiliyor. Basınç varsa kalem havada değil, ekrandadır.
      !(e.pressure > 0) &&
      !activeRef.current &&
      !shapeRef.current &&
      !eraseRef.current
    ) {
      return
    }

    // Kalem indiyse avuçtan açılmış yakınlaştırma/kaydırma kipi biter.
    // `buttons` bilgisine tek başına güvenilmez: bazı tarayıcılar kalem
    // çizerken de 0 bildiriyor. Devam eden bir çizgi varsa kalem inmiştir.
    if (e.pointerType === 'pen' && (e.buttons !== 0 || activeRef.current)) {
      pinchRef.current = null
      if (panRef.current?.type === 'touch') panRef.current = null
    }

    const tracked = pointersRef.current.get(e.pointerId)
    if (tracked) {
      tracked.x = e.clientX
      tracked.y = e.clientY
    }

    if (pinchRef.current) {
      const touches = [...pointersRef.current.values()].filter((p) => p.type === 'touch')
      if (touches.length < 2) return
      const [a, b] = touches
      const distance = Math.hypot(a.x - b.x, a.y - b.y)
      const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      const start = pinchRef.current
      const k = distance / (start.distance || 1)
      const rect = boardRect()
      const px = start.center.x - rect.left
      const py = start.center.y - rect.top
      setView({
        scale: start.view.scale * k,
        tx: px - (px - start.view.tx) * k + (center.x - start.center.x),
        ty: py - (py - start.view.ty) * k + (center.y - start.center.y),
      })
      return
    }

    if (panRef.current) {
      panSurdur(e.clientX, e.clientY)
      return
    }

    if (e.pointerType === 'touch' && penDownRef.current) return
    if (!canEdit) { kayit('  ✗ düzenleme kapalı'); return }

    const point = toBoard(e.clientX, e.clientY)

    // Kalemin ekrana GERÇEKTEN değdiğine dair kanıt. `buttons` tek başına
    // güvenilmez, basınç tek başına güvenilmez; ikisinden biri yeter.
    const kalemDeger = e.pointerType === 'pen' && (e.buttons !== 0 || e.pressure > 0)
    const askidaMi = Boolean(activeRef.current) && iptalSurdurRef.current?.item === activeRef.current

    /**
     * ASKIDAKİ ÇİZGİYE BAŞKASI YAZAMAZ.
     *
     * Sistem çizimi iptal ettiğinde çizgi bir süre açık bekliyor. Bu
     * sırada gelen HER hareket ona ekleniyordu:
     *   - kalem ekrandan kalkıp havada gezerken (basınç yok) çizgi
     *     kalemi takip ediyor, tahtaya alakasız çizgiler atılıyordu,
     *   - ekrandaki avuç kendi hareketini aynı çizgiye yazıyordu.
     * Artık askıdaki çizgiyi yalnızca ekrana değdiği KANITLANMIŞ kalem
     * sürdürebilir.
     */
    if (askidaMi && !kalemDeger) { kayit(`  ✗ askıda+temas yok (${e.pointerType} b:${e.buttons} p:${(e.pressure ?? 0).toFixed(2)})`); return }

    /**
     * Askıdaki çizgi dururken BAŞKA bir işaretçi gerçekten yazmaya
     * başladıysa (Safari yeni dokunuşun `pointerdown`ını düşürmüş
     * olabilir), eskisi kapanır ve yeni çizgi aşağıdaki emniyet ağında
     * açılır. Eskiden bu durumda yeni çizgi hiç oluşmuyordu.
     */
    if (askidaMi && activePointerIdRef.current != null && e.pointerId !== activePointerIdRef.current) {
      iptalSurdurRef.current = null
      window.clearTimeout(iptalZamanRef.current)
      activePointerIdRef.current = null
      endStroke(null)
    }

    /**
     * DEVAM EDEN BİR ÇİZİMİ YALNIZ KENDİ İŞARETÇİSİ SÜRDÜRÜR.
     *
     * Avuç ya da ikinci parmak, kalemin çizgisine nokta ekleyemez.
     */
    if (
      activePointerIdRef.current != null &&
      e.pointerId !== activePointerIdRef.current &&
      (activeRef.current || shapeRef.current || eraseRef.current || lassoRef.current)
    ) {
      kayit(`  ✗ başka işaretçi (gelen:${e.pointerId} sahip:${activePointerIdRef.current})`)
      return
    }

    /**
     * ═══════════════════════════════════════════════════════════════
     * EMNİYET AĞI — KALEM EKRANDA HAREKET EDİYORSA ÇİZGİ MUTLAKA BAŞLAR
     * ═══════════════════════════════════════════════════════════════
     * Şikâyet tam olarak şuydu: kalem kaldırılıp yeniden dokundurulup
     * HEMEN hızlı hareket edildiğinde çizgi hiç oluşmuyor.
     *
     * Sebebi, "çizgi ancak `pointerdown` ile başlar" varsayımıydı.
     * Safari bu varsayımı birkaç şekilde bozuyor:
     *   - hızlı ardışık dokunuşlarda `pointerdown` geç geliyor ya da
     *     sistem hareketi sanılıp iptal ediliyor,
     *   - iptalden sonra kalem ekranda kaldığı hâlde açık çizgi
     *     kalmıyor.
     * Bu durumlarda ekrana sürülen kalem hiçbir iz bırakmıyordu:
     * hareket olayları geliyor ama yazacak bir çizgi yok.
     *
     * Artık varsayım şu: KALEM EKRANDAYSA VE HAREKET EDİYORSA YAZIYOR
     * demektir. Açık çizgi yoksa burada açılır. Hangi olayın kaybolduğu
     * önemli değil; iz kaybolmuyor.
     */
    const cizenArac = toolRef.current === BOARD_TOOLS.PEN || toolRef.current === BOARD_TOOLS.HIGHLIGHT
    if (
      cizenArac &&
      kalemDeger &&
      !activeRef.current &&
      !shapeRef.current &&
      !eraseRef.current &&
      !lassoRef.current &&
      !panRef.current &&
      !pinchRef.current &&
      !textDraft
    ) {
      teshisSay('kurtarildi', { tur: `${e.pointerType} p:${(e.pressure ?? 0).toFixed(2)}` })
      kayit(`  ⚑ KURTARILDI — çizgi hareketten başlatıldı id:${e.pointerId}`)
      activePointerIdRef.current = e.pointerId
      sonBasincRef.current = null
      beginStroke(point, okuBasinc(e))
      return
    }

    if (eraseRef.current) continueErase(point)
    else if (lassoRef.current) continueLasso(toActivePage(e.clientX, e.clientY))
    else if (shapeRef.current) continueShape(toActivePage(e.clientX, e.clientY))
    else if (activeRef.current) {
      // Birleştirilmiş olaylar: tabletlerde tek harekette 10+ nokta gelir.
      // Pencere düzeyinden gelen olayda `nativeEvent` sarmalayıcısı yoktur.
      const ham = e.nativeEvent ?? e
      const events = ham.getCoalescedEvents?.() ?? []
      if (events.length > 1) {
        for (const ev of events) {
          continueStroke(toActivePage(ev.clientX, ev.clientY), okuBasinc(ev, e.pointerType))
        }
      } else {
        continueStroke(toActivePage(e.clientX, e.clientY), okuBasinc(e))
      }
      paintLiveNow()
    }
  }

  function handlePointerUp(e) {
    if (iosTouchInput && (e.pointerType === 'pen' || activeTouchIdRef.current !== null)) {
      if (e.cancelable) e.preventDefault()
      return
    }
    const iptalMi = e.type === 'pointercancel'
    teshisSay(iptalMi ? 'iptal' : 'kalkti', { tur: `${e.pointerType} ${e.type}` })
    kayit(`▲ ${iptalMi ? 'İPTAL' : 'KALKTI'} ${e.pointerType} id:${e.pointerId}`)
    pointersRef.current.delete(e.pointerId)

    /**
     * `releasePointerCapture` burada elle çağrılmaz. Tarayıcı
     * `pointerup` / `pointercancel` sonrası yakalamayı zaten kendisi
     * bırakır. Elle bırakmak ayrı bir `lostpointercapture` olayı
     * üretiyordu. Pencil hızlıca yeniden indiğinde ve aynı pointerId'yi
     * kullandığında, önceki temasın gecikmiş kayıp olayı YENİ A/F
     * kolunu kapatabiliyordu.
     */

    if (e.pointerType === 'pen') {
      penDownRef.current = false
      palmGuardRef.current = performance.now()
      // Avuç hâlâ ekranda olabilir ve `pointerup` göndermeyebilir. Kalıntı
      // dokunuşlar haritada kalırsa bir sonraki kalem inişinde yine "iki
      // parmak" sanılırdı.
      for (const [id, tracked] of pointersRef.current) {
        if (tracked.type === 'touch') pointersRef.current.delete(id)
      }
    }

    if (pinchRef.current && [...pointersRef.current.values()].filter((p) => p.type === 'touch').length < 2) {
      pinchRef.current = null
      return
    }
    if (panRef.current && (panRef.current.pointerId === e.pointerId || panRef.current.pointerId == null)) {
      panBitir()
      return
    }

    // Başka bir işaretçinin (avuç, ikinci parmak) bitmesi çizgiyi kesmez.
    if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return

    /**
     * SİSTEM İPTALİ ÇİZGİYİ HEMEN BİTİRMEZ.
     *
     * "İptal" olayı, kalemin kalktığı anlamına GELMEZ; tarayıcı kendi
     * kararıyla da gönderebiliyor. Çizgiyi kısa bir süre açık tutuyoruz:
     * kalem yazmaya devam ederse kaldığı yerden sürer, gerçekten
     * kalktıysa süre dolunca normal biçimde kapanır.
     */
    if (iptalMi && activeRef.current && e.pointerType !== 'touch') {
      const askidaki = activeRef.current
      /**
       * İPTAL OLAYININ KONUMU DA ÇİZGİYE AİTTİR.
       *
       * iPad, kalem kalktığında çoğu zaman "kalktı" değil "iptal"
       * bildiriyor. Bu konum eskiden yok sayıldığı için HER çizginin
       * son parçası düşüyordu: "F" harfinin gövdesi kısa kalıyor,
       * kolları yarım çıkıyordu. Hızlı yazınca kayıp büyüyor, çünkü
       * son hareket örneğiyle kalkış arasındaki mesafe açılıyor.
       *
       * Konum son örnekle aynıysa zaten eklenmez.
       */
      const kalkisNoktasi = toActivePage(e.clientX, e.clientY)
      if (shouldAppendLiftPoint(askidaki.p, kalkisNoktasi.x, kalkisNoktasi.y)) {
        appendStrokePoint(askidaki, kalkisNoktasi.x, kalkisNoktasi.y, askidaki._smoothPressure ?? DEFAULT_PRESSURE)
        scheduleLive()
      }
      const iptalAni = performance.now()
      askidaki._sonHareket = iptalAni
      iptalSurdurRef.current = { item: askidaki, at: iptalAni }
      window.clearTimeout(iptalZamanRef.current)

      /**
       * ÇİZGİYİ ANCAK KALEM GERÇEKTEN DURUNCA KAPAT.
       *
       * Kalem ekranda kaldığı hâlde sistem çizimi iptal edebiliyor.
       * Sabit bir geri sayım, o sırada hâlâ yazılmakta olan çizgiyi
       * ortasından kesiyordu. Bu kontrol, her hareket sonrası kendini
       * erteler: yazma sürdükçe çizgi yaşar.
       */
      const kapatmayiDene = () => {
        if (iptalSurdurRef.current?.item !== askidaki) return
        const bosta = performance.now() - (askidaki._sonHareket ?? iptalAni)
        if (bosta < KESINTI_BOSTA_MS) {
          iptalZamanRef.current = window.setTimeout(kapatmayiDene, KESINTI_BOSTA_MS - bosta)
          return
        }
        iptalSurdurRef.current = null
        activePointerIdRef.current = null
        if (activeRef.current === askidaki) endStroke(null)
      }
      iptalZamanRef.current = window.setTimeout(kapatmayiDene, KESINTI_BOSTA_MS)
      return
    }

    activePointerIdRef.current = null
    if (eraseRef.current) endErase()
    else if (lassoRef.current) endLasso()
    else if (shapeRef.current) endShape()
    else if (activeRef.current) {
      // Kalkış konumu çizginin son noktasıdır — olay ister "kalktı"
      // ister "iptal" olsun. Konum son örnekle aynıysa eklenmez.
      endStroke(toActivePage(e.clientX, e.clientY))
    }
  }

  /**
   * YAKALAMA KAYBI, KALEMİN KALKTIĞI ANLAMINA GELMEZ.
   *
   * `lostpointercapture` hem normal `pointerup` sonrasında hem Safari'nin
   * kendi yakalamayı bıraktığı durumlarda gelebilir. Daha önemlisi Apple
   * Pencil, sonraki temasta aynı `pointerId`'yi tekrar kullanır. Önceki
   * temasın gecikmiş kayıp olayını "çizgiyi bitir" diye yorumlamak yeni
   * başlayan kısa çizgiyi — A'nın ortasını, F'nin kollarını, t'nin
   * çizgisini — daha ilk örnekte kapatıyordu.
   *
   * Bu olay artık yalnızca teşhis bilgisidir. Gerçek bitirme
   * `pointerup`/`pointercancel`, pencere yedeği veya bir sonraki
   * `pointerdown` tarafından yapılır.
   */
  function handleLostPointerCapture(e) {
    if (iosTouchInput && e.pointerType === 'pen') return
    if (activePointerIdRef.current !== e.pointerId) return
    if (!activeRef.current && !shapeRef.current && !eraseRef.current) return
    teshisSay('yakalama-koptu', { tur: e.pointerType })
    kayit(`≈ YAKALAMA KOPTU id:${e.pointerId} — temas bitirilmedi`)
  }

  // Pencere düzeyindeki yedek dinleyiciler bu referanslar üzerinden çağırır.
  pointerUpRef.current = handlePointerUp
  pointerMoveRef.current = handlePointerMove
  touchStartRef.current = handleIosTouchStart
  touchMoveRef.current = handleIosTouchMove
  touchEndRef.current = handleIosTouchEnd

  /**
   * Fare tekerleği ve dokunmatik yüzey: belgeyi dikey kaydırır.
   * Ctrl/Cmd basılıyken (ya da iki parmakla kıstırma) yakınlaştırır.
   */
  function handleWheel(e) {
    durdurKaydirma()
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY)
      return
    }
    const view = viewRef.current
    setView({ scale: view.scale, tx: view.tx - e.deltaX, ty: view.ty - e.deltaY })
  }

  /* ================================================================ */
  /*  Metin girişi                                                     */
  /* ================================================================ */

  function commitText() {
    const draft = textDraft
    setTextDraft(null)
    const value = draft?.value?.trim()
    if (!value) return
    addItem(
      makeTextItem({ x: draft.x, y: draft.y, text: value, color: colorRef.current, size: spec.text, userId }),
      { page: draft.page ?? pageIndexRef.current }
    )
  }

  /* ================================================================ */
  /*  Yükleme, eşitleme, kanal                                         */
  /* ================================================================ */

  /**
   * Tahtayı veritabanından (yeniden) okur.
   *
   * `keepView` ile çağrıldığında sayfa numarası ve yakınlaştırma korunur:
   * bağlantı koptuktan sonra geri gelen kullanıcı, kaçırdığı çizimleri
   * alırken baktığı yeri kaybetmemeli.
   */
  const reloadPages = useCallback(
    async ({ keepView = false } = {}) => {
      try {
        const rows = await fetchBoardPages(sessionId)
        /**
         * VERİ KAYBI KORUMASI
         *
         * Yeniden bağlanma tazelemesinde sunucu elimizdekinden AZ sayfa
         * döndürüyorsa yereli silmiyoruz. İki gerçek durum var:
         *   • çizimler henüz kaydedilmemiş olabilir,
         *   • açılan PDF'in sayfaları henüz yazılmamış olabilir — bu
         *     sayfalarda hiç çizim yoktur, yalnız "items" bakan bir
         *     kontrol onları boş sanıp 14 sayfalık belgeyi silerdi.
         */
        const localMeaningful = pagesRef.current.some(
          (page) => page.items.length > 0 || page.background?.kind === 'pdf'
        )
        if (keepView && localMeaningful && rows.length < pagesRef.current.length) return
        const pages = rows.length ? rows.map((row) => deserializePage(row.page_index, row)) : [createPage(0)]
        pagesRef.current = pages
        historyRef.current = new Map()
        setPageCount(pages.length)
        yerlesimiKur()
        const nextIndex = keepView ? Math.min(pageIndexRef.current, pages.length - 1) : 0
        pageIndexRef.current = nextIndex
        setPageIndex(nextIndex)
        refreshHistoryFlags(nextIndex)
        schedulePaint()
      } catch (err) {
        console.warn('Tahta yüklenemedi:', err.message)
        if (!keepView) pagesRef.current = [createPage(0)]
      }
    },
    [sessionId, refreshHistoryFlags, schedulePaint, yerlesimiKur]
  )

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    reloadPages().finally(() => {
      if (cancelled) return
      setLoading(false)
      requestAnimationFrame(() => {
        resizeCanvases()
        fitBoard()
      })
    })

    return () => {
      cancelled = true
    }
  }, [reloadPages, fitBoard, resizeCanvases])

  /**
   * BAĞLANTI GERİ GELDİĞİNDE KAÇIRILANLARI AL.
   *
   * Anlık çizimler broadcast ile gider; kanal koptuğu sürede gelen
   * çizgiler kaybolur. Yeniden bağlanınca tahtayı veritabanından tazeliyoruz
   * — kalıcı kayıt birkaç saniyede bir yazıldığı için kaçan her şey orada.
   * Bu yapılmazsa öğrencinin tahtası öğretmeninkinden sessizce ayrışır.
   */
  const wasConnectedRef = useRef(false)
  useEffect(() => {
    const status = channel?.status
    if (status === 'connected') {
      if (wasConnectedRef.current === 'lost') {
        // Önce KENDİ bekleyen çizimlerimizi yaz, sonra karşı tarafınkini al.
        // Sıra ters olsaydı tazeleme kaydedilmemiş çizimin üstüne yazardı.
        const flush = syncRef.current?.flushNow() ?? Promise.resolve()
        flush.finally(() => reloadPages({ keepView: true }))
      }
      wasConnectedRef.current = true
    } else if (wasConnectedRef.current === true && (status === 'reconnecting' || status === 'failed' || status === 'closed')) {
      wasConnectedRef.current = 'lost'
    }
  }, [channel?.status, reloadPages])

  useEffect(() => {
    const sync = createBoardSync({
      sessionId,
      // Kalıcı kaydı YALNIZCA öğretmen yazar; gerekçesi sync.js başında.
      canPersist: isTeacher,
      getPage: (index) => pagesRef.current[index],
      onState: (state) => {
        setSaveState(state)
        onSaveStateChange?.(state)
      },
    })
    syncRef.current = sync
    return () => {
      // Ayrılırken bekleyen çizim varsa kaydetmeyi DENE — ders bittiğinde
      // son iki dakikanın tahtası kaybolmasın.
      sync.flushNow().finally(() => sync.destroy())
      syncRef.current = null
    }
  }, [sessionId, onSaveStateChange, isTeacher])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return undefined
    const observer = new ResizeObserver(() => resizeCanvases())
    observer.observe(wrap)
    return () => observer.disconnect()
  }, [resizeCanvases])

  /**
   * TAHTA ÜSTÜNDE METİN SEÇİMİ HİÇ BAŞLAMASIN.
   *
   * iPadOS, hızlı kalem dokunuşlarını çift dokunuş sanıp seçim
   * başlatıyor ve "Kopyala / Seçimi Bul / Araştır / Çeviri" çubuğunu
   * tahtanın üstüne açıyordu. Seçim başladığı anda kalem çizmeyi
   * bırakıyor, yazı ortasında kesiliyordu.
   *
   * React'in `selectstart` diye bir olayı YOK; JSX'e yazılan
   * `onSelectStart` hiçbir zaman çağrılmaz. Bu yüzden dinleyici
   * doğrudan tarayıcı düzeyinde bağlanıyor.
   */
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return undefined
    const engelle = (e) => e.preventDefault()
    wrap.addEventListener('selectstart', engelle)
    return () => wrap.removeEventListener('selectstart', engelle)
  }, [])

  /**
   * React'in sentetik Touch sarmalına girmeden, laboratuvarda doğrulanan
   * pasif olmayan yerel dinleyicileri doğrudan tahta kapsayıcısına bağla.
   */
  useEffect(() => {
    if (!iosTouchInput) return undefined
    const wrap = wrapRef.current
    if (!wrap) return undefined
    const options = { passive: false }
    const start = (event) => touchStartRef.current?.(event)
    const move = (event) => touchMoveRef.current?.(event)
    const end = (event) => touchEndRef.current?.(event)
    wrap.addEventListener('touchstart', start, options)
    wrap.addEventListener('touchmove', move, options)
    wrap.addEventListener('touchend', end, options)
    wrap.addEventListener('touchcancel', end, options)
    return () => {
      wrap.removeEventListener('touchstart', start, options)
      wrap.removeEventListener('touchmove', move, options)
      wrap.removeEventListener('touchend', end, options)
      wrap.removeEventListener('touchcancel', end, options)
    }
  }, [iosTouchInput])

  /**
   * SON GÜVENLİK AĞI — çizgi havada asılı kalmasın.
   *
   * İşaretçi yakalama kurulamadığında ya da sistem işaretçiyi iptal
   * ettiğinde (iPad'de bildirim merkezini açan kenar hareketi, dört
   * parmakla uygulama değiştirme) tahta "parmak kalktı" olayını hiç
   * almıyor; çizgi bitmiyor ve o andan sonra hiçbir şey yazılamıyordu.
   */
  useEffect(() => {
    function finishOutside(e) {
      if (!activeRef.current && !shapeRef.current && !eraseRef.current && !lassoRef.current && pointersRef.current.size === 0) return
      // Tuvalin İÇİNDEKİ olayı React zaten işledi; ikinci kez işlemek
      // teşhis sayımlarını da ikiye katlıyordu.
      if (e.target instanceof Node && wrapRef.current?.contains(e.target)) return
      pointerUpRef.current?.(e)
    }
    /**
     * TUVALİN DIŞINA TAŞAN HAREKET DE ÇİZGİYE YAZILIR.
     *
     * İşaretçi yakalama Safari'de kimi zaman sessizce düşüyor; o anda
     * hareket olayları tuvale değil sayfanın başka bir yerine gidiyor ve
     * çizgi olduğu yerde donuyordu. Tuvalin dışında kalan hareketleri de
     * dinleyerek çizginin kopmasını engelliyoruz. Tuvalin İÇİNDEKİ
     * olaylar burada atlanır — onları React zaten işledi.
     */
    function moveOutside(e) {
      if (!activeRef.current && !shapeRef.current && !eraseRef.current && !lassoRef.current && !panRef.current && !pinchRef.current) return
      if (e.target instanceof Node && wrapRef.current?.contains(e.target)) return
      pointerMoveRef.current?.(e)
    }
    window.addEventListener('pointerup', finishOutside)
    window.addEventListener('pointercancel', finishOutside)
    window.addEventListener('pointermove', moveOutside)
    return () => {
      window.removeEventListener('pointerup', finishOutside)
      window.removeEventListener('pointercancel', finishOutside)
      window.removeEventListener('pointermove', moveOutside)
    }
  }, [])

  /* Teşhis kipi: sayımları saniyede birkaç kez ekrana yansıt */
  useEffect(() => {
    if (!teshis) return undefined
    teshisRef.current = {
      indi: 0,
      hareket: 0,
      kalkti: 0,
      iptal: 0,
      bitti: 0,
      tur: '—',
      nokta: 0,
      cizgi: 0,
      sayfada: currentPage().items.length,
      zemin: '—',
      baslangic: '—',
      islem: '—',
      basinc: '—',
      yakalama: '—',
      giris: iosTouchInput ? 'iOS Touch' : 'Pointer',
    }
    kayitRef.current = []
    const timer = window.setInterval(() => {
      const sayac = teshisRef.current
      if (!sayac) return
      sayac.yakalama = iosTouchInput
        ? 'gerekmiyor'
        : wrapRef.current?.hasPointerCapture?.(activePointerIdRef.current ?? -1) ? 'var' : 'yok'
      sayac.cizgi = activeRef.current ? 1 : 0
      sayac.nokta = activeRef.current ? activeRef.current.p.length / 3 : 0
      setTeshis({ ...sayac, kayit: [...kayitRef.current] })
    }, 300)
    return () => {
      window.clearInterval(timer)
      teshisRef.current = null
    }
    // `teshis` yalnızca açık/kapalı bilgisi için okunur; sayımlar referansta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(teshis), iosTouchInput])

  /**
   * KARŞI TARAFTAN YARIM KALAN ÇİZGİLERİ TEMİZLE.
   *
   * Çizginin "bitti" mesajı yolda kaybolursa (bağlantı düştü, sekme
   * kapandı) o çizgi canlı katmanda sonsuza kadar duruyor ve tahtada
   * silinemeyen bir hayalet iz bırakıyordu.
   */
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = performance.now()
      let changed = false
      for (const [id, item] of remoteLiveRef.current) {
        if (isStaleRemoteStroke(item, now)) {
          remoteLiveRef.current.delete(id)
          changed = true
        }
      }
      // Bitmiş çizgi kimliklerini de sonsuza kadar tutmayalım; gecikmiş
      // paketler bu süreden sonra zaten gelmez.
      for (const [id, at] of bitmisCizgilerRef.current) {
        if (now - at > 30000) bitmisCizgilerRef.current.delete(id)
      }
      if (changed) scheduleLive()
    }, 4000)
    return () => window.clearInterval(timer)
  }, [scheduleLive])

  /* Karşı taraftan gelen çizimler */
  useEffect(() => {
    if (!channel?.subscribe) return undefined

    const offStroke = channel.subscribe(CHANNEL_EVENTS.BOARD_STROKE, (payload) => {
      // YANKI ENGELLEME CİHAZA BAKAR, KULLANICIYA DEĞİL.
      // Öğretmen tabletten çizip bilgisayardan izleyebiliyor; kullanıcıya
      // baksaydı kendi tabletinden gelen çizgiyi eleyip hiç göstermezdi.
      if (!payload || payload.from === deviceId) return
      if (payload.phase === 'draw') {
        /**
         * DİKEY AKIŞTA ÇİZİM HANGİ SAYFADAYSA ORAYA GİDER.
         *
         * Eskiden yalnız "seçili sayfa" kabul ediliyordu; öğretmen bir alt
         * sayfaya geçip yazarken öğrenci çizimi hiç görmüyordu. Artık
         * sayfa bilgisi çizgiyle birlikte taşınır; o sayfa ekranda değilse
         * yalnız boyanmaz, veri kaybolmaz.
         */
        if (bitmisCizgilerRef.current.has(payload.id)) return
        let item = remoteLiveRef.current.get(payload.id)
        if (!item) {
          item = { id: payload.id, kind: 'stroke', t: payload.t, c: payload.c, w: payload.w, p: [], by: payload.by, _page: payload.page }
          remoteLiveRef.current.set(payload.id, item)
        }
        item._page = payload.page ?? item._page
        // Ofset elimizdekinden geriyse paket tekrarıdır: aynı noktaları
        // ikinci kez eklemek çizgiyi kendi üzerine katlıyordu.
        applyRemotePoints(item, payload.off, payload.pts)
        item.seenAt = performance.now()
        scheduleLive()
      } else if (payload.phase === 'end' && payload.item) {
        remoteLiveRef.current.delete(payload.item.id)
        /**
         * BİTMİŞ ÇİZGİ BİR DAHA CANLANMAZ.
         *
         * Ağda sıra bozulabiliyor: "çizgi bitti" mesajından SONRA o
         * çizginin eski bir parçası gelirse, tamamlanmış çizgi canlı
         * katmanda yeniden doğuyor ve ekranda aynı harfin yarısı
         * hayalet gibi duruyordu.
         */
        bitmisCizgilerRef.current.set(payload.item.id, performance.now())
        // Karşı taraf bizde HENÜZ OLMAYAN bir sayfaya çizmiş olabilir
        // (yeni sayfa açıp hemen yazmak en sık yaptığı şey). Sayfa yoksa
        // çizim sessizce kaybolurdu; şimdi eksik sayfalar tamamlanıyor.
        while (pagesRef.current.length <= payload.page) {
          pagesRef.current = [...pagesRef.current, createPage(pagesRef.current.length)]
        }
        setPageCount(pagesRef.current.length)
        yerlesimiKur()
        const page = pagesRef.current[payload.page]
        if (page && !page.items.some((i) => i.id === payload.item.id)) {
          page.items = [...page.items, payload.item]
          syncRef.current?.markDirty(payload.page)
          schedulePaint()
          scheduleLive()
        }
      }
    })

    const offPatch = channel.subscribe(CHANNEL_EVENTS.BOARD_PATCH, (payload) => {
      // YANKI ENGELLEME CİHAZA BAKAR, KULLANICIYA DEĞİL.
      // Öğretmen tabletten çizip bilgisayardan izleyebiliyor; kullanıcıya
      // baksaydı kendi tabletinden gelen çizgiyi eleyip hiç göstermezdi.
      if (!payload || payload.from === deviceId) return
      const page = pagesRef.current[payload.page]
      if (!page) return
      const removed = new Set(payload.remove ?? [])
      const updates = new Map((payload.update ?? []).map((item) => [item.id, item]))
      const kept = page.items.filter((i) => !removed.has(i.id)).map((item) => updates.get(item.id) ?? item)
      const existing = new Set(kept.map((i) => i.id))
      const added = (payload.add ?? []).filter((i) => !existing.has(i.id))
      page.items = [...kept, ...added]
      syncRef.current?.markDirty(payload.page)
      schedulePaint()
    })

    const offClear = channel.subscribe(CHANNEL_EVENTS.BOARD_CLEAR, (payload) => {
      // YANKI ENGELLEME CİHAZA BAKAR, KULLANICIYA DEĞİL.
      // Öğretmen tabletten çizip bilgisayardan izleyebiliyor; kullanıcıya
      // baksaydı kendi tabletinden gelen çizgiyi eleyip hiç göstermezdi.
      if (!payload || payload.from === deviceId) return
      const page = pagesRef.current[payload.page]
      if (!page) return
      page.items = []
      syncRef.current?.markDirty(payload.page)
      schedulePaint()
    })

    const offPage = channel.subscribe(CHANNEL_EVENTS.BOARD_PAGE, (payload) => {
      // YANKI ENGELLEME CİHAZA BAKAR, KULLANICIYA DEĞİL.
      // Öğretmen tabletten çizip bilgisayardan izleyebiliyor; kullanıcıya
      // baksaydı kendi tabletinden gelen çizgiyi eleyip hiç göstermezdi.
      if (!payload || payload.from === deviceId) return
      /**
       * BELGE AÇILDIĞINDA TAHTAYI YENİDEN OKU.
       *
       * Öğretmen PDF açtığında `reload` bayrağı geliyordu ama hiç
       * kullanılmıyordu: öğrencide yalnızca BOŞ sayfalar oluşuyor, belgenin
       * zemini hiç görünmüyordu. Öğretmen sayfanın üstüne yazarken öğrenci
       * bomboş beyaz sayfaya bakıyordu. Zemin bilgisi veri tabanında olduğu
       * için tahtayı tazelemek yetiyor.
       */
      if (payload.reload) {
        reloadPages({ keepView: false }).then(() => {
          if (typeof payload.page === 'number') goToPage(payload.page, { broadcast: false })
        })
        return
      }

      // Karşı taraf yeni sayfa açtıysa bizde de oluşsun.
      while (pagesRef.current.length < (payload.count ?? 1)) {
        pagesRef.current = [...pagesRef.current, createPage(pagesRef.current.length)]
      }
      setPageCount(pagesRef.current.length)
      yerlesimiKur()
      schedulePaint()

      /**
       * ÖĞRENCİ ÖĞRETMENİN SAYFASINI TAKİP EDER.
       *
       * Eskiden sayfa değişimi hiç aktarılmıyordu: öğretmen yeni sayfaya
       * geçip anlatmaya devam ederken öğrenci bir önceki sayfada kalıyor
       * ve dersin geri kalanında hiçbir şey görmüyordu — "ekranlarımız
       * tutmuyor" şikâyetinin kaynağı buydu. Takip TEK YÖNLÜ: öğrencinin
       * sayfa gezinmesi öğretmeni sürüklemez.
       */
      if (!isTeacher && payload.teacher && typeof payload.page === 'number') {
        if (payload.page !== pageIndexRef.current) goToPage(payload.page, { broadcast: false })
      }
    })

    return () => {
      offStroke()
      offPatch()
      offClear()
      offPage()
    }
  }, [channel, schedulePaint, scheduleLive, deviceId, reloadPages, goToPage, isTeacher, yerlesimiKur])

  /* Klavye kısayolları — tahta araçlarının klavye alternatifi */
  useEffect(() => {
    function onKey(e) {
      if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        travelHistory(e.shiftKey ? 1 : -1)
        return
      }
      if (!canEdit) return
      const map = {
        k: BOARD_TOOLS.PEN,
        f: BOARD_TOOLS.HIGHLIGHT,
        s: BOARD_TOOLS.ERASER,
        l: BOARD_TOOLS.LASSO,
        m: BOARD_TOOLS.TEXT,
        h: BOARD_TOOLS.PAN,
      }
      const next = map[e.key.toLowerCase()]
      if (next) {
        e.preventDefault()
        setTool(next)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [canEdit, travelHistory])

  useEffect(() => {
    if (tool === BOARD_TOOLS.LASSO) return
    selectionRef.current = new Set()
    lassoRef.current = null
    setSelectionIds([])
    scheduleLive()
  }, [tool, scheduleLive])

  /* Dışarıya açılan tahta API'si (ders sonu özeti için) */
  useImperativeHandle(
    boardApiRef,
    () => ({
      exportCurrentPage: (scale = 1) => renderPageToCanvas(currentPage(), { scale }),
      exportPage: (index, scale = 1) => renderPageToCanvas(pagesRef.current[index] ?? createPage(0), { scale }),
      pageCount: () => pagesRef.current.length,
      hasContent: () => pagesRef.current.some((p) => p.items.length > 0),
      flush: () => syncRef.current?.flushNow() ?? Promise.resolve(),
      placeImage,
      openPdf,
      /**
       * TEŞHİS: sayfalardaki ham çizgi verisi. Yalnız geliştirme kipinde
       * açıktır; yayındaki pakette `null` döner. El yazısının kopuk çıkıp
       * çıkmadığını cihaz olmadan ölçebilmek için duruyor.
       */
      debugPages: () => (import.meta.env.DEV ? pagesRef.current : null),
      /**
       * TEŞHİS: kaydırma konumu, belge yerleşimi ve etkin sayfa.
       * Dikey akışın gerçekten aktığını (ve bırakınca ivmeyle sürdüğünü)
       * gerçek tarayıcıda ölçebilmek için var. Yayındaki pakette
       * `import.meta.env.DEV` sabit `false` olduğu için ölü koda düşer.
       */
      debugView: () =>
        import.meta.env.DEV
          ? {
              view: { ...viewRef.current },
              layout: layoutRef.current,
              page: pageIndexRef.current,
              gliding: Boolean(glideRef.current),
            }
          : null,
    }),
    [placeImage, openPdf]
  )

  /**
   * Geliştirici önizlemesinde tahtayı pencereye bağla.
   * Yalnız `npm run dev` altında çalışır; üretim paketinde ölü koddur.
   */
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined
    window.__drkTahta = boardApiRef?.current ?? null
    return () => {
      if (window.__drkTahta === boardApiRef?.current) delete window.__drkTahta
    }
  })

  /* Bileşen sökülürken süren kaydırma animasyonu ve bekleyen sayfa
     bildirimi bırakılmasın. */
  useEffect(
    () => () => {
      durdurKaydirma()
      if (sayfaYayinRef.current.timer) window.clearTimeout(sayfaYayinRef.current.timer)
    },
    []
  )

  const kayitMetni = useMemo(() => {
    if (saveState === 'saving') return 'Kaydediliyor'
    if (saveState === 'error') return 'Kaydedilemedi'
    if (saveState === 'dirty') return 'Değişiklik var'
    return 'Kaydedildi'
  }, [saveState])

  return (
    <div className={cn('relative flex min-h-0 flex-1 flex-col gap-2', className)}>
      <BoardToolbar
        tool={tool}
        onTool={setTool}
        color={color}
        onColor={setColor}
        widthKey={widthKey}
        onWidth={setWidthKey}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={() => travelHistory(-1)}
        onRedo={() => travelHistory(1)}
        onClear={() => setClearAsk(true)}
        onZoomIn={() => zoomCenter(1.2)}
        onZoomOut={() => zoomCenter(1 / 1.2)}
        onFit={fitBoard}
        zoom={zoom}
        onImportPdf={isTeacher && onImportPdf ? () => pdfInputRef.current?.click() : undefined}
        importingPdf={importingPdf}
        eraserMode={eraserMode}
        onEraserMode={setEraserMode}
        pressureEnabled={pressureEnabled}
        onPressureEnabled={setPressureEnabled}
        fingerDraw={fingerDraw}
        onFingerDraw={setFingerDraw}
        selectionCount={selectionIds.length}
        onDeleteSelection={deleteSelection}
        onDuplicateSelection={duplicateSelection}
        readOnly={!canEdit}
        pageIndex={pageIndex}
        pageCount={pageCount}
        onPrevPage={() => goToPage(pageIndex - 1)}
        onNextPage={() => goToPage(pageIndex + 1)}
        onAddPage={addPage}
        saveState={saveState}
        showSaveState={isTeacher}
      />

      {isTeacher && onImportPdf && (
        <input
          ref={pdfInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={importPdfFile}
        />
      )}

      {importNotice && (
        <p
          role="status"
          className={cn(
            'rounded-btn border px-3 py-2 text-xs font-medium',
            importNotice.tone === 'error'
              ? 'border-danger-500/20 bg-danger-500/[0.08] text-danger-700'
              : importNotice.tone === 'success'
                ? 'border-success-500/20 bg-success-500/[0.08] text-ink/75'
                : 'border-info-500/20 bg-info-500/[0.08] text-ink/70'
          )}
        >
          {importNotice.text}
        </p>
      )}

      <div
        ref={wrapRef}
        className={cn(
          'relative min-h-0 flex-1 touch-none select-none overflow-hidden rounded-card bg-surface-sunken',
          wrapperClassName
        )}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handleLostPointerCapture}
        /* Metin seçiminin başlaması aşağıdaki yerel dinleyiciyle
           engelleniyor — React'in `selectstart` olayı yok. */
        onContextMenu={(e) => e.preventDefault()}
        /* onPointerLeave BİLEREK YOK: Apple Pencil ekrandan birkaç
           milimetre uzaklaşınca da "ayrıldı" olayı gönderiyor ve çizgi
           tam ortasında kesiliyordu. Çizginin bitişini artık pencere
           düzeyindeki yedek dinleyici garantiliyor. */
        onWheel={handleWheel}
        style={{
          // Tailwind'in `select-none` sınıfı iOS'un dokunma menüsünü
          // KAPATMIYOR; anahtar bu özellik.
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
          WebkitTapHighlightColor: 'transparent',
          touchAction: 'none',
          userSelect: 'none',
          cursor:
            tool === BOARD_TOOLS.PAN
              ? 'grab'
              : tool === BOARD_TOOLS.LASSO
                ? selectionIds.length ? 'move' : 'crosshair'
                : canEdit ? 'crosshair' : 'default',
        }}
      >
        {/* Tuval olay hedefi değil, yalnızca görüntüdür. Pencil olayı
            doğrudan kapsayıcıda başlar; iPad/WebKit'teki çocuk tuvalden
            ata öğeye işaretçi yakalama belirsizliği böylece ortadan kalkar. */}
        <canvas ref={baseRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />
        <canvas ref={liveRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />

        {teshis && (
          <div className="pointer-events-none absolute left-2 top-2 z-20 rounded-card bg-ink/85 px-3 py-2 font-mono text-2xs leading-relaxed text-white shadow-elevated">
            <div className="font-semibold">Tahta teşhis</div>
            <div>motor: merkez yol v3</div>
            <div>giriş: {teshis.giris ?? (iosTouchInput ? 'iOS Touch' : 'Pointer')}</div>
            <div>indi: {teshis.indi} · hareket: {teshis.hareket}</div>
            <div>kalktı: {teshis.kalkti} · iptal: {teshis.iptal}</div>
            <div>bitti: {teshis.bitti} · sayfada: {teshis.sayfada}</div>
            <div>son: {teshis.tur}</div>
            <div>çizgi: {teshis.cizgi ? 'açık' : 'yok'} · nokta: {teshis.nokta}</div>
            <div>başlangıç: {teshis.baslangic}</div>
            <div>zemin: {teshis.zemin} · işlem: {teshis.islem}</div>
            <div>basınç: {teshis.basinc}</div>
            <div>yakalama: {teshis.yakalama}</div>
            <div className="mt-1 max-h-[48vh] overflow-hidden border-t border-white/25 pt-1">
              {(teshis.kayit ?? []).map((satir, i) => (
                <div key={i} className="whitespace-pre">{satir}</div>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 grid place-items-center bg-surface-sunken">
            <p className="flex items-center gap-2 text-sm text-ink/55">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Tahta yükleniyor…
            </p>
          </div>
        )}

        {/* Ekran okuyucuya tahtanın içeriğini metinle bildir */}
        <p className="sr-only" aria-live="polite">
          {`Tahta, dikey belge akışı. Etkin sayfa ${pageIndex + 1} / ${pageCount}. ${currentPage()?.items.length ?? 0} nesne.${isTeacher ? ` ${kayitMetni}` : ''}`}
        </p>

        {/* Yüzen video kutuları tuvalin İÇİNE basılır: sahnenin köşesine
            konsaydı araç çubuğunun altında kalır ve onu örterdi. */}
        {overlay}

        {textDraft && (
          <div
            data-tahta-ustu="evet"
            className="absolute z-10"
            style={{
              left: Math.max(8, (textDraft.clientX ?? 0) - (boardRect()?.left ?? 0)),
              top: Math.max(8, (textDraft.clientY ?? 0) - (boardRect()?.top ?? 0)),
            }}
          >
            <textarea
              autoFocus
              value={textDraft.value}
              onChange={(e) => setTextDraft((d) => ({ ...d, value: e.target.value }))}
              onBlur={commitText}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault()
                  setTextDraft(null)
                } else if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  commitText()
                }
              }}
              rows={2}
              aria-label="Tahtaya metin yaz"
              placeholder="Yazın, Enter ile bitirin"
              className="input-base w-56 resize-none shadow-elevated"
            />
          </div>
        )}
      </div>

      <Modal
        open={clearAsk}
        onClose={() => setClearAsk(false)}
        title="Sayfayı temizle"
        description="Bu sayfadaki bütün çizimler silinecek."
        footer={
          <>
            <Button variant="ghost" onClick={() => setClearAsk(false)}>
              Vazgeç
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                const index = pageIndexRef.current
                applyItems(index, [], { previous: pagesRef.current[index].items, broadcast: false })
                selectionRef.current = new Set()
                setSelectionIds([])
                channel?.send?.(CHANNEL_EVENTS.BOARD_CLEAR, { page: index, by: userId })
                setClearAsk(false)
              }}
            >
              Temizle
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink/70">
          Yanlışlıkla temizlerseniz <strong>Geri al</strong> düğmesiyle (veya Ctrl+Z) geri
          getirebilirsiniz. Diğer sayfalar etkilenmez.
        </p>
      </Modal>
    </div>
  )
}
