// Nhắn tin trong tổ. Quyền, lọc, chặn và hạn lưu đều kiểm ở đây, máy người chơi chỉ hiển thị.
// Mã tổ có thể bị lộ nên có mã chưa đủ: tài khoản phải được người quản lý (biến QUAN_LY, biệt danh cách nhau bằng dấu phẩy) cho vào một lần.
// Để trống QUAN_LY thì không ai duyệt được, tức là không ai nhắn được.
import { loc } from './loc.js';
export const HAN = 30 * 864e5; // tin tự xoá sau 30 ngày
const PHUT = 60e3, NGAY = 864e5;
export const BANG_NHAN = [
  'CREATE TABLE IF NOT EXISTS nhan_nguoi (nguoi TEXT PRIMARY KEY, ma TEXT NOT NULL, trang INTEGER NOT NULL, vao INTEGER NOT NULL, xin INTEGER NOT NULL)', // trang: 0 chờ, 1 được nhắn, 2 không cho
  'CREATE TABLE IF NOT EXISTS nhan_tin (id INTEGER PRIMARY KEY AUTOINCREMENT, ma TEXT NOT NULL, nguoi TEXT NOT NULL, loai TEXT NOT NULL, chu TEXT NOT NULL, luc INTEGER NOT NULL, bao INTEGER NOT NULL DEFAULT 0)',
  'CREATE INDEX IF NOT EXISTS nhan_tin_ma ON nhan_tin (ma, id)', 'CREATE INDEX IF NOT EXISTS nhan_tin_luc ON nhan_tin (luc)', 'CREATE INDEX IF NOT EXISTS nhan_tin_bao ON nhan_tin (bao) WHERE bao > 0',
  'CREATE TABLE IF NOT EXISTS nhan_ban (ma TEXT PRIMARY KEY, so INTEGER NOT NULL)', // số này tăng mỗi khi tin trong tổ đổi, để máy người chơi khỏi tải lại khi không có gì mới
  'CREATE TABLE IF NOT EXISTS nhan_chan (nguoi TEXT NOT NULL, bi TEXT NOT NULL, PRIMARY KEY (nguoi, bi))',
  'CREATE TABLE IF NOT EXISTS nhan_bao (tin INTEGER NOT NULL, nguoi TEXT NOT NULL, luc INTEGER NOT NULL, PRIMARY KEY (tin, nguoi))',
];
export const DAN = ['chao', 'cuoi', 'yeu', 'khoc', 'ngu', 'ngau', 'hay', 'giat', 'mung', 'doi', 'choi', 'loi'];
const maTo = v => /^[A-HJ-NP-Z2-9]{8}$/.test(v) ? v : '', so = v => Number.isSafeInteger(v) && v > 0 ? v : 0, thuong = s => s.normalize('NFC').toLocaleLowerCase('vi');

const laQl = (env, ten) => String(env.QUAN_LY || '').split(',').map(s => thuong(s.trim())).filter(Boolean).includes(thuong(ten));
// dùng cho kho của tổ: người gọi phải đang được nhắn tin trong đúng tổ này
export async function thuoc({ env, db, q, b, Loi }) { const ma = maTo(b.ma), t = ma && await db.prepare('SELECT ma, trang FROM nhan_nguoi WHERE nguoi = ?').bind(q.id).first(); if (!t || t.trang !== 1 || t.ma !== ma) throw new Loi(403, 'cho'); return { ma, ql: laQl(env, q.ten) }; }

export async function nhan({ env, db, q, b, viec, dem, Loi }) {
  const nay = Date.now(), ql = laQl(env, q.ten);
  const tang = ma => db.prepare('INSERT INTO nhan_ban (ma, so) VALUES (?, 1) ON CONFLICT(ma) DO UPDATE SET so = so + 1').bind(ma);
  const don = () => db.batch([db.prepare('DELETE FROM nhan_bao WHERE luc < ?').bind(nay - HAN), db.prepare('DELETE FROM nhan_tin WHERE luc < ?').bind(nay - HAN)]);
  if (viec === 'quan-ly') { if (!ql) throw new Loi(403, 'khong-quyen'); return quanLy(); }

  const ma = maTo(b.ma); if (!ma) throw new Loi(400, 'ma-to');
  let t = await db.prepare('SELECT ma, trang, vao FROM nhan_nguoi WHERE nguoi = ?').bind(q.id).first();
  if (viec === 'xin' && !t || ql && t?.trang !== 1) {
    await db.prepare('INSERT INTO nhan_nguoi (nguoi, ma, trang, vao, xin) VALUES (?1, ?2, ?3, ?4, ?4) ON CONFLICT(nguoi) DO UPDATE SET trang = MAX(?3, CASE WHEN ?3 = 1 THEN 0 ELSE trang END)').bind(q.id, ma, ql ? 1 : 0, nay).run(); t = { ma, trang: ql ? 1 : 0, vao: nay };
  }
  if (!t) return { quyen: 'chua' }; if (t.trang === 2) return { quyen: 'khong' };
  if (t.ma !== ma) { // sang tổ khác: chỉ thấy tin gửi từ lúc này, không đọc được chuyện cũ
    if (await dem(db, 'doito' + q.id, NGAY) > 20) throw new Loi(429, 'cham-thoi'); await db.prepare('UPDATE nhan_nguoi SET ma = ?, vao = ? WHERE nguoi = ?').bind(ma, nay, q.id).run(); t = { ...t, ma, vao: nay };
  }
  if (t.trang !== 1) return { quyen: 'cho' };

  const layTin = id => db.prepare('SELECT id, nguoi FROM nhan_tin WHERE id = ? AND ma = ? AND luc >= ?').bind(so(id), ma, Math.max(t.vao, nay - HAN)).first();
  let moi = false;
  if (viec === 'gui') {
    if (await dem(db, 'nhanh' + q.id, 15e3) > 6 || await dem(db, 'nhang' + q.id, NGAY) > 400) throw new Loi(429, 'cham-thoi');
    let loai, chu;
    if (b.loai === 'dan') { if (!DAN.includes(b.chu)) throw new Loi(400, 'du-lieu'); loai = 'dan'; chu = b.chu; }
    else if (b.loai === 'ru') { if (typeof b.chu !== 'string' || !/^\d{4}:[a-z-]{0,20}$/.test(b.chu)) throw new Loi(400, 'du-lieu'); loai = 'ru'; chu = b.chu; }
    else {
      if (typeof b.chu !== 'string' || b.chu.length > 2000) throw new Loi(400, 'du-lieu');
      const truoc = (await db.prepare("SELECT chu FROM nhan_tin WHERE ma = ? AND nguoi = ? AND loai = 'chu' AND luc > ? ORDER BY id DESC LIMIT 8").bind(ma, q.id, nay - 5 * PHUT).all()).results.map(x => x.chu);
      loai = 'chu'; chu = loc(b.chu, truoc).chu; if (!chu) throw new Loi(400, 'trong');
    }
    await db.batch([db.prepare('INSERT INTO nhan_tin (ma, nguoi, loai, chu, luc) VALUES (?, ?, ?, ?, ?)').bind(ma, q.id, loai, chu, nay), tang(ma)]); await don();
  } else if (viec === 'bao') {
    if (await dem(db, 'bao' + q.id, NGAY) > 50) throw new Loi(429, 'cham-thoi'); const x = await layTin(b.tin); if (!x || x.nguoi === q.id) throw new Loi(404, 'khong-co');
    const r = await db.prepare('INSERT INTO nhan_bao (tin, nguoi, luc) VALUES (?, ?, ?) ON CONFLICT DO NOTHING').bind(x.id, q.id, nay).run(); if (r.meta.changes) await db.prepare('UPDATE nhan_tin SET bao = bao + 1 WHERE id = ?').bind(x.id).run(); return { ok: 1 };
  } else if (viec === 'chan') {
    const x = await layTin(b.tin); if (!x || x.nguoi === q.id) throw new Loi(404, 'khong-co'); const ten = (await db.prepare('SELECT ten FROM nguoi WHERE id = ?').bind(x.nguoi).first())?.ten || '';
    if (laQl(env, ten)) throw new Loi(400, 'khong-chan');
    await db.batch([db.prepare('INSERT INTO nhan_chan (nguoi, bi) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(q.id, x.nguoi), tang(ma)]); moi = true;
  } else if (viec === 'bo-chan') { if (typeof b.ai !== 'string') throw new Loi(400, 'du-lieu'); await db.batch([db.prepare('DELETE FROM nhan_chan WHERE nguoi = ? AND bi = ?').bind(q.id, b.ai), tang(ma)]); moi = true; }
  else if (viec !== 'xem' && viec !== 'xin') throw new Loi(404, 'khong-co');

  const ban = (await db.prepare('SELECT so FROM nhan_ban WHERE ma = ?').bind(ma).first())?.so || 0, ra = { quyen: 'duoc', ban };
  if (ql) { ra.ql = 1; const d = await db.prepare('SELECT (SELECT COUNT(*) FROM nhan_nguoi WHERE trang = 0) AS a, (SELECT COUNT(*) FROM nhan_tin WHERE bao > 0) AS b').first(); ra.viec = d.a + d.b; }
  if (!moi && b.ban === ban) return ra; if (!b.ban) await don();
  const [T, C] = await db.batch([
    db.prepare('SELECT t.id, t.nguoi, n.ten, t.loai, t.chu, t.luc FROM nhan_tin t JOIN nguoi n ON n.id = t.nguoi WHERE t.ma = ?1 AND t.luc >= ?2 AND NOT EXISTS (SELECT 1 FROM nhan_chan c WHERE (c.nguoi = ?3 AND c.bi = t.nguoi) OR (c.nguoi = t.nguoi AND c.bi = ?3)) ORDER BY t.id DESC LIMIT 60').bind(ma, Math.max(t.vao, nay - HAN), q.id),
    db.prepare('SELECT c.bi AS ai, n.ten FROM nhan_chan c JOIN nguoi n ON n.id = c.bi WHERE c.nguoi = ?').bind(q.id),
  ]);
  ra.tin = T.results.reverse().map(x => ({ id: x.id, ten: x.ten, loai: x.loai, chu: x.chu, luc: x.luc, ...(x.nguoi === q.id ? { toi: 1 } : {}) })); ra.chan = C.results; return ra;

  // ---- người quản lý: cho vào, xem lại, xoá ----
  async function quanLy() {
    if (b.lam === 'trang') {
      if (![1, 2].includes(b.trang) || typeof b.ai !== 'string' || b.ai === q.id) throw new Loi(400, 'du-lieu');
      await db.prepare('UPDATE nhan_nguoi SET trang = ?1, vao = CASE WHEN trang = 1 THEN vao ELSE ?2 END WHERE nguoi = ?3').bind(b.trang, nay, b.ai).run();
    } else if (b.lam === 'xoa') {
      const x = await db.prepare('SELECT id, ma FROM nhan_tin WHERE id = ?').bind(so(b.tin)).first(); if (x) await db.batch([db.prepare('DELETE FROM nhan_tin WHERE id = ?').bind(x.id), db.prepare('DELETE FROM nhan_bao WHERE tin = ?').bind(x.id), tang(x.ma)]);
    } else if (b.lam === 'giu') await db.prepare('UPDATE nhan_tin SET bao = 0 WHERE id = ?').bind(so(b.tin)).run();
    else if (b.lam) throw new Loi(400, 'du-lieu');
    await don(); const truoc = so(b.truoc) || Number.MAX_SAFE_INTEGER, cot = 'SELECT t.id, t.ma, n.ten, t.loai, t.chu, t.luc, t.bao FROM nhan_tin t JOIN nguoi n ON n.id = t.nguoi';
    const [N, B, T] = await db.batch([
      db.prepare('SELECT v.nguoi AS ai, n.ten, v.ma, v.trang, v.xin FROM nhan_nguoi v JOIN nguoi n ON n.id = v.nguoi WHERE v.nguoi <> ? ORDER BY v.trang, v.xin DESC LIMIT 300').bind(q.id),
      db.prepare(cot + ' WHERE t.bao > 0 ORDER BY t.id DESC LIMIT 50'), db.prepare(cot + ' WHERE t.id < ? ORDER BY t.id DESC LIMIT 50').bind(truoc),
    ]);
    return { nguoi: N.results, bao: B.results, tin: T.results, con: T.results.length === 50 };
  }
}
