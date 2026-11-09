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

    const config = await getAuthConfig();
    if (!config?.supabase_url) return null;

    const cleanUrl = config.supabase_url.replace(/\/+$/, '');
    const userRes = await fetch(`${cleanUrl}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        apikey: config.supabase_key || '',
      },
    });

    if (userRes.ok) {
      const userData = await userRes.json();
      localStorage.setItem('compensey_auth_user', JSON.stringify(userData));
      localStorage.setItem('compensey_auth_token', accessToken);

      // Clean hash from address bar
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      return userData;
    }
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
    const raw = localStorage.getItem('compensey_auth_user');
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
}

