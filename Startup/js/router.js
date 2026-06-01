// ============================================================
// Router — Hash-based SPA routing
// ============================================================
const Router = {
  current: '',
  params: {},

  init() {
    window.addEventListener('hashchange', () => this.handle());
    this.handle();
  },

  handle() {
    const hash = location.hash.slice(1) || '/';
    const [path, ...queryParts] = hash.split('?');
    this.current = path;
    this.params = {};
    if (queryParts.length) {
      queryParts.join('?').split('&').forEach(p => {
        const [k, v] = p.split('=');
        if (k) this.params[k] = decodeURIComponent(v || '');
      });
    }
    App.render();
  },

  go(path) {
    location.hash = path;
  },

  goWithParams(path, params) {
    const q = Object.entries(params).map(([k,v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    location.hash = `${path}?${q}`;
  }
};
