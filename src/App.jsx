import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchPaintings } from './api.js'
import ArtworkCard from './components/ArtworkCard.jsx'
import ArtworkModal from './components/ArtworkModal.jsx'
import Loader from './components/Loader.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import SearchForm from './components/SearchForm.jsx'

export default function App() {
  const [paintings, setPaintings] = useState(null)
  const [error, setError] = useState(null)
  // `attempt` changes on every submit, so searching the same text retries.
  const [search, setSearch] = useState({ query: '', attempt: 0 })
  const { query } = search
  const [selected, setSelected] = useState(null)
  const openerRef = useRef(null)

  const openPainting = (painting, opener) => {
    openerRef.current = opener
    setSelected(painting)
  }
  const closeModal = useCallback(() => {
    setSelected(null)
    if (openerRef.current?.isConnected) openerRef.current.focus()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setPaintings(null)
    setError(null)
    setSelected(null)

    fetchPaintings(query, controller.signal)
      .then(setPaintings)
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error(err)
        setError(err.message)
      })

    return () => controller.abort()
  }, [search])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Painting Catalog</h1>
        <ThemeToggle />
      </div>

      <SearchForm
        onSearch={(text) => setSearch((prev) => ({ query: text, attempt: prev.attempt + 1 }))}
      />

      {error ? (
        <p role="alert" className="text-red-700 dark:text-red-400">
          Server error. Please try your request again in a minute.
        </p>
      ) : !paintings ? (
        <Loader />
      ) : paintings.length === 0 ? (
        <p role="status">{query ? `No paintings found for “${query}”.` : 'No paintings found.'}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {paintings.map((painting) => (
            <ArtworkCard
              key={painting.id}
              {...painting}
              onOpen={(opener) => openPainting(painting, opener)}
            />
          ))}
        </ul>
      )}
      {selected && <ArtworkModal {...selected} onClose={closeModal} />}
    </main>
  )
}
