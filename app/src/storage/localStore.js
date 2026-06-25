const PREFIX = 'hirepilot:'

export function readLocal(key, fallback = null) {
  try {
    const raw = localStorage.getItem(`${PREFIX}${key}`)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeLocal(key, value) {
  localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value))
}

export function removeLocal(key) {
  localStorage.removeItem(`${PREFIX}${key}`)
}
