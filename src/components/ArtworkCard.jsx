import { useState } from 'react'

export default function ArtworkCard({ title, imageUrl, onOpen }) {
  const [failed, setFailed] = useState(false)

  return (
    <li className="overflow-hidden rounded-lg bg-white shadow transition hover:shadow-lg dark:bg-stone-800">
      <button
        type="button"
        onClick={(event) => onOpen(event.currentTarget)}
        className="block w-full cursor-pointer text-left"
      >
        {failed ? (
          <div className="flex aspect-[4/5] w-full items-center justify-center bg-stone-200 text-stone-500 dark:bg-stone-700 dark:text-stone-300">
            Image unavailable
          </div>
        ) : (
          <img
            src={imageUrl}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
            className="aspect-[4/5] w-full bg-stone-200 object-contain dark:bg-stone-700"
          />
        )}
        <span className="block p-3 font-medium">{title}</span>
      </button>
    </li>
  )
}
