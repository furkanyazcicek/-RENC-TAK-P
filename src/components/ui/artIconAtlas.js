// ImageGen görselleri, ArtIcon içinde 72 birimlik hücrelerle gösterilir.
const sheets = [
  { file: 'ana-sayfa-ust.webp', columns: 3, rows: 1, names: ['home-bell', 'home-moon', 'home-sun'] },
  { file: 'soru-filtreleri.webp', columns: 3, rows: 3, names: [
    'filter-suitable', 'filter-unanswered', 'filter-solved',
    'filter-newest', 'filter-popular', 'filter-friends',
    'filter-funnel', 'filter-search', 'filter-reset',
  ] },
  { file: 'soru-filtreleri-cizgi.webp', columns: 2, rows: 2, names: [
    'line-filter-close', 'line-filter-down', 'line-filter-check', 'line-filter-apply',
  ] },
  { file: 'cozumler.webp', columns: 2, rows: 2, names: [
    'solution-discussion', 'solution-best', 'solution-helpful', 'solution-verified',
  ] },
  { file: 'cozum.webp', columns: 2, rows: 2, names: [
    'solution-write', 'solution-camera', 'solution-gallery', 'solution-privacy',
  ] },
  { file: 'sheet-line.webp', columns: 12, rows: 11, names: [
    'line-account', 'line-add', 'line-archive', 'line-arrow-down', 'line-arrow-up', 'line-attachment', 'line-back', 'line-bar-chart',
    'line-bell', 'line-book', 'line-book-check', 'line-bookmark', 'line-calculator', 'line-calendar', 'line-calendar-clock', 'line-camera',
    'line-chart', 'line-chat', 'line-checkbox', 'line-circle', 'line-circle-dot', 'line-clipboard', 'line-clipboard-check', 'line-clock',
    'line-close', 'line-cloud-off', 'line-cloud-upload', 'line-command', 'line-compress', 'line-copy', 'line-cursor', 'line-database',
    'line-dislike', 'line-document', 'line-down', 'line-download', 'line-eraser', 'line-expand', 'line-external', 'line-eye',
    'line-eye-off', 'line-file-plus', 'line-folder-input', 'line-folder-open', 'line-folder-plus', 'line-forward', 'line-hand', 'line-heart',
    'line-help', 'line-highlighter', 'line-home', 'line-image-off', 'line-image-plus', 'line-inbox', 'line-laptop', 'line-lasso',
    'line-layers', 'line-like', 'line-link', 'line-lock', 'line-login', 'line-logout', 'line-mail', 'line-map-pin',
    'line-menu', 'line-messages', 'line-mic-off', 'line-microphone', 'line-minus', 'line-monitor', 'line-monitor-play', 'line-monitor-up',
    'line-moon', 'line-more', 'line-mouse', 'line-next', 'line-notebook', 'line-pause', 'line-pencil', 'line-people',
    'line-phone', 'line-phone-mobile', 'line-phone-off', 'line-pie-chart', 'line-pin', 'line-pin-off', 'line-play', 'line-presentation',
    'line-redo', 'line-refresh', 'line-repeat', 'line-ruler', 'line-save', 'line-search', 'line-send', 'line-settings2',
    'line-shield-alert', 'line-shuffle', 'line-sliders', 'line-speaker', 'line-speaker-off', 'line-stop', 'line-sun', 'line-terminal-icon',
    'line-timer', 'line-trash', 'line-trend-down', 'line-trend-down-right', 'line-trend-up', 'line-trend-up-right', 'line-triangle', 'line-type',
    'line-undo', 'line-upload', 'line-user', 'line-user-check', 'line-user-plus', 'line-video', 'line-video-off', 'line-wifi',
    'line-wifi-off', 'line-zoom-out',
  ] },
  { file: 'sheet-color.webp', columns: 12, rows: 11, names: [
    'account', 'activity', 'alarm', 'alert-circle', 'atom', 'award', 'battery', 'battery-charging',
    'beaker', 'bell-off', 'bell-ring', 'bolt', 'book-marked', 'bookmark-filled', 'bot', 'boxes',
    'brain-atom', 'brain-circuit', 'briefcase', 'bulb', 'calendar-check', 'calendar-plus', 'calendar-range', 'calendar-x',
    'camera-switch', 'chart', 'chat-plus', 'check-circle', 'check-double', 'circuit', 'cloud', 'cloud-sun',
    'compass', 'corner-down-left', 'corner-down-right', 'corner-up-right', 'crosshair', 'crown', 'dice', 'dna',
    'door-open', 'droplet', 'droplets', 'file-stack', 'file-up', 'files', 'film', 'flag',
    'flame', 'footsteps', 'gauge', 'git-branch', 'git-compare', 'globe', 'graduation', 'grid',
    'headphones', 'heart-crack', 'heart-filled', 'home', 'horizontal', 'info', 'key', 'landmark',
    'layers', 'layout', 'leaf', 'list', 'list-todo', 'loader', 'magnet', 'map',
    'microscope', 'more-vertical', 'mountain', 'music', 'network', 'panel', 'party', 'pen',
    'percent', 'pipette', 'pointer-click', 'previous', 'printer', 'question-chat', 'quote', 'radio-tower',
    'rocket', 'route', 'scale', 'scan', 'scan-text', 'school', 'science-line-chart', 'scroll',
    'seal', 'search-check', 'settings', 'shapes', 'share', 'shield', 'shield-question', 'skip-back',
    'skip-forward', 'skull', 'sparkles', 'split', 'sprout', 'star', 'step-forward', 'stethoscope',
    'students', 'swords', 'table', 'target', 'test-tube', 'thermometer', 'toggle', 'trophy',
    'up', 'user-x', 'wand', 'warning', 'wave', 'waves', 'wind', 'wrench',
    'x-circle', 'zoom-in',
  ] },
]

export const iconCells = new Map(sheets.flatMap(({ file, columns, rows, names }) =>
  names.map((name, index) => [name, {
    file, columns, rows, column: index % columns, row: Math.floor(index / columns),
  }])
))
