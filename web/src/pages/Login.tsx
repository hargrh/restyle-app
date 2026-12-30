import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/ReStyle_Logo.png'
import googleLogo from '../assets/googlelogo.svg'
import '../Login.css'

import { auth, googleProvider, db } from '../firebase'
import {
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'
import {
  doc,
  setDoc,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const navigate = useNavigate()

  function validate() {
    const errs: string[] = []
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      errs.push('Enter a valid email address')
    }
    if (!password) {
      errs.push('Password is required')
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
      await signInWithEmailAndPassword(auth, email, password)
      navigate('/home')
    } catch (err: any) {
      console.error(err)
      let msg = 'Failed to log in'
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        msg = 'Invalid email or password'
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Too many failed attempts. Please try again later.'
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

      const userRef = doc(db, 'users', user.uid)
      const snap = await getDoc(userRef)

      if (!snap.exists()) {
        await setDoc(userRef, {
          displayName: user.displayName || '',
          email: (user.email || '').toLowerCase(),
          createdAt: serverTimestamp(),
        })
      }

      navigate('/home')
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
      <h1 className="jersey-25-regular">Log In</h1>
      <p>
        Welcome back! Log in to continue swapping and restyling.
      </p>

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
            placeholder="Enter your password"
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
            {loading ? 'Logging in...' : 'LOG IN'}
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
