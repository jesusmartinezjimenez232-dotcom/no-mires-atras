// =====================================================================
//  NO MIRES ATRÁS — js/save.js
//  Persistencia en localStorage (sin cuentas, sin servidor).
// =====================================================================
import { SAVE_KEY, OPTS_KEY, ENDINGS_KEY, DEFAULT_OPTS } from './constants.js';

export class SaveManager {
  constructor() { this.ok = true; }

  _read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const v = JSON.parse(raw);
      return v == null ? fallback : v;
    } catch (e) { this.ok = false; return fallback; }
  }

  _write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { this.ok = false; return false; }
  }

  // ----- Partida -----
  saveGame(state) { return this._write(SAVE_KEY, { v: 2, savedAt: Date.now(), state }); }
  loadGame() { const d = this._read(SAVE_KEY, null); return d && d.state ? d.state : null; }
  hasGame() { return !!this.loadGame(); }
  clearGame() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* nada */ } }

  // ----- Opciones -----
  loadOpts() { return Object.assign({}, DEFAULT_OPTS, this._read(OPTS_KEY, {})); }
  saveOpts(o) { return this._write(OPTS_KEY, o); }

  // ----- Finales descubiertos -----
  getEndings() { const e = this._read(ENDINGS_KEY, []); return Array.isArray(e) ? e : []; }
  addEnding(id) { const e = this.getEndings(); if (!e.includes(id)) { e.push(id); this._write(ENDINGS_KEY, e); } return e; }
}
