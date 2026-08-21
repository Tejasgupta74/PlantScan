import { forgotPassword } from '../services/api.js';

/**
 * Dynamically renders the Forgot Password page using pure Vanilla DOM APIs.
 * @param {HTMLElement} rootContainer The DOM element to render into.
 */
export function renderForgotPage(rootContainer) {
  rootContainer.innerHTML = '';
  document.body.className = 'auth-forgot-bg';

  const card = document.createElement('div');
  card.className = 'card card-standalone';
  card.innerHTML = `
    <div class="header">
      <i class="fas fa-lock header-icon"></i>
      <h2>Forgot Password</h2>
    </div>
    <p class="card-desc">Enter your email address and we'll send you a one-time code (OTP) to reset your password.</p>
    <div id="err" class="error"></div>
    <form id="forgotForm">
      <div class="form-group">
        <input id="email" type="email" placeholder="you@example.com" required />
      </div>
      <button type="submit" id="sendBtn">Send OTP Code</button>
    </form>
    <div id="msg" class="info" style="display:none;color:var(--green-600);background:var(--green-50);padding:10px;border-radius:6px;font-size:13px;margin-top:12px"></div>
    <div class="info">Already have an OTP? <a href="/reset">Reset password</a></div>
  `;

  rootContainer.appendChild(card);

  // Attach event handlers
  attachForgotEventListeners(card);
}

function attachForgotEventListeners(card) {
  const form = card.querySelector('#forgotForm');
  const emailInput = card.querySelector('#email');
  const sendBtn = card.querySelector('#sendBtn');
  const errDiv = card.querySelector('#err');
  const msgDiv = card.querySelector('#msg');

  async function handleSendOTP(e) {
    if (e) e.preventDefault();
    const email = emailInput.value.trim();
    errDiv.textContent = '';
    errDiv.classList.remove('show');
    msgDiv.textContent = '';
    msgDiv.style.display = 'none';

    if (!email) {
      errDiv.textContent = 'Please provide your email.';
      errDiv.classList.add('show');
      return;
    }

    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending...';

    try {
      const { ok, data } = await forgotPassword(email);
      if (!ok) {
        errDiv.textContent = data.error || 'Failed to send OTP.';
        errDiv.classList.add('show');
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send OTP Code';
        return;
      }
      msgDiv.textContent = data.message || 'OTP sent if the email exists.';
      msgDiv.style.display = 'block';
      setTimeout(() => {
        window.location.href = '/reset';
      }, 300);
    } catch (e) {
      errDiv.textContent = e.message || 'Network error';
      errDiv.classList.add('show');
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send OTP Code';
    }
  }

  form.addEventListener('submit', handleSendOTP);
}
