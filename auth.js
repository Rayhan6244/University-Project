const authModal = document.querySelector('#authModal');
const authArea = document.querySelector('#authArea');
const loginForm = document.querySelector('#loginForm');
const signupForm = document.querySelector('#signupForm');

function showAuth(type) {
  authModal.classList.add('open');
  authModal.setAttribute('aria-hidden', 'false');
  loginForm.classList.toggle('hidden', type !== 'login');
  signupForm.classList.toggle('hidden', type !== 'signup');
}
function closeAuth() { authModal.classList.remove('open'); authModal.setAttribute('aria-hidden', 'true'); }
document.querySelectorAll('[data-auth]').forEach((button) => button.addEventListener('click', () => showAuth(button.dataset.auth)));
document.querySelector('#closeAuth').addEventListener('click', closeAuth);
document.querySelector('.auth-backdrop').addEventListener('click', closeAuth);

async function sendAuth(path, payload) {
  const response = await fetch(`/api/auth/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  localStorage.setItem('move_token', data.token);
  localStorage.setItem('move_user', JSON.stringify(data.user));
  return data.user;
}
function setSignedIn(user) {
  const initials = user.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  authArea.innerHTML = `<button class="icon-button" aria-label="Notifications">♧<em></em></button><button class="top-profile"><span class="avatar">${initials}</span> ${user.name.split(' ')[0]}</button><button class="logout-button" id="logoutButton">Log out</button>`;
  document.querySelectorAll('.mini-profile .avatar').forEach((avatar) => avatar.textContent = initials);
  document.querySelectorAll('.mini-profile b').forEach((name) => name.textContent = user.name);
  document.querySelector('#landingPage').classList.add('hidden');
  document.querySelector('#appShell').classList.remove('app-hidden');
  document.querySelector('#welcomeAuth').classList.add('hidden');
  window.connectMoveSocket?.();
  document.querySelector('#logoutButton').addEventListener('click', () => {
    localStorage.removeItem('move_token'); localStorage.removeItem('move_user');
    window.moveSocket?.disconnect?.();
    document.querySelector('#appShell').classList.add('app-hidden');
    document.querySelector('#landingPage').classList.remove('hidden');
    document.querySelector('#welcomeAuth').classList.remove('hidden');
  });
}
async function submitAuth(type) {
  const submit = document.querySelector(`#${type}Submit`);
  submit.disabled = true; submit.textContent = 'Please wait…';
  try {
    const payload = type === 'login'
      ? { email: document.querySelector('#loginEmail').value.trim(), password: document.querySelector('#loginPassword').value }
      : { name: document.querySelector('#signupName').value.trim(), email: document.querySelector('#signupEmail').value.trim(), phone: document.querySelector('#signupPhone').value.trim(), password: document.querySelector('#signupPassword').value };
    const user = await sendAuth(type, payload);
    setSignedIn(user); closeAuth();
    document.querySelector('#toast').textContent = `Welcome${type === 'signup' ? ' to move' : ' back'}, ${user.name.split(' ')[0]}!`;
    document.querySelector('#toast').classList.add('show'); setTimeout(() => document.querySelector('#toast').classList.remove('show'), 3200);
  } catch (error) { alert(error.message); }
  finally { submit.disabled = false; submit.textContent = type === 'login' ? 'Log in' : 'Create account'; }
}
document.querySelector('#loginSubmit').addEventListener('click', () => submitAuth('login'));
document.querySelector('#signupSubmit').addEventListener('click', () => submitAuth('signup'));
const savedUser = localStorage.getItem('move_user'); if (savedUser) setSignedIn(JSON.parse(savedUser));
