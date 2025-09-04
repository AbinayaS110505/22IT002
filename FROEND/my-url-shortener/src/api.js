// api.js
// Abstracted API functions. If VITE_API_BASE_URL is set, real API endpoints are used.
// Otherwise localStorage fallback for FE-only operation.

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

const LS_KEY = 'url_shortener_links_v1'

function nowISO() {
  return new Date().toISOString()
}

function loadFromLocal() {
  const raw = localStorage.getItem(LS_KEY)
  return raw ? JSON.parse(raw) : []
}
function saveToLocal(list) {
  localStorage.setItem(LS_KEY, JSON.stringify(list))
}

export async function getAllLinks() {
  if (!API_BASE) {
    return loadFromLocal()
  }
  try {
    const res = await fetch(`${API_BASE}/links`)
    if (!res.ok) throw new Error('Network error')
    return await res.json()
  } catch (e) {
    // fallback
    return loadFromLocal()
  }
}

export async function shortenURL(payload) {
  // payload: { originalUrl, shortcode (optional), validityMinutes }
  if (!API_BASE) {
    // local creation with uniqueness check
    const list = loadFromLocal()
    // ensure unique shortcode
    let code = payload.shortcode || generateRandomShortcode(6)
    while (list.some(l => l.shortcode === code)) {
      code = generateRandomShortcode(6)
    }
    const createdAt = nowISO()
    const expiresAt = new Date(Date.now() + (payload.validityMinutes || 30) * 60000).toISOString()
    const shortUrl = `${window.location.origin}/r/${code}`
    const link = {
      id: Date.now().toString(),
      originalUrl: payload.originalUrl,
      shortcode: code,
      shortUrl,
      createdAt,
      expiresAt,
      clicks: 0
    }
    saveToLocal([link, ...list])
    return link
  }

  // call backend
  const res = await fetch(`${API_BASE}/links`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Failed to shorten')
  }
  return await res.json()
}

export async function recordClick(shortcode) {
  if (!API_BASE) {
    const list = loadFromLocal()
    const idx = list.findIndex(l => l.shortcode === shortcode)
    if (idx >= 0) {
      list[idx].clicks = (list[idx].clicks || 0) + 1
      saveToLocal(list)
      return list[idx]
    } else {
      throw new Error('Not found')
    }
  }
  // backend
  const res = await fetch(`${API_BASE}/links/${encodeURIComponent(shortcode)}/click`, { method: 'POST' })
  if (!res.ok) throw new Error('Click record failed')
  return res.json()
}

export async function deleteLink(shortcode) {
  if (!API_BASE) {
    const list = loadFromLocal().filter(l => l.shortcode !== shortcode)
    saveToLocal(list)
    return true
  }
  const res = await fetch(`${API_BASE}/links/${encodeURIComponent(shortcode)}`, { method: 'DELETE' })
  return res.ok
}

// helper
function generateRandomShortcode(len = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let out = ''
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}
