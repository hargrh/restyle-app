import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import '../Restyle.css'
import { getRepurposeIdeasFromGemini } from '../services/gemini'
import { useClothing } from '../context/ClothingContext'
import { useAccounts } from '../hooks/useAccounts'

const FALLBACK_IDEAS = [
  'List it for a community swap and keep it in circulation.',
  'Refresh it with dye or fabric paint for a bold new look.',
  'Turn scraps into tote bag accents or patches.',
]

const INITIAL_FORM = {
  title: '',
  size: '',
  price: '',
  condition: '',
}

export default function Restyle() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const { addClothingItem } = useClothing()
  const { currentUser, addSellingItem } = useAccounts()

  const [previewSrc, setPreviewSrc] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [showSellForm, setShowSellForm] = useState(false)
  const [sellForm, setSellForm] = useState(INITIAL_FORM)
  const [sellError, setSellError] = useState<string | null>(null)
  const [sellSuccess, setSellSuccess] = useState<string | null>(null)

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    setSelectedFile(file)
    setSuggestions([])
    setError(null)
    setSellSuccess(null)

    const reader = new FileReader()
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setPreviewSrc(reader.result)
      }
    }
    reader.readAsDataURL(file)

    setIsLoading(true)
    try {
      const ideas = await getRepurposeIdeasFromGemini(file)
      setSuggestions(ideas)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to fetch ideas right now.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSelectImage = () => {
    fileInputRef.current?.click()
  }

  const handleSellClick = () => {
    if (!currentUser) {
      setSellError('Please sign in on the Login page before posting.')
      return
    }
    if (!previewSrc) {
      setSellError('Upload a photo before creating a listing.')
      return
    }
    if (!suggestions.length) {
      setSellError('Generate repurpose ideas first, then share the item.')
      return
    }

    setSellError(null)
    setSellSuccess(null)
    setShowSellForm(true)
  }

  const handleFormChange = (field: keyof typeof sellForm, value: string) => {
    setSellForm((prev) => ({ ...prev, [field]: value }))
  }

  const handlePublishListing = (event: FormEvent) => {
    event.preventDefault()
    if (!currentUser) {
      setSellError('Sign in before posting.')
      return
    }
    if (!previewSrc) {
      setSellError('Upload a photo before posting.')
      return
    }

    const normalizedPrice = sanitizePrice(sellForm.price)
    const record = addClothingItem({
      title: sellForm.title || 'Untitled Find',
      size: sellForm.size || 'One Size',
      price: normalizedPrice,
      condition: sellForm.condition || 'Pre-loved',
      image: previewSrc,
      sellerId: currentUser.id,
      repurposeIdeas: suggestions.length ? suggestions : FALLBACK_IDEAS,
      contactEmail: currentUser.email,
    })

    addSellingItem(currentUser.id, record.id)
    setSellSuccess('Listing published! Check the Explore page to see it live.')
    setSellError(null)
    setShowSellForm(false)
    setSellForm(INITIAL_FORM)
  }

  return (
    <section className="restyle-workspace">
      <div className="restyle-grid">
        <div className="polaroid-wrapper">
          <button type="button" className="polaroid-card" onClick={handleSelectImage}>
            <div className="photo-frame">
              {previewSrc ? (
                <img
                  src={previewSrc}
                  alt={selectedFile ? `Uploaded clothing item: ${selectedFile.name}` : 'Uploaded clothing item'}
                  className="uploaded-image"
                />
              ) : (
                <div className="upload-placeholder">
                  <svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true">
                    <rect x="8" y="14" width="96" height="72" rx="6" fill="#D9D9D9" stroke="#8F8F8F" strokeWidth="3" />
                    <path
                      d="M32 70L48 50L64 62L74 52L92 70"
                      stroke="#8F8F8F"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                    <circle cx="82" cy="40" r="6" fill="#8F8F8F" />
                    <g fill="#8F8F8F">
                      <circle cx="92" cy="83" r="11" />
                    </g>
                    <path d="M92 76V90" stroke="#F3F3F3" strokeWidth="3" strokeLinecap="round" />
                    <path d="M99 83H85" stroke="#F3F3F3" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </div>
              )}
            </div>
            <p className="polaroid-caption">{previewSrc ? 'Picture Attached' : 'Attach a picture of your clothing item'}</p>
          </button>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            className="file-input"
            aria-label="Upload a clothing item image"
            onChange={handleFileChange}
          />
        </div>

        <div className="suggestions-panel">
          <h2>Ways to Repurpose:</h2>

          {isLoading && <p className="status-text">Analyzing your piece for new possibilities…</p>}

          {!isLoading && !error && suggestions.length === 0 && (
            <p className="status-text">Upload a clothing item to unlock five fresh ideas for giving it a second life.</p>
          )}

          {error && <p className="status-text error-text">{error}</p>}

          {suggestions.length > 0 && (
            <ol className="suggestions-list">
              {suggestions.map((idea, index) => (
                <li key={`${idea}-${index}`}>{idea}</li>
              ))}
            </ol>
          )}

          <div className="cta-block">
            <p>Don't like these options? Consider selling/swapping by listing it below!</p>
            <button type="button" className="swap-btn" onClick={handleSellClick}>
              Sell / Swap
            </button>
          </div>

          {showSellForm && (
            <form className="sell-form" onSubmit={handlePublishListing}>
              <label>
                <span>Item Title</span>
                <input
                  type="text"
                  value={sellForm.title}
                  onChange={(event) => handleFormChange('title', event.target.value)}
                  required
                />
              </label>
              <label>
                <span>Size</span>
                <input
                  type="text"
                  value={sellForm.size}
                  placeholder="e.g. M"
                  onChange={(event) => handleFormChange('size', event.target.value)}
                />
              </label>
              <label>
                <span>Condition</span>
                <input
                  type="text"
                  value={sellForm.condition}
                  placeholder="e.g. Gently used"
                  onChange={(event) => handleFormChange('condition', event.target.value)}
                />
              </label>
              <label>
                <span>Price (USD)</span>
                <input
                  type="text"
                  value={sellForm.price}
                  placeholder="12.00"
                  onChange={(event) => handleFormChange('price', event.target.value)}
                  required
                />
              </label>
              <button type="submit" className="swap-btn publish-btn">
                Publish Listing
              </button>
            </form>
          )}

          {sellError && <p className="status-text error-text">{sellError}</p>}
          {sellSuccess && <p className="status-text success-text">{sellSuccess}</p>}
        </div>
      </div>
    </section>
  )
}

function sanitizePrice(value: string) {
  if (!value) return '0.00'
  const numeric = Number.parseFloat(value.replace(/[^0-9.]/g, ''))
  return Number.isFinite(numeric) ? numeric.toFixed(2) : '0.00'
}
