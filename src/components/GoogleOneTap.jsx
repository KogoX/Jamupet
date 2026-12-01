import { useEffect, useRef } from 'react'
import { supabaseAuth } from '../lib/supabase'
import { useToast } from './ToastProvider'

let identityScriptPromise
let activePromptRequest = null
let promptRequestedWhileLoading = false

export function promptGoogleOneTap() {
  if (activePromptRequest) activePromptRequest()
  else promptRequestedWhileLoading = true
}

function loadGoogleIdentityScript() {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (identityScriptPromise) return identityScriptPromise

  identityScriptPromise = new Promise((resolve, reject) => {
    let script = document.querySelector('script[data-google-identity]')
    if (!script) {
      script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.dataset.googleIdentity = 'true'
      document.head.appendChild(script)
    }

    script.addEventListener('load', resolve, { once: true })
    script.addEventListener('error', () => reject(new Error('Google Identity Services failed to load')), { once: true })
  }).catch((error) => {
    identityScriptPromise = undefined
    throw error
  })

  return identityScriptPromise
}

export default function GoogleOneTap({ onSuccess, fallback = null, promptOnly = false }) {
  const toast = useToast()
  const toastRef = useRef(toast)
  const onSuccessRef = useRef(onSuccess)
  const buttonRef = useRef(null)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  toastRef.current = toast
  onSuccessRef.current = onSuccess

  useEffect(() => {
    if (!clientId || !buttonRef.current) return

    let cancelled = false

    const handleCredential = async (response) => {
      try {
        const idToken = response?.credential
        if (!idToken) {
          toastRef.current?.addToast('Google did not return a sign-in credential. Please try again.', { type: 'error' })
          return
        }

        const { data, error } = await supabaseAuth.signInWithIdToken({
          provider: 'google',
          token: idToken,
        })
        if (error) throw error

        toastRef.current?.addToast('Signed in with Google', { type: 'success' })
        onSuccessRef.current?.(data)
      } catch (err) {
        console.error('Google One Tap sign-in failed', err)
        toastRef.current?.addToast(err?.message || 'Google sign-in failed. Please try again.', { type: 'error' })
      }
    }

    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled || !buttonRef.current) return

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredential,
          auto_select: false,
          cancel_on_tap_outside: true,
          context: 'signin',
          itp_support: true,
        })

        if (!promptOnly) {
          const width = Math.min(Math.max(Math.floor(buttonRef.current.getBoundingClientRect().width), 120), 400)
          window.google.accounts.id.renderButton(buttonRef.current, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'pill',
            logo_alignment: 'left',
            width,
          })
        }

        // The visible Google button remains available when browser settings suppress One Tap.
        const requestPrompt = () => {
          window.google.accounts.id.prompt((notification) => {
            if (notification?.isNotDisplayed?.()) {
              const reason = notification.getNotDisplayedReason?.() || 'unknown'
              window.__jamupetOneTapStatus = { status: 'not-displayed', reason }
              console.info('[Jamupet Google One Tap] Not displayed:', reason)
            } else if (notification?.isSkippedMoment?.()) {
              const reason = notification.getSkippedReason?.() || 'unknown'
              window.__jamupetOneTapStatus = { status: 'skipped', reason }
              console.info('[Jamupet Google One Tap] Skipped:', reason)
            } else if (notification?.isDisplayed?.()) {
              window.__jamupetOneTapStatus = { status: 'displayed' }
            }
          })
        }

        activePromptRequest = requestPrompt
        const shouldPromptOnLoad = !promptRequestedWhileLoading
        promptRequestedWhileLoading = false
        if (shouldPromptOnLoad) requestPrompt()
        buttonRef.current.dataset.googleOneTapReady = 'true'
      })
      .catch((err) => {
        console.error('Failed to init Google One Tap', err)
        toastRef.current?.addToast('Google sign-in could not be loaded. Please use the other sign-in option.', { type: 'error' })
      })

    return () => {
      cancelled = true
      if (activePromptRequest) activePromptRequest = null
      if (!promptOnly) window.google?.accounts?.id?.cancel()
    }
  }, [clientId, promptOnly])

  if (!clientId) return fallback

  return <div ref={buttonRef} className={promptOnly ? "hidden" : "w-full"} aria-label={promptOnly ? undefined : "Sign in with Google"} />
}
