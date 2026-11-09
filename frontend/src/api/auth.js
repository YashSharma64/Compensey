const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

let _cachedConfig = null;

/**
 * Retrieves public Supabase authentication parameters.
 * @returns {Promise<{supabase_url: string|null, supabase_key: string|null}>}
 */
export async function getAuthConfig() {
  if (_cachedConfig) return _cachedConfig;

  // Check frontend environment first
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (envUrl && envKey) {
    _cachedConfig = { supabase_url: envUrl, supabase_key: envKey };
    return _cachedConfig;
  }

  // Fallback to backend discovery endpoint
  try {
    const res = await fetch(`${BASE_URL}/auth/config`);
    if (res.ok) {
      _cachedConfig = await res.json();
      return _cachedConfig;
    }
  } catch (err) {
    console.warn('[auth] Could not discover auth config from backend:', err);
  }

  return { supabase_url: null, supabase_key: null };
}

/**
 * Initiates OAuth redirect flow (Google / GitHub).
 * @param {'google' | 'github'} provider
 */
export async function signInWithOAuth(provider) {
  const config = await getAuthConfig();
  if (!config?.supabase_url) {
    throw new Error('Supabase URL is not configured.');
  }

  const cleanUrl = config.supabase_url.replace(/\/+$/, '');
  const redirectUri = encodeURIComponent(window.location.origin);
  const authUrl = `${cleanUrl}/auth/v1/authorize?provider=${provider}&redirect_to=${redirectUri}`;
  window.location.href = authUrl;
}

/**
 * Sends a passwordless Magic Link to user email.
 * @param {string} email
 */
export async function signInWithOtp(email) {
  const config = await getAuthConfig();
  if (!config?.supabase_url || !config?.supabase_key) {
    throw new Error('Supabase authentication is not configured.');
  }

  const cleanUrl = config.supabase_url.replace(/\/+$/, '');
  const res = await fetch(`${cleanUrl}/auth/v1/otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.supabase_key,
    },
    body: JSON.stringify({
      email: email.trim(),
      create_user: true,
      options: { email_redirect_to: window.location.origin },
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.msg || errData.error_description || 'Failed to dispatch magic link.');
  }

  return true;
}

function _decodeJwt(token) {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

function _setCookie(name, value, days = 30) {
  try {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
  } catch {}
}

function _getCookie(name) {
  try {
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : null;
  } catch {
    return null;
  }
}

function _removeCookie(name) {
  try {
    document.cookie = `${name}=; Max-Age=0; path=/`;
  } catch {}
}

/**
 * Parses access tokens from URL hash after OAuth redirection.
 * @returns {Promise<object|null>}
 */
export async function handleAuthCallback() {
  if (!window.location.hash || !window.location.hash.includes('access_token=')) {
    return null;
  }

  try {
    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);
    const accessToken = params.get('access_token');
    if (!accessToken) return null;

    // 1. Instantly decode user profile from JWT payload (synchronous & offline-safe)
    const jwtPayload = _decodeJwt(accessToken);
    let userData = null;
    if (jwtPayload && jwtPayload.sub) {
      userData = {
        id: jwtPayload.sub,
        email: jwtPayload.email || 'executive@firm.com',
        user_metadata: jwtPayload.user_metadata || {},
        app_metadata: jwtPayload.app_metadata || {},
      };
      localStorage.setItem('compensey_auth_user', JSON.stringify(userData));
      localStorage.setItem('compensey_auth_token', accessToken);
      _setCookie('compensey_auth_user', JSON.stringify(userData));
      _setCookie('compensey_auth_token', accessToken);
    }

    // Clean hash from address bar immediately
    window.history.replaceState(null, '', window.location.pathname + window.location.search);

    // 2. In background, refresh metadata from Supabase if online
    try {
      const config = await getAuthConfig();
      if (config?.supabase_url) {
        const cleanUrl = config.supabase_url.replace(/\/+$/, '');
        const userRes = await fetch(`${cleanUrl}/auth/v1/user`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            apikey: config.supabase_key || '',
          },
        });
        if (userRes.ok) {
          const freshUser = await userRes.json();
          userData = freshUser;
          localStorage.setItem('compensey_auth_user', JSON.stringify(freshUser));
          _setCookie('compensey_auth_user', JSON.stringify(freshUser));
        }
      }
    } catch {}

    return userData;
  } catch (err) {
    console.error('[auth] Failed to parse auth callback:', err);
  }

  return null;
}

/**
 * Returns currently logged-in user profile from local storage.
 * @returns {object|null}
 */
export function getCurrentUser() {
  try {
    let raw = localStorage.getItem('compensey_auth_user');
    if (!raw) {
      raw = _getCookie('compensey_auth_user');
      if (raw) localStorage.setItem('compensey_auth_user', raw);
    }
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Signs out current user and clears session tokens.
 */
export function signOut() {
  localStorage.removeItem('compensey_auth_user');
  localStorage.removeItem('compensey_auth_token');
  _removeCookie('compensey_auth_user');
  _removeCookie('compensey_auth_token');
}

