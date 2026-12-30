import {
  BarChart3, BookOpen, CalendarDays, CircleHelp, ClipboardCheck, Globe, GraduationCap,
  House, MessagesSquare, MessageCircleQuestion, NotebookPen, UsersRound, Target, UserRound, Video,
} from 'lucide-react'

const GLYPHS = {
  '/ogretmen': UsersRound,
  '/topluluk': MessagesSquare,
  '/odevler': ClipboardCheck,
  '/sorular': MessageCircleQuestion,
  '/mesajlar': MessagesSquare,
  '/ogretmen/canli-dersler': Video,
  '/canli-dersler': Video,
  '/kutuphane': BookOpen,
  '/defterim': NotebookPen,
  '/anasayfa': House,
  '/soru-coz': CircleHelp,
  '/ai-koc': GraduationCap,
  '/analiz': BarChart3,
  '/gunluk-takip': CalendarDays,
  '/denemeler': Target,
  '/veli': UserRound,
  languages: Globe,
}

export function sidebarGlyphFor(path, id, fallback) {
  return GLYPHS[id] ?? GLYPHS[path] ?? fallback ?? Globe
}
