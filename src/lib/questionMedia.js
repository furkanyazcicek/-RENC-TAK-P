const MARKDOWN_IMAGE = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g

function normaliseBasePath(basePath) {
  const value = String(basePath ?? '').trim()
  if (!value) return ''
  return `/${value.replace(/^\/+|\/+$/g, '')}`
}

export function resolveQuestionMediaSource(source, basePath = '') {
  const value = String(source ?? '').trim().replace(/^<|>$/g, '')
  if (!value) return null
  if (/^(?:https?:)?\/\//i.test(value) || /^(?:data:|blob:|\/)/i.test(value)) return value
  if (/^[a-z][a-z\d+.-]*:/i.test(value)) return null

  const base = normaliseBasePath(basePath)
  const relative = value.replace(/^\.\//, '')
  const url = new URL(`${base ? `${base}/` : '/'}${relative}`, 'https://drkoc.local')
  return url.pathname
}

export function splitQuestionMedia(questionText, basePath = '') {
  const media = []
  const text = String(questionText ?? '').replace(MARKDOWN_IMAGE, (token, alt, source) => {
    const resolvedSource = resolveQuestionMediaSource(source, basePath)
    if (!resolvedSource) return token
    media.push({
      src: resolvedSource,
      alt: String(alt ?? '').trim() || 'Soru görseli',
    })
    return ''
  })

  return {
    text: text.replace(/\n{3,}/g, '\n\n').trim(),
    media,
  }
}
