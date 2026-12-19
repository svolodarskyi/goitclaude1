import { useEffect, useState } from 'react'

const root = document.documentElement
const media = matchMedia('(prefers-color-scheme: dark)')

function readStored() {
  try {
    return localStorage.getItem('theme')
  } catch {
    return null
  }
}

function apply(dark) {
  root.classList.toggle('dark', dark)
}

export default function useTheme() {
  const [dark, setDark] = useState(() => root.classList.contains('dark'))

  useEffect(() => {
    // Keep in sync with other tabs and, until the user chooses, with the OS.
    const onStorage = (event) => {
      if (event.key !== 'theme' && event.key !== null) return
      const stored = readStored()
      const next = stored ? stored === 'dark' : media.matches
      apply(next)
      setDark(next)
    }
    const onMedia = () => {
      if (readStored()) return
      apply(media.matches)
      setDark(media.matches)
    }
    window.addEventListener('storage', onStorage)
    media.addEventListener('change', onMedia)
    return () => {
      window.removeEventListener('storage', onStorage)
      media.removeEventListener('change', onMedia)
    }
  }, [])

  function toggle() {
    // Read the live DOM state, so stale renders and fast double clicks stay correct.
    const next = !root.classList.contains('dark')
    apply(next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // Storage unavailable: the theme still applies for this visit.
    }
    setDark(next)
  }

  return [dark, toggle]
}
