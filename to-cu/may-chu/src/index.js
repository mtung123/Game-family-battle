// Máy chủ tài khoản Tổ Cú: chạy trên Cloudflare Workers, lưu trong D1 (binding DB).
// Không giữ email, tên thật hay mật khẩu. Máy người chơi đã băm mật khẩu 300.000 vòng trước khi gửi;
// ở đây băm thêm một lần với muối riêng rồi mới lưu.
import { hoi } from './ai.js';
import { nhan, BANG_NHAN } from './nhan.js';
import { kho, BANG_KHO } from './kho-to.js';
import { tienTrinh, BANG_TT } from './tien-trinh.js';
const NHA = ['https://mtung123.github.io'];
const PHIEN = 180 * 864e5, TO_NHAT = 400000, SO_TK = 300;
const SAI_TK = 10, SAI_IP = 40, KHOA = 15 * 60e3, TAO_IP = 12;
const BANG = [
  'CREATE TABLE IF NOT EXISTS nguoi (id TEXT PRIMARY KEY, khoa TEXT UNIQUE NOT NULL, ten TEXT NOT NULL, muoi TEXT NOT NULL, bam TEXT NOT NULL, rev INTEGER NOT NULL, du_lieu TEXT NOT NULL, luc INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS phien (bam TEXT PRIMARY KEY, nguoi TEXT NOT NULL, het INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS dem (khoa TEXT PRIMARY KEY, so INTEGER NOT NULL, het INTEGER NOT NULL)',
  ...BANG_NHAN, ...BANG_KHO, ...BANG_TT,
];
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const bam = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const ngau = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const bang = (a, b) => { let k = a.length ^ b.length; for (let i = 0; i < a.length; i++) k |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length); return k === 0; };
export const tenSach = v => String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>&"\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
const khoaTen = t => t.toLocaleLowerCase('vi');
class Loi extends Error { constructor(ma, loi) { super(loi); this.ma = ma; } }

// đếm số lần theo khoá, tự hết hạn; trả về số sau khi cộng
const dem = async (db, k, han, them = 1) => (await db.prepare('INSERT INTO dem (khoa, so, het) VALUES (?1, ?2, ?3) ON CONFLICT(khoa) DO UPDATE SET so = CASE WHEN het < ?4 THEN ?2 ELSE so + ?2 END, het = CASE WHEN het < ?4 THEN ?3 ELSE het END RETURNING so').bind(k, them, Date.now() + han, Date.now()).first()).so;
async function moPhien(db, id) { const t = ngau(32); await db.prepare('INSERT INTO phien (bam, nguoi, het) VALUES (?, ?, ?)').bind(await bam(t), id, Date.now() + PHIEN).run(); return t; }
async function aiDo(db, rq) {
  const t = /^Bearer ([0-9a-f]{64})$/.exec(rq.headers.get('authorization') || '')?.[1]; if (!t) throw new Loi(401, 'chua-dang-nhap');
  const q = await db.prepare('SELECT n.id, n.ten, n.rev, n.du_lieu, p.bam AS phien FROM phien p JOIN nguoi n ON n.id = p.nguoi WHERE p.bam = ? AND p.het > ?').bind(await bam(t), Date.now()).first(); if (!q) throw new Loi(401, 'chua-dang-nhap'); return q;
}
const chuoi = d => { if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Loi(400, 'du-lieu'); const s = JSON.stringify(d); if (s.length > TO_NHAT) throw new Loi(413, 'qua-to'); return s; };
const matKhau = k => { if (typeof k !== 'string' || !/^[0-9a-f]{64}$/.test(k)) throw new Loi(400, 'mat-khau'); return k; };

async function xuLy(rq, env, duong) {
  const db = env.DB;
  const ip = await bam('ip' + (rq.headers.get('cf-connecting-ip') || '')), m = rq.method;
  let b = {}; if (m !== 'GET') { const s = await rq.text(); if (s.length > TO_NHAT + 2000) throw new Loi(413, 'qua-to'); try { b = JSON.parse(s || '{}'); } catch { throw new Loi(400, 'du-lieu'); } if (!b || typeof b !== 'object') throw new Loi(400, 'du-lieu'); }
  if (m === 'POST' && duong === '/tao') {
    const ten = tenSach(b.ten), k = matKhau(b.mk), d = chuoi(b.d); if (ten.length < 2) throw new Loi(400, 'ten');
    if (await db.prepare('SELECT 1 FROM nguoi WHERE khoa = ?').bind(khoaTen(ten)).first()) throw new Loi(409, 'trung-ten');
    if (await dem(db, 'tao' + ip, 864e5) > TAO_IP || (await db.prepare('SELECT COUNT(*) AS n FROM nguoi').first()).n >= SO_TK) throw new Loi(429, 'nhieu-qua');
    const id = ngau(8), muoi = ngau(16);
    const r = await db.prepare('INSERT INTO nguoi (id, khoa, ten, muoi, bam, rev, du_lieu, luc) VALUES (?, ?, ?, ?, ?, 1, ?, ?) ON CONFLICT DO NOTHING').bind(id, khoaTen(ten), ten, muoi, await bam(muoi + k), d, Date.now()).run(); if (!r.meta.changes) throw new Loi(409, 'trung-ten');
    return { the: await moPhien(db, id), ten, rev: 1, d: b.d };
  }
  if (m === 'POST' && duong === '/vao') {
    const kt = khoaTen(tenSach(b.ten)), k = matKhau(b.mk), a = 'saitk' + await bam(kt), c = 'saiip' + ip;
    // cộng trước khi so mật khẩu để gửi dồn dập cùng lúc cũng không lách được
    if (await dem(db, a, KHOA) > SAI_TK || await dem(db, c, KHOA) > SAI_IP) throw new Loi(429, 'thu-nhieu');
    const q = await db.prepare('SELECT * FROM nguoi WHERE khoa = ?').bind(kt).first(), h = await bam((q?.muoi || '') + k); if (!q || !bang(h, q.bam)) throw new Loi(403, 'sai');
    await db.batch([db.prepare('DELETE FROM dem WHERE khoa = ? OR het < ?').bind(a, Date.now()), db.prepare('UPDATE dem SET so = so - 1 WHERE khoa = ?').bind(c), db.prepare('DELETE FROM phien WHERE het < ?').bind(Date.now())]);
    return { the: await moPhien(db, q.id), ten: q.ten, rev: q.rev, d: JSON.parse(q.du_lieu) };
  }
  const q = await aiDo(db, rq);
  if (m === 'POST' && duong === '/ai') return hoi({ env, db, q, b, dem, Loi });
  if (m === 'POST' && duong.startsWith('/nhan/')) return nhan({ env, db, q, b, viec: duong.slice(6), dem, Loi });
  if (m === 'POST' && duong.startsWith('/kho/')) return kho({ env, db, q, b, viec: duong.slice(5), dem, Loi, ngau });
  if (m === 'POST' && duong.startsWith('/tt/')) return tienTrinh({ db, q, b, viec: duong.slice(4), dem, Loi });
  if (m === 'GET' && duong === '/toi') return { ten: q.ten, rev: q.rev, d: JSON.parse(q.du_lieu) };
  if (m === 'PUT' && duong === '/toi') {
    const d = chuoi(b.d); // chỉ ghi khi máy gửi đang cầm bản mới nhất; không thì trả bản mới để máy đó gộp lại
    const r = await db.prepare('UPDATE nguoi SET du_lieu = ?, rev = rev + 1, luc = ? WHERE id = ? AND rev = ?').bind(d, Date.now(), q.id, Number.isSafeInteger(b.rev) ? b.rev : -1).run();
    if (r.meta.changes) return { rev: b.rev + 1 }; const n = await db.prepare('SELECT rev, du_lieu FROM nguoi WHERE id = ?').bind(q.id).first(); return { lech: 1, rev: n.rev, d: JSON.parse(n.du_lieu) };
  }
  if (m === 'POST' && duong === '/doi-mat-khau') { const muoi = ngau(16); await db.batch([db.prepare('UPDATE nguoi SET muoi = ?, bam = ? WHERE id = ?').bind(muoi, await bam(muoi + matKhau(b.mk)), q.id), db.prepare('DELETE FROM phien WHERE nguoi = ? AND bam <> ?').bind(q.id, q.phien)]); return { ok: 1 }; }
  if (m === 'POST' && duong === '/ra') { await db.prepare('DELETE FROM phien WHERE bam = ?').bind(q.phien).run(); return { ok: 1 }; }
  throw new Loi(404, 'khong-co');
}
let sanSang = null;
export default { async fetch(rq, env) {
  const o = rq.headers.get('origin') || '', nha = [...NHA, ...(env.NHA_THEM || '').split(',').filter(Boolean)], h = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', vary: 'Origin', ...(nha.includes(o) ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, PUT', 'access-control-max-age': '86400' } : {}) };
  const tra = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: h }), duong = new URL(rq.url).pathname;
  if (rq.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (duong === '/') return tra({ tocu: 1, kho: !!env.DB });
  if (o && !nha.includes(o)) return tra({ loi: 'khac-nha' }, 403);
  try { await (sanSang ??= env.DB.batch(BANG.map(s => env.DB.prepare(s)))); return tra(await xuLy(rq, env, duong)); }
  catch (e) { if (e instanceof Loi) return tra({ loi: e.message }, e.ma); sanSang = null; console.error(e); return tra({ loi: 'may-chu' }, 500); }
},
// Tự thử AI: chỉ chạy khi chủ máy chủ đặt lịch cron, kết quả ghi vào bảng thu. Bình thường không có lịch nào.
async scheduled(ev, env) {
  const db = env.DB; await db.batch([...BANG, 'CREATE TABLE IF NOT EXISTS thu (luc INTEGER, kq TEXT)'].map(s => db.prepare(s))); let kq;
  try { kq = await hoi({ env: { ...env, AI_NGUOI: '*', AI_LUOT: 6 }, db, q: { id: 'thu', ten: 'thu' }, b: { viec: 'map', cau: 'rừng thông có người tuyết', du: { canh: 'dongco', nhe: 0, mon: [] } }, dem, Loi }); } catch (e) { kq = { loi: e.message, ro: e.ro }; }
  await db.prepare('INSERT INTO thu VALUES (?, ?)').bind(Date.now(), JSON.stringify(kq).slice(0, 20000)).run();
} };
