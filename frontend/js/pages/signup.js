import { signupUser } from '../services/api.js';

/**
 * Dynamically renders the Signup page using pure Vanilla DOM APIs.
 * @param {HTMLElement} rootContainer The DOM element to render into.
 */
export function renderSignupPage(rootContainer) {
  rootContainer.innerHTML = '';
  document.body.className = '';

  const container = document.createElement('div');
  container.className = 'container';

  // Branding (left side)
  const branding = document.createElement('div');
  branding.className = 'branding';
  branding.innerHTML = `
    <h1><i class="fas fa-leaf" style="color:#fff;"></i> PlantScan</h1>
    <p>Join thousands of plant enthusiasts. Get AI-powered insights about your plants instantly.</p>
  `;

  // Card (right side)
  const card = document.createElement('div');
  card.className = 'card card-compact';
  card.innerHTML = `
    <h2><i class="fas fa-user-plus"></i> Create Account</h2>
    <div class="error" id="error"></div>
    
    <div class="form-group compact">
      <label for="name">Full Name</label>
      <input id="name" type="text" placeholder="John Doe" required />
    </div>

    <div class="form-group compact">
      <label for="email">Email Address</label>
      <input id="email" type="email" placeholder="you@example.com" required />
    </div>

    <div class="form-group compact">
      <label for="password">Password</label>
      <input id="password" type="password" placeholder="••••••••" required />
      <div class="pw-strength-bar"><div class="pw-strength-bar-inner" id="pwBar"></div></div>
      <div class="pw-strength" id="pwStrength">Password must include: uppercase, lowercase, number, special character</div>
    </div>

    <div class="form-group compact">
      <label for="confirm">Confirm Password</label>
      <input id="confirm" type="password" placeholder="••••••••" required />
    </div>

    <button id="signupBtn"><i class="fas fa-user-plus"></i> Create Account</button>

    <div class="divider compact">or</div>

    <a class="google" href="/auth/google"><i class="fab fa-google" style="color:#db4437; font-size:18px;"></i> Continue with Google</a>

    <div class="small compact">Already have an account? <a href="/login">Login</a></div>
  `;

  container.appendChild(branding);
  container.appendChild(card);
  rootContainer.appendChild(container);

  // Attach event handlers
  attachSignupEventListeners(card);
}

function attachSignupEventListeners(card) {
  const errorDiv = card.querySelector('#error');
  const nameField = card.querySelector('#name');
  const emailField = card.querySelector('#email');
  const pwField = card.querySelector('#password');
  const confirmField = card.querySelector('#confirm');
  const pwStrengthDiv = card.querySelector('#pwStrength');
  const pwBar = card.querySelector('#pwBar');
  const signupBtn = card.querySelector('#signupBtn');

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function passwordChecks(pw) {
    return {
      length: /.{8,}/.test(pw),
      lower: /[a-z]/.test(pw),
      upper: /[A-Z]/.test(pw),
      digit: /\d/.test(pw),
      special: /[^A-Za-z0-9]/.test(pw),
    };
  }

  function updateStrengthMessage(pw) {
    const checks = passwordChecks(pw);
    const passed = Object.values(checks).filter(Boolean).length;
    if (pw.length === 0) {
      pwStrengthDiv.textContent = 'Password must include: uppercase, lowercase, number, special character';
      pwBar.className = 'pw-strength-bar-inner';
      return { ok: false };
    }
    if (passed === 5) {
      pwStrengthDiv.textContent = '✓ Strong password';
      pwBar.className = 'pw-strength-bar-inner strong';
      return { ok: true };
    }
    if (passed >= 3) {
      pwStrengthDiv.textContent = '△ Medium strength';
      pwBar.className = 'pw-strength-bar-inner medium';
      return { ok: false };
    }
    pwStrengthDiv.textContent = '✗ Weak password';
    pwBar.className = 'pw-strength-bar-inner weak';
    return { ok: false };
  }

  pwField.addEventListener('input', (e) => {
    updateStrengthMessage(e.target.value);
  });

  async function handleSignup() {
    errorDiv.style.display = 'none';
    const name = nameField.value.trim();
    const email = emailField.value.trim();
    const password = pwField.value;
    const confirm = confirmField.value;

    if (!name || !email || !password || !confirm) {
      errorDiv.textContent = 'All fields are required.';
      errorDiv.style.display = 'block';
      return;
    }

    if (!validateEmail(email)) {
      errorDiv.textContent = 'Please enter a valid email address.';
      errorDiv.style.display = 'block';
      return;
    }

    if (password !== confirm) {
      errorDiv.textContent = 'Passwords do not match.';
      errorDiv.style.display = 'block';
      return;
    }

    const checks = passwordChecks(password);
    const missing = Object.entries(checks)
      .filter(([k, v]) => !v)
      .map(([k]) => k);
    if (missing.length > 0) {
      errorDiv.textContent = 'Password must include: ' + missing.join(', ');
      errorDiv.style.display = 'block';
      return;
    }

    try {
      const { ok, data } = await signupUser(name, email, password, confirm);
      if (!ok) {
        errorDiv.textContent = data.error || 'Signup failed';
        errorDiv.style.display = 'block';
        return;
      }
      window.location.href = '/login';
    } catch (err) {
      errorDiv.textContent = err.message || 'Signup failed';
      errorDiv.style.display = 'block';
    }
  }

  signupBtn.addEventListener('click', handleSignup);
}
