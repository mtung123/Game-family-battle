import { DANG, DA, MAUTOC, KHO, DO, LOAI, sach } from '../nv/doi.js';
import * as HS from './ho-so.js';
import { KIEU, TRO, CUNG_NHA, XUONG, moGame, troCua, diaChi, linkKin } from './kho.js';
import { chuanMa, dep, maMoi } from './mang.js';
import * as MC from './may-chu.js';
import * as N from './nhom.js';
import * as S from './sanh.js';
import { kiemMap } from './map.js';
import * as NT from './nhan.js';
import * as GT from './game-to.js';
import * as TT from './tien-trinh.js';

const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const { ta, nhom } = N, tam = $('tam'), than = $('than');
let mo = '', sanhGoc = null, loi = null, phongCho = '';
let tBao; function bao(s) { const b = $('bao'); b.textContent = s; b.classList.add('on'); clearTimeout(tBao); tBao = setTimeout(() => b.classList.remove('on'), 3200); }
async function chep(s, ok) { try { await navigator.clipboard.writeText(s); bao(ok); } catch { bao('Máy không cho chép. Bấm giữ vào mã để chép tay nhé.'); } }

// ---- lời mời nằm sau dấu # nên không gửi lên máy chủ web ----
{ const m = /^#moi-([A-Za-z0-9]{8})(?:-(\d{4}))?$/.exec(location.hash); if (m && chuanMa(m[1])) { loi = { to: chuanMa(m[1]), phong: m[2] || '' }; history.replaceState(null, '', location.pathname + location.search); } }
const linkMoi = r => location.href.split('#')[0] + '#moi-' + nhom.ma + (r ? '-' + r : '');

// ---- bảng bên cạnh ----
const BANG = {};
function moBang(k, ...a) {
  mo = k; const b = BANG[k]; S.boAnh(); than.classList.remove('chat'); tam.hidden = false; tam.classList.toggle('cao', !!b.cao); $('tamTen').textContent = b.ten; $('dong').hidden = !!b.batbuoc; S.soi(!!b.soi); hien(); $('goi').hidden = true; b.ve(...a); than.scrollTop = 0; lech();
}
function dong() { if (!mo) return; if (mo === 'tu') boThu(); mo = ''; S.boAnh(); tam.hidden = true; S.soi(false); hien(); lech(); gan(S.sanh.gan); }
// đang đứng ở trang chủ hay trong sảnh 3D; trang chủ hiện thì sảnh nghỉ vẽ cho máy mát
let o = ''; const choNao = () => dang ? dang.xuong ? 'xuong' : dang.id : o === 'nha' ? 'nha' : S.sanh.map?.id === 'sanh' ? '' : 'map';
function hien() {
  const b = mo && BANG[mo], nha = o === 'nha' && !dang && !b?.soi, s = o === 'sanh' && !dang; $('nha').hidden = $('day').hidden = !nha; $('man').hidden = !(nha && mo); S.sanh.che = !!dang || nha;
  for (const i of ['dau', 'duoi', 'can', 'bNhay']) $(i).hidden = !s || !!b && (!!b.batbuoc || i !== 'dau' && innerWidth < 761);
  const c = choNao(); if (ta.s !== c) { ta.s = c; N.phat(); } if (nha && !mo) veNha();
}
function den(x) { o = x; if (mo) dong(); else { hien(); gan(S.sanh.gan); } }
function lech() { const r = tam.getBoundingClientRect(); document.body.classList.toggle('mo', !tam.hidden); S.bien1.lech = tam.hidden ? [0, 0] : r.width > innerWidth * .8 ? [0, innerHeight - r.top] : [innerWidth - r.left, 0]; }
addEventListener('resize', lech); $('dong').onclick = dong; addEventListener('keydown', e => { if (e.key === 'Escape' && mo && !BANG[mo].batbuoc) dong(); });
const veLai = () => mo && BANG[mo].doi?.();
const bam = (q, f) => than.querySelectorAll(q).forEach(b => { b.onclick = () => f(b.dataset, b); });

// ---- ai đang chơi ----
function veDau() { const h = HS.toi(); if (!h) return; $('tTen').textContent = h.ten; $('tXu').textContent = h.xu.toLocaleString('vi'); const on = nhom.tram > 0, n = nhom.ban.size + 1; $('den').className = on ? 'on' : ''; $('tMang').textContent = !nhom.ma ? 'Chưa vào tổ' : on ? n + ' người trong tổ' : CUNG_NHA ? 'Đang nối' : 'Bản xem thử'; const p = ta.r ? 0 : N.phongMo().length; $('soPhong').hidden = !p; $('soPhong').textContent = p; }
function vaoCho() {
  const h = HS.toi(); ta.k = h.ten; ta.a = h.nv; S.bien1.ten = h.ten; S.datToi(h.nv); const ma = loi?.to || h.to; if (loi) { HS.sua(x => { x.to = loi.to; }); phongCho = loi.phong; loi = null; }
  veDau(); den('nha'); if (ma) noiTo(ma); TT.vao(h.id);
}
function noiTo(ma) { HS.sua(h => { h.to = ma; }); N.vao(ma).then(() => { if (phongCho) { N.vaoPhong(phongCho); phongCho = ''; moBang('phong'); } }).catch(() => bao('Chưa nối được. Bạn thử mở lại trang nhé.')); veDau(); }

// ---- tạo nhân vật ----
const nut = (k, v, chu, on) => `<button data-${k}="${v}" aria-pressed="${!!on}">${chu}</button>`, mau = (k, L, on) => `<div class="mau">${L.map((c, i) => `<button data-${k}="${i}" style="--c:${c}" aria-pressed="${i === on}" aria-label="Màu ${i + 1}"></button>`).join('')}</div>`;
let nhap = null, tenNhap = '', mkNhap = '';
BANG.tao = { ten: 'Tạo nhân vật', batbuoc: 1, soi: 1, ve() {
  nhap ??= sach({ d: 'betrai' }); const coHo = HS.danhSach().length;
  than.innerHTML = `<label for="oTen">Biệt danh</label><input id="oTen" maxlength="14" autocomplete="off" placeholder="Ví dụ: Cú Mèo" value="${esc(tenNhap)}"><p class="mo">Đặt biệt danh cho vui, đừng dùng tên thật nhé.</p>${MC.CO ? `<label for="oMk">Mật khẩu để chơi ở máy khác</label><input id="oMk" maxlength="40" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Từ 6 ký tự" value="${esc(mkNhap)}"><p class="mo">Để trống thì chỉ lưu trên máy này.</p>` : ''}
  <label>Dáng người</label><div class="hang">${DANG.map(d => nut('d', d.id, d.ten, d.id === nhap.d)).join('')}</div><label>${nhap.d === 'cu' ? 'Màu lông' : 'Màu da'}</label>${mau('da', nhap.d === 'cu' ? ['#9a6a40', '#c98a3a', '#7d7f8c', '#4f7fae', '#a8566a'] : DA, nhap.da)}
  <button class="chinh rong" id="oXong">Vào sảnh</button>${MC.CO ? '<button class="rong" id="oDn">Đã có tài khoản</button>' : ''}${coHo ? '<button class="rong" id="oCu">Chọn người chơi đã có</button>' : ''}${MC.CO ? '' : '<details><summary>Có mã chuyển máy?</summary><textarea id="oMa" aria-label="Mã chuyển máy" placeholder="Dán mã bắt đầu bằng TC1"></textarea><button class="rong" id="oNhap">Lấy lại nhân vật</button></details>'}`;
  S.datToi(nhap); $('oTen').oninput = e => { tenNhap = e.target.value; };
  bam('[data-d]', d => { nhap = sach({ d: d.d, da: nhap.da, ao: d.d === 'begai' || d.d === 'nu' ? 'ao.hong' : 'ao.xanh', mt: nhap.mt }); this.ve(); }); bam('[data-da]', d => { nhap.da = +d.da; this.ve(); });
  if (MC.CO) { $('oMk').oninput = e => { mkNhap = e.target.value; }; $('oDn').onclick = () => moBang('vao'); }
  $('oXong').onclick = e => cho(e.target, async () => { const h = HS.dung(tenNhap, nhap); if (!h) { bao('Cho mình biết biệt danh trước nhé.'); return $('oTen').focus(); } if (mkNhap) await MC.taoTk(h, mkNhap); HS.dat(h); HS.chon(h.id); nhap = null; tenNhap = mkNhap = ''; vaoCho(); });
  if (coHo) $('oCu').onclick = () => moBang('ai'); if ($('oNhap')) $('oNhap').onclick = () => { if (HS.nhapMa($('oMa').value)) { bao('Đã lấy lại nhân vật.'); vaoCho(); } else bao('Mã này không đọc được. Chép lại đủ cả mã nhé.'); };
} };
BANG.ai = { ten: 'Ai đang chơi?', batbuoc: 1, soi: 1, ve() {
  than.innerHTML = `<div class="ban">${HS.danhSach().map(h => `<div><span>${esc(h.ten)}</span><span class="xu" style="flex:none">${h.xu}</span><button data-id="${h.id}">Chọn</button></div>`).join('')}</div><button class="chinh rong" id="oMoi">Thêm người chơi</button>`;
  bam('[data-id]', d => { HS.chon(d.id); vaoCho(); MC.dongBo(d.id); }); $('oMoi').onclick = () => moBang('tao');
} };
// ---- tài khoản trên mạng ----
async function cho(nut, f) { if (nut.disabled) return; nut.disabled = true; try { await f(); } catch (e) { bao(MC.chuLoi(e)); } finally { nut.disabled = false; } }
BANG.vao = { ten: 'Đăng nhập', batbuoc: 1, soi: 1, ve() {
  than.innerHTML = `<form id="oForm"><label for="oTen">Biệt danh</label><input id="oTen" maxlength="14" autocomplete="username" value="${esc(tenNhap)}"><label for="oMk">Mật khẩu</label><input id="oMk" type="password" maxlength="40" autocomplete="current-password"><button class="chinh rong" id="oVaoTk">Đăng nhập</button></form><button class="rong" id="oLai">Quay lại</button>`;
  $('oForm').onsubmit = e => { e.preventDefault(); cho($('oVaoTk'), async () => { HS.chon(await MC.vaoTk($('oTen').value, $('oMk').value)); tenNhap = mkNhap = ''; vaoCho(); }); }; $('oLai').onclick = () => moBang(HS.danhSach().length ? 'ai' : 'tao');
} };
BANG.tk = { ten: 'Tài khoản', cao: 1, ve() {
  const h = HS.toi(), t = MC.trangThai(h.id), o = (id, chu, type = 'text') => `<label for="${id}">${chu}</label><input id="${id}" type="${type}" maxlength="40" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Từ 6 ký tự">`;
  than.innerHTML = !t ? `<p>Đặt mật khẩu để chơi tiếp trên máy khác với đủ nhân vật, đồ và xu.</p><label for="oTen">Biệt danh</label><input id="oTen" maxlength="14" autocomplete="off" value="${esc(h.ten)}">${o('oMk', 'Mật khẩu')}<button class="chinh rong" id="oLuu">Lưu lên mạng</button>`
    : t === 'het' ? `<p><b>${esc(h.ten)}</b> cần đăng nhập lại. Xu và đồ trên máy này vẫn còn.</p>${o('oMk', 'Mật khẩu', 'password')}<button class="chinh rong" id="oLai2">Đăng nhập lại</button>`
    : `<p><b>${esc(h.ten)}</b> ${t === 'on' ? 'đã lưu trên mạng. Ở máy khác, bấm Đã có tài khoản rồi nhập biệt danh và mật khẩu.' : 'chưa gửi được lên mạng. Có mạng lại là tự gửi.'}</p>${o('oMk', 'Mật khẩu mới')}<button class="rong" id="oDoiMk">Đổi mật khẩu</button><button class="rong" id="oThoat">Đăng xuất khỏi máy này</button>`;
  than.insertAdjacentHTML('beforeend', '<button class="rong" id="oTt">Tiến trình trong các game</button>'); $('oTt').onclick = () => moBang('ttcu');
  const bat = (i, f) => { if ($(i)) $(i).onclick = e => cho(e.target, f); }, mk = () => $('oMk').value;
  bat('oLuu', async () => { const ten = HS.tenSach($('oTen').value), x = { ...h, ten }; await MC.taoTk(x, mk()); HS.sua(y => { y.ten = ten; }); TT.dongBo(h.id); ta.k = S.bien1.ten = ten; N.phat(); veDau(); this.ve(); bao('Đã lưu. Nhớ giữ mật khẩu nhé.'); });
  bat('oLai2', async () => { await MC.vaoTk(h.ten, mk()); this.ve(); bao('Đã đăng nhập lại.'); });
  bat('oDoiMk', async () => { await MC.doiMk(h.id, mk()); this.ve(); bao('Đã đổi mật khẩu. Máy khác cần đăng nhập lại.'); });
  bat('oThoat', async () => { await TT.truocKhiRa(h.id); if (!await TT.donNguoi(h.id)) throw new Error('dang-choi'); try { await MC.raTk(h.id); } catch (e) { TT.vao(h.id); throw e; } N.ra(); moBang(HS.danhSach().length ? 'ai' : 'tao'); });
} };
MC.noi.doi = id => { const h = HS.toi(); if (!h || h.id !== id) return; if (mo !== 'tu') { ta.a = h.nv; S.datToi(h.nv); N.phat(); } veDau(); if (!$('nha').hidden) veNha(); if (mo === 'tk' && !$('oMk').value) BANG.tk.ve(); };
// ---- tiến trình trong các game ----
const luc = t => t ? 'Lưu lúc ' + new Date(t).toLocaleString('vi', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' }) : '';
BANG.tt = { ten: 'Chơi tiếp bản nào?', ve(hoi, xong) {
  than.innerHTML = `<p><b>${esc(TRO[hoi.tro].ten)}</b> có ${hoi.cach.length} bản khác nhau. Chọn bản muốn chơi tiếp. Bản còn lại vẫn được cất trong Tài khoản.</p><div class="kieu">${hoi.cach.map(c => `<button data-k="${c.k}" style="--c:#0f4c3a">${c.ten}<small>${esc([c.tom, luc(c.luc)].filter(Boolean).join('. '))}</small></button>`).join('')}</div>`;
  bam('[data-k]', (d, b) => cho(b, async () => { await TT.chon(hoi, d.k); xong(); }));
} };
BANG.ttcu = { ten: 'Tiến trình trong các game', cao: 1, async ve() {
  than.innerHTML = '<p>Đang xem…</p>'; const id = HS.toi().id; let r; try { r = await TT.banCu(id); } catch (e) { if (mo === 'ttcu') than.innerHTML = `<p>${MC.chuLoi(e)}</p>`; return; } if (mo !== 'ttcu') return;
  than.innerHTML = `<p>${MC.dangNhap(id) ? 'Đang đi theo tài khoản của bạn, máy nào đăng nhập cũng chơi tiếp được.' : 'Đang lưu trên máy này. Đặt mật khẩu trong Tài khoản để chơi tiếp ở máy khác.'}</p><div class="ban">${r.nay.map(x => `<div><span>${esc(TRO[x.tro].ten)} <em>${x.moi ? 'Chưa chơi' : esc(x.tom)}</em></span></div>`).join('')}</div>
  ${r.cu.length ? `<h3>Bản cũ đã cất</h3><p class="mo">Lấy bản cũ thì bản đang chơi được cất lại.</p><div class="ban">${r.cu.map(x => `<div><span>${esc(TRO[x.tro]?.ten || x.tro)} <em>${esc(x.tom)}. ${luc(x.luc) || 'Có trên máy này từ trước'}</em></span><button data-k="${x.k}">Lấy lại</button></div>`).join('')}</div>` : ''}<button class="rong" id="oLai">Quay lại Tài khoản</button>`;
  $('oLai').onclick = () => moBang('tk'); bam('[data-k]', (d, b) => { if (!b.dataset.chac) { b.dataset.chac = 1; b.textContent = 'Lấy thật?'; return; } cho(b, async () => { await TT.layCu(id, d.k); bao('Đã lấy lại bản cũ.'); this.ve(); }); });
} };
// ---- tổ ----
BANG.to = { ten: 'Tổ của mình', cao: 1, doi() { this.ve(); }, ve() {
  const h = HS.toi(), giu = $('oTo')?.value || '', ma = nhom.ma;
  than.innerHTML = (ma ? `<p>Ai có mã này thì vào được tổ, nên chỉ gửi cho người quen.</p><div class="so nho">${dep(ma)}</div><div class="hang"><button class="chinh" id="oChep">Chép link mời</button><button id="oPh">Phòng chơi chung</button><button id="oRa">Rời tổ</button></div>
  <h3>${nhom.ban.size + 1} người đang ở đây</h3><div class="ban"><div><span>${esc(h.ten)} <em>(bạn)</em></span></div>${[...nhom.ban.values()].map(b => `<div><span>${esc(b.k)} <em>${esc(dauDo(b))}</em></span></div>`).join('')}</div>${nhom.tram ? '' : `<p class="mo">${CUNG_NHA ? 'Đang tìm đường nối. Vẫn chơi một mình được trong lúc chờ.' : 'Đây là bản xem thử nên chưa gặp được máy khác.'}</p>`}`
    : `<p>Vào chung một tổ thì thấy nhau trong sảnh và mở phòng chơi cùng.</p><button class="chinh rong" id="oLap">Lập tổ mới</button><label for="oTo">Hoặc nhập mã tổ bạn gửi</label><input id="oTo" class="ma" maxlength="9" autocomplete="off" autocapitalize="characters" placeholder="ABCD-2345" value="${esc(giu)}"><button class="rong" id="oVao">Vào tổ</button><button class="rong" id="oMinh">Chơi một mình</button>`)
  + (MC.CO ? '<h3>Người chơi</h3><div class="hang"><button id="oTk">Tài khoản</button><button id="oDoi">Đổi người chơi</button></div>' : `<details><summary>Đổi người chơi, chuyển máy</summary><p class="mo">Nhân vật và xu lưu trên máy này. Muốn sang máy khác thì chép mã rồi dán ở máy đó.</p><button class="rong" id="oChuyen">Chép mã chuyển máy</button><button class="rong" id="oDoi">Đổi người chơi</button></details>`);
  if (ma) { $('oChep').onclick = () => chep(linkMoi(), 'Đã chép link mời vào tổ.'); $('oRa').onclick = () => { N.ra(); HS.sua(x => { x.to = ''; }); veDau(); this.ve(); }; }
  else { $('oLap').onclick = () => { noiTo(maMoi()); this.ve(); }; $('oVao').onclick = () => { const m = chuanMa($('oTo').value); if (!m) return bao('Mã tổ có 8 chữ và số, ví dụ ABCD-2345.'); noiTo(m); dong(); }; $('oMinh').onclick = dong; }
  if (MC.CO) $('oTk').onclick = () => moBang('tk'); else $('oChuyen').onclick = () => chep(HS.maChuyen(), 'Đã chép mã. Đừng đăng mã này lên chỗ công khai.'); $('oDoi').onclick = () => { N.ra(); moBang('ai'); };
  if (ma) $('oPh').onclick = () => moBang('phong');
} };
// ---- tủ đồ ----
let loai = 'toc', thu = null;
const thieu = () => { const h = HS.toi(); return [thu.toc, thu.ao, thu.mu, thu.giap, thu.lung, ...thu.deo].filter(k => k && !HS.co(h, k)); };
function boThu() { const h = HS.toi(); if (h) { thu = null; S.datToi(h.nv); } }
function thayDo() { if (!thieu().length) { HS.mac(thu); ta.a = HS.toi().nv; N.phat(); } S.datToi(thu); }
BANG.tu = { ten: 'Tủ đồ', soi: 1, ve() {
  const h = HS.toi(); thu = sach(h.nv); if (thu.d === 'cu' && (loai === 'toc' || loai === 'mu' || loai === 'deo')) loai = 'ao';
  this.trong();
}, trong() {
  const cu = thu.d === 'cu', L = LOAI.filter(l => !cu || ['ao', 'giap', 'lung'].includes(l[0]));
  than.innerHTML = `<div class="the">${L.map(([k, t]) => nut('l', k, t, k === loai)).join('')}</div>${loai === 'toc' ? mau('mt', MAUTOC, thu.mt) : ''}<div class="luoi">${(['toc', 'ao'].includes(loai) ? [] : [{ id: '', ten: 'Không' }]).concat(KHO.filter(k => k.loai === loai)).map(k => `<button data-k="${k.id}"><canvas width="168" height="168"></canvas>${esc(k.ten)}<small></small></button>`).join('')}</div><div class="mua"><span></span><button class="chinh" id="oMua"></button></div>`;
  bam('[data-l]', d => { loai = d.l; S.boAnh(); this.trong(); than.scrollTop = 0; }); bam('[data-mt]', d => { thu.mt = +d.mt; thayDo(); S.boAnh(); this.trong(); });
  bam('[data-k]', d => { const k = d.k; if (loai === 'deo') { thu.deo = !k ? [] : thu.deo.includes(k) ? thu.deo.filter(x => x !== k) : [...thu.deo, k].slice(-3); } else thu[loai] = k; thayDo(); this.gia(); });
  than.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k, v = { ...thu, deo: [] }; if (loai === 'deo') v.deo = k ? [k] : []; else v[loai] = k; if (loai !== 'lung') v.lung = ''; if (loai === 'toc') v.mu = ''; S.xinAnh(b.querySelector('canvas'), v, loai); });
  $('oMua').onclick = () => { const L = thieu(), tong = L.reduce((a, k) => a + DO[k].xu, 0); if (HS.toi().xu < tong) return bao('Chưa đủ xu. Chơi thêm vài trận nhé.'); if (L.every(k => HS.mua(k))) { thayDo(); veDau(); this.gia(); bao('Đã mặc đồ mới.'); } };
  this.gia();
}, gia() {
  const h = HS.toi(), L = thieu(), tong = L.reduce((a, k) => a + DO[k].xu, 0); than.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k, on = loai === 'deo' ? k ? thu.deo.includes(k) : !thu.deo.length : thu[loai] === k; b.setAttribute('aria-pressed', on); const s = b.querySelector('small'); s.className = k && !HS.co(h, k) ? 'xu' : ''; s.textContent = !k ? '' : HS.co(h, k) ? 'Đã có' : DO[k].xu; });
  than.querySelector('.mua').hidden = !L.length; if (L.length) { than.querySelector('.mua span').textContent = 'Đang mặc thử: ' + L.map(k => DO[k].ten).join(', '); $('oMua').textContent = `Mua ${tong} xu`; $('oMua').disabled = h.xu < tong; }
} };
// ---- chọn trò: kiểu game, rồi trò, rồi map ----
let cTro = '', cMap = '';
BANG.choi = { ten: 'Chơi gì nào?', ve(id) {
  if (id) return this.tro(id); $('tamTen').textContent = this.ten; const so = HS.toi().map.length;
  than.innerHTML = `<div class="kieu">${KIEU.map(k => `<button data-t="${k.tro[0].id}" style="--c:${k.mau}">${k.ten}<small>${k.tro.map(t => esc(t.ten)).join(', ')}</small></button>`).join('')}<button id="oKho" style="--c:#0f4c3a">Kho map của mình<small>${so ? so + ' map' : 'Chưa có map nào'}</small></button></div><p class="mo">Xu chỉ có được khi chơi, nhiều nhất ${HS.TRAN_NGAY} xu mỗi trò mỗi ngày.</p>`;
  bam('[data-t]', d => this.tro(d.t)); $('oKho').onclick = () => moBang('kho');
}, tro(id) {
  const t = TRO[id]; cTro = id; if (!t.map.some(m => m.id === cMap)) cMap = t.map[0]?.id || ''; $('tamTen').textContent = t.ten; const khoa = t.kin && !linkKin();
  than.innerHTML = `<p>${esc(t.ta)}</p>${khoa ? `<label for="oKin">Link trò do người nhà gửi</label><input id="oKin" inputmode="url" autocomplete="off"><button class="chinh rong" id="oMoKin">Mở trên máy này</button>` : `${t.map.length ? `<h3>Chọn map</h3><div class="luoi">${t.map.map(m => `<button data-m="${m.id}" aria-pressed="${m.id === cMap}"><span class="bd" style="--c:${m.mau}"></span>${esc(m.ten)}</button>`).join('')}</div>` : '<p class="mo">Map của trò này chọn ở bên trong.</p>'}<button class="chinh rong" id="oChoi">Chơi luôn</button>${nhom.ma ? `<button class="rong" id="oRu">${ta.h ? 'Chọn cho phòng của mình' : 'Mở phòng rủ bạn'}</button>` : ''}`}<button class="rong" id="oLai">Chọn kiểu khác</button>`;
  bam('[data-m]', (d) => { cMap = d.m; than.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === cMap)); }); $('oLai').onclick = () => this.ve();
  if (khoa) $('oMoKin').onclick = () => { if (linkKin($('oKin').value)) this.tro(id); else bao('Link này không đúng trò của nhà mình.'); };
  else { $('oChoi').onclick = () => choiTro(id, cMap); if (nhom.ma) $('oRu').onclick = () => { if (ta.h) N.suaPhong({ g: id, m: cMap, go: 0, c: '' }); else N.moPhong(id, cMap); moBang('phong'); }; }
} };
// ---- kho map dạng dữ liệu, gắn với tài khoản ----
BANG.kho = { ten: 'Kho map của mình', cao: 1, ve() {
  const h = HS.toi(), khac = S.sanh.map.id !== 'sanh';
  than.innerHTML = `${khac ? '<button class="chinh rong" id="oSanh">Về sảnh chung</button>' : ''}<div class="ban">${h.map.map(m => `<div><span>${esc(m.ten)} <em>${m.khoi.length} khối</em></span><button data-di="${m.id}">${moGame(m) ? 'Chơi' : 'Vào'}</button><button data-bo="${m.id}">Xoá</button></div>`).join('') || '<p>Chưa có map nào.</p>'}</div><details ${h.map.length ? '' : 'open'}><summary>Thêm map bằng mã</summary><textarea id="oMap" aria-label="Mã map" placeholder='{"v":1,"ten":"Đảo nhỏ","khoi":[…]}'></textarea><div class="hang"><button id="oThem">Thêm vào kho</button><button id="oMau">Chép map mẫu</button></div></details>`;
  if (khac) $('oSanh').onclick = () => { S.datMap(sanhGoc); den('sanh'); };
  bam('[data-di]', d => choiMap(d.di)); bam('[data-bo]', (d, b) => { if (b.dataset.chac) { HS.boMap(d.bo); this.ve(); } else { b.dataset.chac = 1; b.textContent = 'Xoá thật?'; } });
  $('oThem').onclick = () => { try { const m = HS.themMap($('oMap').value); this.ve(); bao(`Đã thêm ${m.ten}.`); } catch { bao('Mã map chưa đúng dạng.'); } };
  $('oMau').onclick = () => chep(JSON.stringify({ v: 1, ten: 'Đảo nhỏ', nen: { troi: '#8fd3f4', chan: '#fff0cf', dat: '#7cc46a', rong: 14 }, khoi: [{ h: 'hop', p: [0, 0, -4], s: [3, 1, 3], m: '#ffb703' }, { h: 'doc', p: [-2.5, 0, -4], s: [2, 1, 2], m: '#fb8500' }, { h: 'tru', p: [5, 0, 0], s: [1, 2, 1], m: '#8a5a36' }, { h: 'cau', p: [5, 1.6, 0], s: [3, 3, 3], m: '#3fae62', xuyen: 1 }], diem: [{ loai: 'xuatphat', p: [0, 0, 5], x: 180 }] }), 'Đã chép map mẫu.');
} };
// ---- phòng ----
BANG.phong = { ten: 'Phòng chơi chung', cao: 1, doi() { const a = document.activeElement?.id; if (a === 'oPhong') return; this.ve(); }, ve() {
  if (!nhom.ma) { than.innerHTML = '<p>Vào một tổ trước, rồi mở phòng rủ bạn chơi cùng.</p><button class="chinh rong" id="oDen">Vào tổ</button>'; $('oDen').onclick = () => moBang('to'); return; }
  if (!ta.r) {
    const L = N.phongMo(); than.innerHTML = `<button class="chinh rong" id="oMo">Mở phòng mới</button><label for="oPhong">Hoặc nhập mã phòng</label><input id="oPhong" class="ma" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="1234"><button class="rong" id="oVaoP">Vào phòng</button>${L.length ? `<h3>Phòng đang mở</h3><div class="ban">${L.map(b => `<div><span>${esc(b.k)} <em>${b.h.g ? esc(TRO[b.h.g].ten) : 'đang chọn trò'}</em></span><button data-r="${b.r}">Vào</button></div>`).join('')}</div>` : ''}`;
    $('oMo').onclick = () => { N.moPhong(); this.ve(); }; $('oVaoP').onclick = () => { if (!N.vaoPhong($('oPhong').value.trim())) return bao('Mã phòng có 4 số.'); document.activeElement.blur(); this.ve(); }; bam('[data-r]', d => { N.vaoPhong(d.r); this.ve(); }); return;
  }
  const c = N.chu(), la = !!c?.toi, t = c?.h.g ? TRO[c.h.g] : null, m = t?.map.find(x => x.id === c.h.m), L = N.trongPhong(ta.r);
  than.innerHTML = `<div class="hang" style="align-items:center"><div class="so" style="margin:0">${ta.r}</div><button class="${la ? '' : 'chinh'}" id="oMoi2">Chép link mời</button></div>${c ? `<p>${t ? `Trò: <b>${esc(t.ten)}</b>${m ? ', map ' + esc(m.ten) : ''}` : la ? 'Chọn trò cho cả phòng nhé.' : 'Chủ phòng đang chọn trò.'}</p>` : '<p>Chưa thấy chủ phòng này. Xem lại mã, hoặc chờ vài giây.</p>'}
  ${la ? `<div class="hang"><button id="oTro">${t ? 'Đổi trò' : 'Chọn trò'}</button>${t ? '<button class="chinh" id="oBat">Vào chơi cả phòng</button>' : ''}</div>` : c?.h.go && t ? '<button class="chinh rong" id="oTheo">Vào cùng chủ phòng</button>' : ''}
  <h3>Trong phòng</h3><div class="ban"><div><span>${esc(ta.k)} <em>${la ? '(bạn, chủ phòng)' : '(bạn)'}</em></span></div>${L.map(b => `<div><span>${esc(b.k)} <em>${b.i === c?.i ? 'chủ phòng' : ''}</em></span></div>`).join('')}</div><button class="rong" id="oRoi">Rời phòng</button>`;
  $('oMoi2').onclick = () => chep(linkMoi(ta.r), 'Đã chép link mời vào phòng.'); $('oRoi').onclick = () => { N.roiPhong(); this.ve(); }; if (la) { $('oTro').onclick = () => moBang('choi'); if (t) $('oBat').onclick = () => { N.suaPhong({ go: c.h.go + 1, c: '' }); choiTro(t.id, c.h.m, { chu: 1 }); }; } else if ($('oTheo')) $('oTheo').onclick = () => theo(c, 1);
} };
BANG.noi = { ten: 'Nói nhanh', ve() { const L = [...N.CAU, ...N.CHI.map(c => c[1])]; than.innerHTML = `<div class="noi">${L.map((c, i) => `<button data-c="${i}">${c}</button>`).join('')}</div>${MC.CO ? '<button class="rong" id="oNt">Nhắn tin trong tổ</button>' : ''}`; if (MC.CO) $('oNt').onclick = () => moBang('nhan'); bam('[data-c]', d => { N.noi(+d.c); S.dien(+d.c); if (innerWidth < 761) dong(); }); } };

const nhanTo = NT.dung({ $, esc, than, BANG, bao, moBang, dangMo: k => mo === k, vaoPhong: r => { N.vaoPhong(r); moBang('phong'); }, khiDem: (tin, viec) => { const n = tin + viec; $('soTin').hidden = !n; $('soTin').textContent = n > 99 ? '99+' : n; } });
// ---- vào trò ----
let dang = null;
let lanMo = 0; // mỗi lần bấm vào trò một số, bấm về giữa chừng thì lần đó bỏ
async function choiTro(id, map, { phong = '', chu = 0, hash = '', xuong = 0, ten = '' } = {}) {
  const t = TRO[id], u = diaChi(t); if (!u) { moBang('choi', id); return; } const url = (xuong ? XUONG : u) + (phong ? t.moi(phong) : hash);
  if (!CUNG_NHA) { moBang('ngoai', t, url); return; }
  thoat(); dong(); const h = HS.toi(), lan = ++lanMo; $('cho').innerHTML = '<p class="doi">Đang mở…</p>'; $('khung').hidden = false; $('kTen').textContent = ten || t.ten; $('kTin').textContent = ''; $('kXu').textContent = '+0'; let hoi = null;
  // bày đúng tiến trình của người này ra trước khi trò đọc
  try { hoi = await TT.san(h.id, xuong ? '' : id); } catch (e) { if (lan === lanMo) { thoat(); bao(MC.chuLoi(e)); } return; }
  if (lan !== lanMo || HS.toi()?.id !== h.id) { if (!dang) TT.tha(); return; } if (hoi) { thoat(); moBang('tt', hoi, () => choiTro(id, map, { phong, chu, hash, xuong, ten })); return; }
  t.chuanBi(map, h.ten); const f = document.createElement('iframe'); f.allow = 'autoplay; fullscreen; gamepad; clipboard-write; screen-wake-lock'; f.allowFullscreen = true; f.title = ten || t.ten; f.src = url; $('cho').replaceChildren(f); $('khung').hidden = false; $('kTen').textContent = ten || t.ten; $('kTin').textContent = chu ? t.online + ' Cả phòng sẽ tự vào theo.' : ''; f.onload = () => { try { f.contentWindow.focus(); } catch { /* trang khác nhà */ } };
  if (!xuong && !hash) HS.vuaChoi(id); dang = { id, t, f, chu, xuong, ho: h.id, xu: 0, dem: (xuong ? ['danh-nhau', 'ban-sung', 'choi', 'tiem'] : [id]).map(k => ({ id: k, t: TRO[k], le: 0, truoc: TRO[k].xu() })) }; $('kXu').textContent = '+0'; hien();
}
function demXu() { // xu = phần tăng thêm của các con số trong bản lưu của trò
  if (!dang || HS.toi()?.id !== dang.ho) return;
  for (const o of dang.dem) { const nay = o.t.xu(); nay.forEach(([v, k], i) => { o.le += Math.max(0, v - o.truoc[i][0]) * k; }); o.truoc = nay; const n = Math.floor(o.le); if (n < 1) continue; o.le -= n; const k = HS.thuong(o.id, n); if (k) { dang.xu += k; $('kXu').textContent = '+' + dang.xu; veDau(); } } // từ Xưởng có thể chơi thử cả đánh nhau lẫn bắn súng
}
function doPhong() { // chủ phòng vừa tạo phòng trong trò: đọc số phòng trên màn hình để bạn vào theo
  if (!dang?.chu || !ta.h) return; let c = ''; try { c = [...dang.f.contentDocument.querySelectorAll('.code')].map(e => e.textContent.trim()).find(s => /^\d{4,5}$/.test(s)) || ''; } catch { return; } if (c && c !== ta.h.c) { N.suaPhong({ c }); $('kTin').textContent = `Phòng ${c} đã báo cho cả nhóm.`; }
}
function thoat() { lanMo++; if (!dang) { if (!$('khung').hidden) { $('cho').replaceChildren(); $('khung').hidden = true; hien(); } return; } demXu(); const x = dang.xu; dang = null; $('cho').replaceChildren(); $('khung').hidden = true; if (ta.h?.go) N.suaPhong({ c: '', go: 0 }); hien(); veDau(); MC.dongBo(HS.toi()?.id); TT.tha(); TT.dongBo(HS.toi()?.id); if (x) bao(`Vừa kiếm được ${x} xu.`); gan(S.sanh.gan); }
$('bVe').onclick = thoat; setInterval(() => { demXu(); doPhong(); }, 1000);
BANG.ngoai = { ten: 'Mở trò', ve(t, url) { than.innerHTML = `<p>${esc(t.ten)} mở ở trang riêng. Ở bản xem thử này xu chưa chảy về Tổ Cú.</p><p><a class="lk" href="${esc(url)}" target="_blank" rel="noopener">Mở ${esc(t.ten)}</a></p>`; } };
// khách đi theo chủ phòng: có số phòng trong trò là vào thẳng
let daTheo = '';
function theo(c, tay) { const k = c.i + c.h.go + c.h.c; if (!c.h.g || !tay && (!c.h.c || k === daTheo)) return; daTheo = k; const t = TRO[c.h.g]; if (!diaChi(t)) { if (tay || mo !== 'choi') { bao('Trò này cần link người nhà gửi.'); moBang('choi', t.id); } return; } if (!c.h.c) { bao('Chủ phòng đang tạo phòng trong trò, chờ chút nhé.'); return; } choiTro(t.id, c.h.m, { phong: c.h.c }); }
nhom.doi = () => { veDau(); nhoBan(); if (!$('nha').hidden) veNha(); N.kePhong(); const c = N.chu(); if (c && !c.toi && c.h.go && c.h.c && !dang) theo(c); if (['to', 'phong'].includes(mo)) veLai(); };

// ---- trang chủ: ảnh bìa to, bấm một cái là vào chơi ----
const dauDo = b => b.r && b.h ? 'mở phòng ' + b.r : b.s === 'nha' ? 'ở trang chủ' : b.s === 'xuong' ? 'đang ở Xưởng' : b.s === 'map' ? 'ở map riêng' : b.s ? 'chơi ' + TRO[b.s].ten : 'ở sảnh';
// nhớ các bạn đã gặp trong tổ này để hiện cả khi bạn chưa vào
const docBan = () => { try { const d = JSON.parse(localStorage.getItem('tocu-ban')); return d?.ma === nhom.ma && Array.isArray(d.L) ? d.L : []; } catch { return []; } };
function nhoBan() { if (!nhom.ma || !nhom.ban.size) return; const moi = [...nhom.ban.values()].map(b => ({ k: b.k, a: b.a })), L = [...moi, ...docBan().filter(x => !moi.some(y => y.k === x.k))].slice(0, 16), s = JSON.stringify({ ma: nhom.ma, L }); try { if (localStorage.getItem('tocu-ban') !== s) localStorage.setItem('tocu-ban', s); } catch { /* máy không cho lưu */ } }
const biaMap = m => { const b = m.luat?.bia; return typeof b === 'string' && b.length <= 6000 && /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(b) ? `<img src="${b}" alt="">` : `<i style="background:linear-gradient(${m.nen.troi} 58%,${m.nen.dat} 58%)"></i>`; };
const anhTro = id => `<img src="bia/${id}.webp" alt="" draggable="false">`;
async function choiMap(id) {
  const m = HS.toi().map.find(x => x.id === id); if (!m) return; HS.vuaChoi('map:' + id);
  if (moGame(m)) return choiTro(troCua(m), '', { hash: moGame(m), ten: m.ten }); S.datMap(m); den('sanh');
}
let coXuong = null; async function moXuong(hash = '') { coXuong ??= fetch(XUONG, { method: 'HEAD' }).then(r => r.ok, () => false); if (await coXuong) choiTro('danh-nhau', '', { xuong: 1, hash, ten: 'Xưởng' }); else { coXuong = null; moBang('kho'); } }
const gameTo = GT.dung({ $, esc, than, BANG, bao, moBang, dangMo: k => mo === k, choiMap, biaMap, veNha: () => { if (!$('nha').hidden) veNha(); } });
let htmlCu = '';
function veNha() {
  const h = HS.toi(); if (!h) return; const B = [...nhom.ban.values()], vang = docBan().filter(x => x.k !== h.ten && !B.some(b => b.k === x.k)), dem = id => B.filter(b => b.s === id).length, kem = (id, chu) => dem(id) ? `<small class="on">${dem(id)} bạn đang chơi</small>` : `<small>${esc(chu)}</small>`;
  const T = Object.values(TRO).sort((a, b) => dem(b.id) - dem(a.id)), gan = h.gan.map(x => x.startsWith('map:') ? h.map.find(m => 'map:' + m.id === x) : TRO[x]).filter(Boolean).slice(0, 6), la = m => !TRO[m.id];
  const html = `<div class="ntop"><button id="nToi"><canvas width="168" height="168" data-a="toi"></canvas><b>${esc(h.ten)}</b></button><span class="xu">${h.xu.toLocaleString('vi')}</span></div>
  ${ta.r ? `<button class="nphong" id="nPhong"><b>Phòng ${ta.r}</b><span>${N.trongPhong(ta.r).length + 1} người trong phòng</span></button>` : ''}
  <h2>Bạn bè${B.length ? ` (${B.length})` : ''}</h2><div class="nban"><button id="nMoi"><span class="tron"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4h3v6.500H20v3h-6.500V20h-3v-6.500H4v-3h6.500z"/></svg></span><b>${nhom.ma ? 'Mời bạn' : 'Vào tổ'}</b><small>${nhom.ma ? 'gửi link' : 'gặp bạn bè'}</small></button>${B.map(b => `<button data-b="${b.i}"><span class="tron on"><canvas width="168" height="168" data-a="${b.i}"></canvas></span><b>${esc(b.k)}</b><small>${esc(b.r && b.h ? 'mở phòng' : dauDo(b))}</small></button>`).join('')}${vang.map((b, i) => `<button data-v="${i}" class="vang"><span class="tron"><canvas width="168" height="168" data-v="${i}"></canvas></span><b>${esc(b.k)}</b><small>chưa vào</small></button>`).join('')}</div>
  ${gan.length ? `<h2>Chơi tiếp</h2><div class="ntiep">${gan.map(x => `<button data-${la(x) ? 'map' : 'choi'}="${x.id}"><span class="bia">${la(x) ? biaMap(x) : anhTro(x.id)}</span><b>${esc(x.ten)}</b></button>`).join('')}</div>` : ''}
  <h2>Chọn game</h2><div class="ngame">${T.map((t, i) => `<div class="gm${i ? '' : ' to'}"><button data-choi="${t.id}"><span class="bia">${anhTro(t.id)}</span><b>${esc(t.ten)}</b>${kem(t.id, t.kieu.ten)}</button><button class="ru" data-ru="${t.id}" aria-label="Rủ bạn chơi ${esc(t.ten)}">Rủ bạn</button></div>`).join('')}<div class="gm rg"><button id="nSanh"><span class="bia">${anhTro('sanh')}</span><b>Sảnh Tổ Cú</b>${kem('', 'Đi dạo và gặp nhau')}</button></div></div>
  ${gameTo.html()}
  <h2>Game của mình</h2><div class="ncua"><div class="gm"><button id="nTao"><span class="bia tao"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4h3v6.500H20v3h-6.500V20h-3v-6.500H4v-3h6.500z"/></svg></span><b>Tạo game mới</b><small>Trong Xưởng</small></button></div>${h.map.map(m => `<div class="gm"><button data-map="${m.id}"><span class="bia">${biaMap(m)}</span><b>${esc(m.ten)}</b><small>${m.kieu === 'dau' ? 'Map đấu' : m.kieu === 'sung' ? 'Map bắn súng' : m.kieu === 'ai-dau' ? 'Vượt ải' : m.kieu === 'tiem' ? 'Tiệm' : m.kieu === 'choi' ? TRO.choi.map.find(k => k.id === m.luat.the)?.ten || 'Thử thách' : 'Map đi dạo'}</small></button>${moGame(m) ? `<button class="ru" data-sua="${m.id}" aria-label="Sửa ${esc(m.ten)}">Sửa</button>` : ''}</div>`).join('')}</div>${h.map.length ? '<button id="nKho">Xoá hoặc thêm bằng mã</button>' : ''}`;
  const key = html + JSON.stringify([h.nv, B.map(b => b.ak), vang]); if (key === htmlCu) return; htmlCu = key; const e = $('trang'), cuon = [...e.querySelectorAll('.nban,.ntiep')].map(x => x.scrollLeft); e.innerHTML = html; e.querySelectorAll('.nban,.ntiep').forEach((x, i) => { x.scrollLeft = cuon[i] || 0; });
  e.querySelectorAll('canvas').forEach(c => S.xinAnh(c, c.dataset.v ? vang[c.dataset.v].a : c.dataset.a === 'toi' ? h.nv : nhom.ban.get(c.dataset.a).a, 'mat')); S.xinAnh($('day').querySelector('canvas'), h.nv, 'mat');
  const q = (s, f) => e.querySelectorAll(s).forEach(b => { b.onclick = () => f(b.dataset); });
  q('[data-choi]', d => choiTro(d.choi, '')); q('[data-gt]', d => moBang('gameto', d.gt)); q('[data-ru]', d => moBang('choi', d.ru)); q('[data-map]', d => choiMap(d.map)); q('[data-sua]', d => moXuong('#sua-' + d.sua)); q('button[data-b]', d => moBang('ban', d.b)); q('button[data-v]', d => { bao(vang[d.v].k + ' chưa vào Tổ Cú.'); });
  $('nToi').onclick = () => moBang(MC.CO ? 'tk' : 'to'); $('nMoi').onclick = () => nhom.ma ? chep(linkMoi(ta.r), 'Đã chép link mời. Gửi cho bạn nhé.') : moBang('to'); $('nSanh').onclick = () => den('sanh'); $('nTao').onclick = () => moXuong('#tao'); if ($('nPhong')) $('nPhong').onclick = () => moBang('phong'); if ($('nKho')) $('nKho').onclick = () => moBang('kho');
}
BANG.ban = { ten: 'Bạn', ve(i) {
  const b = nhom.ban.get(i); if (!b) { dong(); return; } $('tamTen').textContent = b.k; const t = TRO[b.s];
  than.innerHTML = `<p>${esc(b.k)} ${esc(dauDo(b))}.</p>${b.r ? '<button class="chinh rong" id="oCung">Vào chơi cùng</button>' : t ? `<button class="chinh rong" id="oCung">Chơi ${esc(t.ten)}</button><p class="mo">${esc(b.k)} đang chơi riêng. Muốn vào cùng một trận thì mở phòng rủ bạn.</p>` : '<button class="chinh rong" id="oCung">Gặp ở sảnh</button>'}<button class="rong" id="oRuB">${ta.r ? 'Xem phòng của mình' : 'Mở phòng rủ bạn'}</button>`;
  $('oCung').onclick = () => { if (b.r) { N.vaoPhong(b.r); moBang('phong'); } else if (t) choiTro(t.id, ''); else den('sanh'); }; $('oRuB').onclick = () => { if (!ta.r) N.moPhong(); moBang('phong'); };
} };
$('day').onclick = e => { const k = e.target.closest('button')?.dataset.d; if (k === 'nha') { $('nha').scrollTo({ top: 0, behavior: 'smooth' }); } else if (k === 'xuong') moXuong(); else if (k) moBang(k); }; $('man').onclick = () => { if (mo && !BANG[mo].batbuoc) dong(); };

// ---- cổng ----
function gan(g) { const on = g && !mo && !dang && o === 'sanh'; $('goi').hidden = !on; if (on) { $('bGoi').textContent = 'Vào ' + TRO[g].ten; $('bGoi').onclick = () => moBang('choi', g); } }
S.sanh.khiGan = gan; addEventListener('keydown', e => { if (e.code === 'Enter' && !$('goi').hidden && !/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) $('bGoi').click(); });
$('bNhay').addEventListener('pointerdown', S.nhay); $('duoi').onclick = e => { const k = e.target.closest('button')?.dataset.mo; if (k) mo === k ? dong() : moBang(k); }; $('bNha').onclick = e => { e.stopPropagation(); den('nha'); }; $('bTo').onclick = () => moBang('tu'); $('bMang').onclick = () => moBang('to');
addEventListener('storage', e => { if (e.key === 'tocu1') { veDau(); if (!$('nha').hidden) veNha(); } });

try {
  sanhGoc = kiemMap(await (await fetch('map/sanh.json')).json()); S.datMap(sanhGoc); S.chay(); $('tai').hidden = true;
  TT.chay(); MC.chay(); if (HS.toi()) { vaoCho(); MC.dongBo(HS.toi().id); } else moBang(HS.danhSach().length ? 'ai' : 'tao');
  if (!HS.luuDuoc) bao('Trình duyệt này không cho lưu, nên đóng trang là mất xu và đồ.');
} catch (e) { console.error(e); $('tai').hidden = false; $('tai').textContent = 'Máy này chưa mở được hình 3D. Bạn thử cập nhật trình duyệt nhé.'; }
window.tocu = { S, N, HS }; // để kiểm tra
