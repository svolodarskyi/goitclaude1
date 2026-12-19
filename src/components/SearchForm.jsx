import { useState } from 'react'

export default function SearchForm({ onSearch }) {
  const [value, setValue] = useState('')

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSearch(value.trim())
      }}
      className="mb-6 flex gap-2"
    >
      <input
        type="search"
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
          // Clearing the field brings back the full catalog.
          if (event.target.value === '') onSearch('')
        }}
        aria-label="Search by title"
        placeholder="Search by title"
        className="min-w-0 flex-1 rounded border border-stone-300 bg-white px-3 py-2 placeholder:text-stone-500 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:placeholder:text-stone-400"
      />
      <button type="submit" className="rounded bg-stone-800 px-4 py-2 text-white dark:bg-stone-200 dark:text-stone-900">
        Search
      </button>
    </form>
  )
}
