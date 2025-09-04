import React, { useState } from 'react'
import { recordClick, deleteLink } from '../api'
import { logEvent } from '../logger'

function isExpired(expiresAt) {
  return new Date(expiresAt) < new Date()
}

export default function LinkCard({ link, onUpdate, onDelete }) {
  const [deleting, setDeleting] = useState(false)
  const [opening, setOpening] = useState(false)

  async function openShort() {
    if (isExpired(link.expiresAt)) {
      await logEvent('OPEN_EXPIRED', { shortcode: link.shortcode })
      return
    }
    setOpening(true)
    try {
      // open in new tab
      window.open(link.shortUrl, '_blank')
      const updated = await recordClick(link.shortcode)
      onUpdate(link.shortcode, { clicks: updated.clicks ?? (link.clicks || 0) + 1 })
      await logEvent('OPEN', { shortcode: link.shortcode })
    } catch (e) {
      await logEvent('OPEN_ERROR', { shortcode: link.shortcode, error: e.message })
    } finally {
      setOpening(false)
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link.shortUrl)
      await logEvent('COPY', { shortcode: link.shortcode })
    } catch {
      await logEvent('COPY_FAIL', { shortcode: link.shortcode })
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this short link?')) return
    setDeleting(true)
    try {
      await deleteLink(link.shortcode)
      onDelete(link.shortcode)
      await logEvent('DELETE', { shortcode: link.shortcode })
    } catch (e) {
      await logEvent('DELETE_FAIL', { shortcode: link.shortcode, error: e.message })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className={`card link-card ${isExpired(link.expiresAt) ? 'expired' : ''}`}>
      <div className="link-top">
        <div className="long-url">{link.originalUrl}</div>
        <div className="short-url">{link.shortUrl}</div>
      </div>

      <div className="meta">
        <div>Shortcode: <strong>{link.shortcode}</strong></div>
        <div>Clicks: <strong>{link.clicks || 0}</strong></div>
        <div>Expires: <strong>{new Date(link.expiresAt).toLocaleString()}</strong></div>
      </div>

      <div className="card-actions">
        <button className="btn" onClick={openShort} disabled={opening || isExpired(link.expiresAt)}>
          {isExpired(link.expiresAt) ? 'Expired' : 'Open'}
        </button>
        <button className="btn" onClick={handleCopy}>Copy</button>
        <button className="btn danger" onClick={handleDelete} disabled={deleting}>Delete</button>
      </div>
    </div>
  )
}
