export default function Loader() {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-24">
      <span className="size-8 animate-spin rounded-full border-4 border-stone-300 border-t-stone-800 dark:border-stone-600 dark:border-t-stone-200" />
      <span>Loading…</span>
    </div>
  )
}
