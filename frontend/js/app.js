import { renderHomePage } from './pages/home.js';
import { renderLoginPage } from './pages/login.js';
import { renderSignupPage } from './pages/signup.js';
import { renderForgotPage } from './pages/forgot.js';
import { renderResetPage } from './pages/reset.js';

/**
 * Universal App Router / Initializer for PlantScan Vanilla JS client.
 */
export function initApp() {
  const appContainer = document.getElementById('app') || document.body;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '') || '/';

  // Check explicit page attribute if provided on script or container
  const explicitPage = appContainer.getAttribute('data-page');

  if (explicitPage === 'login' || path === '/login' || path.endsWith('/login.html')) {
    renderLoginPage(appContainer);
  } else if (explicitPage === 'signup' || path === '/signup' || path.endsWith('/signup.html')) {
    renderSignupPage(appContainer);
  } else if (explicitPage === 'forgot' || path === '/forgot' || path.endsWith('/forgot.html')) {
    renderForgotPage(appContainer);
  } else if (explicitPage === 'reset' || path === '/reset' || path.endsWith('/reset.html')) {
    renderResetPage(appContainer);
  } else {
    renderHomePage(appContainer);
  }
}

// Automatically initialize when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
