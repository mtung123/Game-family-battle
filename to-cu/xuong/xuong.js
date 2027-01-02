// Xưởng: tạo game mới, dựng map 3D bằng tay hoặc bằng câu lệnh, xếp ải nhiều chặng.
// Kiểu game mới sau này (vượt chướng ngại, trốn tìm...) là thêm một mục vào KIEU và một màn dựng riêng.
import { DO, LOAI, CANH, CHE, MUC, SAN, MAX_CHANG, GIOI_HAN, SUNG, dung, moi, aiMoi, sachAi } from './do.js';
import * as K from './kho.js';
import { lamViec, hieu, hieuAi, hieuNhanh, donGian, dapChao, hoiAI, xemLuot, tomTat } from './lenh.js';
import { HOI } from './hoi.js';
import { VO_SI, ten as tenVS, so as soVS } from './vosi.js';

const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let hBao; const bao = s => { $('bao').textContent = s; $('bao').classList.add('on'); clearTimeout(hBao); hBao = setTimeout(() => $('bao').classList.remove('on'), 2800); };
const man = k => { for (const i of ['nha', 'map', 'ai']) $(i).hidden = i !== k; };
const mo = h => { $('bang').innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; $('bang').hidden = false; }, dong = () => { $('bang').hidden = true; };
$('bang').addEventListener('click', e => { if (e.target.id === 'bang' || e.target.closest('[data-dong]')) dong(); });
const nho = new Image(); nho.src = '../dau/faces.webp';
const mat = (c, i) => { c.width = c.height = 128; const f = () => c.getContext('2d').drawImage(nho, (i % 6) * 256, (i / 6 | 0) * 256, 256, 256, 0, 0, 128, 128); nho.complete && nho.naturalWidth ? f() : nho.addEventListener('load', f, { once: true }); };
const veMat = goc => goc.querySelectorAll('canvas[data-v]').forEach(c => mat(c, soVS(c.dataset.v)));
const ban = x => x.kieu === 'sung';
// ?tu=sung: vào từ sảnh game bắn súng, nên chỉ bày phần bắn súng và có nút về lại game đó
const TU_SUNG = new URLSearchParams(location.search).get('tu') === 'sung', VE_SUNG = '../../ban-sung/';
const oChe = () => Object.entries(CHE).map(([k, c]) => `<button data-e="${k}"><b>${c.ten}</b><small>${c.ta}</small></button>`).join('');
const choi = (kieu, id) => { try { sessionStorage.setItem('tocu-tu-xuong', id); sessionStorage.setItem('tocu-xuong-q', TU_SUNG ? '?tu=sung' : ''); } catch { /* bỏ qua */ } location.href = kieu === 'sung' ? `../../ban-sung/#map-${id}` : `../dau/#${kieu}-${id}`; };
const DAY = 'Kho đã đủ 30 game. Xoá bớt một game cũ rồi lưu lại nhé.';

// ---- màn đầu ----
const KIEU = [['map', 'Đấu võ', 'Dựng võ đài của mình, đấu với máy, hai người hoặc qua mạng', '#d92b34'], ['sung', 'Bắn súng', 'Dựng sân đấu súng, chơi với rô-bốt hoặc cả nhóm qua mạng', '#0b8a6a'], ['ai', 'Vượt ải', 'Xếp các chặng, chọn đối thủ và trùm cuối', '#2b6fd6']];
function veNha() {
  man('nha'); history.replaceState(null, '', location.pathname + location.search); const M = [...K.mapSung(), ...(TU_SUNG ? [] : K.mapDau())], A = TU_SUNG ? [] : K.ai();
  const the = (x, k) => { const c = CANH[x.canh] || { troi: '#2b6fd6', dat: '#16345f' }; return `<div class="the1"><div class="bia" style="--a:${c.troi};--b:${c.dat}${x.bia ? `;background-image:url(${x.bia})` : ''}"></div><b>${esc(x.ten)}</b><em>${k === 'ai' ? `Vượt ải, ${x.chang.length} chặng` : ban(x) ? (x.che ? CHE[x.che].ten : 'Bắn súng') : 'Đấu võ'}</em><div class="n"><button class="chinh" data-choi="${k}-${x.id}">Chơi</button><button data-sua="${x.id}">Sửa</button><button data-gui="${x.id}">Gửi bạn</button><button data-bo="${x.id}">Xoá</button></div></div>`; };
  $('nha').innerHTML = `${TU_SUNG ? '<div class="hang trai" style="margin-bottom:12px"><button class="chinh" data-vesung>Về Chiến Trường Súng</button></div>' : ''}<h1>${TU_SUNG ? 'Xưởng: tự xây map bắn súng' : 'Tạo game mới'}</h1><div class="moi">${KIEU.filter(([k]) => !TU_SUNG || k === 'sung').map(([k, t, m, c]) => `<button data-moi="${k}" style="--c:${c}">${t}<small>${m}</small></button>`).join('')}</div><p class="mo">${TU_SUNG ? 'Mỗi map chọn một luật: bắn theo đội, đoạt cờ, trốn tìm hoặc đua về đích. Xây xong, chọn map đó khi tập hoặc khi tạo phòng online.' : 'Map bắn súng chọn được luật đoạt cờ, trốn tìm và đua về đích.'}</p>
  <h2>${TU_SUNG ? 'Map của mình' : 'Game của mình'}</h2>${A.length + M.length ? `<div class="kho">${A.map(x => the(x, 'ai')).join('')}${M.map(x => the(x, ban(x) ? 'sung' : 'map')).join('')}</div>` : '<p>Chưa có game nào. Bấm một kiểu ở trên để làm game đầu tiên nhé.</p>'}
  <div class="hang trai" style="margin-top:16px"><button data-nhan>Nhập mã bạn gửi</button>${parent === window && !TU_SUNG ? '<button data-sanh>Về Tổ Cú</button>' : ''}</div>`;
}
$('nha').onclick = e => {
  const t = e.target.closest('button'), d = t?.dataset; if (!d) return;
  if (d.moi) taoMoi(d.moi); else if (d.choi) { const [k, id] = d.choi.split('-'); choi(k, id); } else if (d.sua) sua(d.sua);
  else if (d.bo) { if (t.dataset.chac) { K.bo(d.bo); veNha(); } else { t.dataset.chac = 1; t.textContent = 'Xoá thật?'; } }
  else if (d.gui) gui(d.gui); else if ('nhan' in d) nhan(); else if ('vesung' in d) location.href = VE_SUNG; else if ('sanh' in d) location.href = '../';
};
const timMap = id => [...K.mapDau(), ...K.mapSung()].find(x => x.id === id);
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
  let canh = 'dongco', nhe = 0, che = ''; const nut = () => $('bang').querySelectorAll('[data-c],[data-n],[data-e]').forEach(b => b.setAttribute('aria-pressed', b.dataset.e !== undefined ? b.dataset.e === che : b.dataset.c ? b.dataset.c === canh : +b.dataset.n === nhe));
  mo(`<h2>${k === 'sung' ? 'Sân bắn súng mới' : 'Võ đài mới'}</h2><label for="oTen">Tên game</label><input id="oTen" maxlength="30" autocomplete="off" placeholder="Ví dụ: ${k === 'sung' ? 'Pháo đài cát' : 'Đảo khủng long'}">${k === 'sung' ? `<label>Luật chơi</label><div class="che">${oChe()}</div>` : ''}<label>Ở đâu?</label><div class="luoi">${oCanh()}</div><label>Luật nhảy</label><div class="hang"><button data-n="0">Nhảy thường</button><button data-n="1">Nhảy cao như trên mặt trăng</button></div><button class="chinh" id="oDi">Bắt đầu dựng</button><button class="phu" data-dong>Thôi</button>`);
  nut(); $('bang').firstElementChild.onclick = e => { const d = e.target.closest('button')?.dataset; if (d?.c) canh = d.c; else if (d?.n) nhe = +d.n; else if (d?.e !== undefined) che = d.e; else return; nut(); };
  $('oDi').onclick = () => { const b = moi(k); Object.assign(b, { canh, nhe, che, ten: $('oTen').value.trim() || b.ten }); dong(); moMap(b); };
}
const oCanh = () => Object.entries(CANH).map(([k, c]) => `<button data-c="${k}"><span class="troi" style="--a:${c.troi};--b:${c.chan};--d:${c.dat}"></span>${c.ten}</button>`).join('');
function sua(id) { const m = timMap(id); if (m) return moMap(m); const a = K.ai().find(x => x.id === id); if (a) return moAi(a); veNha(); bao('Không thấy game này. Có thể đã xoá rồi.'); }

// ---- trò chuyện với Harry, dùng chung cho map và ải ----
// Nói chuyện là miễn phí: câu đơn giản làm ngay, ý lớn thì Harry hỏi từng phần rồi gom vào một đơn sửa được. Bấm Làm mới nhờ AI, tốn 1 lượt.
// c: { tin: [{ ai, noi, cu, moi }], goi, cho, don, buoc, hoi, con, tay }. cu và moi là bản trước và sau khi Harry sửa, để bỏ lại được. Chỉ giữ trong lúc mở trang.
const BO_QUA = 'Harry chọn giúp', XONG = 'Xong rồi', HOI_DI = 'Lên kịch bản cùng Harry';
const goiHoi = h => [...h.goi, h.cuoi ? XONG : BO_QUA];
function moiChat(loai, noi, goi) { const c = { loai, tin: [{ ai: 1, noi }], goi, cho: 0, don: '', buoc: -1, ve() {} }; xemLuot().then(o => { Object.assign(c, o); c.ve(); }); return c; }
function ghiDon(c, y) { y = y.trim().replace(/[.\s]+$/, ''); if (y) c.don = (c.don.trim() ? c.don.trim().replace(/([^.!?])$/, '$1.') + ' ' : '') + y + '.'; c.don = c.don.slice(0, 800); }
function hoiTiep(c, buoc, dau = '') { // hỏi câu thứ buoc, hết câu thì mời xem đơn
  const h = HOI[c.loai][buoc]; if (h) { c.buoc = buoc; return { noi: dau + h.hoi, goi: goiHoi(h) }; }
  c.buoc = -1; return { noi: c.don.trim() ? 'Đơn xong rồi! Bạn xem lại, sửa thêm nếu muốn, rồi bấm Làm nhé.' : 'Đơn còn trống. Bạn kể mình nghe muốn dựng gì nhé?', goi: c.don.trim() ? [] : [HOI_DI] };
}
// nghe một câu, hoàn toàn trên máy. lamNgay(cau, ep): thử làm như câu đơn giản; trả null nếu không phải
function nghe(c, cau, lamNgay) {
  if (cau === HOI_DI) return hoiTiep(c, 0, 'Hay quá! ');
  const dangHoi = c.buoc >= 0, h = HOI[c.loai][c.buoc], lenh = /^(?:harry ơi[, ]*)?(?:thêm|xoá|xóa|bỏ|đổi|thôi)(?![\p{L}])/iu.test(cau.normalize('NFC'));
  if (dangHoi && (cau === BO_QUA || /^(?:không|ko|thôi|bỏ qua|xong|xong rồi|hết rồi|hết)[.!]*$/iu.test(cau.normalize('NFC')))) return hoiTiep(c, c.buoc + 1);
  const r = lamNgay(cau, !dangHoi || lenh); if (r) return dangHoi ? { ...r, goi: goiHoi(h), noi: r.noi.replace(/ [^.!?]*\?$/, '') + ' Mình hỏi tiếp nhé. ' + h.hoi } : r;
  const chao = dapChao(cau); if (chao) return { noi: chao };
  if (dangHoi) {
    if (h.che && Object.hasOwn(h.che, cau) && (b.che || '') !== h.che[cau]) { const cu = chup(); b.che = h.che[cau]; ghi(cu); setTimeout(veThe); }
    ghiDon(c, h.dau + ': ' + cau.replace(new RegExp('^' + h.dau + '\\s+', 'i'), '')); if (h.cuoi) return hoiTiep(c, c.buoc + 1);
    return hoiTiep(c, c.buoc + 1, ['Thích ghê! ', 'Ghi vào đơn rồi nè. ', 'Hay đó! '][c.buoc % 3]);
  }
  const moi = !c.don.trim(); ghiDon(c, cau); if (moi && cau.length < 60 && !(c.loai === 'ai' ? a.chang.length > 1 : b.do.length)) return hoiTiep(c, 0, 'Ý hay đó, mình ghi vào đơn rồi. ');
  return { noi: moi ? 'Ý này mình phải nghĩ kỹ nên ghi vào đơn rồi. Bạn kể thêm nữa cũng được, đủ ý thì bấm Làm.' : 'Mình ghi thêm vào đơn rồi. Đủ ý thì bấm Làm nhé.', goi: [] };
}
function veChat(goc, c, lamNgay, lamDon, lai) {
  goc.innerHTML = `<div class="chat"><div class="tin" role="log" aria-live="polite"></div><div class="goiy"></div><div class="don" hidden><label>Đơn dựng của bạn, sửa được<small></small></label><textarea maxlength="800" aria-label="Đơn dựng"></textarea><button type="button" class="chinh" data-lam>Làm<small></small></button><button type="button" data-xe>Xoá đơn</button></div><form class="lenh"><input name="cau" maxlength="300" autocomplete="off" enterkeyhint="send" aria-label="Nhắn cho Harry" placeholder="Nhắn Harry, miễn phí…"><button>Gửi</button></form></div>`;
  const $q = s => goc.querySelector(s), tin = $q('.tin'), goi = $q('.goiy'), fm = $q('.lenh'), don = $q('.don'), ta = $q('.don textarea');
  c.ve = () => {
    if (!tin.isConnected) return; const cuoi = c.tin.length - 1;
    tin.innerHTML = c.tin.map((t, i) => t.ai ? `<div class="h"><canvas data-v="cumun" aria-hidden="true"></canvas><p>${esc(t.noi)}${t.moi && i === cuoi ? '<button type="button" data-lai>Bỏ đi, như cũ</button>' : ''}</p></div>` : `<div class="t"><p>${esc(t.noi)}</p></div>`).join('') + (c.cho ? '<div class="h"><canvas data-v="cumun" aria-hidden="true"></canvas><p class="nghi" aria-label="Harry đang nghĩ"><i></i><i></i><i></i><span></span></p></div>' : '');
    veMat(tin); goi.innerHTML = c.cho ? '' : c.goi.map(g => `<button type="button" data-goi="${esc(g)}">${esc(g)}</button>`).join(''); goi.hidden = !goi.innerHTML; goi.scrollLeft = 0;
    don.hidden = !c.don && document.activeElement !== ta; goc.classList.toggle('codon', !don.hidden); if (ta.value !== c.don) { ta.value = c.don; ta.scrollTop = ta.scrollHeight; }
    $q('.don label small').textContent = c.tay ? '' : c.con !== undefined ? `Hôm nay còn ${c.con} lượt AI` : ''; $q('[data-lam] small').textContent = c.tay ? 'miễn phí' : 'tốn 1 lượt AI';
    fm.querySelector('button').disabled = $q('[data-lam]').disabled = ta.disabled = !!c.cho; tin.scrollTop = tin.scrollHeight;
  };
  const cat = () => { if (matchMedia('(pointer:coarse)').matches) document.activeElement?.blur(); }; // cất bàn phím để thấy map đổi
  const chay = async (noi, f, lau) => {
    c.tin.push({ noi }); c.cho = 1; c.goi = lau ? [] : c.goi; c.ve(); cat(); let t; const h = setTimeout(() => { const s = goc.querySelector('.nghi span'); if (s) s.textContent = 'Harry đang xếp đồ…'; }, 5000);
    try { const [r] = await Promise.all([f(), lau || new Promise(k => setTimeout(k, 350))]); if (!r) return; t = { ai: 1, noi: r.noi, cu: r.cu, moi: r.moi }; if (r.goi) c.goi = r.goi.map(g => String(g).slice(0, 60)).filter(Boolean).slice(0, 6); } catch (e) { console.warn(e); t = { ai: 1, noi: e.message }; } finally { clearTimeout(h); c.cho = 0; }
    c.tin.push(t); if (c.tin.length > 60) c.tin.splice(1, 2); c.ve();
  };
  const gui = cau => { if (cau && !c.cho) chay(cau, async () => nghe(c, cau, lamNgay)); };
  fm.onsubmit = e => { e.preventDefault(); const cau = fm.cau.value.trim(); if (!cau || c.cho) return; fm.cau.value = ''; gui(cau); };
  goi.onclick = e => { const g = e.target.closest('[data-goi]'); if (g) gui(g.dataset.goi); };
  ta.oninput = () => { c.don = ta.value; }; ta.onblur = () => c.ve(); $q('[data-xe]').onclick = () => { if (!c.cho) { c.don = ''; c.buoc = -1; c.goi = [HOI_DI]; c.ve(); } };
  $q('[data-lam]').onclick = () => { const d = c.don.trim(); if (!d || c.cho) return; c.buoc = -1; chay('Làm theo đơn nhé!', async () => {
    let r, dau = ''; if (!c.tay) try { r = await lamDon(d, 1); if (r && Number.isFinite(r.con)) { c.con = r.con; if (!r.con) xemLuot().then(o => { Object.assign(c, o); c.ve(); }); } } catch (e) { if (!e.tay) { xemLuot().then(o => { Object.assign(c, o); c.ve(); }); throw e; } c.tay = e.message; }
    if (c.tay && !r) { dau = c.daNoi ? '' : c.tay + ' '; c.daNoi = 1; r = await lamDon(d, 0); } if (!r) return null; if (r.xong) c.don = ''; return { ...r, goi: r.goi || [], noi: dau + r.noi }; }, 1); };
  tin.onclick = e => { if (e.target.closest('[data-lai]') && !c.cho) { c.tin.push({ ai: 1, noi: lai() }); c.ve(); } };
  c.ve();
}

// ---- dựng map ----
let V3 = null, b = null, chon = -1, lui = [], tab = 'lenh', hLuu = 0, doi = 0, chat = null, vua = [];
const the3 = () => [['lenh', 'Harry'], ...(ban(b) ? [['luat', 'Luật chơi']] : []), ...LOAI.filter(([k]) => k === 'dua' ? b.che === 'dua' : k !== 'nap' || ban(b)), ['troi', 'Bầu trời']];
async function moMap(x) {
  b = structuredClone(x); chon = -1; lui = []; doi = 0; tab = 'lenh'; vua = []; man('map');
  const s = ban(b); chat = moiChat(s ? 'sung' : 'map', b.do.length ? 'Chào bạn! Mình là Harry. Muốn thêm gì cứ nhắn câu ngắn, mình làm ngay. Ý lớn thì mình ghi vào đơn rồi làm một lượt.' : 'Chào bạn! Mình là Harry. Nhắn câu ngắn thì mình làm ngay, còn muốn dựng cả game thì mình cùng lên kịch bản nhé!', [HOI_DI, ...(s ? ['Sa mạc, 6 tường chắn và 4 ụ chắn', 'Thêm 2 lò xo và 2 bậc thang'] : ['Thêm 3 cây thông', 'Bãi biển có 5 cây dừa và 2 bục', 'Đổi sang đêm sao'])]); $('mTen').value = b.ten; veThe();
  try { V3 ??= await (await import('./ve.js')).khoi($('ve'), { cham: i => { chon = i; veMon(); }, keo: (i, x, z) => dat(i, { x, z }, 1), tha: () => veMon() }); } catch (e) { console.error(e); bao('Máy này chưa mở được hình 3D.'); return; }
  V3.ve(b, chon); V3.nhin(); if (tab !== 'lenh') veThe();
}
const chup = () => JSON.stringify([b.canh, b.nhe, b.do, b.che || '']);
function ghi(cu) { lui.push(cu); if (lui.length > 60) lui.shift(); doi = 1; $('mLui').disabled = false; clearTimeout(hLuu); hLuu = setTimeout(luu, 900); }
function luu() { clearTimeout(hLuu); if (!doi && b.id) return true; const id = K.catMap(b); if (!id) { bao(DAY); return false; } b.id = id; doi = 0; return true; }
// áp một danh sách việc; nếu có món không đặt được thì báo
function ap(L, giu) { const cu = chup(), r = lamViec(b, L); Object.assign(b, r.b); if (chup() !== cu) ghi(cu); if (!giu) chon = -1; V3?.ve(b, chon); veMon(); return r.bo; }
let keoTu = null;
function dat(i, o, keo) { // sửa một món; chỗ không hợp lệ thì giữ nguyên
  const cu = chup(), r = lamViec(b, [{ viec: 'sua', so: i, ...o }]); if (r.bo || r.b.do.length !== b.do.length) return false; if (!keo || !keoTu) { ghi(cu); if (keo) keoTu = 1; } else { doi = 1; clearTimeout(hLuu); hLuu = setTimeout(luu, 900); }
  Object.assign(b, r.b); V3.ve(b, chon); return true;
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
  const n = hieuNhanh(cau, b, dichDen(khoaDo()), 80); if (n?.lui) return { noi: luiMot() ? 'Mình bỏ rồi nè, trở lại như lúc nãy.' : 'Chưa có gì để bỏ cả.' };
  if (n) return apHarry(n.viec, n, 'Hết cỡ mất rồi!'); if (!lenh) return null; const viec = hieu(cau, b); if (viec.length && donGian(cau, viec)) { const r = apHarry(viec, { noi: 'Xong rồi nè! Thêm gì nữa không?' }); return r; }
  return !viec.length && donGian(cau) && /^(?:xoá|xóa|bỏ|dọn)(?![\p{L}])/iu.test(cau.normalize('NFC')) ? { noi: 'Mình tìm không thấy món đó trên map.' } : null;
}
// làm theo đơn: nhờ AI, hoặc tự làm theo từ khoá khi không dùng được AI. Trả null khi người chơi đã mở map khác trong lúc chờ
async function lamDonMap(d, ai, c) {
  const khoa = khoaDo(), dich = dichDen(khoa);
  if (!ai) { const viec = hieu(d, b); return viec.length ? { ...apHarry(viec, { noi: 'Mình dựng xong những món nhận ra rồi nè!' }), xong: 1 } : { noi: 'Mình chưa nhận ra món nào trong đơn. Bạn viết tên món và số lượng nhé, ví dụ: 3 cây thông và 1 lâu đài.' }; }
  const r = await hoiAI(d, ban(b) ? 'sung' : 'map', { ...tomTat(b), ...(ban(b) ? { luat: CHE[b.che || ''].ten } : {}), ...(chon >= 0 ? { chon } : {}), ...(dich.length && dich.length < 20 ? { vua: dich } : {}) }); if (c !== chat) return null;
  // trong lúc chờ, người chơi có thể đã dời hay xoá món, nên tìm lại đúng món theo nội dung lúc gửi
  const nay = khoaDo(), viec = (r.viec || []).flatMap(v => { if (v.viec !== 'sua' && v.viec !== 'xoa' || nay[v.so] === khoa[v.so]) return [v]; const so = khoa[v.so] ? nay.indexOf(khoa[v.so]) : -1; return so < 0 ? [] : [{ ...v, so }]; });
  return { ...apHarry(viec, r), xong: viec.length > 0 };
}
function veThe() {
  $('o').classList.toggle('noi', tab === 'lenh'); $('the').innerHTML = the3().map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t}</button>`).join(''); const o = $('o'); o.scrollTop = 0; $('mLui').disabled = !lui.length;
  if (tab === 'lenh') {
    o.onclick = null; veChat(o, chat, lamNgayMap, (d, ai) => lamDonMap(d, ai, chat), () => luiMot() ? 'Mình trả lại như cũ rồi nè. Thử ý khác nhé?' : 'Chưa có gì để bỏ cả.');
  } else if (tab === 'luat') {
    const nho = { '': '', co: 'Cờ của mỗi đội cắm ở ô vàng và ô hồng, hai đầu sân. Xếp tường ở giữa để có đường vòng.', tron: 'Xếp thật nhiều chỗ nấp. Người trốn có 15 giây để chạy đi trốn.', dua: 'Xuất phát ở ô vàng. Mở thẻ Đường đua để đặt Cổng mốc và Vạch đích. Phải qua các mốc theo đúng thứ tự đã đặt. Chưa đặt vạch đích thì đích là ô hồng.' };
    const ve = () => { o.innerHTML = `<div class="che">${oChe()}</div><p>${nho[b.che || '']}</p>`; o.querySelectorAll('[data-e]').forEach(x => x.setAttribute('aria-pressed', x.dataset.e === (b.che || ''))); }; ve();
    o.onclick = e => { const d = e.target.closest('button')?.dataset; if (tab !== 'luat' || d?.e === undefined || d.e === (b.che || '')) return; const cu = chup(); b.che = d.e; ghi(cu); const y = $('the').scrollLeft; veThe(); $('the').scrollLeft = y; };
  } else if (tab === 'troi') {
    o.innerHTML = `<div class="luoi">${oCanh()}</div><label>Luật nhảy</label><div class="hang"><button data-n="0">Nhảy thường</button><button data-n="1">Nhảy cao như trên mặt trăng</button></div>`; const nut = () => o.querySelectorAll('[data-c],[data-n]').forEach(x => x.setAttribute('aria-pressed', x.dataset.c ? x.dataset.c === b.canh : +x.dataset.n === b.nhe)); nut();
    o.onclick = e => { const d = e.target.closest('button')?.dataset; if (tab !== 'troi' || !d) return; if (d.c) ap([{ viec: 'canh', canh: d.c }], 1); else if (d.n) ap([{ viec: 'nhe', bat: +d.n }], 1); nut(); };
  } else {
    const L = Object.entries(DO).filter(([d, g]) => g.loai === tab && dung(d, b.kieu, b.che || '')); o.innerHTML = `${ban(b) ? (tab === 'dua' ? '<p class="mo">Mốc đặt trước thì chạy qua trước. Chỉ tính một vạch đích, là vạch đặt sau cùng.</p>' : tab === 'nap' ? '<p class="mo">Ô vàng và ô hồng là chỗ hai đội đứng đầu hiệp, phải để trống.</p>' : '') : tab === 'san' ? '<p class="mo">Đồ trên sàn nằm giữa đường đấu: bục để đứng, lò xo bật lên cao, gai làm đau.</p>' : ''}<div class="luoi">${L.map(([d, g]) => `<button data-d="${d}"><img alt="" src="${V3?.anh(d) || ''}">${g.ten}</button>`).join('')}</div>`;
    o.onclick = e => { const d = e.target.closest('button')?.dataset.d; if (d) themMon(d); };
  }
}
function themMon(d) {
  const g = DO[d], n = b.do.length; if (n >= GIOI_HAN.do) return bao('Map đã đủ 80 món. Xoá bớt rồi thêm nhé.');
  if (ban(b)) { // đặt gần chỗ đang nhìn, chỗ trống đầu tiên
    const [nx, nz] = V3.giua(), ca = g.s ? Math.max(g.s[0], g.s[2]) / 2 : g.r, trong = (x, z) => !b.do.some(o => Math.hypot(o.x - x, o.z - z) < ca + (o.s ? Math.max(o.s[0], o.s[2]) / 2 : DO[o.d].r * o.t) * .9); let p = [nx, nz];
    for (let i = 0; i < 60; i++) { const a = i * 2.4, q = Math.sqrt(i) * 1.5, x = nx + Math.cos(a) * q, z = nz + Math.sin(a) * q; if (Math.abs(x) < SUNG.x - ca && Math.abs(z) < SUNG.z - ca && !(Math.abs(x) + ca > SUNG.dau - SUNG.rx && Math.abs(z) - ca < SUNG.rz) && trong(x, z)) { p = [x, z]; break; } }
    if (g.che === 'dua') { const k = b.do.filter(o => o.d === 'moc').length; p = d === 'dich' ? [14, 0] : [-13 + k * 5 % 25, k % 2 ? 5 : -5]; } // rải dọc đường chạy, quay mặt về phía người chạy tới
    ap([{ viec: 'them', d, x: p[0], z: p[1], ...(g.che === 'dua' ? { r: 90 } : {}) }]); chon = b.do.length - 1; V3.ve(b, chon); veMon(); return;
  }
  const chodat = d === 'buc' ? [0, -2.4, 2.4, -1.2, 1.2] : g.san ? [0, -3, 3, .9] : [[0, -4], [-4, -4], [4, -4], [-7, -5], [7, -5], [-2, -6.5], [2, -6.5], [-5.5, 0], [5.5, 0], [-9, -2], [9, -2], [0, -9]];
  for (const c of chodat) { const [x, z] = g.san ? [c, 0] : c; if (!g.san && b.do.some(o => !DO[o.d].san && Math.hypot(o.x - x, o.z - z) < (DO[o.d].r * o.t + g.r) * .8)) continue; const cu = b.do.length; if (!lamViec(b, [{ viec: 'them', d, x, z }]).bo) { ap([{ viec: 'them', d, x, z }]); chon = cu; V3.ve(b, chon); veMon(); return; } }
  if (g.san) return bao(d === 'buc' ? 'Sàn hết chỗ cho bục rồi.' : 'Sàn hết chỗ rồi. Xoá bớt bục hoặc gai nhé.');
  const a = n * 2.4; ap([{ viec: 'them', d, x: Math.cos(a) * 9, z: -Math.abs(Math.sin(a)) * 9 - 2 }]); chon = b.do.length - 1; V3.ve(b, chon); veMon();
}
const BANGMAU = ['#e8344a', '#fb8500', '#ffd23f', '#3fae62', '#2b86f5', '#8d4fe0', '#ff6fb0', '#ffffff', '#8a5a36', '#2b2833'];
function veMon(mau) {
  const o = b?.do[chon]; $('mon').hidden = !o; if (!o) return; const g = DO[o.d], nut = (k, t, c = '') => `<button data-k="${k}" class="${c}">${t}</button>`;
  $('mon').innerHTML = mau ? `<i>${BANGMAU.map(c => `<button data-m="${c}" style="--c:${c}" aria-label="Màu ${c}"></button>`).join('')}</i>` + nut('xong', 'Xong') : (o.d === 'loxo' || o.d === 'gai' ? '' : ban(b) && o.s ? nut('dai', 'Dài ra') + nut('ngan', 'Ngắn lại') + nut('cao', 'Cao lên') + nut('thap', 'Thấp xuống') + nut('day', 'Dày lên') + nut('mong', 'Mỏng đi') : nut('to', 'To ra') + nut('nho', 'Nhỏ lại')) + (o.d === 'buc' && !ban(b) ? nut('cao', 'Cao lên') + nut('thap', 'Thấp xuống') : '') + (g.san && !(ban(b) && o.d === 'buc') ? '' : nut('xoay', 'Xoay') + nut('len', 'Nâng lên') + nut('xuong', 'Hạ xuống')) + nut('mau', 'Màu') + nut('them', 'Thêm cái nữa') + nut('xoa', 'Xoá', 'do');
}
$('mon').onclick = e => {
  const d = e.target.closest('button')?.dataset, o = b.do[chon]; if (!d || !o) return; if (d.m) { dat(chon, { m: d.m }); return; }
  const z = v => (o.s ? { s: o.d === 'buc' ? [o.s[0] * v, o.s[1], o.s[2]] : o.s.map(x => x * v) } : { t: o.t * v }), cs = (i, v) => ({ s: o.s.map((x, j) => j === i ? x + v : x) }), thu = q => { const cu = chup(); if (!dat(chon, q) || chup() === cu) bao('Hết cỡ rồi.'); };
  switch (d.k) {
    case 'to': thu(z(1.25)); break; case 'nho': thu(z(.8)); break; case 'dai': thu(cs(0, .6)); break; case 'ngan': thu(cs(0, -.6)); break; case 'day': thu(cs(2, .4)); break; case 'mong': thu(cs(2, -.4)); break;
    case 'cao': thu(ban(b) ? cs(1, .3) : { s: [o.s[0], o.s[1] + .2, 1.6] }); break; case 'thap': thu(ban(b) ? cs(1, -.3) : { s: [o.s[0], o.s[1] - .2, 1.6] }); break;
    case 'xoay': dat(chon, { r: (o.r + (ban(b) ? 90 : 30)) % 360 }); break; case 'len': thu({ y: o.y + .4 }); break; case 'xuong': thu({ y: o.y - .4 }); break; case 'mau': veMon(1); break; case 'xong': veMon(); break;
    case 'xoa': ap([{ viec: 'xoa', so: chon }]); break;
    case 'them': if (ban(b)) { const n = b.do.length, w = (o.s ? (o.r % 180 ? o.s[2] : o.s[0]) : DO[o.d].r * 2 * o.t) + .3, bo = ap([{ viec: 'them', ...o, x: o.x + w * (o.x + w * 1.5 > SUNG.dau - SUNG.rx ? -1 : 1) }], 1); if (bo) bao('Map đã đủ 80 món.'); else { chon = n; V3.ve(b, chon); veMon(); } break; } else { const n = b.do.length, bo = ap([{ viec: 'them', ...o, x: o.x + (DO[o.d].san ? 1.2 : DO[o.d].r * o.t * 1.6 * (o.x > 8 ? -1 : 1)) }], 1); if (bo) bao('Hết chỗ rồi.'); else { chon = n; V3.ve(b, chon); veMon(); } }
  }
};
$('the').onclick = e => { const t = e.target.closest('button')?.dataset.t; if (t) { tab = t; veThe(); } };
$('mTen').oninput = () => { b.ten = $('mTen').value.trim() || 'Map mới'; doi = 1; clearTimeout(hLuu); hLuu = setTimeout(luu, 900); };
function luiMot() { const c = lui.pop(); if (!c) return false; [b.canh, b.nhe, b.do, b.che] = JSON.parse(c); if (!the3().some(([k]) => k === tab)) tab = 'luat'; chon = -1; doi = 1; luu(); V3?.ve(b, chon); veMon(); $('mLui').disabled = !lui.length; if (tab === 'troi' || tab === 'luat') veThe(); return true; }
$('mLui').onclick = luiMot;
const chot = () => { b.bia = V3?.bia() || b.bia || ''; doi = 1; return luu(); };
$('mXong').onclick = () => { if (chot()) { veNha(); bao('Đã lưu.'); } }; $('mThu').onclick = () => { if (chot()) choi(ban(b) ? 'sung' : 'thu', b.id); };
addEventListener('pagehide', () => { if (doi && !$('map').hidden) luu(); });

// ---- xếp ải ----
let a = null, chatA = null;
function moAi(x) { a = structuredClone(x); chatA = moiChat('ai', 'Chào bạn! Mình là Harry. Nhắn câu ngắn thì mình xếp ngay, còn muốn có cả câu chuyện thì mình cùng lên kịch bản nhé!', [HOI_DI, '5 chặng ở núi lửa và sa mạc, cuối cùng có 2 trùm', 'Đổi thành siêu khó']); man('ai'); veAi(); }
const chupA = () => JSON.stringify(a.chang);
function luiAi(c) { // bỏ lần sửa gần nhất của Harry, trừ khi người chơi đã tự sửa thêm sau đó
  const t = c.tin.findLast(t => t.moi); if (!t) return 'Chưa có gì để bỏ cả.'; if (t.moi !== chupA()) return 'Bạn đã tự sửa thêm rồi nên mình không dám bỏ. Bạn đổi từng chặng ở dưới nhé.';
  a.chang = JSON.parse(t.cu); delete t.moi; luuAi(); setTimeout(veAi); return 'Mình trả lại như cũ rồi nè. Thử ý khác nhé?';
}
function apAi(chang, r) { const cu = chupA(), s = chang?.length ? sachAi({ ...a, chang }) : null; if (s?.chang.length) { a = s; luuAi(); } const moi = chupA(); if (moi !== cu) setTimeout(veAi); return { noi: r.noi, goi: r.goi, con: r.con, xong: !!s, ...(moi !== cu ? { cu, moi } : {}) }; }
const tayAi = (cau, noi) => { const k = hieuAi(cau, a, VO_SI.map(v => v[0])); return k && apAi(k.chang, { noi: `${noi} Ải có ${k.chang.length} chặng, bạn xem ở dưới nhé.` }); };
function lamNgayAi(cau, lenh) { if (hieuNhanh(cau, { do: [] }, [])?.lui) return { noi: luiAi(chatA) }; return lenh && donGian(cau) ? tayAi(cau, 'Xong rồi nè!') : null; }
async function lamDonAi(d, ai, c, M) {
  if (!ai) return tayAi(d, 'Mình xếp theo những gì nhận ra rồi nè!') || { noi: 'Bạn viết số chặng và nơi đấu vào đơn nhé, ví dụ: 4 chặng ở sa mạc.' };
  const r = await hoiAI(d, 'ai', { ai: { ten: a.ten, chang: a.chang }, map: M.map(m => [m.id, m.ten]) }); return c !== chatA ? null : apAi(r.chang, { ...r, noi: r.noi || 'Xong rồi nè, bạn xem ở dưới nhé.' });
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
  veChat($('aLenh'), chatA, lamNgayAi, (d, ai) => lamDonAi(d, ai, chatA, M), () => luiAi(chatA)); $('ai').scrollTop = y;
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

const m = /^#sua-([a-z0-9]{1,40})$/i.exec(location.hash); if (m) sua(m[1]); else { const t = location.hash === '#tao-sung'; veNha(); if (t) taoMoi('sung'); }
window.xuong = { get b() { return b; }, get V3() { return V3; } }; // để kiểm tra
