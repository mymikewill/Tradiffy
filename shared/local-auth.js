// ============================================================
//  TRADEX — OFFLINE / LOCAL AUTH FALLBACK
//  Stores accounts in browser localStorage so users can register,
//  log in, and reach the dashboard without internet or Firebase.
//  Used as a fallback when Firebase is unreachable or not configured.
// ============================================================

(function () {
  const TX_USERS_KEY   = 'tradex-local-users';
  const TX_SESSION_KEY = 'tradex-local-session';

  // SHA-256 via WebCrypto with a tiny non-crypto fallback.
  async function txHash(str) {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(str)
      );
      return Array.from(new Uint8Array(buf))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    }
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h) + str.charCodeAt(i);
      h |= 0;
    }
    return 'w' + (h >>> 0).toString(16);
  }

  function loadUsers() {
    try { return JSON.parse(localStorage.getItem(TX_USERS_KEY) || '{}'); }
    catch (e) { return {}; }
  }
  function saveUsers(users) {
    localStorage.setItem(TX_USERS_KEY, JSON.stringify(users));
  }

  async function register({ firstName, lastName, email, password }) {
    if (!email || !password) throw new Error('Email and password are required.');
    if (password.length < 8) throw new Error('Password must be at least 8 characters.');
    const key = email.trim().toLowerCase();
    const users = loadUsers();
    if (users[key]) throw new Error('An account with this email already exists on this device.');

    const passHash = await txHash(password + ':' + key); // salted with email
    const user = {
      uid:          'local_' + Math.random().toString(36).slice(2, 12),
      email:        key,
      firstName:    firstName || '',
      lastName:     lastName  || '',
      displayName:  ((firstName || '') + ' ' + (lastName || '')).trim() || key,
      passHash,
      createdAt:    new Date().toISOString(),
      balance:      0,
      totalPnl:     0,
      tradeCount:   0,
      equityPoints: [],
      positions:    [],
      plan:         'free',
      local:        true
    };
    users[key] = user;
    saveUsers(users);
    return user;
  }

  async function login({ email, password, remember }) {
    const key = (email || '').trim().toLowerCase();
    const users = loadUsers();
    const u = users[key];
    if (!u) throw new Error('No local account with that email on this device.');
    const passHash = await txHash(password + ':' + key);
    if (u.passHash !== passHash) throw new Error('Incorrect password.');
    setSession(u, !!remember);
    return u;
  }

  function setSession(user, remember) {
    const ttl = remember ? 30 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000;
    const session = {
      email:       user.email,
      uid:         user.uid,
      displayName: user.displayName,
      loggedInAt:  Date.now(),
      expiresAt:   Date.now() + ttl
    };
    localStorage.setItem(TX_SESSION_KEY, JSON.stringify(session));
    return session;
  }

  function getSession() {
    try {
      const s = JSON.parse(localStorage.getItem(TX_SESSION_KEY) || 'null');
      if (!s || !s.email) return null;
      if (s.expiresAt && Date.now() > s.expiresAt) {
        localStorage.removeItem(TX_SESSION_KEY);
        return null;
      }
      return s;
    } catch (e) { return null; }
  }

  function clearSession() { localStorage.removeItem(TX_SESSION_KEY); }

  function getCurrentUser() {
    const s = getSession();
    if (!s) return null;
    const users = loadUsers();
    return users[s.email] || null;
  }

  function updateCurrentUser(patch) {
    const s = getSession();
    if (!s) return null;
    const users = loadUsers();
    const u = users[s.email];
    if (!u) return null;
    Object.assign(u, patch || {});
    saveUsers(users);
    return u;
  }

  function isNetworkError(err) {
    if (!err) return false;
    if (err.code === 'auth/network-request-failed') return true;
    const msg = (err.message || '').toLowerCase();
    return msg.indexOf('network') !== -1
        || msg.indexOf('failed to fetch') !== -1
        || msg.indexOf('offline') !== -1
        || msg.indexOf('load failed') !== -1;
  }

  // True if Firebase JS didn't load (no internet, blocked, etc.)
  function firebaseAvailable() {
    return typeof window.firebase !== 'undefined'
        && typeof window.firebase.auth === 'function';
  }

  window.txLocalAuth = {
    register,
    login,
    setSession,
    getSession,
    clearSession,
    getCurrentUser,
    updateCurrentUser,
    isNetworkError,
    firebaseAvailable
  };
})();
