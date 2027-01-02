// Kho đồ của nhân vật Tổ Cú: dáng gốc, màu da, tóc, quần áo, giáp, đồ lưng và phụ kiện.
// Tạo hình lấy từ bản 3D của game đánh nhau cả nhà; khuôn mặt ở đây là mặt chung, không theo ai trong nhà.
import { build, LOD, HAIR } from './khoi.js';
import { ITEM } from './k-do.js';
import { item } from './props3d.js';
import * as T from './three.module.min.js';

export const DANG = [
  { id: 'betrai', ten: 'Bé trai', c: { h: .84, w: 17, kid: 1, hair: 'gon' }, f: { w: 25, eo: 4, bt: 2.4, ba: 1, m: 'teeth' } },
  { id: 'begai', ten: 'Bé gái', c: { h: .82, w: 16, kid: 1, lash: 1, hair: 'bup' }, f: { w: 25, eo: 4.4, bt: 1.8, ba: 1.2, m: 'soft', lip: '#d9606e' } },
  { id: 'nam', ten: 'Cao kều', c: { h: 1, w: 20, hair: 'gon' }, f: { w: 26, eo: 3.6, bt: 3, ba: 1.6, m: 'soft' } },
  { id: 'nu', ten: 'Thanh mảnh', c: { h: .96, w: 18, lash: 1, hair: 'dai' }, f: { w: 25, eo: 4.2, bt: 2, ba: 2, m: 'smile', lip: '#cf5563' } },
  { id: 'cu', ten: 'Bạn cú', c: { h: .86, w: 23, bird: 1, top: '#9a6a40' }, f: { w: 25, eo: 4, bt: 2, ba: 1, m: 'soft' } },
];
export const DA = ['#fbd8be', '#f0bd95', '#d9a074', '#b07a50', '#7d5236'];
export const MAUTOC = ['#1f1a1e', '#6b3d29', '#d9a43f', '#e0662a', '#d92b34', '#ff6fb0', '#8d4fe0', '#2b86f5', '#26ad62', '#e6e7ee'];

// loai: nhóm trong tủ đồ. xu: 0 là có sẵn.
const o = (id, loai, ten, xu, v) => ({ id: loai + '.' + id, loai, ten, xu, v });
const TOC = [['mai', 0], ['gon', 0], ['bup', 0], ['dai', 0], ['bui', 60], ['lo', 60], ['cua', 60], ['gai', 120], ['vuot', 120], ['xoan', 150], ['qua', 150], ['xu', 200]];
const AO = [
  ['xanh', 'Áo phông xanh', 0, { top: '#2f8fd8', pat: 'crew', bot: 'shorts', bc: '#39435f', shoe: 'shoe', sc: '#f4f4f6' }],
  ['hong', 'Áo phông hồng', 0, { top: '#f27db4', pat: 'crew', bot: 'shorts', bc: '#f6f1ff', shoe: 'shoe', sc: '#ff5fa8' }],
  ['la', 'Áo phông lá', 0, { top: '#3fae62', pat: 'crew', bot: 'pants', bc: '#3a4a63', shoe: 'shoe', sc: '#f4f4f6' }],
  ['hoa', 'Váy hoa', 0, { top: '#fbfbff', pat: 'flowers', bot: 'dress', bc: '#dfe7ff', shoe: 'croc', sc: '#f3a9c4' }],
  ['hoodie', 'Áo hoodie', 120, { set: 'hoodie' }], ['phong', 'Đi biển', 120, { set: 'phong' }], ['song', 'Sóng nước', 160, { set: 'song' }],
  ['cauthu', 'Cầu thủ', 160, { top: '#12a05c', pat: 'jersey', num: '7', bot: 'shorts', bc: '#ffffff', shoe: 'shoe', sc: '#ffd23f' }],
  ['ballet', 'Váy múa', 180, { top: '#ff8fbe', pat: 'ballet', sleeve: '#ffd9e8', bot: 'tutu', bc: '#ffc4dd', shoe: 'ballet', sc: '#ff8fbe' }],
  ['rinri', 'Rằn ri', 200, { top: '#5d6b3a', pat: 'army', sleeve: '#5d6b3a', bot: 'pants', bc: '#4c5830', shoe: 'shoe', sc: '#2a251f' }],
  ['aoda', 'Áo da', 200, { top: '#f1f1f3', pat: 'vest', vc: '#1f1d25', sleeve: '#1f1d25', bot: 'pants', bc: '#2b3a58', shoe: 'shoe', sc: '#1a181f' }],
  ['vo', 'Võ phục', 220, { top: '#f6f1e4', pat: 'gi', vc: '#c8242f', sleeve: '#c8242f', bot: 'wide', bc: '#f6f1e4', shoe: 'flip', sc: '#a9793f' }],
  ['ninja', 'Ninja', 260, { top: '#23222f', pat: 'gi', vc: '#34324a', sleeve: '#23222f', bot: 'pants', bc: '#23222f', shoe: 'shoe', sc: '#17161f', band: '#e8344a' }],
  ['sieu', 'Siêu nhân', 300, { top: '#1f56d8', pat: 'hero', sleeve: '#1f56d8', bot: 'pants', bc: '#1f56d8', shoe: 'shoe', sc: '#e8262f', cape: '#e8262f' }],
  ['hoang', 'Hoàng gia', 340, { top: '#5b2aa3', pat: 'royal', sleeve: '#5b2aa3', bot: 'pants', bc: '#f4efe2', shoe: 'shoe', sc: '#2a1a20', cape: '#a3152f' }],
  ['phihanh', 'Phi hành gia', 380, { top: '#eef2f8', pat: 'space', sleeve: '#eef2f8', bot: 'pants', bc: '#dfe6f0', shoe: 'shoe', sc: '#ff8a3d' }],
];
const GIAP = [['bac', 'Giáp bạc', 300, { m: '#c9d3e0', t: '#6f7f98', g: '#38b6ff' }], ['vang', 'Giáp vàng', 450, { m: '#f6bd33', t: '#a8650f', g: '#e8262f' }], ['sam', 'Giáp samurai', 450, { m: '#b8222e', t: '#2a1c26', g: '#ffd23f', lam: 1, hn: 1 }], ['rong', 'Giáp rồng đen', 500, { m: '#35323f', t: '#e8402a', g: '#ff6a2a', sp: 1, hn: 1 }], ['bang', 'Giáp băng', 500, { m: '#93dcff', t: '#2f7fd0', g: '#ffffff', sp: 1 }]];
const LUNG = [['sk', 'Song kiếm', 250], ['bua', 'Búa chiến', 250], ['khien', 'Khiên tròn', 200], ['cung', 'Cung tên', 250], ['sao', 'Phi tiêu lớn', 220]];
const MU = ['bang', 'nonla', 'no', 'notrang', 'khan', 'mucu', 'mucavoi'];
const DEO = ['kinh', 'tainghe', 'xich', 'tui', 'tuicu', 'bong', 'rong', 'cu', 'keo', 'sach', 'kiemeo'];
export const KHO = [
  ...TOC.map(([k, x]) => o(k, 'toc', HAIR[k][0], x, k)),
  ...AO.map(([k, t, x, v]) => o(k, 'ao', t, x, v)),
  ...MU.map(k => o(k, 'mu', ITEM[k][1], ITEM[k][2], k)),
  ...DEO.map(k => o(k, 'deo', ITEM[k][1], ITEM[k][2], k)),
  ...GIAP.map(([k, t, x, v]) => o(k, 'giap', t, x, v)),
  ...LUNG.map(([k, t, x]) => o(k, 'lung', t, x, k)),
];
export const DO = Object.fromEntries(KHO.map(k => [k.id, k]));
export const LOAI = [['toc', 'Tóc'], ['ao', 'Quần áo'], ['mu', 'Mũ nón'], ['deo', 'Đồ đeo'], ['giap', 'Giáp'], ['lung', 'Sau lưng']];

const so = (v, n) => Number.isInteger(v) && v >= 0 && v < n ? v : 0;
const mon = (v, loai) => typeof v === 'string' && Object.hasOwn(DO, v) && DO[v].loai === loai ? v : '';
// Ngoại hình đến từ máy khác hay từ bản lưu đều qua đây, nên chỉ còn giá trị hợp lệ
export function sach(n) {
  n = n && typeof n === 'object' ? n : {};
  const d = DANG.some(x => x.id === n.d) ? n.d : 'betrai', g = DANG.find(x => x.id === d);
  return { d, da: so(n.da, DA.length), mt: so(n.mt, MAUTOC.length), toc: mon(n.toc, 'toc') || 'toc.' + (g.c.hair || 'mai'), ao: mon(n.ao, 'ao') || 'ao.xanh',
    mu: mon(n.mu, 'mu'), giap: mon(n.giap, 'giap'), lung: mon(n.lung, 'lung'),
    deo: [...new Set(Array.isArray(n.deo) ? n.deo.map(x => mon(x, 'deo')).filter(Boolean) : [])].slice(0, 3) };
}
export const dangDeo = n => [n.toc, n.ao, n.mu, n.giap, n.lung, ...n.deo].filter(Boolean);

globalThis.FACE ??= {};
function moTa(n) {
  const g = DANG.find(x => x.id === n.d), id = n.d + n.da, sk = DA[n.da];
  FACE[id] = { j: 24, c: 32, cw: 9, nw: 4.4, mw: 8, ...g.f, sk };
  const a = DO[n.ao].v, c = { top: '#eef0f3', bot: 'shorts', bc: '#39435f', shoe: 'shoe', sc: '#f4f4f6', ...(a.set ? {} : a), ...g.c, id, hair: DO[n.toc].v, hc: MAUTOC[n.mt] };
  if (g.c.bird) { c.top = ['#9a6a40', '#c98a3a', '#7d7f8c', '#4f7fae', '#a8566a'][n.da]; if (!a.set) { c.scarf = a.cape || a.vc || a.top; c.cape = a.cape; } }
  c.do = { h: DO[n.toc].v, c: MAUTOC[n.mt], o: a.set, m: n.mu && DO[n.mu].v, x: n.deo.map(k => DO[k].v) };
  if (n.giap) c.armor = DO[n.giap].v;
  if (n.lung) c.bk = DO[n.lung].v;
  return c;
}
// vũ khí đeo lưng gắn vào xương ngực; trẻ con đeo bản bằng xốp
function deoLung(P) {
  const c = P.c; if (!c.bk) return P;
  const K = c.kid, s = P.owl ? .72 : P.m.s * (K ? .95 : 1), g = new T.Group();
  const put = (n, x, y, dz, rz, k = 1, ry = 0) => { const q = item(n); q.position.set(x, y, dz); q.rotation.set(0, ry, rz); q.scale.setScalar(k); g.add(q); };
  if (c.bk === 'sk') for (const q of [-1, 1]) put(K ? q > 0 ? 'foam' : 'foam2' : 'katana', q * .33, .4, q * .015, q > 0 ? -2.22 : -.92, .92);
  else if (c.bk === 'bua') put(K ? 'bua2' : 'bua', .24, -.34, 0, 2.25, .95);
  else if (c.bk === 'khien') put('khien', 0, .02, -.02, 0, .95, Math.PI);
  else if (c.bk === 'sao') put(K ? 'sao2' : 'sao', 0, .08, -.02, .3, 1);
  else { put('bow', .12, .05, -.03, .5, .95); for (const x of [-.1, -.03, .04]) put('arrow', x - .05, .2, 0, 1.9 - x * 2, .72); }
  g.position.set(0, P.owl ? .36 : .02, P.owl ? -.3 : -(P.zb + .045)); g.scale.setScalar(s);
  (P.owl ? P.bod : P.B[2]).add(g); return P;
}
export function dungNguoi(n, net = 1) {
  LOD.q = net;
  try { const P = deoLung(build(moTa(sach(n)))); P.cao = P.owl ? 1.3 : P.m.H * 1.05; return P; } finally { LOD.q = 1; }
}
