import { forgotPassword, resetPassword } from '../services/api.js';

/**
 * Dynamically renders the Reset Password page using pure Vanilla DOM APIs.
 * @param {HTMLElement} rootContainer The DOM element to render into.
 */
export function renderResetPage(rootContainer) {
  rootContainer.innerHTML = '';
  document.body.className = 'auth-reset-bg';

  const card = document.createElement('div');
  card.className = 'card card-standalone';
  card.innerHTML = `
    <div class="header">
      <i class="fas fa-key header-icon"></i>
      <h2>Reset Password</h2>
    </div>
    <div id="err" class="error"></div>
    <form id="resetForm">
      <div class="form-group">
        <label class="uppercase-label">Email</label>
        <input id="email" type="email" placeholder="you@example.com" required />
      </div>
      <div class="form-group">
        <label class="uppercase-label">OTP Code</label>
        <input id="otp" type="text" placeholder="6-digit code" required />
      </div>
      <div class="form-group">
        <label class="uppercase-label">New Password</label>
        <input id="password" type="password" placeholder="Min 8 characters" required />
      </div>
      <div class="form-group">
        <label class="uppercase-label">Confirm Password</label>
        <input id="confirm" type="password" placeholder="Confirm" required />
      </div>
      <button type="submit" id="resetBtn">Reset Password</button>
    </form>
    <div id="msg" class="success"></div>
    <div class="footer">
      <button type="button" id="resendBtn" class="btn-secondary">Resend OTP</button>
      <a href="/login">Back to login</a>
    </div>
  `;

  rootContainer.appendChild(card);

  // Attach event handlers
  attachResetEventListeners(card);
}

function attachResetEventListeners(card) {
  const form = card.querySelector('#resetForm');
  const emailInput = card.querySelector('#email');
  const otpInput = card.querySelector('#otp');
  const pwInput = card.querySelector('#password');
  const confirmInput = card.querySelector('#confirm');
  const errDiv = card.querySelector('#err');
  const msgDiv = card.querySelector('#msg');
  const resendBtn = card.querySelector('#resendBtn');

  function passwordChecks(pw) {
    return (
      /.{8,}/.test(pw) &&
      /[a-z]/.test(pw) &&
      /[A-Z]/.test(pw) &&
      /\d/.test(pw) &&
      /[^A-Za-z0-9]/.test(pw)
    );
  }

  resendBtn.addEventListener('click', async () => {
    const email = emailInput.value.trim();
    errDiv.textContent = '';
    errDiv.classList.remove('show');

    if (!email) {
      errDiv.textContent = 'Please provide your email first.';
      errDiv.classList.add('show');
      return;
    }

    resendBtn.disabled = true;
    resendBtn.textContent = 'Sending...';

    try {
      const { ok, data } = await forgotPassword(email);
      if (!ok) {
        errDiv.textContent = data.error || 'Failed to send OTP.';
        errDiv.classList.add('show');
        resendBtn.disabled = false;
        resendBtn.textContent = 'Resend OTP';
        return;
      }
      errDiv.textContent = 'OTP sent to your email!';
      errDiv.classList.add('show');
      setTimeout(() => {
        resendBtn.disabled = false;
        resendBtn.textContent = 'Resend OTP';
        errDiv.classList.remove('show');
      }, 2000);
    } catch (e) {
      errDiv.textContent = e.message || 'Network error';
      errDiv.classList.add('show');
      resendBtn.disabled = false;
      resendBtn.textContent = 'Resend OTP';
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    const otp = otpInput.value.trim();
    const password = pwInput.value;
    const confirm = confirmInput.value;

    errDiv.textContent = '';
    errDiv.classList.remove('show');
    msgDiv.textContent = '';
    msgDiv.classList.remove('show');

    if (!email || !otp || !password || !confirm) {
      errDiv.textContent = 'All fields required.';
      errDiv.classList.add('show');
      return;
    }

    if (password !== confirm) {
      errDiv.textContent = 'Passwords do not match.';
      errDiv.classList.add('show');
      return;
    }

    if (!passwordChecks(password)) {
      errDiv.textContent =
        'Password must be 8+ chars, include upper, lower, number and special character.';
      errDiv.classList.add('show');
      return;
    }

    try {
      const { ok, data } = await resetPassword(email, otp, password, confirm);
      if (!ok) {
        errDiv.textContent = data.error || 'Reset failed';
        errDiv.classList.add('show');
      } else {
        msgDiv.textContent = data.message || 'Password reset successful. Redirecting...';
        msgDiv.classList.add('show');
        setTimeout(() => {
          window.location.href = '/login';
        }, 1500);
      }
    } catch (e) {
      errDiv.textContent = e.message || 'Network error';
      errDiv.classList.add('show');
    }
  });
}
