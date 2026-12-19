import useTheme from '../useTheme.js'

export default function ThemeToggle() {
  const [dark, toggle] = useTheme()

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark theme"
      className="rounded border border-stone-300 bg-white px-3 py-2 text-lg leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:border-stone-600 dark:bg-stone-800"
    >
      {dark ? '☀' : '🌙'}
    </button>
  )
}
