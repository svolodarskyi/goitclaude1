import { useEffect, useRef, useState } from 'react'

// False for undefined, null, blank strings and empty arrays.
function hasValue(value) {
  if (value === undefined || value === null) return false
  if (typeof value === 'string') return value.trim() !== ''
  if (Array.isArray(value)) return value.length > 0
  return true
}

const FIELDS = [
  ['Artist', 'artistDisplayName'],
  ['About the artist', 'artistDisplayBio'],
  ['Date', 'objectDate'],
  ['Medium', 'medium'],
  ['Dimensions', 'dimensions'],
  ['Classification', 'classification'],
  ['Department', 'department'],
  ['Culture', 'culture'],
  ['Period', 'period'],
  ['Credit line', 'creditLine'],
  ['Accession number', 'accessionNumber'],
  ['Gallery', 'GalleryNumber'],
  ['Repository', 'repository'],
]

export default function ArtworkModal({ title, imageUrl, details, onClose }) {
  const closeRef = useRef(null)
  const panelRef = useRef(null)
  const pressStartedOnBackdrop = useRef(false)
  const mainImage = details.primaryImage || details.primaryImageSmall || imageUrl
  const gallery = [...new Set([mainImage, ...(details.additionalImages ?? [])].filter(hasValue))]
  const [current, setCurrent] = useState(mainImage)
  const [failedUrls, setFailedUrls] = useState([])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      // Keep Tab / Shift+Tab inside the dialog.
      const focusable = panelRef.current?.querySelectorAll('button, a[href]')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (!panelRef.current.contains(active)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    // Hiding the page scrollbar would shift the layout, so pad by its width.
    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
    }
  }, [onClose])

  const rows = FIELDS.filter(([, key]) => hasValue(details[key]))
  const tags = (details.tags ?? []).map((tag) => tag?.term).filter(hasValue)
  const linkClass = 'text-stone-700 underline hover:text-stone-950 dark:text-stone-300 dark:hover:text-white'

  return (
    <div
      onMouseDown={(event) => {
        pressStartedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        // A drag that starts in the panel and ends outside must not close it.
        if (event.target === event.currentTarget && pressStartedOnBackdrop.current) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="artwork-modal-title"
        ref={panelRef}
        className="relative max-h-full w-full max-w-4xl overflow-y-auto rounded-lg bg-white p-5 shadow-xl dark:bg-stone-800"
      >
        <button
          ref={closeRef}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-stone-200 text-xl leading-none hover:bg-stone-300 dark:bg-stone-700 dark:hover:bg-stone-600"
        >
          ×
        </button>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            {failedUrls.includes(current) || !hasValue(current) ? (
              <div className="flex aspect-[4/5] w-full items-center justify-center rounded bg-stone-200 text-stone-500 dark:bg-stone-700 dark:text-stone-300">
                Image unavailable
              </div>
            ) : (
              <img
                src={current}
                alt={title}
                onError={() => setFailedUrls((prev) => [...prev, current])}
                className="max-h-[70vh] w-full rounded bg-stone-200 object-contain dark:bg-stone-700"
              />
            )}
            {gallery.length > 1 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {gallery.filter((url) => !failedUrls.includes(url)).map((url) => (
                  <li key={url}>
                    <button
                      type="button"
                      onClick={() => setCurrent(url)}
                      aria-label="Show this image"
                      className={`h-16 w-16 cursor-pointer overflow-hidden rounded border-2 bg-stone-200 dark:bg-stone-700 ${
                        url === current ? 'border-stone-700 dark:border-stone-200' : 'border-transparent'
                      }`}
                    >
                      <img
                        src={url}
                        alt=""
                        loading="lazy"
                        onError={() => setFailedUrls((prev) => [...prev, url])}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h2 id="artwork-modal-title" className="pr-10 text-2xl font-semibold">
              {title}
            </h2>
            {rows.length > 0 && (
              <dl className="mt-4 space-y-3">
                {rows.map(([label, key]) => (
                  <div key={key}>
                    <dt className="text-sm text-stone-500 dark:text-stone-400">{label}</dt>
                    <dd>{String(details[key])}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {tags.map((term) => (
                  <li key={term} className="rounded-full bg-stone-200 px-3 py-1 text-sm dark:bg-stone-700">
                    {term}
                  </li>
                ))}
              </ul>
            )}
            {(hasValue(details.objectURL) || hasValue(details.objectWikidata_URL)) && (
              <p className="mt-4 flex flex-wrap gap-4">
                {hasValue(details.objectURL) && (
                  <a href={details.objectURL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    View at the Met
                  </a>
                )}
                {hasValue(details.objectWikidata_URL) && (
                  <a href={details.objectWikidata_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    Wikidata
                  </a>
                )}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
