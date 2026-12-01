import React, { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Loader, Mail, Lock, User, Chrome, Apple } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function AuthPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { signUp, signIn, resetPassword, loading, error: authError, signInWithGoogle } = useAuth()
  
  const modeParam = searchParams.get('mode')
  const requestedReturnTo = location.state?.from || searchParams.get('returnTo') || '/booking'
  const returnTo = requestedReturnTo.startsWith('/') && !requestedReturnTo.startsWith('//') ? requestedReturnTo : '/booking'
  const [isSignUp, setIsSignUp] = useState(modeParam === 'signup' ? true : false)
  const [oauthLoading, setOauthLoading] = useState(false)
  const [oauthError, setOauthError] = useState(null)
  const [resetMessage, setResetMessage] = useState(null)
  const [resetError, setResetError] = useState(null)
  const [isResetting, setIsResetting] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    confirmPassword: ''
  })
  const [formErrors, setFormErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  const validateForm = () => {
    const errors = {}

    if (!formData.email.trim()) {
      errors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format'
    }

    if (!formData.password) {
      errors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters'
    }

    if (isSignUp) {
      if (!formData.fullName.trim()) {
        errors.fullName = 'Full name is required'
      }
      if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match'
      }
      if (!acceptedTerms) {
        errors.terms = 'Please accept the Terms of Service and Privacy Policy to create an account.'
      }
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: null }))
    }
    if (resetError) {
      setResetError(null)
    }
  }

  const handleGoogleLogin = async () => {
    setOauthLoading(true)
    setOauthError(null)
    try {
      sessionStorage.setItem('auth-return-to', returnTo)
      const result = await signInWithGoogle()
      if (!result.success) {
        setOauthError(result.error?.message || 'Google login failed')
      }
    } catch (err) {
      setOauthError(err.message || 'Failed to login with Google')
    } finally {
      setOauthLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      if (isSignUp) {
        await signUp(formData.email, formData.password, formData.fullName)
      } else {
        await signIn(formData.email, formData.password)
      }

      navigate(returnTo, { replace: true })
    } catch (err) {
      console.error('Auth error:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResetPassword = async () => {
    if (!formData.email.trim()) {
      setResetError('Enter your email to receive a reset link')
      return
    }

    setIsResetting(true)
    setResetMessage(null)
    setResetError(null)
    try {
      await resetPassword(formData.email)
      setResetMessage('Password reset link sent. Check your inbox to continue.')
    } catch (err) {
      setResetError(err.message || 'Failed to send reset link')
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <section className="min-h-[calc(100dvh-4.25rem)] bg-[#F4F1EC] px-3 py-3 sm:px-6 sm:py-5">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[24px] border border-white/70 bg-white shadow-[0_24px_72px_rgba(23,18,14,0.14)] lg:min-h-[560px] lg:max-h-[calc(100dvh-6.5rem)] lg:grid-cols-[0.82fr_1.18fr]">
        <aside className="relative isolate flex min-h-[190px] flex-col justify-between overflow-hidden bg-[#171513] p-5 text-white sm:min-h-[220px] sm:p-7 lg:min-h-[560px] lg:p-9">
          <img src="/assets/executive-sedan-airport-transfer.webp" alt="Executive chauffeur vehicle ready for a Nairobi airport transfer" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#171513] via-[#171513]/65 to-[#171513]/20" />
          <Link to="/" className="inline-flex w-fit items-center gap-3 rounded-full border border-white/15 bg-black/20 px-4 py-2 backdrop-blur-md">
            <img src="/jamupet-favicon.svg" alt="" className="h-7 w-8 object-contain" />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em]">Jamupet Transit</span>
          </Link>
          <div className="max-w-md pt-10">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E3BE69]">Move with confidence</p>
            <h2 className="font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">Your journey begins with a better arrival.</h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/75">Create an account to arrange private transfers, chauffeur-driven travel and trips across Kenya.</p>
            <div className="mt-7 flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-wider text-white/90">
              <span className="rounded-full border border-white/20 bg-black/20 px-3 py-2 backdrop-blur">Nairobi & JKIA</span>
              <span className="rounded-full border border-white/20 bg-black/20 px-3 py-2 backdrop-blur">Private Chauffeurs</span>
              <span className="rounded-full border border-white/20 bg-black/20 px-3 py-2 backdrop-blur">Kenya Safaris</span>
            </div>
          </div>
        </aside>

        <div className="relative overflow-y-auto bg-white/90 p-5 backdrop-blur-2xl sm:p-7 lg:px-9 lg:py-7">

          {/* Header */}
          <div className="mb-5">
            <div className="mb-5 flex gap-7 border-b border-stone-200">
              <button type="button" onClick={() => setIsSignUp(false)} className={`relative pb-3 text-sm font-semibold transition ${!isSignUp ? 'text-stone-950 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-[#B35A38]' : 'text-stone-400 hover:text-stone-700'}`}>Log in</button>
              <button type="button" onClick={() => setIsSignUp(true)} className={`relative pb-3 text-sm font-semibold transition ${isSignUp ? 'text-stone-950 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-[#B35A38]' : 'text-stone-400 hover:text-stone-700'}`}>Register</button>
            </div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl">{isSignUp ? 'Create your account' : 'Welcome back'}</h1>
            <p className="mt-1.5 text-sm text-stone-500">{isSignUp ? 'Save your details and arrange your next journey with ease.' : 'Sign in to manage your Jamupet Transit bookings.'}</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* OAuth Error Alert */}
            {oauthError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
                <AlertCircle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-800 text-sm">{oauthError}</p>
              </div>
            )}

            {/* OAuth Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={oauthLoading || isSubmitting || loading}
                className="w-full rounded-xl border border-stone-200 bg-white p-3 transition hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-center gap-2">
                  <Chrome size={19} className="text-[#4285F4]" />
                  <span className="text-stone-800 font-semibold text-sm">Google</span>
                </div>
              </button>

              <button
                type="button"
                disabled
                aria-label="Sign in with Apple, coming soon"
                className="w-full group relative overflow-hidden rounded-xl p-3.5 bg-stone-100 border border-stone-200 opacity-60 cursor-not-allowed"
              >
                <div className="flex items-center justify-center gap-3">
                  <Apple size={20} className="text-stone-500" />
                  <span className="text-stone-600 font-semibold text-sm">Apple</span>
                  <span className="rounded-full bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-stone-500">Soon</span>
                </div>
              </button>
            </div>

            <p className="-mt-1 text-xs leading-5 text-stone-500">When you continue with Google, Jamupet Transit receives your name, email address and profile picture to create or access your account. Read our <Link to="/privacy" className="font-medium text-[#9b512f] underline underline-offset-2">Privacy Policy</Link>.</p>

            {/* Divider */}
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-stone-200" />
              <span className="text-stone-400 text-[11px] font-semibold uppercase tracking-wider">or continue with email</span>
              <div className="flex-1 h-px bg-stone-200" />
            </div>

            {/* Auth Error Alert */}
            {authError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
                <AlertCircle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-800 text-sm">{authError}</p>
              </div>
            )}

            {resetMessage && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                {resetMessage}
              </div>
            )}

            {resetError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                {resetError}
              </div>
            )}

            {/* Full Name (Sign Up Only) */}
            {isSignUp && (
              <div>
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-stone-500 mb-2 ml-1">
                  <User size={14} /> Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={`w-full p-3.5 bg-white rounded-xl border transition-all outline-none text-stone-900 font-medium placeholder-stone-400 ${
                    formErrors.fullName ? 'border-red-500' : 'border-stone-200 focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/10'
                  }`}
                />
                {formErrors.fullName && (
                  <p className="text-red-300 text-xs mt-2 ml-1">{formErrors.fullName}</p>
                )}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-stone-500 mb-2 ml-1">
                <Mail size={14} /> Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={`w-full p-3.5 bg-white rounded-xl border transition-all outline-none text-stone-900 font-medium placeholder-stone-400 ${
                  formErrors.email ? 'border-red-500' : 'border-stone-200 focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/10'
                }`}
              />
              {formErrors.email && (
                <p className="text-red-300 text-xs mt-2 ml-1">{formErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-stone-500 mb-2 ml-1">
                <Lock size={14} /> Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full p-3.5 bg-white rounded-xl border transition-all outline-none text-stone-900 font-medium placeholder-stone-400 ${
                  formErrors.password ? 'border-red-500' : 'border-stone-200 focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/10'
                }`}
              />
              {formErrors.password && (
                <p className="text-red-300 text-xs mt-2 ml-1">{formErrors.password}</p>
              )}
              {!isSignUp && (
                <div className="flex justify-end mt-2">
                  <button
                    type="button"
                    onClick={handleResetPassword}
                    disabled={isResetting || isSubmitting || loading}
                    className="text-xs font-semibold text-[#9b512f] hover:underline disabled:opacity-60"
                  >
                    {isResetting ? 'Sending reset link...' : 'Forgot password?'}
                  </button>
                </div>
              )}
            </div>

            {/* Confirm Password (Sign Up Only) */}
            {isSignUp && (
              <div>
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-stone-500 mb-2 ml-1">
                  <Lock size={14} /> Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`w-full p-3.5 bg-white rounded-xl border transition-all outline-none text-stone-900 font-medium placeholder-stone-400 ${
                    formErrors.confirmPassword ? 'border-red-500' : 'border-stone-200 focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/10'
                  }`}
                />
                {formErrors.confirmPassword && (
                  <p className="text-red-300 text-xs mt-2 ml-1">{formErrors.confirmPassword}</p>
                )}
              </div>
            )}

            {isSignUp && (
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-stone-600">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(event) => {
                      setAcceptedTerms(event.target.checked)
                      if (formErrors.terms) setFormErrors((previous) => ({ ...previous, terms: null }))
                    }}
                    required
                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#B35A38]"
                    aria-describedby={formErrors.terms ? "terms-error" : undefined}
                  />
                  <span>
                    I agree to the <Link to="/terms" className="font-medium text-stone-800 underline decoration-stone-300 underline-offset-2 hover:text-[#9b512f]">Terms of Service</Link> and acknowledge the <Link to="/privacy" className="font-medium text-stone-800 underline decoration-stone-300 underline-offset-2 hover:text-[#9b512f]">Privacy Policy</Link>.
                  </span>
                </label>
                {formErrors.terms && <p id="terms-error" className="mt-2 text-xs text-red-700">{formErrors.terms}</p>}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || loading || (isSignUp && !acceptedTerms)}
              className="w-full bg-[#B35A38] hover:bg-[#984727] text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-3 shadow-lg shadow-[#B35A38]/20"
            >
              {isSubmitting || loading ? (
                <>
                  <Loader size={18} className="animate-spin" />
                  Processing...
                </>
              ) : (
                isSignUp ? 'Create Account' : 'Sign In'
              )}
            </button>

            {/* Toggle Auth Mode */}
            <div className="text-center pt-4 border-t border-stone-100">
              <p className="text-stone-500 text-sm">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp)
                    setFormData({ email: '', password: '', fullName: '', confirmPassword: '' })
                    setFormErrors({})
                    setAcceptedTerms(false)
                    setResetMessage(null)
                    setResetError(null)
                  }}
                  className="text-[#9b512f] font-bold hover:underline"
                >
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
              </p>
            </div>
          </form>
          <p className="mt-5 text-center text-xs leading-5 text-stone-400">Your personal information is handled according to our <Link to="/privacy" className="underline hover:text-[#9b512f]">Privacy Policy</Link>.</p>
        </div>

      </div>
    </section>
  )
}
