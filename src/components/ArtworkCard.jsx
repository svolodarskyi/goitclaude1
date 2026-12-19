import { useState } from 'react'

export default function ArtworkCard({ title, imageUrl }) {
  const [failed, setFailed] = useState(false)

  return (
    <li className="overflow-hidden rounded-lg bg-white shadow dark:bg-stone-800">
      {failed ? (
        <div className="flex aspect-[4/5] w-full items-center justify-center bg-stone-200 text-stone-500 dark:bg-stone-700 dark:text-stone-300">
          Image unavailable
        </div>
      ) : (
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          onError={() => setFailed(true)}
          className="aspect-[4/5] w-full bg-stone-200 object-contain dark:bg-stone-700"
        />
      )}
      <h2 className="p-3 font-medium">{title}</h2>
    </li>
  )
}
