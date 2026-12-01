import { useEffect, useRef } from 'react'
import { supabaseAuth } from '../lib/supabase'
import { useToast } from './ToastProvider'

let identityScriptPromise
let activePromptRequest = null
let promptRequestedWhileLoading = false
let renderGoogleButton = null
const queuedGoogleButtonContainers = new Set()

export function promptGoogleOneTap() {
  if (activePromptRequest) activePromptRequest()
  else promptRequestedWhileLoading = true
}

export function mountGoogleSignInButton(container) {
  if (!container) return () => {}
  if (renderGoogleButton) renderGoogleButton(container)
  else queuedGoogleButtonContainers.add(container)

  return () => {
    queuedGoogleButtonContainers.delete(container)
    container.replaceChildren()
  }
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

async function createGoogleNonce() {
  const randomBytes = crypto.getRandomValues(new Uint8Array(32))
  const nonce = Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  const encodedNonce = new TextEncoder().encode(nonce)
  const digest = await crypto.subtle.digest('SHA-256', encodedNonce)
  const hashedNonce = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  return { nonce, hashedNonce }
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

    let activeNonce = null

    const handleCredential = async (response) => {
      try {
        const idToken = response?.credential
        if (!idToken || !activeNonce) {
          toastRef.current?.addToast('Google did not return a valid sign-in credential. Please try again.', { type: 'error' })
          return
        }

        const { data, error } = await supabaseAuth.signInWithIdToken({
          provider: 'google',
          token: idToken,
          nonce: activeNonce,
        })
        if (error) throw error

        onSuccessRef.current?.(data)
      } catch (err) {
        console.error('Google One Tap sign-in failed', err)
        toastRef.current?.addToast(err?.message || 'Google sign-in failed. Please try again.', { type: 'error' })
      }
    }

    loadGoogleIdentityScript()
      .then(async () => {
        if (cancelled || !buttonRef.current) return

        const { nonce, hashedNonce } = await createGoogleNonce()
        if (cancelled) return
        activeNonce = nonce

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredential,
          nonce: hashedNonce,
          auto_select: false,
          cancel_on_tap_outside: true,
          context: 'signin',
          itp_support: true,
        })

        renderGoogleButton = (container) => {
          const width = Math.min(Math.max(Math.floor(container.getBoundingClientRect().width), 120), 400)
          window.google.accounts.id.renderButton(container, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width,
          })
        }
        if (!promptOnly) renderGoogleButton(buttonRef.current)
        queuedGoogleButtonContainers.forEach((container) => renderGoogleButton?.(container))
        queuedGoogleButtonContainers.clear()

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
        promptRequestedWhileLoading = false
        requestPrompt()
        buttonRef.current.dataset.googleOneTapReady = 'true'
      })
      .catch((err) => {
        console.error('Failed to init Google One Tap', err)
        toastRef.current?.addToast('Google sign-in could not be loaded. Please use the other sign-in option.', { type: 'error' })
      })

    return () => {
      cancelled = true
      if (activePromptRequest) activePromptRequest = null
      renderGoogleButton = null
      if (!promptOnly) window.google?.accounts?.id?.cancel()
    }
  }, [clientId, promptOnly])

  if (!clientId) return fallback

  return <div ref={buttonRef} className={promptOnly ? "hidden" : "w-full"} aria-label={promptOnly ? undefined : "Sign in with Google"} />
}
