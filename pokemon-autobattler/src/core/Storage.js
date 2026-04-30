export class Storage {
  constructor(key) { this.key = key; }

  save(data) {
    try { localStorage.setItem(this.key, JSON.stringify(data)); return true; }
    catch (e) { console.warn('Save failed', e); return false; }
  }

  load() {
    try {
      const raw = localStorage.getItem(this.key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  clear() { localStorage.removeItem(this.key); }
}
