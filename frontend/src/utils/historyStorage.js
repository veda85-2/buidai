const HISTORY_KEY = 'mediscope_research_history_v1';
const MAX_ITEMS = 20;

export function loadResearchHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveResearchToHistory(runPayload) {
  if (!runPayload || !runPayload.id || !runPayload.query) return [];
  try {
    const existing = loadResearchHistory().filter((item) => item.id !== runPayload.id);
    const updated = [runPayload, ...existing].slice(0, MAX_ITEMS);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return loadResearchHistory();
  }
}

export function clearResearchHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return [];
}
