import { Languages } from 'lucide-react'

/**
 * Sol gezinme için DRKOÇ'a ait küçük çizgi işaretleri.
 * Görsel dil, menüdeki kâğıt yüzeylerle uyumlu; her şekil kendi işini anlatır.
 */
function Glyph({ children, className, strokeWidth = 1.9 }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

function StudentsGlyph(props) {
  return (
    <Glyph {...props}>
      <circle cx="12" cy="5.6" r="2" />
      <circle cx="5.2" cy="8.1" r="1.65" />
      <circle cx="18.8" cy="8.1" r="1.65" />
      <path d="M8.8 11.1c.6-1.5 1.7-2.3 3.2-2.3s2.6.8 3.2 2.3" />
      <path d="M2.7 14.6c.4-1.6 1.3-2.5 2.6-2.5 1.2 0 2 .6 2.4 1.8M16.3 13.9c.4-1.2 1.2-1.8 2.4-1.8 1.3 0 2.2.9 2.6 2.5" />
      <path d="M4.2 19.6 12 16l7.8 3.6M12 16v4.1" />
      <path d="m8.2 17.8 3.8 1.8 3.8-1.8" />
    </Glyph>
  )
}

function HomeworkGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M6.4 3.2h8.1l3.1 3.1v8.1" />
      <path d="M14.5 3.4v3.4h3.3M6.4 3.2v17.6h7.2" />
      <path d="m8.7 10 1.1 1.1 2.1-2.2M8.7 14.3l1.1 1.1 1.5-1.6" />
      <path d="m14.4 18.3 4.4-4.4 1.8 1.8-4.4 4.4-2.2.5z" />
    </Glyph>
  )
}

function QuestionsGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M5.1 3.3h10.7l3.1 3.1v5.1" />
      <path d="M15.8 3.5v3.2h3.1M5.1 3.3v17.4h5.1" />
      <path d="M8.1 9.2h4.2M8.1 12.2h2.2" />
      <path d="M15.3 14.4a3 3 0 1 1 3.6 2.9v1.1M18.9 21v.1" />
    </Glyph>
  )
}

function MessagesGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M4 5.2h11.7a2 2 0 0 1 2 2v6.1a2 2 0 0 1-2 2H9.2L5 18.7v-3.4h-1a2 2 0 0 1-2-2V7.2a2 2 0 0 1 2-2Z" />
      <path d="M8.7 15.3h8.1a2 2 0 0 1 2 2v1.2l2.1 2v-3.2a2 2 0 0 0-2-2" />
      <path d="M6.1 9.1h7.6M6.1 12h4.3" />
    </Glyph>
  )
}

function LiveClassGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M4 5.1h12.3v10.4H4zM7.1 19h6.2M10.2 15.5V19" />
      <path d="m16.3 8.3 4-2.1v8l-4-2.1" />
      <path d="M6.6 8.3h5.2M6.6 11.2h3.2" />
      <circle cx="18.8" cy="18.4" r="1.2" />
    </Glyph>
  )
}

function LibraryGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M3.4 5.1 8 3.5v15.7l-4.6 1.4zM9.7 4l4.5.9v15.5l-4.5-.9zM16 5.2l4.5-1.1v15.5L16 20.7z" />
      <path d="M5 7.2v8.1M11.4 7.1v8.6M17.8 8.1v7.6" />
      <path d="m3.4 18.2 4.6-1.3M16 18.1l4.5-1.2" />
    </Glyph>
  )
}

function NotebookGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M6.2 4.1h12.4v16H6.2zM4 7h2.2M4 11.3h2.2M4 15.6h2.2" />
      <path d="M9.2 8.1h6.5M9.2 11.4h6.5M9.2 14.7h4" />
      <path d="M15.7 4.1v3.6l-1.5-.9-1.5.9V4.1" />
    </Glyph>
  )
}

function HomeGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="m3.2 10.4 8.8-7 8.8 7" />
      <path d="M5.5 9.1v10.6h13V9.1M9 19.7v-5.5h6v5.5" />
      <path d="M8.1 7.1h3.8" />
      <circle cx="17.2" cy="5.2" r="1.4" />
    </Glyph>
  )
}

function SolveGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M3.6 4.2h10.7v14.9H3.6z" />
      <path d="M6.1 8h5.7M6.1 11.3h2.3M10.2 11.3h1.6M6.1 14.6h4.5" />
      <circle cx="17.1" cy="15.2" r="3.1" />
      <path d="m19.4 17.5 2 2" />
      <path d="m15.9 15.2.8.8 1.6-1.7" />
    </Glyph>
  )
}

function CoachGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M4 5.2h13.2a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9.1L4 19.4v-3.2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z" />
      <path d="m11.2 7.4.9 2.1 2.2.3-1.6 1.5.4 2.2-1.9-1-2 1 .4-2.2L8 9.8l2.2-.3z" />
      <path d="M5.2 8.4v4.8" />
    </Glyph>
  )
}

function AnalyticsGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M3.6 19.5h17M5.1 17V12h3.6v5M10.3 17V8.5h3.5V17M15.5 17V5h3.5v12" />
      <path d="m5.4 9.4 5.2-3.1 4.2 1 4.2-4" />
      <path d="M16.4 3.3H19v2.6" />
    </Glyph>
  )
}

function DailyGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M4.1 5.5h15.8v15H4.1zM7.7 3.3v4.2M16.3 3.3v4.2M4.1 9.1h15.8" />
      <path d="m7.1 13.2 1.5 1.5 2.5-2.6M13.8 13.5h3.1M13.8 17h2.1" />
    </Glyph>
  )
}

function ExamGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M6 3.5h12v17H6zM9 3.5v-1M15 3.5v-1" />
      <circle cx="9.6" cy="9" r="1.2" />
      <circle cx="14.4" cy="9" r="1.2" />
      <path d="M8.4 14h7.2M8.4 17h4.1" />
      <path d="m9 13.8 1.1 1.1 2-2.2" />
    </Glyph>
  )
}

function LanguageGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M3.2 4.1h12.4a2 2 0 0 1 2 2v5.4a2 2 0 0 1-2 2H8l-4.8 3v-3a2 2 0 0 1-2-2V6.1a2 2 0 0 1 2-2Z" />
      <path d="M7.3 8.8h4.3M9.4 6.7v4.2M6.8 10.9c1.3-.7 2.4-1.8 3.2-3.2M12.2 16h5.3M14.8 14l-2.4 6M14.8 14l2.4 6M13.6 18h2.5" />
    </Glyph>
  )
}

function ParentGlyph(props) {
  return (
    <Glyph {...props}>
      <path d="M3 9.1c1.1-3.5 4.5-5.8 9-5.8s7.9 2.3 9 5.8" />
      <circle cx="8.1" cy="10.2" r="2.1" />
      <circle cx="16.2" cy="11.7" r="1.6" />
      <path d="M3.8 19.7v-1.4a4.3 4.3 0 0 1 8.6 0v1.4M13.2 19.7v-.9a3 3 0 0 1 5.9 0v.9" />
      <path d="m10.5 14.6 1.6 1.5 2.5-2.7" />
    </Glyph>
  )
}

const GLYPHS = {
  '/ogretmen': StudentsGlyph,
  '/odevler': HomeworkGlyph,
  '/sorular': QuestionsGlyph,
  '/mesajlar': MessagesGlyph,
  '/ogretmen/canli-dersler': LiveClassGlyph,
  '/canli-dersler': LiveClassGlyph,
  '/kutuphane': LibraryGlyph,
  '/defterim': NotebookGlyph,
  '/anasayfa': HomeGlyph,
  '/soru-coz': SolveGlyph,
  '/ai-koc': CoachGlyph,
  '/analiz': AnalyticsGlyph,
  '/gunluk-takip': DailyGlyph,
  '/denemeler': ExamGlyph,
  '/veli': ParentGlyph,
  languages: LanguageGlyph,
}

export function sidebarGlyphFor(path, id, fallback) {
  return GLYPHS[id] ?? GLYPHS[path] ?? fallback ?? Languages
}
