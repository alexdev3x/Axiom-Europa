/* ModelHub.eu — settings page */

Auth.require();

const PREFS_KEY = 'modelhub_prefs';

function loadPrefs() {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY)) ?? {}; }
  catch { return {}; }
}
function savePrefs(p) { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); }

const prefs = loadPrefs();
if (prefs.theme === 'dark') document.documentElement.dataset.theme = 'dark';

/* Profile */
const session = Auth.session();
document.getElementById('profile-name').textContent = session.user.name;
document.getElementById('profile-email').textContent = session.user.email;
document.getElementById('avatar').textContent = session.user.name.charAt(0).toUpperCase();
document.getElementById('name-input').value = session.user.name;
document.getElementById('email-input').value = session.user.email;
document.getElementById('tier-badge').textContent = session.user.tier;
if (session.user.tier !== 'Free') document.getElementById('upgrade-btn').style.display = 'none';

document.getElementById('name-input').addEventListener('change', e => {
  session.user.name = e.target.value.trim() || session.user.name;
  localStorage.setItem(Auth.KEY, JSON.stringify(session));
  document.getElementById('profile-name').textContent = session.user.name;
  document.getElementById('avatar').textContent = session.user.name.charAt(0).toUpperCase();
});

document.getElementById('email-input').addEventListener('change', e => {
  session.user.email = e.target.value.trim() || session.user.email;
  localStorage.setItem(Auth.KEY, JSON.stringify(session));
  document.getElementById('profile-email').textContent = session.user.email;
});

/* Preferences */
const langSel = document.getElementById('pref-lang');
const themeSel = document.getElementById('pref-theme');
const modelSel = document.getElementById('pref-model');
const autosave = document.getElementById('pref-autosave');

langSel.value = prefs.language ?? 'de';
themeSel.value = prefs.theme ?? 'light';
if (prefs.defaultModel) modelSel.value = prefs.defaultModel;
autosave.checked = prefs.autosave ?? true;

function persist() {
  savePrefs({
    language: langSel.value,
    theme: themeSel.value,
    defaultModel: modelSel.value,
    autosave: autosave.checked
  });
}

langSel.addEventListener('change', persist);
modelSel.addEventListener('change', persist);
autosave.addEventListener('change', persist);
themeSel.addEventListener('change', () => {
  persist();
  if (themeSel.value === 'dark') document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
});
