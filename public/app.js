// Minimalist Auth App Frontend
const container = document.getElementById('container');
let failedAttempts = 0;

function showRegistration() {
  container.innerHTML = `
    <h1>Create Account</h1>
    <form id="regForm">
      <input type="text" id="regUser" placeholder="Username" required>
      <input type="password" id="regPass" placeholder="Password" required>
      <input type="password" id="regPass2" placeholder="Confirm Password" required>
      <div class="error" id="regError"></div>
      <button type="submit">Register</button>
    </form>
    <div class="switch-link" onclick="showLogin()">Already have an account? Login</div>
  `;
  document.getElementById('regForm').onsubmit = handleRegister;
}

function showLogin() {
  container.innerHTML = `
    <h1>Login</h1>
    <form id="loginForm">
      <input type="text" id="loginUser" placeholder="Username" required>
      <input type="password" id="loginPass" placeholder="Password" required>
      <div class="error" id="loginError"></div>
      <button type="submit">Login</button>
    </form>
    <div class="switch-link" onclick="showRegistration()">Create an account</div>
  `;
  document.getElementById('loginForm').onsubmit = handleLogin;
}

function validatePassword(pw) {
  // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=]).{8,}$/.test(pw);
}

async function handleRegister(e) {
  e.preventDefault();
  const user = document.getElementById('regUser').value.trim();
  const pass = document.getElementById('regPass').value;
  const pass2 = document.getElementById('regPass2').value;
  const error = document.getElementById('regError');
  error.textContent = '';
  if (!user || !pass || !pass2) {
    error.textContent = 'All fields required.';
    return;
  }
  if (pass !== pass2) {
    error.textContent = 'Passwords do not match.';
    return;
  }
  if (!validatePassword(pass)) {
    error.textContent = 'Password must be 8+ chars, upper/lowercase, number, special.';
    return;
  }
  // Send to backend
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: user, password: pass })
  });
  const data = await res.json();
  if (data.success) {
    container.innerHTML = `<div class="success">Account created! You can now login.</div>`;
    setTimeout(showLogin, 1200);
  } else {
    error.textContent = data.message || 'Registration failed.';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const user = document.getElementById('loginUser').value.trim();
  const pass = document.getElementById('loginPass').value;
  const error = document.getElementById('loginError');
  error.textContent = '';
  if (!user || !pass) {
    error.textContent = 'All fields required.';
    return;
  }
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: user, password: pass })
  });
  const data = await res.json();
  if (data.success) {
    container.innerHTML = `<div class="success">Welcome, ${user}!</div>`;
  } else {
    failedAttempts++;
    error.textContent = data.message || 'Login failed.';
    if (failedAttempts >= 3) {
      error.textContent += ' Too many failed attempts.';
      document.getElementById('loginForm').querySelector('button').disabled = true;
    }
  }
}

// Initial view
showLogin();
window.showRegistration = showRegistration;
window.showLogin = showLogin;
