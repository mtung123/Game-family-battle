// Phố tiệm nhỏ: chơi một tiệm tự làm hoặc tiệm mẫu. Luật bán hàng ở ban.js, hình ở ve.js, dữ liệu ở du-lieu.js.
import * as D from './du-lieu.js';
import * as V from './ve.js';
import { moNgay, sachLuu, vung, capNang, giaNang, canDat } from './ban.js';
import * as K from '../xuong/kho.js';
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), kep = (v, a, b) => Math.max(a, Math.min(b, v));
const bam = (i, f) => { const e = $(i); if (e) e.onclick = f; };
const mo = h => { $('bang').innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; $('bang').hidden = false; $('bang').scrollTop = 0; }, dong = () => { $('bang').hidden = true; };
let hBao; const bao = s => { $('bao').textContent = s; $('bao').classList.add('on'); clearTimeout(hBao); hBao = setTimeout(() => $('bao').classList.remove('on'), 2400); };
const doc = k => { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch { return {}; } }, ghi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* máy không cho lưu */ } };
const phien = k => { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } };
const KHOA = 'tocu-tiem', IT = matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---- tiếng ----
let ac = null, tat = !!doc(KHOA).tat;
const keu = (f, d = .1, kieu = 'sine', v = .1, tre = 0) => { if (tat) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + tre; o.type = kieu; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch { /* máy không có tiếng */ } };
const nhac = (L, b = .09) => L.forEach((f, i) => keu(f, .18, 'triangle', .11, i * b));

// ---- trạng thái ----
let t = null, khoa = '', idMap = '', mau = '', S = null, N = null, dung = 0, M = null; // M: món đang làm { q, mon, i, st, d: [điểm từng bước], ... }
let phao = [], chuBay = [], roi = [], W = 0, H = 0, R = null, px = 1;
const cv = $('ve'), c = cv.getContext('2d');
const nl = k => t.nl.find(x => x.ten === k), luuS = () => { const o = doc(KHOA); o.luu = { ...(o.luu || {}), [khoa]: S }; const L = Object.keys(o.luu); if (L.length > 40) delete o.luu[L[0]]; ghi(KHOA, o); };
const cong = (sao, ngay) => { const o = doc(KHOA); o.sao = (o.sao || 0) + sao; o.ngay = (o.ngay || 0) + ngay; ghi(KHOA, o); };
function co() { // chia màn hình: tiệm ở trên (dọc) hoặc bên trái (ngang), bàn làm ở phần còn lại
  W = innerWidth; H = innerHeight; px = Math.min(2, devicePixelRatio || 1); cv.width = W * px; cv.height = H * px; const ngang = W > H * 1.05, hp = $('ban').offsetHeight || 170, cao = hp > H * .24 ? .35 : .42;
  R = ngang ? { x: 0, y: 0, w: W * .5, h: H, bx: W * .5, by: 0, bw: W * .5, bh: H - hp } : { x: 0, y: 0, w: W, h: H * cao, bx: 0, by: H * cao, bw: W, bh: H * (1 - cao) - hp }; $('ban').classList.toggle('ngang', ngang);
  const ph = $('phieu').offsetHeight || 60; R.s = Math.max(40, Math.min(R.bw * .36, (R.bh - ph - 26) * .46, 190)); R.mx = R.bx + R.bw / 2; R.my = R.by + ph + 14 + (R.bh - ph - 14) / 2; $('phieu').style.top = R.by + 8 + 'px'; $('phieu').style.left = R.bx + 10 + 'px'; $('phieu').style.width = R.bw - 20 + 'px';
}
addEventListener('resize', () => co());

// ---- làm món ----
const buocNay = () => M && M.mon.buoc[M.i];
function nhanMon(q) { M = { q, mon: t.mon[q.m], i: 0, st: V.stMoi(t.mon[q.m]), d: [], rung: 0, no: 0 }; N.dang = q.id; vaoBuoc(); }
function vaoBuoc() { const b = buocNay(); Object.assign(M, { loi: 0, kim: 0, chieu: 1, cho: .5, lan: 0, diem: [], giu: 0, chon: b?.viec === 'rai' ? b.L[0] : '', xongBuoc: 0 }); veBan(); }
function xongBuoc(d, noi) { if (M.xongBuoc) return; M.xongBuoc = 1; M.giu = 0; M.d.push(d); M.no = 1; if (noi) chu(noi, R.mx, Math.max(R.my - R.s * .6, R.by + $('phieu').offsetHeight + 56)); keu(d > .85 ? 880 : 520, .16, 'triangle'); const m = M; setTimeout(() => { if (M !== m) return; M.i++; if (M.i < M.mon.buoc.length) vaoBuoc(); else giao(); }, 420); }
function giao() {
  const d = M.d.reduce((a, b) => a + b, 0) / M.d.length, vt = choKhach(N.hang.indexOf(M.q)), r = N.giao(M.q.id, d); if (!r) return boMon(); M.xongHet = 1; $('ban').innerHTML = `<p class="lon">${['', 'Được rồi!', 'Ngon lành!', 'Tuyệt vời!'][r.sao]}</p>`; $('phieu').innerHTML = ''; roi.push({ ...vt, k: r.k, vui: 1, t: 0 }); if (r.sao === 3) { cong(1, 0); banPhao(vt.x, vt.y, 26); } for (let i = 0; i < 3; i++) chuBay.push({ sao: i < r.sao ? 1 : 2, x: vt.x + (i - 1) * 30, y: vt.y - 50, t: -i * .12 }); chu(`+${r.tien + r.thuong}`, vt.x, vt.y - 84, 1); nhac(r.sao === 3 ? [523, 659, 784, 1047] : [523, 659]); veSo(); const m = M; setTimeout(() => { if (M === m) boMon(); }, 1100);
}
function boMon() { M = null; if (N) N.dang = 0; $('phieu').innerHTML = $('ban').innerHTML = ''; co(); }
const chu = (s, x, y, tien) => chuBay.push({ s, x, y, t: 0, tien });
function banPhao(x, y, n) { if (!IT) for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 190; phao.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v - 120, t: 0, m: ['#ff6b6b', '#ffd43b', '#4dabf7', '#69db7c', '#cc5de8'][i % 5] }); } }

// ---- phần bấm ở dưới ----
function veBan() {
  const b = buocNay(), m = M.mon; $('phieu').innerHTML = `<div class="ten"><b>${esc(m.ten)}</b><i>${m.buoc.map((_, i) => `<u class="${i < M.i ? 'roi' : i === M.i ? 'nay' : ''}"></u>`).join('')}</i></div><div class="goi">${m.buoc.map((x, i) => x.viec === 'chon' ? M.q.goi[i].map(k => `<canvas data-nl="${esc(k)}" class="${i < M.i ? 'roi' : ''}" role="img" aria-label="${esc(k)}"></canvas>`).join('') : '').join('<s></s>').replace(/(<s><\/s>)+/g, '<s></s>').replace(/^<s><\/s>|<s><\/s>$/g, '')}</div>`;
  const khay = `<div class="khay${b.viec === 'rai' ? ' mot' : b.L.length > 5 ? ' nhieu' : ''}">${b.L.map(k => `<button data-k="${esc(k)}"><canvas data-nl="${esc(k)}"></canvas>${esc(k)}</button>`).join('')}</div>`, dai = `<div class="kim"><u></u><i></i></div>`;
  $('ban').innerHTML = `<p class="viec"><b>${esc(b.ten)}</b> <span>${{ chon: 'Lấy đúng những thứ trong phiếu', rot: 'Giữ nút, thả tay khi tới vạch', khuay: 'Xoa tay lên món', canh: 'Bấm khi kim vào vùng xanh', cat: 'Gõ 3 lần khi kim vào vùng xanh', rai: 'Chọn một thứ rồi chạm lên món' }[b.viec]}</span></p>` + (b.viec === 'chon' ? khay : b.viec === 'rot' ? '<button class="chinh to" id="oGiu">Giữ để rót</button>' : b.viec === 'khuay' ? '<div class="day"><i></i></div>' : b.viec === 'canh' ? dai + '<button class="chinh to" id="oDung">Lấy ra!</button>' : b.viec === 'cat' ? dai + '<button class="chinh to" id="oDung">Cắt!</button>' : khay + '<button class="chinh to" id="oXong" disabled>Xong</button>');
  if (b.viec === 'canh' && D.laThu(m.dang)) $('oDung').textContent = 'Dừng!'; if (b.viec === 'cat' && !/cắt|thái/i.test(b.ten)) $('oDung').textContent = 'Gõ!';
  document.querySelectorAll('#phieu canvas,#ban canvas').forEach(e => V.icon(e, x => V.veNl(x, nl(e.dataset.nl)))); const k = $('ban').querySelector('.kim u'); if (k) { const [g, r] = vung(t, S); k.style.left = (g - r) * 100 + '%'; k.style.width = r * 200 + '%'; }
  const g = $('oGiu'); if (g) { g.onpointerdown = e => { e.preventDefault(); g.setPointerCapture?.(e.pointerId); batGiu(); }; g.onpointerup = g.onpointercancel = thaGiu; g.oncontextmenu = e => e.preventDefault(); } bam('oDung', go); bam('oXong', () => xongBuoc(1, 'Đẹp quá!')); danhRai(); co();
}
const danhRai = () => $('ban').querySelectorAll('.khay button').forEach(e => e.setAttribute('aria-pressed', buocNay()?.viec === 'rai' && e.dataset.k === M.chon));
function batGiu() { if (M && buocNay()?.viec === 'rot' && !M.xongBuoc && !dung) { M.giu = 1; M.st.mauRot = nl(buocNay().L[0]).mau; } }
function thaGiu() { if (!M?.giu) return; M.giu = 0; if (M.st.rot > .55) xongRot(); }
function xongRot() { const l = Math.abs(M.st.rot - .8); xongBuoc(l < .07 ? 1 : Math.max(.35, 1 - l * 2.4), l < .07 ? 'Đúng vạch!' : M.st.rot > .8 ? 'Hơi đầy!' : 'Hơi ít!'); }
function go() { // bấm khi kim chạy
  if (!M || M.xongBuoc || dung || M.cho > 0) return; const b = buocNay(), [g, r] = vung(t, S), l = Math.abs(M.kim - g), d = l <= r ? 1 : Math.max(.3, 1 - (l - r) * 2.2);
  if (b.viec === 'canh') return xongBuoc(d, l <= r ? 'Vừa đẹp!' : M.kim < g ? 'Hơi sớm!' : 'Hơi lâu!'); M.diem.push(d); M.st.cat++; keu(d === 1 ? 740 : 300, .08, 'square', .05); M.rung = .25; if (M.diem.length >= 3) { const a = M.diem.reduce((x, y) => x + y, 0) / 3; xongBuoc(a, a > .95 ? 'Đều tăm tắp!' : 'Xong rồi!'); }
}
$('ban').addEventListener('click', e => {
  const k = e.target.closest('[data-k]')?.dataset.k, b = buocNay(); if (!k || !b || M.xongBuoc || dung) return; if (b.viec === 'rai') { M.chon = k; keu(620, .05); return danhRai(); }
  const can = M.q.goi[M.i], da = M.da ||= {}; const L = da[M.i] ||= []; if (can.includes(k) && !L.includes(k)) { L.push(k); M.st.chon.push(nl(k)); M.no = 1; keu(660 + L.length * 90, .1, 'triangle'); e.target.closest('button').classList.add('dung'); if (L.length === can.length) xongBuoc(Math.max(.25, 1 - M.loi * .3), M.loi ? 'Đủ rồi!' : 'Đúng hết!'); }
  else if (!L.includes(k)) { M.loi++; M.rung = .4; keu(170, .16, 'square', .05); const n = e.target.closest('button'); n.classList.remove('sai'); void n.offsetWidth; n.classList.add('sai'); bao('Khách không gọi thứ này. Nhìn phiếu nhé.'); }
});
// chạm lên hình: xoa, đặt đồ trang trí, chọn khách khác
let tay = null; const donVi = e => [(e.clientX - R.mx) / R.s, (e.clientY - R.my) / R.s];
cv.addEventListener('pointerdown', e => {
  if (!N || dung) return; tay = [e.clientX, e.clientY]; cv.setPointerCapture?.(e.pointerId); const b = buocNay(); if (b?.viec === 'rai' && !M.xongBuoc) { const q = V.keoRai(M.mon.dang, ...donVi(e)); if (q && M.st.rai.length < 16) { M.st.rai.push({ nl: nl(M.chon), ...q }); M.no = .6; keu(700 + M.st.rai.length * 30, .07, 'triangle'); $('oXong').disabled = M.st.rai.length < 3; return; } }
  const i = N.hang.findIndex((_, i) => { const v = choKhach(i); return Math.hypot(e.clientX - v.x, e.clientY - v.y) < v.s * 1.1; }); if (i >= 0 && N.hang[i] !== M?.q && !M?.xongHet) { if (M && (M.i || M.st.chon.length || M.st.rot || M.st.khuay > 0)) bao('Làm xong món này đã nhé.'); else nhanMon(N.hang[i]); }
});
cv.addEventListener('pointermove', e => { if (!tay || !M || dung || M.xongBuoc || buocNay()?.viec !== 'khuay') return; const d = Math.hypot(e.clientX - tay[0], e.clientY - tay[1]); tay = [e.clientX, e.clientY]; if (Math.hypot(...donVi(e)) < 1.5) xoa(d / R.s / 9); });
addEventListener('pointerup', () => { tay = null; }); cv.addEventListener('pointercancel', () => { tay = null; });
function xoa(k) { const s = M.st; s.khuay = Math.min(1, Math.max(0, s.khuay) + k * (1 + .3 * capNang(S, 'phu'))); M.rung = .08; if (Math.random() < .12) keu(260 + Math.random() * 120, .05, 'sine', .04); const i = $('ban').querySelector('.day i'); if (i) i.style.width = s.khuay * 100 + '%'; if (s.khuay >= 1) { const n = M.mon.buoc.slice(M.i + 1).some(b => b.viec === 'khuay'); xongBuoc(1, 'Đều rồi!'); if (n) M.st.khuayLai = 1; } }
addEventListener('keydown', e => { if (e.key === 'Escape' && N) return tamDung(); if (!M || dung || e.target.tagName === 'BUTTON' && e.key === 'Enter') return; if (e.code === 'Space') { const v = buocNay()?.viec; if (!/^(rot|canh|cat|khuay)$/.test(v)) return; e.preventDefault(); if (v === 'rot') batGiu(); else if (v === 'khuay') { if (!M.xongBuoc) xoa(.06); } else if (!e.repeat) go(); } });
addEventListener('keyup', e => { if (e.code === 'Space') { thaGiu(); if (/^(rot|canh|cat|khuay)$/.test(buocNay()?.viec)) e.preventDefault(); } });

// ---- vẽ ----
function choKhach(i) { const n = Math.max(1, N?.hang.length || 1), g = V.cho(R.w, R.h), s = Math.min(R.w * .13, R.h * .17); return { x: R.x + R.w * (n === 1 ? .5 : (i + .5) / n), y: R.y + g.quay - s * .82, s }; }
let cuoi = 0, gio = 0;
function khung(now) {
  requestAnimationFrame(khung); const dt = Math.min(.05, (now - cuoi) / 1000 || 0); cuoi = now; if (!t || !R || $('tran').hidden) return; if (!dung) { gio += dt * 1000; if (N) nhip(dt); } ve(dt);
}
function nhip(dt) {
  N.nhip(dt); for (const v of N.viec.splice(0)) { if (v.loai === 'toi') keu(523, .12, 'triangle', .07); else if (v.loai === 'di') { roi.push({ ...choKhach(0), k: v.k, vui: 0, t: 0 }); bao(`${t.khach[v.k].ten} chờ lâu quá nên đi mất rồi.`); nhac([330, 262]); } else if (v.loai === 'phao') { banPhao(R.w / 2, R.h * .4, 60); nhac([784, 988, 1175]); } else if (v.loai === 'chu') { $('to').textContent = v.chu; $('to').classList.remove('on'); void $('to').offsetWidth; $('to').classList.add('on'); } else if (v.loai === 'thuong') chu(`Thưởng +${v.n}`, R.w / 2, R.h * .3, 1); else if (v.loai === 'het') return hetNgay(); veSo(); }
  if (M && !M.xongHet && !N.hang.includes(M.q)) boMon(); if (!M && N.hang.length) nhanMon(N.hang[0]); const b = buocNay(); if (!b || M.xongBuoc) return; if (M.cho > 0) { M.cho -= dt; return; }
  if (M.giu) { M.st.rot = Math.min(1, M.st.rot + dt * .38 * (1 + .25 * capNang(S, 'phu'))); if (M.st.rot >= 1) { M.giu = 0; xongBuoc(.35, 'Tràn mất rồi!'); } }
  if (b.viec === 'canh') { M.kim += dt / [4.6, 3.8, 3.1][t.ngay.kho]; M.st.chin = M.kim * .88; if (M.kim >= 1) xongBuoc(.3, D.laThu(M.mon.dang) ? 'Hơi lâu rồi!' : 'Cháy mất rồi!'); } if (b.viec === 'cat') { M.kim += M.chieu * dt / [1.25, 1, .8][t.ngay.kho]; if (M.kim > 1 || M.kim < 0) { M.chieu *= -1; M.kim = kep(M.kim, 0, 1); } } const k = $('ban').querySelector('.kim i'); if (k) k.style.left = kep(M.kim, 0, 1) * 100 + '%';
}
function veThanh(x, y, w, k) { c.fillStyle = '#ffffffe8'; c.beginPath(); c.roundRect(x - w / 2 - 2, y - 2, w + 4, 11, 6); c.fill(); c.fillStyle = k > .5 ? '#40c057' : k > .25 ? '#fab005' : '#fa5252'; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(7, w * k), 7, 4); c.fill(); }
function ve(dt) {
  c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(R.x, R.y, R.w, R.h); c.clip(); const g = V.vePhong(c, R.w, R.h, t, gio);
  roi = roi.filter(o => (o.t += dt) < 1.3); for (const o of roi) { c.globalAlpha = kep(2.2 - o.t * 2, 0, 1); V.tai(c, o.x + (o.vui ? 0 : o.t * 60), o.y - (o.vui ? Math.abs(Math.sin(o.t * 8)) * 10 : 0), o.s, x => V.veKhach(x, t.khach[o.k], o.vui ? 1 : 0, gio)); c.globalAlpha = 1; }
  N?.hang.forEach((q, i) => { const v = choKhach(i), chinh = q === M?.q; q.hien = Math.min(1, (q.hien || 0) + dt * 4); V.tai(c, v.x, v.y + (1 - q.hien) * v.s * 1.6, v.s * (chinh ? 1.06 : .94), x => V.veKhach(x, t.khach[q.k], q.kien, gio + i * 900)); });
  V.veQuay(c, R.w, R.h, t, g); N?.hang.forEach((q, i) => { const v = choKhach(i); veThanh(v.x, g.quay + 6, v.s * 1.7, q.kien); if (q === M?.q) { c.fillStyle = '#ffd43b'; c.beginPath(); c.moveTo(v.x - 8, g.quay + 30); c.lineTo(v.x + 8, g.quay + 30); c.lineTo(v.x, g.quay + 19); c.fill(); } else V.tai(c, v.x + v.s * (v.x > R.x + R.w * .7 ? -.9 : .9), v.y - v.s * .7, v.s * .42, x => { x.fillStyle = '#ffffffe8'; x.beginPath(); x.arc(0, 0, 1.25, 0, 7); x.fill(); V.veMon(x, t.mon[q.m], V.stXong(t.mon[q.m], q.goi, t.nl)); }); });
  c.restore(); const P = D.PHONG[t.phong], hp = $('ban').offsetHeight; c.fillStyle = V.pha(P.quay[1], P.san[0], .35); c.fillRect(R.bx, R.by, R.bw, H - R.by); c.fillStyle = V.pha(P.quay[1], P.san[0], .18); for (let i = 0; i * 64 < R.bw; i += 2) c.fillRect(R.bx + i * 64, R.by, 64, R.bh); c.fillStyle = '#0000001a'; c.fillRect(R.bx, R.by, R.bw, 5);
  if (M) { M.no = Math.max(0, M.no - dt * 4); M.rung = Math.max(0, M.rung - dt); const b = buocNay(), s = R.s * (1 + M.no * .07), dx = M.rung ? Math.sin(gio / 18) * 5 * Math.min(1, M.rung * 6) : 0; if (M.giu) { c.strokeStyle = M.st.mauRot; c.lineWidth = R.s * .09; c.lineCap = 'round'; c.beginPath(); c.moveTo(R.mx, R.my - R.s * 1.3); c.lineTo(R.mx, R.my + R.s * .7); c.stroke(); }
    V.tai(c, R.mx + dx, R.my, s, x => V.veMon(x, M.mon, M.st)); if (b?.viec === 'rot') { const ly = M.mon.dang === 'ly'; if (ly) { const y = R.my + R.s * (.92 - .8 * 1.5); c.strokeStyle = '#2f9e44'; c.lineWidth = 4; c.setLineDash([9, 7]); c.beginPath(); c.moveTo(R.mx - R.s * .85, y); c.lineTo(R.mx + R.s * .85, y); c.stroke(); c.setLineDash([]); } else { const x = R.mx + R.s * 1.22, h = R.s * 1.5, y = R.my + h / 2; c.fillStyle = '#ffffffd8'; c.beginPath(); c.roundRect(x, y - h, 18, h, 9); c.fill(); c.fillStyle = M.st.mauRot; c.beginPath(); c.roundRect(x, y - Math.max(.05, M.st.rot) * h, 18, Math.max(.05, M.st.rot) * h, 9); c.fill(); c.strokeStyle = '#2f9e44'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 8, y - .8 * h); c.lineTo(x + 26, y - .8 * h); c.stroke(); } }
    if (b?.viec === 'canh' && !M.xongBuoc && !IT) for (let i = 0; i < 3; i++) { const k = (gio / 1400 + i / 3) % 1; c.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`; c.lineWidth = 5; c.beginPath(); const x = R.mx + (i - 1) * R.s * .4, y = R.my - R.s * (.75 + k * .5); c.moveTo(x, y); c.bezierCurveTo(x + 10, y - 9, x - 10, y - 18, x, y - 28); c.stroke(); } }
  phao = phao.filter(p => (p.t += dt) < 1.5); for (const p of phao) { p.v += 420 * dt; p.x += p.u * dt; p.y += p.v * dt; c.globalAlpha = kep(2 - p.t * 1.6, 0, 1); c.fillStyle = p.m; c.fillRect(p.x - 4, p.y - 3, 8, 6); } c.globalAlpha = 1;
  chuBay = chuBay.filter(o => (o.t += dt) < 1.2); c.textAlign = 'center'; c.textBaseline = 'middle'; for (const o of chuBay) { if (o.t < 0) continue; const k = Math.min(1, o.t * 6); c.globalAlpha = kep(3.2 - o.t * 2.8, 0, 1); if (o.sao) V.tai(c, o.x, o.y - o.t * 12, 15 * k, x => V.veNl(x, { hinh: 'sao', mau: o.sao === 1 ? '#ffc300' : '#c9ced6' })); else { c.font = `800 ${Math.round((o.tien ? 26 : 28) * k)}px "Baloo 2","Trebuchet MS",sans-serif`; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.strokeText(o.s, o.x, o.y - o.t * 26); c.fillStyle = o.tien ? '#c77f00' : '#0f4c3a'; c.fillText(o.s, o.x, o.y - o.t * 26); } } c.globalAlpha = 1;
}
function veSo() { if (!N) return; $('so').innerHTML = `<span>Ngày ${S.ngay}</span><span class="${N.tien >= N.dat ? 'du' : ''}">${N.tien}/${N.dat} đồng</span><span>Khách ${Math.min(N.tong, N.xong + N.mat + 1)}/${N.tong}</span>`; }

// ---- các màn bảng ----
const laMinh = () => idMap && K.mapTiem().some(x => x.id === idMap), bia = x => `<canvas class="bia" width="480" height="270" data-bia="${x}"></canvas>`;
const veBias = f => document.querySelectorAll('canvas[data-bia]').forEach(e => V.veBia(e, f(e.dataset.bia)));
const nangHtml = () => t.nang.length ? `<h3>Nâng cấp tiệm</h3><div class="nang">${t.nang.map(n => { const k = capNang(S, n.ma), g = giaNang(n, k); return `<div><span><b>${D.NANG[n.ma].ten}</b><small>${D.NANG[n.ma].ta}</small></span><i>${[0, 1, 2].map(i => `<u class="${i < k ? 'co' : ''}"></u>`).join('')}</i>${k >= D.NANG_MAX ? '<em>Đủ cấp</em>' : `<button data-nang="${n.ma}" ${S.tien < g ? 'disabled' : ''}>${g} đồng</button>`}</div>`; }).join('')}</div>` : '';
const nangBam = lai => $('bang').querySelectorAll('[data-nang]').forEach(e => { e.onclick = () => { const n = t.nang.find(x => x.ma === e.dataset.nang), g = giaNang(n, capNang(S, n.ma)); if (S.tien < g) return; S.tien -= g; S.nang[n.ma] = capNang(S, n.ma) + 1; luuS(); nhac([659, 880]); lai(); }; });
const nutPhu = () => `${laMinh() ? '<button class="rong" id="oSua">Về sửa tiệm</button>' : mau ? '<button class="rong" id="oChep">Làm lại thành tiệm của mình</button>' : ''}<button class="phu" id="oVe">Chọn tiệm khác</button>`;
function nutPhuBam() { bam('oVe', veMenu); bam('oSua', veSua); bam('oChep', lamLai); }
function veSua() { location.href = '../xuong/#sua-' + idMap; }
function lamLai() { const id = K.catTiem({ ...structuredClone(t), id: '', bia: '' }); if (!id) return bao('Kho game đã đầy. Vào Xưởng xoá bớt game cũ nhé.'); location.href = '../xuong/#sua-' + id; }
function moTiem(x, o) { const l = D.thieu(x); t = x; idMap = o.id || ''; mau = o.mau || ''; khoa = idMap || 'mau-' + mau; S = sachLuu(doc(KHOA).luu?.[khoa], t); N = M = null; roi = []; phao = []; chuBay = []; dung = 0; $('menu').hidden = true; $('tran').hidden = false; $('so').innerHTML = ''; boMon(); document.title = t.ten; if (l) { mo(`<h2>${esc(t.ten)}</h2><p>${l}</p>${nutPhu()}`); return nutPhuBam(); } truocNgay(); }
function truocNgay() {
  N = null; boMon(); const het = t.ngay.so && S.ngay > t.ngay.so;
  mo(`${bia('x')}<h2>${esc(t.ten)}</h2>${t.tu ? `<p class="mo">Làm lại từ tiệm của ${esc(t.tu)}</p>` : ''}<p>${het ? `Tiệm đã qua đủ ${t.ngay.so} ngày. Bạn bán tiếp cho vui cũng được.` : `Ngày ${S.ngay}${t.ngay.so ? ` trong ${t.ngay.so} ngày` : ''}. Hôm nay cần bán được ${canDat(t, S)} đồng.`} Bạn đang có <b>${S.tien} đồng</b>.</p><button class="chinh rong" id="oMo">Mở cửa</button>${nangHtml()}${S.ngay > 1 ? '<button class="rong" id="oDau">Làm lại từ ngày 1</button>' : ''}${nutPhu()}`); veBias(() => t); nangBam(truocNgay); nutPhuBam();
  bam('oMo', () => { dong(); N = moNgay(t, S); dung = 0; veSo(); co(); nhac([523, 784]); }); bam('oDau', () => { const e = $('oDau'); if (!e.dataset.chac) { e.dataset.chac = 1; e.textContent = 'Xoá hết tiền và nâng cấp thật?'; return; } S = sachLuu({}, t); luuS(); truocNgay(); });
}
function hetNgay() {
  const n = N, qua = n.tien >= n.dat; dung = 1; boMon(); S.tien += n.tien; const ngay = S.ngay; if (qua) { S.ngay++; cong(0, 1); } luuS(); const xong = qua && t.ngay.so && ngay === t.ngay.so; qua ? nhac([523, 659, 784, 1047]) : nhac([392, 330]); if (qua) banPhao(R.w / 2, R.h * .5, 50);
  mo(`<h2>${xong ? 'Tiệm đại thành công!' : qua ? `Hết ngày ${ngay}, đông khách quá!` : 'Hôm nay chưa đạt, mai cố nhé!'}</h2><div class="kq"><span>Bán được <b>${n.tien} đồng</b></span><span>Cần <b>${n.dat} đồng</b></span><span>Khách vui <b>${n.xong}/${n.tong}</b></span><span>Sao <b>${n.sao}/${n.tong * 3}</b></span></div>${xong ? `<p>Bạn đã qua đủ ${t.ngay.so} ngày của ${esc(t.ten)}.</p>` : ''}<button class="chinh rong" id="oTiep">${qua ? 'Sang ngày mới' : 'Bán lại ngày này'}</button>${nutPhu()}`); nutPhuBam(); bam('oTiep', truocNgay); N = null;
}
function tamDung() { if (!N || dung || !$('bang').hidden) return; dung = 1; mo(`<h2>Tạm nghỉ</h2><button class="chinh rong" id="oTiep">Bán tiếp</button><button class="rong" id="oLai">Mở lại ngày này</button>${nutPhu()}`); nutPhuBam(); bam('oTiep', () => { dong(); dung = 0; }); bam('oLai', truocNgay); }
bam('bDung', tamDung); const veTieng = () => { $('bTieng').classList.toggle('tat', tat); $('bTieng').setAttribute('aria-label', tat ? 'Bật tiếng' : 'Tắt tiếng'); }; bam('bTieng', () => { tat = !tat; ghi(KHOA, { ...doc(KHOA), tat: tat ? 1 : 0 }); veTieng(); }); veTieng();
document.addEventListener('visibilitychange', () => { if (document.hidden) tamDung(); });
function veMenu() {
  history.replaceState(null, '', location.pathname); t = N = M = null; dong(); $('tran').hidden = true; $('menu').hidden = false; document.title = 'Phố tiệm nhỏ'; const L = K.mapTiem(), the = (k, x, moc) => `<button data-mo="${k}">${bia(k)}<b>${esc(x.ten)}</b><small>${moc}</small></button>`, ngay = k => { const n = doc(KHOA).luu?.[k]?.ngay; return n > 1 ? `Đang ở ngày ${n}` : ''; };
  const mauT = Object.fromEntries(Object.keys(D.MAU).map((k, i) => [k, D.dungNen({ loai: k, khach: ['thu', 'nguoi', 'la'][i % 3], ten: D.MAU[k].ten })]));
  $('menu').innerHTML = `<h1>Phố tiệm nhỏ</h1><p>Chọn một tiệm rồi mở cửa đón khách.</p>${L.length ? `<h2>Tiệm của mình</h2><div class="pho">${L.map(x => the('m-' + x.id, x, ngay(x.id) || D.MAU[x.loai].ten)).join('')}</div>` : ''}<h2>Tiệm mẫu</h2><div class="pho">${Object.entries(mauT).map(([k, x]) => the('x-' + k, x, ngay('mau-' + k) || D.MAU[k].ta)).join('')}</div><div class="hang"><button class="chinh" id="oTao">Mở tiệm của riêng mình</button>${parent === window ? '<button id="oToCu">Về Tổ Cú</button>' : ''}</div>`;
  const lay = k => k[0] === 'm' ? L.find(x => x.id === k.slice(2)) : mauT[k.slice(2)]; veBias(lay); $('menu').onclick = e => { const k = e.target.closest('[data-mo]')?.dataset.mo; if (k) moTiem(lay(k), k[0] === 'm' ? { id: k.slice(2) } : { mau: k.slice(2) }); }; bam('oTao', () => { location.href = '../xuong/#tao-tiem'; }); bam('oToCu', () => { location.href = '../'; }); $('menu').scrollTop = 0;
}
const h = /^#map-([a-z0-9]{1,40})$/i.exec(location.hash), x = h && K.mapTiem().find(m => m.id === h[1]); if (x) moTiem(x, { id: x.id }); else { const m = phien('tocu-tiem-mau'); try { sessionStorage.removeItem('tocu-tiem-mau'); } catch { /* bỏ qua */ } if (Object.hasOwn(D.MAU, m)) moTiem(D.dungNen({ loai: m, ten: D.MAU[m].ten }), { mau: m }); else veMenu(); if (h) bao('Không thấy tiệm này trong kho.'); }
document.fonts?.ready.then(() => t && co()); requestAnimationFrame(khung);
window.tiem = { get t() { return t; }, get N() { return N; }, get M() { return M; }, get S() { return S; }, get R() { return R; } }; // để kiểm tra
