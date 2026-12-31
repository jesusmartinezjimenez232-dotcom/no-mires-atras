// =====================================================================
//  NO MIRES ATRÁS — js/puzzles.js
//  Puzles con interfaz propia: teclado numérico (farmacia: 0312) y
//  candado de tres ruedas (Sala de espejos: 471).
// =====================================================================
const $ = (id) => document.getElementById(id);

export class Puzzles {
  constructor(game) {
    this.game = game; this.active = null; this.value = ''; this.wheels = [0, 0, 0];
    $('btn-keypad-close').onclick = () => this.close();
    $('btn-wheels-close').onclick = () => this.close();
    $('btn-wheels-try').onclick = () => this.submitWheels();
  }

  openKeypad(door) { this.active = { type: 'keypad', door }; this.value = ''; this.hint('Introduce el código de 4 cifras.'); $('keypad-title').textContent = door.name; this.renderKeypad(); this.game.ui.show('keypad'); }
  openWheels(door) { this.active = { type: 'wheels', door }; this.wheels = [0, 0, 0]; this.hint('Tres ruedas. Gira hasta dar con la combinación.'); $('wheels-title').textContent = door.name; this.renderWheels(); this.game.ui.show('wheels'); }

  hint(t) { const el = this.active && this.active.type === 'wheels' ? $('wheels-hint') : $('keypad-hint'); if (el) el.textContent = t; }
  shake(id) { const el = $(id); if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  renderKeypad() {
    const disp = $('keypad-display'); disp.textContent = (this.value + '····').slice(0, 4).split('').join(' ');
    const keys = $('keypad-keys'); if (keys.dataset.built) return; keys.dataset.built = '1';
    const layout = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
    for (const k of layout) {
      const b = document.createElement('button'); b.className = 'key' + (k === 'OK' ? ' ok' : k === 'C' ? ' del' : ''); b.textContent = k;
      b.onclick = () => { if (k === 'C') this.key('C'); else if (k === 'OK') this.submitKeypad(); else this.key(k); };
      keys.appendChild(b);
    }
  }

  renderWheels() {
    const wrap = $('wheels-wheels'); wrap.innerHTML = '';
    this.wheels.forEach((v, i) => {
      const col = document.createElement('div'); col.className = 'wheel';
      const up = document.createElement('button'); up.className = 'wheel-btn'; up.textContent = '▲'; up.onclick = () => this.spin(i, 1);
      const num = document.createElement('div'); num.className = 'wheel-num'; num.textContent = v;
      const dn = document.createElement('button'); dn.className = 'wheel-btn'; dn.textContent = '▼'; dn.onclick = () => this.spin(i, -1);
      col.appendChild(up); col.appendChild(num); col.appendChild(dn); wrap.appendChild(col);
    });
  }

  key(k) {
    if (!this.active || this.active.type !== 'keypad') return;
    if (k === 'C') { this.value = ''; this.game.audio.play('click', { vol: 0.5 }); this.renderKeypad(); return; }
    if (this.value.length >= 4) return;
    this.value += k; this.game.audio.play('click', { vol: 0.7 }); this.renderKeypad();
  }
  spin(i, d) { this.wheels[i] = (this.wheels[i] + d + 10) % 10; this.game.audio.play('click', { vol: 0.6 }); this.renderWheels(); }

  submitKeypad() {
    if (!this.active || this.active.type !== 'keypad') return; const door = this.active.door;
    if (this.value.length < 4) { this.shake('keypad-display'); return; }
    if (this.value === String(door.code)) { this.success(door); }
    else { this.game.audio.play('locked', { vol: 0.9 }); this.shake('keypad-display'); this.value = ''; this.renderKeypad(); this.hint('Código incorrecto.'); }
  }
  submitWheels() {
    if (!this.active || this.active.type !== 'wheels') return; const door = this.active.door;
    if (this.wheels.join('') === String(door.code)) this.success(door);
    else { this.game.audio.play('locked', { vol: 0.9 }); this.shake('wheels-wheels'); this.hint('El candado no cede.'); }
  }
  success(door) { this.close(); this.game.onPuzzleSolved(door); }
  close() { if (!this.active) return; this.active = null; this.game.ui.hide('keypad'); this.game.ui.hide('wheels'); this.game.closeModal(); }

  /** Teclas mientras hay un puzle abierto (lo llama main). */
  onKey(e) {
    if (!this.active) return;
    if (e.code === 'Escape') { this.close(); return; }
    if (this.active.type === 'keypad') {
      const m = /^(?:Digit|Numpad)([0-9])$/.exec(e.code);
      if (m) { this.key(m[1]); return; }
      if (e.code === 'Backspace') { this.key('C'); return; }
      if (e.code === 'Enter' || e.code === 'NumpadEnter') { this.submitKeypad(); }
    } else if (this.active.type === 'wheels') {
      if (e.code === 'Enter' || e.code === 'NumpadEnter') this.submitWheels();
    }
  }
}
