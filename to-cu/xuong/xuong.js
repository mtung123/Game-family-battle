// Xưởng: tạo game mới, dựng map 3D bằng tay hoặc bằng câu lệnh, xếp ải nhiều chặng.
// Kiểu game mới sau này (vượt chướng ngại, trốn tìm...) là thêm một mục vào KIEU và một màn dựng riêng.
import { DO, LOAI, CANH, CHE, MUC, SAN, MAX_CHANG, GIOI_HAN, SUNG, CHOI, LOAI_CHOI, NHAN, dung, moi, aiMoi, sachAi, sachMon } from './do.js';
import { docLuat, cauThe } from './luat.js';
import { veBangThe } from './bang-the.js';
import { THE, laThe, dungNen, docDon, datCho, soat, noiDuong } from './the.js';
import * as K from './kho.js';
import * as G from './mon-ghep.js';
import { moKhoDo, luuMon, monTheoTen } from './kho-do.js';
import { lamViec, hieu, hieuAi, hieuNhanh, donGian, dapChao, hoiAI, xemLuot, tomTat } from './lenh.js';
import { CAY, GIAI, kieuLa } from './hoi.js';
import { MAU as TIEM, moiTiem } from '../tiem/du-lieu.js';
import { taoSua } from '../tiem/sua.js';
import { VO_SI, ten as tenVS, so as soVS } from './vosi.js';

const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let hBao; const bao = s => { $('bao').textContent = s; $('bao').classList.add('on'); clearTimeout(hBao); hBao = setTimeout(() => $('bao').classList.remove('on'), 2800); };
const man = k => { for (const i of ['nha', 'map', 'ai', 'tiem']) $(i).hidden = i !== k; };
const mo = h => { $('bang').innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; $('bang').hidden = false; }, dong = () => { $('bang').hidden = true; };
$('bang').addEventListener('click', e => { if (e.target.id === 'bang' || e.target.closest('[data-dong]')) dong(); });
const nho = new Image(); nho.src = '../dau/faces.webp';
const mat = (c, i) => { c.width = c.height = 128; const f = () => c.getContext('2d').drawImage(nho, (i % 6) * 256, (i / 6 | 0) * 256, 256, 256, 0, 0, 128, 128); nho.complete && nho.naturalWidth ? f() : nho.addEventListener('load', f, { once: true }); };
const veMat = goc => goc.querySelectorAll('canvas[data-v]').forEach(c => mat(c, soVS(c.dataset.v)));
const ban = x => x.kieu === 'sung', la = x => x.kieu === 'choi'; // la: kiểu chạy ở choi/, chi tiết trong the.js
// ?tu=sung: vào từ sảnh game bắn súng, nên chỉ bày phần bắn súng và có nút về lại game đó
const TU_SUNG = new URLSearchParams(location.search).get('tu') === 'sung', VE_SUNG = '../../ban-sung/';
const oChe = () => Object.entries(CHE).map(([k, c]) => `<button data-e="${k}"><b>${c.ten}</b><small>${c.ta}</small></button>`).join('');
const choi = (kieu, id) => { try { sessionStorage.setItem('tocu-tu-xuong', id); sessionStorage.setItem('tocu-xuong-q', TU_SUNG ? '?tu=sung' : ''); } catch { /* bỏ qua */ } location.href = kieu === 'sung' ? `../../ban-sung/#map-${id}` : kieu === 'choi' ? `../choi/#map-${id}` : kieu === 'tiem' ? `../tiem/#map-${id}` : `../dau/#${kieu}-${id}`; };
const DAY = 'Kho đã đủ 30 game. Xoá bớt một game cũ rồi lưu lại nhé.';

// ---- màn đầu ----
const KIEU = [['map', 'Đấu võ', 'Dựng võ đài của mình, đấu với máy, hai người hoặc qua mạng', '#d92b34'], ['sung', 'Bắn súng', 'Dựng sân đấu súng, chơi với rô-bốt hoặc cả nhóm qua mạng', '#0b8a6a'], ['ai', 'Vượt ải', 'Xếp các chặng, chọn đối thủ và trùm cuối', '#2b6fd6'], ['tiem', 'Mở tiệm', 'Tiệm bánh, trà sữa, kem, spa thú cưng… tự nghĩ món, đón khách từng ngày', '#a61e4d'], ...Object.entries(THE).map(([k, g]) => ['choi-' + k, g.ten, g.ta, g.mau])];
function veNha() {
  man('nha'); history.replaceState(null, '', location.pathname + location.search); const M = [...K.mapSung(), ...(TU_SUNG ? [] : [...K.mapTiem(), ...K.mapChoi(), ...K.mapDau()])], A = TU_SUNG ? [] : K.ai();
  const the = (x, k) => { const c = CANH[x.canh] || { troi: '#2b6fd6', dat: '#16345f' }; return `<div class="the1"><div class="bia" style="--a:${c.troi};--b:${c.dat}${x.bia ? `;background-image:url(${x.bia})` : ''}"></div><b>${esc(x.ten)}</b><em>${k === 'ai' ? `Vượt ải, ${x.chang.length} chặng` : x.kieu === 'tiem' ? `${TIEM[x.loai].ten}, ${x.mon.length} món${x.tu ? `, làm lại từ tiệm của ${esc(x.tu)}` : ''}` : la(x) ? THE[x.the].ten + (x.tu ? `, làm lại từ game của ${esc(x.tu)}` : '') : ban(x) ? (x.che ? CHE[x.che].ten : 'Bắn súng') : 'Đấu võ'}</em><div class="n"><button class="chinh" data-choi="${k}-${x.id}">Chơi</button><button data-sua="${x.id}">Sửa</button><button data-gui="${x.id}">Gửi bạn</button><button data-bo="${x.id}">Xoá</button></div></div>`; };
  $('nha').innerHTML = `${TU_SUNG ? '<div class="hang trai" style="margin-bottom:12px"><button class="chinh" data-vesung>Về Chiến Trường Súng</button></div>' : ''}<h1>${TU_SUNG ? 'Xưởng: tự xây map bắn súng' : 'Tạo game mới'}</h1>${TU_SUNG ? '' : '<button class="cung" data-cung><canvas data-v="cumun" aria-hidden="true"></canvas><span>Làm game cùng Harry<small>Chưa biết làm game gì? Trả lời vài câu, Harry dựng cho xem ngay</small></span></button><p class="mo">Hoặc chọn sẵn một kiểu:</p>'}<div class="moi">${KIEU.filter(([k]) => !TU_SUNG || k === 'sung').map(([k, t, m, c]) => `<button data-moi="${k}" style="--c:${c}">${t}<small>${m}</small></button>`).join('')}</div><p class="mo">${TU_SUNG ? 'Mỗi map chọn một luật: bắn theo đội, đoạt cờ, trốn tìm hoặc đua về đích. Xây xong, chọn map đó khi tập hoặc khi tạo phòng online.' : 'Map bắn súng có thêm luật đoạt cờ.'}</p>
  <h2>${TU_SUNG ? 'Map của mình' : 'Game của mình'}</h2>${A.length + M.length ? `<div class="kho">${A.map(x => the(x, 'ai')).join('')}${M.map(x => the(x, x.kieu === 'tiem' ? 'tiem' : la(x) ? 'choi' : ban(x) ? 'sung' : 'map')).join('')}</div>` : '<p>Chưa có game nào. Bấm một kiểu ở trên để làm game đầu tiên nhé.</p>'}
  <div class="hang trai" style="margin-top:16px"><button data-nhan>Nhập mã bạn gửi</button>${parent === window && !TU_SUNG ? '<button data-sanh>Về Tổ Cú</button>' : ''}</div>`;
  veMat($('nha'));
}
function hoiDoiKieu(c) { // kiểu game gắn với bộ đồ và luật riêng, nên đổi kiểu là làm một game mới
  const k = kieuCua(c), co = c.loai === 'ai' ? c.hp.x.length : c.loai === 'tiem' ? SUA().co() : b.do.length; mo(`<h2>${k.ten}</h2><p>${k.ta}</p><p>${co ? 'Muốn kiểu khác thì mình làm một game mới. Game này vẫn được giữ trong Game của mình.' : 'Chưa dựng gì nên đổi kiểu thoải mái.'}</p><button class="chinh" data-doikieu>Chọn kiểu khác</button><button class="phu" data-dong>Giữ kiểu này</button>`);
  $('bang').querySelector('[data-doikieu]').onclick = () => { if (c.loai === 'tiem' ? !SUA().cat() : c.loai !== 'ai' && doi && b.do.length && !luu()) return; clearTimeout(hLuu); if (!co) doi = 0; locKieu(); };
}
// ---- trắc nghiệm lọc ra kiểu game, miễn phí ----
function locKieu(nut = CAY, truoc = []) {
  const ve = (noi, L) => { mo(`<div class="loc"><div class="h"><canvas data-v="cumun" aria-hidden="true"></canvas><p>${esc(noi)}</p></div><div class="chon">${L.map((o, i) => `<button data-i="${i}"${o.sap ? ' class="sap"' : ''}>${esc(o.ten)}${o.sap ? '<small>sắp có</small>' : ''}</button>`).join('')}</div>${truoc.length ? '<button class="phu" data-lui>Chọn kiểu khác</button>' : ''}<button class="phu" data-dong>Thôi</button></div>`); veMat($('bang')); $('bang').querySelector('[data-lui]')?.addEventListener('click', () => locKieu(truoc.at(-1), truoc.slice(0, -1))); $('bang').querySelector('.chon').onclick = e => { const i = e.target.closest('button')?.dataset.i; if (i !== undefined) chon1(L[i]); }; };
  const chon1 = o => {
    if (o.tiep) return locKieu(o.tiep, [...truoc, nut]);
    if (!o.chot && !o.sap) { truoc = [...truoc, nut]; const k = kieuLa(o.loai, o.the || o.che || o.tiem); return ve(`Vậy mình sắp làm game ${k.ten}. ${k.ta} Đúng ý bạn chưa?`, [{ ...o, chot: 1, ten: 'Đúng rồi, làm thôi!' }]); }
    if (o.sap) { truoc = [...truoc, nut]; const k = kieuLa(o.gan.loai, o.gan.the || o.gan.che || o.gan.tiem); return ve(`Kiểu ${chuThuong(o.ten)} thì Tổ Cú chưa có. Bây giờ mình chỉ làm được kiểu gần giống là ${k.ten}. ${k.ta} Bạn muốn làm thử không?`, [{ ...o.gan, chot: 1, ten: 'Ừ, làm ' + k.ten }]); }
    if (K.tatCa().length >= 30) return bao(DAY); dong(); if (o.loai === 'ai') moAi(aiMoi(), 1); else if (o.loai === 'tiem') SUA().mo(moiTiem(o.tiem), 1); else moMap(Object.assign(moi(o.loai, o.the), o.che !== undefined ? { che: o.che } : {}), 1);
  };
  ve(nut.hoi, nut.chon);
}
$('nha').onclick = e => {
  const t = e.target.closest('button'), d = t?.dataset; if (!d) return;
  if ('cung' in d) locKieu(); else if (d.moi) taoMoi(d.moi); else if (d.choi) { const [k, id] = d.choi.split('-'); choi(k, id); } else if (d.sua) sua(d.sua);
  else if (d.bo) { if (t.dataset.chac) { K.bo(d.bo); veNha(); } else { t.dataset.chac = 1; t.textContent = 'Xoá thật?'; } }
  else if (d.gui) gui(d.gui); else if ('nhan' in d) nhan(); else if ('vesung' in d) location.href = VE_SUNG; else if ('sanh' in d) location.href = '../';
};
const timMap = id => [...K.mapDau(), ...K.mapSung(), ...K.mapChoi(), ...K.mapTiem()].find(x => x.id === id);
function gui(id) {
  const m = timMap(id), a = K.ai().find(x => x.id === id), ma = m ? K.maMap(m) : K.maAi(a);
  mo(`<h2>Gửi ${esc((m || a).ten)}</h2><p>Chép mã này gửi cho bạn. Bạn mở Xưởng, bấm Nhập mã bạn gửi rồi dán vào.</p><textarea id="oMa" readonly>${ma}</textarea><button class="chinh" id="oChep">Chép mã</button><button class="phu" data-dong>Đóng</button>`);
  $('oChep').onclick = async () => { try { await navigator.clipboard.writeText(ma); bao('Đã chép mã.'); dong(); } catch { $('oMa').select(); bao('Bấm giữ vào mã để chép nhé.'); } };
}
function nhan() {
  mo('<h2>Nhập mã bạn gửi</h2><textarea id="oMa" aria-label="Mã game" placeholder="Dán mã bắt đầu bằng TCX1"></textarea><button class="chinh" id="oLay">Lấy game</button><button class="phu" data-dong>Đóng</button>');
  $('oLay').onclick = () => { try { const t = K.nhapMa($('oMa').value); dong(); veNha(); bao(`Đã thêm ${t}.`); } catch (e) { bao(e.message === 'đầy' ? DAY : 'Mã này không đọc được. Chép lại đủ cả mã nhé.'); } };
}
function taoMoi(k) {
  if (K.tatCa().length >= 30) return bao(DAY);
  if (k === 'ai') { mo('<h2>Ải mới</h2><label for="oTen">Tên ải</label><input id="oTen" maxlength="30" autocomplete="off" placeholder="Ví dụ: Giải cứu kẹo"><button class="chinh" id="oDi">Bắt đầu xếp chặng</button><button class="phu" data-dong>Thôi</button>'); $('oDi').onclick = () => { const a = aiMoi(); a.ten = $('oTen').value.trim() || a.ten; dong(); moAi(a); }; return; }
  if (k.startsWith('choi-')) return taoChoi(k.slice(5));
  if (k === 'tiem') return locKieu(CAY.chon.find(o => o.tiep?.chon.some(p => p.ten === 'Mở tiệm')).tiep.chon[0].tiep, [CAY]);
  let canh = 'dongco', nhe = 0, che = ''; const nut = () => $('bang').querySelectorAll('[data-c],[data-n],[data-e]').forEach(b => b.setAttribute('aria-pressed', b.dataset.e !== undefined ? b.dataset.e === che : b.dataset.c ? b.dataset.c === canh : +b.dataset.n === nhe));
  mo(`<h2>${k === 'sung' ? 'Sân bắn súng mới' : 'Võ đài mới'}</h2><label for="oTen">Tên game</label><input id="oTen" maxlength="30" autocomplete="off" placeholder="Ví dụ: ${k === 'sung' ? 'Pháo đài cát' : 'Đảo khủng long'}">${k === 'sung' ? `<label>Luật chơi</label><div class="che">${oChe()}</div>` : ''}<label>Ở đâu?</label><div class="luoi">${oCanh()}</div><label>Luật nhảy</label><div class="hang"><button data-n="0">Nhảy thường</button><button data-n="1">Nhảy cao như trên mặt trăng</button></div><button class="chinh" id="oDi">Bắt đầu dựng</button><button class="phu" data-dong>Thôi</button>`);
  nut(); $('bang').firstElementChild.onclick = e => { const d = e.target.closest('button')?.dataset; if (d?.c) canh = d.c; else if (d?.n) nhe = +d.n; else if (d?.e !== undefined) che = d.e; else return; nut(); };
  $('oDi').onclick = () => { const b = moi(k); Object.assign(b, { canh, nhe, che, ten: $('oTen').value.trim() || b.ten }); dong(); moMap(b); };
}
// kiểu chạy ở choi/: chọn vài nút rồi dựng nền ngay, không tốn lượt AI
function taoChoi(the) {
  const ct = { canh: 'dongco', kho: 0, dai: 2 }, g = THE[the], M = the === 'tudo' ? Object.entries(g.hoi[0].ct).map(([t, o]) => [o.mau, t]) : null; if (M) ct.mau = M[0][0]; const nut = () => $('bang').querySelectorAll('[data-c],[data-kho],[data-dai],[data-mau]').forEach(x => x.setAttribute('aria-pressed', x.dataset.mau ? x.dataset.mau === ct.mau : x.dataset.c ? x.dataset.c === ct.canh : x.dataset.kho ? +x.dataset.kho === ct.kho : +x.dataset.dai === ct.dai)), hang = (k, L) => `<div class="hang">${L.map((t, i) => `<button data-${k}="${k === 'dai' ? i + 1 : i}">${t}</button>`).join('')}</div>`;
  mo(`<h2>${g.ten}</h2><p>${g.ta}</p><label for="oTen">Tên game</label><input id="oTen" maxlength="30" autocomplete="off" placeholder="Ví dụ: ${g.ten} của mình">${M ? `<label>Bắt đầu từ mẫu nào?</label><div class="hang">${M.map(([k, t]) => `<button data-mau="${k}">${t}</button>`).join('')}</div>` : ''}<label>Khó cỡ nào?</label>${hang('kho', ['Dễ', 'Vừa', 'Khó'])}<label>To cỡ nào?</label>${hang('dai', ['Nhỏ', 'Vừa', 'To'])}<label>Ở đâu?</label><div class="luoi">${oCanh()}</div><button class="chinh" id="oDi">Dựng nền ngay</button><button class="phu" data-dong>Thôi</button>`);
  nut(); $('bang').firstElementChild.onclick = e => { const d = e.target.closest('button')?.dataset; if (d?.mau) ct.mau = d.mau; else if (d?.c) ct.canh = d.c; else if (d?.kho) ct.kho = +d.kho; else if (d?.dai) ct.dai = +d.dai; else return; nut(); };
  $('oDi').onclick = () => { const x = moi('choi', the); Object.assign(x, dungNen(the, { ...ct, hat: hatMoi() }), { ten: $('oTen').value.trim() || `${g.ten} ${CANH[ct.canh].ten}`.slice(0, 30) }); dong(); moMap(x, 0, 1); };
}
const hatMoi = () => Math.floor(Math.random() * 1e6);
const oCanh = () => Object.entries(CANH).map(([k, c]) => `<button data-c="${k}"><span class="troi" style="--a:${c.troi};--b:${c.chan};--d:${c.dat}"></span>${c.ten}</button>`).join('');
function sua(id) { const m = timMap(id); if (m) return m.kieu === 'tiem' ? SUA().mo(m) : moMap(m); const a = K.ai().find(x => x.id === id); if (a) return moAi(a); veNha(); bao('Không thấy game này. Có thể đã xoá rồi.'); }

// ---- trò chuyện với Harry, dùng chung cho map và ải ----
// Nói chuyện là miễn phí: câu đơn giản làm ngay, ý lớn thì Harry hỏi trắc nghiệm rồi gom vào một đơn sửa được. Bấm Làm mới nhờ AI, tốn 1 lượt.
// Một game làm qua vài công đoạn (GIAI trong hoi.js), mỗi công đoạn một đơn, một lượt, và chỉ sửa đúng phần đó.
// c: { loai, tin: [{ ai, noi, cu, moi, phan }], goi, cho, phan, don, kho: đơn để dành của phần khác, buoc, con, tay, hp }. cu và moi là bản trước và sau khi Harry sửa. Chỉ giữ trong lúc mở trang.
// hp: { x: các công đoạn đã làm, n: số lượt AI đã dùng }, cất trên máy theo mã game.
const KHOA_HP = 'tocu-xuong-hp', docHp = () => { try { return JSON.parse(localStorage.getItem(KHOA_HP)) || {}; } catch { return {}; } };
function luuHp(c) { const id = c.layId(); if (!id) return; const co = new Set(K.tatCa().map(m => m.id)), h = docHp(); h[id] = c.hp; for (const k in h) if (!co.has(k)) delete h[k]; try { localStorage.setItem(KHOA_HP, JSON.stringify(h)); } catch { /* bỏ qua */ } }
const BO_QUA = 'Harry chọn giúp', HOI_DI = 'Lên kịch bản cùng Harry', LAM = 'Làm phần ', chuThuong = s => s[0].toLowerCase() + s.slice(1);
function moiChat(loai, noi, goi, id, layId) { const h = docHp()[id], c = { loai, tin: [{ ai: 1, noi }], goi, cho: 0, phan: '', don: '', kho: {}, buoc: -1, layId, hp: { x: Array.isArray(h?.x) ? h.x : [], n: h?.n || 0 }, ve() {} }; xemLuot().then(o => { Object.assign(c, o); c.ve(); }); return c; }
const kieuCua = c => c.kieu?.() || kieuLa(c.loai, c.loai === 'sung' ? b.che : ''), mienPhi = (c, phan) => (laThe(c.loai) || c.loai === 'tiem') && phan === 'nen'; // nền của các kiểu ở choi/ dựng ngay trên máy
const phanCua = (c, id = c.phan) => GIAI[c.loai].find(g => g.id === id), conLai = c => GIAI[c.loai].filter(g => !c.hp.x.includes(g.id));
const goiPhan = c => conLai(c).slice(0, 2).map(g => g.id === 'nen' ? HOI_DI : LAM + chuThuong(g.ten));
function ghiDon(c, y) { y = y.trim().replace(/[.\s]+$/, ''); if (y) c.don = (c.don.trim() ? c.don.trim().replace(/([^.!?])$/, '$1.') + ' ' : '') + y + '.'; c.don = c.don.slice(0, 800); }
function moPhan(c, id) { // chuyển sang một công đoạn, đơn của phần đang dở để dành lại
  if (c.phan !== id) { c.kho[c.phan] = c.don; c.phan = id; c.don = c.kho[id] || ''; } const g = phanCua(c);
  return c.don.trim() ? { noi: `Đơn phần ${chuThuong(g.ten)} còn đây. Bạn sửa thêm hoặc bấm Làm nhé.`, goi: [] } : hoiTiep(c, 0, id === 'nen' ? 'Hay quá! ' : `Giờ tới phần ${chuThuong(g.ten)} nhé. `);
}
function hoiTiep(c, buoc, dau = '') { // hỏi câu thứ buoc của công đoạn, hết câu thì mời xem đơn
  const h = phanCua(c)?.hoi[buoc]; if (h) { c.buoc = buoc; return { noi: dau + h.hoi, goi: [...h.goi, BO_QUA] }; }
  c.buoc = -1; if (!c.don.trim()) ghiDon(c, 'Harry tự chọn cho hợp'); return { noi: dau + 'Đơn xong rồi! Muốn thêm gì thì nhắn mình hoặc sửa ngay trong đơn, đủ ý thì bấm Làm.', goi: [] };
}
// nghe một câu, hoàn toàn trên máy. lamNgay(cau, ep): thử làm như câu đơn giản; trả null nếu không phải
function nghe(c, cau, lamNgay) {
  if (cau === HOI_DI) return moPhan(c, 'nen'); const sang = GIAI[c.loai].find(g => cau === LAM + chuThuong(g.ten)); if (sang) return moPhan(c, sang.id);
  const h = c.buoc >= 0 && phanCua(c)?.hoi[c.buoc], s = cau.normalize('NFC'), lenh = /^(?:harry ơi[, ]*)?(?:thêm|xoá|xóa|bỏ|đổi|thôi)(?![\p{L}])/iu.test(s);
  if (h && (cau === BO_QUA || /^(?:không|ko|thôi|bỏ qua|xong|xong rồi|hết rồi|hết)[.!]*$/iu.test(s))) return hoiTiep(c, c.buoc + 1, cau === BO_QUA ? 'Để mình lo! ' : '');
  const r = lamNgay(cau, !h || lenh); if (r) return h ? { ...r, goi: [...h.goi, BO_QUA], noi: r.noi.replace(/ [^.!?]*\?$/, '') + ' Mình hỏi tiếp nhé. ' + h.hoi } : r;
  const chao = dapChao(cau); if (chao) return { noi: chao };
  if (h) { ghiDon(c, h.dau + ': ' + cau.replace(new RegExp('^' + h.dau + '\\s+', 'i'), '')); return hoiTiep(c, c.buoc + 1, ['Thích ghê! ', 'Hay đó! ', 'Ghi vào đơn rồi nè. '][c.buoc % 3]); }
  const moi = !c.don.trim(); ghiDon(c, cau); return { noi: moi ? 'Ý này mình phải nghĩ kỹ nên ghi vào đơn rồi. Bạn kể thêm nữa cũng được, đủ ý thì bấm Làm.' : 'Mình ghi thêm vào đơn rồi. Đủ ý thì bấm Làm nhé.', goi: [] };
}
function veChat(goc, c, lamNgay, lamDon, lai) {
  goc.innerHTML = `<div class="chat"><div class="buoc"></div><div class="tin" role="log" aria-live="polite"></div><div class="goiy"></div><div class="don" hidden><label><span></span><small></small></label><textarea maxlength="800" aria-label="Đơn dựng"></textarea><button type="button" class="chinh" data-lam>Làm<small></small></button><button type="button" data-xe>Xoá đơn</button></div><form class="lenh"><input name="cau" maxlength="300" autocomplete="off" enterkeyhint="send" aria-label="Nhắn cho Harry" placeholder="Nhắn Harry, miễn phí…"><button>Gửi</button></form></div>`;
  const $q = s => goc.querySelector(s), tin = $q('.tin'), buoc = $q('.buoc'), goi = $q('.goiy'), fm = $q('.lenh'), don = $q('.don'), ta = $q('.don textarea');
  c.ve = () => {
    if (!tin.isConnected) return; const cuoi = c.tin.length - 1;
    tin.innerHTML = c.tin.map((t, i) => t.ai ? `<div class="h"><canvas data-v="cumun" aria-hidden="true"></canvas><p>${esc(t.noi)}${t.moi && i === cuoi ? '<button type="button" data-lai>Bỏ đi, như cũ</button>' : ''}</p></div>` : `<div class="t"><p>${esc(t.noi)}</p></div>`).join('') + (c.cho ? '<div class="h"><canvas data-v="cumun" aria-hidden="true"></canvas><p class="nghi" aria-label="Harry đang nghĩ"><i></i><i></i><i></i><span></span></p></div>' : '');
    veMat(tin); goi.innerHTML = c.cho ? '' : c.goi.map(g => `<button type="button" data-goi="${esc(g)}">${esc(g)}</button>`).join(''); goi.hidden = !goi.innerHTML; goi.scrollLeft = 0;
    const sap = conLai(c)[0]?.id; buoc.innerHTML = (TU_SUNG ? '' : `<button type="button" data-kieu>Kiểu: ${kieuCua(c).ten}</button>`) + GIAI[c.loai].map(g => `<button type="button" data-phan="${g.id}" class="${c.hp.x.includes(g.id) ? 'roi' : g.id === sap ? 'toi' : ''}" aria-pressed="${g.id === c.phan}">${c.hp.x.includes(g.id) ? '✓ ' : ''}${g.ten}</button>`).join('');
    $q('.don label span').textContent = (c.phan === 'nen' ? `Đơn làm game ${kieuCua(c).ten}` : c.phan ? 'Đơn phần ' + chuThuong(phanCua(c).ten) : 'Đơn dựng') + ', sửa được'; don.hidden = !c.don && document.activeElement !== ta; goc.classList.toggle('codon', !don.hidden); goc.classList.toggle('danghoi', c.buoc >= 0); if (ta.value !== c.don) { ta.value = c.don; ta.scrollTop = ta.scrollHeight; }
    $q('.don label small').textContent = c.tay ? '' : `Game này đã dùng ${c.hp.n} lượt${c.con !== undefined ? `, hôm nay còn ${c.con}` : ''}`; $q('[data-lam] small').textContent = c.tay || mienPhi(c, c.phan) ? 'miễn phí' : 'tốn 1 lượt AI';
    fm.querySelector('button').disabled = $q('[data-lam]').disabled = ta.disabled = !!c.cho; tin.scrollTop = tin.scrollHeight;
  };
  const cat = () => { if (matchMedia('(pointer:coarse)').matches) document.activeElement?.blur(); }; // cất bàn phím để thấy map đổi
  const chay = async (noi, f, lau) => {
    c.tin.push({ noi }); c.cho = 1; c.goi = lau ? [] : c.goi; c.ve(); cat(); let t; const h = setTimeout(() => { const s = goc.querySelector('.nghi span'); if (s) s.textContent = 'Harry đang xếp đồ…'; }, 5000);
    try { const [r] = await Promise.all([f(), lau || new Promise(k => setTimeout(k, 350))]); if (!r) return; t = { ai: 1, noi: r.noi, cu: r.cu, moi: r.moi, phan: r.phan }; if (r.goi) c.goi = r.goi.map(g => String(g).slice(0, 60)).filter(Boolean).slice(0, 6); } catch (e) { console.warn(e); t = { ai: 1, noi: e.message }; } finally { clearTimeout(h); c.cho = 0; }
    c.tin.push(t); if (c.tin.length > 60) c.tin.splice(1, 2); c.ve();
  };
  const gui = cau => { if (cau && !c.cho) chay(cau, async () => nghe(c, cau, lamNgay)); };
  fm.onsubmit = e => { e.preventDefault(); const cau = fm.cau.value.trim(); if (!cau || c.cho) return; fm.cau.value = ''; gui(cau); };
  goi.onclick = e => { const g = e.target.closest('[data-goi]'); if (g) gui(g.dataset.goi); };
  buoc.onclick = e => { if (e.target.closest('[data-kieu]')) { if (!c.cho) hoiDoiKieu(c); return; } const g = phanCua(c, e.target.closest('[data-phan]')?.dataset.phan); if (g && !c.cho) chay(LAM + chuThuong(g.ten), async () => moPhan(c, g.id)); };
  ta.oninput = () => { c.don = ta.value; }; ta.onblur = () => c.ve(); $q('[data-xe]').onclick = () => { if (!c.cho) { c.don = ''; c.buoc = -1; c.phan = ''; c.goi = goiPhan(c); c.ve(); } };
  $q('[data-lam]').onclick = () => { const d = c.don.trim(); if (!d || c.cho) return; c.buoc = -1; const phan = c.phan; chay('Làm theo đơn nhé!', async () => {
    let r, dau = ''; if (mienPhi(c, phan)) r = await lamDon(d, 0, phanCua(c, phan)); else if (!c.tay) try { r = await lamDon(d, 1, phanCua(c, phan)); if (r) c.hp.n++; if (r && Number.isFinite(r.con)) { c.con = r.con; if (!r.con) xemLuot().then(o => { Object.assign(c, o); c.ve(); }); } } catch (e) { if (!e.tay) { xemLuot().then(o => { Object.assign(c, o); c.ve(); }); throw e; } c.tay = e.message; }
    if (c.tay && !r && !mienPhi(c, phan)) { dau = c.daNoi ? '' : c.tay + ' '; c.daNoi = 1; r = await lamDon(d, 0, phanCua(c, phan)); } if (!r) return null; if (r.xong) { c.don = ''; c.phan = ''; if (phan && !c.hp.x.includes(phan)) c.hp.x.push(phan); } luuHp(c);
    const sau = conLai(c)[0], moi = r.xong && phan ? (sau ? (phan === 'nen' ? ' Bạn bấm Chơi thử xem, rồi mình làm tiếp phần ' : ' Tiếp theo là phần ') + chuThuong(sau.ten) + ' nhé.' : ' Các phần xong hết rồi! Giờ bạn kéo thả chỉnh tay cho thật ưng nhé.') : '';
    return { ...r, phan, goi: [...(r.xong ? goiPhan(c) : []), ...(r.goi || [])], noi: dau + r.noi + moi }; }, 1); };
  tin.onclick = e => { if (e.target.closest('[data-lai]') && !c.cho) { const p = c.tin.at(-1).phan; c.tin.push({ ai: 1, noi: lai() }); if (p) { c.hp.x = c.hp.x.filter(k => k !== p); luuHp(c); c.goi = goiPhan(c); } c.ve(); } };
  c.ve();
}

// ---- dựng map ----
let V3 = null, b = null, chon = -1, lui = [], tab = 'lenh', hLuu = 0, doi = 0, chat = null, vua = [], ghep = null; // ghep: tập số thứ tự các món đang chọn để ghép, null là không ghép
const chonDs = () => ghep ? [...ghep] : chon >= 0 ? G.nhom(b, chon) : [], veLai = () => V3?.ve(b, chon, chonDs(), ghep ? 1 : 0);
const the3 = () => la(b) ? [['lenh', 'Harry'], ['bothe', 'Thẻ luật'], ['luatchoi', 'Cách chơi'], ['vatlieu', 'Khối xây'], ...LOAI_CHOI, ['khodo', 'Đồ tự ghép'], ...LOAI.filter(([k]) => k !== 'vatlieu' && (k !== 'dua' || b.the === 'dua')), ['troi', 'Bầu trời']] : [['lenh', 'Harry'], ...(ban(b) ? [['luat', 'Luật chơi']] : []), ...LOAI.filter(([k]) => k === 'dua' ? b.che === 'dua' : k !== 'nap' || ban(b)), ['khodo', 'Đồ tự ghép'], ['troi', 'Bầu trời']];
async function moMap(x, hoi, vuaDung) {
  b = structuredClone(x); chon = -1; lui = []; doi = 0; tab = 'lenh'; vua = []; ghep = null; man('map');
  const s = ban(b), kieu = la(b) ? b.the : s ? 'sung' : 'map', layId = () => { luu(); return b.id; }; chat = moiChat(kieu, vuaDung ? 'Nền xong rồi nè, chơi được luôn! Bạn bấm Chơi thử xem. Muốn thêm gì thì nhắn mình, hoặc kéo từng món để sửa.' : b.do.length ? 'Chào bạn! Mình là Harry. Muốn thêm gì cứ nhắn câu ngắn, mình làm ngay. Hoặc chọn một phần ở trên để mình cùng làm tiếp.' : `Chào bạn! Mình là Harry. Mình đang làm game ${kieuLa(kieu, b.che).ten}. Nhắn câu ngắn thì mình làm ngay, còn muốn dựng cả game thì mình cùng lên kịch bản nhé!`, [], b.id, layId);
  if (vuaDung) { chat.hp.x.push('nen'); doi = 1; luuHp(chat); }
  chat.goi = [...goiPhan(chat).slice(0, b.do.length ? 2 : 1), ...(la(b) ? b.do.length ? ['Thêm 3 ngôi sao', 'Đổi sang đêm sao'] : [] : s ? ['Sa mạc, 6 tường chắn và 4 ụ chắn', 'Thêm 2 lò xo và 2 bậc thang'] : ['Thêm 3 cây thông', 'Đổi sang đêm sao'])]; if (hoi) { const q = moPhan(chat, 'nen'); chat.tin[0].noi = 'Mình là Harry, mình cùng làm nhé! ' + q.noi.replace('Hay quá! ', ''); chat.goi = q.goi; }
  $('mTen').value = b.ten; veThe();
  try { V3 ??= await (await import('./ve.js')).khoi($('ve'), {
      cham(i, keo) { if (ghep) { if (i < 0 || keo) return; const L = G.nhom(b, i); for (const j of L) ghep.has(i) && j !== i ? ghep.delete(j) : ghep.has(j) ? ghep.delete(j) : ghep.add(j); veLai(); return veMon(); } chon = i; veLai(); veMon(); },
      keo(i, x, z) { if (ghep) return; const o = b.do[i], L = G.nhom(b, i); if (L.length > 1) return datNhom({ x: x - o.x, z: z - o.z }, 1); if (DO[o.d].loai === 'vatlieu') [x, z] = luoi(o, x, z); dat(i, { x, z }, 1); },
      tha: () => veMon(),
      co(i, truc, dai) { const o = b.do[i], s = o.s.slice(); s[truc] = Math.round(dai * 4) / 4; const m = sachMon({ ...o, s }, b.kieu), d = m ? (m.s[truc] - o.s[truc]) / 2 : 0; if (!d) return; const a = o.r * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), [u, w] = truc === 0 ? [d * c, -d * n] : truc === 2 ? [d * n, d * c] : [0, 0]; dat(i, { s: m.s, x: o.x + u, z: o.z + w }, 1); },
    }); } catch (e) { console.error(e); bao('Máy này chưa mở được hình 3D.'); return; }
  veLai(); V3.nhin(); if (tab !== 'lenh') veThe();
}
const chup = () => JSON.stringify([b.canh, b.nhe, b.do, b.che || '', b.tham, b.luat]);
function ghi(cu) { lui.push(cu); if (lui.length > 60) lui.shift(); doi = 1; $('mLui').disabled = false; clearTimeout(hLuu); hLuu = setTimeout(luu, 900); }
function luu() { clearTimeout(hLuu); if (!doi && b.id) return true; const id = K.catMap(b); if (!id) { bao(DAY); return false; } b.id = id; doi = 0; return true; }
// áp một danh sách việc; nếu có món không đặt được thì báo
function ap(L, giu) { const cu = chup(), r = lamViec(b, L); Object.assign(b, r.b); if (chup() !== cu) ghi(cu); if (!giu) chon = -1; ghep = null; veLai(); veMon(); return r.bo; }
// khối xây bắt vào lưới nửa mét theo mép khối, nên xếp cạnh nhau là khít
function luoi(o, x, z) { if (o.r % 90) return [x, z]; const d = o.r % 180 ? 1 : 0, f = (v, w) => Math.round((v - w / 2) * 2) / 2 + w / 2; return [f(x, o.s[d ? 2 : 0]), f(z, o.s[d ? 0 : 2])]; }
function datNhom(q, keo) { // dời, xoay, phóng cả nhóm đang chọn; có món vướng thì cả nhóm đứng yên
  const I = G.nhom(b, chon), L = G.bien(I.map(i => b.do[i]), q); if (!G.vua(L, b.kieu)) return false; const cu = chup(), r = lamViec(b, L.map((o, j) => ({ viec: 'sua', so: I[j], ...o }))); if (r.bo || r.b.do.length !== b.do.length) return false;
  if (!keo || !keoTu) { ghi(cu); if (keo) keoTu = 1; } else { doi = 1; clearTimeout(hLuu); hLuu = setTimeout(luu, 900); } Object.assign(b, r.b); veLai(); return true;
}
// thêm một món tự ghép vào gần chỗ đang nhìn
function themGhep(m) {
  if (!G.hop(m, b)) return bao('Món này có đồ không dùng được ở kiểu game này.'); const day = la(b) ? CHOI.do : GIOI_HAN.do; if (b.do.length + m.do.length > day) return bao(`Món này có ${m.do.length} phần, map chỉ còn chỗ cho ${day - b.do.length} phần.`);
  const R = G.rong(m), [nx, nz] = V3.giua(), T = []; if (la(b) && THE[b.the].luat(b.tham).san === 'vuc') { const B = b.do.filter(o => o.d === 'be').sort((p, q) => Math.hypot(p.x - nx, p.z - nz) - Math.hypot(q.x - nx, q.z - nz))[0]; if (B) T.push({ x: B.x, z: B.z + B.s[2] / 2 + R + 1.2, y: B.y }, { x: B.x, z: B.z - B.s[2] / 2 - R - 1.2, y: B.y }); }
  for (let i = 0; i < 90; i++) { const a = i * 2.4, q = Math.sqrt(i) * 1.6; T.push({ x: (la(b) || ban(b) ? nx : 0) + Math.cos(a) * q, z: (la(b) || ban(b) ? nz : -4 - R) + Math.sin(a) * q * (ban(b) || la(b) ? 1 : .6), y: 0 }); }
  const trong = p => b.do.every(o => DO[o.d].loai === 'duong' && o.d === 'duong' || Math.hypot(o.x - p.x, o.z - p.z) > R + (o.s ? Math.max(o.s[0], o.s[2]) / 2 : DO[o.d].r * o.t) * .9 || o.y > p.y + 6), hop = T.map(p => G.rai(m, b, { ...p, x: Math.round(p.x * 2) / 2, z: Math.round(p.z * 2) / 2 })).filter(L => G.vua(L, b.kieu)), p = hop.find(L => trong(G.tam(L))) || hop[0];
  if (!p) return bao('Chưa tìm được chỗ đủ rộng cho món này.'); const n = b.do.length; if (ap(p.map(o => ({ viec: 'them', ...o })), 1)) bao('Map hết chỗ, có phần chưa đặt được.'); chon = Math.min(n, b.do.length - 1); veLai(); veMon(); return true;
}
let keoTu = null;
function dat(i, o, keo) { // sửa một món; chỗ không hợp lệ thì giữ nguyên
  const cu = chup(), r = lamViec(b, [{ viec: 'sua', so: i, ...o }, ...(la(b) ? keoTheo(i, o) : [])]); if (r.bo || r.b.do.length !== b.do.length) return false; if (!keo || !keoTu) { ghi(cu); if (keo) keoTu = 1; } else { doi = 1; clearTimeout(hLuu); hLuu = setTimeout(luu, 900); }
  Object.assign(b, r.b); veLai(); return true;
}
// dời một cái bệ thì mọi món đang đứng trên bệ đi theo
function keoTheo(i, o) {
  const p = b.do[i]; if (!DO[p.d].dac || o.x === undefined && o.y === undefined) return []; const a = p.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = (v, m) => Math.max(-m, Math.min(m, v)), dx = (o.x === undefined ? p.x : k(o.x, CHOI.x)) - p.x, dz = (o.z === undefined ? p.z : k(o.z, CHOI.z)) - p.z, dy = (o.y === undefined ? p.y : Math.max(0, Math.min(CHOI.y, o.y))) - p.y;
  return b.do.flatMap((q, j) => { const x = q.x - p.x, z = q.z - p.z; return j !== i && Math.abs(q.y - p.y - p.s[1]) < .25 && Math.abs(x * c - z * s) <= p.s[0] / 2 + .1 && Math.abs(x * s + z * c) <= p.s[2] / 2 + .1 ? [{ viec: 'sua', so: j, x: q.x + dx, y: q.y + dy, z: q.z + dz }] : []; });
}
addEventListener('pointerup', () => { keoTu = null; });
const khoaDo = () => b.do.map(o => JSON.stringify(o)), dichDen = k => chon >= 0 ? [chon] : k.flatMap((s, i) => vua.includes(s) ? [i] : []); // món đang chọn, không thì các món vừa thay đổi
function apHarry(viec, r, hetCo) { // áp việc rồi cho món mới hiện dần
  const dem = khoaDo(), cu = chup(), bo = viec.length ? ap(viec) : 0, moi = chup(); let noi = r.noi || 'Xong rồi nè!';
  if (moi !== cu) { const them = []; khoaDo().forEach((k, i) => { const j = dem.indexOf(k); if (j >= 0) dem.splice(j, 1); else them.push(i); }); vua = khoaDo().filter((_, i) => them.includes(i)); if (them.length) V3?.hien(them); }
  else if (viec.length) noi = hetCo || 'Map đã sẵn như vậy rồi nè.';
  return { noi: noi + (bo ? ` Có ${bo} món hết chỗ nên mình chưa đặt được.` : ''), goi: r.goi, con: r.con, ...(moi !== cu ? { cu, moi } : {}) };
}
function lamNgayMap(cau, lenh) {
  const luat = la(b) && docLuat(cau); if (luat) return luat.length ? apHarry([{ viec: 'themthe', L: luat }], { noi: `Ghép thẻ rồi nè: ${luat.map(cauThe).join('. ')}. Xem ở mục Thẻ luật nhé.` }, 'Game đã đủ thẻ luật rồi, bạn bỏ bớt một thẻ nhé.') : { noi: 'Luật này mình chưa hiểu. Bạn nói như mẫu này nhé: “Khi chạm nấm thì bật thật cao”. Hoặc mở mục Thẻ luật để ghép bằng nút bấm.' };
  const mg = monTheoTen(cau); if (mg) return themGhep(mg) ? { noi: `Mình đặt ${mg.ten} vào rồi nè! Bạn kéo nó tới chỗ mình thích nhé.` } : { noi: 'Mình chưa đặt được món này vào map.' };
  const n = hieuNhanh(cau, b, dichDen(khoaDo()), 80); if (n?.lui) return { noi: luiMot() ? 'Mình bỏ rồi nè, trở lại như lúc nãy.' : 'Chưa có gì để bỏ cả.' };
  if (n) return apHarry(n.viec, n, 'Hết cỡ mất rồi!'); if (!lenh) return null; const viec = hieu(cau, b); if (viec.length && donGian(cau, viec)) { const r = apHarry(viec, { noi: 'Xong rồi nè! Thêm gì nữa không?' }); return r; }
  return !viec.length && donGian(cau) && /^(?:xoá|xóa|bỏ|dọn)(?![\p{L}])/iu.test(cau.normalize('NFC')) ? { noi: 'Mình tìm không thấy món đó trên map.' } : null;
}
// làm theo đơn: nhờ AI, hoặc tự làm theo từ khoá khi không dùng được AI. Trả null khi người chơi đã mở map khác trong lúc chờ
const trongNhom = (L, d) => L.includes(d) || L.includes(DO[d]?.loai);
function dungPhan(viec, g) { // công đoạn sau nền chỉ được đụng tới đúng phần của nó
  if (!g || g.id === 'nen') return viec; return viec.filter(v => v.viec === 'xoahet' ? false : ['luat', 'themthe', 'xoathe'].includes(v.viec) ? !g.sua || g.id === 'the' || g.id === 'thuthach' && v.viec === 'luat' : v.viec === 'canh' ? !g.sua : !g.sua || v.viec === 'nhe' ? true : v.viec === 'them' ? !g.themCung || trongNhom(g.sua, v.d) : b.do[v.so] && trongNhom(g.sua, b.do[v.so].d));
}
function datTen(d, g, x) { const t = /Chuyện: ([^.]+)/.exec(d)?.[1]?.trim().slice(0, 30); if (g?.id === 'nen' && t && /^(?:Map|Ải) mới$/.test(x.ten)) { x.ten = t; return t; } return ''; } // game chưa có tên thì lấy tên theo câu chuyện
async function lamDonMap(d, ai, c, g) {
  const khoa = khoaDo(), dich = dichDen(khoa);
  const ten = t => { if (t) $('mTen').value = t; };
  if (la(b) && g?.id === 'nen') { const ct = { canh: b.canh, ...docDon(b.the, d), hat: hatMoi() }, cu = THE[b.the].ten; if (b.ten.startsWith(cu)) ten(b.ten = `${cu} ${CANH[ct.canh].ten}`.slice(0, 30)); const r = apHarry([{ viec: 'nen', ...dungNen(b.the, ct) }], { noi: 'Nền xong rồi nè, chơi được luôn!' }); V3?.nhin(); return { ...r, xong: 1 }; }
  if (!ai) { const viec = dungPhan(hieu(d, b), g); if (viec.length) ten(datTen(d, g, b)); return viec.length ? { ...apHarry(viec, { noi: 'Mình dựng xong những món nhận ra rồi nè!' }), xong: 1 } : { noi: 'Mình chưa nhận ra món nào trong đơn. Bạn viết tên món và số lượng nhé, ví dụ: 3 cây thông và 1 lâu đài.' }; }
  if (la(b) && !c.choi) Object.assign(c, await xemLuot()); if (la(b) && !c.choi) throw Object.assign(new Error(c.tay || 'Phần AI cho kiểu game này chưa bật nên mình dựng theo từ khoá thôi.'), { tay: 1 });
  const r = await hoiAI(d, la(b) ? 'choi' : ban(b) ? 'sung' : 'map', { ...tomTat(b), ...(g ? { phan: g.id } : {}), ...(ban(b) ? { luat: CHE[b.che || ''].ten } : {}), ...(chon >= 0 ? { chon } : {}), ...(dich.length && dich.length < 20 ? { vua: dich } : {}) }); if (c !== chat) return null;
  // trong lúc chờ, người chơi có thể đã dời hay xoá món, nên tìm lại đúng món theo nội dung lúc gửi
  const nay = khoaDo(), viec = (r.viec || []).flatMap(v => { if (v.viec !== 'sua' && v.viec !== 'xoa' || nay[v.so] === khoa[v.so]) return [v]; const so = khoa[v.so] ? nay.indexOf(khoa[v.so]) : -1; return so < 0 ? [] : [{ ...v, so }]; });
  const L = dungPhan(viec, g); if (L.length) ten(datTen(d, g, b)); if (la(b) && L.length) { const s = lamViec(b, L).b; if (soat(b).ok && !soat(s).ok) { const n = noiDuong(s); return { ...apHarry([...L.filter(v => v.viec !== 'them' && v.viec !== 'sua' && v.viec !== 'xoa'), { viec: 'nen', do: n, canh: s.canh, tham: s.tham }], r), xong: true }; } } return { ...apHarry(L, r), xong: L.length > 0 };
}
function veThe() {
  $('o').classList.toggle('noi', tab === 'lenh'); $('the').innerHTML = the3().map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t}</button>`).join(''); const o = $('o'); o.scrollTop = 0; $('mLui').disabled = !lui.length;
  if (tab === 'lenh') {
    o.onclick = null; veChat(o, chat, lamNgayMap, (d, ai, g) => lamDonMap(d, ai, chat, g), () => luiMot() ? 'Mình trả lại như cũ rồi nè. Thử ý khác nhé?' : 'Chưa có gì để bỏ cả.');
  } else if (tab === 'luat') {
    const nho = { '': '', co: 'Cờ của mỗi đội cắm ở ô vàng và ô hồng, hai đầu sân. Xếp tường ở giữa để có đường vòng.', tron: 'Xếp thật nhiều chỗ nấp. Người trốn có 15 giây để chạy đi trốn.', dua: 'Xuất phát ở ô vàng. Mở thẻ Đường đua để đặt Cổng mốc và Vạch đích. Phải qua các mốc theo đúng thứ tự đã đặt. Chưa đặt vạch đích thì đích là ô hồng.' };
    const ve = () => { o.innerHTML = `<div class="che">${oChe()}</div><p>${nho[b.che || '']}</p>`; o.querySelectorAll('[data-e]').forEach(x => x.setAttribute('aria-pressed', x.dataset.e === (b.che || ''))); }; ve();
    o.onclick = e => { const d = e.target.closest('button')?.dataset; if (tab !== 'luat' || d?.e === undefined || d.e === (b.che || '')) return; const cu = chup(); b.che = d.e; ghi(cu); const y = $('the').scrollLeft; veThe(); $('the').scrollLeft = y; };
  } else if (tab === 'bothe') {
    veBangThe(o, { b: () => b, ap: (L, moi) => ap([{ viec: 'the', L, moi }], 1), mo, dong, bao });
  } else if (tab === 'luatchoi') {
    const T = THE[b.the]; o.innerHTML = `<p class="mo">${T.ta}.</p>` + Object.entries(T.tham).map(([k, g]) => `<label>${g.ten}</label><div class="hang">${g.chon.map(([v, t]) => `<button data-ma="${k}" data-gt="${v}">${t}</button>`).join('')}</div>`).join(''); const nut = () => o.querySelectorAll('[data-ma]').forEach(x => x.setAttribute('aria-pressed', x.dataset.gt === String(b.tham[x.dataset.ma]))); nut();
    o.onclick = e => { const d = e.target.closest('button')?.dataset; if (tab !== 'luatchoi' || !d?.ma) return; ap([{ viec: 'luat', ma: d.ma, gt: d.gt }], 1); nut(); };
  } else if (tab === 'khodo') {
    o.onclick = null; moKhoDo(o, KD);
  } else if (tab === 'troi') {
    o.innerHTML = `<div class="luoi">${oCanh()}</div><label>Luật nhảy</label><div class="hang"><button data-n="0">Nhảy thường</button><button data-n="1">Nhảy cao như trên mặt trăng</button></div>`; const nut = () => o.querySelectorAll('[data-c],[data-n]').forEach(x => x.setAttribute('aria-pressed', x.dataset.c ? x.dataset.c === b.canh : +x.dataset.n === b.nhe)); nut();
    o.onclick = e => { const d = e.target.closest('button')?.dataset; if (tab !== 'troi' || !d) return; if (d.c) ap([{ viec: 'canh', canh: d.c }], 1); else if (d.n) ap([{ viec: 'nhe', bat: +d.n }], 1); nut(); };
  } else {
    const L = Object.entries(DO).filter(([d, g]) => g.loai === tab && dung(d, b.kieu, b.che || '')); V3?.veAnh(L.map(([d]) => d)); o.innerHTML = `${la(b) || tab === 'vatlieu' ? (GOI_CHOI[tab] ? `<p class="mo">${GOI_CHOI[tab]}</p>` : '') : ban(b) ? (tab === 'dua' ? '<p class="mo">Mốc đặt trước thì chạy qua trước. Chỉ tính một vạch đích, là vạch đặt sau cùng.</p>' : tab === 'nap' ? '<p class="mo">Ô vàng và ô hồng là chỗ hai đội đứng đầu hiệp, phải để trống.</p>' : '') : tab === 'san' ? '<p class="mo">Đồ trên sàn nằm giữa đường đấu: bục để đứng, lò xo bật lên cao, gai làm đau.</p>' : ''}<div class="luoi">${L.map(([d, g]) => `<button data-d="${d}"><img alt="" src="${V3?.anh(d) || ''}">${g.ten}</button>`).join('')}</div>`;
    o.onclick = e => { const d = e.target.closest('button')?.dataset.d; if (d) themMon(d); };
  }
}
// cho kho-do.js mượn mấy thứ của trang này
const KD = { mo, dong, bao, esc, $, them: themGhep, anh: L => V3?.chupMon(L) || [], con: () => !$('map').hidden && tab === 'khodo', veThe: () => { if (tab === 'khodo') { const y = $('the').scrollLeft; veThe(); $('the').scrollLeft = y; } } };
const GOI_CHOI = { camtay: 'Chạm vào là cầm lên, mỗi lúc cầm một món. Búa xây đặt được khối gỗ, bắc cầu qua vực cũng được.', banbe: 'Cú và người máy nói câu bạn viết. Nối dây với cửa thì giúp xong cửa sẽ mở. Thú cưng đi theo và nhặt xu từ xa.', amthanh: 'Loa nào gần nhất thì nghe bài nhạc của loa đó. Ô tiếng động kêu khi có người giẫm lên.', vatlieu: 'Kéo ba nút tròn quanh khối để to nhỏ theo từng chiều. Khối băng thì trơn, khối nước bơi được.', maymoc: 'Món cùng màu dây thì nối với nhau: bấm nút đỏ là cửa đỏ mở. Món chưa nối với nút nào thì tự chạy.', duong: 'Kéo để dời, món đứng trên bệ sẽ đi theo. Bệ trôi chạy qua lại theo hướng mũi tên.', bay: 'Chạm vào bẫy là về cờ gần nhất, hoặc đứng hình một lát.', luat: 'Mỗi map một chỗ xuất phát và một cúp đích. Cờ để lưu chỗ hồi sinh.', dua: 'Phải chạy qua các cổng mốc theo đúng thứ tự đã đặt, rồi mới về vạch đích.' };
function themMon(d) {
  const g = DO[d], n = b.do.length, day = la(b) ? CHOI.do : GIOI_HAN.do; if (n >= day) return bao(`Map đã đủ ${day} món. Xoá bớt rồi thêm nhé.`);
  const ke = b.do[chon]; if (g.loai === 'vatlieu' && ke && DO[ke.d].loai === 'vatlieu' && G.nhom(b, chon).length < 2) { // khối mới nằm khít cạnh khối đang chọn
    const a = ke.r * Math.PI / 180, w = ke.s[0] / 2 + g.s[0] / 2, k = Math.abs(ke.x + Math.cos(a) * w) > (ban(b) ? SUNG.x : la(b) ? CHOI.x : 14) - 1 ? -1 : 1; if (!ap([{ viec: 'them', d, y: ke.y, r: ke.r, x: ke.x + Math.cos(a) * w * k, z: ke.z - Math.sin(a) * w * k }], 1)) { chon = n; veLai(); veMon(); return; } }
  if (la(b)) { // đặt gần chỗ đang nhìn: bệ mới nằm cạnh bệ gần nhất, món khác nằm trên bệ gần nhất
    const [nx, nz] = V3.giua(), xa = q => Math.hypot(q.x - nx, q.z - nz); let p = null; for (let i = 0; i < 14; i++) { const q = datCho(b, d); if (!p || xa(q) < xa(p)) p = q; }
    ap([{ viec: 'them', d, ...p }]); chon = b.do.findLastIndex(o => o.d === d); if (d === 'cong') { const K = b.do.filter(o => o.d === 'cong'), k = [1, 2, 3, 4, 5, 6, 7, 8, 9].find(k => K.filter((o, i) => i < K.length - 1 && o.k === k).length < 2) || 1; dat(chon, { k }); if (K.filter(o => o.k === k).length < 2) bao('Đặt thêm một cổng nữa cùng màu để đi qua lại nhé.'); } veLai(); veMon(); return;
  }
  if (ban(b)) { // đặt gần chỗ đang nhìn, chỗ trống đầu tiên
    const [nx, nz] = V3.giua(), ca = g.s ? Math.max(g.s[0], g.s[2]) / 2 : g.r, trong = (x, z) => !b.do.some(o => Math.hypot(o.x - x, o.z - z) < ca + (o.s ? Math.max(o.s[0], o.s[2]) / 2 : DO[o.d].r * o.t) * .9); let p = [nx, nz];
    for (let i = 0; i < 60; i++) { const a = i * 2.4, q = Math.sqrt(i) * 1.5, x = nx + Math.cos(a) * q, z = nz + Math.sin(a) * q; if (Math.abs(x) < SUNG.x - ca && Math.abs(z) < SUNG.z - ca && !(Math.abs(x) + ca > SUNG.dau - SUNG.rx && Math.abs(z) - ca < SUNG.rz) && trong(x, z)) { p = [x, z]; break; } }
    if (g.che === 'dua') { const k = b.do.filter(o => o.d === 'moc').length; p = d === 'dich' ? [14, 0] : [-13 + k * 5 % 25, k % 2 ? 5 : -5]; } // rải dọc đường chạy, quay mặt về phía người chạy tới
    ap([{ viec: 'them', d, x: p[0], z: p[1], ...(g.che === 'dua' ? { r: 90 } : {}) }]); chon = b.do.length - 1; veLai(); veMon(); return;
  }
  const chodat = d === 'buc' ? [0, -2.4, 2.4, -1.2, 1.2] : g.san ? [0, -3, 3, .9] : [[0, -4], [-4, -4], [4, -4], [-7, -5], [7, -5], [-2, -6.5], [2, -6.5], [-5.5, 0], [5.5, 0], [-9, -2], [9, -2], [0, -9]];
  for (const c of chodat) { const [x, z] = g.san ? [c, 0] : c; if (!g.san && b.do.some(o => !DO[o.d].san && Math.hypot(o.x - x, o.z - z) < (DO[o.d].r * o.t + g.r) * .8)) continue; const cu = b.do.length; if (!lamViec(b, [{ viec: 'them', d, x, z }]).bo) { ap([{ viec: 'them', d, x, z }]); chon = cu; veLai(); veMon(); return; } }
  if (g.san) return bao(d === 'buc' ? 'Sàn hết chỗ cho bục rồi.' : 'Sàn hết chỗ rồi. Xoá bớt bục hoặc gai nhé.');
  const a = n * 2.4; ap([{ viec: 'them', d, x: Math.cos(a) * 9, z: -Math.abs(Math.sin(a)) * 9 - 2 }]); chon = b.do.length - 1; veLai(); veMon();
}
const BANGMAU = ['#e8344a', '#fb8500', '#ffd23f', '#3fae62', '#2b86f5', '#8d4fe0', '#ff6fb0', '#ffffff', '#8a5a36', '#2b2833'];
function veMon(mau) {
  if (ghep) { $('mon').hidden = false; $('mon').innerHTML = `<span>${ghep.size ? `Đang chọn ${ghep.size} món` : 'Chạm vào từng món để chọn'}</span><button class="chinh" data-k="ghepxong" ${ghep.size > 1 ? '' : 'disabled'}>Ghép lại</button><button data-k="ghepthoi">Thôi</button>`; return; }
  const o = b?.do[chon]; $('mon').hidden = !o; if (!o) return; const g = DO[o.d], nut = (k, t, c = '') => `<button data-k="${k}" class="${c}">${t}</button>`;
  if (mau === 'day') { $('mon').innerHTML = `<i>${NHAN.map(([c, t], i) => `<button data-nhan="${i + 1}" style="--c:${c}" aria-pressed="${o.k === i + 1}" aria-label="Dây ${t}"></button>`).join('')}</i>` + `<button data-nhan="0" aria-pressed="${!o.k}">Không nối</button>` + nut('xong', 'Xong'); return; }
  if (G.nhom(b, chon).length > 1) { $('mon').innerHTML = nut('luumon', 'Lưu thành món', 'chinh') + nut('xoay', 'Xoay') + nut('to', 'To ra') + nut('nho', 'Nhỏ lại') + nut('len', 'Nâng lên') + nut('xuong', 'Hạ xuống') + nut('them', 'Thêm cái nữa') + nut('tach', 'Tách rời') + nut('xoa', 'Xoá', 'do'); return; }
  const day = g.day && la(b) ? `<button data-k="day">Dây nối <b class="cham" style="--c:${NHAN[o.k - 1]?.[0] || '#fff'}"></b></button>` : '', xay = g.loai === 'vatlieu' ? nut('chong', 'Chồng lên') : '';
  const rieng = !la(b) ? '' : (g.noi ? nut('chu', 'Lời nói') : '') + (g.nmax ? nut('bot', 'Bớt xu') + `<span>Cần ${o.n} xu</span>` + nut('tang', 'Thêm xu') : '') + (g.chon ? nut('chon', g.chon[o.n - 1], 'chinh') : '');
  $('mon').innerHTML = mau ? `<i>${BANGMAU.map(c => `<button data-m="${c}" style="--c:${c}" aria-label="Màu ${c}"></button>`).join('')}</i>` + nut('xong', 'Xong') : rieng + day + xay + (o.d === 'loxo' && !la(b) || o.d === 'gai' && !la(b) ? '' : (ban(b) || la(b)) && o.s ? nut('dai', 'Dài ra') + nut('ngan', 'Ngắn lại') + nut('cao', 'Cao lên') + nut('thap', 'Thấp xuống') + nut('day', 'Dày lên') + nut('mong', 'Mỏng đi') : nut('to', 'To ra') + nut('nho', 'Nhỏ lại')) + (o.d === 'buc' && !ban(b) && !la(b) ? nut('cao', 'Cao lên') + nut('thap', 'Thấp xuống') : '') + (la(b) && o.q !== undefined ? nut('xaq', g.dong === 'tuan' ? 'Đi xa hơn' : 'Trôi xa hơn') + nut('ganq', g.dong === 'tuan' ? 'Đi gần lại' : 'Trôi ngắn lại') : '') + (la(b) && o.v ? nut('nhanh', 'Nhanh hơn') + nut('cham', 'Chậm lại') : '') + (g.san && !la(b) && !(ban(b) && o.d === 'buc') ? '' : nut('xoay', 'Xoay') + nut('len', 'Nâng lên') + nut('xuong', 'Hạ xuống')) + nut('mau', 'Màu') + nut('them', 'Thêm cái nữa') + nut('ghep', 'Ghép với món khác') + nut('xoa', 'Xoá', 'do');
}
$('mon').onclick = e => {
  const d = e.target.closest('button')?.dataset, o = b.do[chon]; if (!d || !o && !ghep) return; if (d.m) { dat(chon, { m: d.m }); return; } if (d.nhan) { dat(chon, { k: +d.nhan }); veMon('day'); return; }
  if (d.k === 'ghepthoi') { ghep = null; veLai(); return veMon(); }
  if (d.k === 'ghepxong') { const g = G.soMoi(b), I = [...ghep].filter(i => b.do[i]); ghep = null; if (!g) return bao('Map có nhiều nhóm quá rồi.'); ap(I.map(so => ({ viec: 'sua', so, g })), 1); chon = I[0]; veLai(); veMon(); return bao('Ghép xong! Giờ kéo là cả nhóm đi cùng. Bấm Lưu thành món để dùng lại.'); }
  if (d.k === 'ghep') { ghep = new Set([chon]); veLai(); return veMon(); } if (d.k === 'day') return veMon('day');
  if (G.nhom(b, chon).length > 1) { const I = G.nhom(b, chon), M = I.map(i => b.do[i]), het = ok => { if (!ok) bao('Hết chỗ hoặc hết cỡ rồi.'); };
    switch (d.k) {
      case 'xoay': het(datNhom({ xoay: ban(b) ? 90 : la(b) ? 45 : 30 })); break; case 'to': het(datNhom({ phong: 1.25 })); break; case 'nho': het(datNhom({ phong: .8 })); break; case 'len': het(datNhom({ y: .5 })); break; case 'xuong': { const t = G.tam(M).y; het(t > 0 && datNhom({ y: -Math.min(.5, t) })); break; }
      case 'tach': ap(I.map(so => ({ viec: 'sua', so, g: 0 })), 1); veLai(); veMon(); bao('Đã tách ra từng món.'); break; case 'xoa': ap(I.map(so => ({ viec: 'xoa', so }))); break; case 'them': { const m = G.gom(M, 'Món'); if (m) themGhep(m); break; } case 'luumon': luuMon(M, KD); break;
    } return; }
  const z = v => (o.s ? { s: o.d === 'buc' ? [o.s[0] * v, o.s[1], o.s[2]] : o.s.map(x => x * v) } : { t: o.t * v }), cs = (i, v) => ({ s: o.s.map((x, j) => j === i ? x + v : x) }), thu = q => { const cu = chup(); if (!dat(chon, q) || chup() === cu) bao('Hết cỡ rồi.'); };
  switch (d.k) {
    case 'to': thu(z(1.25)); break; case 'nho': thu(z(.8)); break; case 'dai': thu(cs(0, .6)); break; case 'ngan': thu(cs(0, -.6)); break; case 'day': thu(cs(2, .4)); break; case 'mong': thu(cs(2, -.4)); break;
    case 'tang': thu({ n: o.n + 1 }); break; case 'bot': thu({ n: o.n - 1 }); break; case 'chon': { const n = o.n % DO[o.d].chon.length + 1; dat(chon, { n }); veMon(); thuTieng(o.d, n); break; } case 'chu': suaLoi(chon); break;
    case 'xaq': thu({ q: o.q + 1 }); break; case 'ganq': thu({ q: o.q - 1 }); break; case 'nhanh': thu({ v: o.v * .8 }); break; case 'cham': thu({ v: o.v * 1.25 }); break;
    case 'cao': thu(ban(b) || la(b) ? cs(1, .3) : { s: [o.s[0], o.s[1] + .2, 1.6] }); break; case 'thap': thu(ban(b) || la(b) ? cs(1, -.3) : { s: [o.s[0], o.s[1] - .2, 1.6] }); break;
    case 'xoay': dat(chon, { r: (o.r + (ban(b) ? 90 : la(b) ? 45 : 30)) % 360 }); break; case 'len': thu({ y: o.y + .4 }); break; case 'xuong': thu({ y: o.y - .4 }); break; case 'mau': veMon(1); break; case 'xong': veMon(); break;
    case 'xoa': ap([{ viec: 'xoa', so: chon }]); break;
    case 'chong': { const n = b.do.length; if (ap([{ viec: 'them', ...o, y: o.y + o.s[1] }], 1)) bao('Map hết chỗ rồi.'); else { chon = n; veLai(); veMon(); } break; }
    case 'them': if (la(b)) { const n = b.do.length, a = o.r * Math.PI / 180, w = o.s ? o.s[0] + (DO[o.d].loai === 'duong' ? 1.5 : DO[o.d].loai === 'vatlieu' ? 0 : .3) : DO[o.d].r * 2 * o.t + .2, k = Math.abs(o.x + Math.cos(a) * w) > CHOI.x || Math.abs(o.z - Math.sin(a) * w) > CHOI.z ? -1 : 1; if (DO[o.d].mot) { bao('Mỗi map chỉ có một cái này.'); break; } if (ap([{ viec: 'them', ...o, x: o.x + Math.cos(a) * w * k, z: o.z - Math.sin(a) * w * k }], 1)) bao(`Map đã đủ ${CHOI.do} món.`); else { chon = n; veLai(); veMon(); } break; }
      if (ban(b)) { const n = b.do.length, w = (o.s ? (o.r % 180 ? o.s[2] : o.s[0]) : DO[o.d].r * 2 * o.t) + .3, bo = ap([{ viec: 'them', ...o, x: o.x + w * (o.x + w * 1.5 > SUNG.dau - SUNG.rx ? -1 : 1) }], 1); if (bo) bao('Map đã đủ 80 món.'); else { chon = n; veLai(); veMon(); } break; } else { const n = b.do.length, bo = ap([{ viec: 'them', ...o, x: o.x + (DO[o.d].san ? 1.2 : DO[o.d].r * o.t * 1.6 * (o.x > 8 ? -1 : 1)) }], 1); if (bo) bao('Hết chỗ rồi.'); else { chon = n; veLai(); veMon(); } }
  }
};
// nghe thử bài nhạc hay tiếng động vừa chọn
let TD = null, hNghe = 0; async function thuTieng(d, n) { try { TD ??= (await import('../choi/tieng.js')).moTieng((A => () => { A ??= new (window.AudioContext || window.webkitAudioContext)(); if (A.state === 'suspended') A.resume(); return A; })(null)); clearTimeout(hNghe); if (d === 'loanhac') { TD.bai(n); hNghe = setTimeout(() => TD.bai(0), 5000); } else TD.keu(n); } catch { /* máy không có tiếng */ } }
function suaLoi(i) { const o = b.do[i]; mo(`<h2>${esc(DO[o.d].ten)} nói gì?</h2><p>Câu ngắn dưới 60 chữ cái. Đừng ghi tên thật, số điện thoại hay địa chỉ nhé.</p><input id="oLoi" maxlength="60" value="${esc(o.noi)}"><button class="chinh" id="oXong">Xong</button><button class="phu" data-dong>Thôi</button>`); const x = () => { const c = $('oLoi').value.trim(); dong(); if (c) { dat(i, { noi: c }); veMon(); } }; $('oXong').onclick = x; $('oLoi').onkeydown = e => { if (e.key === 'Enter') x(); }; $('oLoi').focus(); }
$('the').onclick = e => { const t = e.target.closest('button')?.dataset.t; if (t) { tab = t; veThe(); } };
$('mTen').oninput = () => { b.ten = $('mTen').value.trim() || 'Map mới'; doi = 1; clearTimeout(hLuu); hLuu = setTimeout(luu, 900); };
function luiMot() { const c = lui.pop(); if (!c) return false; [b.canh, b.nhe, b.do, b.che, b.tham, b.luat] = JSON.parse(c); if (!the3().some(([k]) => k === tab)) tab = 'luat'; chon = -1; ghep = null; doi = 1; luu(); veLai(); veMon(); $('mLui').disabled = !lui.length; if (tab === 'troi' || tab === 'luat' || tab === 'luatchoi' || tab === 'bothe') veThe(); return true; }
$('mLui').onclick = luiMot;
const chot = () => { b.bia = V3?.bia() || b.bia || ''; doi = 1; return luu(); };
$('mXong').onclick = () => { if (chot()) { veNha(); bao('Đã lưu.'); } }; $('mThu').onclick = () => {
  const di = () => { if (chot()) choi(la(b) ? 'choi' : ban(b) ? 'sung' : 'thu', b.id); }; if (!la(b)) return di(); if (!b.do.length) return bao('Map còn trống. Nhờ Harry dựng nền trước nhé.');
  const k = soat(b); if (k.ok) return di(); // đường bị đứt hoặc thiếu đích thì hỏi trước, Harry nối giúp không tốn lượt
  if (k.dut) { chon = k.dut[1]; veLai(); veMon(); }
  mo(`<h2>Khoan đã nè</h2><p>${k.thieu.includes('dich') ? 'Map chưa có cúp đích nên chưa thắng được.' : k.thieu.length ? 'Map chưa có chỗ xuất phát.' : k.treo !== undefined ? 'Chỗ xuất phát hoặc cúp đích đang lơ lửng, chưa có bệ đỡ.' : 'Đường đi bị đứt: có bệ xa quá, nhảy không tới được.'}</p><button class="chinh" data-noi>Nhờ Harry sửa giúp</button><button class="phu" data-cu>Cứ chơi thử</button><button class="phu" data-dong>Để mình tự sửa</button>`);
  $('bang').querySelector('[data-noi]').onclick = () => { dong(); ap([{ viec: 'nen', do: noiDuong(b), canh: b.canh, tham: b.tham }]); bao(soat(b).ok ? 'Harry nối xong rồi, bấm Chơi thử nhé.' : 'Chỗ này khó quá, bạn dời bệ lại gần nhau giúp mình.'); }; $('bang').querySelector('[data-cu]').onclick = () => { dong(); di(); };
};
addEventListener('pagehide', () => { if (doi && !$('map').hidden) luu(); });

// ---- mở tiệm: phần sửa nằm ở ../tiem/sua.js ----
let sTiem = null;
function SUA() { return sTiem ??= taoSua({ bao, man, mo, dong, nen, choi, veNha, moiChat, veChat, goiPhan, moPhan, hoiAI, xemLuot, DAY }); }

// ---- xếp ải ----
let a = null, chatA = null;
function moAi(x, hoi) { a = structuredClone(x); chatA = moiChat('ai', 'Chào bạn! Mình là Harry. Nhắn câu ngắn thì mình xếp ngay, còn muốn có cả câu chuyện thì mình cùng lên kịch bản nhé!', [], a.id, () => { luuAi(); return a.id; }); chatA.goi = [...goiPhan(chatA).slice(0, 1), '5 chặng ở núi lửa và sa mạc, cuối cùng có 2 trùm', 'Đổi thành siêu khó'];
  if (hoi) { const q = moPhan(chatA, 'nen'); chatA.tin[0].noi = 'Mình là Harry, mình cùng làm nhé! ' + q.noi.replace('Hay quá! ', ''); chatA.goi = q.goi; } man('ai'); veAi(); }
const chupA = () => JSON.stringify(a.chang);
function luiAi(c) { // bỏ lần sửa gần nhất của Harry, trừ khi người chơi đã tự sửa thêm sau đó
  const t = c.tin.findLast(t => t.moi); if (!t) return 'Chưa có gì để bỏ cả.'; if (t.moi !== chupA()) return 'Bạn đã tự sửa thêm rồi nên mình không dám bỏ. Bạn đổi từng chặng ở dưới nhé.';
  a.chang = JSON.parse(t.cu); delete t.moi; luuAi(); setTimeout(veAi); return 'Mình trả lại như cũ rồi nè. Thử ý khác nhé?';
}
function apAi(chang, r) { const cu = chupA(), s = chang?.length ? sachAi({ ...a, chang }) : null; if (s?.chang.length) { a = s; luuAi(); } const moi = chupA(); if (moi !== cu) setTimeout(veAi); return { noi: r.noi, goi: r.goi, con: r.con, xong: !!s, ...(moi !== cu ? { cu, moi } : {}) }; }
const tayAi = (cau, noi) => { const k = hieuAi(cau, a, VO_SI.map(v => v[0])); return k && apAi(k.chang, { noi: `${noi} Ải có ${k.chang.length} chặng, bạn xem ở dưới nhé.` }); };
function lamNgayAi(cau, lenh) { if (hieuNhanh(cau, { do: [] }, [])?.lui) return { noi: luiAi(chatA) }; return lenh && donGian(cau) ? tayAi(cau, 'Xong rồi nè!') : null; }
// công đoạn sau nền chỉ đổi đúng các ô của nó, giữ nguyên số chặng và chỗ đấu
const ghepAi = (L, g) => !g?.truong || !L?.length ? L : a.chang.map((c, i) => ({ ...c, ...Object.fromEntries(g.truong.filter(k => L[i]?.[k] !== undefined).map(k => [k, L[i][k]])) }));
async function lamDonAi(d, ai, c, M, g) {
  if (!ai) { const k = hieuAi(d, a, VO_SI.map(v => v[0])); if (k) { datTen(d, g, a); return apAi(ghepAi(k.chang, g), { noi: 'Mình xếp theo những gì nhận ra rồi nè!' }); } } if (!ai) return { noi: 'Bạn viết số chặng và nơi đấu vào đơn nhé, ví dụ: 4 chặng ở sa mạc.' };
  const r = await hoiAI(d, 'ai', { ai: { ten: a.ten, chang: a.chang }, map: M.map(m => [m.id, m.ten]), ...(g ? { phan: g.id } : {}) }); if (c !== chatA) return null; if (r.chang?.length) datTen(d, g, a); return apAi(ghepAi(r.chang, g), { ...r, noi: r.noi || 'Xong rồi nè, bạn xem ở dưới nhé.' });
}
function luuAi() { const k = K.catAi(a); if (!k) { bao(DAY); return false; } a.id = k; return true; }
function biaAi() { // ảnh bìa: ba đối thủ cuối đứng cạnh nhau
  const C = document.createElement('canvas'); C.width = 200; C.height = 112; const g = C.getContext('2d'), L = a.chang.slice(-3), t = g.createLinearGradient(0, 0, 0, 112); t.addColorStop(0, '#2b6fd6'); t.addColorStop(1, '#16345f'); g.fillStyle = t; g.fillRect(0, 0, 200, 112); if (!nho.naturalWidth) return '';
  L.forEach((c, i) => { const v = soVS(c.doi), s = c.trum ? 100 : 74; g.drawImage(nho, (v % 6) * 256, (v / 6 | 0) * 256, 256, 256, 100 + (i - (L.length - 1) / 2) * 62 - s / 2, 112 - s, s, s); }); return nen(C);
}
export function nen(C) { for (const q of [.6, .45, .3, .2, .1]) { let u = C.toDataURL('image/webp', q); if (!u.startsWith('data:image/webp')) u = C.toDataURL('image/jpeg', q); if (u.length <= 6000) return u; } return ''; }
function veAi() {
  const M = K.mapDau(), cs = (id, L, v) => `<select data-o="${id}">${L}</select>`.replace(`value="${v}"`, `value="${v}" selected`), y = $('ai').scrollTop;
  $('ai').innerHTML = `<div class="dau"><button data-ve>Xong</button><input id="aTen" maxlength="30" autocomplete="off" aria-label="Tên ải" value="${esc(a.ten)}"><button class="chinh" data-thu>Chơi thử</button></div>
  <div id="aLenh"></div>
  ${a.chang.map((c, i) => `<div class="chang" data-i="${i}"><h3><span>Chặng ${i + 1}</span><button data-len ${i ? '' : 'disabled'}>Lên</button><button data-xuong ${i < a.chang.length - 1 ? '' : 'disabled'}>Xuống</button><button class="do" data-xoa ${a.chang.length > 1 ? '' : 'disabled'}>Xoá</button></h3>
    <button class="mat" data-mat><canvas data-v="${esc(c.doi)}"></canvas>${esc(tenVS(c.doi))}<u>Đổi</u></button><div class="gr"><label>Đấu ở${cs('san', (M.length ? `<optgroup label="Map của mình">${M.map(m => `<option value="${esc(m.id)}">${esc(m.ten)}</option>`).join('')}</optgroup>` : '') + `<optgroup label="Sàn có sẵn">${SAN.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</optgroup>`, c.san)}</label><label>Mức khó${cs('muc', MUC.map((t, k) => `<option value="${k}">${t}</option>`).join(''), c.muc)}</label><label>Loại${cs('trum', '<option value="0">Đối thủ thường</option><option value="1">Trùm khổng lồ</option>', c.trum)}</label><label class="ca">Lời nói trước trận<input data-o="loi" maxlength="100" autocomplete="off" placeholder="Ví dụ: Muốn qua đây thì thắng ta đã!" value="${esc(c.loi)}"></label></div></div>`).join('')}
  <button data-them style="display:block;width:100%;min-height:56px;background:#fff" ${a.chang.length >= MAX_CHANG ? 'disabled' : ''}>Thêm chặng</button><p class="mo">Muốn đấu trên map của mình thì làm một game Đấu võ trước, map sẽ hiện trong ô Đấu ở.</p>`;
  veMat($('ai'));
  veChat($('aLenh'), chatA, lamNgayAi, (d, ai, g) => lamDonAi(d, ai, chatA, M, g), () => luiAi(chatA)); $('ai').scrollTop = y;
}
$('ai').addEventListener('change', e => { const k = e.target.dataset.o, i = e.target.closest('.chang')?.dataset.i; if (e.target.id === 'aTen') a.ten = e.target.value.trim() || 'Ải mới'; else if (k) a.chang[i][k] = k === 'muc' || k === 'trum' ? +e.target.value : e.target.value; else return; luuAi(); });
$('ai').addEventListener('click', e => {
  const t = e.target.closest('button'), d = t?.dataset; if (!d) return; const i = +(t.closest('.chang')?.dataset.i ?? -1), L = a.chang;
  const xong = () => { a.bia = biaAi(); return luuAi(); };
  if ('ve' in d) { if (xong()) { veNha(); bao('Đã lưu.'); } } else if ('thu' in d) { if (xong()) choi('ai', a.id); }
  else if ('them' in d) { const c = L[L.length - 1], cu = new Set(L.map(x => x.doi)); L.push({ san: c.san, doi: VO_SI.find(v => !cu.has(v[0]))?.[0] || c.doi, muc: Math.min(3, c.muc + 1), trum: 0, loi: '' }); luuAi(); veAi(); }
  else if ('len' in d || 'xuong' in d) { const j = i + ('len' in d ? -1 : 1); [L[i], L[j]] = [L[j], L[i]]; luuAi(); veAi(); }
  else if ('xoa' in d) { L.splice(i, 1); luuAi(); veAi(); }
  else if ('mat' in d) { mo(`<h2>Chọn đối thủ</h2><div class="luoi">${VO_SI.map(([id]) => `<button data-vs="${id}"><canvas data-v="${id}"></canvas>${esc(tenVS(id))}</button>`).join('')}</div>`); veMat($('bang')); $('bang').firstElementChild.onclick = ev => { const v = ev.target.closest('button')?.dataset.vs; if (v) { L[i].doi = v; luuAi(); dong(); veAi(); } }; }
});

const lk = /^#mon-(TCM1\.[\w-]+)$/.exec(location.hash); if (lk) { veNha(); import('./kho-do.js').then(k => k.nhanMon(lk[1], KD)); }
else { const m = /^#sua-([a-z0-9]{1,40})$/i.exec(location.hash); if (m) sua(m[1]); else { const t = /^#tao-(sung|tiem)$/.exec(location.hash)?.[1]; veNha(); if (t) taoMoi(t); } }
window.xuong = { get b() { return b; }, get tiem() { return sTiem?.t; }, get V3() { return V3; } }; // để kiểm tra
