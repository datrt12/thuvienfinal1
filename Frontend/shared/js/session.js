import { getToken, setAuthSession, clearAuthSession, getRole } from './apiClient.js';

function safeDecodeSegment(segment) {
  try {
    return atob(segment.replace(/-/g, '+').replace(/_/g, '/'));
  } catch (err) {
    return '';
  }
}

export function decodeTokenPayload(token = '') {
  if (!token || typeof token !== 'string' || token.split('.').length !== 3) {
    return null;
  }
  try {
    const [, payloadSegment] = token.split('.');
    const jsonString = safeDecodeSegment(payloadSegment);
    return JSON.parse(jsonString);
  } catch (err) {
    return null;
  }
}

export function getSessionPayload() {
  const token = getToken();
  return decodeTokenPayload(token);
}

export function requireSession(options = {}) {
  const {
    allowedRoles = [],
    redirectTo = null,
    onInvalid
  } = options;

  const token = getToken();
  const payload = decodeTokenPayload(token);
  const role = payload?.role || getRole();

  const isRoleAllowed = !allowedRoles.length || allowedRoles.includes(role);
  const isValid = Boolean(token && payload && isRoleAllowed);

  if (!isValid) {
    clearAuthSession();
    if (typeof onInvalid === 'function') {
      onInvalid();
    }
    if (redirectTo) {
      window.location.href = redirectTo;
    }
    const error = new Error('UNAUTHORIZED');
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  if (role && role !== getRole()) {
    setAuthSession({ token, role });
  }

  return { token, payload, role };
}

export function logout(redirectTo = null) {
  clearAuthSession();
  if (redirectTo) {
    window.location.href = redirectTo;
  }
}
