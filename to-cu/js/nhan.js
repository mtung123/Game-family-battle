// Nhắn tin trong tổ: màn hình, hình dán, rủ vào phòng, và bảng xem lại của người quản lý.
// Mọi quyền và bộ lọc nằm ở máy chủ (may-chu/src/nhan.js); ở đây chỉ hiện ra.
import * as HS from './ho-so.js';
import * as MC from './may-chu.js';
import * as N from './nhom.js';
import { TRO } from './kho.js';
import { dep } from './mang.js';

// ---- hình dán: bạn cú vẽ bằng SVG ----
const mat = { mo: '<circle cx="37" cy="44" r="6"/><circle cx="63" cy="44" r="6"/><g fill="#fff"><circle cx="39" cy="42" r="2"/><circle cx="65" cy="42" r="2"/></g>', cuoi: '<path class="n" d="M29 46q8-10 16 0M55 46q8-10 16 0"/>', nham: '<path class="n" d="M29 43q8 8 16 0M55 43q8 8 16 0"/>', to: '<circle cx="37" cy="44" r="8"/><circle cx="63" cy="44" r="8"/><g fill="#fff"><circle cx="40" cy="41" r="3"/><circle cx="66" cy="41" r="3"/></g>',
  tim: '<g fill="#e63956"><path d="M37 54c-12-8-10-17-4-17 2 0 3 1 4 3 1-2 2-3 4-3 6 0 8 9-4 17z"/><path d="M63 54c-12-8-10-17-4-17 2 0 3 1 4 3 1-2 2-3 4-3 6 0 8 9-4 17z"/></g>', sao: '<g fill="#ffb703"><path d="M37 34l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1zM63 34l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/></g>', kinh: '<path d="M22 37h56l-3 14q-10 6-19-3l-3-6h-6l-3 6q-9 9-19 3z"/>' };
const cu = (m, them = '', than = '#9a6a40', canh = '') => `<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="${than}" d="M20 20q9 5 16 3h28q7 2 16-3 1 10-2 17 6 12 4 27-3 27-32 27T18 64q-2-15 4-27-3-7-2-17z"/><ellipse cx="50" cy="72" rx="19" ry="16" fill="#f3dcb5"/><circle cx="37" cy="44" r="14" fill="#fff"/><circle cx="63" cy="44" r="14" fill="#fff"/><g fill="#2a1b10">${mat[m]}</g><path fill="#ffa62b" d="M45 53h10l-5 9z"/><path fill="#ffa62b" d="M36 88h10v5H36zM54 88h10v5H54z"/>${canh}${them}</svg>`;
const canhGio = '<path fill="#7d5330" d="M80 58q18-8 16-30-14 4-20 22z"/>', canh2 = canhGio + '<path fill="#7d5330" d="M20 58Q2 50 4 28q14 4 20 22z"/>';
export const DAN = {
  chao: ['Chào!', cu('cuoi', '', undefined, canhGio)], cuoi: ['Haha!', cu('cuoi', '<path fill="#8f1d2c" d="M42 62h16q-1 10-8 10t-8-10z"/>')], yeu: ['Thích quá!', cu('tim', '', '#c2566f')], khoc: ['Hu hu', cu('nham', '<g fill="#4aa8e8"><path d="M31 52q-5 9 0 12 5-3 0-12zM69 52q-5 9 0 12 5-3 0-12z"/><path d="M34 66q-4 7 0 10 4-3 0-10zM66 66q-4 7 0 10 4-3 0-10z"/></g>', '#5f83a8')],
  ngu: ['Đi ngủ đây', cu('nham', '<path class="n m" d="M72 22h10l-10 12h10M86 6h8l-8 10h8"/>', '#6d6396')], ngau: ['Ngầu ghê!', cu('kinh')], hay: ['Giỏi quá!', cu('sao', '', '#c98a3a', canh2)], giat: ['Ối!', cu('to', '<path class="n m" d="M50 2v9M30 5l4 8M70 5l-4 8"/>', '#4f8f7f')],
  mung: ['Thắng rồi!', cu('cuoi', '<path fill="#e63956" d="M50 0l13 24H37z"/><g fill="#ffb703"><circle cx="12" cy="14" r="4"/><circle cx="88" cy="12" r="4"/></g><g fill="#35a7c8"><path d="M6 72h7v7H6zM89 74h7v7h-7z"/></g>', '#9a6a40', canh2)], doi: ['Đói bụng quá', cu('mo', '<path fill="#e0a458" d="M30 78q0-14 20-14t20 14z"/><path fill="#7a3f1d" d="M30 78h40v6H30z"/><path fill="#e0a458" d="M30 84h40q0 7-7 7H37q-7 0-7-7z"/>')],
  choi: ['Chơi đi!', cu('mo', '<rect x="27" y="66" width="46" height="23" rx="11" fill="#2f6fe0"/><path fill="#fff" d="M36 75h4v-4h4v4h4v4h-4v4h-4v-4h-4z"/><circle cx="60" cy="74" r="3.500" fill="#ffd23f"/><circle cx="65" cy="81" r="3.500" fill="#ff6b81"/>')], loi: ['Xin lỗi nha', cu('nham', '<path fill="#e63956" d="M50 90c-17-11-14-24-6-24 3 0 5 2 6 5 1-3 3-5 6-5 8 0 11 13-6 24z"/>', '#8a7a6a')],
};

export function dung({ $, esc, than, BANG, bao, moBang, dangMo, vaoPhong, khiDem }) {
  let tt = { quyen: '' }, ban = 0, tin = [], chan = [], cua = '', dangHoi = false, hoiLai = false, ngan = '', chonTin = 0, goCho = '', hen = 0, luc = 0, daDoc = 0;
  const KHOA = 'tocu-nhan', h = () => HS.toi(), coTk = () => MC.CO && h() && ['on', 'mang'].includes(MC.trangThai(h().id)), ma = () => N.nhom.ma;
  const docDoc = () => { try { return JSON.parse(localStorage.getItem(KHOA)) || {}; } catch { return {}; } }, ghiDoc = () => { const k = h().id + ma(), max = tin.at(-1)?.id || 0; if (max <= daDoc) return; daDoc = max; try { localStorage.setItem(KHOA, JSON.stringify({ [k]: max })); } catch { /* máy không cho lưu */ } };
  const dem = () => khiDem(tt.quyen === 'duoc' ? tin.filter(t => !t.toi && t.id > daDoc).length : 0, tt.ql ? tt.viec : 0);
  const gio = t => { const d = new Date(t), n = new Date(), s = d.toLocaleTimeString('vi', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === n.toDateString() ? s : d.getDate() + '/' + (d.getMonth() + 1) + ' ' + s; };
  function lamMoi() { const k = coTk() && ma() ? h().id + ma() : ''; if (k === cua) return; cua = k; tt = { quyen: '' }; ban = 0; tin = []; chan = []; daDoc = k && docDoc()[k] || 0; ngan = ''; dem(); }
  function nhanVe(r, k) {
    if (k !== cua) return; const cu = tt.quyen; tt = { ...tt, ...r }; if (r.quyen !== 'duoc') { tin = []; ban = 0; } if (r.tin) { tin = r.tin; chan = r.chan; } if (r.ban) ban = r.ban;
    if (dangMo('nhan')) { if (cu !== tt.quyen) BANG.nhan.ve(); else { if (r.tin) veTin(); veQl(); } } dem();
  }
  async function hoi(viec = 'xem', o = {}) { lamMoi(); const k = cua; if (!k) return null; const r = await MC.nhanTin(viec, { ma: ma(), ban, ...o }); nhanVe(r, k); return r; }
  async function xem() { luc = Date.now(); if (dangHoi) { hoiLai = true; return; } dangHoi = true; try { await hoi(); } catch { /* lần sau thử lại */ } finally { dangHoi = false; if (hoiLai) { hoiLai = false; setTimeout(xem, 800); } } }
  // mở khung chat thì hỏi đều; không thì thỉnh thoảng. Bạn vừa nhắn thì máy bạn báo qua tổ nên thấy ngay
  setInterval(() => { lamMoi(); if (!cua || document.visibilityState !== 'visible') return; const c = dangMo('nhan') ? 6000 : tt.quyen === 'chua' || tt.quyen === 'khong' ? 6e5 : 60000; if (Date.now() - luc >= c) xem(); }, 1000);
  N.nhom.coTin = () => { clearTimeout(hen); hen = setTimeout(xem, 300 + Math.random() * 900); };

  const veQl = () => { if ($('cQl')) $('cQl').textContent = tt.viec ? `Xem lại tin, duyệt bạn mới (${tt.viec} việc chờ)` : 'Xem lại tin, duyệt bạn mới'; };
  const hinh = t => t.loai === 'dan' ? DAN[t.chu] ? `<span class="dan">${DAN[t.chu][1]}<b>${DAN[t.chu][0]}</b></span>` : '<span>Hình dán</span>' : t.loai === 'ru' ? (() => { const [p, g] = t.chu.split(':'), x = Object.hasOwn(TRO, g) ? TRO[g] : null; return `<span>Vào phòng chơi${x ? ' <b>' + esc(x.ten) + '</b>' : ''} với mình nhé!</span>`; })() : `<span>${esc(t.chu)}</span>`;
  function veTin() {
    const e = $('cTin'); if (!e) return; const day = e.scrollHeight - e.scrollTop - e.clientHeight < 60 || !e.dataset.ve; e.dataset.ve = 1;
    e.innerHTML = tin.map((t, i) => `<div class="tn${t.toi ? ' toi' : ''}">${t.toi || tin[i - 1]?.ten === t.ten && !tin[i - 1].toi ? '' : `<small>${esc(t.ten)}</small>`}<button class="bt ${t.loai}" data-t="${t.id}" aria-expanded="${chonTin === t.id}">${hinh(t)}</button>${t.loai === 'ru' && !t.toi && Date.now() - t.luc < 36e5 ? `<button class="chinh" data-p="${t.chu.slice(0, 4)}">Vào cùng</button>` : ''}${chonTin === t.id ? `<div class="vl"><i>${gio(t.luc)}</i>${t.toi ? '' : `<button data-bao="${t.id}">Báo cho bố mẹ</button><button data-chan="${t.id}">Chặn bạn này</button>`}${tt.ql ? `<button data-xoa="${t.id}">Xoá tin</button>` : ''}</div>` : ''}</div>`).join('') || '<p class="mo">Chưa có tin nào. Bạn chào cả tổ trước đi!</p>';
    const q = (k, f) => e.querySelectorAll(`[data-${k}]`).forEach(b => { b.onclick = () => f(b.dataset[k], b); });
    q('t', id => { chonTin = chonTin === +id ? 0 : +id; veTin(); }); q('p', p => vaoPhong(p));
    q('bao', (id, b) => lam(b, async () => { await hoi('bao', { tin: +id }); chonTin = 0; veTin(); bao('Đã báo. Bố mẹ sẽ xem tin này.'); }));
    q('chan', (id, b) => hoiChac(b, async () => { await hoi('chan', { tin: +id }); chonTin = 0; veTin(); bao('Đã chặn. Hai bạn không thấy tin của nhau nữa.'); }));
    q('xoa', (id, b) => hoiChac(b, async () => { await MC.nhanTin('quan-ly', { lam: 'xoa', tin: +id }); await hoi(); }));
    if (day) e.scrollTop = e.scrollHeight; if (dangMo('nhan')) { ghiDoc(); dem(); }
  }
  async function lam(b, f) { if (b.disabled) return; b.disabled = true; try { await f(); } catch (e) { bao(MC.chuLoi(e)); } finally { b.disabled = false; } }
  const hoiChac = (b, f) => { if (b.dataset.chac) return lam(b, f); b.dataset.chac = 1; b.textContent = 'Bấm lần nữa'; };
  async function gui(b, o, xong) { await lam(b, async () => { const g = o.loai ? '' : o.chu; await hoi('gui', o); N.baoTin(); xong?.(); const e = $('cTin'); if (e) e.scrollTop = e.scrollHeight; if (g && tin.filter(t => t.toi).at(-1)?.chu.includes('•••')) bao('Có chỗ bị che vì không hợp để nhắn.'); }); }

  const DAN_DO = 'Bố mẹ xem được mọi tin ở đây. Đừng nhắn tên thật, số điện thoại, địa chỉ hay mật khẩu. Tin tự xoá sau 30 ngày.';
  BANG.nhan = { ten: 'Nhắn tin trong tổ', cao: 1, ve() {
    lamMoi(); than.classList.remove('chat'); const nut = (chu, moTa, f) => { than.innerHTML = `<p>${moTa}</p>${chu ? `<button class="chinh rong" id="cDi">${chu}</button>` : ''}`; if (chu) $('cDi').onclick = f; };
    if (!MC.CO) return nut('', 'Bản này chưa nhắn tin được.'); if (!ma()) return nut('Vào tổ', 'Vào một tổ trước, rồi nhắn tin với các bạn trong tổ.', () => moBang('to'));
    if (!coTk()) return nut('Mở Tài khoản', 'Nhắn tin cần có tài khoản. Bạn đặt mật khẩu hoặc đăng nhập trước nhé.', () => moBang('tk'));
    if (!tt.quyen) { nut('', 'Đang mở…'); xem().then(() => { if (!tt.quyen && dangMo('nhan')) nut('Thử lại', 'Chưa nối được mạng.', () => this.ve()); }); return; }
    if (tt.quyen === 'chua') return nut('Xin vào nhắn tin', DAN_DO + ' Bấm nút dưới, rồi chờ người lớn quản lý Tổ Cú cho vào. Chỉ cần làm một lần.', e => lam(e.target, () => hoi('xin')));
    if (tt.quyen === 'cho') return nut('', 'Đã gửi lời xin. Người lớn quản lý Tổ Cú cho vào là nhắn được ngay. Trong lúc chờ, bạn vẫn chơi bình thường.');
    if (tt.quyen === 'khong') return nut('', 'Tài khoản này không nhắn tin được. Bạn hỏi người lớn quản lý Tổ Cú nhé.');
    than.classList.add('chat');
    than.innerHTML = `<p class="dd">${DAN_DO}</p>${tt.ql ? '<button class="rong" id="cQl"></button>' : ''}<div id="cTin" role="log" aria-live="polite"></div><div id="cNgan" hidden></div><div class="cn"><button data-n="cau">Câu nhanh</button><button data-n="dan">Hình dán</button><button data-n="ru">Rủ chơi</button>${chan.length ? '<button data-n="chan">Đã chặn</button>' : ''}</div><form id="cGui"><input id="cChu" maxlength="200" autocomplete="off" enterkeyhint="send" aria-label="Tin nhắn" placeholder="Nhắn cả tổ" value="${esc(goCho)}"><button class="chinh">Gửi</button></form>`;
    if (tt.ql) { veQl(); $('cQl').onclick = () => moBang('quanly'); }
    $('cChu').oninput = e => { goCho = e.target.value; }; $('cGui').onsubmit = e => { e.preventDefault(); const c = goCho.trim(); if (c) gui(e.target.lastElementChild, { chu: c }, () => { goCho = ''; if ($('cChu')) $('cChu').value = ''; }); };
    than.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => this.ngan(ngan === b.dataset.n ? '' : b.dataset.n); }); ngan = ''; veTin();
  }, ngan(n) {
    if (n === 'ru') { const c = N.ta.r || N.moPhong(), x = N.chu(); ngan = ''; $('cNgan').hidden = true; gui(than.querySelector('[data-n=ru]'), { loai: 'ru', chu: c + ':' + (x?.h.g || '') }, () => bao('Đã rủ cả tổ vào phòng ' + c + '.')); return; }
    ngan = n; const e = $('cNgan'); e.hidden = !n; than.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === n)); if (!n) return;
    e.className = n; e.innerHTML = n === 'cau' ? N.CAU.map((c, i) => `<button data-i="${i}">${c}</button>`).join('') : n === 'dan' ? Object.entries(DAN).map(([k, [t, s]]) => `<button data-i="${k}" aria-label="${t}">${s}</button>`).join('') : chan.map(c => `<button data-i="${esc(c.ai)}">Bỏ chặn ${esc(c.ten)}</button>`).join('');
    e.querySelectorAll('button').forEach(b => { const i = b.dataset.i; b.onclick = () => n === 'chan' ? lam(b, async () => { await hoi('bo-chan', { ai: i }); this.ve(); }) : gui(b, n === 'cau' ? { chu: N.CAU[i] } : { loai: 'dan', chu: i }, () => this.ngan('')); }); const c = $('cTin'); c.scrollTop = c.scrollHeight;
  } };

  // ---- người quản lý ----
  let d = null;
  BANG.quanly = { ten: 'Xem lại tin nhắn', cao: 1, async ve() { than.classList.remove('chat'); than.innerHTML = '<p>Đang mở…</p>'; await this.goi({}); }, async goi(o) {
    try { d = await MC.nhanTin('quan-ly', o); } catch (e) { bao(MC.chuLoi(e)); if (!d) return; } if (!dangMo('quanly')) return; tt.viec = d.nguoi.filter(x => !x.trang).length + d.bao.length; dem();
    const cho = d.nguoi.filter(x => !x.trang), dc = d.nguoi.filter(x => x.trang === 1), kh = d.nguoi.filter(x => x.trang === 2), hang = (L, f) => `<div class="ban">${L.map(f).join('')}</div>`;
    const tinQ = (x, b) => `<div><span><em>${esc(x.ten)}, tổ ${dep(x.ma)}, ${gio(x.luc)}</em><br>${x.loai === 'dan' ? 'Hình dán: ' + esc(DAN[x.chu]?.[0] || x.chu) : x.loai === 'ru' ? 'Rủ vào phòng ' + esc(x.chu.slice(0, 4)) : esc(x.chu)}</span>${b ? `<button data-giu="${x.id}">Không sao</button>` : ''}<button data-xoa="${x.id}">Xoá</button></div>`;
    than.innerHTML = `<button class="rong" id="qVe">Về khung chat</button>
    ${cho.length ? `<h3>Xin vào nhắn tin (${cho.length})</h3><p class="mo">Chỉ cho vào khi bạn biết đây là ai. Người lạ có mã tổ cũng gửi lời xin được, nên hỏi lại các con nếu chưa chắc.</p>${hang(cho, x => `<div><span>${esc(x.ten)} <em>tổ ${dep(x.ma)}</em></span><button class="chinh" data-vao="${x.ai}">Cho vào</button><button data-ko="${x.ai}">Không</button></div>`)}` : ''}
    ${d.bao.length ? `<h3>Tin bị báo (${d.bao.length})</h3>${hang(d.bao, x => tinQ(x, 1))}` : ''}
    <h3>Tin gần đây của mọi tổ</h3>${d.tin.length ? hang(d.tin, x => tinQ(x)) : '<p class="mo">Chưa có tin nào.</p>'}${d.con ? '<button class="rong" id="qCu">Xem tin cũ hơn</button>' : ''}${o.truoc ? '<button class="rong" id="qMoi">Về tin mới nhất</button>' : ''}
    ${dc.length ? `<h3>Đang được nhắn tin</h3>${hang(dc, x => `<div><span>${esc(x.ten)} <em>tổ ${dep(x.ma)}</em></span><button data-ko="${x.ai}">Không cho nữa</button></div>`)}` : ''}${kh.length ? `<h3>Không được nhắn tin</h3>${hang(kh, x => `<div><span>${esc(x.ten)}</span><button data-vao="${x.ai}">Cho vào</button></div>`)}` : ''}<p class="mo">Tin được giữ 30 ngày rồi tự xoá. Chỗ bị che bằng ••• không được lưu lại.</p>`;
    const truoc = o.truoc ? { truoc: o.truoc } : {}, q = (k, f, chac) => than.querySelectorAll(`[data-${k}]`).forEach(b => { b.onclick = () => (chac ? hoiChac : lam)(b, () => this.goi({ ...truoc, ...f(b.dataset[k]) })); });
    q('vao', ai => ({ lam: 'trang', ai, trang: 1 })); q('ko', ai => ({ lam: 'trang', ai, trang: 2 }), 1); q('giu', t => ({ lam: 'giu', tin: +t })); q('xoa', t => ({ lam: 'xoa', tin: +t }), 1);
    $('qVe').onclick = () => moBang('nhan'); if ($('qCu')) $('qCu').onclick = () => { this.goi({ truoc: d.tin.at(-1).id }); than.scrollTop = 0; }; if ($('qMoi')) $('qMoi').onclick = () => this.goi({});
  } };
  return { xem };
}
