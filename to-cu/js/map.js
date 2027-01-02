// Map là dữ liệu JSON: danh sách khối cơ bản và các điểm đánh dấu. Sảnh cũng dựng từ một file như vậy.
// Nhờ thế Xưởng (bấm đặt khối) và AI (sinh JSON) sau này chỉ cần tạo ra đúng dạng này.
//   khoi: { h: 'hop|tru|cau|chop|doc', p: [x, y, z], s: [rộng, cao, dày], m: '#màu', x: độ xoay, xuyen: 1 nếu đi xuyên qua được, sang: 1 nếu phát sáng }
//   p là tâm của mặt đáy, đơn vị mét. diem: { loai, p, x, ... }, ví dụ loai 'xuatphat' hoặc 'cong'.
import * as T from '../nv/three.module.min.js';

export const HINH = ['hop', 'tru', 'cau', 'chop', 'doc'];
export const GIOI_HAN = { khoi: 3000, diem: 200, xa: 100, to: 120 };
const so = (v, a, b, d) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d;
const mau = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d;
const chu = (v, n) => String(v ?? '').replace(/[<>&"]/g, '').trim().slice(0, n);
const toado = v => [0, 1, 2].map(i => so(v?.[i], i === 1 ? -20 : -GIOI_HAN.xa, GIOI_HAN.xa, 0));
// Mọi map (có sẵn, trẻ tự dựng, AI sinh) đều qua đây trước khi dựng hoặc lưu. Chỗ sai được bỏ hoặc kéo về giới hạn.
export function kiemMap(d) {
  if (!d || typeof d !== 'object' || d.v !== 1 || !Array.isArray(d.khoi)) throw new Error('Không phải map Tổ Cú bản 1');
  return { v: 1, id: chu(d.id, 40), ten: chu(d.ten, 40) || 'Map chưa đặt tên', tacGia: chu(d.tacGia, 40), kieu: chu(d.kieu, 20),
    nen: { troi: mau(d.nen?.troi, '#8fd3f4'), chan: mau(d.nen?.chan, '#dff3ee'), dat: mau(d.nen?.dat, '#7cc26b'), rong: so(d.nen?.rong, 10, GIOI_HAN.xa, 30) },
    khoi: d.khoi.slice(0, GIOI_HAN.khoi).filter(k => k && HINH.includes(k.h)).map(k => ({ h: k.h, p: toado(k.p), s: [0, 1, 2].map(i => so(k.s?.[i], .05, GIOI_HAN.to, 1)), m: mau(k.m, '#cccccc'), x: so(k.x, -360, 360, 0), ...(k.xuyen ? { xuyen: 1 } : {}), ...(k.sang ? { sang: 1 } : {}) })),
    diem: (Array.isArray(d.diem) ? d.diem : []).slice(0, GIOI_HAN.diem).filter(q => q && typeof q === 'object').map(q => ({ loai: chu(q.loai, 20), p: toado(q.p), x: so(q.x, -360, 360, 0), ...(q.tro ? { tro: chu(q.tro, 40) } : {}), ...(q.m ? { m: mau(q.m, '#ffffff') } : {}) })),
    luat: d.luat && typeof d.luat === 'object' && JSON.stringify(d.luat).length < 40000 ? JSON.parse(JSON.stringify(d.luat)) : {} };
}

// hộp vát cạnh một nấc: rẻ như hộp thường mà bắt sáng ở mép
function hopVat() {
  const g = new T.BoxGeometry(1, 1, 1, 1, 1, 1); g.translate(0, .5, 0); return g;
}
function doc() {
  const s = new T.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(.5, 1); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g;
}
const DUNG = { hop: hopVat, tru: () => new T.CylinderGeometry(.5, .5, 1, 20).translate(0, .5, 0), cau: () => new T.IcosahedronGeometry(.5, 2).translate(0, .5, 0), chop: () => new T.ConeGeometry(.5, 1, 8).translate(0, .5, 0), doc };

export function dungMap(map) {
  const g = new T.Group(), M = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), c = new T.Color(), nhom = new Map(), vat = [];
  for (const k of map.khoi) {
    const key = k.h + (k.sang ? '*' : ''); if (!nhom.has(key)) nhom.set(key, []); nhom.get(key).push(k);
    if (!k.xuyen) {
      const a = k.x * Math.PI / 180, [x, y, z] = k.p, [w, h, d] = k.s;
      vat.push({ x, z, y0: y, y1: y + h, c: Math.cos(a), s: Math.sin(a), hw: w / 2, hd: d / 2, tron: k.h === 'hop' || k.h === 'doc' ? 0 : Math.min(w, d) / 2 * (k.h === 'tru' ? 1 : .7), doc: k.h === 'doc' });
    }
  }
  for (const [key, L] of nhom) {
    const sang = key.endsWith('*'), h = L[0].h;
    const mt = sang ? new T.MeshBasicMaterial({ toneMapped: false }) : new T.MeshStandardMaterial({ roughness: .85, flatShading: h === 'cau' || h === 'chop' });
    const o = new T.InstancedMesh(DUNG[h](), mt, L.length);
    L.forEach((k, i) => { q.setFromAxisAngle(Y, k.x * Math.PI / 180); M.compose(new T.Vector3(...k.p), q, new T.Vector3(...k.s)); o.setMatrixAt(i, M); o.setColorAt(i, c.set(k.m)); });
    o.castShadow = !sang; o.receiveShadow = true; o.computeBoundingSphere(); g.add(o);
  }
  const dat = new T.Mesh(new T.CylinderGeometry(map.nen.rong, map.nen.rong * .93, 3, 72), new T.MeshStandardMaterial({ color: map.nen.dat, roughness: .95 }));
  dat.position.y = -1.5; dat.receiveShadow = true; g.add(dat);
  return { g, vat, huy() { g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); g.removeFromParent(); } };
}

// Đi và nhảy trên map: người là một trụ đứng bán kính R. Trả về độ cao mặt đứng được.
const R = .32, BUOC = .42;
export function mat(vat, x, z, y) {
  let cao = 0;
  for (const k of vat) {
    const dx = x - k.x, dz = z - k.z, u = dx * k.c - dz * k.s, w = dx * k.s + dz * k.c;
    if (k.tron ? Math.hypot(u, w) > k.tron : Math.abs(u) > k.hw || Math.abs(w) > k.hd) continue;
    const t = k.doc ? k.y0 + (k.y1 - k.y0) * (u / k.hw + 1) / 2 : k.y1;
    if (t <= y + BUOC && t > cao) cao = t;
  }
  return cao;
}
export function chan(vat, x, z, y, cao) {
  for (const k of vat) {
    if (k.doc || k.y1 <= y + BUOC || k.y0 >= y + cao) continue;
    const dx = x - k.x, dz = z - k.z, u = dx * k.c - dz * k.s, w = dx * k.s + dz * k.c; let nu, nw;
    if (k.tron) { const r = Math.hypot(u, w) || .001, q = k.tron + R; if (r >= q) continue; nu = u / r * q; nw = w / r * q; }
    else {
      const a = k.hw + R - Math.abs(u), b = k.hd + R - Math.abs(w); if (a <= 0 || b <= 0) continue;
      nu = u; nw = w; if (a < b) nu += Math.sign(u || 1) * a; else nw += Math.sign(w || 1) * b;
    }
    x = k.x + nu * k.c + nw * k.s; z = k.z - nu * k.s + nw * k.c;
  }
  return [x, z];
}
