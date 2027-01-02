// Xưởng: tạo game mới, dựng map 3D bằng tay hoặc bằng câu lệnh, xếp ải nhiều chặng.
// Kiểu game mới sau này (vượt chướng ngại, trốn tìm...) là thêm một mục vào KIEU và một màn dựng riêng.
import { DO, LOAI, CANH, CHE, MUC, SAN, MAX_CHANG, GIOI_HAN, SUNG, dung, moi, aiMoi, sachAi } from './do.js';
import * as K from './kho.js';
import { lamViec, hieu, hieuAi, coAI, hoiAI, aiHoacTay, tomTat } from './lenh.js';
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

// ---- ô ra lệnh, dùng chung cho map và ải ----
const oLenh = (vd, goi) => `<form class="lenh"><input name="cau" maxlength="300" autocomplete="off" enterkeyhint="go" aria-label="Ra lệnh" placeholder="${vd}"><button class="chinh">Làm</button></form><p class="tra" role="status"></p><div class="goiy">${goi.map(g => `<button type="button" data-goi="${g}">${g}</button>`).join('')}</div>${coAI() ? '' : '<p class="mo">Giờ Xưởng hiểu câu ngắn như các ví dụ trên. Câu dài, tả cả khung cảnh thì chờ bật AI.</p>'}`;
function ganLenh(goc, f) {
  const fm = goc.querySelector('.lenh'), tra = goc.querySelector('.tra');
  fm.onsubmit = async e => { e.preventDefault(); const cau = fm.cau.value.trim(), n = fm.querySelector('button'); if (!cau || n.disabled) return; n.disabled = true; tra.textContent = coAI() ? 'Đang dựng, chờ chút nhé…' : ''; try { tra.textContent = await f(cau); fm.cau.value = ''; } catch (er) { tra.textContent = er.message; } n.disabled = false; };
  goc.querySelectorAll('[data-goi]').forEach(b => { b.onclick = () => { fm.cau.value = b.dataset.goi; fm.requestSubmit(); }; });
}

// ---- dựng map ----
let V3 = null, b = null, chon = -1, lui = [], tab = 'lenh', hLuu = 0, doi = 0;
const the3 = () => [['lenh', 'Ra lệnh'], ...(ban(b) ? [['luat', 'Luật chơi']] : []), ...LOAI.filter(([k]) => k === 'dua' ? b.che === 'dua' : k !== 'nap' || ban(b)), ['troi', 'Bầu trời']];
async function moMap(x) {
  b = structuredClone(x); chon = -1; lui = []; doi = 0; tab = 'lenh'; man('map'); $('mTen').value = b.ten; veThe();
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
function veThe() {
  $('the').innerHTML = the3().map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t}</button>`).join(''); const o = $('o'); o.scrollTop = 0; $('mLui').disabled = !lui.length;
  if (tab === 'lenh') {
    o.innerHTML = ban(b) ? oLenh('Ví dụ: sa mạc có 6 tường chắn', ['Sa mạc, 6 tường chắn và 4 ụ chắn', 'Đêm sao, 4 thùng hàng, 2 chòi cao', 'Thêm 2 lò xo và 2 bậc thang', 'Xoá hết cây']) : oLenh('Ví dụ: bãi biển có 5 cây dừa', ['Bãi biển có 5 cây dừa và 2 bục', 'Đêm sao, 1 lâu đài to, 4 cột đèn', 'Thêm 2 bẫy gai và 1 lò xo', 'Xoá hết cây']);
    ganLenh(o, async cau => {
      const truoc = b.do.length; const L = await aiHoacTay(async () => (await hoiAI(cau, ban(b) ? 'sung' : 'map', tomTat(b))).viec, () => { const l = hieu(cau, b); if (!l.length) throw new Error('Mình chưa hiểu câu này. Thử nói tên món và số lượng, ví dụ: thêm 3 cây thông.'); return l; });
      const cu = chup(), bo = ap(L), n = b.do.length - truoc; return (chup() === cu ? 'Map đã sẵn như vậy rồi.' : n > 0 ? `Xong, thêm ${n} món.` : n < 0 ? `Xong, bớt ${-n} món.` : 'Xong.') + (bo ? ` Có ${bo} món hết chỗ nên chưa đặt được.` : '');
    });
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
$('mLui').onclick = () => { const c = lui.pop(); if (!c) return; [b.canh, b.nhe, b.do, b.che] = JSON.parse(c); if (!the3().some(([k]) => k === tab)) tab = 'luat'; chon = -1; doi = 1; luu(); V3.ve(b, chon); veMon(); $('mLui').disabled = !lui.length; if (tab === 'troi' || tab === 'luat') veThe(); };
const chot = () => { b.bia = V3?.bia() || b.bia || ''; doi = 1; return luu(); };
$('mXong').onclick = () => { if (chot()) { veNha(); bao('Đã lưu.'); } }; $('mThu').onclick = () => { if (chot()) choi(ban(b) ? 'sung' : 'thu', b.id); };
addEventListener('pagehide', () => { if (doi && !$('map').hidden) luu(); });

// ---- xếp ải ----
let a = null;
function moAi(x) { a = structuredClone(x); man('ai'); veAi(); }
function luuAi() { const k = K.catAi(a); if (!k) { bao(DAY); return false; } a.id = k; return true; }
function biaAi() { // ảnh bìa: ba đối thủ cuối đứng cạnh nhau
  const C = document.createElement('canvas'); C.width = 200; C.height = 112; const g = C.getContext('2d'), L = a.chang.slice(-3), t = g.createLinearGradient(0, 0, 0, 112); t.addColorStop(0, '#2b6fd6'); t.addColorStop(1, '#16345f'); g.fillStyle = t; g.fillRect(0, 0, 200, 112); if (!nho.naturalWidth) return '';
  L.forEach((c, i) => { const v = soVS(c.doi), s = c.trum ? 100 : 74; g.drawImage(nho, (v % 6) * 256, (v / 6 | 0) * 256, 256, 256, 100 + (i - (L.length - 1) / 2) * 62 - s / 2, 112 - s, s, s); }); return nen(C);
}
export function nen(C) { for (const q of [.6, .45, .3, .2, .1]) { let u = C.toDataURL('image/webp', q); if (!u.startsWith('data:image/webp')) u = C.toDataURL('image/jpeg', q); if (u.length <= 6000) return u; } return ''; }
function veAi() {
  const M = K.mapDau(), cs = (id, L, v) => `<select data-o="${id}">${L}</select>`.replace(`value="${v}"`, `value="${v}" selected`), y = $('ai').scrollTop;
  $('ai').innerHTML = `<div class="dau"><button data-ve>Xong</button><input id="aTen" maxlength="30" autocomplete="off" aria-label="Tên ải" value="${esc(a.ten)}"><button class="chinh" data-thu>Chơi thử</button></div>
  <div id="aLenh">${oLenh('Ví dụ: 5 chặng, cuối cùng có trùm', ['5 chặng ở núi lửa và sa mạc, cuối cùng có 2 trùm', '3 chặng dễ ở bãi biển', 'Đổi thành siêu khó'])}</div>
  ${a.chang.map((c, i) => `<div class="chang" data-i="${i}"><h3><span>Chặng ${i + 1}</span><button data-len ${i ? '' : 'disabled'}>Lên</button><button data-xuong ${i < a.chang.length - 1 ? '' : 'disabled'}>Xuống</button><button class="do" data-xoa ${a.chang.length > 1 ? '' : 'disabled'}>Xoá</button></h3>
    <button class="mat" data-mat><canvas data-v="${esc(c.doi)}"></canvas>${esc(tenVS(c.doi))}<u>Đổi</u></button><div class="gr"><label>Đấu ở${cs('san', (M.length ? `<optgroup label="Map của mình">${M.map(m => `<option value="${esc(m.id)}">${esc(m.ten)}</option>`).join('')}</optgroup>` : '') + `<optgroup label="Sàn có sẵn">${SAN.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</optgroup>`, c.san)}</label><label>Mức khó${cs('muc', MUC.map((t, k) => `<option value="${k}">${t}</option>`).join(''), c.muc)}</label><label>Loại${cs('trum', '<option value="0">Đối thủ thường</option><option value="1">Trùm khổng lồ</option>', c.trum)}</label><label class="ca">Lời nói trước trận<input data-o="loi" maxlength="100" autocomplete="off" placeholder="Ví dụ: Muốn qua đây thì thắng ta đã!" value="${esc(c.loi)}"></label></div></div>`).join('')}
  <button data-them style="display:block;width:100%;min-height:56px;background:#fff" ${a.chang.length >= MAX_CHANG ? 'disabled' : ''}>Thêm chặng</button><p class="mo">Muốn đấu trên map của mình thì làm một game Đấu võ trước, map sẽ hiện trong ô Đấu ở.</p>`;
  veMat($('ai')); $('ai').scrollTop = y;
  ganLenh($('aLenh'), async cau => { let r = await aiHoacTay(async () => ({ ...a, chang: (await hoiAI(cau, 'ai', { ai: { ten: a.ten, chang: a.chang }, map: M.map(m => [m.id, m.ten]) })).chang }), () => { const k = hieuAi(cau, a, VO_SI.map(v => v[0])); if (!k) throw new Error('Mình chưa hiểu câu này. Thử nói số chặng và nơi đấu, ví dụ: 4 chặng ở sa mạc.'); return k; }); r = sachAi(r); if (!r.chang.length) throw new Error('Chưa xếp được. Bạn thử câu khác nhé.'); a = r; luuAi(); veAi(); const n = a.chang.length; setTimeout(() => { const t = $('aLenh').querySelector('.tra'); if (t) t.textContent = `Xong, ải có ${n} chặng.`; }, 0); return ''; });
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
