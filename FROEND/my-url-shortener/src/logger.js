// logger.js
// Sends structured logs to the logging middleware endpoint (if provided).
// If API base not found or network fails, logs are saved to localStorage fallback.

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''
const LS_LOG_KEY = 'url_shortener_logs_v1'

export async function logEvent(type, metadata = {}) {
  const payload = {
    type,
    timestamp: new Date().toISOString(),
    metadata
  }

  if (!API_BASE) {
    // fallback: persist locally
    const arr = JSON.parse(localStorage.getItem(LS_LOG_KEY) || '[]')
    arr.unshift(payload)
    // keep limited logs
    localStorage.setItem(LS_LOG_KEY, JSON.stringify(arr.slice(0, 200)))
    return
  }

  try {
    await fetch(`${API_BASE}/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  } catch (e) {
    // fallback again (do not console.log)
    const arr = JSON.parse(localStorage.getItem(LS_LOG_KEY) || '[]')
    arr.unshift({ ...payload, failed: true })
    localStorage.setItem(LS_LOG_KEY, JSON.stringify(arr.slice(0, 500)))
  }
}
