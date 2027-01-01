import { createElement, forwardRef } from 'react'
import { iconCells } from './artIconAtlas.js'

export const APP_MARK_SRC = '/images/deniz/ucak.webp'

const base = '/images/interface/'
const selectedVariants = {
  'line-heart': 'heart-filled',
  'line-bookmark': 'bookmark-filled',
  'line-home': 'home',
  'line-chart': 'chart',
  'line-layers': 'layers',
  'line-user': 'account',
}

function artPath(asset) {
  if (asset.startsWith('@')) return `${base}${asset.slice(1)}.webp`
  const cell = iconCells.get(asset)
  return `${base}social/${cell?.file ?? asset + '.webp'}`
}

/**
 * ImageGen görselleri, ortak SVG kutusu içinde mevcut ikon API'sini korur.
 * Çizgi simgeleri oluşturulan piksel maskesini kullanarak metnin rengini
 * devralır. Ders, ödül ve diğer renkli işaretlerde görselin kendi rengi kalır.
 */
function artwork(asset, source) {
  const semanticName = asset.replace(/^line-/, '').replace(/^@/, '')
  const Icon = forwardRef(function Art({ size = 24, className = '', style, fill, monochrome = false, strokeWidth, absoluteStrokeWidth, children, title, ...props }, ref) {
    const selectedAsset = fill === 'currentColor' && selectedVariants[asset] ? selectedVariants[asset] : asset
    const line = monochrome || selectedAsset.startsWith('line-') || ['@check', '@filter', '@photo'].includes(selectedAsset)
    const url = source ?? artPath(selectedAsset)
    const cell = iconCells.get(selectedAsset)
    const viewBox = !line && cell ? `${cell.column * 72} ${cell.row * 72} 72 72` : '0 0 72 72'
    const semantic = props['aria-label'] || title
    const element = line
      ? createElement('rect', { width: 72, height: 72, fill: 'currentColor' })
      : createElement('image', {
          href: url,
          width: cell ? cell.columns * 72 : 72,
          height: cell ? cell.rows * 72 : 72,
          preserveAspectRatio: 'xMidYMid meet',
        })
    return createElement('svg', {
      ref,
      viewBox,
      width: size,
      height: size,
      'aria-hidden': semantic ? undefined : true,
      role: semantic ? 'img' : undefined,
      ...props,
      className: `art-icon art-icon--${line ? 'line' : 'color'} ${className}`,
      'data-art': semanticName,
      'data-filled': fill === 'currentColor' || undefined,
      style: {
        '--art-size': typeof size === 'number' ? `${size}px` : size,
        ...(line && { '--art-image': `url("${url}")` }),
        ...(line && cell && {
          '--art-mask-size': `${cell.columns * 100}% ${cell.rows * 100}%`,
          '--art-mask-position': `${cell.column / Math.max(1, cell.columns - 1) * 100}% ${cell.row / Math.max(1, cell.rows - 1) * 100}%`,
        }),
        ...style,
      },
    }, title && createElement('title', null, title), element, children)
  })
  Icon.displayName = `Artwork(${semanticName})`
  return Icon
}

const artBySubject = {
  Matematik: 'math',
  Geometri: 'math',
  Fizik: 'physics',
  Kimya: 'chemistry',
  Biyoloji: 'biology',
  Türkçe: 'turkish',
  Edebiyat: 'turkish',
  'Türk Dili ve Edebiyatı': 'turkish',
}

export function SubjectArt({ subject }) {
  const asset = artBySubject[subject] ?? 'all'
  return createElement('img', {
    className: 'subject-art',
    src: `${base}subject-${asset}.webp`,
    width: 20,
    height: 20,
    alt: '',
  })
}

// Küçük kontroller, büyütüldüğünde de net kalan çizgi simgeleri kullanır.
// Renkli ders görselleri ve rozetler aşağıda kendi çizimlerini korur.
export {
  AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, ArrowDown, ArrowUp, Bell, BellOff,
  BellRing, BookOpen, Calendar, CalendarClock, CalendarDays, Check, CheckCircle, CheckCircle2,
  CheckSquare, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleAlert, CircleHelp,
  Clock, Clock3, Copy, Download, Ellipsis, ExternalLink, Eye, EyeOff, Filter, FolderOpen,
  HelpCircle, History, Info, Link2, ListChecks, Loader2, LoaderCircle, Lock, LogIn, LogOut,
  Mail, Menu, MessageCircle, MessageSquareText, MessagesSquare, Minus, MoreHorizontal,
  MoreVertical, NotebookPen, Plus, RefreshCw, Search, Send, SlidersHorizontal, ThumbsDown,
  ThumbsUp, Trash2, Upload, UserCheck, UserPlus, UserRound, Users, UsersRound, X, XCircle,
} from 'lucide-react'

export const Activity = artwork('activity')
export const AlarmClock = artwork('alarm')
export const Archive = artwork('line-archive')
export const ArrowDownRight = artwork('line-trend-down-right')
export const ArrowLeftRight = artwork('horizontal')
export const ArrowUpRight = artwork('line-trend-up-right')
export const Atom = artwork('atom')
export const AudioLines = artwork('wave')
export const AudioWaveform = artwork('wave')
export const Award = artwork('award')
export const BadgeCheck = artwork('seal')
export const BarChart = artwork('line-bar-chart')
export const BarChart3 = artwork('line-bar-chart')
export const Battery = artwork('battery')
export const BatteryCharging = artwork('battery-charging')
export const Beaker = artwork('beaker')
export const BookCheck = artwork('line-book-check')
export const BookMarked = artwork('book-marked')
export const BookOpenCheck = artwork('line-book-check')
export const BookOpenText = artwork('line-book')
export const Bookmark = artwork('line-bookmark')
export const Bot = artwork('bot')
export const Boxes = artwork('boxes')
export const Brain = artwork('brain-atom')
export const BrainCircuit = artwork('brain-circuit')
export const Briefcase = artwork('briefcase')
export const Calculator = artwork('line-calculator')
export const CalendarCheck = artwork('calendar-check')
export const CalendarCheck2 = artwork('calendar-check')
export const CalendarPlus = artwork('calendar-plus')
export const CalendarRange = artwork('calendar-range')
export const CalendarX2 = artwork('calendar-x')
export const Camera = artwork('line-camera')
export const ChartNoAxesCombined = artwork('line-chart')
export const CheckCheck = artwork('check-double')
export const CheckSquare2 = artwork('line-checkbox')
export const Circle = artwork('line-circle')
export const CircleDot = artwork('line-circle-dot')
export const CircleUserRound = artwork('line-account')
export const CircuitBoard = artwork('circuit')
export const ClipboardCheck = artwork('line-clipboard-check')
export const ClipboardList = artwork('line-clipboard')
export const Cloud = artwork('cloud')
export const CloudOff = artwork('line-cloud-off')
export const CloudSun = artwork('cloud-sun')
export const CloudUpload = artwork('line-cloud-upload')
export const Command = artwork('line-command')
export const Compass = artwork('compass')
export const CornerDownLeft = artwork('corner-down-left')
export const CornerDownRight = artwork('corner-down-right')
export const CornerUpRight = artwork('corner-up-right')
export const Crosshair = artwork('crosshair')
export const Crown = artwork('crown')
export const Database = artwork('line-database')
export const Dices = artwork('dice')
export const Dna = artwork('dna')
export const DoorOpen = artwork('door-open')
export const Droplet = artwork('droplet')
export const Droplets = artwork('droplets')
export const Earth = artwork('globe')
export const Eraser = artwork('line-eraser')
export const Experience = artwork('@tecrube')
export const FilePlus = artwork('line-file-plus')
export const FileStack = artwork('file-stack')
export const FileText = artwork('line-document')
export const FileUp = artwork('file-up')
export const Files = artwork('files')
export const Film = artwork('film')
export const Flag = artwork('flag')
export const Flame = artwork('flame')
export const FlaskConical = artwork('@subject-chemistry')
export const FolderInput = artwork('line-folder-input')
export const FolderPlus = artwork('line-folder-plus')
export const Footprints = artwork('footsteps')
export const Gauge = artwork('gauge')
export const GitBranch = artwork('git-branch')
export const GitCompareArrows = artwork('git-compare')
export const Globe = artwork('globe')
export const Globe2 = artwork('globe')
export const GraduationCap = artwork('graduation')
export const Grid3x3 = artwork('grid')
export const Hand = artwork('line-hand')
export const Headphones = artwork('headphones')
export const Heart = artwork('line-heart')
export const HeartCrack = artwork('heart-crack')
export const Highlighter = artwork('line-highlighter')
export const Home = artwork('line-home')
export const House = artwork('line-home')
export const Image = artwork('@photo')
export const ImageOff = artwork('line-image-off')
export const ImagePlus = artwork('line-image-plus')
export const Inbox = artwork('line-inbox')
export const KeyRound = artwork('key')
export const Landmark = artwork('landmark')
export const Languages = artwork('globe')
export const Laptop = artwork('line-laptop')
export const LassoSelect = artwork('line-lasso')
export const Layers = artwork('line-layers')
export const Layers3 = artwork('line-layers')
export const LayoutDashboard = artwork('layout')
export const LayoutTemplate = artwork('layout')
export const Leaf = artwork('leaf')
export const Library = artwork('line-book')
export const LibraryBig = artwork('line-layers')
export const Lightbulb = artwork('bulb')
export const LineChart = artwork('science-line-chart')
export const List = artwork('list')
export const ListTodo = artwork('list-todo')
export const LocateFixed = artwork('crosshair')
export const LockKeyhole = artwork('line-lock')
export const Magnet = artwork('magnet')
export const Map = artwork('map')
export const MapPin = artwork('line-map-pin')
export const MapPinned = artwork('line-map-pin')
export const Maximize = artwork('line-expand')
export const Maximize2 = artwork('line-expand')
export const MessageCircleQuestion = artwork('question-chat')
export const MessageSquarePlus = artwork('chat-plus')
export const MessageSquareQuote = artwork('quote')
export const Mic = artwork('line-microphone')
export const MicOff = artwork('line-mic-off')
export const Microscope = artwork('microscope')
export const Minimize2 = artwork('line-compress')
export const Monitor = artwork('line-monitor')
export const MonitorPlay = artwork('line-monitor-play')
export const MonitorUp = artwork('line-monitor-up')
export const Moon = artwork('line-moon')
export const Mountain = artwork('mountain')
export const Mouse = artwork('line-mouse')
export const MousePointer2 = artwork('line-cursor')
export const MousePointerClick = artwork('pointer-click')
export const MoveHorizontal = artwork('horizontal')
export const MoveRight = artwork('line-forward')
export const MoveUpRight = artwork('line-external')
export const Music2 = artwork('music')
export const Network = artwork('network')
export const PanelLeft = artwork('panel')
export const Paperclip = artwork('line-attachment')
export const PartyPopper = artwork('party')
export const Pause = artwork('line-pause')
export const Pen = artwork('pen')
export const PenLine = artwork('line-pencil')
export const Pencil = artwork('line-pencil')
export const Percent = artwork('percent')
export const Phone = artwork('line-phone')
export const PhoneOff = artwork('line-phone-off')
export const PieChart = artwork('line-pie-chart')
export const Pin = artwork('line-pin')
export const PinOff = artwork('line-pin-off')
export const Pipette = artwork('pipette')
export const Play = artwork('line-play')
export const Pointer = artwork('line-hand')
export const Presentation = artwork('line-presentation')
export const Printer = artwork('printer')
export const QuestionPoint = artwork('question-point', APP_MARK_SRC)
export const SearchShortcutIcons = {
  Home: artwork('search-home', APP_MARK_SRC),
  Study: artwork('@analysis/calendar'),
  Analysis: artwork('@analysis/trend'),
  Notebook: artwork('@analysis/study'),
}
export const HomeIcons = {
  Bell: artwork('home-bell'),
  Moon: artwork('home-moon'),
  Sun: artwork('home-sun'),
}
export const QuestionFilterIcons = {
  Suitable: artwork('filter-suitable'),
  Unanswered: artwork('filter-unanswered'),
  Solved: artwork('filter-solved'),
  Newest: artwork('filter-newest'),
  Popular: artwork('filter-popular'),
  Friends: artwork('filter-friends'),
  Funnel: artwork('filter-funnel'),
  Search: artwork('filter-search'),
  Reset: artwork('filter-reset'),
  Close: artwork('line-filter-close'),
  Down: artwork('line-filter-down'),
  Check: artwork('line-filter-check'),
  Apply: artwork('line-filter-apply'),
}
export const SolutionWrite = artwork('solution-write')
export const SolutionCamera = artwork('solution-camera')
export const SolutionGallery = artwork('solution-gallery')
export const SolutionPrivacy = artwork('solution-privacy')
export const SolutionDiscussion = artwork('solution-discussion')
export const SolutionBest = artwork('solution-best')
export const SolutionHelpful = artwork('solution-helpful')
export const SolutionVerified = artwork('solution-verified')
export const Radio = artwork('radio-tower')
export const RadioTower = artwork('radio-tower')
export const Redo2 = artwork('line-redo')
export const RefreshCcw = artwork('line-refresh')
export const Repeat = artwork('line-repeat')
export const Repeat2 = artwork('line-repeat')
export const Rocket = artwork('rocket')
export const RotateCcw = artwork('line-refresh')
export const Route = artwork('route')
export const Ruler = artwork('line-ruler')
export const Save = artwork('line-save')
export const Scale = artwork('scale')
export const ScanLine = artwork('scan')
export const ScanSearch = artwork('line-search')
export const ScanText = artwork('scan-text')
export const School = artwork('school')
export const Scroll = artwork('scroll')
export const SearchCheck = artwork('search-check')
export const Settings = artwork('settings')
export const Settings2 = artwork('line-settings2')
export const Shapes = artwork('shapes')
export const Share = artwork('share')
export const ShieldAlert = artwork('line-shield-alert')
export const ShieldCheck = artwork('shield')
export const ShieldQuestion = artwork('shield-question')
export const Shuffle = artwork('line-shuffle')
export const SkipBack = artwork('skip-back')
export const SkipForward = artwork('skip-forward')
export const Skull = artwork('skull')
export const Smartphone = artwork('line-phone-mobile')
export const Sparkles = artwork('sparkles')
export const Split = artwork('split')
export const Sprout = artwork('sprout')
export const Square = artwork('line-stop')
export const SquareCheck = artwork('line-checkbox')
export const Star = artwork('star')
export const StepForward = artwork('step-forward')
export const Stethoscope = artwork('stethoscope')
export const Students = artwork('students')
export const Sun = artwork('line-sun')
export const SwitchCamera = artwork('camera-switch')
export const Swords = artwork('swords')
export const Table = artwork('table')
export const Target = artwork('target')
export const Terminal = artwork('line-terminal-icon')
export const TestTube2 = artwork('test-tube')
export const TestTubes = artwork('test-tube')
export const Text = artwork('line-type')
export const Thermometer = artwork('thermometer')
export const Timer = artwork('line-timer')
export const ToggleLeft = artwork('toggle')
export const TrendingDown = artwork('line-trend-down')
export const TrendingUp = artwork('line-trend-up')
export const Triangle = artwork('line-triangle')
export const TriangleAlert = artwork('warning')
export const Trophy = artwork('trophy')
export const Type = artwork('line-type')
export const Undo2 = artwork('line-undo')
export const User = artwork('line-user')
export const UserX = artwork('user-x')
export const Video = artwork('line-video')
export const VideoOff = artwork('line-video-off')
export const Volume2 = artwork('line-speaker')
export const VolumeX = artwork('line-speaker-off')
export const WandSparkles = artwork('wand')
export const Waves = artwork('waves')
export const Wifi = artwork('line-wifi')
export const WifiOff = artwork('line-wifi-off')
export const Wind = artwork('wind')
export const Wrench = artwork('wrench')
export const Zap = artwork('bolt')
export const ZoomIn = artwork('zoom-in')
export const ZoomOut = artwork('line-zoom-out')
