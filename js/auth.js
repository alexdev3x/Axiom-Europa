/* ModelHub.eu — mock auth (localStorage-based, no real backend) */

const Auth = {
  KEY: 'modelhub_auth',

  session() {
    try { return JSON.parse(localStorage.getItem(this.KEY)); }
    catch { return null; }
  },

  login(email) {
    const token = 'jwt.' + btoa(email + '.' + Date.now());
    const user = {
      email,
      name: email.split('@')[0],
      tier: 'Free'
    };
    localStorage.setItem(this.KEY, JSON.stringify({ token, user }));
    return user;
  },

  logout() {
    localStorage.removeItem(this.KEY);
    window.location.href = 'login.html';
  },

  require() {
    if (!this.session()) window.location.href = 'login.html';
  }
};

function showError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.classList.add('show');
}

/* Sign up form */
const signupForm = document.getElementById('signup-form');
if (signupForm) {
  const pw = document.getElementById('password');
  const meter = document.getElementById('strength');
  const label = document.getElementById('strength-label');
  const labels = ['', 'Schwach', 'Okay', 'Gut', 'Stark'];

  pw.addEventListener('input', () => {
    let score = 0;
    const v = pw.value;
    if (v.length >= 8) score++;
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
    if (/\d/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    meter.className = 'strength' + (v ? ' s' + score : '');
    label.textContent = v ? labels[score] || 'Schwach' : '';
  });

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const confirm = document.getElementById('confirm').value;
    if (pw.value.length < 8) return showError('Passwort muss mindestens 8 Zeichen lang sein.');
    if (pw.value !== confirm) return showError('Die Passwörter stimmen nicht überein.');
    if (!document.getElementById('terms').checked) return showError('Bitte stimme den Nutzungsbedingungen zu.');
    Auth.login(email);
    window.location.href = 'app.html';
  });
}

/* Login form */
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const pw = document.getElementById('password').value;
    if (!email || !pw) return showError('Bitte E-Mail und Passwort eingeben.');
    Auth.login(email);
    window.location.href = 'app.html';
  });
}
