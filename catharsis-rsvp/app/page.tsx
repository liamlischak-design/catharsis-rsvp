'use client'

import { useEffect, useRef, useState } from 'react'

// Color field palette, in the order the field cycles through it (loops back to
// blue). Each color is 5 shades, center ring -> outer ring. The in-between
// colors (teal, lime, amber, coral, rose, orchid, indigo) smooth the gradient.
const TURRELL_COLORS: string[][] = [
  ['#c8dce8', '#a3c4db', '#7aa8cc', '#5088b3', '#386894'], // blue
  ['#d0e2d8', '#b2cfc0', '#8eb8a3', '#699d82', '#4f8066'], // teal
  ['#d8e8c8', '#c2dba5', '#a3c97a', '#82b350', '#669938'], // green
  ['#e6ecc0', '#d6e299', '#c2d86a', '#a9c63d', '#8ca626'], // lime
  ['#f5e8b8', '#f0dc8f', '#e8cc5e', '#dcb832', '#c9a01f'], // yellow
  ['#f5dcac', '#f0c886', '#e8b25c', '#dc9a36', '#c98222'], // amber
  ['#f0c8a0', '#e8b183', '#dd9760', '#cc7d42', '#b8672e'], // orange
  ['#f0c4b0', '#e5a28a', '#d87c5e', '#c45838', '#a83c22'], // coral
  ['#e8c0c0', '#dd9494', '#cc6060', '#b83838', '#992020'], // red
  ['#ecc4cc', '#e29baa', '#d56d84', '#c2435e', '#a82c48'], // rose
  ['#f0c8d8', '#e8a3c0', '#dd7aa3', '#cc5082', '#b8386a'], // pink
  ['#e8c8e2', '#d8a3d0', '#c47abc', '#aa50a3', '#8c3888'], // orchid
  ['#dcc8e8', '#c4a3db', '#a87acc', '#8850b3', '#683894'], // purple
  ['#d0cce8', '#b3acdb', '#9088cc', '#6c66b3', '#4c4894'], // indigo
]
const TURRELL_START = 0 // blue
const TURRELL_STEP_MS = 3500 // time per color (14 colors -> 49s full loop)
const TURRELL_RING_LAG_MS = 1000 // each ring follows the one inside it by 1s

function LogoLockup({ width = 480 }: { width?: number }) {
  return (
    <div style={{ width: '100%', maxWidth: width, margin: '0 auto' }}>
      <img
        src="/catharsis-lockup.svg?v=3"
        alt="Catharsis Soundrooms"
        style={{ width: '100%', height: 'auto', display: 'block' }}
      />
    </div>
  )
}

export default function Home() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const fieldRef = useRef<HTMLElement>(null)

  // Color field: starts on blue, then every 3.5s moves to the next color in
  // TURRELL_COLORS (looping) and ripples it outward from the center.
  useEffect(() => {
    const field = fieldRef.current
    if (!field) return
    const el: HTMLElement = field
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let current = TURRELL_START
    const timers = new Set<ReturnType<typeof setTimeout>>()
    function later(fn: () => void, ms: number) {
      const t = setTimeout(() => { timers.delete(t); fn() }, ms)
      timers.add(t)
    }
    function step() {
      const next = (current + 1) % TURRELL_COLORS.length
      current = next
      TURRELL_COLORS[next].forEach((shade, ring) => {
        later(() => el.style.setProperty(`--stop${ring + 1}`, shade), ring * TURRELL_RING_LAG_MS)
      })
      later(step, TURRELL_STEP_MS)
    }
    step()
    return () => timers.forEach(clearTimeout)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) {
        setStatus('error')
        setMessage(data.error || 'Something went wrong.')
        return
      }
      setStatus('done')
    } catch (err) {
      setStatus('error')
      setMessage('Something went wrong. Please try again.')
    }
  }

  return (
    <main
      ref={fieldRef}
      className="turrell-field gate-layout"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
      }}
    >
      <div className="logo-wrap" style={{ width: 'min(94vw, 760px)' }}>
        <LogoLockup width={760} />
      </div>

      <div
        style={{
          marginTop: 'clamp(56px, 9vh, 104px)',
          width: '100%',
          maxWidth: '680px',
          padding: '0 24px',
          textAlign: 'center',
        }}
      >
        {status === 'done' ? (
          <p
            style={{
              fontSize: '13px',
              letterSpacing: '0.2em',
              color: '#5a4e45',
              textTransform: 'uppercase',
            }}
          >
            You&rsquo;re on the list.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <p
              style={{
                fontFamily: "'Josefin Sans', 'Century Gothic', sans-serif",
                fontWeight: 500,
                fontSize: 'clamp(12px, 3.2vw, 18px)',
                letterSpacing: '0.13em',
                color: '#5a4e45',
                marginBottom: '20px',
              }}
            >
              Step Inside the Album
            </p>
            <input
              type="email"
              className="email-input"
              placeholder="enter email"
              value={email}
              required
              onChange={e => { setEmail(e.target.value); if (status === 'error') setStatus('idle') }}
              autoFocus
              style={{
                background: 'transparent',
                border: 'none',
                borderBottom: `1px solid ${status === 'error' ? '#cc4444' : '#ffffff'}`,
                color: '#ffffff',
                WebkitTextFillColor: '#ffffff',
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '18px',
                fontWeight: 300,
                letterSpacing: '0.2em',
                outline: 'none',
                padding: '12px 0',
                textAlign: 'center',
                width: '100%',
                marginBottom: '8px',
              }}
            />
            {status === 'error' && (
              <p style={{ fontSize: '11px', color: '#cc4444', letterSpacing: '0.1em', marginBottom: '8px' }}>
                {message}
              </p>
            )}
            <button
              type="submit"
              className="pulse-btn"
              disabled={status === 'loading'}
              style={{
                background: '#ffffff',
                border: '1px solid #ffffff',
                borderRadius: '50% 50% 40px 40px',
                color: '#2a2a2a',
                cursor: status === 'loading' ? 'default' : 'pointer',
                fontSize: '12px',
                letterSpacing: '0.16em',
                marginTop: '32px',
                padding: '22px 42px 20px',
                textTransform: 'uppercase',
                opacity: status === 'loading' ? 0.6 : 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ position: 'relative', top: '1px' }}>
                {status === 'loading' ? 'sending' : 'join the list'}
              </span>
              <span className="door-knob" aria-hidden="true" />
            </button>
          </form>
        )}
      </div>

      <div
        style={{
          borderTop: '1px solid #c8bdb2',
          marginTop: '200px',
          width: '100%',
          maxWidth: '900px',
          padding: '32px 24px 32px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: '12px',
        }}
      >
        <span style={{ fontSize: '10px', color: '#ffffff', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          &copy; {new Date().getFullYear()} Catharsis Soundrooms. All rights reserved.
        </span>
        <div style={{ display: 'flex', gap: '24px' }}>
          <a href="/privacy" style={{ fontSize: '10px', color: '#ffffff', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Privacy Policy</a>
          <a href="/terms" style={{ fontSize: '10px', color: '#ffffff', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Terms</a>
        </div>
      </div>
    </main>
  )
}
