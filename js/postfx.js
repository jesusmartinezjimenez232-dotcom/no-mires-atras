// =====================================================================
//  NO MIRES ATRÁS — js/postfx.js
//  Postprocesado casero y barato: la escena se dibuja en un render target
//  y un quad a pantalla completa le aplica viñeta, grano, desaturación fría
//  y un pulso rojo en los bordes según el «miedo» (0..1).
// =====================================================================
import * as THREE from 'three';

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FRAG = `
  uniform sampler2D tDiffuse; uniform float uTime; uniform float uFear; uniform float uFade; varying vec2 vUv;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main(){
    vec2 uv = vUv; vec2 c = uv - 0.5; float d = length(c * vec2(1.0, 0.82));
    // pequeña aberración cromática hacia los bordes
    float ab = 0.0016 + uFear * 0.0022;
    vec3 col;
    col.r = texture2D(tDiffuse, uv + c * ab).r;
    col.g = texture2D(tDiffuse, uv).g;
    col.b = texture2D(tDiffuse, uv - c * ab).b;
    // desaturación fría
    float l = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(l) * vec3(0.92, 0.98, 1.04), col, 0.74);
    col *= vec3(0.94, 0.985, 1.02);
    // grano de película
    float g = hash(uv * vec2(1280.0, 720.0) + fract(uTime) * 71.0) - 0.5;
    col += g * (0.055 + uFear * 0.05);
    // viñeta
    float v = smoothstep(0.32, 0.86, d);
    col *= 1.0 - v * 0.86;
    // pulso rojo en los bordes con miedo alto
    float pulse = 0.55 + 0.45 * sin(uTime * 5.0);
    col += vec3(0.32, 0.015, 0.01) * v * uFear * pulse;
    gl_FragColor = vec4(col * (1.0 - uFade), 1.0);
  }`;

export class PostFX {
  constructor(renderer) {
    this.renderer = renderer; this.enabled = true; this.fear = 0; this.fade = 0;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    this.target = new THREE.WebGLRenderTarget(Math.max(2, size.x), Math.max(2, size.y), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType });
    this.scene = new THREE.Scene(); this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mat = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: this.target.texture }, uTime: { value: 0 }, uFear: { value: 0 }, uFade: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); this.scene.add(this.quad);
  }
  setSize(w, h) { this.target.setSize(Math.max(2, Math.floor(w)), Math.max(2, Math.floor(h))); }
  render(scene, camera, time) {
    const r = this.renderer;
    if (!this.enabled) { r.setRenderTarget(null); r.render(scene, camera); return; }
    r.setRenderTarget(this.target); r.render(scene, camera);
    this.mat.uniforms.uTime.value = time; this.mat.uniforms.uFear.value = this.fear; this.mat.uniforms.uFade.value = this.fade;
    r.setRenderTarget(null); r.render(this.scene, this.camera);
  }
}
