// Sảnh 3D: dựng map, điều khiển nhân vật của mình, vẽ bạn trong tổ.
import * as T from '../nv/three.module.min.js';
import { dungNguoi, sach } from '../nv/doi.js';
import { THE, pha } from '../nv/dang.js';
import { dungMap, mat, chan } from './map.js';
import { nhom, ta, CAU, CHI } from './nhom.js';

const $ = i => document.getElementById(i), cv = $('canh'), TAU = Math.PI * 2;
const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
const canh = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, .1, 220), troi = new T.HemisphereLight('#e6f6ff', '#b59a6c', 1.75), nang = new T.DirectionalLight('#ffeecb', 2.7);
nang.castShadow = true; nang.shadow.mapSize.set(1024, 1024); Object.assign(nang.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); nang.shadow.bias = -.0006; nang.shadow.normalBias = .05;
canh.add(troi, nang, nang.target);
// vòm trời chuyển màu
const vom = new T.Mesh(new T.SphereGeometry(150, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } },
  vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a;uniform vec3 b;varying float y;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.04,.5,y)),1.);\n#include <colorspace_fragment>\n}' }));
canh.add(vom);

export const sanh = { toi: null, map: null, gan: null, khiGan: () => {}, che: false, soi: false, loi: '' };
let canhMap = null, vat = [], bien = 25;
const nguoi = new Map(), hangDoi = []; // i -> { P, key, x, y, z, yaw, t, the, nhan }
const toi = { x: 0, y: .3, z: 2.5, yaw: Math.PI, vy: 0, dat: true, di: 0, P: null, key: '', dang: null, t: 0, cu: null };
const C = { yaw: 0, pit: .32, xa: 6.4, tay: 0 };
const phim = new Set(), can = { x: 0, y: 0, id: null };

export function datMap(m) {
  canhMap?.huy(); canhMap = dungMap(m); vat = canhMap.vat; canh.add(canhMap.g); sanh.map = m; bien = m.nen.rong - 1.2;
  vom.material.uniforms.a.value.set(m.nen.troi); vom.material.uniforms.b.value.set(m.nen.chan); canh.fog = new T.Fog(m.nen.chan, 45, 130);
  const s = m.diem.find(d => d.loai === 'xuatphat') || { p: [0, 0, 0], x: 180 };
  Object.assign(toi, { x: s.p[0] + (Math.random() - .5) * 2, z: s.p[2] + (Math.random() - .5) * 2, y: s.p[1] + .1, yaw: s.x * Math.PI / 180, vy: 0 }); C.yaw = toi.yaw + Math.PI;
}
const bo = o => { if (o?.P) { o.P.root.removeFromParent(); o.P.dispose(); o.P = null; } };
export function datToi(nv) { const key = JSON.stringify(sach(nv)); if (key === toi.key) return; try { const P = dungNguoi(nv, .8); bo(toi); toi.P = P; toi.key = key; canh.add(P.root); } catch (e) { console.error(e); } }

// ---- điều khiển ----
const goChu = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
addEventListener('keydown', e => { if (goChu(e) || sanh.che || e.ctrlKey || e.metaKey) return; phim.add(e.code); if (e.code === 'Space') { if (e.target.tagName === 'BUTTON') return; e.preventDefault(); nhay(); } if (/^Arrow/.test(e.code)) e.preventDefault(); });
addEventListener('keyup', e => phim.delete(e.code)); addEventListener('blur', () => phim.clear());
export function nhay() { if (toi.dat && !sanh.soi) { toi.vy = 6.4; toi.dat = false; } }
let keo = null;
cv.addEventListener('pointerdown', e => { if (keo) return; keo = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ } document.activeElement?.blur?.(); });
cv.addEventListener('pointermove', e => { if (keo?.id !== e.pointerId) return; const dx = e.clientX - keo.x, dy = e.clientY - keo.y; keo.x = e.clientX; keo.y = e.clientY; if (sanh.soi) toi.yaw += dx * .012; else { C.yaw -= dx * .006; C.pit = Math.max(.06, Math.min(1.1, C.pit + dy * .005)); C.tay = performance.now(); } });
for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, e => { if (keo?.id === e.pointerId) keo = null; });
cv.addEventListener('wheel', e => { e.preventDefault(); C.xa = Math.max(3, Math.min(12, C.xa + e.deltaY * .006)); }, { passive: false });
const vong = $('can'), num = $('num');
const dat = e => { const r = vong.getBoundingClientRect(), m = r.width / 2; let x = (e.clientX - r.left - m) / m, y = (e.clientY - r.top - m) / m; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } can.x = x; can.y = y; num.style.transform = `translate(${x * m * .6}px,${y * m * .6}px)`; };
vong.addEventListener('pointerdown', e => { can.id = e.pointerId; try { vong.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ } dat(e); });
vong.addEventListener('pointermove', e => can.id === e.pointerId && dat(e));
for (const k of ['pointerup', 'pointercancel']) vong.addEventListener(k, e => { if (can.id === e.pointerId) { can.id = null; can.x = can.y = 0; num.style.transform = ''; } });

const goc = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
function buoc(dt) {
  let x = can.x, y = can.y; if (phim.has('KeyA') || phim.has('ArrowLeft')) x--; if (phim.has('KeyD') || phim.has('ArrowRight')) x++; if (phim.has('KeyW') || phim.has('ArrowUp')) y--; if (phim.has('KeyS') || phim.has('ArrowDown')) y++;
  const l = Math.hypot(x, y), di = !sanh.soi && l > .15; toi.di = di ? 1 : 0;
  if (di) {
    const v = 4.6 * Math.min(1, l), a = Math.atan2(x, y) + C.yaw; toi.yaw += goc(a - toi.yaw) * Math.min(1, dt * 14); toi.x += Math.sin(a) * v * dt; toi.z += Math.cos(a) * v * dt; toi.cu = null;
    // máy quay tự vòng theo khi rẽ, trừ lúc người chơi vừa tự xoay
    const q = goc(a + Math.PI - C.yaw); if (performance.now() - C.tay > 1200 && Math.abs(q) < 2.3) C.yaw += q * dt * .8;
  }
  [toi.x, toi.z] = chan(vat, toi.x, toi.z, toi.y, 1.4); const r = Math.hypot(toi.x, toi.z); if (r > bien) { toi.x *= bien / r; toi.z *= bien / r; }
  toi.vy -= 17 * dt; let ny = toi.y + toi.vy * dt; const d = mat(vat, toi.x, toi.z, toi.y);
  if (ny <= d || toi.dat && toi.vy <= 0 && toi.y - d < .45) { ny = d; toi.vy = 0; toi.dat = true; } else toi.dat = false; toi.y = ny;
  ta.p = [toi.x, toi.y, toi.z, toi.yaw, toi.di];
}
// câu nói và động tác của mình
export const dien = c => { toi.cu = { c, at: Date.now() }; };
// đập tay: hai bạn đứng gần, cùng bấm trong 12 giây thì nghe tiếng Bốp
const DAP = CAU.length + CHI.findIndex(c => c[0] === 'dap'), dangDap = o => o.cu?.c === DAP && Date.now() - o.cu.at < 12000;
const theCua = (o, di, khong, t) => { if (dangDap(o) && !khong && !di) return THE.dap(t); const q = o.cu && Date.now() - o.cu.at < 2600 && o.cu.c >= CAU.length ? CHI[o.cu.c - CAU.length][0] : o.cu && o.cu.c === 0 && Date.now() - o.cu.at < 1600 ? 'vay' : ''; return khong ? { l: 4, aF: [60, 40], aB: [-40, 30], lF: [46, -70], lB: [6, -50] } : di ? THE.di(t) : q ? THE[q](t) : THE.dung(t); };
function ve1(o, x, y, z, yaw, di, khong, t, dt) {
  const P = o.P; if (!P) return; o.dang = pha(o.dang, theCua(o, di, khong, t + (o.lech || 0)), Math.min(1, dt * 13)); P.pose(o.dang, {}); P.root.position.set(x, y, z); P.root.rotation.y = yaw;
  const vui = o.cu && Date.now() - o.cu.at < 2600; P.setMood(vui ? 'win' : 'calm'); const n = (t + (o.lech || 0)) % 3.7 < .12; if (n !== !!P.nh) { P.nh = n; P.blink?.(n); }
}
// ---- tên và bong bóng lời nói ----
const lop = $('ten'), v3 = new T.Vector3();
function nhan(o, ten, x, y, z, w, h) {
  if (!o.nhan) { o.nhan = document.createElement('div'); o.nhan.append(document.createElement('q'), document.createElement('b')); o.nhan.firstChild.hidden = true; lop.append(o.nhan); }
  const [q, b] = o.nhan.children; if (b.textContent !== ten) b.textContent = ten; const noi = o.cu && o.cu.c < CAU.length && Date.now() - o.cu.at < 4000 ? CAU[o.cu.c] : Date.now() - (o.bop || 0) < 2500 ? 'Bốp!' : dangDap(o) ? 'Đập tay nào!' : ''; if (q.textContent !== noi) { q.textContent = noi; q.hidden = !noi; }
  v3.set(x, y, z).project(cam); const an = v3.z > 1 || sanh.soi; o.nhan.hidden = an; if (!an) o.nhan.style.transform = `translate(${((v3.x + 1) / 2 * w).toFixed(1)}px,${((1 - v3.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`;
}
export const bien1 = { ten: '', lech: [0, 0] };
function banBe(t, dt, w, h) {
  const map = sanh.map?.id === 'sanh';
  for (const [i, o] of nguoi) if (!nhom.ban.has(i) || !map) { bo(o); o.nhan?.remove(); nguoi.delete(i); }
  if (!map) return; let dung = false;
  for (const b of nhom.ban.values()) {
    let o = nguoi.get(b.i); if (!o) nguoi.set(b.i, o = { x: b.p[0], y: b.p[1], z: b.p[2], yaw: b.p[3], P: null, key: '', lech: Math.random() * 3 });
    if (o.key !== b.ak && !dung) { dung = true; try { const P = dungNguoi(b.a, .5); bo(o); o.P = P; canh.add(P.root); } catch (e) { console.error(e); } o.key = b.ak; } // mỗi khung hình dựng nhiều nhất một người
    const k = Math.min(1, dt * 8); if (Math.hypot(b.p[0] - o.x, b.p[2] - o.z) > 8) { o.x = b.p[0]; o.z = b.p[2]; o.y = b.p[1]; } const dx = b.p[0] - o.x, dz = b.p[2] - o.z; o.x += dx * k; o.z += dz * k; o.y += (b.p[1] - o.y) * k; o.yaw += goc(b.p[3] - o.yaw) * k;
    if (b.noi) { o.cu = b.noi; b.noi = null; } if (!b.s && dangDap(o) && dangDap(toi) && Math.hypot(o.x - toi.x, o.z - toi.z) < 3) { o.bop = toi.bop = Date.now(); o.cu.at = toi.cu.at = Date.now(); o.cu.c = toi.cu.c = CAU.length + 1; } const ngoai = !!b.s; if (o.P) o.P.root.visible = !ngoai;
    if (ngoai) { if (o.nhan) o.nhan.hidden = true; continue; }
    ve1(o, o.x, o.y, o.z, o.yaw, b.p[4] || Math.hypot(dx, dz) > .15, false, t, dt); nhan(o, b.k, o.x, o.y + (o.P?.cao || 1.6) + .15, o.z, w, h);
  }
}
// ---- cỡ màn hình, máy quay ----
let W = 0, H = 0, nho = 1, cham = 0, truoc = 0; const ngam = new T.Vector3(), cho = new T.Vector3();
function co() { const w = cv.clientWidth, h = cv.clientHeight; if (w === W && h === H) return; W = w; H = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * nho); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function quay(dt) {
  const k = Math.min(1, dt * 7), cao = (toi.P?.cao || 1.5);
  if (sanh.soi) { // ngắm nhân vật: đứng trước mặt, chừa chỗ cho bảng
    const [lx, ly] = bien1.lech, d = Math.max(3, cao * 1.4 / (.828 * (H - ly) / H), 1.5 / (.828 * (W - lx) / H)); ngam.lerp(v3.set(toi.x, toi.y + cao * .52, toi.z), k); cho.set(toi.x + Math.sin(C.soi) * d, toi.y + cao * .62, toi.z + Math.cos(C.soi) * d);
    if (cam.view?.enabled !== true || cam.view.offsetX !== lx / 2 || cam.view.offsetY !== ly / 2 || cam.view.fullWidth !== W || cam.view.fullHeight !== H) cam.setViewOffset(W, H, lx / 2, ly / 2, W, H);
  } else {
    if (cam.view?.enabled) cam.clearViewOffset(); ngam.lerp(v3.set(toi.x, toi.y + cao * .8, toi.z), Math.min(1, dt * 12)); const c = Math.cos(C.pit) * C.xa; cho.set(toi.x + Math.sin(C.yaw) * c, toi.y + cao * .8 + Math.sin(C.pit) * C.xa, toi.z + Math.cos(C.yaw) * c);
    // đừng để thân cây to che mất mình: kéo máy quay lại gần
    for (let i = 3; i <= 10; i++) { const q = i / 10, x = toi.x + (cho.x - toi.x) * q, z = toi.z + (cho.z - toi.z) * q, y = toi.y + cao * .8 + (cho.y - toi.y - cao * .8) * q; if (vat.some(b => y > b.y0 && y < b.y1 && (b.tron ? Math.hypot(x - b.x, z - b.z) < b.tron + .15 : (() => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c - dz * b.s) < b.hw + .1 && Math.abs(dx * b.s + dz * b.c) < b.hd + .1; })()))) { const p = Math.max(.25, q - .1); cho.lerpVectors(v3.set(toi.x, toi.y + cao * .8, toi.z), cho, p); break; } }
  }
  cam.position.lerp(cho, sanh.soi ? k : Math.min(1, dt * 12)); cam.lookAt(ngam); cam.position.y = Math.max(.3, cam.position.y);
}
export function soi(on) { if (on && !sanh.soi) { C.soi = C.yaw; toi.yaw = C.soi + .25; toi.cu = null; } sanh.soi = on; }
function dauCong() {
  let g = null; if (!sanh.soi) for (const d of sanh.map.diem) if (d.loai === 'cong' && Math.hypot(d.p[0] - toi.x, d.p[2] - toi.z) < 3.1) g = d.tro; if (g !== sanh.gan) { sanh.gan = g; sanh.khiGan(g); }
}
// ảnh nhỏ cho tủ đồ: mỗi khung hình dựng một món, chụp ở góc khung vẽ rồi dán sang ô
const canhAnh = new T.Scene(), camAnh = new T.PerspectiveCamera(28, 1, .1, 20), anh = new Map(); { const l = new T.DirectionalLight('#fff4de', 2.6); l.position.set(2, 3, 4); canhAnh.add(new T.HemisphereLight('#ffffff', '#cbb58f', 2.1), l); }
export function xinAnh(c, nv, loai) { hangDoi.push({ c, nv, loai, key: loai + JSON.stringify(sach(nv)) }); }
export const boAnh = () => { hangDoi.length = 0; };
function chup() {
  let q; while ((q = hangDoi.shift()) && !q.c.isConnected); if (!q) return; const g = q.c.getContext('2d'), co = anh.get(q.key); if (co) { g.drawImage(co, 0, 0); return; }
  let P; try { P = dungNguoi(q.nv, .5); } catch (e) { console.error(q.key, e); return; } P.pose(THE.dung(0), {}); canhAnh.add(P.root); const H1 = P.cao, dau = q.loai === 'toc' || q.loai === 'mu' || q.loai === 'mat'; P.root.rotation.y = q.loai === 'lung' ? Math.PI + .5 : .35;
  camAnh.position.set(0, H1 * (dau ? .88 : .55), dau ? 2.1 : 3.9); camAnh.lookAt(0, H1 * (dau ? .86 : .52), 0); if (q.loai === 'mat') { camAnh.position.set(0, H1 * .8, 1.9); camAnh.lookAt(0, H1 * .77, 0); } const s = 168, pr = R.getPixelRatio(), tone = R.toneMappingExposure; R.setViewport(0, 0, s / pr, s / pr); R.setScissor(0, 0, s / pr, s / pr); R.setScissorTest(true); R.setClearColor('#e9f3ea', 1); R.clear(); R.shadowMap.autoUpdate = false; R.render(canhAnh, camAnh); R.shadowMap.autoUpdate = true; R.toneMappingExposure = tone;
  const k = document.createElement('canvas'); k.width = k.height = s; k.getContext('2d').drawImage(cv, 0, cv.height - s, s, s, 0, 0, s, s); R.setScissorTest(false); R.setViewport(0, 0, W, H); P.root.removeFromParent(); P.dispose(); if (anh.size > 260) anh.clear(); anh.set(q.key, k); g.drawImage(k, 0, 0);
}
function khung(ms) {
  requestAnimationFrame(khung); const dt = Math.min(.05, (ms - truoc) / 1000 || .016), that = ms - truoc; truoc = ms; if (!sanh.map || document.hidden) return; if (sanh.che) { if (hangDoi.length) { co(); if (W && H) chup(); } return; } co(); if (!W || !H) return; const t = ms / 1000;
  buoc(dt); ve1(toi, toi.x, toi.y, toi.z, toi.yaw, toi.di, !toi.dat && toi.y - mat(vat, toi.x, toi.z, toi.y) > .25, t, dt); quay(dt); cam.updateMatrixWorld();
  nhan(toi, bien1.ten, toi.x, toi.y + (toi.P?.cao || 1.6) + .15, toi.z, W, H); banBe(t, dt, W, H); dauCong();
  nang.target.position.set(toi.x, 0, toi.z); nang.position.set(toi.x + 9, 17, toi.z + 11); vom.position.copy(cam.position); chup(); R.render(canh, cam);
  // máy chậm thì giảm độ nét, rồi tắt bóng
  if (that > 42 && that < 400) cham++; else if (cham > 0) cham -= .5; if (cham > 50) { cham = 0; if (nho > .55) { nho -= .2; W = 0; } else R.shadowMap.enabled = false; }
}
export function chay() { requestAnimationFrame(khung); }
export const thongSo = () => ({ x: toi.x, y: toi.y, z: toi.z, tam: R.info.render.triangles, ve: R.info.render.calls, ban: nguoi.size });
export const dichToi = (x, z) => { toi.x = x; toi.z = z; toi.y = 5; };
