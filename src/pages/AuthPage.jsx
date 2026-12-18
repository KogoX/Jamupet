import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Loader, Apple, X, Mail, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { mountGoogleSignInButton } from '../components/GoogleOneTap'

export default function AuthPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { signUp, signIn, resetPassword, loading, error: authError } = useAuth()
  const googleButtonRef = useRef(null)
  
  const modeParam = searchParams.get('mode')
  const requestedReturnTo = location.state?.from || searchParams.get('returnTo') || '/booking'
  const returnTo = requestedReturnTo.startsWith('/') && !requestedReturnTo.startsWith('//') ? requestedReturnTo : '/booking'
  const [isSignUp, setIsSignUp] = useState(modeParam === 'signup' ? true : false)
  const [resetError, setResetError] = useState(null)
  const [isResetting, setIsResetting] = useState(false)
  const [showResetDialog, setShowResetDialog] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetSent, setResetSent] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    confirmPassword: ''
  })
  const [formErrors, setFormErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  useEffect(() => {
    sessionStorage.setItem('auth-return-to', returnTo)
    return mountGoogleSignInButton(googleButtonRef.current)
  }, [returnTo])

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

  const openResetDialog = () => {
    setResetEmail(formData.email)
    setResetError(null)
    setResetSent(false)
    setShowResetDialog(true)
  }

  const handleResetPassword = async (event) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail.trim())) {
      setResetError('Enter a valid email address')
      return
    }
    setIsResetting(true)
    setResetError(null)
    try {
      await resetPassword(resetEmail.trim())
      setResetSent(true)
    } catch (err) {
      setResetError(err.message || 'Failed to send reset link')
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <section className="min-h-[calc(100dvh-4.25rem)] bg-[#F4F1EC] px-2 py-2 sm:px-6 sm:py-5">
      <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_24px_72px_rgba(23,18,14,0.14)] sm:rounded-[24px] lg:min-h-[520px] lg:max-h-[calc(100dvh-8rem)] lg:grid-cols-[0.82fr_1.18fr]">
        <aside className="relative isolate flex min-h-[108px] flex-col justify-between overflow-hidden bg-[#171513] p-4 text-white sm:min-h-[132px] sm:p-5 lg:min-h-[520px] lg:p-8">
          <img src="/assets/executive-sedan-airport-transfer.webp" alt="Executive chauffeur vehicle ready for a Nairobi airport transfer" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#171513] via-[#171513]/65 to-[#171513]/20" />
          <Link to="/" className="inline-flex w-fit items-center gap-3 rounded-full border border-white/15 bg-black/20 px-4 py-2 backdrop-blur-md">
            <img src="/jamupet-favicon.svg" alt="" className="h-7 w-8 object-contain" />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em]">Jamupet Transit</span>
          </Link>
          <div className="max-w-md pt-3 sm:pt-4 lg:pt-10">
            <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#E3BE69] sm:mb-2 lg:mb-3 lg:text-[10px] lg:tracking-[0.24em]">Move with confidence</p>
            <h2 className="font-serif text-xl leading-tight sm:text-2xl lg:text-4xl">Your journey begins with a better arrival.</h2>
            <p className="mt-4 hidden max-w-sm text-xs leading-5 text-white/75 lg:block">Create an account to arrange private transfers, chauffeur-driven travel and trips across Kenya.</p>
            <div className="mt-7 hidden flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-wider text-white/90 lg:flex">
              <span className="rounded-full border border-white/20 bg-black/20 px-3 py-2 backdrop-blur">Nairobi & JKIA</span>
              <span className="rounded-full border border-white/20 bg-black/20 px-3 py-2 backdrop-blur">Private Chauffeurs</span>
              <span className="rounded-full border border-white/20 bg-black/20 px-3 py-2 backdrop-blur">Kenya Safaris</span>
            </div>
          </div>
        </aside>

        <div className="relative min-w-0 bg-white/90 p-4 backdrop-blur-2xl sm:p-6 lg:min-h-0 lg:overflow-y-auto lg:px-8 lg:py-6">

          {/* Header */}
          <div className="mb-4 sm:mb-5">
            <div className="mb-5 flex gap-7 border-b border-stone-200">
              <button type="button" onClick={() => setIsSignUp(false)} className={`relative pb-3 text-sm font-semibold transition ${!isSignUp ? 'text-stone-950 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-[#B35A38]' : 'text-stone-400 hover:text-stone-700'}`}>Log in</button>
              <button type="button" onClick={() => setIsSignUp(true)} className={`relative pb-3 text-sm font-semibold transition ${isSignUp ? 'text-stone-950 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-[#B35A38]' : 'text-stone-400 hover:text-stone-700'}`}>Register</button>
            </div>
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl">{isSignUp ? 'Create your account' : 'Welcome back'}</h1>
            <p className="mt-1.5 text-xs text-stone-500">{isSignUp ? 'Save your details and arrange your next journey with ease.' : 'Sign in to manage your Jamupet Transit bookings.'}</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            
            {/* OAuth Buttons */}
            <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:gap-3">
              <div ref={googleButtonRef} className="flex min-h-12 w-full items-center justify-center overflow-hidden rounded-xl" aria-label="Continue with Google" />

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

            {/* Full Name (Sign Up Only) */}
            {isSignUp && (
              <div>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Name (e.g. John Doe)"
                  aria-label="Full name"
                  className={`w-full p-3 bg-white rounded-xl border transition-all outline-none text-sm text-stone-900 font-medium placeholder-stone-400 ${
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
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                aria-label="Email address"
                className={`w-full p-3 bg-white rounded-xl border transition-all outline-none text-sm text-stone-900 font-medium placeholder-stone-400 ${
                  formErrors.email ? 'border-red-500' : 'border-stone-200 focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/10'
                }`}
              />
              {formErrors.email && (
                <p className="text-red-300 text-xs mt-2 ml-1">{formErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="sr-only" htmlFor="auth-password">Password</label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                  className={`w-full rounded-xl border bg-white p-3 pr-11 text-sm font-medium text-stone-900 outline-none transition placeholder-stone-400 ${
                    formErrors.password ? 'border-red-500' : 'border-stone-200 focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/10'
                  }`}
                />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-stone-400 transition hover:text-[#9b512f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B35A38]">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {formErrors.password && (
                <p className="text-red-300 text-xs mt-2 ml-1">{formErrors.password}</p>
              )}
              {!isSignUp && (
                <div className="flex justify-end mt-2">
                  <button
                    type="button"
                    onClick={openResetDialog}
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
                <label className="sr-only" htmlFor="auth-confirm-password">Confirm password</label>
                <div className="relative">
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm password"
                    className={`w-full rounded-xl border bg-white p-3 pr-11 text-sm font-medium text-stone-900 outline-none transition placeholder-stone-400 ${
                      formErrors.confirmPassword ? 'border-red-500' : 'border-stone-200 focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/10'
                    }`}
                  />
                  <button type="button" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} aria-pressed={showConfirmPassword} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-stone-400 transition hover:text-[#9b512f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B35A38]">
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {formErrors.confirmPassword && (
                  <p className="text-red-300 text-xs mt-2 ml-1">{formErrors.confirmPassword}</p>
                )}
              </div>
            )}

            {isSignUp && (
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-stone-600">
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
              className="w-full bg-[#B35A38] hover:bg-[#984727] text-white text-sm font-bold py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-3 shadow-lg shadow-[#B35A38]/20"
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
                    setShowPassword(false)
                    setShowConfirmPassword(false)
                    setResetError(null)
                  }}
                  className="text-[#9b512f] font-bold hover:underline"
                >
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
              </p>
            </div>
          </form>
          <p className="mt-4 text-center text-xs leading-5 text-stone-400 sm:mt-5">Your personal information is handled according to our <Link to="/privacy" className="underline hover:text-[#9b512f]">Privacy Policy</Link>.</p>
        </div>

      </div>

      {showResetDialog && (
        <div className="fixed inset-0 z-[2000] flex items-start justify-center overflow-y-auto bg-black/55 px-4 py-8 backdrop-blur-[2px] sm:pt-16" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isResetting) setShowResetDialog(false)
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="reset-dialog-title" className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <button type="button" aria-label="Close password reset" onClick={() => setShowResetDialog(false)} disabled={isResetting} className="absolute right-5 top-5 rounded-full p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-800 disabled:opacity-50">
              <X size={23} />
            </button>
            {resetSent ? (
              <div className="pr-5">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><CheckCircle2 size={25} /></div>
                <h2 id="reset-dialog-title" className="text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl">Check your mailbox</h2>
                <p className="mt-4 text-base leading-7 text-stone-500">If an account exists for <span className="font-medium text-stone-700">{resetEmail}</span>, we’ve sent a link to reset your password. Check your inbox and spam folder. The link expires after 1 hour, so request another if it has expired.</p>
                <button type="button" onClick={() => setShowResetDialog(false)} className="mt-7 w-full rounded-xl bg-[#B35A38] px-5 py-3 font-semibold text-white transition hover:bg-[#984727]">Got it</button>
              </div>
            ) : (
              <>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#B35A38]/10 text-[#9b512f]"><Mail size={23} /></div>
                <h2 id="reset-dialog-title" className="pr-6 text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl">Reset your password</h2>
                <p className="mt-2 text-sm leading-6 text-stone-500">Enter the email address linked to your Jamupet Transit account. The reset link will expire after 1 hour.</p>
                <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
                  <label htmlFor="reset-email" className="sr-only">Email address</label>
                  <input id="reset-email" type="email" autoComplete="email" autoFocus required value={resetEmail} onChange={(event) => { setResetEmail(event.target.value); setResetError(null) }} placeholder="you@example.com" className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/10" />
                  {resetError && <p role="alert" className="flex items-start gap-2 text-sm text-red-700"><AlertCircle size={17} className="mt-0.5 shrink-0" />{resetError}</p>}
                  <button type="submit" disabled={isResetting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B35A38] px-5 py-3 font-semibold text-white transition hover:bg-[#984727] disabled:cursor-not-allowed disabled:opacity-60">
                    {isResetting ? <><Loader size={18} className="animate-spin" />Sending link…</> : 'Send reset link'}
                  </button>
                </form>
                <p className="mt-5 text-center text-xs text-stone-500">New to Jamupet Transit? <button type="button" onClick={() => { setShowResetDialog(false); setIsSignUp(true) }} className="font-semibold text-[#9b512f] hover:underline">Create an account</button></p>
              </>
            )}
          </section>
        </div>
      )}
    </section>
  )
}
