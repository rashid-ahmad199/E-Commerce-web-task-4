const form = document.getElementById('authForm');
const errBox = document.getElementById('error');
const isRegister = form.dataset.mode === 'register';
if (store.token) location.href = '/index.html';

function showError(m) { errBox.textContent = m; errBox.classList.add('show'); }

form.addEventListener('submit', async (e) => {
  e.preventDefault(); errBox.classList.remove('show');
  const body = Object.fromEntries(new FormData(form));
  if (isRegister) {
    if (body.password.length < 8 || !/[A-Za-z]/.test(body.password) || !/\d/.test(body.password))
      return showError('Password must be 8+ characters with letters and numbers');
    if (body.password !== body.confirm) return showError('Passwords do not match');
  }
  const btn = form.querySelector('button'); btn.disabled = true;
  try {
    const data = await api(isRegister ? '/auth/register' : '/auth/login', { method: 'POST', body });
    store.set(data.token, data.user);
    const next = new URLSearchParams(location.search).get('next');
    // only allow same-site relative redirects
    location.href = next && next.startsWith('/') && !next.startsWith('//') ? next : '/index.html';
  } catch (err) { showError(err.message); btn.disabled = false; }
});
