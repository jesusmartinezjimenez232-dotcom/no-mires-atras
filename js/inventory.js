// =====================================================================
//  NO MIRES ATRÁS — js/inventory.js
//  Inventario: pila de objetos (contadores) y documentos leídos.
// =====================================================================
import { ITEMS } from './constants.js';

export class Inventory {
  constructor() { this.items = {}; this.docs = []; }

  reset(initial = []) { this.items = {}; this.docs = []; for (const id of initial) this.add(id, 1); }

  add(id, n = 1) { this.items[id] = (this.items[id] || 0) + n; }
  remove(id, n = 1) { if (!this.items[id]) return false; if (this.items[id] <= n) delete this.items[id]; else this.items[id] -= n; return true; }
  count(id) { return this.items[id] || 0; }
  has(id) { return !!this.items[id]; }

  /** Devuelve [{id, name, desc, count}] en el orden de ITEMS */
  list() {
    return Object.keys(ITEMS).filter((id) => this.items[id]).map((id) => ({ id, name: ITEMS[id].name, desc: ITEMS[id].desc, count: this.items[id] }));
  }

  addDoc(docId) { if (!this.docs.includes(docId)) { this.docs.push(docId); return true; } return false; }
  hasDoc(docId) { return this.docs.includes(docId); }

  serialize() { return { items: { ...this.items }, docs: [...this.docs] }; }
  restore(data) { this.items = { ...(data.items || {}) }; this.docs = [...(data.docs || [])]; }
}
