export function saveState(key, value) {
  try {
    if (!key) {
      return false;
    }

    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Failed to save local state for key: ${key}`, error);
    return false;
  }
}

export function loadState(key, fallback = null) {
  try {
    if (!key) {
      return fallback;
    }

    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.error(`Failed to load local state for key: ${key}`, error);
    return fallback;
  }
}

export function clearState(key) {
  try {
    if (!key) {
      return false;
    }

    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Failed to clear local state for key: ${key}`, error);
    return false;
  }
}