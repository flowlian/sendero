'use client'

import { useState, useRef, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { useLocale } from 'next-intl'
import { isValidEmail } from '@/lib/utils/validation'
import { Button } from '@/components/ui/Button'
import posthog from 'posthog-js'

interface BottomEmailCaptureProps {
  /** Label for the collapsed button; defaults to the waitlist join label */
  buttonLabel?: string
  /** Visual style of the collapsed button */
  buttonVariant?: 'hero-cta' | 'hero-cta-secondary'
  /** Extra classes for the button (e.g. a fixed width) */
  buttonClassName?: string
}

export default function BottomEmailCapture({
  buttonLabel,
  buttonVariant = 'hero-cta',
  buttonClassName = '',
}: BottomEmailCaptureProps = {}) {
  const t = useTranslations('hero.emailCapture')
  const tWaitlist = useTranslations('waitlist')
  const tValidation = useTranslations('validation')
  const locale = useLocale()

  const [isExpanded, setIsExpanded] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (isExpanded && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isExpanded])

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current)
      }
    }
  }, [])

  const handleJoinClick = () => {
    if (!isExpanded) {
      setShowSuccess(false)
      setIsExpanded(true)
      return
    }
    handleSubmit()
  }

  const handleSubmit = async () => {
    setError('')
    setShowSuccess(false)
    if (successTimerRef.current) {
      clearTimeout(successTimerRef.current)
      successTimerRef.current = null
    }

    if (!isValidEmail(email)) {
      setError(tValidation('emailInvalid'))
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch(`/${locale}/api/waitlist`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          tourDuration: 'weekend',
          interestTypes: ['bike', 'e_bike'],
          fitnessLevel: 'beginner',
          travelTimeline: 'later',
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 409) {
          setError(tValidation('emailDuplicate'))
        } else if (response.status === 400) {
          setError(data.error || tValidation('emailInvalid'))
        } else {
          setError(tValidation('generalError'))
        }
        setIsSubmitting(false)
        return
      }

      posthog.capture('waitlist_submitted', { locale })

      setShowSuccess(true)
      setEmail('')
      setIsExpanded(false)
      setIsSubmitting(false)

      successTimerRef.current = setTimeout(() => {
        setShowSuccess(false)
      }, 5000)
    } catch {
      setError(tValidation('networkError'))
      setIsSubmitting(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSubmit()
    }
  }

  return (
    <div className="w-full max-w-xl">
      <div
        data-testid="bottom-email-capture-row"
        className={`flex w-full items-center justify-center transition-all duration-300 ${
          isExpanded ? 'gap-3' : 'gap-0'
        }`}
      >
        {/* Email input — revealed inline when expanded. The padding leaves room
            for the input's focus ring, which overflow-hidden would otherwise clip. */}
        <div
          className={`min-w-0 overflow-hidden transition-all duration-300 ease-in-out ${
            isExpanded ? 'w-full p-1 opacity-100' : 'w-0 opacity-0'
          }`}
        >
          <input
            ref={inputRef}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={t('placeholder')}
            className="
              input
              w-full
              h-[42px]
              rounded-full
              border-0
              px-5
              bg-white
              text-foreground placeholder:text-gray-600
            "
            disabled={isSubmitting}
            aria-label={t('placeholder')}
            tabIndex={isExpanded ? 0 : -1}
          />
        </div>

        {showSuccess ? (
          <div
            data-testid="bottom-email-confirmation"
            role="status"
            aria-live="polite"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-primary-500 h-[42px] min-w-[140px] px-6 text-accent-400 uppercase font-medium text-caption leading-tight tracking-[0.06em] font-sans shadow-xl"
          >
            {t('buttonSent')}
          </div>
        ) : (
          <Button
            onClick={handleJoinClick}
            disabled={isSubmitting}
            loading={isSubmitting}
            variant={buttonVariant}
            className={`whitespace-nowrap transition-all duration-300 ${buttonClassName}`}
          >
            {isExpanded ? t('buttonSubmit') : (buttonLabel ?? tWaitlist('joinButton'))}
          </Button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <p className="mt-3 rounded-lg bg-white/95 px-4 py-2 text-caption text-error-500 shadow-lg backdrop-blur-sm">
          {error}
        </p>
      )}

      {/* Success Notification */}
      {showSuccess && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 rounded-lg bg-primary-500 px-6 py-3 text-caption text-accent-400 shadow-xl animate-fade-in"
        >
          {t('successMessage')}
        </div>
      )}
    </div>
  )
}
