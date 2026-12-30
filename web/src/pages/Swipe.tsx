import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import '../Swipe.css'
import { useClothing } from '../context/ClothingContext'
import { useAccounts } from '../hooks/useAccounts'
import { getImageAsset } from '../utils/imageMap'

const DEFAULT_REPURPOSE = ['List it for a swap', 'Refresh with dye', 'Use scraps for patches']
const DRAG_THRESHOLD = 120

type SwipeItem = {
  id: string
  image: string
  title: string
  size: string
  price: string
  condition: string
  email: string
  repurpose: string[]
}

export default function Swipe() {
  const { clothing } = useClothing()
  const { users } = useAccounts()

  const sellerMap = useMemo(() => new Map(users.map((user) => [user.id, user.email])), [users])

  const deck = useMemo<SwipeItem[]>(
    () =>
      clothing.map((item) => ({
        id: item.id,
        image: getImageAsset(item.image),
        title: item.title,
        size: item.size,
        price: formatPrice(item.price),
        condition: item.condition ?? 'Pre-loved',
        email: sellerMap.get(item.sellerId) ?? 'hello@restyle.com',
        repurpose: item.repurposeIdeas?.length ? item.repurposeIdeas : DEFAULT_REPURPOSE,
      })),
    [clothing, sellerMap],
  )

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState(0)
  const dragStartRef = useRef<number | null>(null)
  const draggedRef = useRef(false)

  useEffect(() => {
    setCurrentIndex(0)
    setIsFlipped(false)
    setDragOffset(0)
  }, [deck])

  if (!deck.length) {
    return (
      <div className="swipe-page empty-state">
        <h2>No community listings yet.</h2>
        <p>Be the first to share something on the ReStyle page!</p>
      </div>
    )
  }

  const currentItem = deck[currentIndex]

  const advance = () => {
    setCurrentIndex((prev) => (prev + 1) % deck.length)
    setIsFlipped(false)
    setDragOffset(0)
  }

  const retreat = () => {
    setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length)
    setIsFlipped(false)
    setDragOffset(0)
  }

  const handleAccept = () => {
    advance()
  }

  const handleReject = () => {
    advance()
  }

  const goToIndex = (index: number) => {
    setCurrentIndex(index)
    setIsFlipped(false)
    setDragOffset(0)
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragStartRef.current = event.clientX
    setIsDragging(true)
    draggedRef.current = false
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartRef.current === null) return
    const delta = event.clientX - dragStartRef.current
    if (Math.abs(delta) > 10) {
      draggedRef.current = true
    }
    setDragOffset(delta)
  }

  const handlePointerEnd = () => {
    if (!isDragging) return
    if (dragOffset > DRAG_THRESHOLD) {
      handleAccept()
    } else if (dragOffset < -DRAG_THRESHOLD) {
      handleReject()
    } else {
      setDragOffset(0)
    }
    setIsDragging(false)
    dragStartRef.current = null
  }

  const handleCardClick = () => {
    if (draggedRef.current) return
    setIsFlipped((prev) => !prev)
  }

  const sceneStyle = {
    transform: `translateX(${dragOffset}px) rotate(${dragOffset * 0.03}deg)`,
    transition: isDragging ? 'none' : 'transform 0.3s ease',
    cursor: isDragging ? 'grabbing' : 'grab',
  }

  return (
    <div className="swipe-page">
      <div className="swipe-container">
        <button className="nav-arrow" onClick={retreat}>
          &lt;
        </button>

        <div
          className="flip-card-scene"
          style={sceneStyle}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onClick={handleCardClick}
        >
          <div className={`flip-card-inner ${isFlipped ? 'is-flipped' : ''}`}>
            <div className="item-card front">
              <img src={currentItem.image} alt={currentItem.title} className="item-image" draggable="false" />
              <h2 className="item-title">{currentItem.title}</h2>
              <div className="item-details">
                <span className="item-size">Size: {currentItem.size}</span>
                <span className="item-price">{currentItem.price}</span>
              </div>
            </div>

            <div className="item-card back">
              <h2 className="item-title-back">{currentItem.title}</h2>
              <div className="item-details-back">
                <p><strong>Price:</strong> {currentItem.price}</p>
                <p><strong>Size:</strong> {currentItem.size}</p>
                <p><strong>Condition:</strong> {currentItem.condition}</p>
                <p><strong>Seller Email:</strong> {currentItem.email}</p>
                <p className="repurpose-title">Ways to Repurpose:</p>
                <ul className="repurpose-list">
                  {currentItem.repurpose.map((idea, idx) => (
                    <li key={`${currentItem.id}-idea-${idx}`}>{idea}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <button className="nav-arrow" onClick={advance}>
          &gt;
        </button>
      </div>

      <div className="action-buttons">
        <button className="action-button reject" onClick={handleReject}>
          ✖
        </button>
        <button className="action-button accept" onClick={handleAccept}>
          ❤
        </button>
      </div>

      <div className="pagination-dots">
        {deck.map((item, index) => (
          <button
            key={item.id}
            className={`dot ${index === currentIndex ? 'active' : ''}`}
            onClick={() => goToIndex(index)}
          />
        ))}
      </div>
    </div>
  )
}

function formatPrice(value?: string | number) {
  if (typeof value === 'number') {
    return `$${value.toFixed(2)}`
  }
  if (!value) {
    return '$0.00'
  }
  return value.startsWith('$') ? value : `$${value}`
}
