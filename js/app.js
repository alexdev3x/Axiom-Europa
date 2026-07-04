/* ModelHub.eu — chat dashboard (mocked backend) */

Auth.require();

const DAILY_LIMIT = 10;
const CONV_KEY = 'modelhub_conversations';
const USAGE_KEY = 'modelhub_usage';

const app = document.getElementById('app');
const messagesEl = document.getElementById('messages');
const messagesA = document.getElementById('messages-a');
const messagesB = document.getElementById('messages-b');
const chatScroll = document.getElementById('chat-scroll');
const promptEl = document.getElementById('prompt');
const sendBtn = document.getElementById('send');
const chatListEl = document.getElementById('chat-list');
const counterEl = document.getElementById('msg-counter');

let conversations = load(CONV_KEY, []);
let currentId = null;
let comparing = false;

/* ---------- helpers ---------- */
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

function usageToday() {
  const u = load(USAGE_KEY, {});
  const today = new Date().toISOString().slice(0, 10);
  return u.date === today ? u.count : 0;
}
function bumpUsage() {
  const today = new Date().toISOString().slice(0, 10);
  save(USAGE_KEY, { date: today, count: usageToday() + 1 });
  renderCounter();
}

function renderCounter() {
  counterEl.innerHTML = `<b>${usageToday()} / ${DAILY_LIMIT}</b> Messages heute`;
}

/* ---------- user ---------- */
const session = Auth.session();
document.getElementById('user-name').textContent = session.user.name;
document.getElementById('user-tier').textContent = session.user.tier + ' Plan';
document.getElementById('avatar').textContent = session.user.name.charAt(0).toUpperCase();
document.getElementById('logout').addEventListener('click', () => Auth.logout());

/* ---------- mock responses ---------- */
const MOCK = {
  'Claude 3.5 Sonnet': p => `Gute Frage! Zu „${p}“ lässt sich sagen: Ich habe die Aspekte strukturiert betrachtet und die wichtigsten Punkte klar zusammengefasst. In einer produktiven Version käme diese Antwort live von der Anthropic API.`,
  'GPT-4 Turbo': p => `Zu deiner Anfrage „${p}“: Hier ist eine ausführliche Antwort mit mehreren Perspektiven und Beispielen. In einer produktiven Version käme diese Antwort live von der OpenAI API.`,
  'Gemini 1.5 Pro': p => `Interessant! „${p}“ kann man aus verschiedenen Blickwinkeln betrachten. Hier eine kompakte Übersicht der Kernpunkte. In einer produktiven Version käme diese Antwort live von der Google API.`,
  'Mistral Large': p => `Kurz und präzise zu „${p}“: die wesentlichen Fakten auf den Punkt gebracht. In einer produktiven Version käme diese Antwort live von der Mistral API.`
};

function mockDelay() { return 900 + Math.random() * 1200; }

/* ---------- rendering ---------- */
function icon(paths) {
  return `<svg class="icon icon-sm" viewBox="0 0 24 24">${paths}</svg>`;
}
const ICONS = {
  copy: icon('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  up: icon('<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>'),
  down: icon('<path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/>')
};

function addUserMsg(container, text) {
  const el = document.createElement('div');
  el.className = 'msg user';
  el.innerHTML = '<div class="bubble"></div>';
  el.querySelector('.bubble').textContent = text;
  container.appendChild(el);
}

function addThinking(container) {
  const el = document.createElement('div');
  el.className = 'msg ai';
  el.innerHTML = '<div class="bubble"><span class="dots"><i></i><i></i><i></i></span> Thinking…</div>';
  container.appendChild(el);
  scrollDown();
  return el;
}

function fillResponse(el, model, text) {
  el.querySelector('.bubble').textContent = text;
  const meta = document.createElement('div');
  meta.className = 'msg-meta';
  meta.innerHTML = `
    <span class="model-tag">${model}</span>
    <button class="icon-btn copy" title="Kopieren">${ICONS.copy}</button>
    <button class="icon-btn vote-up" title="Gute Antwort">${ICONS.up}</button>
    <button class="icon-btn vote-down" title="Schlechte Antwort">${ICONS.down}</button>`;
  el.appendChild(meta);

  meta.querySelector('.copy').addEventListener('click', () => {
    navigator.clipboard?.writeText(text);
  });
  meta.querySelector('.vote-up').addEventListener('click', e => {
    e.currentTarget.classList.toggle('active');
    meta.querySelector('.vote-down').classList.remove('active-down');
  });
  meta.querySelector('.vote-down').addEventListener('click', e => {
    e.currentTarget.classList.toggle('active-down');
    meta.querySelector('.vote-up').classList.remove('active');
  });
  scrollDown();
}

function scrollDown() { chatScroll.scrollTop = chatScroll.scrollHeight; }

function renderEmpty() {
  messagesEl.innerHTML = `
    <div class="empty-state">
      <svg class="icon" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      <h3>Starte einen neuen Chat</h3>
      <p>Wähle ein Model und stelle deine erste Frage.</p>
    </div>`;
}

function renderConversation() {
  const conv = conversations.find(c => c.id === currentId);
  messagesEl.innerHTML = '';
  if (!conv || conv.messages.length === 0) { renderEmpty(); return; }
  for (const m of conv.messages) {
    if (m.role === 'user') {
      addUserMsg(messagesEl, m.text);
    } else {
      const el = document.createElement('div');
      el.className = 'msg ai';
      el.innerHTML = '<div class="bubble"></div>';
      messagesEl.appendChild(el);
      fillResponse(el, m.model, m.text);
    }
  }
  scrollDown();
}

function renderChatList() {
  chatListEl.innerHTML = '';
  for (const conv of conversations) {
    const item = document.createElement('div');
    item.className = 'chat-item' + (conv.id === currentId ? ' active' : '');
    item.innerHTML = `<span class="title"></span>
      <button class="del" title="Löschen">${icon('<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>')}</button>`;
    item.querySelector('.title').textContent = conv.title;
    item.addEventListener('click', () => { currentId = conv.id; renderChatList(); renderConversation(); });
    item.querySelector('.del').addEventListener('click', e => {
      e.stopPropagation();
      conversations = conversations.filter(c => c.id !== conv.id);
      save(CONV_KEY, conversations);
      if (currentId === conv.id) { currentId = null; renderEmpty(); }
      renderChatList();
    });
    chatListEl.appendChild(item);
  }
}

/* ---------- sending ---------- */
function ensureConversation(firstPrompt) {
  if (!currentId) {
    const conv = {
      id: 'conv-' + Date.now(),
      title: firstPrompt.slice(0, 40) + (firstPrompt.length > 40 ? '…' : ''),
      messages: []
    };
    conversations.unshift(conv);
    currentId = conv.id;
    if (messagesEl.querySelector('.empty-state')) messagesEl.innerHTML = '';
  }
  return conversations.find(c => c.id === currentId);
}

function sendMessage() {
  const text = promptEl.value.trim();
  if (!text) return;

  if (session.user.tier === 'Free' && usageToday() >= DAILY_LIMIT) {
    document.getElementById('upgrade-modal').classList.add('open');
    return;
  }

  promptEl.value = '';
  autoGrow();
  bumpUsage();

  if (comparing) {
    const modelA = document.getElementById('model-a').value;
    const modelB = document.getElementById('model-b').value;
    addUserMsg(messagesA, text);
    addUserMsg(messagesB, text);
    const thinkA = addThinking(messagesA);
    const thinkB = addThinking(messagesB);
    setTimeout(() => fillResponse(thinkA, modelA, MOCK[modelA](text)), mockDelay());
    setTimeout(() => fillResponse(thinkB, modelB, MOCK[modelB](text)), mockDelay());
    return;
  }

  const model = document.getElementById('model-select').value;
  const conv = ensureConversation(text);
  conv.messages.push({ role: 'user', text });
  save(CONV_KEY, conversations);
  renderChatList();

  addUserMsg(messagesEl, text);
  const thinking = addThinking(messagesEl);

  setTimeout(() => {
    const response = MOCK[model](text);
    fillResponse(thinking, model, response);
    conv.messages.push({ role: 'ai', model, text: response });
    save(CONV_KEY, conversations);
  }, mockDelay());
}

sendBtn.addEventListener('click', sendMessage);
promptEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

function autoGrow() {
  promptEl.style.height = 'auto';
  promptEl.style.height = Math.min(promptEl.scrollHeight, 160) + 'px';
}
promptEl.addEventListener('input', autoGrow);

/* ---------- comparison toggle ---------- */
document.getElementById('compare-toggle').addEventListener('click', e => {
  comparing = !comparing;
  app.classList.toggle('comparing', comparing);
  e.currentTarget.classList.toggle('on', comparing);
});

/* ---------- new chat / sidebar ---------- */
document.getElementById('new-chat').addEventListener('click', () => {
  currentId = null;
  renderEmpty();
  renderChatList();
  app.classList.remove('sidebar-open');
  promptEl.focus();
});

document.getElementById('hamburger').addEventListener('click', () =>
  app.classList.toggle('sidebar-open'));
document.getElementById('sidebar-backdrop').addEventListener('click', () =>
  app.classList.remove('sidebar-open'));

document.getElementById('upgrade-close').addEventListener('click', () =>
  document.getElementById('upgrade-modal').classList.remove('open'));

/* ---------- preferences ---------- */
const prefs = load('modelhub_prefs', {});
if (prefs.theme === 'dark') document.documentElement.dataset.theme = 'dark';
if (prefs.defaultModel && MOCK[prefs.defaultModel]) {
  document.getElementById('model-select').value = prefs.defaultModel;
}

/* ---------- init ---------- */
renderCounter();
renderChatList();
renderEmpty();
