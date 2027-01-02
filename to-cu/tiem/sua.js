// Chỗ sửa một tiệm trong Xưởng: trò chuyện với Harry, sửa món, nguyên liệu, khách, trang trí (kéo thả), ngày bán, thẻ luật.
// taoSua(x): x là các đồ dùng chung của xuong.js. Trả { mo(t, hoi), co(), cat() }.
import * as D from './du-lieu.js';
import * as V from './ve.js';
import { hieuTiem, docNen, themDo, tomTatTiem } from './noi.js';
import * as K from '../xuong/kho.js';
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), hoa = s => s.charAt(0).toUpperCase() + s.slice(1);
const MAU14 = ['#ffffff', '#ffe066', '#ffb703', '#ff922b', '#e8590c', '#e03131', '#ff8fb1', '#c2255c', '#9775fa', '#5f3dc4', '#4dabf7', '#0b7fab', '#63e6be', '#51cf66', '#2f9e44', '#d99a5b', '#8a4b1f', '#3b2b25'];
const TAB = [['lenh', 'Harry'], ['mon', 'Món'], ['nl', 'Nguyên liệu'], ['khach', 'Khách'], ['do', 'Trang trí'], ['ngay', 'Ngày bán'], ['luat', 'Thẻ luật']];

export function taoSua(x) {
  let t = null, tab = 'lenh', vao = -1, buoc = -1, chonDo = -1, lui = [], doi = 0, hLuu = 0, chat = null, keo = null, chay = 0;
  const noi = (o, k) => k.split('.').reduce((a, i) => a?.[i], o);
  function luu() { clearTimeout(hLuu); if (!doi && t.id) return true; const C = document.createElement('canvas'); C.width = 200; C.height = 112; V.veBia(C, t); t.bia = x.nen(C); const id = K.catTiem(t); if (!id) { x.bao(x.DAY); return false; } t.id = id; doi = 0; return true; }
  const chup = () => JSON.stringify({ ...t, bia: '', id: '' });
  // mọi thay đổi đều qua đây: làm sạch, nhớ để lùi, hẹn giờ lưu
  function ap(m, giuLui) { const cu = chup(), n = D.sachTiem({ ...m, id: t.id, bia: t.bia }); t = n; if (chup() === cu) return false; if (!giuLui) { lui.push(cu); if (lui.length > 60) lui.shift(); } doi = 1; $('tLui').disabled = !lui.length; clearTimeout(hLuu); hLuu = setTimeout(luu, 900); return true; }
  function luiMot() { const c = lui.pop(); if (!c) return false; t = D.sachTiem({ ...JSON.parse(c), id: t.id, bia: t.bia }); doi = 1; clearTimeout(hLuu); hLuu = setTimeout(luu, 900); $('tLui').disabled = !lui.length; $('tTen').value = t.ten; if (vao >= (t[tab]?.length ?? 99)) vao = -1; buoc = -1; chonDo = -1; veO(); return true; }
  const sua = f => { const m = structuredClone(t); f(m); const r = ap(m); veO(1); return r; };

  // ---- hình xem trước ----
  const cv = () => $('tVe'), ct = { W: 0, H: 0 };
  function coHinh() { const r = cv().parentElement.getBoundingClientRect(), p = Math.min(2, devicePixelRatio || 1); ct.W = r.width; ct.H = r.height; cv().width = r.width * p; cv().height = r.height * p; cv().getContext('2d').setTransform(p, 0, 0, p, 0, 0); }
  const khung = () => ({ y: Math.min(56, ct.H * .2), h: ct.H - Math.min(56, ct.H * .2) }); // chừa hàng nút trên cùng
  function ve(now) {
    if (!chay) return; requestAnimationFrame(ve); if ($('tiem').hidden) { chay = 0; return; } if (!ct.W) return; const c = cv().getContext('2d'), { W } = ct, { y, h } = khung(); c.clearRect(0, 0, W, ct.H); const P = D.PHONG[t.phong]; c.fillStyle = P.tuong[0]; c.fillRect(0, 0, W, ct.H); c.save(); c.translate(0, y);
    const g = V.vePhong(c, W, h, t, now), mon = tab === 'mon' && t.mon[vao], s = Math.min(W * .12, h * .17), L = tab === 'khach' && t.khach[vao] ? [t.khach[vao]] : t.khach.slice(0, 3); if (!mon && tab !== 'nl') L.forEach((k, i) => V.tai(c, W * (i + .5) / L.length, g.quay - s * .82, s, q => V.veKhach(q, k, 1, now + i * 800))); V.veQuay(c, W, h, t, g);
    if (mon) V.tai(c, W / 2, g.quay - h * .2, h * .29, q => V.veMon(q, mon, V.stXong(mon, null, t.nl))); else if (tab === 'nl') { if (t.nl[vao]) V.tai(c, W / 2, g.quay - h * .17, h * .19, q => V.veNl(q, t.nl[vao])); } else if (tab !== 'do' && tab !== 'khach') t.mon.slice(0, 5).forEach((m, i, A) => V.tai(c, W * (i + .5) / A.length, g.quay + h * .07, h * .1, q => V.veMon(q, m, V.stXong(m, null, t.nl))));
    if (tab === 'khach' && L[0]?.loi && vao >= 0) { c.font = '700 15px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = Math.min(W - 20, c.measureText(L[0].loi).width + 26); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(W / 2 - w / 2, g.quay - s * 2.75, w, 30, 15); c.fill(); c.fillStyle = '#17352b'; c.fillText(L[0].loi, W / 2, g.quay - s * 2.75 + 15, w - 16); }
    const o = tab === 'do' && t.do[chonDo]; if (o) { const [a, b, w, d] = khungDo(o); c.strokeStyle = '#ffb703'; c.lineWidth = 3; c.setLineDash([7, 5]); c.beginPath(); c.roundRect(a - 4, b - y - 4, w + 8, d + 8, 8); c.stroke(); c.setLineDash([]); } c.restore();
  }
  const choDo = o => { const { y, h } = khung(), g = V.cho(ct.W, h); return [o.x * ct.W, y + o.y * h + (D.DO[o.d].dat === 'tran' ? h * .075 * .7 : 0), g.s * o.t]; };
  const khungDo = o => { const [X, Y, s] = choDo(o), [a, b, w, d] = V.oDo(o); return [X + a * s, Y + b * s, w * s, d * s]; };
  function gan() {
    const e = cv(); e.onpointerdown = ev => {
      if (tab !== 'do') return; const r = e.getBoundingClientRect(), X = ev.clientX - r.left, Y = ev.clientY - r.top; let i = t.do.findLastIndex(o => { const [a, b, w, d] = khungDo(o); return X > a - 6 && X < a + w + 6 && Y > b - 6 && Y < b + d + 6; }); if (chonDo !== i) { chonDo = i; veO(1); } if (i < 0) return; e.setPointerCapture(ev.pointerId); keo = { i, X, Y, x: t.do[i].x, y: t.do[i].y, cu: chup(), da: 0 };
    };
    e.onpointermove = ev => { if (!keo) return; const r = e.getBoundingClientRect(), dx = ev.clientX - r.left - keo.X, dy = ev.clientY - r.top - keo.Y; if (!keo.da && Math.hypot(dx, dy) < 5) return; keo.da = 1; const o = t.do[keo.i], h = khung().h, d = D.DO[o.d].dat; o.x = Math.max(0, Math.min(1, keo.x + dx / ct.W)); o.y = Math.max(d === 'tran' ? 0 : d === 'san' ? .5 : .1, Math.min(d === 'tran' ? .25 : d === 'san' ? .78 : .6, keo.y + dy / h)); };
    e.onpointerup = e.onpointercancel = () => { if (keo?.da) { lui.push(keo.cu); $('tLui').disabled = false; doi = 1; clearTimeout(hLuu); hLuu = setTimeout(luu, 900); } keo = null; };
  }

  // ---- các mảnh giao diện ----
  // data-dat="đường dẫn|giá trị JSON": bấm là đặt giá trị. data-o="đường dẫn": ô chữ. data-vao, data-xoa, data-them, ...: xem phần bắt sự kiện
  const nut = (k, v, on, h) => `<button data-dat="${esc(k)}|${esc(JSON.stringify(v))}" aria-pressed="${!!on}">${h}</button>`;
  const mau = (k, v) => `<label>Màu</label><div class="tmau">${MAU14.map(m => `<button data-dat="${esc(k)}|${esc(JSON.stringify(m))}" aria-pressed="${m === v}" aria-label="Màu ${m}" style="--c:${m}"></button>`).join('')}<input type="color" data-o="${esc(k)}" value="${esc(v || '#ffb703')}" aria-label="Màu khác"></div>`;
  const oChu = (k, v, n, ten, goi = '') => `<label>${ten}<input data-o="${esc(k)}" value="${esc(v)}" maxlength="${n}" autocomplete="off" placeholder="${esc(goi)}"></label>`;
  const buocSo = (k, v, a, b, d, hien) => `<span class="tso"><button data-dat="${esc(k)}|${Math.max(a, v - d)}" ${v <= a ? 'disabled' : ''} aria-label="Bớt">−</button><b>${hien}</b><button data-dat="${esc(k)}|${Math.min(b, v + d)}" ${v >= b ? 'disabled' : ''} aria-label="Thêm">+</button></span>`;
  const luoi = (L, f) => `<div class="luoi">${L.map(f).join('')}</div>`, ic = (loai, v) => `<canvas data-${loai}="${esc(v)}"></canvas>`;
  const nhanNl = k => `${ic('inl', k)}${esc(k)}`;
  const MON1 = { luc: () => { const m = t.mon[vao], p = `mon.${vao}`; return `<button class="ve1" data-vao="-1">‹ Tất cả các món</button>${oChu(p + '.ten', m.ten, 24, 'Tên món')}<div class="thang"><span>Giá bán</span>${buocSo(p + '.gia', m.gia, 1, 200, m.gia >= 20 ? 5 : 1, m.gia + ' đồng')}</div>
      <label>Các bước làm, theo thứ tự</label><div class="tbuoc">${m.buoc.map((b, i) => { const V1 = D.VIEC[b.viec], q = `${p}.buoc.${i}`; return `<div class="${i === buoc ? 'mo' : ''}"><button data-buoc="${i}"><i>${i + 1}</i><span><b>${esc(b.ten)}</b><small>${V1.ten}${b.L.length ? ': ' + esc(b.L.join(', ')) : ''}</small></span></button>${i === buoc ? `<div class="ruot">${oChu(q + '.ten', b.ten, 24, 'Tên bước')}<p class="mo">${V1.ta}.</p>${V1.L ? `<label>${b.viec === 'rot' ? 'Rót thứ gì?' : 'Có những thứ nào để chọn?'}</label><div class="tnl">${t.nl.map(n => `<button data-nlb="${esc(n.ten)}" aria-pressed="${b.L.includes(n.ten)}">${nhanNl(n.ten)}</button>`).join('')}</div>` : ''}${b.viec === 'chon' ? `<div class="thang"><span>Khách gọi mấy thứ?</span>${buocSo(q + '.n', b.n, 1, Math.min(4, b.L.length), 1, b.n)}</div>` : ''}<div class="hang"><button data-len ${i ? '' : 'disabled'}>Lên</button><button data-xuong ${i < m.buoc.length - 1 ? '' : 'disabled'}>Xuống</button><button class="do" data-bobuoc ${m.buoc.length > 1 ? '' : 'disabled'}>Bỏ bước này</button></div></div>` : ''}</div>`; }).join('')}</div>
      ${m.buoc.length < D.TOI.buoc ? '<button class="chinh ca" data-thembuoc>Thêm bước</button>' : ''}<label>Hình dáng</label>${luoi(Object.entries(D.DANG), ([k, n]) => nut(p + '.dang', k, k === m.dang, `${ic('idang', k)}${n}`))}${mau(p + '.mau', m.mau)}<div class="hang cuoi"><button data-chep ${t.mon.length < D.TOI.mon ? '' : 'disabled'}>Chép thành món mới</button><button class="do" data-xoa ${t.mon.length > 1 ? '' : 'disabled'}>Xoá món này</button></div>`; } };
  const VE = {
    mon: () => t.mon[vao] ? MON1.luc() : `<p class="mo">Bấm vào món để đổi tên, giá và cách làm.</p><div class="tds">${t.mon.map((m, i) => `<button data-vao="${i}">${ic('imon', i)}<span><b>${esc(m.ten)}</b><small>${m.gia} đồng, ${m.buoc.length} bước</small></span></button>`).join('')}</div>${t.mon.length < D.TOI.mon ? '<button class="chinh ca" data-them>Thêm món</button>' : ''}`,
    nl: () => { const n = t.nl[vao], p = `nl.${vao}`; return n ? `<button class="ve1" data-vao="-1">‹ Cả kho</button>${oChu(p + '.ten', n.ten, 20, 'Tên')}<label>Hình</label>${luoi(Object.entries(D.HINH), ([k, h]) => nut(p + '.hinh', k, k === n.hinh, `${ic('ihinh', k)}${h}`))}${mau(p + '.mau', n.mau)}<div class="hang cuoi"><button class="do" data-xoa>Xoá khỏi kho</button></div>` : `<p class="mo">Kho nguyên liệu dùng chung cho mọi món. Muốn món nào dùng thì vào món đó, mở bước Chọn hoặc Trang trí.</p>${luoi(t.nl, (m, i) => `<button data-vao="${i}">${ic('inl', m.ten)}${esc(m.ten)}</button>`)}${t.nl.length < D.TOI.nl ? '<button class="chinh ca" data-them>Thêm nguyên liệu</button>' : ''}`; },
    khach: () => { const k = t.khach[vao], p = `khach.${vao}`; return k ? `<button class="ve1" data-vao="-1">‹ Tất cả khách</button>${oChu(p + '.ten', k.ten, 16, 'Tên')}<label>Là ai?</label>${luoi(Object.entries(D.KHACH), ([h, n]) => nut(p + '.hinh', h, h === k.hinh, `${ic('ikhach', h)}${n}`))}${mau(p + '.mau', k.mau)}<label>Tính nết</label><div class="tcot">${Object.entries(D.TINH).map(([h, n]) => nut(p + '.tinh', h, h === k.tinh, n)).join('')}</div>${oChu(p + '.loi', k.loi, 60, 'Câu chào', 'Ví dụ: Thơm quá đi!')}<div class="hang cuoi"><button class="do" data-xoa ${t.khach.length > 1 ? '' : 'disabled'}>Xoá khách này</button></div>` : `${luoi(t.khach, (k, i) => `<button data-vao="${i}">${ic('ik', i)}${esc(k.ten)}</button>`)}${t.khach.length < D.TOI.khach ? '<button class="chinh ca" data-them>Thêm khách</button>' : ''}`; },
    do: () => { const o = t.do[chonDo]; return `${o ? `<div class="hang tchon"><b>${D.DO[o.d].ten}</b><button data-coi="-.15">Nhỏ đi</button><button data-coi=".15">To lên</button><button class="do" data-xoado>Xoá</button></div>${/^(ke|bong)$/.test(o.d) ? '' : mau(`do.${chonDo}.m`, o.m)}` : '<p class="mo">Bấm một món để đặt vào tiệm, rồi kéo trên hình tới chỗ bạn thích. Mỗi đồ trang trí giúp khách thưởng thêm.</p>'}${luoi(Object.entries(D.DO), ([k, d]) => `<button data-themdo="${k}">${ic('ido', k)}${d.ten}</button>`)}<label>Kiểu phòng</label><div class="hang">${Object.entries(D.PHONG).map(([k, p]) => nut('phong', k, k === t.phong, `<i class="tphong" style="--a:${p.tuong[1]};--b:${p.quay[0]}"></i>${p.ten}`)).join('')}</div>${mau('mau', t.mau).replace('Màu<', 'Màu mái hiên<')}`; },
    ngay: () => { const n = t.ngay; return `<label>Khó cỡ nào?</label><div class="hang">${D.KHO.map((k, i) => nut('ngay.kho', i, i === n.kho, k)).join('')}</div><p class="mo">${['Khách không bao giờ bỏ đi.', 'Khách chờ lâu quá sẽ bỏ đi.', 'Khách chờ không lâu, vùng xanh nhỏ.'][n.kho]}</p><div class="thang"><span>Tiệm mở mấy ngày?</span>${buocSo('ngay.so', n.so, 0, 30, 1, n.so || 'Mãi mãi')}</div><div class="thang"><span>Ngày đầu mấy khách?</span>${buocSo('ngay.khach', n.khach, 2, 12, 1, n.khach)}</div><div class="thang"><span>Mấy khách đứng chờ cùng lúc?</span>${buocSo('ngay.cho', n.cho, 1, 3, 1, n.cho)}</div><label>Nâng cấp bán trong tiệm</label><div class="tds">${Object.entries(D.NANG).map(([k, g]) => { const i = t.nang.findIndex(z => z.ma === k); return `<div class="tnang"><button data-nang="${k}" aria-pressed="${i >= 0}"><b>${g.ten}</b><small>${g.ta}</small></button>${i >= 0 ? buocSo(`nang.${i}.gia`, t.nang[i].gia, 5, 995, 5, t.nang[i].gia) : ''}</div>`; }).join('')}</div>`; },
    luat: () => `<p class="mo">Bấm vào thẻ để đổi. Tiệm chạy đúng theo các thẻ này.</p><div class="bothe">${t.luat.map((r, i) => `<button data-the="${i}"><span>${esc(D.cauKhi(r).split(' ')[0])}</span> ${esc(D.cauKhi(r).replace(/^\S+ /, ''))} <span>thì</span> ${esc(D.cauThi(r))}</button>`).join('') || '<p>Chưa có thẻ nào.</p>'}</div>${t.luat.length < D.TOI.luat ? '<button class="chinh ca" data-the="-1">Thêm thẻ</button>' : ''}`,
  };
  function veHinhNho(o) {
    const C = o.querySelectorAll('canvas'); C.forEach(e => { const d = e.dataset, n = d.inl !== undefined && t.nl.find(z => z.ten === d.inl), k0 = t.khach[vao], m0 = t.mon[vao]; V.icon(e, c => { if (n) V.veNl(c, n); else if (d.ihinh) V.veNl(c, { hinh: d.ihinh, mau: t.nl[vao]?.mau }); else if (d.imon !== undefined) V.veMon(c, t.mon[d.imon], V.stXong(t.mon[d.imon], null, t.nl)); else if (d.idang) { const m = { ...m0, dang: d.idang }; V.veMon(c, m, V.stXong(m, null, t.nl)); } else if (d.ik !== undefined) V.veKhach(c, t.khach[d.ik], 1, 1000); else if (d.ikhach) V.veKhach(c, { ...k0, hinh: d.ikhach }, 1, 1000); else if (d.ido) { const [a, b, w, h] = V.oDo({ d: d.ido }), s = 1.9 / Math.max(w, h); c.scale(s, s); c.translate(-a - w / 2, -b - h / 2); V.veDo(c, { d: d.ido, m: '' }, 1000); } }, 96); });
  }
  function veO(giu) {
    const o = $('tO'), y = giu ? o.scrollTop : 0; $('tThe').innerHTML = TAB.map(([k, n]) => `<button data-t="${k}" aria-pressed="${k === tab}">${n}</button>`).join(''); o.classList.toggle('noi', tab === 'lenh');
    if (tab === 'lenh') { o.onclick = null; return x.veChat(o, chat, lamNgay, lamDon, () => luiMot() ? 'Mình trả lại như cũ rồi nè. Thử ý khác nhé?' : 'Chưa có gì để bỏ cả.'); }
    o.innerHTML = VE[tab](); veHinhNho(o); o.scrollTop = y; o.onclick = bam;
  }
  function doiTen(m, k, v) { // đổi tên nguyên liệu, món thì nơi dùng tên đó đổi theo
    const p = k.split('.'), cu = noi(m, k); if (p[2] !== 'ten' || p.length !== 3) return; if (p[0] === 'nl') for (const a of m.mon) for (const b of a.buoc) b.L = b.L.map(z => z === cu ? v : z); if (p[0] === 'mon') for (const r of m.luat) if (r.d === cu) r.d = v;
  }
  function dat(k, v) {
    if (typeof v === 'string') v = D.chu(v, 60); const p = k.split('.'); if (p.at(-1) === 'ten' && (!v || (p[0] === 'nl' || p[0] === 'mon') && p.length === 3 && t[p[0]].some((z, i) => i !== +p[1] && D.giong(z.ten, v)))) { x.bao(v ? 'Tên này có rồi. Chọn tên khác nhé.' : 'Tên không được để trống.'); return veO(1); }
    sua(m => { doiTen(m, k, v); const o = noi(m, p.slice(0, -1).join('.')) || m; o[p.at(-1)] = v; });
  }
  const tenMoi = (L, g) => { let n = 1, s = g; while (L.some(z => D.giong(z.ten, s))) s = `${g} ${++n}`; return s; };
  function bam(e) {
    const b = e.target.closest('button'), d = b?.dataset; if (!d || b.disabled) return; const m0 = t.mon[vao];
    if (d.dat) { const i = d.dat.indexOf('|'); return dat(d.dat.slice(0, i), JSON.parse(d.dat.slice(i + 1))); }
    if (d.vao !== undefined) { vao = +d.vao; buoc = -1; return veO(); } if (d.buoc !== undefined) { buoc = buoc === +d.buoc ? -1 : +d.buoc; return veO(1); }
    if ('themdo' in d) { const r = themDo(t, d.themdo); if (!r) return x.bao(`Tiệm chỉ đặt được ${D.TOI.do} đồ trang trí.`); ap(r); chonDo = t.do.length - 1; return veO(); }
    if ('coi' in d) return sua(m => { m.do[chonDo].t += +d.coi; }); if ('xoado' in d) { const i = chonDo; chonDo = -1; return sua(m => { m.do.splice(i, 1); }); }
    if (d.nang) return sua(m => { const i = m.nang.findIndex(z => z.ma === d.nang); i >= 0 ? m.nang.splice(i, 1) : m.nang.push({ ma: d.nang, gia: D.NANG[d.nang].gia }); });
    if (d.the !== undefined) return suaThe(+d.the);
    if ('nlb' in d) { const B = m0.buoc[buoc]; if (B.viec !== 'rot' && B.L.length === 1 && B.L[0] === d.nlb) return x.bao('Bước này cần ít nhất một thứ.'); if (B.viec !== 'rot' && !B.L.includes(d.nlb) && B.L.length >= D.TOI.L) return x.bao(`Mỗi bước tối đa ${D.TOI.L} thứ.`); return sua(m => { const q = m.mon[vao].buoc[buoc]; q.L = q.viec === 'rot' ? [d.nlb] : q.L.includes(d.nlb) ? q.L.filter(z => z !== d.nlb) : [...q.L, d.nlb]; }); }
    if ('len' in d || 'xuong' in d) { const i = buoc, j = i + ('len' in d ? -1 : 1); buoc = j; return sua(m => { const B = m.mon[vao].buoc; [B[i], B[j]] = [B[j], B[i]]; }); } if ('bobuoc' in d) { const i = buoc; buoc = -1; return sua(m => { m.mon[vao].buoc.splice(i, 1); }); }
    if ('thembuoc' in d) { x.mo(`<h2>Thêm bước nào?</h2><div class="tcot">${Object.entries(D.VIEC).map(([k, v]) => `<button data-v="${k}"><b>${v.ten}</b><small>${v.ta}</small></button>`).join('')}</div><button class="phu" data-dong>Thôi</button>`); document.querySelector('#bang .tcot').onclick = ev => { const k = ev.target.closest('button')?.dataset.v; if (!k) return; if (D.VIEC[k].L && !t.nl.length) { x.dong(); return x.bao('Kho chưa có nguyên liệu nào. Thêm vào kho trước nhé.'); } x.dong(); buoc = m0.buoc.length; sua(m => { m.mon[vao].buoc.push({ viec: k, ten: D.VIEC[k].ten, L: D.VIEC[k].L ? t.nl.slice(0, k === 'rot' ? 1 : 3).map(z => z.ten) : [], n: 1 }); }); }; return; }
    if ('chep' in d) { const m = structuredClone(m0); m.ten = tenMoi(t.mon, m.ten.slice(0, 20)); vao = t.mon.length; return sua(z => { z.mon.push(m); }); }
    if ('them' in d) {
      if (tab === 'mon') return themMonMoi(); vao = t[tab].length; buoc = -1;
      if (tab === 'nl') sua(m => { m.nl.push({ ten: tenMoi(m.nl, 'Món lạ'), hinh: 'qua', mau: '#ff8fab' }); }); else { const co = new Set(t.khach.map(k => k.hinh)), k = Object.values(D.KHACH_MAU).flat().find(z => !co.has(z[1])) || D.KHACH_MAU.nguoi[0]; sua(m => { m.khach.push({ ten: k[0], hinh: k[1], mau: k[2], tinh: k[3], loi: k[4] }); }); } return veO();
    }
    if ('xoa' in d) { const i = vao, K1 = tab; if (K1 === 'nl' && !D.sachTiem({ ...t, nl: t.nl.filter((_, j) => j !== i) }).mon.length) return x.bao('Món duy nhất của tiệm cần thứ này.'); vao = -1; buoc = -1; sua(m => { m[K1].splice(i, 1); }); veO(); }
  }
  // món mới: chọn cách làm có sẵn từ các tiệm mẫu, hoặc bắt đầu từ một bước
  function themMonMoi() {
    const L = Object.values(D.MAU).flatMap(g => g.mon.map(m => ({ m, nl: g.nl }))); L.sort((a, b) => (b.nl === D.MAU[t.loai].nl) - (a.nl === D.MAU[t.loai].nl)); x.mo(`<h2>Món mới làm giống món nào?</h2><p>Chọn một cách làm, rồi đổi tên và từng bước theo ý bạn.</p><div class="luoi">${L.map((o, i) => `<button data-m="${i}"><canvas></canvas>${esc(o.m.ten)}</button>`).join('')}</div><button class="phu" data-dong>Thôi</button>`);
    document.querySelectorAll('#bang .luoi canvas').forEach((c, i) => V.icon(c, q => V.veMon(q, L[i].m, V.stXong(L[i].m, null, L[i].nl)))); document.querySelector('#bang .luoi').onclick = e => { const o = L[e.target.closest('button')?.dataset.m]; if (!o) return; x.dong(); vao = t.mon.length; buoc = -1; const m = structuredClone(o.m); m.ten = tenMoi(t.mon, m.ten.slice(0, 20)); sua(z => { for (const b of m.buoc) for (const k of b.L) if (!z.nl.some(q => D.giong(q.ten, k)) && z.nl.length < D.TOI.nl) z.nl.push({ ...o.nl.find(q => q.ten === k) }); z.mon.push(m); }); if (!t.mon[vao]) { vao = -1; x.bao('Kho nguyên liệu đầy rồi. Bỏ bớt vài thứ nhé.'); } veO(); };
  }
  function suaThe(i) {
    const r = i < 0 ? { khi: 'khen', n: 3, d: t.mon[0]?.ten || '', thi: 'phao', tn: 10, chu: '' } : { ...t.luat[i] };
    const ve = () => {
      const a = D.KHI[r.khi], b = D.THI[r.thi], so = (g, k) => `<div class="thang"><span>Mấy?</span><span class="tso"><button data-so="${k}|${Math.max(g[0], r[k] - (g[1] > 30 ? 5 : 1))}">−</button><b>${r[k]}</b><button data-so="${k}|${Math.min(g[1], r[k] + (g[1] > 30 ? 5 : 1))}">+</button></span></div>`; if (a.so) r.n = Math.max(a.so[0], Math.min(a.so[1], r.n || a.so[2])); if (b.so) r.tn = Math.max(b.so[0], Math.min(b.so[1], r.tn || b.so[2])); if (a.mon && !t.mon.some(m => m.ten === r.d)) r.d = t.mon[0].ten;
      const hop = document.querySelector('#bang > div'), y = hop?.querySelector('[data-cat]') ? hop.scrollTop : 0; const s = D.sachThe({ ...r, chu: r.chu || '…' }); x.mo(`<h2>${i < 0 ? 'Thẻ mới' : 'Đổi thẻ'}</h2><p class="cauthe">${esc(D.cauThe(s))}</p><label>Khi nào?</label><div class="hang">${Object.entries(D.KHI).map(([k, g]) => `<button data-khi="${k}" aria-pressed="${k === r.khi}">${hoa(g.ten.replace('{n}', '…').replace('{d}', 'món…'))}</button>`).join('')}</div>${a.so ? so(a.so, 'n') : ''}${a.mon ? `<div class="hang">${t.mon.map(m => `<button data-d="${esc(m.ten)}" aria-pressed="${m.ten === r.d}">${esc(m.ten)}</button>`).join('')}</div>` : ''}<label>Thì sao?</label><div class="hang">${Object.entries(D.THI).map(([k, g]) => `<button data-thi="${k}" aria-pressed="${k === r.thi}">${hoa(g.ten.replace('{n}', '…').replace('“{c}”', '…'))}</button>`).join('')}</div>${b.so ? so(b.so, 'tn') : ''}${b.chu ? `<input id="tChu" maxlength="40" autocomplete="off" aria-label="Chữ hiện ra" placeholder="Ví dụ: Giỏi quá!" value="${esc(r.chu)}">` : ''}<button class="chinh" data-cat>Xong</button>${i >= 0 ? '<button class="phu do" data-bothe>Bỏ thẻ này</button>' : ''}<button class="phu" data-dong>Thôi</button>`);
      const H = document.querySelector('#bang > div'); H.scrollTop = y; const c = $('tChu'); if (c) c.oninput = () => { r.chu = c.value; H.querySelector('.cauthe').textContent = D.cauThe(D.sachThe({ ...r, chu: r.chu.trim() || '…' })); };
      H.onclick = e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.khi) r.khi = d.khi; else if (d.thi) r.thi = d.thi; else if (d.d) r.d = d.d; else if (d.so) { const [k, v] = d.so.split('|'); r[k] = +v; } else if ('cat' in d) { const k = D.sachThe(r); if (!k) return x.bao('Viết câu chữ sẽ hiện ra nhé.'); x.dong(); return sua(m => { i < 0 ? m.luat.push(k) : m.luat.splice(i, 1, k); }); } else if ('bothe' in d) { x.dong(); return sua(m => { m.luat.splice(i, 1); }); } else return; ve(); };
    }; ve();
  }

  // ---- Harry ----
  function lamNgay(cau, lenh) {
    if (/^(?:lùi lại|bỏ đi|như cũ|hoàn tác|quay lại)[.!]*$/iu.test(cau.normalize('NFC').trim())) return { noi: luiMot() ? 'Mình trả lại như cũ rồi nè.' : 'Chưa có gì để bỏ cả.' }; if (!lenh && !/^(?:khi|nếu|cứ)\s/iu.test(cau)) return null;
    const r = hieuTiem(cau, t); if (!r) return null; if (!r.t) return { noi: r.noi }; const ok = ap(r.t); $('tTen').value = t.ten; return { noi: ok ? r.noi : 'Tiệm đang như vậy rồi mà.', ...(ok ? { moi: 1 } : {}) };
  }
  const goiNen = ['Thêm món sinh tố xoài', 'Thêm khách khủng long', 'Khi bán được 3 món thì bắn pháo giấy'];
  async function lamDon(d, ai, g) {
    if (g?.id === 'nen') { const n = D.dungNen({ ...docNen(d, t.loai), ten: t.mon.length ? t.ten : '' }); ap(n); chonDo = vao = -1; $('tTen').value = t.ten; return { noi: 'Tiệm mở cửa được rồi nè! Muốn đổi gì thì nhắn mình, hoặc sửa từng món ở các mục phía trên.', xong: 1, moi: 1, goi: goiNen }; }
    if (!ai) { const r = d.split(/[.\n]+/).map(s => s.replace(/^[^:]{1,20}:\s*/, '').trim()).filter(Boolean); let n = 0; for (const s of r) for (const k of [s, 'Thêm ' + s.toLowerCase()]) { const o = hieuTiem(k, t); if (o?.t && ap(o.t)) { n++; break; } } return n ? { noi: 'Mình làm theo những gì nhận ra rồi nè!', xong: 1, moi: 1 } : { noi: 'Phần này mình chưa tự làm được. Bạn thử câu ngắn như “Thêm món trà đào”, hoặc sửa tay ở các mục phía trên nhé.' }; }
    if (!chat.tiem) Object.assign(chat, await x.xemLuot()); if (!chat.tiem) throw Object.assign(new Error(chat.tay || 'Phần AI cho kiểu mở tiệm chưa bật nên mình dựng theo từ khoá thôi.'), { tay: 1 });
    const t0 = t, id = chat, r = await x.hoiAI(d, 'tiem', { tiem: tomTatTiem(t), ...(g ? { phan: g.id } : {}) }); if (chat !== id || t0.id !== t.id) return null; const m = structuredClone(t); let n = 0;
    for (const k of g?.truong || ['phong', 'mau', 'nl', 'mon', 'khach', 'do', 'ngay', 'nang', 'luat']) { const v = r.tiem?.[k]; if (Array.isArray(v) ? v.length : v && (typeof v !== 'object' || v.khach)) { m[k] = v; n++; } } const s = D.sachTiem(m); if (!s.mon.length) { s.mon = t.mon; s.nl = t.nl; } if (!s.khach.length) s.khach = t.khach; const ok = n && ap(s);
    return { ...r, tiem: undefined, noi: r.noi || 'Xong rồi nè!', xong: ok ? 1 : 0, ...(ok ? { moi: 1 } : {}) };
  }

  // ---- mở và đóng ----
  $('tiem').addEventListener('change', e => { const k = e.target.dataset.o; if (e.target.id === 'tTen') { const v = D.chu(e.target.value, 30) || 'Tiệm mới'; ap({ ...t, ten: v }); e.target.value = v; } else if (k) dat(k, e.target.value); });
  $('tThe').onclick = e => { const k = e.target.closest('button')?.dataset.t; if (!k) return; tab = k; vao = buoc = chonDo = -1; veO(); document.activeElement?.blur?.(); $('tThe').querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); };
  $('tXong').onclick = () => { if (!t.mon.length && !doi && !t.id) { dongLai(); return x.veNha(); } if (luu()) { dongLai(); x.veNha(); x.bao('Đã lưu.'); } }; $('tLui').onclick = () => { if (!luiMot()) x.bao('Chưa có gì để lùi.'); };
  $('tThu').onclick = () => { const l = D.thieu(t); if (l) return x.bao(l); doi = 1; if (luu()) x.choi('tiem', t.id); };
  const dongLai = () => { clearTimeout(hLuu); chay = 0; }; gan(); new ResizeObserver(() => { if (!$('tiem').hidden) coHinh(); }).observe($('tKhung'));
  function mo(m, hoi) {
    t = D.sachTiem(m); tab = 'lenh'; vao = buoc = chonDo = -1; lui = []; doi = 0; keo = null; x.man('tiem'); $('tTen').value = t.ten; $('tLui').disabled = true;
    chat = x.moiChat('tiem', t.mon.length ? 'Chào bạn! Mình là Harry. Muốn đổi gì cứ nhắn câu ngắn, mình làm ngay. Hoặc chọn một phần ở trên để mình cùng làm tiếp.' : 'Mình là Harry, mình cùng mở tiệm nhé!', [], t.id, () => { luu(); return t.id; }); chat.kieu = () => ({ ten: D.MAU[t.loai].ten, ta: D.MAU[t.loai].ta }); chat.goi = [...x.goiPhan(chat).slice(0, t.mon.length ? 2 : 1), ...(t.mon.length ? goiNen : [])];
    if (hoi || !t.mon.length) { const q = x.moPhan(chat, 'nen'); chat.tin[0].noi = 'Mình là Harry, mình cùng mở tiệm nhé! ' + q.noi.replace('Hay quá! ', ''); chat.goi = q.goi; } coHinh(); veO(); if (!chay) { chay = 1; requestAnimationFrame(ve); }
  }
  return { mo, co: () => t.mon.length, cat: () => { const r = t.mon.length && doi ? luu() : true; if (r) dongLai(); return r; }, get t() { return t; } };
}
