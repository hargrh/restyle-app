import { useEffect, useMemo, useState, useRef } from 'react'
import '../Explore.css'
import type { ClothingRecord } from '../context/ClothingContext'
import { useClothing } from '../context/ClothingContext'
import type { UserRecord } from '../hooks/useAccounts'
import { useAccounts } from '../hooks/useAccounts'
import { useLikedItems, type LikedItem } from '../hooks/useLikedItems'
import { getImageAsset } from '../utils/imageMap'

export type ClothingListing =
  ClothingRecord & {
    priceLabel: string
    imageSrc: string
    sellerName: string
    sellerEmail: string
  }

function buildListings(clothing: ClothingRecord[], users: UserRecord[]): ClothingListing[] {
  const sellerMap = new Map(users.map((user) => [user.id, user]))
  return clothing.map((record) => {
    const seller = sellerMap.get(record.sellerId)
    return {
      ...record,
      priceLabel: formatPrice(record.price),
      imageSrc: getImageAsset(record.image),
      sellerName: seller?.name ?? 'Community Seller',
      sellerEmail: seller?.email ?? 'hello@restyle.com',
    }
  })
}

export default function Explore() {
  const { clothing } = useClothing()
  const { currentUser, users, setFavoritesForUser } = useAccounts()
  const listings = useMemo(() => buildListings(clothing, users), [clothing, users])
  const listingMap = useMemo(() => new Map(listings.map((item) => [item.id, item])), [listings])
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({})
  const [syncedUserId, setSyncedUserId] = useState<string | null>(null)
  const ownerKey = currentUser?.id ?? 'guest'
  const { likedItems, isLiked, toggleLike, persist } = useLikedItems(ownerKey)
  const isFirstSync = useRef(true)

  const likedListings = useMemo(() => likedItems.map((liked) => listingMap.get(liked.id) ?? mapLikedFallback(liked)), [likedItems, listingMap])
  const sellingListings = useMemo(() => {
    if (!currentUser?.selling?.length) {
      return []
    }
    return currentUser.selling
      .map((id) => listingMap.get(id))
      .filter((entry): entry is ClothingListing => Boolean(entry))
  }, [currentUser, listingMap])

  useEffect(() => {
    if (!currentUser) return
    if (syncedUserId === currentUser.id) return
    const nextMap: Record<string, LikedItem> = {}
    currentUser.favorites?.forEach((favId) => {
      const listing = listingMap.get(favId)
      if (listing) {
        nextMap[favId] = toLikedItem(listing)
      }
    })
    persist(nextMap)
    setSyncedUserId(currentUser.id)
  }, [currentUser, syncedUserId])

  useEffect(() => {
    if (!currentUser) return
    // Skip the first sync to avoid overwriting on mount
    if (isFirstSync.current) {
      isFirstSync.current = false
      return
    }
    
    setFavoritesForUser(currentUser.id, likedItems.map((item) => item.id))
  }, [likedItems])

  const handleFlip = (id: string) => {
    setFlippedMap((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <section className="explore-page">
      {currentUser && (
        <div className="selling-section">
          <div className="section-header">
            <h2>Your Listings</h2>
            <p>Everything you post on ReStyle appears here instantly.</p>
          </div>
          {sellingListings.length ? (
            <div className="liked-row">
              {sellingListings.map((item) => (
                <ExploreCard
                  key={`selling-${item.id}`}
                  item={item}
                  liked={isLiked(item.id)}
                  variant="mini"
                  isFlipped={false}
                  onFlip={() => undefined}
                  onToggle={() => toggleLike(toLikedItem(item))}
                />
              ))}
            </div>
          ) : (
            <p className="empty-text">Post an item from the ReStyle page to populate this row.</p>
          )}
        </div>
      )}

      <div className="liked-section">
        <div className="section-header">
          <h2>Liked Items</h2>
          <p>Anything you heart (here or on Swipe) shows up in this quick row.</p>
        </div>

        {likedListings.length ? (
          <div className="liked-row">
            {likedListings.map((item) => (
              <ExploreCard
                key={`liked-${item.id}`}
                item={item}
                liked
                variant="mini"
                isFlipped={false}
                onFlip={() => undefined}
                onToggle={() => toggleLike(toLikedItem(item))}
              />
            ))}
          </div>
        ) : (
          <p className="empty-text">Tap the heart on any piece to start a favorites row.</p>
        )}
      </div>

      <div className="market-section">
        <div className="section-header">
          <h2>Explore the Community Closet</h2>
          <p>Browse pre-loved pieces ready for their next story.</p>
        </div>

        <div className="card-grid">
          {listings.map((listing) => (
            <ExploreCard
              key={listing.id}
              item={listing}
              liked={isLiked(listing.id)}
              isFlipped={Boolean(flippedMap[listing.id])}
              onFlip={() => handleFlip(listing.id)}
              onToggle={() => toggleLike(toLikedItem(listing))}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

type ExploreCardProps = {
  item: ClothingListing
  liked?: boolean
  variant?: 'default' | 'mini'
  isFlipped?: boolean
  onFlip: () => void
  onToggle: () => void
}

function ExploreCard({ item, liked, variant = 'default', isFlipped = false, onFlip, onToggle }: ExploreCardProps) {
  const flipEnabled = variant === 'default'

  return (
    <article className={`explore-card ${variant === 'mini' ? 'explore-card--mini' : ''}`}>
      <button
        type="button"
        className={`like-button ${liked ? 'is-liked' : ''}`}
        aria-pressed={liked}
        onClick={(event) => {
          event.stopPropagation()
          onToggle()
        }}
      >
        <HeartIcon filled={liked} />
        <span className="sr-only">{liked ? 'Remove from liked items' : 'Save to liked items'}</span>
      </button>

      {flipEnabled ? (
        <div className="explore-flip-scene" onClick={onFlip}>
          <div className={`explore-flip-inner ${isFlipped ? 'is-flipped' : ''}`}>
            <div className="explore-face explore-face--front">
              <img src={item.imageSrc} alt={item.title} className="explore-card__image" />
              <div className="explore-card__body">
                <h3>{item.title}</h3>
                <div className="meta">
                  <span>Size: {item.size}</span>
                  <span>{item.priceLabel}</span>
                </div>
              </div>
            </div>
            <div className="explore-face explore-face--back">
              <div className="explore-card__body">
                <h3>{item.title}</h3>
                <p className="condition">Condition: {item.condition}</p>
                <p className="condition">Seller Email: {item.sellerEmail}</p>
                <p className="condition">Seller: {item.sellerName}</p>
                <p className="condition">Price: {item.priceLabel}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="explore-card__body">
          <img src={item.imageSrc} alt={item.title} className="explore-card__image" />
          <h3>{item.title}</h3>
          <div className="meta">
            <span>Size: {item.size}</span>
            <span>{item.priceLabel}</span>
          </div>
        </div>
      )}
    </article>
  )
}

function formatPrice(value?: string | number): string {
  if (typeof value === 'number') {
    return `$${value.toFixed(2)}`
  }
  if (!value) {
    return '$0.00'
  }
  const numeric = value.startsWith('$') ? value : `$${value}`
  return numeric
}

function toLikedItem(listing: ClothingListing): LikedItem {
  return {
    id: listing.id,
    title: listing.title,
    image: listing.imageSrc,
    size: listing.size,
    price: listing.priceLabel,
  }
}

function mapLikedFallback(item: LikedItem): ClothingListing {
  return {
    id: item.id,
    title: item.title,
    size: item.size || 'One Size',
    price: item.price || '$0.00',
    priceLabel: item.price || '$0.00',
    image: 'crewneck.png',
    imageSrc: item.image,
    condition: 'Pre-loved',
    sellerId: 'guest',
    sellerEmail: 'hello@restyle.com',
    sellerName: 'Community Seller',
    repurposeIdeas: [],
    contactEmail: 'hi'
  }
}

function HeartIcon({ filled }: { filled?: boolean }) {
  return (
    <svg className="heart-icon" viewBox="0 0 24 24" role="presentation">
      <path
        d="M12 20.5s-6.2-3.4-9-7.6c-1.8-2.9 0-7 3.6-7.6 2.2-0.4 4.1 0.9 5.4 2.8 1.3-1.9 3.2-3.2 5.4-2.8 3.6 0.6 5.4 4.7 3.6 7.6-2.8 4.2-9 7.6-9 7.6z"
        stroke="#b30032"
        strokeWidth="2"
        fill={filled ? '#b30032' : 'none'}
        strokeLinejoin="round"
      />
    </svg>
  )
}