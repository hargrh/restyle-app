import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/ReStyle_Logo.png'
import googleLogo from '../assets/googlelogo.svg'
import '../GetStarted.css'

import { auth, googleProvider, db } from '../firebase'
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
} from 'firebase/auth'
import {
  doc,
  setDoc,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore'

export default function GetStarted() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const navigate = useNavigate()

  function validate() {
    const errs: string[] = []
    if (!firstName.trim()) errs.push('First name is required')
    if (!lastName.trim()) errs.push('Last name is required')
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      errs.push('Enter a valid email address')
    }
    if (password.length < 6) {
      errs.push('Password must be at least 6 characters')
    }
    return errs
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (errs.length > 0) return

    setLoading(true)
    try {
      // 1) Create auth user
      const cred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )

      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim()

      // 2) Update displayName in Auth (optional but nice)
      if (fullName) {
        await updateProfile(cred.user, { displayName: fullName })
      }

      // 3) Create Firestore user profile
      const userRef = doc(db, 'users', cred.user.uid)
      await setDoc(userRef, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        displayName: fullName,
        email: email.toLowerCase(),
        createdAt: serverTimestamp(),
      })

      // 4) Go to main app page
      navigate('/home')
    } catch (err: any) {
      console.error(err)
      // Friendlier messages for common Firebase errors
      let msg = 'Failed to create account'
      if (err.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists'
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Enter a valid email address'
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password is too weak'
      }
      setErrors([msg])
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogleSignIn() {
    setErrors([])
    setGoogleLoading(true)
    try {
const result = await signInWithPopup(auth, googleProvider)
const user = result.user

const displayName = user.displayName || ""
const [firstName = "", lastName = ""] = displayName.split(" ")

const userRef = doc(db, "users", user.uid)
const snap = await getDoc(userRef)

// First-time Google login → create profile doc
if (!snap.exists()) {
  await setDoc(userRef, {
    firstName,
    lastName,
    displayName,
    email: (user.email || "").toLowerCase(),
    createdAt: serverTimestamp(),
  })
}

navigate("/home")

    } catch (err: any) {
      console.error(err)
      let msg = 'Google sign-in failed'
      if (err.code === 'auth/popup-closed-by-user') {
        msg = 'Sign-in popup was closed'
      }
      setErrors([msg])
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <section>
      <Link to="/">
        <img src={logo} alt="ReStyle logo" className="restyle-logo" />
      </Link>
      <h1 className="jersey-25-regular">Get Started</h1>
      <p>
        Create an account to start listing, swapping, and getting suggestions
        for repurposing fabrics.
      </p>

      {/* Animated Thread */}
      <svg className="thread-svg" viewBox="0 0 1400 400" preserveAspectRatio="none">
        <path
          className="thread-path"
          d="M 0,200 Q 350,100 700,200 T 1400,200"
          fill="none"
          stroke="#FAA968"
          strokeWidth="3"
        />
      </svg>

      <form onSubmit={handleSubmit} aria-describedby="form-errors">
        <div>
          <label htmlFor="firstName">First Name</label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="lastName">Last Name</label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            required
          />
        </div>

        <div className="or-container" aria-hidden="true">
          <div className="or-line" />
          <div className="or-text">or</div>
          <div className="or-line" />
        </div>

        <div>
          <button
            type="button"
            className="google-btn"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
          >
            <img src={googleLogo} alt="Google" />
            {googleLoading ? 'Connecting…' : 'Continue with Google'}
          </button>
        </div>

        <div>
          <button type="submit" disabled={loading}>
            {loading ? 'Starting...' : 'START'}
          </button>
        </div>

        {errors.length > 0 && (
          <div id="form-errors" role="alert">
            <ul>
              {errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </section>
  )
}
