import { useCallback, useEffect, useMemo, useState } from 'react'

export type LikedItem = {
  id: string
  title: string
  image: string
  size?: string
  price?: string
}

const STORAGE_KEY = 'restyle-liked-items'

function readFromStorage(storageKey: string): Record<string, LikedItem> {
  if (typeof window === 'undefined') {
    return {}
  }

  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, LikedItem>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch (error) {
    console.warn('Unable to parse liked items from storage', error)
    window.localStorage.removeItem(storageKey)
    return {}
  }
}

export function useLikedItems(ownerId = 'guest') {
  const storageKey = `${STORAGE_KEY}-${ownerId}`
  const [likedMap, setLikedMap] = useState<Record<string, LikedItem>>(() => readFromStorage(storageKey))

  useEffect(() => {
    setLikedMap(readFromStorage(storageKey))
  }, [storageKey])

  const persist = useCallback(
    (next: Record<string, LikedItem>) => {
      setLikedMap(next)
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(storageKey, JSON.stringify(next))
      }
    },
    [storageKey],
  )

  const toggleLike = useCallback(
    (item: LikedItem) => {
      setLikedMap((previous) => {
        const next = { ...previous }
        if (next[item.id]) {
          delete next[item.id]
        } else {
          next[item.id] = item
        }

        if (typeof window !== 'undefined') {
          window.localStorage.setItem(storageKey, JSON.stringify(next))
        }

        return next
      })
    },
    [storageKey],
  )

  const likedItems = useMemo(() => Object.values(likedMap), [likedMap])
  const isLiked = useCallback((id: string) => Boolean(likedMap[id]), [likedMap])

  return { likedItems, likedMap, isLiked, toggleLike, persist }
}
