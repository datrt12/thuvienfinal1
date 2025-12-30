import { clearAuthSession, getRole, getToken, setAuthSession } from '../../shared/js/apiClient.js';

export async function initCommonUI() {
  // Check if user has token, if not, try to auto-login from URL params or redirect
  const token = getToken();
  if (!token) {
    await checkAndAutoLogin();
  }

  // Setup logout buttons
  document.querySelectorAll('[data-logout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearAuthSession();
      window.location.href = '../user-profile/login.html';
    });
  });

  // Update role badge
  const roleBadge = document.querySelector('[data-role-badge]');
  if (roleBadge) {
    const role = getRole();
    roleBadge.textContent = role ? role.toUpperCase() : 'Khách';
  }

  // Setup modal triggers and close buttons
  setupModalHandlers();

  // Setup username display
  const userNameEl = document.querySelector('[data-user-name]');
  if (userNameEl) {
    const savedUsername = localStorage.getItem('lib.auth.username') || 'Admin';
    userNameEl.textContent = savedUsername;
  }
}

// Auto-login from URL query params or redirect to login
async function checkAndAutoLogin() {
  const params = new URLSearchParams(window.location.search);
  const username = params.get('username');
  const password = params.get('password');

  if (username && password) {
    try {
      const response = await fetch('http://localhost:3000/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          setAuthSession({ token: data.token, role: 'admin' });
          localStorage.setItem('lib.auth.username', username);
          // Clean URL by removing query params
          window.history.replaceState({}, document.title, window.location.pathname);
          window.location.reload();
        }
      } else {
        // Login failed, redirect to login page
        window.location.href = '../user-profile/login.html';
      }
    } catch (error) {
      console.error('Auto-login error:', error);
      window.location.href = '../user-profile/login.html';
    }
  } else {
    // No credentials in URL, redirect to login
    window.location.href = '../user-profile/login.html';
  }
}

export function setupModalHandlers() {
  // Modal open triggers
  const modalTriggers = document.querySelectorAll('[data-modal-target]');
  modalTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const target = trigger.dataset.modalTarget;
      if (target) {
        openModal(target);
      }
    });
  });

  // Modal close buttons
  const closeButtons = document.querySelectorAll('[data-modal-close]');
  closeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal');
      if (modal) {
        closeModal(modal);
      }
    });
  });

  // Close on backdrop click
  document.querySelectorAll('.modal').forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal);
      }
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.querySelector('.modal:not([hidden])');
      if (modal) {
        closeModal(modal);
      }
    }
  });
}

export function openModal(targetId) {
  const modal = document.getElementById(targetId);
  if (!modal) return;
  modal.hidden = false;
  setTimeout(() => modal.classList?.add?.('is-visible'), 10);
}

export function closeModal(modal) {
  if (!modal) return;
  modal.classList?.remove?.('is-visible');
  modal.hidden = true;
}

export function setStatus(element, message, variant = 'info') {
  if (!element) return;
  element.textContent = message || '';
  element.className = element.className.replace(/\b(success|error|warning|info)\b/g, '');
  if (message) {
    element.classList.add(variant);
  }
  element.hidden = !message;
}

export function paginate(items, page, pageSize) {
  if (!Array.isArray(items)) {
    return { pageItems: [], totalPages: 1, currentPage: 1 };
  }
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    pageItems: items.slice(start, start + pageSize),
    totalPages,
    currentPage: safePage
  };
}

export function formatDate(value) {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString('vi-VN');
  } catch (err) {
    return value;
  }
}

export function formatDateTime(value) {
  if (!value) return '';
  try {
    return new Date(value).toLocaleString('vi-VN', {
      dateStyle: 'short',
      timeStyle: 'short'
    });
  } catch (err) {
    return value;
  }
}

export function formatCurrency(value) {
  const amount = Number(value) || 0;
  try {
    return amount.toLocaleString('vi-VN', {
      style: 'currency',
      currency: 'VND'
    });
  } catch (err) {
    return `${amount.toFixed(0)}₫`;
  }
}

export function toggleBusy(el, isBusy, label) {
  if (!el) return;
  if (isBusy) {
    el.dataset.label = label || el.textContent;
    el.textContent = 'Đang xử lý...';
    el.disabled = true;
  } else {
    const prev = el.dataset.label;
    if (prev) {
      el.textContent = prev;
      delete el.dataset.label;
    }
    el.disabled = false;
  }
}

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
