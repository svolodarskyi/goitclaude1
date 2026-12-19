import { useEffect, useState } from 'react'
import { fetchPaintings } from './api.js'
import ArtworkCard from './components/ArtworkCard.jsx'
import Loader from './components/Loader.jsx'

export default function App() {
  const [paintings, setPaintings] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchPaintings(controller.signal)
      .then(setPaintings)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })

    return () => controller.abort()
  }, [])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-semibold">Painting Catalog</h1>

      {error ? (
        <p role="alert" className="text-red-700">
          Could not load paintings. {error}
        </p>
      ) : !paintings ? (
        <Loader />
      ) : paintings.length === 0 ? (
        <p>No paintings found.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {paintings.map((painting) => (
            <ArtworkCard key={painting.id} {...painting} />
          ))}
        </ul>
      )}
    </main>
  )
}
