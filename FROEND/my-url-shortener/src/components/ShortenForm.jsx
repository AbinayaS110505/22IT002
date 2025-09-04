import React, { useState } from 'react'
import { shortenURL } from '../api'
import { logEvent } from '../logger'

function isValidUrl(value) {
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export default function ShortenForm({ onCreate }) {
  const [originalUrl, setOriginalUrl] = useState('')
  const [shortcode, setShortcode] = useState('')
  const [validity, setValidity] = useState(30)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')

    if (!isValidUrl(originalUrl)) {
      setError('Enter a valid URL (include http/https)')
      await logEvent('SHORTEN_FAIL', { reason: 'invalid_url', url: originalUrl })
      return
    }

    if (shortcode && !/^[a-zA-Z0-9-_]{3,20}$/.test(shortcode)) {
      setError('Custom shortcode must be 3-20 chars (a-zA-Z0-9-_).')
      await logEvent('SHORTEN_FAIL', { reason: 'invalid_shortcode', shortcode })
      return
    }

    setLoading(true)
    try {
      const link = await shortenURL({
        originalUrl,
        shortcode: shortcode || undefined,
        validityMinutes: Number(validity || 30)
      })
      onCreate(link)
      await logEvent('SHORTEN_SUCCESS', { shortcode: link.shortcode, originalUrl })
      // clear
      setOriginalUrl('')
      setShortcode('')
      setValidity(30)
    } catch (err) {
      setError(err.message || 'Failed to shorten')
      await logEvent('SHORTEN_ERROR', { error: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <label className="label">Original URL</label>
      <input value={originalUrl} onChange={e=>setOriginalUrl(e.target.value)} className="input" placeholder="https://example.com/long/path" />

      <label className="label">Custom shortcode (optional)</label>
      <input value={shortcode} onChange={e=>setShortcode(e.target.value)} className="input" placeholder="my-custom-code" />

      <label className="label">Validity (minutes)</label>
      <input type="number" value={validity} onChange={e=>setValidity(e.target.value)} className="input small" min="1" />

      {error && <div className="error">{error}</div>}

      <div className="actions">
        <button className="btn primary" disabled={loading}>{loading ? 'Creating…' : 'Create Short Link'}</button>
        <button type="button" className="btn" onClick={() => {
          setOriginalUrl(''); setShortcode(''); setValidity(30)
        }}>Reset</button>
      </div>

      <small className="muted">Default validity is 30 minutes if you don't change it.</small>
    </form>
  )
}
