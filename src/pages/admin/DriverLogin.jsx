import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signInDriver } from '../../lib/adminAuth'
import { useAdminAuth } from '../../context/AdminAuthContext'

export default function DriverLogin() {
  const navigate = useNavigate()
  const { role, loading: authLoading } = useAdminAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!authLoading && role === 'driver') navigate('/driver', { replace: true })
  }, [authLoading, role, navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signInDriver(email, password)
      navigate('/driver', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in. Check your details and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FDFCFB] px-4 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9b512f]">Jamupet Transit</p>
        <h1 className="mt-3 text-2xl font-semibold text-stone-900">Driver portal</h1>
        <p className="mt-2 text-sm text-stone-600">Sign in to view your assigned trips and update trip progress.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-stone-700">Email address
            <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:border-[#9b512f] focus:outline-none focus:ring-2 focus:ring-[#9b512f]/15" />
          </label>
          <label className="block text-sm font-medium text-stone-700">Password
            <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:border-[#9b512f] focus:outline-none focus:ring-2 focus:ring-[#9b512f]/15" />
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#9b512f] px-4 py-3 text-sm font-semibold text-white hover:bg-[#824328] disabled:opacity-60">
            {loading ? 'Signing in…' : 'Sign in to driver portal'}
          </button>
          <p className="text-center text-xs text-stone-500">Your login stays active for two days on this device.</p>
        </form>
        <Link to="/" className="mt-5 block text-center text-sm text-stone-500 hover:text-stone-900">Return to website</Link>
      </div>
    </div>
  )
}
