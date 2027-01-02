// Kho của tổ: game và món đồ tự ghép mà các bạn đưa lên cho nhau. Chỉ ai được nhắn tin trong tổ mới vào được (xem nhan.js).
import { loc } from './loc.js';
import { thuoc } from './nhan.js';
export const BANG_KHO = [
  "CREATE TABLE IF NOT EXISTS to_kho (id TEXT PRIMARY KEY, ma TEXT NOT NULL, nguoi TEXT NOT NULL, loai TEXT NOT NULL, goc TEXT NOT NULL, ten TEXT NOT NULL, bia TEXT NOT NULL, du_lieu TEXT NOT NULL, cho TEXT NOT NULL DEFAULT '', luc INTEGER NOT NULL, UNIQUE (ma, nguoi, loai, goc, cho))",
  'CREATE INDEX IF NOT EXISTS to_kho_ma ON to_kho (ma, loai, luc)',
  "CREATE TABLE IF NOT EXISTS to_tim (mon TEXT NOT NULL, nguoi TEXT NOT NULL, tim INTEGER NOT NULL DEFAULT 0, khen INTEGER NOT NULL DEFAULT -1, PRIMARY KEY (mon, nguoi))",
];
const TO = { game: 250000, do: 60000 }, MOI = { game: 20, do: 60 }, SO_KHEN = 6, BIA = /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/;
// lọc mọi chữ người chơi gõ trong dữ liệu; bỏ qua mã số, màu, ảnh
const HIEN = new Set(['ten', 'chu', 'noi', 'loi', 'ta', 'tac']);
function locSau(v, k = '', sau = 0) {
  if (sau > 20) return null; if (typeof v === 'string') return HIEN.has(k) || !/^[\w#:.,-]*$/.test(v) && !BIA.test(v) ? loc(v).chu : v;
  if (Array.isArray(v)) return v.map(x => locSau(x, k, sau + 1)); if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([a, x]) => [a, locSau(x, a, sau + 1)])); return v;
}
export async function kho({ env, db, q, b, viec, dem, Loi, ngau }) {
  const { ma, ql } = await thuoc({ env, db, q, b, Loi }), nay = Date.now(), loai = Object.hasOwn(TO, String(b.loai)) ? b.loai : '';
  const CHAN = '(SELECT 1 FROM nhan_chan c WHERE (c.nguoi = ?2 AND c.bi = k.nguoi) OR (c.nguoi = k.nguoi AND c.bi = ?2))';
  const lay = async () => { const x = await db.prepare(`SELECT k.* FROM to_kho k WHERE k.id = ?1 AND k.ma = ?3 AND (?4 = 1 OR (k.cho IN ('', ?2) OR k.nguoi = ?2) AND NOT EXISTS ${CHAN})`).bind(String(b.id), q.id, ma, ql ? 1 : 0).first(); if (!x) throw new Loi(404, 'khong-co'); return x; };
  const nhanh = async () => { if (await dem(db, 'kho' + q.id, 6e4) > 30) throw new Loi(429, 'cham-thoi'); };
  if (viec === 'lay') { const x = await lay(); return { id: x.id, ten: x.ten, luc: x.luc, d: JSON.parse(x.du_lieu) }; }
  if (viec === 'dua') {
    await nhanh(); if (!loai || typeof b.goc !== 'string' || !/^[\w-]{1,40}$/.test(b.goc) || !b.d || typeof b.d !== 'object') throw new Loi(400, 'du-lieu');
    const ten = loc(String(b.ten ?? '').slice(0, 200)).chu.slice(0, 40), d = JSON.stringify(locSau(b.d)), bia = typeof b.bia === 'string' && b.bia.length <= 12000 && BIA.test(b.bia) ? b.bia : ''; if (!ten) throw new Loi(400, 'trong'); if (d.length > TO[loai]) throw new Loi(413, 'qua-to');
    let cho = ''; if (b.cho) { cho = (await db.prepare('SELECT n.id FROM nguoi n JOIN nhan_nguoi v ON v.nguoi = n.id WHERE n.khoa = ?1 AND v.trang = 1 AND v.ma = ?2 AND n.id <> ?3 AND NOT EXISTS (SELECT 1 FROM nhan_chan c WHERE (c.nguoi = n.id AND c.bi = ?3) OR (c.nguoi = ?3 AND c.bi = n.id))').bind(String(b.cho).normalize('NFC').toLocaleLowerCase('vi'), ma, q.id).first())?.id; if (!cho) throw new Loi(404, 'khong-thay-ban'); }
    const co = await db.prepare('SELECT COUNT(*) AS n, MAX(CASE WHEN ma = ?3 AND goc = ?4 AND cho = ?5 THEN id END) AS cu FROM to_kho WHERE nguoi = ?1 AND loai = ?2').bind(q.id, loai, ma, b.goc, cho).first(); if (!co.cu && co.n >= MOI[loai]) throw new Loi(409, 'kho-day');
    const r = await db.prepare('INSERT INTO to_kho (id, ma, nguoi, loai, goc, ten, bia, du_lieu, cho, luc) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (ma, nguoi, loai, goc, cho) DO UPDATE SET ten = excluded.ten, bia = excluded.bia, du_lieu = excluded.du_lieu, luc = excluded.luc RETURNING id').bind(ngau(8), ma, q.id, loai, b.goc, ten, bia, d, cho, nay).first(); return { id: r.id, ten };
  }
  if (viec === 'bo') { const x = ql ? await db.prepare('SELECT id, nguoi, cho FROM to_kho WHERE id = ?').bind(String(b.id)).first() : await lay(); if (!x || !ql && x.nguoi !== q.id && x.cho !== q.id) throw new Loi(404, 'khong-co'); await db.batch([db.prepare('DELETE FROM to_kho WHERE id = ?').bind(x.id), db.prepare('DELETE FROM to_tim WHERE mon = ?').bind(x.id)]); return { ok: 1 }; }
  if (viec === 'tim' || viec === 'khen') {
    await nhanh(); const x = await lay(); if (x.nguoi === q.id) throw new Loi(400, 'cua-minh'); const cot = viec, v = viec === 'tim' ? b.on ? 1 : 0 : Number.isInteger(b.k) && b.k >= 0 && b.k < SO_KHEN ? b.k : -1;
    await db.prepare(`INSERT INTO to_tim (mon, nguoi, ${cot}) VALUES (?1, ?2, ?3) ON CONFLICT (mon, nguoi) DO UPDATE SET ${cot} = ?3`).bind(x.id, q.id, v).run();
  } else if (viec !== 'ds') throw new Loi(404, 'khong-co');
  if (!loai) return { ok: 1 };
  // quản lý thấy cả món gửi riêng và món của người mình đã chặn, để xem lại được như tin nhắn
  const L = (await db.prepare(`SELECT k.id, k.nguoi, n.ten AS tac, k.goc, k.ten, k.bia, k.cho, k.luc, (SELECT COUNT(*) FROM to_tim t WHERE t.mon = k.id AND t.tim = 1) AS tim, (SELECT group_concat(t.khen) FROM to_tim t WHERE t.mon = k.id AND t.khen >= 0) AS khen, (SELECT t.tim FROM to_tim t WHERE t.mon = k.id AND t.nguoi = ?2) AS minh FROM to_kho k JOIN nguoi n ON n.id = k.nguoi WHERE k.ma = ?1 AND k.loai = ?3 AND (?4 = 1 OR (k.cho IN ('', ?2) OR k.nguoi = ?2) AND NOT EXISTS ${CHAN}) ORDER BY k.luc DESC LIMIT 60`).bind(ma, q.id, loai, ql ? 1 : 0).all()).results;
  return { ds: L.map(x => { const k = Array(SO_KHEN).fill(0); for (const i of String(x.khen ?? '').split(',')) if (i !== '' && k[i] !== undefined) k[i]++; return { id: x.id, tac: x.tac, ten: x.ten, bia: x.bia, luc: x.luc, tim: x.tim, khen: k, ...(x.minh ? { minh: 1 } : {}), ...(x.nguoi === q.id ? { cua: 1, goc: x.goc } : {}), ...(x.cho ? { tang: 1 } : {}) }; }), ...(ql ? { ql: 1 } : {}) };
}
