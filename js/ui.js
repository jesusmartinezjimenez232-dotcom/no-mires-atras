// =====================================================================
//  NO MIRES ATRÁS — js/ui.js
//  Toda la interfaz DOM: menú, opciones, HUD, lector de documentos,
//  inventario, pausa, muerte, elecciones y pantalla de final.
// =====================================================================
import { DOC_BY_ID } from './docs.js';

const $ = (id) => document.getElementById(id);

export const ENDING_INFO = {
  principal: {
    kicker: 'Final 1 de 2', title: 'MIRAR ATRÁS',
    lines: [
      'Lo miraste. Viste su cara, que era la tuya, y recordaste el aula: el humo bajo la puerta, la llave dorada en tu puño, dos vueltas de cerradura y el silencio de Iván cuando entendió que no ibas a abrir.',
      'No encendiste el fuego. Eso también es verdad. Pero cerraste la puerta. Y pediste que te borraran para no tener que vivirlo.',
      'La Residencia Vallehondo cerró en 1991. El informe oficial habla de un accidente eléctrico. Tú sigues despertando en aquel pasillo. Cada noche, baldosas frías, lejía, y una orden que no sabes de quién es.',
      'No mires atrás, Daniel. Porque él es lo que hiciste, y lo que hiciste no se queda detrás: camina contigo.',
    ],
  },
  alternativo: {
    kicker: 'Final 2 de 2', title: 'EL OSITO',
    lines: [
      'Le devolviste a Iván lo que era suyo. No la vida —eso no puede devolverse— sino el osito sin una oreja, el que estrujó la noche que el humo llenó el aula.',
      'La verja se abrió sola. El hombre alto esperó junto al hierro sin moverse, y por primera vez en años no te siguió: sin culpa que esconder, no queda nadie a tu espalda.',
      'Tú te quedaste en el patio. Sabes lo que hiciste, lo recuerdas entero y vas a recordarlo cada mañana. No hay perdón en eso. Hay, por fin, un testigo.',
      'El sol salió sobre Vallehondo. Alguien —no sabes quién, no lo has visto nunca— dejó un osito de trapo en la puerta del aula. Le faltaba una oreja.',
    ],
  },
};

export class UI {
  constructor(game) {
    this.game = game; this._sayT = null; this._ztT = null; this.toastT = [];
    this.hud = $('hud');
  }

  show(id) { const el = $(id); if (el) el.classList.remove('hidden'); }
  hide(id) { const el = $(id); if (el) el.classList.add('hidden'); }
  isShown(id) { const el = $(id); return !!el && !el.classList.contains('hidden'); }

  fade(to, ms = 500) { const f = $('fade'); f.style.transition = `opacity ${ms}ms ease`; f.style.opacity = String(to); }

  // ---------------- Menú ----------------
  showMenu(hasSave, endingsCount) {
    $('btn-continue').disabled = !hasSave; $('btn-continue').classList.toggle('dim-btn', !hasSave);
    $('menu-progress').textContent = `Finales descubiertos: ${endingsCount}/2`;
    this.show('menu');
  }
  hideMenu() { this.hide('menu'); }

  // ---------------- HUD ----------------
  showHUD() { this.hud.classList.remove('hidden'); }
  hideHud() { this.hud.classList.add('hidden'); }
  setCinematic(on) { this.hud.classList.toggle('cinematic', !!on); if (on) this.hud.classList.remove('hidden'); }
  setPrompt(text) {
    const p = $('prompt'); if (!text) { if (!p.classList.contains('hidden')) p.classList.add('hidden'); this._prompt = null; return; }
    if (this._prompt !== text) { $('prompt-text').textContent = text; this._prompt = text; }
    p.classList.remove('hidden');
  }
  setObjective(text) { $('objective-text').textContent = text || ''; }
  setBattery(pct, on) {
    $('battery-fill').style.width = Math.max(0, Math.min(100, pct)) + '%';
    $('battery-pct').textContent = Math.round(pct) + '%';
    $('battery').classList.toggle('off', !on || pct <= 0); $('battery').classList.toggle('low', pct < 18);
  }
  showZoneTitle(def) {
    const el = $('zone-title'); if (!el) return;
    el.innerHTML = `<span class="zt-ch">Zona ${def.chapter || ''}</span><span class="zt-name">${def.name}</span><span class="zt-sub">${def.subtitle || ''}</span>`;
    el.classList.remove('hidden'); el.classList.remove('zt-in'); void el.offsetWidth; el.classList.add('zt-in');
    clearTimeout(this._ztT); this._ztT = setTimeout(() => el.classList.add('hidden'), 5200);
  }
  say(text, dur = 5) {
    const el = $('subtitle'); el.textContent = text; el.classList.remove('hidden');
    clearTimeout(this._sayT); this._sayT = setTimeout(() => el.classList.add('hidden'), (dur + (this.hud.classList.contains('cinematic') ? 0 : 0.4)) * 1000);
  }
  clearSay() { clearTimeout(this._sayT); $('subtitle').classList.add('hidden'); }
  toast(text) {
    const wrap = $('toasts'); const d = document.createElement('div'); d.className = 'toast'; d.textContent = text; wrap.appendChild(d);
    setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 500); }, 2600);
  }

  // ---------------- Lector de documentos ----------------
  showReader(doc, n, total, isNew) {
    $('reader-count').textContent = isNew ? `Documento nuevo · ${n} de ${total}` : `Documento ${n} de ${total}`;
    $('reader-title').textContent = doc.title; $('reader-meta').textContent = doc.meta || '';
    const body = $('reader-body'); body.innerHTML = '';
    for (const p of doc.paras) { const el = document.createElement('p'); el.textContent = p; body.appendChild(el); }
    this.show('reader');
  }

  // ---------------- Inventario ----------------
  showInventory() { this.buildInventory(); this.show('inventory'); }
  buildInventory() {
    const g = this.game, inv = g.inv;
    const items = $('inv-items'); items.innerHTML = '';
    const list = inv.list();
    if (!list.length) items.innerHTML = '<li class="empty">Los bolsillos vacíos. Solo la linterna.</li>';
    for (const it of list) {
      const li = document.createElement('li');
      const b = document.createElement('b'); b.textContent = it.name + (it.count > 1 ? ` ×${it.count}` : ''); li.appendChild(b);
      const sp = document.createElement('span'); sp.textContent = it.desc; li.appendChild(sp);
      if (it.id === 'pila') { const btn = document.createElement('button'); btn.className = 'mini'; btn.textContent = 'Usar'; btn.onclick = () => { g.useInventoryItem('pila'); this.buildInventory(); }; li.appendChild(btn); }
      items.appendChild(li);
    }
    const docs = $('inv-docs'); docs.innerHTML = '';
    if (!inv.docs.length) docs.innerHTML = '<li class="empty">Aún no has leído ningún documento.</li>';
    for (const id of inv.docs) {
      const d = DOC_BY_ID[id]; if (!d) continue; const li = document.createElement('li');
      const btn = document.createElement('button'); btn.className = 'doc-link'; btn.textContent = d.title; btn.onclick = () => { g.closeInventory(true); setTimeout(() => g.readDoc(id), 40); };
      li.appendChild(btn); const sp = document.createElement('span'); sp.textContent = d.meta || ''; li.appendChild(sp); docs.appendChild(li);
    }
    $('inv-note').textContent = `${inv.docs.length} de ${g.docTotal} documentos encontrados.`;
  }

  // ---------------- Pausa / muerte ----------------
  showPause() { $('pause-objective').textContent = this.game.state.objective || ''; this.show('pause'); }
  showDeath(text) { if (text) $('death-text').textContent = text; this.show('death'); }

  // ---------------- Elección ----------------
  showChoice(spec) {
    $('choice-kicker').textContent = spec.kicker || ''; $('choice-title').textContent = spec.title || ''; $('choice-text').textContent = spec.text || '';
    const wrap = $('choice-buttons'); wrap.innerHTML = '';
    for (const o of spec.options) {
      const btn = document.createElement('button'); btn.className = 'btn choice-btn' + (o.disabled ? ' dim-btn' : ' primary'); btn.disabled = !!o.disabled;
      const l = document.createElement('span'); l.className = 'choice-label'; l.textContent = o.label; btn.appendChild(l);
      if (o.hint) { const h = document.createElement('span'); h.className = 'choice-hint'; h.textContent = o.hint; btn.appendChild(h); }
      btn.onclick = () => { if (o.disabled) return; this.game.audio.play('ui'); this.hide('choice'); o.cb(); };
      wrap.appendChild(btn);
    }
    this.show('choice');
  }

  // ---------------- Final ----------------
  showEnding(kind, stats, endings) {
    const info = ENDING_INFO[kind] || ENDING_INFO.principal;
    $('ending-kicker').textContent = info.kicker; $('ending-title').textContent = info.title;
    const body = $('ending-body'); body.innerHTML = ''; for (const p of info.lines) { const el = document.createElement('p'); el.textContent = p; body.appendChild(el); }
    $('ending-stats').textContent = `Documentos: ${stats.docs}/${stats.total} · Veces que te alcanzó: ${stats.deaths} · Tiempo: ${stats.time}`;
    $('ending-unlocked').textContent = `Finales descubiertos: ${endings.length}/2` + (endings.length < 2 ? ' — Prueba la otra elección frente al espejo.' : ' — Los has visto los dos.');
    $('btn-ending-menu').textContent = 'Volver al menú'; this.show('ending');
  }

  loading(show) { const l = $('loading'); if (!l) return; l.classList.toggle('hidden', !show); }
}
