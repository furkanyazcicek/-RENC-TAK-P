import { useEffect, useState } from 'react'
import { protectedQuestionReference, resolveProtectedQuestionMedia } from '../lib/protectedQuestionMedia'

export default function useProtectedQuestionMedia(reference) {
  const protectedReference = protectedQuestionReference(reference)
  const [resolved, setResolved] = useState(null)
  useEffect(() => {
    if (!protectedReference) return undefined
    let active = true
    let timer
    async function refresh() {
      const url = await resolveProtectedQuestionMedia(reference)
      if (!active) return
      setResolved({ reference, url })
      if (url) timer = setTimeout(refresh, 12 * 60 * 1000)
    }
    refresh()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [reference])

  if (!protectedReference) return { url: reference || null, loading: false }
  return resolved?.reference === reference
    ? { url: resolved.url, loading: false }
    : { url: null, loading: true }
}
