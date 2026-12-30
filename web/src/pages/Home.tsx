import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth, db } from '../firebase'
import { doc, getDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import '../Home.css'

export default function Home() {
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState<string | null>(null)

  useEffect(() => {
    // Listen for login state, works even after page reload
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setFirstName(null)
        return
      }

      const ref = doc(db, 'users', user.uid)
      const snap = await getDoc(ref)

      if (snap.exists()) {
        const data = snap.data() as any
        if (data.firstName) {
          setFirstName(data.firstName)
        } else if (data.displayName) {
          setFirstName(String(data.displayName).split(' ')[0])
        } else {
          setFirstName(null)
        }
      } else {
        setFirstName(null)
      }
    })

    // cleanup listener on unmount
    return () => unsub()
  }, [])

  return (
    <section className="home-section">
      {/* Greeting */}
      <h1 className="greeting">
        {firstName ? `Hi ${firstName}!` : 'Hi!'}
      </h1>
      <p className="subheading">What would you like to do?</p>

      {/* Cards Container */}
      <div className="cards-container">
        <button
          className="action-card"
          onClick={() => navigate('/restyle')}
        >
          <h2>ReStyle</h2>
          <hr className="card-divider" />
          <p>Have old clothing and want to repurpose it? Use our restyle tool to get inspired!</p>
        </button>

        <button
          className="action-card"
          onClick={() => navigate('/swipe')}
        >
          <h2>Swipe</h2>
          <hr className="card-divider" />
          <p>See recommended clothes by swiping left or right on 10 options!</p>
        </button>

        <button
          className="action-card"
          onClick={() => navigate('/explore')}
        >
          <h2>Explore</h2>
          <hr className="card-divider" />
          <p>Swap or buy clothing by scrolling through all available listings!</p>
        </button>
      </div>
    </section>
  )
}
