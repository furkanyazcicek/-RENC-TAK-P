import { useLayoutEffect, useState } from 'react'

const preferenceKey = 'drkoc-student-theme'
let temporaryDark

export function readDarkMode() {
  if (temporaryDark !== undefined) return temporaryDark
  try {
    return localStorage.getItem(preferenceKey) === 'dark'
  } catch {
    return false
  }
}

export function useColorMode(enabled = true) {
  const [dark, setDark] = useState(readDarkMode)

  useLayoutEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    const previous = root.classList.contains('dark')
    const sync = event => {
      if (event.key !== preferenceKey && event.key !== null) return
      temporaryDark = undefined
      setDark(readDarkMode())
    }
    root.classList.toggle('dark', dark)
    window.addEventListener('storage', sync)
    return () => {
      root.classList.toggle('dark', previous)
      window.removeEventListener('storage', sync)
    }
  }, [dark, enabled])

  function toggleTheme() {
    const next = !dark
    setDark(next)
    try {
      localStorage.setItem(preferenceKey, next ? 'dark' : 'light')
      temporaryDark = undefined
    } catch {
      // Depolama engelliyse tercih açık sekmede sayfalar arasında korunur.
      temporaryDark = next
    }
  }

  return [dark, toggleTheme]
}
