// Trang chơi: nối tran.js (luật) với canh.js (hình), nút bấm, tiếng, menu và phòng chơi chung.
//   #map-<mã>   chơi map trong kho của mình      #phong-<số>   vào phòng bạn      không có gì: bày menu
import * as HS from '../js/ho-so.js';
import * as K from '../xuong/kho.js';
import { moi } from '../xuong/do.js';
import { THE, laThe, dungNen } from '../xuong/the.js';
import { cauThe } from '../xuong/luat.js';
import { taoTran, buoc, batDau, goc, lamMon, xayHo } from './tran.js';
import { cauNoi, tenNut } from './do-tay.js';
import { moTieng } from './tieng.js';
import { datTran, ve, quay, loe, manHinh, nvMay, thongSo } from './canh.js';
import { sach } from '../nv/doi.js';

const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const h0 = HS.toi(), NV = sach(h0?.nv), TEN = h0?.ten || 'Bạn nhỏ';
let hBao; const bao = s => { $('bao').textContent = s; $('bao').classList.add('on'); clearTimeout(hBao); hBao = setTimeout(() => $('bao').classList.remove('on'), 2800); };
const mo = h => { $('bang').innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; $('bang').hidden = false; }, dong = () => { $('bang').hidden = true; };
const bam = (i, f) => { const e = $(i); if (e) e.onclick = f; };
let hTo; const to = (s, lau = 1100) => { const e = $('to'); e.classList.remove('on'); void e.offsetWidth; e.textContent = s; e.classList.add('on'); clearTimeout(hTo); hTo = setTimeout(() => e.classList.remove('on'), lau); };
const kho = { doc: k => { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch { return {}; } }, ghi: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* máy không cho lưu */ } } };

// ---- tiếng ----
let am = null, tat = !!kho.doc('tocu-choi-am').tat; const ve1 = () => { $('bTieng').classList.toggle('tat', tat); $('bTieng').setAttribute('aria-label', tat ? 'Bật tiếng' : 'Tắt tiếng'); }; ve1();
const keu = (f, d = .12, k = 'square', v = .05, f2 = f) => { if (tat) return; try { am ??= new (window.AudioContext || window.webkitAudioContext)(); if (am.state === 'suspended') am.resume(); const o = am.createOscillator(), g = am.createGain(), t = am.currentTime; o.type = k; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(am.destination); o.start(t); o.stop(t + d); } catch { /* máy không có tiếng */ } };
const TD = moTieng(() => { if (tat) return null; try { am ??= new (window.AudioContext || window.webkitAudioContext)(); if (am.state === 'suspended') am.resume(); return am; } catch { return null; } });
const nhac = (L, k) => L.forEach((f, i) => setTimeout(() => keu(f, .18, k || 'triangle', .1), i * 110));
const TIENG = { nhay: () => keu(300, .13, 'sine', .09, 560), bat: () => keu(260, .3, 'sine', .12, 980), sao: () => nhac([880, 1320]), tim: () => nhac([660, 880, 1100]), moc: () => nhac([523, 659, 784]), dau: () => keu(220, .3, 'sawtooth', .07, 70), nhanh: () => keu(400, .35, 'triangle', .1, 1200), thang: () => nhac([523, 659, 784, 1047, 1319]), thua: () => nhac([392, 330, 262]), bat1: () => nhac([784, 1047]), ha: () => keu(500, .16, 'square', .05, 120), trung: () => keu(320, .08), nem: () => keu(700, .08, 'sine', .06, 400), thay: () => nhac([988, 988]), nut: () => keu(520, .1, 'square', .05, 780), cong: () => keu(300, .4, 'sine', .1, 1500), tim0: () => nhac([660, 880]), dot: () => nhac([330, 330, 494]), vong: () => nhac([659, 880]), sap: () => keu(160, .25, 'triangle', .08, 90), cam: () => nhac([587, 880]), bam: () => keu(640, .07, 'square', .04), chem: () => TD.keu('chem'), phun: () => TD.keu('phun'), xay: () => keu(210, .12, 'square', .07, 120), thu: () => nhac([784, 988, 1175]), noi: () => nhac([440, 554]), viec: () => nhac([659, 784, 988, 1319]) };
$('bTieng').onclick = () => { tat = !tat; kho.ghi('tocu-choi-am', { tat }); ve1(); };

// ---- điều khiển ----
const phim = new Set(), can = { x: 0, y: 0, id: null }, vao = { x: 0, z: 0, nhay: 0, nem: 0 }; let giuNem = false;
addEventListener('keydown', e => { if (/INPUT/.test(e.target.tagName) || !$('bang').hidden) return; if (e.code === 'Escape' && dang) return tamDung(); if (e.ctrlKey || e.metaKey) return; phim.add(e.code); if (e.code === 'Space') { if (!e.repeat) vao.nhay = 1; if (dang) e.preventDefault(); } if (/^(KeyF|KeyJ|Enter)$/.test(e.code)) giuNem = true; if (/^Arrow/.test(e.code) && dang) e.preventDefault(); });
addEventListener('keyup', e => { phim.delete(e.code); if (/^(KeyF|KeyJ|Enter)$/.test(e.code)) giuNem = false; }); addEventListener('blur', () => { phim.clear(); giuNem = false; });
const giu = e => { try { e.target.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ } };
$('bNhay').addEventListener('pointerdown', e => { e.preventDefault(); vao.nhay = 1; }); $('bNem').addEventListener('pointerdown', e => { e.preventDefault(); giu(e); giuNem = true; }); for (const k of ['pointerup', 'pointercancel']) $('bNem').addEventListener(k, () => { giuNem = false; });
// chạm đâu ở nửa trái thì cần chạy hiện ngay ở đó
const vung = $('vung'), cc = $('can'), num = $('num'); let tamC = null;
vung.addEventListener('pointerdown', e => { if (can.id !== null) return; can.id = e.pointerId; giu(e); const r = cc.offsetWidth / 2, x = Math.max(r + 6, e.clientX), y = Math.min(innerHeight - r - 6, e.clientY); tamC = { x, y, r }; cc.style.left = x - r + 'px'; cc.style.top = y - r + 'px'; cc.style.bottom = 'auto'; });
vung.addEventListener('pointermove', e => { if (can.id !== e.pointerId) return; let x = (e.clientX - tamC.x) / tamC.r, y = (e.clientY - tamC.y) / tamC.r; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } can.x = x; can.y = y; num.style.transform = `translate(${x * 42}px,${y * 42}px)`; });
for (const k of ['pointerup', 'pointercancel']) vung.addEventListener(k, e => { if (can.id === e.pointerId) { can.id = null; can.x = can.y = 0; num.style.transform = cc.style.left = cc.style.top = cc.style.bottom = ''; } });
let keo = null; const cv = $('ve');
cv.addEventListener('pointerdown', e => { if (keo) return; keo = { id: e.pointerId, x: e.clientX, y: e.clientY }; giu(e); });
cv.addEventListener('pointermove', e => { if (keo?.id !== e.pointerId) return; quay.yaw -= (e.clientX - keo.x) * .006; quay.pit = Math.max(.08, Math.min(1.35, quay.pit + (e.clientY - keo.y) * .005)); keo.x = e.clientX; keo.y = e.clientY; quay.tay = performance.now(); });
for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, e => { if (keo?.id === e.pointerId) keo = null; });
cv.addEventListener('wheel', e => { e.preventDefault(); quay.xa = Math.max(4, Math.min(20, quay.xa + e.deltaY * .01)); }, { passive: false }); addEventListener('contextmenu', e => e.preventDefault());
function docVao() {
  let x = can.x, y = can.y; if (phim.has('KeyA') || phim.has('ArrowLeft')) x--; if (phim.has('KeyD') || phim.has('ArrowRight')) x++; if (phim.has('KeyW') || phim.has('ArrowUp')) y--; if (phim.has('KeyS') || phim.has('ArrowDown')) y++;
  const l = Math.hypot(x, y); if (l < .14) { vao.x = vao.z = 0; } else { const a = Math.atan2(x, y) + quay.yaw, k = Math.min(1, l * 1.15); vao.x = Math.sin(a) * k; vao.z = Math.cos(a) * k; } vao.nem = giuNem ? 1 : 0;
}

// ---- một ván ----
let dang = null, truoc = 0, dem321 = 0; // dang: { b, T, id, dung, mau: {the, kho, vai} nếu là map máy dựng }
const MUC = { vuot: 'Nhảy qua các bệ tới chiếc cúp vàng. Chạm cờ để lưu chỗ hồi sinh.', dua: 'Chạy qua các cổng vàng rồi về vạch đích trước tiên!', 'duoi.bat': 'Chạm vào để bắt hết mọi người!', 'duoi.chay': 'Chạy đi, đừng để bị chạm vào!', 'tron.tron': 'Trốn sau vật cao, đừng để người tìm nhìn thấy!', 'tron.tim': 'Tìm hết những bạn đang trốn!', mecung: 'Nhặt đủ sao thì cúp mới mở. Coi chừng bạn ma!', song: 'Ném bóng hoặc nhảy lên đầu quái để hạ!' };
function choi(b, o = {}) {
  dong(); $('menu').hidden = true; $('hud').hidden = false; const T = taoTran(b, { online: P ? 1 : 0 }); dang = { b, T, dung: 0, ...o }; if (P) chuanMang(T);
  T.hangDiem = P ? () => 1 + [...P.ban.values()].filter(q => q.co && q.diem > T.diem).length : null; datTran(T, b); T.coViec = T.mon.some(m => m.g.cham === 'noi' && m.o.n); T.coNoi = T.mon.filter(m => m.g.cham === 'noi'); T.coNhac = b.do.filter(o => o.d === 'loanhac'); nutNem(T); $('mucdich').textContent = b.luat ? mucDich(T.bo) : MUC[b.the + (T.tham.vai ? '.' + T.tham.vai : '')] || (b.the === 'mecung' && !T.tham.may ? 'Nhặt đủ sao thì cúp mới mở.' : MUC[b.the]); $('mucdich').style.opacity = 1; vao.nhay = 0; veSo(); dem321 = 3.2; to('3', 800); keu(440, .1);
}
// luật đã đổi thì câu dặn đầu ván lấy từ chính các thẻ thắng
const mucDich = L => { const T = L.filter(c => c.thi === 'thang' || c.thi === 'nhieudiem').slice(0, 2); return T.length ? T.map(cauThe).join('. ') + '.' : 'Chơi thoải mái nhé!'; };
function nutNem(T) { const t = tenNut(T), e = $('bNem'), chu = t || 'Ném'; e.hidden = !t && !T.luat.nem; if (e.textContent !== chu) { e.textContent = chu; e.classList.toggle('dai', chu.length > 4); } }
// loa nào gần nhất thì nghe bài của loa đó; hết ván, tạm dừng hoặc rời màn chơi thì im
function nhacNen(T) { const L = T?.coNhac; if (!L?.length || T.pha === 'xong' || dang?.dung || document.hidden) return TD.bai(0); const o = T.toi, x = q => Math.hypot(q.x - o.x, q.z - o.z) + (q.n === TD.dang ? -2 : 0); TD.bai(L.reduce((a, q) => x(q) < x(a) ? q : a).n); }
setInterval(() => nhacNen(dang?.T), 300);
function veNoi(T) { const e = $('noi'), o = T.toi; let m = null, d = 4.5; if (T.pha !== 'xong') for (const q of T.coNoi) { const k = Math.hypot(q.o.x - o.x, q.o.z - o.z); if (k < d && !q.an && Math.abs(q.o.y - o.y) < 3) { d = k; m = q; } } const p = m && manHinh(m.o.x, m.o.y + 1.85 * m.o.t, m.o.z); e.hidden = !p; if (!p) return; const c = cauNoi(T, m); if (e.textContent !== c) e.textContent = c; const w = e.offsetWidth / 2 + 8; e.style.transform = `translate(${Math.max(w, Math.min(innerWidth - w, p[0])).toFixed(0)}px,${Math.max(e.offsetHeight + 62, p[1]).toFixed(0)}px) translate(-50%,-100%)`; }
function veSo() {
  const T = dang.T, L = [], p = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; if (T.dem > 0 && T.pha === 'chay') L.push([`${T.khoa ? 'Đếm' : 'Chạy trốn đi'}: ${Math.ceil(T.dem)}`, 1]); else if (T.con) L.push([p(T.con), T.con < 11]); else if (T.luat.thang === 'dich') L.push([p(T.gio)]);
  if (T.luat.may === 'dua') L.push([`Hạng ${T.thuHang || 1}/${T.may.length + 1}`]); if (T.tham.vong > 1) L.push([`Vòng ${T.toi.vong}/${T.tham.vong}`]); if (T.luat.san === 'vuc' && T.moc.length) L.push([`Cờ ${T.toi.da?.size || 0}/${T.moc.length}`]);
  if (T.coDiem) L.push([`Điểm ${T.diem}`]); if (T.coViec) L.push([`Xu ${Math.max(0, T.xu - (T.xuDung || 0))}`]); if (T.luat.canSao && T.tongSao) L.push([`Sao ${T.sao}/${T.tongSao}`]); else if (T.sao && !T.coDiem) L.push([`Sao ${T.sao}`]); if (T.luat.thang === 'bat') L.push([`Còn ${T.may.filter(m => !m.het).length}`]); const hq = T.bo.find(c => c.khi === 'ha'); if (hq) L.push([`Hạ ${T.ha || 0}/${hq.n}`]); if (T.luat.thang === 'dot') L.push([`Đợt ${Math.max(1, T.dot)}/${T.tham.dot}`]); if (T.mang) L.push([`Mạng ${T.mang}`, T.mang < 2]); if (P && T.goc) L.push([T.lat ? 'Bạn đuổi' : 'Bạn trốn', T.lat]);
  const html = L.map(([t, g]) => `<span${g ? ' class="gap"' : ''}>${t}</span>`).join(''); if (html !== veSo.cu) { veSo.cu = html; $('so').innerHTML = html; }
}
function tinSu(T) {
  for (const s of T.su) {
    TIENG[s.loai]?.(); const o = T.toi, rung = navigator.vibrate?.bind(navigator);
    switch (s.loai) {
      case 'sao': loe(s.m.o.x, s.m.o.y, s.m.o.z, '#ffd23f'); break; case 'tim': loe(s.m.o.x, s.m.o.y, s.m.o.z, '#ff4f7b'); break;
      case 'moc': loe(s.m.o.x, s.m.o.y + .6, s.m.o.z, '#ffffff', 12); if (T.luat.san === 'vuc') to('Đã lưu chỗ!', 900); break; case 'vong': to(`Vòng ${s.so}!`); break;
      case 'dau': rung?.(60); loe(o.x, o.y, o.z, '#ff5a1f', 6); break; case 'bat1': loe(s.m.x, s.m.y + .5, s.m.z, '#ffd23f', 12); if (s.con) to(`Bắt được! Còn ${s.con}`, 900); break;
      case 'ha': loe(s.m.x, s.m.y, s.m.z, '#c9a8ff', s.to ? 16 : 8); break; case 'dot': to(s.cuoi ? 'Đợt cuối, có trùm!' : `Đợt ${s.so}`, 1400); break; case 'thay': to(T.the === 'mecung' ? 'Ma thấy bạn rồi!' : 'Bị nhìn thấy rồi, chạy đi!', 1000); break;
      case 'chu': to(s.chu, Math.max(1600, s.chu.length * 90)); break; case 'diem': if (s.so < 0) to(`${s.so} điểm`, 700); break; case 'doi': P?.doiMon(s.hanh, s.L); break; case 'nut': loe(s.m.o.x, s.m.o.y, s.m.o.z, '#ffffff', 6); break; case 'cong': loe(o.x, o.y, o.z, '#35e0c8', 12); break;
      case 'tieng': TD.keu(s.m.o.n); loe(s.m.o.x, s.m.o.y, s.m.o.z, '#ffffff', 4); break; case 'cam': to(s.m.g.ten, 900); break; case 'xay': P?.xay(s.x, s.y, s.z); break;
      case 'thu': loe(o.x, o.y, o.z, '#ff6fb0', 10); to(`${s.m.g.ten} đi theo bạn!`, 1200); break; case 'viec': loe(s.m.o.x, s.m.o.y + .6, s.m.o.z, '#ffd23f', 14); to('Xong nhiệm vụ!', 1300); break;
      case 'thieusao': to(`Còn thiếu ${s.con} sao`, 1300); break; case 'batdau': to(T.khoa ? 'Đi tìm thôi!' : T.the === 'tron' ? 'Người tìm đang tới!' : 'Chạy!', 1000); break;
      case 'thang': case 'thua': o.vui = s.loai === 'thang' ? 1 : 0; o.di = 0; setTimeout(() => dang?.T === T && ketThuc(), 1100); break;
    }
  }
}
// chỉ cho chỗ cần tới: mốc kế tiếp, hoặc người gần nhất phải bắt
function chiDuong(T) {
  const o = T.toi; if (T.pha !== 'chay') return null; if (T.luat.thuTu) { const m = T.moc[o.moc] || T.dich; return m && m.o; }
  const L = T.the === 'duoi' ? T.goc ? T.lat ? [...P.ban.values()].filter(q => q.co && q.vai !== 'bat') : [] : T.luat.thang === 'bat' ? T.may.filter(m => !m.het) : [] : []; return L.sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0] || null;
}
function khung(ms) {
  requestAnimationFrame(khung); const that = ms - truoc, dt = Math.min(.05, that / 1000 || .016); truoc = ms; if (!dang || document.hidden) return; const { T } = dang;
  if (dang.dung && !P) return; if (dang.dung) { vao.x = vao.z = vao.nhay = 0; } else docVao();
  if (T.pha === 'cho' && dem321 > 0) { const cu = Math.ceil(dem321 - .2); dem321 -= dt; const nay = Math.ceil(dem321 - .2); if (nay !== cu && nay > 0) { to(String(nay), 800); keu(440, .1); } if (dem321 <= .2) { dem321 = 0; batDau(T); to(T.dem > 0 && T.khoa ? 'Nhắm mắt đếm nhé' : 'Bắt đầu!', 900); keu(880, .25); setTimeout(() => { $('mucdich').style.opacity = 0; }, 5000); } vao.nhay = 0; }
  const su = []; if (T.pha === 'chay') { buoc(T, dt, vao); su.push(...T.su); tinSu(T); } else { buoc(T, dt, vao); if (T.pha === 'xong') T.t += dt; } if (P) mang(T, dt, su); veSo();
  const ban = P ? [...P.ban.values()].filter(q => q.co) : []; ve(T, NV, ban, chiDuong(T), dt, that); veTen(ban); veNoi(T); nutNem(T);
}
function veTen(ban) { const e = $('ten'); while (e.children.length > ban.length) e.lastChild.remove(); ban.forEach((q, i) => { const b = e.children[i] || e.appendChild(document.createElement('b')); if (b.textContent !== q.ten) b.textContent = q.ten; const p = manHinh(q.x, q.y + 1.75, q.z); b.hidden = !p || dang.T.the === 'tron'; if (p) b.style.transform = `translate(${p[0].toFixed(0)}px,${p[1].toFixed(0)}px) translate(-50%,-100%)`; }); }

// ---- hết ván ----
const giay = s => s < 60 ? s.toFixed(1) + ' giây' : `${Math.floor(s / 60)} phút ${Math.floor(s % 60)} giây`;
const VI = { dich: 'Tới đích rồi!', bathet: 'Bắt được hết rồi!', hetdot: 'Hạ hết quái rồi!', bibat: 'Bị bắt mất rồi', bithay: 'Bị tìm thấy rồi', hetmang: 'Hết mạng rồi', nhieudiem: 'Hết giờ! Điểm của bạn đây' };
function ketThuc() {
  const { T, b, id, mau } = dang, k = T.kq; if (dang.daXong) return; dang.daXong = 1; let moi = '';
  const c = kho.doc('tocu-choi'), n = v => Number.isFinite(v) && v > 0 ? v : 0; kho.ghi('tocu-choi', { sao: n(c.sao) + k.sao, thang: n(c.thang) + (k.thang && k.gio > 8 ? 1 : 0) }); // trang chủ Tổ Cú đổi hai số này ra xu (js/kho.js)
  if (k.thang && T.luat.thang === 'dich' && id) { const L = kho.doc('tocu-choi-kl'), cu = L[id]; if (!cu || k.gio < cu) { L[id] = +k.gio.toFixed(2); kho.ghi('tocu-choi-kl', L); moi = cu ? 'Kỷ lục mới của bạn!' : ''; } else moi = `Kỷ lục của bạn: ${giay(cu)}`; }
  let suaId = ''; try { suaId = sessionStorage.getItem('tocu-tu-xuong') || ''; } catch { /* bỏ qua */ }
  const ten = k.vi === 'hetgio' ? (k.thang ? 'Hết giờ, bạn thắng rồi!' : 'Hết giờ mất rồi') : k.vi === 'dich' && T.luat.may === 'dua' && !k.thang ? `Về đích thứ ${k.hang}` : (k.vi === 'nhieudiem' && P ? (k.thang ? 'Bạn nhiều điểm nhất!' : `Bạn đứng thứ ${T.hangDiem()} về điểm`) : k.vi === 'nhieudiem' || k.thang === ['dich', 'bathet', 'hetdot'].includes(k.vi) ? VI[k.vi] : '') || (k.thang ? 'Thắng rồi!' : 'Thua mất rồi');
  mo(`<h2>${ten}</h2><div class="kq"><span>${giay(k.gio)}</span>${T.coDiem ? `<span>${T.diem} điểm</span>` : ''}${P && k.hang ? `<span>Hạng ${k.hang}</span>` : ''}${T.tongSao ? `<span>${k.sao}/${T.tongSao} sao</span>` : ''}${T.ha ? `<span>Hạ ${T.ha} quái</span>` : ''}${T.ngaLan ? `<span>Ngã ${T.ngaLan} lần</span>` : ''}</div>${moi ? `<p>${moi}</p>` : ''}
  ${P ? '<button class="chinh rong" id="oPhong">Về phòng chờ</button>' : `<button class="chinh rong" id="oLai">Chơi lại</button>${mau ? '<button class="rong" id="oKhac">Map khác</button>' : ''}${id && id === suaId ? '<button class="rong" id="oSua">Về sửa tiếp</button>' : ''}${b.the !== 'song' ? '<button class="rong" id="oRu">Chơi với bạn</button>' : ''}`}${nutLai(id)}<button class="phu" id="oVe">Chọn game khác</button>`);
  bam('oChep', () => lamLai(b)); bam('oLai', () => choi(b, { id, mau })); bam('oKhac', () => choiMau(mau)); bam('oSua', veSua); bam('oRu', () => moPhongMoi(b)); bam('oPhong', phongCho); bam('oVe', veMenu);
}
// ---- làm lại từ game của bạn: chép map đang chơi vào kho của mình rồi mở Xưởng ----
const nutLai = id => id ? '' : '<button class="rong" id="oChep">Làm lại thành game của mình</button>';
function lamLai(b) {
  const chu = P ? [...P.ban.values()].find(q => q.chu)?.ten || (P.chu ? '' : 'bạn') : '', tu = b.tu || chu, x = { ...structuredClone(b), id: '', ten: `${b.ten} 2`.slice(0, 30), tu }; const id = K.catMap(x);
  if (!id) return bao('Kho map đã đầy. Vào Xưởng xoá bớt map cũ nhé.'); roiPhong(); location.href = '../xuong/#sua-' + id;
}
function veSua() { let q = ''; try { q = sessionStorage.getItem('tocu-xuong-q') || ''; } catch { /* bỏ qua */ } location.href = '../xuong/' + q + '#sua-' + dang.id; }
function tamDung() {
  if (!dang || !$('bang').hidden) return; dang.dung = 1; let s = ''; try { s = sessionStorage.getItem('tocu-tu-xuong') || ''; } catch { /* bỏ qua */ }
  mo(`<h2>${esc(dang.b.ten)}</h2><p>${$('mucdich').textContent}</p><button class="chinh rong" id="oTiep">Chơi tiếp</button>${P ? '' : '<button class="rong" id="oLai">Chơi lại từ đầu</button>'}${dang.id && dang.id === s ? '<button class="rong" id="oSua">Về sửa tiếp</button>' : ''}${!P && dang.b.the !== 'song' ? '<button class="rong" id="oRu">Chơi với bạn</button>' : ''}${nutLai(dang.id)}<button class="phu" id="oVe">${P ? 'Rời phòng' : 'Chọn game khác'}</button>`);
  bam('oChep', () => lamLai(dang.b)); const tiep = () => { dong(); if (dang) dang.dung = 0; }; bam('oTiep', tiep); bam('oLai', () => choi(dang.b, { id: dang.id, mau: dang.mau })); bam('oSua', veSua); bam('oRu', () => moPhongMoi(dang.b)); bam('oVe', veMenu);
}
$('bDung').onclick = tamDung; document.addEventListener('visibilitychange', () => { if (document.hidden && dang && !P && dang.T.pha === 'chay') tamDung(); });

// ---- menu ----
const MAU_TUDO = ['nhat', 'dungnham', 'khobau', 'quaiden']; // kiểu tự chế luật: chơi nhanh thì bốc một mẫu
const CANH_MAU = { tudo: ['dongco', 'keo', 'bien', 'samac'], vuot: ['dongco', 'keo', 'lua', 'vutru', 'bien'], dua: ['dongco', 'samac', 'tuyet', 'hoanghon'], duoi: ['dongco', 'bien', 'keo'], tron: ['tuyet', 'dongco', 'dem'], mecung: ['dongco', 'keo', 'lua', 'samac'], song: ['dem', 'lua', 'vutru'] };
function choiMau({ the, kho: k, vai }) { const hat = Math.floor(Math.random() * 1e6), L = CANH_MAU[the] || ['dongco'], n = dungNen(the, { hat, kho: k, dai: k + 1, canh: L[hat % L.length], vai, mau: MAU_TUDO[hat % 4] }); choi(Object.assign(moi('choi', the), n), { mau: { the, kho: k, vai } }); }
function veMenu() {
  roiPhong(); dang = null; dong(); $('hud').hidden = true; $('menu').hidden = false; $('ten').replaceChildren(); const M = K.mapChoi(); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  $('menu').innerHTML = `<h1>Công viên thử thách</h1><p>Chọn một kiểu, mỗi lần chơi là một map mới.</p><div class="luoi">${Object.entries(THE).map(([k, g]) => `<button data-the="${k}" style="--c:${g.mau}">${g.ten}<small>${g.ta}</small></button>`).join('')}</div>${M.length ? `<h2 style="margin-top:24px">Map của mình</h2><div class="luoi">${M.map(m => `<button data-map="${esc(m.id)}" style="--c:${THE[m.the].mau}">${esc(m.ten)}<small>${THE[m.the].ten}${m.tu ? `, làm lại từ game của ${esc(m.tu)}` : ''}</small></button>`).join('')}</div>` : ''}<div class="hang" style="margin-top:18px"><button id="oVaoP">Vào phòng của bạn</button>${parent === window ? '<button id="oSanh">Về Tổ Cú</button>' : ''}</div>`;
  $('menu').onclick = e => { const d = e.target.closest('button')?.dataset; if (d?.the) chonMau(d.the); else if (d?.map) { const m = K.mapChoi().find(x => x.id === d.map); if (m) choi(m, { id: m.id }); } }; bam('oVaoP', nhapPhong); bam('oSanh', () => { location.href = '../'; });
}
function chonMau(the) {
  let k = 0, vai = THE[the].tham.vai?.mac; const g = THE[the], V = g.tham.vai?.chon, nut = () => $('bang').querySelectorAll('[data-k],[data-v]').forEach(x => x.setAttribute('aria-pressed', x.dataset.k ? +x.dataset.k === k : x.dataset.v === vai));
  mo(`<h2>${g.ten}</h2><p>${g.ta}</p>${V ? `<label>Mình là</label><div class="hang">${V.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>` : ''}<label>Khó cỡ nào?</label><div class="hang">${['Dễ', 'Vừa', 'Khó'].map((t, i) => `<button data-k="${i}">${t}</button>`).join('')}</div><button class="chinh rong" id="oDi">Chơi</button>${the !== 'song' ? '<button class="rong" id="oRu">Chơi với bạn</button>' : ''}<button class="phu" id="oThoi">Thôi</button>`); nut();
  $('bang').firstElementChild.onclick = e => { const d = e.target.closest('button')?.dataset; if (d?.k) k = +d.k; else if (d?.v) vai = d.v; else return; nut(); };
  bam('oDi', () => choiMau({ the, kho: k, vai })); bam('oThoi', dong); bam('oRu', () => { const hat = Math.floor(Math.random() * 1e6), L = CANH_MAU[the]; moPhongMoi(Object.assign(moi('choi', the), dungNen(the, { hat, kho: k, dai: k + 1, canh: L[hat % L.length], mau: MAU_TUDO[hat % 4] }))); });
}

// ---- chơi chung ----
let P = null, tGui = 0, vaiBat = [];
const on = { doi: () => { if (P && !dang) phongCho(); }, map: () => { if (!dang) phongCho(); }, batDau: o => { if (!P?.b) return; vaiBat = o.bat; choi(P.b); }, bat: ai => { if (!dang || !P) return; const q = P.ban.get(ai); if (q) q.vai = 'bat'; if (ai === P.toi && !dang.T.lat && dang.T.pha === 'chay' && dang.T.goc) { dang.T.lat = 1; dang.T.toi.choang = 1.2; to('Bị bắt! Giờ bạn đuổi cùng nhé', 1800); TIENG.thua(); } }, doiMon: (h, L) => { if (dang?.T) lamMon(dang.T, h, L); }, xay: (x, y, z) => { if (dang?.T) xayHo(dang.T, x, y, z); }, ve: (i) => { const T = dang?.T, q = P?.ban.get(i); if (T && T.pha !== 'xong') { T.hangVe = (T.hangVe || 0) + 1; bao(`${q.ten} về đích thứ ${T.hangVe}`); } } };
async function vaoPhong(ma, b) { roiPhong(); dang = null; $('hud').hidden = true; $('menu').hidden = true; mo('<h2>Đang vào phòng…</h2>'); const { moPhong } = await import('./phong.js'); const p = await moPhong(ma, { ten: TEN, nv: NV, chu: !!b, b }, on); P = p; phongCho(); }
const moPhongMoi = async b => vaoPhong((await import('./phong.js')).maPhong(), b);
function roiPhong() { P?.dongLai(); P = null; }
function nhapPhong() { mo('<h2>Vào phòng của bạn</h2><label for="oSo">Số phòng, có 5 chữ số</label><input id="oSo" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="12345"><button class="chinh rong" id="oDi">Vào phòng</button><button class="phu" id="oThoi">Thôi</button>'); bam('oThoi', dong); bam('oDi', () => { const v = $('oSo').value.trim(); if (!/^\d{5}$/.test(v)) return bao('Số phòng có 5 chữ số.'); vaoPhong(v, null); }); $('oSo').focus(); }
function phongCho() {
  if (!P) return; dang = null; $('hud').hidden = true; $('ten').replaceChildren(); const L = [...P.ban.values()], chu = P.chu || !L.some(q => q.chu) && P.b && L.every(q => q.i > P.toi), g = P.b && THE[P.b.the]; if (chu && !P.chu) P.chu = true;
  mo(`<h2>Phòng chơi chung</h2><p>Đọc số này cho bạn để bạn vào cùng:</p><div class="code">${P.ma}</div>${g ? `<p><b>${esc(P.b.ten)}</b>, kiểu ${g.ten}</p>` : `<p>${L.length ? 'Đang tải map từ chủ phòng…' : P.noi ? 'Chưa thấy ai trong phòng. Xem lại số phòng, hoặc chờ vài giây.' : 'Đang nối mạng…'}</p>`}<div class="ds"><div>${esc(TEN)} (bạn)</div>${L.map(q => `<div>${esc(q.ten)}${q.chu ? ', chủ phòng' : ''}</div>`).join('')}</div>
  ${chu ? `<button class="chinh rong" id="oBat" ${L.length && P.noi ? '' : 'disabled'}>${L.length ? 'Bắt đầu' : P.noi ? 'Chờ bạn vào…' : 'Đang nối mạng…'}</button>` : `<p class="mo">Chờ chủ phòng bấm Bắt đầu nhé.</p>${g ? nutLai() : ''}`}<button class="phu" id="oVe">Rời phòng</button>`);
  bam('oVe', veMenu); bam('oChep', () => lamLai(P.b)); bam('oBat', () => { const ids = [P.toi, ...L.map(q => q.i)], n = P.b.tham.vai ? Math.max(1, Math.floor(ids.length / 4)) : 0, bat = []; while (bat.length < n) bat.push(ids.splice(Math.floor(Math.random() * ids.length), 1)[0]); P.batDau(bat); vaiBat = bat; choi(P.b); });
}
function chuanMang(T) { // trong phòng thì bạn bè thay cho máy; đuổi bắt và trốn tìm chia vai, ai bị bắt thì sang phe đuổi
  for (const q of P.ban.values()) { q.co = 0; q.ve = undefined; q.vai = vaiBat.includes(q.i) ? 'bat' : ''; } tGui = 0; if (!T.tham.vai) return;
  const bat = vaiBat.includes(P.toi); T.goc = bat ? 'bat' : 'chay'; T.lat = bat ? 1 : 0; T.tham = { ...T.tham, vai: T.the === 'tron' ? (bat ? 'tim' : 'tron') : bat ? 'bat' : 'chay' }; T.luat.thang = 'gio'; T.luat.may = ''; T.dem = T.the === 'tron' ? 12 : 4; if (!T.con) T.con = 60;
}
function mang(T, dt, su) {
  const o = T.toi, L = [...P.ban.values()].filter(q => q.co); for (const q of L) { const k = Math.min(1, dt * 10); if (Math.hypot(q.tx - q.x, q.tz - q.z) > 8) { q.x = q.tx; q.y = q.ty; q.z = q.tz; } q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k; q.z += (q.tz - q.z) * k; q.yaw += goc(q.tyaw - q.yaw) * k; }
  if ((tGui -= dt) <= 0) { tGui = .11; P.viTri(o, T.lat ? 'bat' : '', T.diem, T.tay?.d); T.banBe = L; } for (const s of su) if (s.loai === 'thang' && T.kq.vi === 'dich') P.ve(+T.kq.gio.toFixed(2));
  if (T.goc && T.pha === 'chay' && !(T.dem > 0)) { if (T.lat) for (const q of L) if (q.vai !== 'bat' && Math.hypot(q.x - o.x, q.z - o.z) < 1.15 && Math.abs(q.y - o.y) < 1.3) { q.vai = 'bat'; P.bat(q.i); loe(q.x, q.y + .5, q.z, '#ffd23f', 12); TIENG.bat1(); to(`Bắt được ${q.ten}!`, 1000); } const het = T.lat && L.length && L.every(q => q.vai === 'bat'); if (het) xongMang(T, T.goc === 'bat', 'bathet'); }
  if (T.goc && T.pha === 'xong' && !T.daLat) { T.daLat = 1; if (T.kq.vi === 'hetgio') T.kq.thang = !T.lat; }
}
function xongMang(T, thang, vi) { T.pha = 'xong'; T.daLat = 1; T.kq = { thang, vi, gio: T.gio, sao: T.sao, hang: 0 }; T.toi.vui = thang ? 1 : 0; TIENG[thang ? 'thang' : 'thua'](); setTimeout(() => dang?.T === T && ketThuc(), 1100); }

// ---- mở trang ----
requestAnimationFrame(khung); window.choi = { get T() { return dang?.T; }, get P() { return P; }, quay, vao, thongSo, choi, dungNen, moi }; // để kiểm tra
{
  const m = /^#map-([A-Za-z0-9]{1,40})$/.exec(location.hash), p = /^#phong-(\d{5})$/.exec(location.hash), b = m && K.mapChoi().find(x => x.id === m[1]); let mau = ''; try { mau = sessionStorage.getItem('tocu-choi-mau') || ''; sessionStorage.removeItem('tocu-choi-mau'); } catch { /* bỏ qua */ }
  if (b) choi(b, { id: b.id }); else if (p) vaoPhong(p[1], null); else { veMenu(); if (m) bao('Không thấy map này. Có thể đã xoá rồi.'); if (laThe(mau)) chonMau(mau); }
}
