// =====================================================================
//  NO MIRES ATRÁS — js/player.js
//  Primera persona: WASD/flechas, ratón (Pointer Lock), Shift para correr,
//  colisión por ejes, balanceo de cabeza, linterna SpotLight con sombras y
//  batería agotable con pilas de repuesto.
// =====================================================================
import * as THREE from 'three';
import { EYE, PR, WALK, RUN, DIFF } from './constants.js';

export class Player {
  constructor(game, camera) {
    this.game = game; this.camera = camera;
    this.pos = new THREE.Vector3(0, 0, 0); this.vel = new THREE.Vector2(0, 0);
    this.yaw = 0; this.pitch = 0; this.keys = new Set();
    this.bobT = 0; this.stepDist = 0; this.roll = 0;
    this.battery = 100; this.lightOn = true; this.autoT = 0;
    // Linterna
    this.spot = new THREE.SpotLight(0xffe9c4, 55, 30, Math.PI / 5.2, 0.5, 1.35);
    this.spot.position.set(0.16, -0.14, 0.05); this.spot.castShadow = true;
    this.spot.shadow.mapSize.set(1024, 1024); this.spot.shadow.camera.near = 0.1; this.spot.shadow.camera.far = 30; this.spot.shadow.bias = -0.0015;
    this.spotTarget = new THREE.Object3D(); this.spotTarget.position.set(0, -0.05, -4);
    camera.add(this.spot); camera.add(this.spotTarget); this.spot.target = this.spotTarget;
  }

  reset(x, z, yaw) { this.pos.set(x, 0, z); this.vel.set(0, 0); this.yaw = yaw || 0; this.pitch = 0; this.bobT = 0; this.stepDist = 0; this.updateCamera(0.016); }

  onMouseMove(dx, dy) {
    const s = 0.0022 * (this.game.opts.sens || 1);
    this.yaw -= dx * s; this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch - dy * s));
  }

  forward(out = new THREE.Vector3()) { return out.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); }

  updateCamera(dt) {
    const cam = this.camera;
    const bob = this.lightBobY != null ? this.lightBobY : 0;
    cam.position.set(this.pos.x, EYE + bob, this.pos.z);
    cam.rotation.y = this.yaw; cam.rotation.x = this.pitch; cam.rotation.z = this.roll;
  }

  toggleLight() {
    if (this.battery <= 0) { this.game.ui.toast('La linterna no tiene batería. Busca pilas.'); this.game.audio.play('click', { vol: 0.6 }); return; }
    this.lightOn = !this.lightOn; this.game.audio.play('switch', { vol: 0.7 });
  }

  /** R: cambia pilas si hay en el inventario. */
  reload() {
    const inv = this.game.inv;
    if (this.battery >= 95) { this.game.ui.toast('La linterna está casi llena.'); return; }
    if (!inv.has('pila')) { this.game.ui.toast('No tienes pilas.'); this.game.audio.play('locked', { vol: 0.4 }); return; }
    inv.remove('pila', 1); this.battery = Math.min(100, this.battery + 65); this.autoT = 0;
    this.game.audio.play('pickup', { vol: 0.7 }); this.game.ui.toast('Pilas cambiadas.');
  }

  update(dt) {
    const g = this.game, zone = g.zone; if (!zone) return;
    const K = this.keys;
    let fwd = 0, str = 0;
    if (K.has('KeyW') || K.has('ArrowUp')) fwd += 1; if (K.has('KeyS') || K.has('ArrowDown')) fwd -= 1;
    if (K.has('KeyD') || K.has('ArrowRight')) str += 1; if (K.has('KeyA') || K.has('ArrowLeft')) str -= 1;
    const len = Math.hypot(fwd, str); if (len > 1) { fwd /= len; str /= len; }
    const running = (K.has('ShiftLeft') || K.has('ShiftRight')) && fwd > 0;
    const speed = running ? RUN : WALK;
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    // adelante = (-sin, -cos); derecha = (cos, -sin)
    const tx = (-sy * fwd + cy * str) * speed, tz = (-cy * fwd - sy * str) * speed;
    const k = 1 - Math.exp(-dt * 12);
    this.vel.x += (tx - this.vel.x) * k; this.vel.y += (tz - this.vel.y) * k;
    const step = PR * 0.98;
    const nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.y * dt;
    if (zone.canStand(nx, this.pos.z, PR)) this.pos.x = nx; else this.vel.x = 0;
    if (zone.canStand(this.pos.x, nz, PR)) this.pos.z = nz; else this.vel.y = 0;
    // Cabeceo y pasos
    const v = Math.hypot(this.vel.x, this.vel.y);
    if (v > 0.4) {
      this.bobT += dt * (running ? 12.5 : 8.6); this.stepDist += v * dt;
      const stride = running ? 2.25 : 1.95;
      if (this.stepDist > stride) { this.stepDist = 0; g.audio.play('step', { vol: running ? 0.85 : 0.6 }); if (g.story) g.story.onFootstep(); }
    } else this.stepDist = Math.min(this.stepDist, 1.2);
    this.lightBobY = Math.sin(this.bobT) * 0.032 * Math.min(1, v / WALK);
    this.roll = Math.sin(this.bobT * 0.5) * 0.005 * Math.min(1, v / WALK);
    // Batería
    const diff = DIFF[g.opts.difficulty] || DIFF.normal;
    if (this.lightOn && this.battery > 0) {
      this.battery = Math.max(0, this.battery - diff.drain * dt);
      if (this.battery <= 0) { this.lightOn = false; g.audio.play('click', { vol: 0.7 }); g.ui.toast('La linterna se ha apagado.'); }
      this.autoT += dt;
      // cambio automático si llevas pilas y la batería está muy baja
      if (this.battery < 6 && this.autoT > 1.5 && g.inv.has('pila')) { g.inv.remove('pila', 1); this.battery = 65; this.autoT = 0; g.ui.toast('Has cambiado las pilas.'); g.audio.play('pickup', { vol: 0.6 }); }
    }
    // Parpadeo con poca batería
    const low = this.battery < 18;
    let intensity = 55; if (low) intensity = 55 * (Math.random() < 0.18 ? 0.12 : 0.7 + Math.random() * 0.3); if (this.battery <= 0) intensity = 0;
    this.spot.intensity = this.lightOn ? intensity : 0; this.spot.visible = this.lightOn && this.battery > 0;
    this.updateCamera(dt);
  }
}
