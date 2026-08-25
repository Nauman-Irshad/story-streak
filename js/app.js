'use strict';

const $ = (id) => document.getElementById(id);

let state = null;
let activeStory = null;
let pickedTastes = [];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function setStreakUi() {
  $('headerStreak').textContent = String(computeStreak(state.days));
}

function saveActiveStory() {
  if (!activeStory) return;
  const i = state.stories.findIndex((s) => s.id === activeStory.id);
  if (i >= 0) state.stories[i] = activeStory;
  else state.stories.unshift(activeStory);
  state.activeStoryId = activeStory.id;
}

function makeStory() {
  const story = generateStory(state.tastes, Date.now() + Math.floor(Math.random() * 9999));
  state.stories.unshift(story);
  if (state.stories.length > 40) state.stories = state.stories.slice(0, 40);
  return story;
}

function renderStory() {
  if (!activeStory) return;
  $('passage').innerHTML = activeStory.paragraphs
    .map((p) => '<p>' + escapeHtml(p) + '</p>')
    .join('');
}

function showStory(story) {
  activeStory = story;
  state.activeStoryId = story.id;
  $('bookTitle').textContent = story.title;
  $('bookByline').textContent = 'Written for you';
  $('helloSub').textContent = 'The whole story is here. When you finish, tap Next story.';
  $('pickBox').classList.add('hidden');
  $('readerCard').classList.remove('hidden');
  renderStory();
  saveActiveStory();
  saveState(state);
}

function renderTasteGrid(gridId) {
  const grid = $(gridId);
  if (!grid) return;
  grid.innerHTML = TASTES.map((t) => {
    const on = pickedTastes.indexOf(t.id) !== -1;
    return (
      '<button type="button" class="chip' +
      (on ? ' is-on' : '') +
      '" data-taste="' +
      escapeHtml(t.id) +
      '"><b>' +
      escapeHtml(t.label) +
      '</b><span>' +
      escapeHtml(t.hint) +
      '</span></button>'
    );
  }).join('');
}

function bindTasteGrid(gridId, onChange) {
  $(gridId).addEventListener('click', (e) => {
    const btn = e.target.closest('[data-taste]');
    if (!btn) return;
    const id = btn.getAttribute('data-taste');
    const i = pickedTastes.indexOf(id);
    if (i >= 0) pickedTastes.splice(i, 1);
    else pickedTastes.push(id);
    renderTasteGrid(gridId);
    if (onChange) onChange();
  });
}

function showPickFirst() {
  $('pickBox').classList.remove('hidden');
  $('readerCard').classList.add('hidden');
  $('helloSub').textContent = 'Pick your interests, then we write the whole story.';
  pickedTastes = (state.tastes || []).slice();
  renderTasteGrid('todayTasteGrid');
  $('writeBtn').disabled = pickedTastes.length === 0;
}

function renderProfile() {
  pickedTastes = (state.tastes || []).slice();
  renderTasteGrid('profileTasteGrid');
  $('profileNote').textContent = pickedTastes.length
    ? 'Saved interests: ' +
      TASTES.filter((t) => pickedTastes.indexOf(t.id) !== -1)
        .map((t) => t.label)
        .join(', ')
    : 'Pick at least one interest.';
}

function renderHistory() {
  const today = dateKey();
  const keys = [];
  for (let i = 0; i < 14; i += 1) keys.push(shiftKey(today, -i));
  const any = Object.keys(state.days).length > 0;
  $('historyEmpty').classList.toggle('hidden', any);
  $('historyList').classList.toggle('hidden', !any);
  if (!any) return;
  $('historyList').innerHTML = keys
    .map((key) => {
      const rec = state.days[key];
      if (rec) {
        const s = storyById(state.stories, rec.storyId) || { title: rec.title || 'A story' };
        return (
          '<li><div class="row-left"><span class="badge">✓</span><div class="row-copy"><h3>' +
          escapeHtml(formatPretty(key)) +
          '</h3><p>' +
          escapeHtml(s.title) +
          '</p></div></div></li>'
        );
      }
      const waiting = key === today ? 'Waiting for today’s reading' : 'Missed';
      return (
        '<li class="missed"><div class="row-left"><span class="badge">○</span><div class="row-copy"><h3>' +
        escapeHtml(formatPretty(key)) +
        '</h3><p>' +
        escapeHtml(waiting) +
        '</p></div></div></li>'
      );
    })
    .join('');
}

function renderStats() {
  const current = computeStreak(state.days);
  state.longest = Math.max(state.longest, computeLongest(state.days));
  $('statCurrent').textContent = String(current);
  $('statLongest').textContent = String(state.longest);
  $('statPassages').textContent = String(Object.keys(state.days).length);
}

function showView(name) {
  document.querySelectorAll('.view').forEach((el) => el.classList.add('hidden'));
  const view = document.getElementById('view-' + name);
  if (view) view.classList.remove('hidden');
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.classList.toggle('is-active', tab.getAttribute('data-view') === name);
  });
  if (name === 'history') {
    renderStats();
    renderHistory();
  }
  if (name === 'profile') renderProfile();
  if (name === 'today') {
    if (!state.tastes.length) showPickFirst();
    else if (activeStory) {
      $('pickBox').classList.add('hidden');
      $('readerCard').classList.remove('hidden');
    } else {
      const story = storyById(state.stories, state.activeStoryId) || state.stories[0];
      if (story) showStory(story);
      else showPickFirst();
    }
  }
}

async function markTodayIfNeeded() {
  if (!activeStory) return;
  const today = dateKey();
  if (state.days[today]) return;
  state.days[today] = {
    storyId: activeStory.id,
    title: activeStory.title,
    paras: activeStory.paragraphs.length,
    at: Date.now()
  };
  state.longest = Math.max(state.longest, computeStreak(state.days), computeLongest(state.days));
  setStreakUi();
}

async function nextStory() {
  await markTodayIfNeeded();
  showStory(makeStory());
  renderStats();
}

async function writeFirstStory() {
  if (!pickedTastes.length) return;
  state.tastes = pickedTastes.slice();
  state.onboardingDone = true;
  const story = makeStory();
  await saveState(state);
  setStreakUi();
  showStory(story);
}

async function saveProfile() {
  if (!pickedTastes.length) {
    $('profileNote').textContent = 'Pick at least one interest.';
    return;
  }
  state.tastes = pickedTastes.slice();
  await saveState(state);
  renderProfile();
  $('profileNote').textContent = 'Saved. Next story will use these interests.';
}

function bind() {
  $('greeting').textContent = greeting();

  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => showView(tab.getAttribute('data-view')));
  });
  document.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => showView(btn.getAttribute('data-go')));
  });

  $('nextStoryBtn').addEventListener('click', nextStory);
  $('writeBtn').addEventListener('click', writeFirstStory);
  $('saveProfileBtn').addEventListener('click', saveProfile);

  bindTasteGrid('todayTasteGrid', () => {
    $('writeBtn').disabled = pickedTastes.length === 0;
  });
  bindTasteGrid('profileTasteGrid', () => {
    $('saveProfileBtn').disabled = pickedTastes.length === 0;
  });

  $('expandBtn').addEventListener('click', () => {
    const url = chrome.runtime.getURL('app.html?full=1');
    window.open(url, '_blank', 'noopener');
  });
}

async function init() {
  if (new URLSearchParams(location.search).get('full') === '1') {
    document.body.classList.add('full');
  }
  state = await loadState();
  pickedTastes = (state.tastes || []).slice();
  bind();
  setStreakUi();
  if (!state.tastes.length) {
    showView('today');
    showPickFirst();
    return;
  }
  const story = storyById(state.stories, state.activeStoryId) || state.stories[0];
  if (story) showStory(story);
  else showStory(makeStory());
  renderStats();
}

init();
