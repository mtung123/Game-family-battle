// POST /kho-do: kho đồ của tổ, chứa các món người chơi tự ghép trong Xưởng (xuong/mon-ghep.js).
//   { viec: 'xem' } → { mon: [{ id, ten, tac, do, cua }] }   cua: 1 nếu do chính mình đưa lên
//   { viec: 'dua', mon } → { id }    { viec: 'bo', id } → { ok }   chỉ người đưa lên mới bỏ được
// Tổ lấy từ bản lưu của người đăng nhập, không nhận từ máy gửi. Máy nhận luôn làm sạch lại món bằng sachMonGhep trước khi dùng.
import { loc } from './loc.js'; // tên món cả tổ đọc được nên lọc như tin nhắn
export const BANG_KHO = ['CREATE TABLE IF NOT EXISTS kho_do (nha TEXT NOT NULL, id TEXT NOT NULL, nguoi TEXT NOT NULL, ten TEXT NOT NULL, tac TEXT NOT NULL, mon TEXT NOT NULL, luc INTEGER NOT NULL, PRIMARY KEY (nha, id))'];
const MOI_NGUOI = 40, CA_TO = 200, NGAY = 864e5, TO = 9000;
const chu = (v, n) => String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>&"\u200b-\u200f\u2028-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const so = v => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1000;
// chỉ giữ đúng các trường của một món: mã, số, màu
function sach(o) {
  if (!o || typeof o !== 'object' || typeof o.d !== 'string' || !/^[a-z]{1,16}$/.test(o.d)) return null; const r = { d: o.d };
  for (const k of ['x', 'y', 'z', 't', 'r', 'q', 'v', 'k']) if (so(o[k])) r[k] = o[k]; if (typeof o.m === 'string' && /^#[0-9a-f]{6}$/i.test(o.m)) r.m = o.m; if (Array.isArray(o.s) && o.s.length === 3 && o.s.every(so)) r.s = o.s; return r;
}
export async function khoDo({ db, q, b, dem, Loi }) {
  const nha = JSON.parse(q.du_lieu).to; if (typeof nha !== 'string' || !/^[A-Z0-9]{8}$/.test(nha)) throw new Loi(403, 'chua-co-to');
  if (b.viec === 'xem') { const { results: L } = await db.prepare('SELECT id, nguoi, ten, tac, mon FROM kho_do WHERE nha = ? ORDER BY luc DESC LIMIT ?').bind(nha, CA_TO).all(); return { mon: L.map(x => ({ id: x.id, ten: x.ten, tac: x.tac, do: JSON.parse(x.mon), cua: x.nguoi === q.id ? 1 : 0 })) }; }
  if (b.viec === 'bo') { await db.prepare('DELETE FROM kho_do WHERE nha = ? AND id = ? AND nguoi = ?').bind(nha, String(b.id), q.id).run(); return { ok: 1 }; }
  if (b.viec !== 'dua') throw new Loi(400, 'du-lieu');
  const L = (Array.isArray(b.mon?.do) ? b.mon.do : []).slice(0, 40).map(sach).filter(Boolean), s = JSON.stringify(L), id = b.mon?.id; if (!L.length || s.length > TO || typeof id !== 'string' || !/^[a-z0-9]{6,20}$/.test(id)) throw new Loi(400, 'du-lieu');
  if (await dem(db, 'khodo' + q.id, NGAY) > 60) throw new Loi(429, 'nhieu-qua');
  // đưa lại món cũ của mình thì thay bản mới; còn chỗ mới thêm được. Gộp một lệnh để hai máy bấm cùng lúc không vượt mức
  const r = await db.prepare('INSERT INTO kho_do (nha, id, nguoi, ten, tac, mon, luc) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 WHERE EXISTS (SELECT 1 FROM kho_do WHERE nha = ?1 AND id = ?2) OR ((SELECT COUNT(*) FROM kho_do WHERE nha = ?1) < ?8 AND (SELECT COUNT(*) FROM kho_do WHERE nha = ?1 AND nguoi = ?3) < ?9) ON CONFLICT(nha, id) DO UPDATE SET ten = ?4, tac = ?5, mon = ?6, luc = ?7 WHERE nguoi = ?3')
    .bind(nha, id, q.id, chu(loc(chu(b.mon.ten, 24)).chu, 24) || 'Món tự ghép', q.ten, s, Date.now(), CA_TO, MOI_NGUOI).run();
  if (!r.meta.changes) throw new Loi(409, 'day'); return { id };
}
