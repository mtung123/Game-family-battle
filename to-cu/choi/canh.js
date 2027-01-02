// Hình 3D của trận: dựng map một lần rồi mỗi khung hình chép vị trí từ tran.js sang.
import * as T3 from '../nv/three.module.min.js';
import { dungNguoi, sach, KHO, DANG } from '../nv/doi.js';
import { THE as DANG_NGUOI, pha } from '../nv/dang.js';
import { CANH, DO, khoiCua } from '../xuong/mon.js';
import { hinhKhoi, bo, veTroi, vanDat, vanLong, chay } from '../xuong/dung.js';
import { goc, duoiChan } from './tran.js';

const cv = document.getElementById('ve'), R = new T3.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFShadowMap; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
const S = new T3.Scene(), cam = new T3.PerspectiveCamera(50, 1, .1, 420), hemi = new T3.HemisphereLight('#fff', '#888', 1.5), sun = new T3.DirectionalLight('#fff', 2.8);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); sun.shadow.normalBias = .05; S.add(hemi, sun, sun.target);
const C = document.createElement('canvas'); C.width = 2048; C.height = 1024; const tt = new T3.CanvasTexture(C); tt.colorSpace = T3.SRGBColorSpace;
const vom = new T3.Mesh(new T3.SphereGeometry(300, 32, 16), new T3.MeshBasicMaterial({ map: tt, side: T3.BackSide, fog: false, depthWrite: false, toneMapped: false })); S.add(vom);
const san = new T3.Mesh(new T3.CircleGeometry(260, 48), new T3.MeshStandardMaterial({ roughness: 1 })); san.rotation.x = -Math.PI / 2; san.receiveShadow = true; S.add(san);
const bongTron = new T3.Mesh(new T3.CircleGeometry(.42, 20), new T3.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .32, depthWrite: false })); bongTron.rotation.x = -Math.PI / 2; S.add(bongTron);
const mui = hinhKhoi([{ h: 'chop', p: [0, 0, 0], s: [.42, .6, .42], m: '#ffd23f', x: 0, sang: 1 }]); mui.rotation.order = 'YXZ'; S.add(mui);
const bongHinh = Array.from({ length: 6 }, () => { const m = new T3.Mesh(new T3.SphereGeometry(.2, 12, 8), new T3.MeshStandardMaterial({ color: '#ff8a1f', roughness: .5 })); m.castShadow = true; m.visible = false; S.add(m); return m; });

// đồ cầm tay, khối búa xây, tia nước, đèn pin. Đèn chỉ thêm vào cảnh khi map có đèn pin cho nhẹ máy
let denPin = null; const tay = new Map(), xay = new Map(), giot = Array.from({ length: 14 }, () => { const m = new T3.Mesh(new T3.SphereGeometry(.09, 8, 6), new T3.MeshBasicMaterial({ color: '#8fe0ff', transparent: true, opacity: .85 })); m.visible = false; S.add(m); return m; });
const hinhTay = d => hinhKhoi(khoiCua({ d, x: 0, y: 0, z: 0, r: 0, t: 1 }).filter(q => !q.de));
let G = null, dong = [], nguoi = new Map(), rut = null, vao = [], chup = 0;
export const quay = { yaw: 0, pit: .42, xa: 8.5, tay: 0, tren: false };
function don() { for (const g of xay.values()) bo(g); xay.clear(); for (const v of tay.values()) bo(v.g); tay.clear(); if (G) bo(G); G = null; dong = []; for (const o of nguoi.values()) boNguoi(o); nguoi.clear(); vao = []; }
function boNguoi(o) { if (o.P) { o.P.root.removeFromParent(); o.P.dispose(); } else if (o.g) bo(o.g); }
export function datTran(T, b) {
  don(); rut = T; const k = CANH[b.canh], long = T.luat.san === 'vuc'; G = new T3.Group(); S.add(G);
  veTroi(C.getContext('2d'), 2048, 1024, b.canh); tt.needsUpdate = true; san.material.map?.dispose(); san.material.map = long ? vanLong(b.canh) : vanDat(b.canh); san.material.map.repeat.set(long ? 50 : 70, long ? 50 : 70); san.material.needsUpdate = true; san.material.emissive.set(long && b.canh === 'lua' ? '#5a1500' : '#000000');
  S.fog = new T3.Fog(k.chan, 60, 190); sun.color.set(k.nang[0]); sun.intensity = k.nang[1]; hemi.color.set(k.sao ? '#8f9ae0' : k.chan); hemi.groundColor.set(k.dat); hemi.intensity = k.sao ? 1.3 : 1.05;
  // phần đứng yên gộp làm một cho nhẹ; món chuyển động hoặc biến mất thì để riêng
  const yen = []; b.do.forEach((o, i) => {
    const m = T.mon.find(x => x.i === i), rieng = m && (m.g.dong || m.g.mo || m.rieng || ['sao', 'tim', 'nut', 'tay', 'thu'].includes(m.g.cham)); if (!rieng) { yen.push(...khoiCua(o)); return; }
    const L = khoiCua({ ...o, x: 0, y: 0, z: 0, r: 0 }), g = new T3.Group(), dg = L.filter(q => q.dg); g.position.set(o.x, o.y, o.z); g.rotation.y = o.r * Math.PI / 180; const than = hinhKhoi(L.filter(q => !q.dg)); g.add(than); let q = null; if (dg.length) { const cao = m.g.dong === 'lac' ? 4.6 * o.t : 0; if (cao) dg.forEach(k => { k.p[1] -= cao; }); q = hinhKhoi(dg); q.position.y = cao; g.add(q); } G.add(g); dong.push({ m, g, q });
  });
  if (yen.length) G.add(hinhKhoi(yen)); const coDen = b.do.some(o => o.d === 'denpin'); if (coDen && !denPin) { denPin = new T3.SpotLight('#fff3c4', 0, 22, .5, .45, .9); S.add(denPin, denPin.target); } else if (!coDen && denPin) { denPin.removeFromParent(); denPin.target.removeFromParent(); denPin = null; }
  if (T.tham.rong) { const w = T.rong + .3, c = new T3.Color(k.dat).lerp(new T3.Color('#ffffff'), .45).getStyle(), hex = '#' + new T3.Color(c).getHexString(); G.add(hinhKhoi([-1, 1].flatMap(s => [{ h: 'hop', p: [0, 0, s * w], s: [w * 2 + .6, .8, .5], m: hex, x: 0 }, { h: 'hop', p: [s * w, 0, 0], s: [.5, .8, w * 2], m: hex, x: 0 }]))); }
  quay.tren = !!T.luat.tren; quay.yaw = T.toi.yaw + Math.PI; quay.pit = quay.tren ? 1.02 : .42; quay.xa = quay.tren ? 11 : 8.5; quay.tay = 0; cho.set(0, 0, 0); dau = true;
}
// ---- người, ma, quái ----
const ngau = n => { const q = (L, r) => L[Math.floor(Math.abs(Math.sin(n * 12.9898 + r * 78.233) * 43758.5453) % 1 * L.length)], k = l => q(KHO.filter(x => x.loai === l), l.length + l.charCodeAt(0)).id; return sach({ d: q(DANG, 1).id, da: n % 5, mt: (n * 3) % 10, toc: k('toc'), ao: k('ao'), mu: n % 2 ? k('mu') : '' }); };
export const nvMay = i => ngau(i * 7 + 3);
const MAUQ = ['#8d4fe0', '#e8344a', '#2b86f5', '#fb8500', '#3fae62'];
function hinhQuai(m) {
  const ma = m.la === 'ma', c = ma ? '#f4f6ff' : m.to ? '#c2255c' : MAUQ[m.i % 5], t = m.to ? 2 : 1, k = (h, x, y, z, w, a, d, mau, o) => ({ h, p: [x * t, y * t, z * t], s: [w * t, a * t, d * t], m: mau, x: 0, ...o });
  return hinhKhoi([k('cau', 0, 0, 0, .95, .95, .9, c), ...(ma ? [k('tru', 0, 0, 0, .85, .5, .8, c)] : [k('chop', -.25, .8, 0, .2, .35, .2, '#ffd23f'), k('chop', .25, .8, 0, .2, .35, .2, '#ffd23f')]), ...[-.2, .2].flatMap(x => [k('cau', x, .48, .36, .24, .28, .16, '#ffffff'), k('cau', x, .53, .43, .12, .15, .1, '#1d1626')]), k('hop', 0, .28, .42, .3, .07, .06, '#1d1626')]);
}
const theCua = (o, t) => o.choang > 0 ? { l: 10, aF: [120, 40], aB: [110, 50], lF: [20, -30], lB: [-10, -20] } : o.boi && o.di ? { l: 26, aF: [150, 20], aB: [-30, 20], lF: [20, -30], lB: [-20, -30] } : !o.dat && o.y - (o.san ?? o.y) > .25 ? { l: 4, aF: [60, 40], aB: [-40, 30], lF: [46, -70], lB: [6, -50] } : o.di ? DANG_NGUOI.di(t * (o.nhanh > 0 ? 1.4 : 1.1)) : o.vui ? DANG_NGUOI.mung(t) : DANG_NGUOI.dung(t);
const theTay = (th, o) => { const d = o.tayD, v = o.vung > 0 ? 1 - o.vung / .28 : 0; if (!d) return th; if (d === 'xechay') return { l: -4, aF: [62, 24], aB: [62, 24], lF: [82, -38], lB: [82, -38] }; if (d === 'vantruot') return { l: 10, aF: [70, 10], aB: [-60, 10], lF: [26, -30], lB: [-14, -30] }; return { ...th, aF: d === 'kiem' || d === 'buaxay' ? o.vung > 0 ? [150 - 110 * v, 20] : [38, 50] : [72, 14] }; };
const tayV = new T3.Vector3();
function veTay(key, o, P, t) { // món đang cầm đi theo bàn tay; ván và xe nằm dưới chân
  let v = tay.get(key); if (v && v.d !== o.tayD) { bo(v.g); tay.delete(key); v = null; } if (!o.tayD) return 0; if (!v) { v = { d: o.tayD, g: hinhTay(o.tayD) }; v.g.rotation.order = 'YXZ'; tay.set(key, v); S.add(v.g); } const g = DO[o.tayD], k = o.vung > 0 ? Math.sin((1 - o.vung / .28) * Math.PI) : 0; v.con = 1;
  if (g.cam) { v.g.position.set(o.x, o.y, o.z); v.g.rotation.y = o.yaw; return o.tayD === 'xechay' ? -.1 : g.cam; }
  const h = P.tips?.[7] || P.B?.[7]; if (h) h.getWorldPosition(tayV); else tayV.set(o.x + Math.sin(o.yaw) * .35, o.y + .75, o.z + Math.cos(o.yaw) * .35); const ngang = o.tayD === 'denpin' || o.tayD === 'sungnuoc', y0 = ngang ? .45 : .42; v.g.rotation.set(ngang ? 0 : .25 + k * 1.3, o.yaw, 0); v.g.position.set(0, -y0, 0).applyEuler(v.g.rotation).add(tayV); return 0;
}
function veNguoi(key, o, nv, t, dt, net) {
  let n = nguoi.get(key); if (!n) { n = { dang: null }; nguoi.set(key, n); if (o.la === 'ma' || o.la === 'quai') { n.g = hinhQuai(o); S.add(n.g); } else { try { n.P = dungNguoi(nv, net); S.add(n.P.root); } catch (e) { console.error(e); } } }
  n.con = 1; if (n.g) { const s = o.nhay > 0 ? 1.25 : 1, y = Math.abs(Math.sin(t * 7 + (o.i || 0))) * (o.di ? .18 : .04); o.nhay -= dt; n.g.position.set(o.x, o.y + y, o.z); n.g.rotation.y = o.yaw; n.g.scale.set(s, s * (1 - y * .5), s); return n; }
  if (!n.P) return n; n.dang = pha(n.dang, theTay(theCua(o, t + (o.i || 0)), o), Math.min(1, dt * (o.vung > 0 ? 30 : 13))); n.P.pose(n.dang, {}); n.P.root.position.set(o.x, o.y + (o.nang || 0), o.z); n.P.root.rotation.y = o.yaw; n.P.root.updateMatrixWorld(true); o.nang = veTay(key, o, n.P, t); n.P.root.visible = !(o.mien > 0 && o.la === 'toi' && rut.pha === 'chay' && t * 9 % 1 < .35); n.P.setMood(o.vui ? 'win' : o.choang > 0 ? 'hurt' : 'calm'); return n;
}
// sao bay lên khi nhặt, khói khi hạ quái
export function loe(x, y, z, mau, so = 8) { for (let i = 0; i < so && vao.length < 60; i++) { const m = new T3.Mesh(loe.g ??= new T3.IcosahedronGeometry(.11, 0), new T3.MeshBasicMaterial({ color: mau, toneMapped: false })), a = i / so * Math.PI * 2; m.position.set(x, y + .6, z); S.add(m); vao.push({ m, vx: Math.cos(a) * 2.4, vz: Math.sin(a) * 2.4, vy: 3 + i % 3, t: 0 }); } }

// ---- mỗi khung hình ----
let W = 0, H = 0, nho = 1, cham = 0, dau = true; const ngam = new T3.Vector3(), cho = new T3.Vector3(), v3 = new T3.Vector3();
function co() { const w = cv.clientWidth, h = cv.clientHeight; if (w === W && h === H) return; W = w; H = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * nho); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 62 : 50; cam.updateProjectionMatrix(); }
function mayQuay(T, dt) {
  const o = T.toi, k = Math.min(1, dt * 10), p = quay.pit, d = quay.xa; if (o.di && !quay.tren && performance.now() - quay.tay > 900) { const q = goc(o.yaw + Math.PI - quay.yaw); if (Math.abs(q) < 2.4) quay.yaw += q * dt * 1.5; }
  // lúc nhảy tại chỗ thì máy quay ít nhấp nhô để bé dễ canh
  const yn = o.dat || o.y < ngam.y - 1.2 || o.y > ngam.y + .8 ? o.y : ngam.y - 1.1; v3.set(o.x, yn + 1.1, o.z); if (dau) ngam.copy(v3); else { ngam.x += (v3.x - ngam.x) * Math.min(1, dt * 14); ngam.z += (v3.z - ngam.z) * Math.min(1, dt * 14); ngam.y += (v3.y - ngam.y) * Math.min(1, dt * 5); }
  let q = 1; if (!quay.tren) for (let i = 4; i <= 12; i++) { const u = i / 12 * d, x = ngam.x + Math.sin(quay.yaw) * Math.cos(p) * u, z = ngam.z + Math.cos(quay.yaw) * Math.cos(p) * u, y = ngam.y + Math.sin(p) * u; if (T.cao.some(v => { if (v.an) return false; const dx = x - v.x, dz = z - v.z; return y < v.y1 && y > v.y0 && (v.tron ? Math.hypot(dx, dz) < v.tron + .2 : Math.abs(dx * v.c - dz * v.s) < v.hw + .2 && Math.abs(dx * v.s + dz * v.c) < v.hd + .2); })) { q = (i - 1) / 12; break; } }
  cho.set(ngam.x + Math.sin(quay.yaw) * Math.cos(p) * d * q, ngam.y + Math.sin(p) * d * q, ngam.z + Math.cos(quay.yaw) * Math.cos(p) * d * q); if (dau) cam.position.copy(cho); else cam.position.lerp(cho, k); dau = false; cam.lookAt(ngam.x, ngam.y + (quay.tren ? 0 : .5), ngam.z); cam.updateMatrixWorld();
}
// ban: những người chơi qua mạng [{ i, x, y, z, yaw, di, nv, ... }]; nham: hướng cần chỉ cho người chơi, hoặc null
export function ve(T, nv, ban, nham, dt, that) {
  co(); if (!W || !H || !G) return; const t = T.t; chay(t);
  for (const { m, g, q } of dong) { g.visible = !m.lay && !m.an;
    if (m.g.cham === 'thu') { if (m.lay) { g.visible = true; g.position.set(m.tx, m.ty + (m.chay ? Math.abs(Math.sin(t * 11 + m.i)) * .14 : 0), m.tz); g.rotation.y = m.yaw; } else g.position.y = m.o.y + Math.abs(Math.sin(t * 3 + m.lech * 9)) * .07; continue; }
    if (m.g.cham === 'tay') { g.position.set(m.o.x + m.dx, m.o.y + m.dy, m.o.z + m.dz); if (!m.g.cam) g.rotation.y = t * 1.1 + m.lech * 6; else if (m.a) g.rotation.y = m.a; continue; }
    if (m.g.dong === 'tuan') { g.position.set(m.o.x + m.dx, m.o.y + Math.abs(Math.sin(t * 6 + m.lech * 9)) * .12, m.o.z + m.dz); g.rotation.y += goc((m.a || 0) - g.rotation.y) * Math.min(1, dt * 8); continue; }
    if (m.g.mo === 'truot') { if (q) { q.position.y = -m.moT * m.o.s[1]; q.visible = m.moT < .98; } } else if (m.g.dong === 'nang') g.position.y = m.o.y + m.dy; else if (m.g.cham === 'nut' && !m.g.lay) { if (q) q.position.y = m.nhan > 0 ? -.1 : 0; } else if (m.g.dong === 'troi') g.position.set(m.o.x + m.dx, m.o.y, m.o.z + m.dz); else if (m.g.dong === 'roi') { const rung = m.dem > 0 && m.dem < .55 ? Math.sin(m.dem * 70) * .04 : 0; g.position.set(m.o.x + rung, m.o.y + Math.max(-12, m.dy), m.o.z); g.visible = m.dy > -11; } else if (m.g.dong === 'quay') q.rotation.y = m.a; else if (m.g.dong === 'lac') q.rotation.x = m.a; else if (['sao', 'tim', 'nut'].includes(m.g.cham)) { g.rotation.y = t * 2 + m.lech * 9; g.position.y = m.o.y + Math.sin(t * 3 + m.lech * 9) * .08; } }
  if (T.luat.san === 'vuc') san.material.map.offset.set(t * .01, t * .016); san.position.set(0, T.luat.san === 'vuc' ? .1 : 0, 0);
  for (const n of nguoi.values()) n.con = 0; for (const v of tay.values()) v.con = 0; T.toi.tayD = T.tay?.d || ''; T.toi.vung = T.tay?.vung || 0; T.toi.san = duoiChan(T, T.toi); veNguoi('toi', T.toi, nv, t, dt, .8); for (const m of T.may) if (!m.het || m.la === 'chay' || m.la === 'tron') { if (m.het) { m.vui = 1; m.di = 0; } veNguoi('m' + m.la + m.i, m, nvMay(m.i), t, dt, .5); } for (const b of ban) veNguoi('b' + b.i, b, b.nv, t, dt, .5);
  for (const [k, n] of nguoi) if (!n.con) { boNguoi(n); nguoi.delete(k); }
  for (const [k, v] of tay) if (!v.con) { bo(v.g); tay.delete(k); }
  for (const v of T.xay) if (!xay.has(v.id)) { const g = hinhKhoi([{ h: 'hop', p: [0, 0, 0], s: [1, 1, 1], m: '#e0a35c', x: 0, cl: 'go' }]); g.position.set(v.x, v.y0, v.z); xay.set(v.id, g); S.add(g); } for (const [k, g] of xay) if (!T.xay.some(v => v.id === k)) { bo(g); xay.delete(k); }
  const fx = Math.sin(T.toi.yaw), fz = Math.cos(T.toi.yaw), phun = T.tay?.d === 'sungnuoc' && T.tay.dung; giot.forEach((m, i) => { m.visible = !!phun; if (!phun) return; const u = (i / 14 + t * 1.7) % 1, d = .7 + u * 6.6; m.position.set(T.toi.x + fx * d, T.toi.y + 1 + u * .5 - u * u * 1.5, T.toi.z + fz * d); m.scale.setScalar(.7 + u * 1.2); });
  if (denPin) { const sang = T.tay?.d === 'denpin' && T.tay.bat; denPin.intensity = sang ? 70 : 0; denPin.position.set(T.toi.x + fx * .4, T.toi.y + 1, T.toi.z + fz * .4); denPin.target.position.set(T.toi.x + fx * 7, T.toi.y + .4, T.toi.z + fz * 7); }
  bongHinh.forEach((m, i) => { const b = T.bong[i]; m.visible = !!b; if (b) m.position.set(b.x, b.y, b.z); }); const o = T.toi; bongTron.visible = o.san > -40; bongTron.position.set(o.x, o.san + .04, o.z); bongTron.scale.setScalar(Math.max(.5, 1 - (o.y - o.san) * .12));
  mui.visible = !!nham; if (nham) { mui.position.set(o.x, o.y + 2.25 + Math.sin(t * 4) * .06, o.z); mui.rotation.set(Math.PI / 2, Math.atan2(nham.x - o.x, nham.z - o.z), 0); }
  vao = vao.filter(p => { p.t += dt; p.vy -= 9 * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.m.scale.setScalar(Math.max(.01, 1 - p.t / .7)); if (p.t < .7) return true; p.m.removeFromParent(); p.m.material.dispose(); return false; });
  mayQuay(T, dt); vom.position.copy(cam.position); sun.target.position.set(o.x, o.y, o.z); sun.position.set(o.x + 10, o.y + 22, o.z + 8); R.render(S, cam);
  // máy chậm thì giảm độ nét, rồi tắt bóng
  if (that > 42 && that < 400) cham++; else if (cham > 0) cham -= .5; if (cham > 50) { cham = 0; if (nho > .55) { nho -= .2; W = 0; } else if (R.shadowMap.enabled) { R.shadowMap.enabled = false; S.traverse(x => { if (x.material) x.material.needsUpdate = true; }); } }
}
export const manHinh = (x, y, z) => { v3.set(x, y, z).project(cam); return v3.z > 1 ? null : [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };
export const thongSo = () => ({ tam: R.info.render.triangles, ve: R.info.render.calls });
