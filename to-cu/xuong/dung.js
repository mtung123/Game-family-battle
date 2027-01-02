// Dựng hình cho món đồ và bầu trời. Xưởng và trò đánh nhau dùng chung nên map trong Xưởng trông đúng như lúc đấu.
import * as T from '../nv/three.module.min.js';
import { khoiCua, CANH } from './do.js';

const GOC = {}, PHANG = { cau: 1, chop: 1 };
function goc(h) {
  if (GOC[h]) return GOC[h]; let g;
  if (h === 'tru') g = new T.CylinderGeometry(.5, .5, 1, 16).translate(0, .5, 0);
  else if (h === 'cau') g = new T.IcosahedronGeometry(.5, 2).translate(0, .5, 0);
  else if (h === 'vong') g = new T.TorusGeometry(.42, .08, 8, 24).translate(0, .5, 0);
  else if (h === 'chop') g = new T.ConeGeometry(.5, 1, 8).translate(0, .5, 0);
  else if (h === 'doc') { const s = new T.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(.5, 1); s.closePath(); g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5); }
  else g = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0);
  if (g.index) g = g.toNonIndexed(); if (PHANG[h]) g.computeVertexNormals(); return GOC[h] = g;
}
// ---- chất liệu của khối xây: vân xám nhạt vẽ bằng mã, nhân với màu của khối nên đổi màu được. Một ô vân phủ 2 mét, khối to thì vân lặp lại chứ không giãn ----
const V = 128, NEN = { kinh: { transparent: true, opacity: .42, depthWrite: false, roughness: .1 }, nuoc: { transparent: true, opacity: .72, depthWrite: false, roughness: .15 }, bang: { roughness: .12 }, xoay: {} }, VAN = {};
const VE = {
  dat(g, R) { dom(g, R, 150, 2, 6, '#0000001f', '#ffffff24'); for (let i = 0; i < 14; i++) { g.fillStyle = '#00000030'; tronVe(g, R() * V, R() * V, 2 + R() * 3, 1.6 + R() * 2); } },
  co(g, R) { g.lineWidth = 2; for (let i = 0; i < 260; i++) { const x = R() * V, y = R() * V; g.strokeStyle = i % 2 ? '#ffffff38' : '#00000024'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 4 - 2, y - 4 - R() * 5); g.stroke(); } },
  cat(g, R) { dom(g, R, 340, .7, 1.4, '#00000022', '#ffffff55'); g.strokeStyle = '#0000000e'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { const y = 16 + i * 32; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(V * .3, y - 9, V * .6, y + 9, V, y); g.stroke(); } },
  da(g, R) { dom(g, R, 90, 2, 7, '#00000012', '#ffffff22'); o(g, [[0, 0, 74, 44], [74, 0, 54, 44], [0, 44, 46, 42], [46, 44, 82, 42], [0, 86, 84, 42], [84, 86, 44, 42]], 7, '#00000048', '#ffffff40'); },
  gach(g, R) { dom(g, R, 60, 2, 5, '#0000000e', '#ffffff18'); const L = []; for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) L.push([j * 64 + (i % 2) * 32, i * 32, 64, 32]); o(g, L, 4, '#0000005c', '#ffffff50'); },
  go(g, R) { for (let i = 0; i < 4; i++) { g.fillStyle = ['#00000000', '#00000014', '#ffffff1c', '#0000000c'][i]; g.fillRect(0, i * 32, V, 32); g.strokeStyle = '#0000001e'; g.lineWidth = 1.5; for (let j = 0; j < 3; j++) { const y = i * 32 + 7 + j * 8 + R() * 3; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 3, 80, y - 3, V, y); g.stroke(); } g.fillStyle = '#00000058'; g.fillRect(0, i * 32, V, 2.5); g.fillRect((i * 47 + 20) % V, i * 32, 2.5, 32); } },
  kinh(g) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, V, 5); g.fillRect(0, 0, 5, V); g.strokeStyle = '#ffffffc0'; g.lineWidth = 7; g.beginPath(); g.moveTo(24, 62); g.lineTo(62, 24); g.moveTo(44, 74); g.lineTo(74, 44); g.stroke(); },
  bang(g, R) { dom(g, R, 30, 6, 18, '#ffffff30', '#0060a00c'); g.strokeStyle = '#ffffffb0'; g.lineWidth = 1.8; for (let i = 0; i < 7; i++) { let x = 14 + R() * 100, y = 14 + R() * 100; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) g.lineTo(x = kep(x + R() * 40 - 20), y = kep(y + R() * 40 - 20)); g.stroke(); } },
  nuoc(g, R) { song(g, R, '#ffffff70', 3); }, nham(g, R) { g.fillStyle = '#00000038'; g.fillRect(0, 0, V, V); for (let i = 0; i < 9; i++) { g.fillStyle = i % 3 ? '#ffffff' : '#ffe9a0'; for (const [a, b] of BON) tronVe(g, (i * 53 % V) + a, (i * 37 % V) + b, 9 + i % 4 * 3, 6 + i % 3 * 3); } },
  xoay() {},
};
const BON = [0, -V, V].flatMap(a => [0, -V, V].map(b => [a, b])), kep = x => Math.max(6, Math.min(V - 6, x));
function tronVe(g, x, y, a, b) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }
function dom(g, R, n, a, b, c1, c2) { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? c1 : c2; const x = R() * V, y = R() * V, r = a + R() * (b - a), r2 = r * (.6 + R() * .4); for (const [p, q] of BON) if (x + p > -r && x + p < V + r && y + q > -r && y + q < V + r) tronVe(g, x + p, y + q, r, r2); } }
function o(g, L, day, toi, sang) { for (const [x, y, w, h] of L) { g.strokeStyle = toi; g.lineWidth = day; g.strokeRect(x, y, w, h); g.fillStyle = sang; g.fillRect(x + day / 2, y + day / 2, w - day, 3); } }
function song(g, R, mau, n) { g.strokeStyle = mau; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = R() * V, y = R() * V, d = 8 + R() * 14; g.lineWidth = 1.5 + R() * n; for (const [a, b] of BON) { g.beginPath(); g.moveTo(x + a - d, y + b); g.quadraticCurveTo(x + a, y + b - 7, x + a + d, y + b); g.stroke(); } } }
function van(cl) { // mỗi chất liệu vẽ một lần rồi dùng mãi
  if (VAN[cl]) return VAN[cl]; const C = document.createElement('canvas'); C.width = C.height = V; const g = C.getContext('2d'); g.fillStyle = cl === 'kinh' ? '#d8eef8' : cl === 'nuoc' ? '#dfeef5' : '#f1f1f1'; g.fillRect(0, 0, V, V); VE[cl]?.(g, ngau(31 + cl.length * 7 + cl.charCodeAt(0)));
  const t = new T.CanvasTexture(C); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return VAN[cl] = t;
}
// gọi mỗi khung hình thì nước và dung nham chảy
export function chay(t) { if (VAN.nuoc) VAN.nuoc.offset.set(Math.sin(t * .5) * .06, t * .05 % 1); if (VAN.nham) VAN.nham.offset.set(t * .02 % 1, Math.sin(t * .4) * .08); }
const M = new T.Matrix4(), N = new T.Matrix3(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), v = new T.Vector3(), c = new T.Color();
function gop(L, uv) {
  const n = L.reduce((a, k) => a + goc(k.h).attributes.position.count, 0), P = new Float32Array(n * 3), R = new Float32Array(n * 3), C = new Float32Array(n * 3), U = uv && new Float32Array(n * 2); let o = 0;
  for (const k of L) {
    const g = goc(k.h), a = g.attributes.position, b = g.attributes.normal; M.compose(new T.Vector3(...k.p), q.setFromAxisAngle(Y, k.x * Math.PI / 180), new T.Vector3(...k.s)); N.getNormalMatrix(M); c.set(k.m);
    for (let i = 0; i < a.count; i++, o += 3) {
      if (uv) { const x = a.getX(i) * k.s[0], y = a.getY(i) * k.s[1], z = a.getZ(i) * k.s[2], e = Math.abs(b.getX(i)), f = Math.abs(b.getY(i)), j = o / 3 * 2; U[j] = (e > .7 ? z : x) / 2 + .5; U[j + 1] = (f > .7 ? z : y) / 2; }
      v.fromBufferAttribute(a, i).applyMatrix4(M).toArray(P, o); v.fromBufferAttribute(b, i).applyMatrix3(N).normalize().toArray(R, o); c.toArray(C, o); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(R, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); if (uv) g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.computeBoundingSphere(); return g;
}
// Mỗi món là một nhóm đặt ở chỗ của nó: mỗi chất liệu một lưới, phần phát sáng để riêng
export function hinhMon(o) { const g = hinhKhoi(khoiCua({ ...o, x: 0, y: 0, z: 0 })); g.position.set(o.x, o.y, o.z); return g; }
export function hinhKhoi(L) {
  const g = new T.Group();
  const nhom = new Map(); for (const k of L) { const q = (k.cl || '') + (k.sang ? '*' : ''); nhom.has(q) ? nhom.get(q).push(k) : nhom.set(q, [k]); }
  for (const [q, K] of nhom) {
    const cl = K[0].cl, s = K[0].sang, map = cl ? { map: van(cl) } : {}, mo = NEN[cl]?.transparent;
    const m = new T.Mesh(gop(K, !!cl), s ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, ...map }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, ...map, ...NEN[cl] })); m.castShadow = !s && !mo; m.receiveShadow = !s; if (mo) m.renderOrder = cl === 'nuoc' ? 1 : 2; g.add(m);
  }
  return g;
}
export const bo = g => { g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); g.removeFromParent(); };

const ngau = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// vẽ bầu trời lên khung ngang gấp đôi dọc; đường chân trời nằm giữa
export function veTroi(g, W, H, id) {
  const k = CANH[id] || CANH.dongco, R = ngau(77), t = g.createLinearGradient(0, 0, 0, H), z = W / 2048;
  t.addColorStop(0, k.troi); t.addColorStop(.5, k.chan); t.addColorStop(1, k.chan); g.fillStyle = t; g.fillRect(0, 0, W, H);
  const mx = W * .68, my = H * .2, r = (k.sao ? 46 : 60) * z, s = g.createRadialGradient(mx, my, r * .3, mx, my, r * 5); s.addColorStop(0, k.sao ? '#fff8dccc' : '#fff6c8ee'); s.addColorStop(1, '#fff6c800'); g.fillStyle = s; g.fillRect(mx - r * 5, 0, r * 10, my + r * 5); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(mx, my, r, 0, 7); g.fill();
  if (k.sao) for (let i = 0; i < 420; i++) { g.globalAlpha = .4 + R() * .6; g.fillStyle = '#fff'; g.beginPath(); g.arc(R() * W, R() * H * .48, (1 + R() * 2.2) * z, 0, 7); g.fill(); } g.globalAlpha = 1;
  if (k.may) for (let i = 0; i < 12; i++) { const x = (i * .083 + R() * .04) * W, y = H * (.2 + R() * .2), d = (34 + R() * 34) * z; g.fillStyle = '#ffffffd0'; g.beginPath(); for (const [a, b, e] of [[-1.3, .2, .7], [-.5, -.2, .95], [.5, -.3, 1.05], [1.4, .2, .75]]) { g.moveTo(x + a * d + e * d, y + b * d); g.arc(x + a * d, y + b * d, e * d, 0, 7); } g.fill(); }
  // hai dải đồi xa, hoà dần vào màu chân trời
  const pha = (a, b, u) => '#' + new T.Color(a).lerp(new T.Color(b), u).getHexString();
  for (const [u, cao, n, lech] of [[.6, 40, 3, 0], [.3, 22, 5, 2]]) { g.fillStyle = pha(k.dat, k.chan, u); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16 * z) { const a = x / W * Math.PI * 2; g.lineTo(x, H * .505 - (1.1 + Math.sin(a * n + lech) + .5 * Math.sin(a * n * 2 + 1)) * cao * z * .7); } g.lineTo(W, H); g.fill(); }
}
// mặt đất có vân lốm đốm cho khỏi phẳng lì
export function vanDat(id) {
  const k = CANH[id] || CANH.dongco, C = document.createElement('canvas'), R = ngau(5); C.width = C.height = 256; const g = C.getContext('2d'); g.fillStyle = k.dat; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? '#ffffff16' : '#00000012'; g.beginPath(); g.ellipse(R() * 256, R() * 256, 2 + R() * 7, 1 + R() * 3, 0, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(C); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(14, 14); t.anisotropy = 4; return t;
}
// mặt nước, dung nham, sữa dâu... bên dưới map vượt chướng ngại: rơi xuống là hồi sinh
const LONG = { dongco: ['#3fa9e0', '#8fd6f5'], bien: ['#2390cf', '#7fd8ef'], tuyet: ['#7cc3e6', '#d8f3ff'], samac: ['#d9a04f', '#f2c983'], dem: ['#22386e', '#4a66b0'], hoanghon: ['#7a5a9a', '#d98fa8'], keo: ['#ff86bf', '#ffc4e0'], lua: ['#e23d14', '#ffb02e'], vutru: ['#1c1548', '#5a49b0'] };
export function vanLong(id) {
  const [a, b] = LONG[id] || LONG.dongco, C = document.createElement('canvas'), R = ngau(9); C.width = C.height = 256; const g = C.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = b; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x = R() * 256, y = R() * 256, d = 12 + R() * 34; g.globalAlpha = .25 + R() * .45; g.lineWidth = 2 + R() * 4; for (const u of [-256, 0, 256]) for (const w of [-256, 0, 256]) { g.beginPath(); g.moveTo(x + u - d, y + w); g.quadraticCurveTo(x + u, y + w - 9 + R() * 4, x + u + d, y + w); g.stroke(); } }
  const t = new T.CanvasTexture(C); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(30, 30); t.anisotropy = 4; return t;
}
