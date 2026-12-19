const BASE_URL = 'https://collectionapi.metmuseum.org/public/collection'
const COUNT = 20
const BATCH_SIZE = 5
const TIMEOUT_MS = 10_000
const SEARCH_URL = `${BASE_URL}/v1.1/search?hasImages=true&medium=Paintings&offset=0&limit=40`

// An empty query lists the museum's highlights; otherwise search by title.
function searchUrl(query) {
  return query
    ? `${SEARCH_URL}&title=true&q=${encodeURIComponent(query)}`
    : `${SEARCH_URL}&isHighlight=true&q=*`
}

// fetch with a time limit, also cancelled when the caller's signal aborts.
async function getJson(url, signal) {
  signal.throwIfAborted()
  const controller = new AbortController()
  const cancel = () => controller.abort(signal.reason)
  const timer = setTimeout(
    () => controller.abort(new Error('Request timed out')),
    TIMEOUT_MS,
  )
  signal.addEventListener('abort', cancel)

  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      const error = new Error(`Request failed with status ${response.status}`)
      error.status = response.status
      throw error
    }
    return await response.json()
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', cancel)
  }
}

export async function fetchPaintings(query, signal) {
  // Search returns only IDs, so each painting needs its own request.
  // The museum blocks bursts of requests, so we go in small batches
  // and stop as soon as we have enough paintings.
  const { objectIDs } = await getJson(searchUrl(query), signal)
  const ids = objectIDs ?? [] // null when nothing matches
  const paintings = []
  let failure = null

  for (let start = 0; start < ids.length && paintings.length < COUNT; start += BATCH_SIZE) {
    const batch = ids.slice(start, start + BATCH_SIZE)
    const results = await Promise.allSettled(
      batch.map((id) => getJson(`${BASE_URL}/v1/objects/${id}`, signal)),
    )
    signal.throwIfAborted()

    for (const { status, value } of results) {
      if (status === 'fulfilled' && value.primaryImageSmall) {
        paintings.push({
          id: value.objectID,
          title: value.title,
          imageUrl: value.primaryImageSmall,
          details: value,
        })
      }
    }

    // A block shows up as 403/429, or in the browser as every request failing
    // (the refusal has no CORS header, so its status cannot be read).
    const errors = results.filter((r) => r.status === 'rejected').map((r) => r.reason)
    failure = errors[0] ?? failure
    const refused = errors.find((e) => e.status === 403 || e.status === 429)
    if (refused || errors.length === batch.length) {
      failure = refused ?? failure
      break
    }
  }

  // Show whatever arrived; fail only if there is nothing to show.
  if (paintings.length === 0 && failure) {
    throw new Error(
      `The museum API did not return any paintings and may be blocking requests. Try again later. (${failure.message})`,
    )
  }
  return paintings.slice(0, COUNT)
}
