// Tiến trình trong từng trò (cấp tiệm bánh, súng, ải đã qua...) đi theo tài khoản. Máy chủ chỉ cất nguyên gói, không hiểu bên trong; js/tien-trinh.js lo phần ghép.
// Mỗi lần ghi phải nói đúng số bản đang cầm, nên máy cũ không đè được bản mới. Bản bị thay được cất lại: mỗi ngày một bản, và mọi lần người chơi chọn bỏ.
export const BANG_TT = [
  "CREATE TABLE IF NOT EXISTS tien_trinh (nguoi TEXT NOT NULL, tro TEXT NOT NULL, rev INTEGER NOT NULL, du_lieu TEXT NOT NULL, tom TEXT NOT NULL, dau TEXT NOT NULL, luc INTEGER NOT NULL, PRIMARY KEY (nguoi, tro))",
  "CREATE TABLE IF NOT EXISTS tien_trinh_cu (id INTEGER PRIMARY KEY AUTOINCREMENT, nguoi TEXT NOT NULL, tro TEXT NOT NULL, loai TEXT NOT NULL, du_lieu TEXT NOT NULL, tom TEXT NOT NULL, luc INTEGER NOT NULL, cat INTEGER NOT NULL)",
  'CREATE INDEX IF NOT EXISTS tien_trinh_cu_nguoi ON tien_trinh_cu (nguoi, tro, id)',
];
const TO = 300000, GIU = 6, SO_TRO = 20, GAN = 20 * 3600e3;
export async function tienTrinh({ db, q, b, viec, dem, Loi }) {
  const nay = Date.now();
  if (viec === 'xem') { const { results: L } = await db.prepare('SELECT tro, rev, tom, dau, luc FROM tien_trinh WHERE nguoi = ?').bind(q.id).all(); return { co: Object.fromEntries(L.map(x => [x.tro, { rev: x.rev, tom: x.tom, dau: x.dau, luc: x.luc }])) }; }
  if (viec === 'lay-cu') { const x = await db.prepare('SELECT tro, du_lieu, tom FROM tien_trinh_cu WHERE id = ? AND nguoi = ?').bind(Number(b.id) || 0, q.id).first(); if (!x) throw new Loi(404, 'khong-co'); return { tro: x.tro, tom: x.tom, d: JSON.parse(x.du_lieu) }; }
  if (viec === 'cu') return { cu: (await db.prepare('SELECT id, tro, tom, luc FROM tien_trinh_cu WHERE nguoi = ? ORDER BY id DESC LIMIT 100').bind(q.id).all()).results };
  const tro = b.tro; if (typeof tro !== 'string' || !/^[a-z-]{2,20}$/.test(tro)) throw new Loi(400, 'du-lieu');
  const lay = async () => { const x = await db.prepare('SELECT rev, du_lieu, tom, dau, luc FROM tien_trinh WHERE nguoi = ? AND tro = ?').bind(q.id, tro).first(); return x ? { rev: x.rev, tom: x.tom, dau: x.dau, luc: x.luc, d: JSON.parse(x.du_lieu) } : { rev: 0 }; };
  if (viec === 'lay') return lay();
  if (viec !== 'ghi' && viec !== 'cat') throw new Loi(404, 'khong-co');
  if (await dem(db, 'tt' + q.id, 6e4) > 40) throw new Loi(429, 'cham-thoi');
  const d = b.d, tom = String(b.tom ?? '').slice(0, 80); if (!d || typeof d !== 'object' || Array.isArray(d) || Object.values(d).some(v => typeof v !== 'string')) throw new Loi(400, 'du-lieu'); const s = JSON.stringify(d); if (s.length > TO) throw new Loi(413, 'qua-to');
  const don = loai => db.prepare('DELETE FROM tien_trinh_cu WHERE nguoi = ?1 AND tro = ?2 AND loai = ?3 AND id NOT IN (SELECT id FROM tien_trinh_cu WHERE nguoi = ?1 AND tro = ?2 AND loai = ?3 ORDER BY id DESC LIMIT ?4)').bind(q.id, tro, loai, GIU);
  if (viec === 'cat') { await db.batch([db.prepare("INSERT INTO tien_trinh_cu (nguoi, tro, loai, du_lieu, tom, luc, cat) VALUES (?1, ?2, 'chon', ?3, ?4, ?5, ?5)").bind(q.id, tro, s, tom, nay), don('chon')]); return { ok: 1 }; }
  const rev = Number.isSafeInteger(b.rev) ? b.rev : -1, dau = String(b.dau ?? '').slice(0, 16), loai = b.chon ? 'chon' : 'ngay';
  if (rev === 0) {
    if ((await db.prepare('SELECT COUNT(*) AS n FROM tien_trinh WHERE nguoi = ?').bind(q.id).first()).n >= SO_TRO) throw new Loi(409, 'kho-day');
    const r = await db.prepare('INSERT INTO tien_trinh (nguoi, tro, rev, du_lieu, tom, dau, luc) VALUES (?, ?, 1, ?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(q.id, tro, s, tom, dau, nay).run(); return r.meta.changes ? { rev: 1 } : { lech: 1 };
  }
  // cất bản cũ và ghi bản mới trong cùng một gói lệnh: hoặc được cả hai, hoặc không có gì đổi
  const [, r] = await db.batch([
    db.prepare("INSERT INTO tien_trinh_cu (nguoi, tro, loai, du_lieu, tom, luc, cat) SELECT nguoi, tro, ?4, du_lieu, tom, luc, ?5 FROM tien_trinh WHERE nguoi = ?1 AND tro = ?2 AND rev = ?3 AND (?4 = 'chon' OR NOT EXISTS (SELECT 1 FROM tien_trinh_cu WHERE nguoi = ?1 AND tro = ?2 AND loai = 'ngay' AND cat > ?6))").bind(q.id, tro, rev, loai, nay, nay - GAN),
    db.prepare('UPDATE tien_trinh SET rev = rev + 1, du_lieu = ?, tom = ?, dau = ?, luc = ? WHERE nguoi = ? AND tro = ? AND rev = ?').bind(s, tom, dau, nay, q.id, tro, rev), don(loai),
  ]);
  return r.meta.changes ? { rev: rev + 1 } : { lech: 1 };
}
