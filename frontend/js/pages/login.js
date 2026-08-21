import { loginUser } from '../services/api.js';

/**
 * Dynamically renders the Login page using pure Vanilla DOM APIs.
 * @param {HTMLElement} rootContainer The DOM element to render into.
 */
export function renderLoginPage(rootContainer) {
  rootContainer.innerHTML = '';
  document.body.className = '';

  const container = document.createElement('div');
  container.className = 'container';

  // Branding (left side)
  const branding = document.createElement('div');
  branding.className = 'branding';
  branding.innerHTML = `
    <h1><i class="fas fa-leaf" style="color:#fff;"></i> PlantScan</h1>
    <p>Advanced AI-powered plant analysis tool. Upload, analyze, and get instant insights about your plants.</p>
  `;

  // Auth Card (right side)
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <h2><i class="fas fa-sign-in-alt"></i> Login</h2>
    <div class="error" id="error"></div>
    <div class="form-group">
      <label for="email">Email Address</label>
      <input id="email" type="email" autocomplete="username" placeholder="you@example.com" required />
    </div>
    <div class="form-group">
      <label for="password">Password</label>
      <input id="password" type="password" autocomplete="current-password" placeholder="••••••••" required />
    </div>
    <button id="loginBtn"><i class="fas fa-sign-in-alt"></i> Login</button>

    <div class="divider">or</div>

    <a class="google" href="/auth/google"><i class="fab fa-google" style="color:#db4437; font-size:18px;"></i> Continue with Google</a>

    <div class="small">Don't have an account? <a href="/signup">Sign up</a></div>
    <div class="small" style="margin-top:8px;"><a href="/forgot">Forgot password?</a></div>
  `;

  container.appendChild(branding);
  container.appendChild(card);
  rootContainer.appendChild(container);

  // Attach event handlers
  attachLoginEventListeners(card);
}

function attachLoginEventListeners(card) {
  const errorDiv = card.querySelector('#error');
  const emailInput = card.querySelector('#email');
  const passwordInput = card.querySelector('#password');
  const loginBtn = card.querySelector('#loginBtn');

  async function handleLogin() {
    errorDiv.style.display = 'none';
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      errorDiv.textContent = 'Please provide email and password.';
      errorDiv.style.display = 'block';
      return;
    }

    try {
      const { ok, data } = await loginUser(email, password);
      if (!ok) {
        errorDiv.textContent = data.error || 'Login failed';
        errorDiv.style.display = 'block';
        return;
      }
      window.location.href = '/';
    } catch (err) {
      errorDiv.textContent = err.message || 'Login failed';
      errorDiv.style.display = 'block';
    }
  }

  loginBtn.addEventListener('click', handleLogin);

  // Allow pressing Enter key on input fields
  passwordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleLogin();
  });
  emailInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleLogin();
  });
}
