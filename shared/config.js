// ============================================================
//  TRADEX — APP CONFIG LOADER
//  Reads runtime settings from Firestore (config/settings doc)
//  so admins can toggle features without editing code.
//
//  Usage on any page (after firebase + tradex-firebase.js are loaded):
//    <script src="tradex-config.js"></script>
//    <script>
//      AppConfig.load().then(cfg => { console.log(cfg.brandName); });
//    </script>
// ============================================================

(function () {
  // ── Defaults — used when Firestore can't be reached or doc is missing ──
  const DEFAULTS = {
    brandName:               'TradeX',
    logoDataUrl:             '',  // base64 data URL of uploaded logo image (empty = use text)
    supportEmail:            '',
    welcomeMessage:          'Welcome to your trading dashboard.',
    requireEmailVerification: true,
    maintenanceMode:         false,
    maintenanceMessage:      'We\'re doing some quick maintenance. Back shortly.',

    // Global trading switch — when off, users can browse but can't place trades.
    tradingEnabled:          true,
    tradingDisabledMessage:  'Trading is temporarily paused by the platform.',

    // Per-plan capabilities. -1 means unlimited.
    plans: {
      free:    { label: 'Free',    maxTradeSize: 100,    dailyTrades: 5,   features: ['basic']   },
      premium: { label: 'Premium', maxTradeSize: 10000,  dailyTrades: 100, features: ['basic','copy','arb'] },
      vip:     { label: 'VIP',     maxTradeSize: -1,     dailyTrades: -1,  features: ['basic','copy','arb','priority'] },
    },

    depositWallets: {
      BTC:  { address: 'YOUR_BTC_WALLET_ADDRESS',  network: 'Bitcoin (BTC)' },
      ETH:  { address: 'YOUR_ETH_WALLET_ADDRESS',  network: 'Ethereum (ERC-20)' },
      USDT: { address: 'YOUR_USDT_WALLET_ADDRESS', network: 'Tron (TRC-20)' },
      USDC: { address: 'YOUR_USDC_WALLET_ADDRESS', network: 'Ethereum (ERC-20)' },
      SOL:  { address: 'YOUR_SOL_WALLET_ADDRESS',  network: 'Solana (SOL)' },
    },
    minDepositUSD: 10,
    maxDepositUSD: 100000,
    admins: [], // array of email addresses with admin access
  };

  let cached = null;
  let loadPromise = null;

  function deepMerge(base, override) {
    const out = Array.isArray(base) ? [] : {};
    for (const k in base) out[k] = base[k];
    for (const k in (override || {})) {
      if (override[k] && typeof override[k] === 'object' && !Array.isArray(override[k])) {
        out[k] = deepMerge(base[k] || {}, override[k]);
      } else if (override[k] !== undefined) {
        out[k] = override[k];
      }
    }
    return out;
  }

  function getDb() {
    if (typeof firebase === 'undefined' || typeof firebase.firestore !== 'function') return null;
    try { return firebase.firestore(); } catch (e) { return null; }
  }

  async function load() {
    if (cached) return cached;
    if (loadPromise) return loadPromise;

    loadPromise = (async () => {
      const db = getDb();
      if (!db) {
        cached = { ...DEFAULTS };
        return cached;
      }
      try {
        const snap = await db.collection('config').doc('settings').get();
        const remote = snap.exists ? snap.data() : {};
        cached = deepMerge(DEFAULTS, remote);
        return cached;
      } catch (e) {
        console.warn('AppConfig.load failed, using defaults:', e.message);
        cached = { ...DEFAULTS };
        return cached;
      }
    })();
    return loadPromise;
  }

  async function save(patch) {
    const db = getDb();
    if (!db) throw new Error('Firestore unavailable.');
    await db.collection('config').doc('settings').set(patch, { merge: true });
    cached = null; // invalidate cache so next load picks up changes
  }

  function get() { return cached || { ...DEFAULTS }; }

  async function isAdmin(email) {
    if (!email) return false;
    const cfg = await load();
    const list = (cfg.admins || []).map(e => (e || '').trim().toLowerCase());
    // Bootstrap: if no admins exist yet, the first signed-in user is admin
    if (list.length === 0) return true;
    return list.indexOf(email.trim().toLowerCase()) !== -1;
  }

  // ── Apply brand name + logo across the page ──
  // Walks every text node in <body> and replaces "TradeX" with the brand name.
  // Swaps .nav-logo / .logo / .brand-name elements with an <img> when logoDataUrl is set.
  // Skips <script>, <style>, <textarea>, <input> and similar element contents.
  const SKIP_TAGS = { SCRIPT:1, STYLE:1, NOSCRIPT:1, TEXTAREA:1, IFRAME:1, CODE:1, PRE:1 };

  function replaceTextNodes(root, regex, replacement) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        // Skip nodes inside skipped tags
        let p = node.parentNode;
        while (p && p !== root) {
          if (SKIP_TAGS[p.tagName]) return NodeFilter.FILTER_REJECT;
          p = p.parentNode;
        }
        return regex.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(node => {
      node.nodeValue = node.nodeValue.replace(regex, replacement);
    });
  }

  function applyBranding(cfg) {
    cfg = cfg || cached || DEFAULTS;
    const name = (cfg.brandName || '').trim() || 'TradeX';
    const logo = cfg.logoDataUrl || '';

    // Title
    if (name !== 'TradeX' && /TradeX/i.test(document.title || '')) {
      document.title = document.title.replace(/TradeX/g, name);
    }

    // Logos: swap to image (or keep text — text gets renamed below)
    if (logo) {
      const targets = document.querySelectorAll('.nav-logo, .logo, .brand-name');
      targets.forEach(el => {
        const small = el.querySelector('small');
        const img = document.createElement('img');
        img.src = logo;
        img.alt = name;
        img.style.cssText = 'max-height:32px;max-width:170px;width:auto;display:inline-block;vertical-align:middle;';
        el.style.background     = 'none';
        el.style.webkitTextFillColor = 'unset';
        el.style.color          = 'inherit';
        el.innerHTML = '';
        el.appendChild(img);
        if (small) el.appendChild(small);
      });
    }

    // Replace ALL "TradeX" mentions in body text (modals, dialogs, headings, footer, etc.)
    if (name !== 'TradeX' && document.body) {
      replaceTextNodes(document.body, /TradeX/g, name);

      // Also swap common attribute-bound strings (placeholders, alt, title)
      document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
        if (/TradeX/.test(el.placeholder || '')) el.placeholder = el.placeholder.replace(/TradeX/g, name);
      });
      document.querySelectorAll('[alt],[title]').forEach(el => {
        if (el.hasAttribute('alt') && /TradeX/.test(el.getAttribute('alt'))) {
          el.setAttribute('alt', el.getAttribute('alt').replace(/TradeX/g, name));
        }
        if (el.hasAttribute('title') && /TradeX/.test(el.getAttribute('title'))) {
          el.setAttribute('title', el.getAttribute('title').replace(/TradeX/g, name));
        }
      });
    }

    // Maintenance banner (one-time injection)
    if (cfg.maintenanceMode && !document.getElementById('maint-banner')) {
      const bar = document.createElement('div');
      bar.id = 'maint-banner';
      bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9998;background:#FFAA00;color:#111;padding:10px 18px;font-weight:700;font-size:13px;text-align:center;font-family:Inter,sans-serif;';
      bar.textContent = '⚠ ' + (cfg.maintenanceMessage || 'Maintenance in progress.');
      document.body.prepend(bar);
    }
  }

  // One-shot helper: load + apply branding when DOM is ready.
  async function apply() {
    const cfg = await load();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => applyBranding(cfg), { once: true });
    } else {
      applyBranding(cfg);
    }
    return cfg;
  }

  window.AppConfig = { load, save, get, isAdmin, applyBranding, apply, DEFAULTS };
})();
