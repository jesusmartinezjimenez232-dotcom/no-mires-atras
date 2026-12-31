// =====================================================================
//  NO MIRES ATRÁS — js/enemy.js
//  «El de Detrás»: humanoide alto y oscuro con IA de estados
//  OCULTO → OBSERVANDO → ACECHANDO → PERSIGUIENDO → DESAPARECIENDO.
//  Se queda quieto mientras lo miras de frente (si no, te alcanza).
//  Persigue con BFS sobre la rejilla de la zona y abre puertas al pasar.
// =====================================================================
import * as THREE from 'three';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export class Enemy {
  constructor(game) {
    this.game = game; this.state = 'OCULTO'; this.zone = null;
    this.pos = new THREE.Vector3(); this.path = []; this.repath = 0; this.t = 0; this.alpha = 0; this.opts = {};
    this.holdT = 0; this.held = false; this.speed = 3.2; this.walkT = 0; this.stepSnd = 0; this.realT = 0;
    this.group = new THREE.Group(); this.group.visible = false; this._buildModel();
  }

  _buildModel() {
    const mat = new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 1, metalness: 0, transparent: true, opacity: 1 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xdfeee6, fog: false, transparent: true, opacity: 1 });
    this.mats = [mat, eyeMat];
    const add = (geo, m, x, y, z, parent) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = true; (parent || this.group).add(mesh); return mesh; };
    // piernas
    this.legL = new THREE.Group(); this.legL.position.set(-0.17, 1.18, 0); this.group.add(this.legL); add(new THREE.BoxGeometry(0.21, 1.2, 0.25), mat, 0, -0.6, 0, this.legL);
    this.legR = new THREE.Group(); this.legR.position.set(0.17, 1.18, 0); this.group.add(this.legR); add(new THREE.BoxGeometry(0.21, 1.2, 0.25), mat, 0, -0.6, 0, this.legR);
    // torso y cabeza
    add(new THREE.BoxGeometry(0.68, 1.02, 0.36), mat, 0, 1.66, 0);
    add(new THREE.BoxGeometry(0.2, 0.16, 0.2), mat, 0, 2.24, 0.02);
    const head = add(new THREE.BoxGeometry(0.32, 0.42, 0.34), mat, 0, 2.44, 0.02); head.rotation.x = 0.16;
    // ojos pálidos
    this.eyeL = add(new THREE.SphereGeometry(0.034, 8, 6), eyeMat, -0.078, 2.46, 0.2); this.eyeR = add(new THREE.SphereGeometry(0.034, 8, 6), eyeMat, 0.078, 2.46, 0.2);
    // brazos larguísimos
    this.armL = new THREE.Group(); this.armL.position.set(-0.44, 2.06, 0); this.group.add(this.armL); add(new THREE.BoxGeometry(0.16, 1.62, 0.2), mat, 0, -0.8, 0, this.armL);
    this.armR = new THREE.Group(); this.armR.position.set(0.44, 2.06, 0); this.group.add(this.armR); add(new THREE.BoxGeometry(0.16, 1.62, 0.2), mat, 0, -0.8, 0, this.armR);
  }

  _applyAlpha() {
    for (const m of this.mats) m.opacity = this.alpha;
    for (const m of this.mats) m.visible = this.alpha > 0.02;
  }

  hide() {
    this.state = 'OCULTO'; this.group.visible = false; this.alpha = 0; this.opts = {}; this.path = []; this.t = 0; this.zone = null;
  }

  /** Coloca la figura quieta (cinemática final). */
  poseAt(zone, cx, cz) { this.zone = zone; this.state = 'POSED'; this.pos.set(zone.wx(cx), 0, zone.wz(cz)); this.alpha = 1; this.t = 0; this._applyAlpha(); this.group.visible = true; this._place(); }

  /** Aparece en la celda (cx, cz). opts: {mode, life, stalkTime, chaseDist, vanishDist, stare, endCond, onVanish} */
  spawn(zone, cx, cz, opts = {}) {
    this.zone = zone; this.state = opts.mode === 'apparition' ? 'OBSERVANDO' : 'ACECHANDO';
    this.pos.set(zone.wx(cx), 0, zone.wz(cz)); this.opts = opts; this.t = 0; this.alpha = 0; this.holdT = 0; this.path = []; this.repath = 0; this.walkT = 0; this.stepSnd = 0;
    this.zone = zone; this._applyAlpha(); this.group.visible = false; // se hace visible al primer update
    return this;
  }

  vanish() { if (this.state === 'OCULTO' || this.state === 'DESAPARECIENDO') return; this.state = 'DESAPARECIENDO'; this.t = 0; }

  distToPlayer() { const p = this.game.player.pos; return Math.hypot(p.x - this.pos.x, p.z - this.pos.z); }

  /** ¿Lo está mirando el jugador? (cono de ~37° + línea de visión) */
  isInView() {
    const g = this.game, cam = g.engine.camera, zone = this.zone; if (!zone) return false;
    const dx = this.pos.x - cam.position.x, dy = (this.pos.y + 1.7) - cam.position.y, dz = this.pos.z - cam.position.z;
    const dist = Math.hypot(dx, dy, dz); if (dist > 27) return false;
    const f = g._fwd || (g._fwd = new THREE.Vector3()); cam.getWorldDirection(f);
    const dot = (dx * f.x + dy * f.y + dz * f.z) / (dist || 1); if (dot < 0.8) return false;
    return zone.losClear(cam.position.x, cam.position.z, this.pos.x, this.pos.z);
  }

  _place() {
    this.group.position.set(this.pos.x, this.pos.y || 0, this.pos.z);
    this.group.rotation.y = this.yaw || 0;
  }

  _facePlayer() { const p = this.game.player.pos; this.yaw = Math.atan2(p.x - this.pos.x, p.z - this.pos.z); }

  update(dt) {
    if (this.state === 'OCULTO' || !this.zone) { this.group.visible = false; return; }
    const g = this.game, P = g.player, zone = this.zone; this.realT += dt; this.t += dt;
    if (this.state === 'POSED') {
      const cam = g.engine.camera; this.yaw = Math.atan2(cam.position.x - this.pos.x, cam.position.z - this.pos.z);
      this.group.position.set(this.pos.x, 0.03 * Math.sin(this.realT * 0.7), this.pos.z); this.group.rotation.y = this.yaw; this.group.visible = true; return;
    }
    this.group.visible = true;
    // aparición / desaparición
    const targetA = this.state === 'DESAPARECIENDO' ? 0 : 1;
    this.alpha += (targetA - this.alpha) * Math.min(1, dt * (targetA ? 2.6 : 4.5));
    if (this.state === 'DESAPARECIENDO' && this.alpha < 0.03) { const cb = this.opts.onVanish; this.hide(); if (cb) { try { cb(); } catch (e) { console.error(e); } } return; }
    this._applyAlpha();
    const dist = this.distToPlayer(); this._facePlayer();
    const o = this.opts; this.held = this.isInView();

    if (this.state === 'OBSERVANDO') {
      if (this.held) this.holdT += dt; else this.holdT = Math.max(0, this.holdT - dt * 0.6);
      // movimiento de cabeza muy leve
      this.group.position.set(this.pos.x, 0.02 * Math.sin(this.realT * 1.3), this.pos.z); this.group.rotation.y = this.yaw; this.group.visible = true;
      if (dist < (o.vanishDist == null ? 5 : o.vanishDist) || this.t > (o.life || 9) || this.holdT > (o.stare || 1.8)) this.vanish();
      return;
    }

    let moving = false;
    if (this.state === 'ACECHANDO') {
      if (!this.held) moving = this._step(dt, this.speed * 0.58);
      if (dist < (o.chaseDist || 6.5) || this.t > (o.stalkTime || 3)) { this.state = 'PERSIGUIENDO'; this.t = 0; g.audio.play('sting', { vol: 0.5 }); }
      else if (o.life && this.t > o.life) { this.vanish(); return; }
    } else if (this.state === 'PERSIGUIENDO') {
      if (!this.held) moving = this._step(dt, this.speed);
      if (dist < 0.95) { g.caught(); return; }
      if (o.endCond && o.endCond(g, zone)) { this.vanish(); return; }
    }
    // animación de brazos y piernas
    const sw = moving ? Math.sin(this.walkT) * 0.55 : Math.sin(this.realT * 1.1) * 0.05;
    this.legL.rotation.x = sw; this.legR.rotation.x = -sw; this.armL.rotation.x = -sw * 0.7; this.armR.rotation.x = sw * 0.7;
    this.group.position.set(this.pos.x, Math.abs(Math.sin(this.walkT)) * 0.035, this.pos.z); this.group.rotation.y = this.yaw;
  }

  _step(dt, speed) {
    const g = this.game, zone = this.zone; this.repath -= dt;
    if (!this.path.length || this.repath <= 0) { this.repath = 0.4; this.path = this._bfs(); }
    if (!this.path.length) return false;
    const next = this.path[0]; const tx = zone.wx(next.cx), tz = zone.wz(next.cz);
    const dx = tx - this.pos.x, dz = tz - this.pos.z, d = Math.hypot(dx, dz);
    // puertas entre celdas
    const mx = (this.pos.x + tx) / 2, mz = (this.pos.z + tz) / 2;
    for (const door of zone.doors) { const q = door.rect; if (mx > q.x0 - 0.05 && mx < q.x1 + 0.05 && mz > q.z0 - 0.05 && mz < q.z1 + 0.05) { if (door.locked) return false; if (door.target === 0) door.open(); } }
    if (d < 0.14) { this.path.shift(); return true; }
    this.pos.x += (dx / d) * speed * dt; this.pos.z += (dz / d) * speed * dt; this.walkT += dt * speed * 1.7;
    this.stepSnd -= dt; if (this.stepSnd <= 0) { this.stepSnd = 0.52; const dd = this.distToPlayer(); g.audio.play('enemyStep', { vol: Math.max(0.05, Math.min(0.9, 1.15 - dd / 12)) }); }
    return true;
  }

  _bfs() {
    const g = this.game, zone = this.zone; const s = zone.cellOf(this.pos.x, this.pos.z), t = zone.cellOf(g.player.pos.x, g.player.pos.z);
    if (!zone.isFloor(s.cx, s.cz) || !zone.isFloor(t.cx, t.cz)) return [];
    if (s.cx === t.cx && s.cz === t.cz) return [];
    const W = zone.W, H = zone.H, key = (x, z) => z * W + x;
    const prev = new Map(); prev.set(key(s.cx, s.cz), null); const q = [[s.cx, s.cz]]; let found = false;
    const passable = (x, z) => { if (!zone.isFloor(x, z)) return false; const cx = zone.wx(x), cz = zone.wz(z); for (const b of zone.blockers) { if (cx > b.x0 - 0.3 && cx < b.x1 + 0.3 && cz > b.z0 - 0.3 && cz < b.z1 + 0.3) return false; } return true; };
    const doorBlocks = (x1, z1, x2, z2) => { const mx = (zone.wx(x1) + zone.wx(x2)) / 2, mz = (zone.wz(z1) + zone.wz(z2)) / 2; for (const d of zone.doors) { const r = d.rect; if (mx > r.x0 && mx < r.x1 && mz > r.z0 && mz < r.z1) return d.locked; } return false; };
    while (q.length) {
      const [x, z] = q.shift(); if (x === t.cx && z === t.cz) { found = true; break; }
      for (const [dx, dz] of DIRS) {
        const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
        const k = key(nx, nz); if (prev.has(k)) continue; if (!passable(nx, nz)) continue; if (doorBlocks(x, z, nx, nz)) continue;
        prev.set(k, key(x, z)); q.push([nx, nz]);
      }
    }
    if (!found) return [];
    const path = []; let k = key(t.cx, t.cz); while (k !== null && k !== undefined) { path.push({ cx: k % W, cz: Math.floor(k / W) }); k = prev.get(k); }
    path.reverse(); path.shift(); return path;
  }
}
