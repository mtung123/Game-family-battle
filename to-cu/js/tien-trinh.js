// Tiến trình trong từng trò đi theo người chơi và tài khoản, không phải sửa mã của trò.
// Các trò chạy cùng địa chỉ web nên phần lưu của chúng nằm chung trên máy. Ở đây:
//  - mỗi người chơi trên máy có ngăn riêng; đổi người thì cất ngăn cũ rồi mới bày ngăn mới ra chỗ trò đọc;
//  - ai có tài khoản thì ngăn đó được chép lên mạng (may-chu/src/tien-trinh.js);
//  - hai máy chơi lệch nhau thì hỏi người chơi, bản không chọn vẫn được cất trên mạng.
import * as HS from './ho-so.js';
import * as MC from './may-chu.js';
const KHOA = 'tocu-tt', KHOA_MANG = 'tocu-tt-mang', KHOA_CHOI = 'tocu-tt-choi';
const pj = s => { try { return JSON.parse(s); } catch { return null; } }, n = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0, so = v => n(v).toLocaleString('vi'), ob = v => v && typeof v === 'object' ? v : {};
const lon = (o, L) => L.map(k => o[k] ?? '');
// k: các khoá đi theo người chơi. Cài đặt của máy (tắt tiếng, độ nét) không nằm ở đây.
// loi: phần thật sự là tiến trình, để việc chỉ mở trò (đổi nhiệm vụ ngày, chọn map) không bị coi là hai bản khác nhau
// moi: chưa chơi gì đáng kể (tiệm bánh tự bốc ngẫu nhiên dáng thợ khi mở lần đầu, nên dáng chưa đặt tên không tính). tom: một dòng cho người chơi nhận ra bản nào
export const GOI = {
  'tiem-banh': { k: ['banhgung'], loi: d => { const o = ob(pj(d.banhgung)); return lon(o, ['day', 'coins', 'wins', 'up', 'own', 'shelf', 'me']); },
    moi: d => { const o = ob(pj(d.banhgung)); return !(n(o.day) > 1 || n(o.coins) || n(o.wins) || (o.shelf || []).length || Object.values(ob(o.own)).some(Boolean) || (o.up || []).some(n) || ob(o.me).n); }, tom: d => { const o = ob(pj(d.banhgung)); return `Ngày ${n(o.day) || 1}, ${so(o.coins)} xu tiệm, ${(o.shelf || []).length} bánh trên kệ`; } },
  'ban-sung': { k: ['sanDauSungXu', 'sanDauSungChiSo', 'sanDauSungNhiemVu', 'sanDauSungChiaKhoa', 'sanDauSungLanSong', 'sanDauSungDua', 'sanDauSungTen', 'sanDauSungBot2', 'sanDauSungLamLai'], loi: d => lon(d, ['sanDauSungXu', 'sanDauSungChiSo', 'sanDauSungChiaKhoa', 'sanDauSungLanSong', 'sanDauSungDua']),
    moi: d => { const x = ob(pj(d.sanDauSungXu)), c = ob(pj(d.sanDauSungChiSo)); return !(n(x.coins) || (x.owned || []).length > 4 || Object.values(c).some(n) || n(+d.sanDauSungLanSong) || Object.keys(ob(pj(d.sanDauSungDua))).length || n(ob(pj(d.sanDauSungChiaKhoa)).n)); },
    tom: d => { const x = ob(pj(d.sanDauSungXu)); return `${so(x.coins)} xu súng, ${Math.max(4, (x.owned || []).length)} món đồ, ${so(ob(pj(d.sanDauSungChiSo)).w)} trận thắng`; } },
  'danh-nhau': { k: ['tcdau-save', 'tcdau-look', 'tcdau-tudo', 'tcdau-wk', 'tocu-dau-ten'], loi: d => { const p = ob(pj(d['tcdau-save'])); return [...lon(p, ['coins', 'owned', 'up', 'lv', 'earned', 'names', 'names2', 'eq']), ...lon(d, ['tcdau-look', 'tcdau-tudo', 'tocu-dau-ten'])]; },
    moi: d => { const p = ob(pj(d['tcdau-save'])), t = ob(pj(d['tocu-dau-ten'])); return !(n(p.earned) || n(p.coins) || n(p.lv) || (p.owned || []).length > 5 || Object.keys(ob(pj(d['tcdau-look']))).length || Object.keys(ob(t.nv)).length || Object.keys(ob(t.tr)).length); },
    tom: d => { const p = ob(pj(d['tcdau-save'])), t = Object.keys(ob(ob(pj(d['tocu-dau-ten'])).nv)).length; return `Qua ${n(p.lv)} ải, ${so(p.coins)} xu, ${Math.max(5, (p.owned || []).length)} võ sĩ${t ? `, ${t} tên tự đặt` : ''}`; } },
  choi: { k: ['tocu-choi', 'tocu-choi-kl'], loi: d => lon(d, ['tocu-choi', 'tocu-choi-kl']), moi: d => { const o = ob(pj(d['tocu-choi'])); return !(n(o.sao) || n(o.thang)); }, tom: d => { const o = ob(pj(d['tocu-choi'])); return `${so(o.sao)} sao, ${so(o.thang)} lần thắng`; } },
  tiem: { k: ['tocu-tiem'], loi: d => lon(ob(pj(d['tocu-tiem'])), ['sao', 'ngay', 'luu']), moi: d => { const o = ob(pj(d['tocu-tiem'])); return !(n(o.sao) || n(o.ngay) || Object.keys(ob(o.luu)).length); }, tom: d => { const o = ob(pj(d['tocu-tiem'])); return `Mở cửa ${so(o.ngay)} ngày, ${so(o.sao)} sao, ${Object.keys(ob(o.luu)).length} tiệm`; } },
};
const TRO = Object.keys(GOI), co = d => !!d && Object.keys(d).length > 0;
const moi = (g, d) => !co(d) || GOI[g].moi(d), loi = (g, d) => bam(JSON.stringify(GOI[g].loi(d || {}))), du = d => bam(JSON.stringify(d || {})), tom = (g, d) => GOI[g].tom(d || {});
// băm ngắn chỉ để biết có đổi hay không
function bam(s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (b >>> 0).toString(36) + (a >>> 0).toString(36); }

// ---- ngăn trên máy ----
// { chu: ai đang bày ra, goc: { trò: bản có từ trước khi chia ngăn }, goCua: { trò: ai đã nhận }, duoc: những ai nhận luôn bản đó, khỏi hỏi; daChia: đã có người nhận ngăn đầu tiên; ho: { id: { tro: ngăn đang cất, ban: số bản khớp với mạng, bo: đã nói không phải của mình } } }
const doc = () => { let s = null; try { s = pj(localStorage.getItem(KHOA)); } catch { /* máy không cho lưu */ } s = ob(s); return { chu: s.chu || '', goc: ob(s.goc), goCua: ob(s.goCua), duoc: Array.isArray(s.duoc) ? s.duoc : null, ho: ob(s.ho), ...(s.daChia ? { daChia: 1 } : {}), ...(s.doi ? { doi: s.doi } : {}) }; };
const ghi = s => localStorage.setItem(KHOA, JSON.stringify(s)); // hết chỗ thì báo lỗi lên, không nuốt
const docTro = g => { const d = {}; for (const k of GOI[g].k) { const v = localStorage.getItem(k); if (v !== null) d[k] = v; } return d; };
const bayTro = (g, d) => { for (const k of GOI[g].k) if (d && typeof d[k] === 'string') localStorage.setItem(k, d[k]); else localStorage.removeItem(k); };
const ho = (s, id) => (s.ho[id] = { tro: {}, ban: {}, bo: {}, ...s.ho[id] });
const cua = (s, id, g) => s.chu === id ? docTro(g) : ob(s.ho[id]?.tro)[g] || {};
function dat(s, id, g, d) { if (s.chu === id) { const cu = docTro(g); try { bayTro(g, d); } catch (e) { bayTro(g, cu); throw e; } } else { ho(s, id).tro[g] = d; ghi(s); } }

// ghi nhận những gì có trên máy trước khi chia ngăn. Chạy khi mở Tổ Cú
function nhanGoc(s) {
  s.duoc ??= HS.danhSach().map(h => h.id);
  if (!s.chu) for (const g of TRO) { const d = docTro(g); if (!moi(g, d)) { if (du(d) !== du(s.goc[g])) delete s.goCua[g]; s.goc[g] = d; } }
}
// đang đổi người mà trang bị tắt ngang: ngăn của người cũ đã cất rồi, chỉ cần bày lại cho xong
function choXong(s) { if (!s.doi) return; const id = s.doi; for (const g of TRO) bayTro(g, ob(s.ho[id]?.tro)[g]); s.chu = id; delete s.doi; if (s.ho[id]) s.ho[id].tro = {}; ghi(s); }
export function doiNguoi(id) {
  const s = doc(); choXong(s); if (s.chu === id) return; nhanGoc(s);
  if (!s.daChia && !s.duoc.includes(id)) s.duoc.push(id); s.daChia = 1; // máy chưa chia cho ai: người đầu tiên vào giữ nguyên những gì đang có
  if (!s.ho[id]) { const h = ho(s, id); if (s.duoc.includes(id)) for (const g in s.goc) h.tro[g] = s.goc[g]; } // ai có sẵn trên máy lúc chia ngăn thì mỗi người một bản, không ai mất gì
  const truoc = s.chu, cu = Object.fromEntries(TRO.map(g => [g, docTro(g)])); if (truoc) ho(s, truoc).tro = cu;
  s.doi = id; ghi(s); // từ đây mọi thứ đã nằm an toàn trong ngăn
  try { for (const g of TRO) bayTro(g, s.ho[id].tro[g]); } catch (e) { for (const g of TRO) bayTro(g, null); for (const g of TRO) bayTro(g, cu[g]); delete s.doi; if (truoc) s.ho[truoc].tro = {}; ghi(s); throw e; }
  s.chu = id; delete s.doi; s.ho[id].tro = {}; ghi(s);
}

// ---- khoá giữa các thẻ: đang có trò mở thì không ai được thay phần lưu dưới chân nó ----
let nha = null, dangGiu = 0;
const rieng = f => navigator.locks ? navigator.locks.request(KHOA_CHOI, { ifAvailable: true }, l => l ? f() : undefined) : dangGiu ? undefined : f();
const giu = () => { tha(); dangGiu = 1; return navigator.locks ? new Promise(xong => { navigator.locks.request(KHOA_CHOI, { mode: 'shared' }, () => new Promise(r => { nha = r; xong(); })); }) : null; };
export const tha = () => { nha?.(); nha = null; dangGiu = 0; };

// ---- chép với mạng ----
const goi = (id, viec, b) => MC.tienTrinh(id, viec, b), dauMoi = () => Math.random().toString(36).slice(2, 12);
const datBan = (id, g, o) => { const s = doc(); ho(s, id).ban[g] = { ...s.ho[id].ban[g], ...o }; ghi(s); };
async function gui(id, g, rev, d, chon) {
  const dau = dauMoi(), o = { loi: loi(g, d), du: du(d) }; datBan(id, g, { cho: { dau, ...o } });
  const r = await goi(id, 'ghi', { tro: g, rev, d, tom: tom(g, d), dau, ...(chon ? { chon: 1 } : {}) }); if (r.lech) return false; datBan(id, g, { rev: r.rev, ...o, cho: null }); return true;
}
const nhanVe = (id, g, r) => rieng(() => { const s = doc(); dat(s, id, g, r.d); datBan(id, g, { rev: r.rev, loi: loi(g, r.d), du: du(r.d), cho: null }); return true; });
// trả về các trò có hai bản khác nhau: { trò: { rev, tom, luc } }
async function mot(id) {
  const lech = {}, s0 = doc(); if (s0.doi || s0.chu !== id && !s0.ho[id]) return lech; let { co: mang } = await goi(id, 'xem', {});
  for (const g of TRO) for (let lan = 0; lan < 3; lan++) {
    const s = doc(); if (!HS.lay(id)) return lech; const d = cua(s, id, g), m = mang[g]; let b = ob(s.ho[id]?.ban)[g];
    if (b?.cho && m?.dau === b.cho.dau && m.rev !== b.rev) { b = { rev: m.rev, loi: b.cho.loi, du: b.cho.du, cho: null }; datBan(id, g, b); } // lần gửi trước đã tới nơi, chỉ mất câu trả lời
    const trong = moi(g, d); let ok = true;
    if (!m) { if (trong) break; ok = await gui(id, g, 0, d); }
    else if (b?.rev === m.rev) { if (b.du === du(d)) break; if (!co(d)) { await nhanVe(id, g, await goi(id, 'lay', { tro: g })); break; } ok = await gui(id, g, b.rev, d); }
    else {
      const r = await goi(id, 'lay', { tro: g }); if (!r.rev) break;
      const nay = cua(doc(), id, g); // trò có thể vừa lưu thêm trong lúc chờ
      if (moi(g, nay) || b?.rev && b.loi === loi(g, nay)) await nhanVe(id, g, r);
      else if (loi(g, nay) === loi(g, r.d)) datBan(id, g, { rev: r.rev, loi: loi(g, r.d), du: du(r.d), cho: null });
      else lech[g] = { rev: r.rev, tom: r.tom, luc: r.luc };
      break;
    }
    if (ok) break; ({ co: mang } = await goi(id, 'xem', {}));
  }
  return lech;
}
const khoa = f => navigator.locks ? navigator.locks.request(KHOA_MANG, f) : f();
export const loiMang = { chu: '' };
export async function dongBo(id) { // null: chưa hỏi được mạng
  if (!id || !MC.dangNhap(id)) return null;
  try { const lech = await khoa(() => mot(id)); loiMang.chu = ''; return lech; } catch (e) { loiMang.chu = e.message || 'mang'; return null; }
}

// ---- trước khi vào trò ----
// chọn người chơi xong thì bày ngăn của người đó ra, để mở thẳng trang của trò cũng đúng người
export async function vao(id) { try { await rieng(() => { doiNguoi(id); return true; }); } catch { /* vào trò sẽ thử lại và báo */ } return dongBo(id); }
// Trả về null là vào được. Trả về { tro, cach: [...] } là phải hỏi người chơi trước.
export async function san(id, tro) {
  if (doc().chu !== id || doc().doi) { const r = await rieng(() => { doiNguoi(id); return true; }); if (!r) throw new Error('dang-choi'); }
  let m = null; if (MC.dangNhap(id)) { const lau = tro && GOI[tro] && moi(tro, cua(doc(), id, tro)) ? 10000 : 4000; m = await Promise.race([dongBo(id), new Promise(r => setTimeout(r, lau, null))]); } // máy chưa có gì thì ráng chờ mạng, khỏi chơi lại từ đầu
  if (tro && GOI[tro]) {
    const s = doc(), d = cua(s, id, tro), g = s.goc[tro], h = ho(s, id), cach = [];
    const hoiGoc = g && !h.bo[tro] && !s.duoc?.includes(id) && !s.goCua[tro] && loi(tro, g) !== loi(tro, d);
    if (m?.[tro]) cach.push({ k: 'mang', ten: 'Bản trên mạng', ...m[tro] }, { k: 'may', ten: 'Bản trên máy này', tom: tom(tro, d) });
    else if (hoiGoc) { const trong = moi(tro, d); cach.push({ k: 'nay', ten: trong ? 'Chơi mới từ đầu' : 'Bản đang có của mình', tom: trong ? '' : tom(tro, d) }); }
    if (hoiGoc) cach.push({ k: 'goc', ten: 'Bản có sẵn trên máy này từ trước', tom: tom(tro, g) });
    if (cach.length) return { id, tro, cach };
  }
  await giu(); return null;
}
// người chơi đã chọn. Bản không được chọn luôn được cất trước khi thay
export async function chon({ id, tro, cach }, k) {
  const r = await khoa(() => rieng(async () => {
    const s = doc(), d = cua(s, id, tro), mang = cach.find(c => c.k === 'mang'), on = MC.dangNhap(id);
    if (k === 'mang') { const r = await goi(id, 'lay', { tro }); if (!moi(tro, d)) await goi(id, 'cat', { tro, d, tom: tom(tro, d) }); dat(doc(), id, tro, r.d); datBan(id, tro, { rev: r.rev, loi: loi(tro, r.d), du: du(r.d), cho: null }); }
    else if (k === 'may') { if (!await gui(id, tro, mang.rev, d, 1)) throw new Error('vua-doi'); }
    else if (k === 'goc') {
      if (!moi(tro, d)) { if (on) await goi(id, 'cat', { tro, d, tom: tom(tro, d) }); else catMay(id, tro, d); } // không có mạng để cất thì giữ trên máy
      dat(doc(), id, tro, s.goc[tro]); if (mang && !await gui(id, tro, mang.rev, s.goc[tro], 1)) throw new Error('vua-doi');
      const x = doc(); x.goCua[tro] = id; ghi(x);
    }
    const x = doc(); ho(x, id).bo[tro] = 1; ghi(x); return true;
  })); if (!r) throw new Error('dang-choi'); await dongBo(id);
}
function catMay(id, tro, d) { const s = doc(), h = ho(s, id); h.cu = [{ tro, tom: tom(tro, d), luc: Date.now(), d }, ...(h.cu || [])].slice(0, 6); ghi(s); }

// ---- xem lại và lấy bản cũ ----
export async function banCu(id) {
  const s = doc(), nay = TRO.map(g => ({ tro: g, tom: tom(g, cua(s, id, g)), moi: moi(g, cua(s, id, g)) })), L = (s.ho[id]?.cu || []).map((x, i) => ({ k: 'may-' + i, tro: x.tro, tom: x.tom, luc: x.luc }));
  for (const g in s.goc) if (loi(g, s.goc[g]) !== loi(g, cua(s, id, g))) L.push({ k: 'goc-' + g, tro: g, tom: tom(g, s.goc[g]), luc: 0 });
  if (MC.dangNhap(id)) L.unshift(...(await goi(id, 'cu', {})).cu.map(x => ({ k: 'mang-' + x.id, tro: x.tro, tom: x.tom, luc: x.luc }))); return { nay, cu: L };
}
export async function layCu(id, k) {
  const on = MC.dangNhap(id); if (doc().chu !== id) await san(id); tha(); if (on && await dongBo(id) === null) throw new Error('mang');
  const r = await rieng(async () => {
    const s = doc(), i = k.slice(k.indexOf('-') + 1); let tro, d; if (k.startsWith('mang-')) ({ tro, d } = await goi(id, 'lay-cu', { id: +i })); else if (k.startsWith('goc-')) { tro = i; d = s.goc[i]; } else ({ tro, d } = s.ho[id].cu[i]);
    if (!GOI[tro] || !d) throw new Error('khong-co'); const cu = cua(s, id, tro); if (!moi(tro, cu)) { if (on) await goi(id, 'cat', { tro, d: cu, tom: tom(tro, cu) }); else catMay(id, tro, cu); }
    dat(doc(), id, tro, d); return true;
  }); if (!r) throw new Error('dang-choi'); await dongBo(id);
}
// đăng xuất: mọi thứ phải có trên mạng rồi mới dọn khỏi máy
export async function truocKhiRa(id) {
  const s = doc(); if (s.chu !== id && !s.ho[id]) return; const l = await dongBo(id); if (!l) throw new Error('mang'); if (Object.keys(l).length) throw new Error('hai-ban');
  for (const x of s.ho[id]?.cu || []) await goi(id, 'cat', { tro: x.tro, d: x.d, tom: x.tom });
  const t = doc(); for (const g of TRO) { const d = cua(t, id, g); if (!moi(g, d) && ob(t.ho[id]?.ban)[g]?.du !== du(d)) throw new Error('mang'); }
}
export const donNguoi = id => rieng(() => { const s = doc(); s.ho[id] = { bo: Object.fromEntries(TRO.map(g => [g, 1])) }; /* vào lại thì khỏi hỏi nữa */ if (s.chu === id) { s.chu = ''; for (const g of TRO) bayTro(g, null); } s.duoc = (s.duoc || []).filter(x => x !== id); ghi(s); return true; });
export function chay() {
  try { const s = doc(); choXong(s); nhanGoc(s); ghi(s); } catch { /* máy không cho lưu thì các trò vẫn lưu như cũ */ }
  const nay = () => { const h = HS.toi(); if (h) dongBo(h.id); }; setInterval(() => { if (document.visibilityState === 'visible') nay(); }, 60000); addEventListener('visibilitychange', nay); addEventListener('online', nay);
}
