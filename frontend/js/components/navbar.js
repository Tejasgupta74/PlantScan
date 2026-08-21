import { getCurrentUser, logoutUser } from '../services/api.js';

/**
 * Creates and renders the Navbar component dynamically using Vanilla DOM APIs.
 * @returns {HTMLElement} The navbar DOM element.
 */
export function createNavbar() {
  const nav = document.createElement('nav');
  nav.className = 'navbar';

  const brandLink = document.createElement('a');
  brandLink.href = '/';
  brandLink.className = 'brand';
  brandLink.innerHTML = '<i class="fas fa-leaf"></i> PlantScan';

  const navActions = document.createElement('div');
  navActions.className = 'nav-actions';
  navActions.id = 'navUser';

  // Default guest state while checking auth
  navActions.innerHTML = `
    <a href="/login">Login</a>
    <a href="/signup" class="primary">Sign Up</a>
  `;

  nav.appendChild(brandLink);
  nav.appendChild(navActions);

  // Asynchronously refresh auth status
  refreshNavState(navActions);

  return nav;
}

async function refreshNavState(navActionsContainer) {
  try {
    const data = await getCurrentUser();
    if (data.user) {
      navActionsContainer.innerHTML = '';

      const userName = document.createElement('span');
      userName.className = 'username';
      userName.textContent = data.user.name;

      const logoutBtn = document.createElement('a');
      logoutBtn.href = '#';
      logoutBtn.id = 'logoutBtn';
      logoutBtn.textContent = 'Logout';
      logoutBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        await logoutUser();
        window.location.reload();
      });

      navActionsContainer.appendChild(userName);
      navActionsContainer.appendChild(logoutBtn);
    } else {
      navActionsContainer.innerHTML = `
        <a href="/login">Login</a>
        <a href="/signup" class="primary">Sign Up</a>
      `;
    }
  } catch (err) {
    console.error('Navbar auth refresh error:', err);
  }
}
