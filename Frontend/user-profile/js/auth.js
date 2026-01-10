/**
 * AUTHENTICATION JAVASCRIPT - User Profile
 * Handles login, registration, and authentication functionality
 */

// Import API client (if available)
// import { apiRequest, setAuthSession, getErrorMessage } from '../../shared/js/apiClient.js';

// Configuration
const API_BASE_URL = 'http://localhost:3000';
const STORAGE_KEYS = {
  token: 'lib.auth.token',
  role: 'lib.auth.role',
  user: 'lib.auth.user'
};

// DOM Elements
let loginForm, registerForm;
let currentForm = null;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  initializeAuth();
});

/**
 * Initialize authentication functionality
 */
function initializeAuth() {
  // Check if user is already logged in
  checkAuthStatus();
  
  // Initialize forms
  loginForm = document.getElementById('loginForm');
  registerForm = document.getElementById('registerForm');
  
  // Setup form handlers
  if (loginForm) {
    setupLoginForm();
  }
  
  if (registerForm) {
    setupRegisterForm();
  }
  
  // Setup password toggles
  setupPasswordToggles();
  
  // Setup form validation
  setupFormValidation();
  
  // Setup social login (placeholder)
  setupSocialLogin();
}

/**
 * Check authentication status
 */
function checkAuthStatus() {
  const token = localStorage.getItem(STORAGE_KEYS.token);
  const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.user) || 'null');
  
  if (token && user) {
    // User is logged in, redirect to dashboard
    const userRole = user.role || 'user';
    const redirectUrl = userRole === 'admin' ? '../admin-profile/index.html' : 'user.html';
    
    // Only redirect if not on auth pages
    if (!window.location.pathname.includes('login') && !window.location.pathname.includes('register')) {
      window.location.href = redirectUrl;
    }
  }
}

/**
 * Setup login form
 */
function setupLoginForm() {
  currentForm = loginForm;
  
  loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(loginForm);
    const loginData = {
      username: formData.get('username'),
      password: formData.get('password'),
      remember: formData.get('remember') === 'on'
    };
    
    // Validate form
    if (!validateLoginForm(loginData)) {
      return;
    }
    
    // Show loading state
    setFormLoading(loginForm, true);
    
    try {
      const response = await loginUser(loginData);
      handleLoginSuccess(response, loginData.remember);
    } catch (error) {
      handleLoginError(error);
    } finally {
      setFormLoading(loginForm, false);
    }
  });
}

/**
 * Setup registration form
 */
function setupRegisterForm() {
  currentForm = registerForm;
  
  registerForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(registerForm);
    const registerData = {
      username: formData.get('username'),
      email: formData.get('email'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
      fullName: formData.get('fullName'),
      studentId: formData.get('studentId')
    };
    
    // Validate form
    if (!validateRegisterForm(registerData)) {
      return;
    }
    
    // Show loading state
    setFormLoading(registerForm, true);
    
    try {
      const response = await registerUser(registerData);
      handleRegisterSuccess(response);
    } catch (error) {
      handleRegisterError(error);
    } finally {
      setFormLoading(registerForm, false);
    }
  });
}

/**
 * Setup password toggle functionality
 */
function setupPasswordToggles() {
  const toggleButtons = document.querySelectorAll('.password-toggle');
  
  toggleButtons.forEach(button => {
    button.addEventListener('click', function() {
      const targetId = this.getAttribute('data-target');
      const passwordInput = document.getElementById(targetId);
      
      if (passwordInput) {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Update icon
        const icon = this.querySelector('svg');
        if (type === 'text') {
          // Show eye-off icon
          icon.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
          `;
        } else {
          // Show eye icon
          icon.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          `;
        }
      }
    });
  });
}

/**
 * Setup form validation
 */
function setupFormValidation() {
  // Real-time validation
  const inputs = document.querySelectorAll('.form-input');
  
  inputs.forEach(input => {
    input.addEventListener('blur', function() {
      validateField(this);
    });
    
    input.addEventListener('input', function() {
      // Clear error on input
      this.classList.remove('error');
      const errorElement = document.getElementById(`${this.id}-error`);
      if (errorElement) {
        errorElement.textContent = '';
      }
    });
  });
}

/**
 * Setup social login (placeholder)
 */
function setupSocialLogin() {
  const socialButtons = document.querySelectorAll('.social-login button');
  
  socialButtons.forEach(button => {
    button.addEventListener('click', function() {
      showNotification('Đăng nhập mạng xã hội sẽ được triển khai sớm!', 'info');
    });
  });
}

/**
 * Validate login form
 */
function validateLoginForm(data) {
  let isValid = true;
  
  // Validate username/email
  if (!data.username || data.username.trim().length < 3) {
    showFieldError('username', 'Tên đăng nhập phải có ít nhất 3 ký tự');
    isValid = false;
  }
  
  // Validate password
  if (!data.password || data.password.length < 6) {
    showFieldError('password', 'Mật khẩu phải có ít nhất 6 ký tự');
    isValid = false;
  }
  
  return isValid;
}

/**
 * Validate registration form
 */
function validateRegisterForm(data) {
  let isValid = true;
  
  // Validate username
  if (!data.username || data.username.trim().length < 3) {
    showFieldError('username', 'Tên đăng nhập phải có ít nhất 3 ký tự');
    isValid = false;
  }
  
  // Validate email
  if (!validateEmail(data.email)) {
    showFieldError('email', 'Email không hợp lệ');
    isValid = false;
  }
  
  // Validate password
  if (!data.password || data.password.length < 6) {
    showFieldError('password', 'Mật khẩu phải có ít nhất 6 ký tự');
    isValid = false;
  }
  
  // Validate password confirmation
  if (data.password !== data.confirmPassword) {
    showFieldError('confirmPassword', 'Mật khẩu xác nhận không khớp');
    isValid = false;
  }
  
  // Validate full name
  if (!data.fullName || data.fullName.trim().length < 2) {
    showFieldError('fullName', 'Họ và tên không được để trống');
    isValid = false;
  }
  
  return isValid;
}

/**
 * Validate single field
 */
function validateField(field) {
  const value = field.value.trim();
  const fieldId = field.id;
  
  switch (fieldId) {
    case 'username':
      if (value.length < 3) {
        showFieldError(fieldId, 'Tên đăng nhập phải có ít nhất 3 ký tự');
        return false;
      }
      break;
      
    case 'email':
      if (!validateEmail(value)) {
        showFieldError(fieldId, 'Email không hợp lệ');
        return false;
      }
      break;
      
    case 'password':
      if (value.length < 6) {
        showFieldError(fieldId, 'Mật khẩu phải có ít nhất 6 ký tự');
        return false;
      }
      break;
      
    case 'confirmPassword':
      const password = document.getElementById('password')?.value;
      if (value !== password) {
        showFieldError(fieldId, 'Mật khẩu xác nhận không khớp');
        return false;
      }
      break;
  }
  
  showFieldSuccess(fieldId);
  return true;
}

/**
 * Show field error
 */
function showFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorElement = document.getElementById(`${fieldId}-error`);
  
  if (field) {
    field.classList.add('error');
    field.classList.remove('success');
  }
  
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.classList.add('form-error');
  }
}

/**
 * Show field success
 */
function showFieldSuccess(fieldId) {
  const field = document.getElementById(fieldId);
  const errorElement = document.getElementById(`${fieldId}-error`);
  
  if (field) {
    field.classList.add('success');
    field.classList.remove('error');
  }
  
  if (errorElement) {
    errorElement.textContent = '';
  }
}

/**
 * Set form loading state
 */
function setFormLoading(form, loading) {
  const submitButton = form.querySelector('button[type="submit"]');
  const buttonText = submitButton.querySelector('.btn-text');
  const buttonSpinner = submitButton.querySelector('.btn-spinner');
  
  if (loading) {
    form.classList.add('loading');
    submitButton.classList.add('loading');
    submitButton.disabled = true;
    
    if (buttonText) buttonText.style.display = 'none';
    if (buttonSpinner) buttonSpinner.style.display = 'inline-block';
  } else {
    form.classList.remove('loading');
    submitButton.classList.remove('loading');
    submitButton.disabled = false;
    
    if (buttonText) buttonText.style.display = 'inline';
    if (buttonSpinner) buttonSpinner.style.display = 'none';
  }
}

/**
 * Login user API call
 */
async function loginUser(data) {
  const response = await fetch(`${API_BASE_URL}/api/users/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      username: data.username,
      password: data.password
    })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Đăng nhập thất bại');
  }
  
  return response.json();
}

/**
 * Register user API call
 */
async function registerUser(data) {
  const response = await fetch(`${API_BASE_URL}/api/users/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      username: data.username,
      email: data.email,
      password: data.password,
      fullName: data.fullName,
      studentId: data.studentId
    })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Đăng ký thất bại');
  }
  
  return response.json();
}

/**
 * Handle login success
 */
function handleLoginSuccess(response, remember) {
  const { token, message } = response;
  
  if (!token) {
    showFeedback('login-feedback', 'Đăng nhập thất bại: Không nhận được token', 'error');
    return;
  }
  
  // Decode token to get user info
  try {
    const tokenPayload = JSON.parse(atob(token.split('.')[1]));
    const user = {
      id: tokenPayload.id,
      role: tokenPayload.role
    };
    
    // Store authentication data
    localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.role, user.role);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    
    // Show success message
    showFeedback('login-feedback', 'Đăng nhập thành công! Đang chuyển hướng...', 'success');
    
    // Redirect to appropriate dashboard
    setTimeout(() => {
      const redirectUrl = user.role === 'admin' ? '../admin-profile/index.html' : 'user.html';
      window.location.href = redirectUrl;
    }, 1500);
  } catch (error) {
    showFeedback('login-feedback', 'Lỗi xử lý token đăng nhập', 'error');
  }
}

/**
 * Handle login error
 */
function handleLoginError(error) {
  const message = error.message || 'Đăng nhập thất bại. Vui lòng thử lại.';
  showFeedback('login-feedback', message, 'error');
}

/**
 * Handle register success
 */
function handleRegisterSuccess(response) {
  const { message, user } = response;
  
  // Show success message
  showFeedback('register-feedback', message || 'Đăng ký thành công! Vui lòng đăng nhập.', 'success');
  
  // Clear form
  if (registerForm) {
    registerForm.reset();
  }
  
  // Redirect to login after delay
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 2000);
}

/**
 * Handle register error
 */
function handleRegisterError(error) {
  const message = error.message || 'Đăng ký thất bại. Vui lòng thử lại.';
  showFeedback('register-feedback', message, 'error');
}

/**
 * Show feedback message
 */
function showFeedback(elementId, message, type) {
  const feedbackElement = document.getElementById(elementId);
  
  if (feedbackElement) {
    feedbackElement.textContent = message;
    feedbackElement.setAttribute('data-variant', type);
    feedbackElement.style.display = 'block';
    
    // Auto hide after 5 seconds
    setTimeout(() => {
      feedbackElement.style.display = 'none';
    }, 5000);
  }
}

/**
 * Email validation helper
 */
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Show notification (global)
 */
function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification--${type}`;
  notification.textContent = message;

  // Add styles
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 24px;
    background: ${type === 'success' ? 'var(--color-success)' : 
                  type === 'error' ? 'var(--color-error)' : 
                  type === 'warning' ? 'var(--color-warning)' : 'var(--color-info)'};
    color: white;
    border-radius: 8px;
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    max-width: 300px;
  `;

  document.body.appendChild(notification);

  // Animate in
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);

  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

/**
 * Logout function
 */
function logout() {
  // Clear storage
  localStorage.removeItem(STORAGE_KEYS.token);
  localStorage.removeItem(STORAGE_KEYS.role);
  localStorage.removeItem(STORAGE_KEYS.user);
  
  // Show notification
  showNotification('Đăng xuất thành công!', 'success');
  
  // Redirect to login
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 1000);
}

/**
 * Check if user is authenticated
 */
function isAuthenticated() {
  return !!localStorage.getItem(STORAGE_KEYS.token);
}

/**
 * Get current user
 */
function getCurrentUser() {
  const user = localStorage.getItem(STORAGE_KEYS.user);
  return user ? JSON.parse(user) : null;
}

/**
 * Get user role
 */
function getUserRole() {
  return localStorage.getItem(STORAGE_KEYS.role) || 'user';
}

/**
 * Check if user is admin
 */
function isAdmin() {
  return getUserRole() === 'admin';
}

// Export functions for global use
window.authUtils = {
  logout,
  isAuthenticated,
  getCurrentUser,
  getUserRole,
  isAdmin,
  showNotification
};

// Setup logout buttons
document.addEventListener('DOMContentLoaded', function() {
  const logoutButtons = document.querySelectorAll('[data-logout]');
  
  logoutButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      logout();
    });
  });
});
