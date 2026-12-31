// =====================================================================
//  NO MIRES ATRÁS — js/interactions.js
//  Elige qué objeto interactivo está delante de la mira (cono + distancia
//  + línea de visión) y devuelve el aviso «[E] …» a la interfaz.
// =====================================================================
import * as THREE from 'three';

export class Interactions {
  constructor(game) { this.game = game; this.current = null; this._f = new THREE.Vector3(); this._d = new THREE.Vector3(); }

  _available(it, zone) {
    if (it.enabled === false) return false;
    if (it.kind === 'espejo') return this.game.flag('z5_seq') && !this.game.flag('z5_done');
    if (it.kind === 'fusebox') return this.game.flag('z3_fuses') < 3;
    return true;
  }

  update() {
    const g = this.game, zone = g.zone, P = g.player; let best = null, bestScore = 0;
    const cam = g.engine.camera; cam.getWorldDirection(this._f);
    const ex = P.pos.x, ey = g.eyeY(), ez = P.pos.z;
    for (const it of zone.interactables) {
      if (!this._available(it, zone)) continue;
      const dx = it.position.x - ex, dy = it.position.y - ey, dz = it.position.z - ez;
      const dist = Math.hypot(dx, dy, dz); if (dist > it.radius) continue;
      const dot = (dx * this._f.x + dy * this._f.y + dz * this._f.z) / (dist || 1); if (dot < 0.8) continue;
      if (it.kind !== 'door' && !zone.losClear(ex, ez, it.position.x, it.position.z)) continue;
      const score = dot - dist * 0.035 + (it.kind === 'door' ? 0.02 : 0);
      if (score > bestScore) { bestScore = score; best = it; }
    }
    this.current = best;
    const text = best ? this._promptFor(best) : null;
    g.ui.setPrompt(text);
  }

  _promptFor(it) {
    const g = this.game;
    if (it.kind === 'note') return `Leer «${it.docTitle || ''}»`; // se sustituye abajo
    if (it.kind === 'door') return it.door.prompt();
    if (it.kind === 'item') return it.prompt;
    if (it.kind === 'fusebox') {
      const n = g.flag('z3_fuses') || 0;
      return g.inv.has('fusible') ? `Colocar fusible (${n}/3)` : `Examinar la caja de fusibles (${n}/3)`;
    }
    if (it.kind === 'espejo') return 'Mirar el espejo';
    return it.prompt || 'Interactuar';
  }

  /** Usa el interactivo actual (tecla E o clic izquierdo). */
  use() {
    const it = this.current; if (!it) return;
    const g = this.game;
    if (it.kind === 'door') { g.useDoor(it.door); }
    else if (it.kind === 'note') { g.readDoc(it.docId); }
    else if (it.kind === 'item') { g.pickItem(it); }
    else if (it.kind === 'fusebox') { g.story.useFusebox(); }
    else if (it.kind === 'espejo') { g.story.useMirror(); }
  }
}
