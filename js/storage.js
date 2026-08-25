'use strict';

const STORE_KEY = 'storyStreak.v1';

const emptyState = () => ({
  days: {},
  notes: [],
  longest: 0,
  tastes: [],
  onboardingDone: false,
  activeStoryId: '',
  paraIndex: 0,
  stories: []
});

async function loadState() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      const data = await chrome.storage.local.get(STORE_KEY);
      return normalizeState(data[STORE_KEY]);
    }
  } catch (_e) {
    /* fall through */
  }
  try {
    return normalizeState(JSON.parse(localStorage.getItem(STORE_KEY) || 'null'));
  } catch (_e2) {
    return emptyState();
  }
}

async function saveState(state) {
  const next = normalizeState(state);
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      await chrome.storage.local.set({ [STORE_KEY]: next });
      return next;
    }
  } catch (_e) {
    /* fall through */
  }
  localStorage.setItem(STORE_KEY, JSON.stringify(next));
  return next;
}

function normalizeState(raw) {
  const base = emptyState();
  if (!raw || typeof raw !== 'object') return base;
  base.days = raw.days && typeof raw.days === 'object' ? raw.days : {};
  base.notes = Array.isArray(raw.notes) ? raw.notes : [];
  base.longest = Number(raw.longest) || 0;
  base.tastes = Array.isArray(raw.tastes) ? raw.tastes : [];
  base.onboardingDone = Boolean(raw.onboardingDone);
  base.activeStoryId = typeof raw.activeStoryId === 'string' ? raw.activeStoryId : '';
  base.paraIndex = Number(raw.paraIndex) || 0;
  base.stories = Array.isArray(raw.stories) ? raw.stories : [];
  return base;
}

function dateKey(date) {
  const d = date || new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function shiftKey(key, days) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return dateKey(dt);
}

function formatPretty(key) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function computeStreak(days, today) {
  const todayK = today || dateKey();
  let cursor = days[todayK] ? todayK : shiftKey(todayK, -1);
  if (!days[cursor]) return 0;
  let n = 0;
  while (days[cursor]) {
    n += 1;
    cursor = shiftKey(cursor, -1);
  }
  return n;
}

function computeLongest(days) {
  const keys = Object.keys(days).filter((k) => days[k]).sort();
  if (!keys.length) return 0;
  let best = 1;
  let run = 1;
  for (let i = 1; i < keys.length; i += 1) {
    if (shiftKey(keys[i - 1], 1) === keys[i]) run += 1;
    else run = 1;
    if (run > best) best = run;
  }
  return best;
}
