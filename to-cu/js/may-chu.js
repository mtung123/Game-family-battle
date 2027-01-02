// Tài khoản trên mạng: biệt danh và mật khẩu, máy nào đăng nhập cũng có đủ nhân vật, đồ, xu, map.
// Để MAY_CHU trống thì Tổ Cú chỉ lưu trên máy như cũ. Mã máy chủ ở thư mục may-chu/.
import * as HS from './ho-so.js';
import { DO } from '../nv/doi.js';
const MAY_CHU = 'https://to-cu.to-cu.workers.dev';
const U = window.TOCU_MAYCHU ?? MAY_CHU, KHOA = 'tocu-mc';
export const CO = !!U;
// so[id] = { the: thẻ đăng nhập, rev: số bản, goc: bản khớp với máy chủ lần cuối, lan: dấu các lần ghi, cho: lần ghi chưa chắc đã tới }
let nho = {}; const doc = () => { try { return JSON.parse(localStorage.getItem(KHOA) || 'null') || nho; } catch { return nho; } };
const ghi = (id, o) => { const s = doc(); if (o && !s[id] && !o.the) return; if (o) s[id] = { ...s[id], ...o }; else delete s[id]; nho = s; try { localStorage.setItem(KHOA, JSON.stringify(s)); } catch { /* máy không cho lưu */ } };
export const noi = { doi: () => {}, loi: '' };
export const trangThai = id => { const m = doc()[id]; return !m ? '' : m.het ? 'het' : noi.loi ? 'mang' : 'on'; };

const CHU = { 'trung-ten': 'Biệt danh này có người dùng rồi. Bạn chọn tên khác nhé.', sai: 'Biệt danh hoặc mật khẩu chưa đúng.', 'thu-nhieu': 'Thử sai nhiều lần quá. Đợi 15 phút rồi thử lại nhé.', 'nhieu-qua': 'Hôm nay tạo nhiều tài khoản quá rồi. Mai thử lại nhé.', 'qua-to': 'Kho map đầy quá nên chưa lưu được. Bạn xoá bớt map nhé.', ten: 'Biệt danh cần ít nhất 2 chữ.', 'mk-ngan': 'Mật khẩu cần ít nhất 6 ký tự.', mang: 'Chưa nối được mạng. Bạn thử lại nhé.' };
Object.assign(CHU, { 'cham-thoi': 'Nhắn nhanh quá. Nghỉ một chút rồi nhắn tiếp nhé.', 'khong-chan': 'Không chặn được người lớn quản lý Tổ Cú.', 'khong-quyen': 'Chỉ người quản lý Tổ Cú xem được phần này.', cho: 'Phần này dùng được sau khi bạn được cho vào nhắn tin trong tổ. Bấm Nhắn tin để xin vào nhé.', 'kho-day': 'Bạn đưa lên nhiều quá rồi. Gỡ bớt một món nhé.', 'khong-thay-ban': 'Chưa thấy bạn này trong tổ.', 'khong-co': 'Món này không còn nữa.', 'dang-choi': 'Máy này đang mở một game ở thẻ khác. Đóng thẻ đó rồi thử lại nhé.', 'vua-doi': 'Máy khác vừa lưu thêm. Bạn mở lại game nhé.', 'hai-ban': 'Có game đang có hai bản khác nhau. Mở game đó chọn một bản rồi hãy đăng xuất nhé.', 'chua-dang-nhap': 'Bạn cần đăng nhập lại trong Tài khoản.' });
export const chuLoi = e => CHU[e?.message] || 'Chưa làm được. Bạn thử lại sau nhé.';
async function goi(m, d, b, the) {
  let r, j; const body = b && JSON.stringify(b);
  try { r = await fetch(U + d, { method: m, body, keepalive: !!body && body.length < 20000, signal: AbortSignal.timeout?.(15000), headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(the ? { authorization: 'Bearer ' + the } : {}) } }); j = await r.json(); } catch { throw new Error('mang'); }
  if (!r.ok) throw new Error(j.loi || 'mang'); return j;
}
export const nhanTin = (viec, b) => goi('POST', '/nhan/' + viec, b, doc()[HS.toi()?.id]?.the); // js/nhan.js dùng
export const kho = (viec, b) => goi('POST', '/kho/' + viec, { ma: HS.toi()?.to, ...b }, doc()[HS.toi()?.id]?.the); // kho của tổ: loai 'game' (js/game-to.js) hoặc 'do' (Xưởng)
export const dangNhap = id => { const m = CO && doc()[id]; return !!m && !m.het; };
export const tienTrinh = (id, viec, b) => goi('POST', '/tt/' + viec, b, doc()[id]?.the); // js/tien-trinh.js dùng
// mật khẩu không rời khỏi máy: chỉ gửi bản băm, máy chủ băm thêm lần nữa
async function bam(ten, mk) {
  mk = mk.normalize('NFC'); if (mk.length < 6) throw new Error('mk-ngan'); const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(mk), 'PBKDF2', false, ['deriveBits']);
  return [...new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 300000, salt: e.encode('tocu1|' + HS.tenSach(ten).toLocaleLowerCase('vi')) }, k, 256))].map(x => x.toString(16).padStart(2, '0')).join('');
}
export async function taoTk(h, mk) { if (h.ten.length < 2) throw new Error('ten'); const r = await goi('POST', '/tao', { ten: h.ten, mk: await bam(h.ten, mk), d: h }); ghi(h.id, { the: r.the, rev: r.rev, goc: h, lan: [], cho: null, het: 0 }); noi.loi = ''; }
export async function vaoTk(ten, mk) {
  const r = await goi('POST', '/vao', { ten, mk: await bam(ten, mk) }), h = HS.sachHo(r.d); if (!h) throw new Error('hong');
  const cu = doc()[h.id], co = HS.lay(h.id); noi.loi = '';
  if (cu && co) ghi(h.id, { the: r.the, het: 0 }); // máy này còn phần chưa gửi: giữ lại để gộp
  else { HS.dat(h); ghi(h.id, { the: r.the, rev: r.rev, goc: h, lan: r.d.lan || [], cho: null, het: 0 }); }
  await dongBo(h.id); return h.id;
}
export async function doiMk(id, mk) { const h = HS.lay(id); await goi('POST', '/doi-mat-khau', { mk: await bam(h.ten, mk) }, doc()[id].the); }
export async function raTk(id) { if (!await dongBo(id)) throw new Error('mang'); await goi('POST', '/ra', {}, doc()[id].the).catch(() => {}); ghi(id, null); HS.xoa(id); }

// gộp hai máy cùng chơi: lấy bản trên mạng rồi cộng thêm phần máy này đã thay đổi kể từ bản gốc
const gio = s => { const [a, b, c] = String(s).split('-').map(Number); return a * 1e4 + b * 100 + c || 0; }, giong = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function gop(goc, ta, mang) {
  const m = structuredClone(mang); m.xu += ta.xu - goc.xu;
  for (const k of ta.tui) if (!goc.tui.includes(k)) { if (m.tui.includes(k)) m.xu += DO[k].xu; else m.tui.push(k); } // hai máy cùng mua một món thì trả lại một lần tiền
  m.xu = Math.max(0, m.xu); if (!giong(goc.nv, ta.nv)) m.nv = ta.nv; if (goc.to !== ta.to) m.to = ta.to; if (!giong(goc.gan, ta.gan)) m.gan = ta.gan;
  const co = (L, x) => L.some(y => y.id === x.id); m.map = [...m.map.filter(x => !co(goc.map, x) || co(ta.map, x)), ...ta.map.filter(x => !co(goc.map, x) && !co(m.map, x))].slice(-30);
  const gm = goc.mon || [], tm = ta.mon || []; m.mon = [...tm.filter(x => !co(gm, x) && !co(m.mon || [], x)), ...(m.mon || []).filter(x => !co(gm, x) || co(tm, x)).map(x => { const t = tm.find(y => y.id === x.id), g = gm.find(y => y.id === x.id); return t && g && !giong(t, g) ? t : x; })].slice(0, 40); // món tự ghép
  const a = gio(ta.nhan.ngay), b = gio(m.nhan.ngay); if (a > b) m.nhan = ta.nhan; else if (a === b) for (const [k, v] of Object.entries(ta.nhan.tro)) m.nhan.tro[k] = (m.nhan.tro[k] || 0) + v - (goc.nhan.ngay === ta.nhan.ngay ? goc.nhan.tro[k] || 0 : 0);
  return m;
}
const khoa = f => navigator.locks ? navigator.locks.request('tocu-mc', f) : f();
async function mot(id) {
  for (let i = 0; i < 5; i++) {
    const s = doc()[id], h = HS.lay(id); if (!s || !h || s.het) return false; let r;
    if (giong(h, s.goc)) { r = await goi('GET', '/toi', null, s.the); if (r.rev === s.rev) return true; }
    else {
      const dau = Math.random().toString(36).slice(2, 10), lan = [...s.lan, dau].slice(-12); ghi(id, { cho: { dau, h } });
      r = await goi('PUT', '/toi', { rev: s.rev, d: { ...h, lan } }, s.the); if (!r.lech) { ghi(id, { rev: r.rev, goc: h, lan, cho: null }); if (giong(HS.lay(id), h)) return true; continue; }
    }
    // trên mạng có bản mới hơn. Nếu lần ghi trước của máy này thật ra đã tới nơi thì lấy nó làm gốc, khỏi cộng hai lần
    const mang = HS.sachHo(r.d); if (!mang) throw new Error('hong'); const lan = r.d.lan || [], goc = s.cho && lan.includes(s.cho.dau) ? s.cho.h : s.goc;
    HS.dat(HS.sachHo(gop(goc, HS.lay(id), mang))); ghi(id, { rev: r.rev, goc: mang, lan, cho: null }); noi.doi(id);
  }
  return false;
}
export async function dongBo(id) {
  if (!CO || !doc()[id]) return false; const cu = noi.loi;
  try { const ok = await khoa(() => mot(id)); noi.loi = ''; if (cu) noi.doi(id); return ok; }
  catch (e) { if (e.message === 'chua-dang-nhap') ghi(id, { het: 1 }); noi.loi = e.message; noi.doi(id); return false; }
}
let hen = 0; const nay = () => { clearTimeout(hen); hen = 0; const h = HS.toi(); return h && dongBo(h.id); };
export function chay() {
  if (!CO) return; HS.nghe.ghi = () => { if (!hen) hen = setTimeout(nay, 1500); };
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' || hen) nay(); }); addEventListener('online', nay); setInterval(() => { if (document.visibilityState === 'visible') nay(); }, 60000);
}
