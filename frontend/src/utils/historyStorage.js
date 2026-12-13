const HISTORY_PREFIX = 'mediscope_research_history_v1';
const MAX_ITEMS = 20;

function getHistoryKey(userId) {
  return userId ? `${HISTORY_PREFIX}_${userId}` : HISTORY_PREFIX;
}

export function loadResearchHistory(userId = null) {
  try {
    const raw = localStorage.getItem(getHistoryKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveResearchToHistory(runPayload, userId = null) {
  if (!runPayload || !runPayload.id || !runPayload.query) return [];
  try {
    const key = getHistoryKey(userId);
    const existing = loadResearchHistory(userId).filter((item) => item.id !== runPayload.id);
    const updated = [runPayload, ...existing].slice(0, MAX_ITEMS);
    localStorage.setItem(key, JSON.stringify(updated));
    return updated;
  } catch {
    return loadResearchHistory(userId);
  }
}

export function clearResearchHistory(userId = null) {
  try {
    localStorage.removeItem(getHistoryKey(userId));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return [];
}
