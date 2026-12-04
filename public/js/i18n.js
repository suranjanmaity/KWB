// Internationalization & Locale Loader (/locales/{en,or,hi}.json)
const SUPPORTED_LANGS = ['en', 'or', 'hi'];

function resolveKey(dict, key) {
  if (!dict || !key) return undefined;
  if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
  return key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict);
}

window.kwbI18n = {
  currentLang: localStorage.getItem('kwb_lang') || 'en',
  cache: {},
  pendingLoads: {},

  async loadLocale(lang) {
    const target = SUPPORTED_LANGS.includes(lang) ? lang : 'en';
    if (this.cache[target]) return this.cache[target];
    if (this.pendingLoads[target]) return this.pendingLoads[target];

    this.pendingLoads[target] = (async () => {
      try {
        if (typeof fetch !== 'function') return {};
        const res = await fetch(`/locales/${target}.json`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        this.cache[target] = data;
        return data;
      } catch (err) {
        console.warn(`Failed loading locale ${target}:`, err);
        return this.cache[target] || {};
      } finally {
        delete this.pendingLoads[target];
      }
    })();

    return this.pendingLoads[target];
  },

  t(key) {
    const lang = this.currentLang || 'en';
    const currentDict = this.cache[lang];
    const fallbackDict = this.cache.en;
    const val = resolveKey(currentDict, key);
    if (val !== undefined) return val;
    const enVal = resolveKey(fallbackDict, key);
    return enVal !== undefined ? enVal : key;
  },

  syncButtons(lang) {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
  },

  applyTranslations(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    const lang = this.currentLang || 'en';
    document.documentElement.lang = lang;
    this.syncButtons(lang);

    const activeDict = this.cache[lang];
    const fallbackDict = this.cache.en;
    if (!activeDict && !fallbackDict) return;

    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = resolveKey(activeDict, key) ?? resolveKey(fallbackDict, key);
      if (typeof val === 'string') el.textContent = val;
    });

    root.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      const val = resolveKey(activeDict, key) ?? resolveKey(fallbackDict, key);
      if (typeof val === 'string') el.innerHTML = val;
    });

    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = resolveKey(activeDict, key) ?? resolveKey(fallbackDict, key);
      if (typeof val === 'string') el.placeholder = val;
    });
  },

  async setLanguage(lang) {
    const target = SUPPORTED_LANGS.includes(lang) ? lang : 'en';
    this.currentLang = target;
    localStorage.setItem('kwb_lang', target);
    await Promise.all([this.loadLocale('en'), this.loadLocale(target)]);
    this.applyTranslations(document);
    document.dispatchEvent(new CustomEvent('kwb:langChange', { detail: target }));
  },

  async init() {
    const saved = localStorage.getItem('kwb_lang');
    this.currentLang = SUPPORTED_LANGS.includes(saved) ? saved : 'en';
    await this.setLanguage(this.currentLang);
  }
};
