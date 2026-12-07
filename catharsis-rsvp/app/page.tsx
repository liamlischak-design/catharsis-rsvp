'use client'

import { useEffect, useRef, useState } from 'react'

// Color field palette. Each color is 5 shades, center ring -> outer ring.
const TURRELL_PALETTE: Record<string, string[]> = {
  blue: ['#c8dce8', '#a3c4db', '#7aa8cc', '#5088b3', '#386894'],
  deepBlue: ['#8fb4d6', '#5f8fbf', '#3a6ea8', '#22508a', '#123566'],
  teal: ['#d0e2d8', '#b2cfc0', '#8eb8a3', '#699d82', '#4f8066'],
  green: ['#d8e8c8', '#c2dba5', '#a3c97a', '#82b350', '#669938'],
  deepGreen: ['#a6cc96', '#7cb066', '#5a9444', '#3c742a', '#24541a'],
  lime: ['#e6ecc0', '#d6e299', '#c2d86a', '#a9c63d', '#8ca626'],
  yellow: ['#f5e8b8', '#f0dc8f', '#e8cc5e', '#dcb832', '#c9a01f'],
  deepYellow: ['#ecd27a', '#e0bc48', '#cca020', '#a87e10', '#7e5c08'],
  amber: ['#f5dcac', '#f0c886', '#e8b25c', '#dc9a36', '#c98222'],
  orange: ['#f0c8a0', '#e8b183', '#dd9760', '#cc7d42', '#b8672e'],
  deepOrange: ['#eeb07a', '#e08e4c', '#c86e28', '#a25216', '#763a0c'],
  coral: ['#f0c4b0', '#e5a28a', '#d87c5e', '#c45838', '#a83c22'],
  red: ['#e8c0c0', '#dd9494', '#cc6060', '#b83838', '#992020'],
  deepRed: ['#dc8a8a', '#c85a5a', '#ac3434', '#881c1c', '#600e0e'],
  rose: ['#ecc4cc', '#e29baa', '#d56d84', '#c2435e', '#a82c48'],
  pink: ['#f0c8d8', '#e8a3c0', '#dd7aa3', '#cc5082', '#b8386a'],
  deepPink: ['#e69abc', '#d66a9a', '#c0447a', '#9c2c5e', '#721a42'],
  orchid: ['#e8c8e2', '#d8a3d0', '#c47abc', '#aa50a3', '#8c3888'],
  purple: ['#dcc8e8', '#c4a3db', '#a87acc', '#8850b3', '#683894'],
  deepPurple: ['#b892d6', '#9668c0', '#7646a6', '#562c86', '#3a1a62'],
  indigo: ['#d0cce8', '#b3acdb', '#9088cc', '#6c66b3', '#4c4894'],
}

// The order the field cycles through (loops back to the start). Each main
// color breathes: it deepens and comes back before moving on, and an
// in-between color (teal, lime, amber, coral, rose, orchid, indigo) bridges
// to the next hue.
const TURRELL_SEQUENCE: string[] = [
  'blue', 'deepBlue', 'blue', 'teal',
  'green', 'deepGreen', 'green', 'lime',
  'yellow', 'deepYellow', 'yellow', 'amber',
  'orange', 'deepOrange', 'orange', 'coral',
  'red', 'deepRed', 'red', 'rose',
  'pink', 'deepPink', 'pink', 'orchid',
  'purple', 'deepPurple', 'purple', 'indigo',
]
const TURRELL_COLORS: string[][] = TURRELL_SEQUENCE.map((name) => TURRELL_PALETTE[name])

const TURRELL_START = 0 // blue
const TURRELL_STEP_MS = 3500 // time per color (28 steps -> 98s full loop)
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
  // TURRELL_SEQUENCE (looping) and ripples it outward from the center.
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
                padding: '22px 30px 20px',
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
            </button>
          </form>
        )}
      </div>

      <div
        style={{
          borderTop: '1px solid #c8bdb2',
          marginTop: '280px',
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
