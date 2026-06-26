export function saveState(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadState(key, fallback) {
  const raw = localStorage.getItem(key);

  if (!raw) return fallback;

  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function clearState(key) {
  localStorage.removeItem(key);
}