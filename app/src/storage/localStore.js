export function saveState(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to save local state for key: ${key}`, error);
  }
}

export function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.error(`Failed to load local state for key: ${key}`, error);
    return fallback;
  }
}

export function clearState(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to clear local state for key: ${key}`, error);
  }
}