import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import clothingSeed from '../data/clothing.json'

export type ClothingRecord = typeof clothingSeed[number]

export type NewClothingInput = Omit<ClothingRecord, 'id'> & { id?: string }

type ClothingContextValue = {
  clothing: ClothingRecord[]
  addClothingItem: (input: NewClothingInput) => ClothingRecord
}

const EXTRA_KEY = 'restyle-extra-clothing'

const ClothingContext = createContext<ClothingContextValue | null>(null)

function readStoredItems(): ClothingRecord[] {
  if (typeof window === 'undefined') {
    return []
  }

  const raw = window.localStorage.getItem(EXTRA_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as ClothingRecord[]
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.warn('Unable to parse stored clothing items', error)
    window.localStorage.removeItem(EXTRA_KEY)
    return []
  }
}

export function ClothingProvider({ children }: { children: ReactNode }) {
  const [extraItems, setExtraItems] = useState<ClothingRecord[]>([])

  useEffect(() => {
    setExtraItems(readStoredItems())
  }, [])

  const clothing = useMemo(() => [...clothingSeed, ...extraItems], [extraItems])

  const addClothingItem = (input: NewClothingInput) => {
    const id = input.id ?? `post-${Date.now()}`
    const record: ClothingRecord = {
      id,
      title: input.title,
      size: input.size,
      price: input.price,
      condition: input.condition,
      image: input.image,
      sellerId: input.sellerId,
      repurposeIdeas: input.repurposeIdeas,
      contactEmail: input.contactEmail ?? '',
    }

    setExtraItems((previous) => {
      const next = [...previous, record]
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(EXTRA_KEY, JSON.stringify(next))
      }
      return next
    })

    return record
  }

  return (
    <ClothingContext.Provider value={{ clothing, addClothingItem }}>
      {children}
    </ClothingContext.Provider>
  )
}

export function useClothing() {
  const ctx = useContext(ClothingContext)
  if (!ctx) {
    throw new Error('useClothing must be used within ClothingProvider')
  }
  return ctx
}
