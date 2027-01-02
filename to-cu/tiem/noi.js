// Hiểu câu tiếng Việt đơn giản về tiệm, chạy ngay trên máy nên miễn phí. Câu nào không hiểu thì trả null để ghi vào đơn cho AI.
import { MAU, KHACH, KHACH_MAU, PHONG, DO, DANG, TOI, KHO, sachTiem, sachThe, cauThe, chu, giong } from './du-lieu.js';
const thuong = s => s.normalize('NFC').toLocaleLowerCase('vi').replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim(), hoa = s => s.charAt(0).toLocaleUpperCase('vi') + s.slice(1);
const co = (s, k) => (' ' + s.replace(/[.,!?;:]/g, ' ') + ' ').replace(/\s+/g, ' ').includes(' ' + k + ' '), tim = (s, L) => L.find(([k]) => co(s, k))?.[1];
const SO = { một: 1, hai: 2, ba: 3, bốn: 4, năm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9, mười: 10 }, so = s => { const m = /\d+/.exec(s); if (m) return +m[0]; const k = Object.keys(SO).find(k => co(s, k)); return k ? SO[k] : 0; };
// từ khoá dài đứng trước
const MAU_TU = [['việt quất', '#4a5fc1'], ['sô-cô-la', '#6b3a1f'], ['sô cô la', '#6b3a1f'], ['socola', '#6b3a1f'], ['ca cao', '#6b3a1f'], ['trà xanh', '#9ccc65'], ['matcha', '#9ccc65'], ['bạc hà', '#a8e6cf'], ['oải hương', '#9775fa'], ['xanh dương', '#4dabf7'], ['xanh biển', '#4dabf7'], ['xanh lá', '#51cf66'], ['phô mai', '#ffd43b'], ['dâu', '#ff6b8b'], ['đỏ', '#e03131'], ['cà chua', '#e03131'], ['hồng', '#ff8fb1'], ['cam', '#ff922b'], ['đào', '#ffab6b'], ['cà rốt', '#ff922b'], ['vàng', '#ffd43b'], ['chuối', '#ffe066'], ['xoài', '#ffc145'], ['dứa', '#ffe066'], ['chanh', '#d8e84a'], ['nho', '#7048e8'], ['tím', '#9c36b5'], ['khoai môn', '#b197fc'], ['cà phê', '#5c3a21'], ['nâu', '#8a5a34'], ['đen', '#3b2b25'], ['trắng', '#fffaf0'], ['dừa', '#fffdf6'], ['sữa', '#fffaf0'], ['vani', '#fff3cf'], ['kiwi', '#8fd16a'], ['dưa', '#8fd16a'], ['xanh', '#51cf66'], ['caramen', '#c77f3a']];
const HINH_TU = [['viên kem', 'vienkem'], ['kem', 'kem'], ['sốt', 'sot'], ['mứt', 'sot'], ['nước', 'sot'], ['trà', 'sot'], ['sữa', 'sot'], ['dầu tắm', 'binh'], ['sữa tắm', 'binh'], ['trân châu', 'vien'], ['bi', 'vien'], ['thạch', 'khoi'], ['phô mai', 'khoi'], ['đậu hũ', 'khoi'], ['trứng', 'trung'], ['bột', 'bot'], ['đường', 'bot'], ['cốm', 'hat'], ['vừng', 'hat'], ['hoa', 'hoa'], ['lá', 'la'], ['rau', 'la'], ['hành', 'la'], ['nơ', 'no'], ['mũ', 'mu'], ['nón', 'mu'], ['sao', 'sao'], ['trái tim', 'tim'], ['bánh quy', 'banh'], ['bánh quế', 'thanh'], ['que', 'thanh'], ['nến', 'thanh'], ['bún', 'thanh'], ['mì', 'thanh'], ['ớt', 'thanh'], ['cà rốt', 'thanh'], ['thịt', 'lat'], ['xúc xích', 'lat'], ['chả', 'lat'], ['tôm', 'lat'], ['nấm', 'lat'], ['chanh', 'lat'], ['cam', 'lat'], ['dưa', 'lat'], ['chuối', 'lat'], ['kiwi', 'lat'], ['cà chua', 'lat'], ['dâu', 'dau'], ['táo', 'qua'], ['nho', 'qua'], ['đào', 'qua'], ['anh đào', 'qua'], ['việt quất', 'qua'], ['xoài', 'qua'], ['dứa', 'khoi'], ['hạt', 'khoi'], ['kẹo', 'sao'], ['sô-cô-la', 'khoi'], ['socola', 'khoi']];
const DANG_TU = [['trà', 'ly'], ['nước', 'ly'], ['sinh tố', 'ly'], ['sữa', 'ly'], ['cà phê', 'ly'], ['ốc quế', 'oc'], ['bánh mì', 'kep'], ['bánh kẹp', 'kep'], ['burger', 'kep'], ['hamburger', 'kep'], ['sandwich', 'kep'], ['pizza', 'dia'], ['bánh xèo', 'dia'], ['bánh quy', 'dia'], ['phở', 'to'], ['bún', 'to'], ['mì', 'to'], ['cháo', 'to'], ['chè', 'to'], ['cơm', 'to'], ['lẩu', 'to'], ['súp', 'to'], ['bó hoa', 'bo'], ['hoa', 'bo'], ['mèo', 'meo'], ['chó', 'cho'], ['cún', 'cho'], ['thỏ', 'tho'], ['kem', 'oc'], ['bánh', 'banh']];
export const nlTu = ten => ({ ten: hoa(chu(ten, 20)), hinh: tim(thuong(ten), HINH_TU) || 'qua', mau: tim(thuong(ten), MAU_TU) || '#ffa8a8' });
const TAT_MON = Object.values(MAU).flatMap(g => g.mon.map(m => ({ m, nl: g.nl })));
const chung = (a, b) => { const A = new Set(thuong(a).split(' ')); return thuong(b).split(' ').filter(w => A.has(w)).length; };
// món mới theo tên: chép cách làm của món gần giống nhất, mang theo nguyên liệu còn thiếu
export function themMon(t, ten) {
  ten = hoa(chu(ten, 24)); if (!ten || t.mon.length >= TOI.mon) return null; const s = thuong(ten), dang = tim(s, DANG_TU);
  const U = [...t.mon.map(m => ({ m, nl: t.nl, x: 0.5 })), ...TAT_MON.map(o => ({ ...o, x: 0 }))].map(o => ({ ...o, d: chung(ten, o.m.ten) * 2 + (dang && o.m.dang === dang ? 3 : 0) + o.x })).sort((a, b) => b.d - a.d)[0], m = structuredClone(U.m), nl = structuredClone(t.nl), mau = tim(s, MAU_TU);
  const them = k => { const x = U.nl.find(y => giong(y.ten, k)); if (x && !nl.some(y => giong(y.ten, k)) && nl.length < TOI.nl) nl.push({ ...x }); }; for (const b of m.buoc) b.L.forEach(them);
  if (mau) { m.mau = mau; const rot = m.buoc.find(b => b.viec === 'rot'); if (rot) { if (!nl.some(y => giong(y.ten, ten)) && nl.length < TOI.nl) nl.push({ ten: ten.slice(0, 20).trim(), hinh: 'sot', mau }); rot.L = [nl.find(y => giong(y.ten, ten.slice(0, 20).trim()))?.ten || rot.L[0]]; rot.ten = ('Rót ' + thuong(ten)).slice(0, 24); } }
  m.ten = ten; if (dang) m.dang = dang; let n = 2; while (t.mon.some(y => giong(y.ten, m.ten))) m.ten = `${ten.slice(0, 21)} ${n++}`; return sachTiem({ ...t, nl, mon: [...t.mon, m] });
}
export function themNl(t, x) { // thêm vào kho, rồi vào bước chọn hoặc trang trí hợp nhất của mỗi món
  if (t.nl.length >= TOI.nl || t.nl.some(y => giong(y.ten, x.ten))) return null; const nl = [...t.nl, x], loai = k => t.nl.find(y => y.ten === k)?.hinh; let n = 0;
  const mon = t.mon.map(m => { const B = m.buoc.map((b, i) => ({ i, b, d: /^(chon|rai)$/.test(b.viec) && b.L.length < TOI.L ? b.L.filter(k => loai(k) === x.hinh).length * 3 + (b.viec === 'rai' ? 1.5 : 1) : 0 })).filter(o => o.d).sort((p, q) => q.d - p.d)[0]; if (!B) return m; n++; return { ...m, buoc: m.buoc.map((b, i) => i === B.i ? { ...b, L: [...b.L, x.ten] } : b) }; });
  return { t: sachTiem({ ...t, nl, mon }), n };
}
export function themDo(t, d, n = 1) { // đặt đồ vào chỗ thoáng nhất
  const L = t.do.slice(), k = DO[d].dat, Y = { tuong: [0.16, 0.24, 0.34, 0.44], tran: [0], san: [0.62, 0.68] }[k]; let da = 0;
  while (da < n && L.length < TOI.do) { let tot = null; for (let x = 0.07; x < 0.95; x += 0.06) for (const y of Y) { if (k === 'tuong' && x > 0.3 && x < 0.7 && y > 0.12) continue; const g = Math.min(...L.map(o => Math.hypot(o.x - x, (o.y - y) * 0.9)), 0.5) - Math.abs(x - 0.5) * 0.05 * (k === 'san' ? -1 : 1); if (!tot || g > tot.g) tot = { g, x, y }; } L.push({ d, x: +tot.x.toFixed(2), y: tot.y, t: 1, m: '' }); da++; }
  return da ? sachTiem({ ...t, do: L }) : null;
}
const LOAI_KHACH = [['mèo', 'meo'], ['chó', 'cho'], ['cún', 'cho'], ['thỏ', 'tho'], ['gấu', 'gau'], ['ếch', 'ech'], ['cú', 'cu'], ['rô-bốt', 'robot'], ['rô bốt', 'robot'], ['robot', 'robot'], ['người máy', 'robot'], ['ma', 'ma'], ['khủng long', 'long'], ['bạn nhỏ', 'nguoi'], ['người', 'nguoi'], ['bạn', 'nguoi']];
const khachMoi = h => { const [ten, hinh, mau, tinh, loi] = Object.values(KHACH_MAU).flat().find(k => k[1] === h); return { ten, hinh, mau, tinh, loi }; };
const TEN_DO = [...Object.entries(DO).map(([k, d]) => [thuong(d.ten), k]), ['bóng bay', 'bong'], ['bể cá', 'beca'], ['cây', 'cay'], ['gấu bông', 'gau'], ['đèn', 'den'], ['cờ', 'co'], ['piano', 'dan'], ['đàn', 'dan'], ['ghế', 'ghe'], ['kệ', 'ke'], ['bảng', 'bang']].sort((a, b) => b[0].length - a[0].length);
const PHONG_TU = [...Object.entries(PHONG).map(([k, p]) => [thuong(p.ten), k]), ['hồng', 'hong'], ['bạc hà', 'xanh'], ['xanh lá', 'xanh'], ['gỗ', 'go'], ['biển', 'bien'], ['xanh dương', 'bien'], ['đêm', 'dem'], ['tím', 'dem'], ['sao', 'dem'], ['vàng', 'vang'], ['nắng', 'vang'], ['xanh', 'xanh']];
// “Khi … thì …” thành thẻ của tiệm: null nếu không phải câu luật, [] nếu chưa hiểu
export function docThe(cau, t) {
  const g = /^(?:khi|nếu|cứ|hễ|mỗi khi)\s+(.+?)[,\s]+(?:thì|là)\s+(.+?)[.!]*$/iu.exec(cau.normalize('NFC').replace(/\s+/g, ' ').trim()); if (!g) return null; const a = thuong(g[1]), b = thuong(g[2]), m = t.mon.find(x => a.includes(thuong(x.ten)));
  const r = /bỏ đi|bỏ về|giận/.test(a) ? { khi: 'di' } : /liền|liên tiếp/.test(a) ? { khi: 'lien', n: so(a) || 3 } : /mở cửa|đầu ngày|ngày mới|bắt đầu/.test(a) ? { khi: 'ngay' } : m ? { khi: 'mon', d: m.ten } : /(bán|làm|phục vụ)/.test(a) && so(a) ? { khi: 'ban', n: so(a) } : /hài lòng|vui|3 sao|ba sao|khen|ngon/.test(a) ? { khi: 'khen' } : /bán/.test(a) ? { khi: 'ban', n: 1 } : null;
  const c = /(?:hiện|nói|ghi)(?: ra)?(?: chữ| câu)?\s+[“"]?(.+?)[”"]?$/iu.exec(g[2].replace(/[.!]+$/, '')), q = c ? { thi: 'chu', chu: hoa(c[1]) } : /gấp đôi|x2/.test(b) ? { thi: 'doi', tn: so(b.replace(/gấp đôi/, '')) || 20 } : /pháo|kim tuyến|hoa giấy/.test(b) ? { thi: 'phao' } : /khách/.test(b) && /vui|chờ|đợi/.test(b) ? { thi: 'cho' } : /khách/.test(b) ? { thi: 'them', tn: so(b) || 1 } : /thưởng|đồng|tiền|xu/.test(b) ? { thi: 'tien', tn: so(b) || 10 } : null;
  const k = r && q && sachThe({ ...r, ...q }); return k ? [k] : [];
}
// trả { t, noi } hoặc { noi } hoặc null
export function hieuTiem(cau, t) {
  const s = thuong(cau).replace(/^harry ơi[, ]*/, '').replace(/[.!]+$/, ''), luat = docThe(cau, t);
  if (luat) return luat.length ? t.luat.length >= TOI.luat ? { noi: `Tiệm có đủ ${TOI.luat} thẻ luật rồi. Bỏ bớt một thẻ nhé.` } : { t: { ...t, luat: [...t.luat, ...luat] }, noi: `Ghép xong thẻ luật: ${cauThe(luat[0])}.` } : { noi: 'Câu luật này mình chưa ghép được. Thử “Khi bán được 3 món thì bắn pháo giấy” nhé.' };
  const ten = /^(?:đổi |đặt )?tên tiệm (?:thành |là )?(.+)$/.exec(s) || /^tiệm tên (?:là )?(.+)$/.exec(s); if (ten) { const v = hoa(chu(cau.normalize('NFC').trim().replace(/[.!]+$/, '').slice(-ten[1].length), 30)); return { t: { ...t, ten: v }, noi: `Tiệm tên là ${v} rồi nhé!` }; }
  const gia = /(?:đổi giá |giá )?(.+?)(?: giá| thành| lên| xuống| còn| bán)+\s+(\d+)(?: đồng| xu)?$/.exec(s), mg = gia && t.mon.find(m => thuong(gia[1]).includes(thuong(m.ten))); if (mg) return { t: sachTiem({ ...t, mon: t.mon.map(m => m === mg ? { ...m, gia: +gia[2] } : m) }), noi: `${mg.ten} giá ${Math.min(200, Math.max(1, +gia[2]))} đồng rồi nhé.` };
  const ng = /(\d+|\p{L}+) ngày/u.exec(s), kh = /(?:mỗi ngày|ngày đầu)(?: có)? (\d+|\p{L}+) khách/u.exec(s); if (kh && so(kh[1])) return { t: sachTiem({ ...t, ngay: { ...t.ngay, khach: so(kh[1]) } }), noi: `Ngày đầu có ${Math.min(12, Math.max(2, so(kh[1])))} khách nhé.` }; if (ng && so(ng[1]) && !/thêm|món/.test(s)) return { t: sachTiem({ ...t, ngay: { ...t.ngay, so: so(ng[1]) } }), noi: `Tiệm mở trong ${Math.min(30, so(ng[1]))} ngày nhé.` };
  const kk = /^(?:cho |làm |đổi )?(?:tiệm |game |thành )*(dễ|vừa|khó)(?: hơn| thôi| lên)?$/.exec(s); if (kk) { const k = ['dễ', 'vừa', 'khó'].indexOf(kk[1]); return { t: { ...t, ngay: { ...t.ngay, kho: k } }, noi: `Mình đổi sang mức ${KHO[k]} rồi.` }; }
  const xo = /^(?:xoá|xóa|bỏ) (?:hết )?(?:món |khách |nguyên liệu )?(.+)$/.exec(s); if (xo) {
    const k = xo[1].trim(), m = t.mon.find(x => thuong(x.ten) === k), n = t.nl.find(x => thuong(x.ten) === k), h = t.khach.find(x => thuong(x.ten) === k), d = tim(k, TEN_DO);
    if (m) return t.mon.length < 2 ? { noi: 'Đây là món duy nhất của tiệm. Thêm món khác rồi hãy bỏ nhé.' } : { t: sachTiem({ ...t, mon: t.mon.filter(x => x !== m) }), noi: `Mình bỏ món ${m.ten} rồi.` };
    if (n) { const x = sachTiem({ ...t, nl: t.nl.filter(y => y !== n) }); return x.mon.length ? { t: x, noi: `Mình bỏ ${n.ten} khỏi kho rồi.` } : { noi: 'Món duy nhất của tiệm cần thứ này nên mình giữ lại nhé.' }; }
    if (h) return t.khach.length < 2 ? { noi: 'Tiệm còn mỗi khách này thôi nên mình giữ lại nhé.' } : { t: { ...t, khach: t.khach.filter(x => x !== h) }, noi: `${h.ten} không tới nữa.` }; if (d && t.do.some(o => o.d === d)) return { t: { ...t, do: t.do.filter(o => o.d !== d) }, noi: `Mình dọn ${thuong(DO[d].ten)} đi rồi.` }; return null;
  }
  const th = /^(?:cho )?thêm (.+)$/.exec(s); if (th) {
    const k = th[1], goc = chu(cau.normalize('NFC').trim().replace(/[.!]+$/, '').slice(-k.length), 60), mo = /^(?:một |\d+ )?món (?:mới )?(?:là |tên )?(.+)$/.exec(k), nl = /^(?:một |\d+ )?nguyên liệu (?:là )?(.+)$/.exec(k), kx = /^(?:một |\d+ )?(?:vị )?khách (?:là )?(.+)$/.exec(k);
    if (mo) { const x = themMon(t, goc.slice(-mo[1].length)); return x ? { t: x, noi: `Có món ${x.mon.at(-1).ten} rồi nè! Bạn mở mục Món để đổi cách làm.` } : { noi: `Tiệm có đủ ${TOI.mon} món rồi.` }; }
    if (kx) { const h = tim(kx[1], LOAI_KHACH); if (!h) return null; if (t.khach.length >= TOI.khach) return { noi: `Tiệm có đủ ${TOI.khach} kiểu khách rồi.` }; const x = khachMoi(h); return { t: sachTiem({ ...t, khach: [...t.khach, x] }), noi: `${x.ten} sẽ ghé tiệm đó!` }; }
    const d = !nl && tim(k, TEN_DO); if (d && !/^(?:hoa|cốt)$/.test(k)) { const x = themDo(t, d, Math.min(6, so(k) || 1)); return x ? { t: x, noi: `Mình đặt ${thuong(DO[d].ten)} vào tiệm rồi. Bạn kéo đi chỗ khác cũng được.`, tab: 'trangtri' } : { noi: 'Tiệm đầy đồ trang trí rồi.' }; }
    const ten1 = nl ? goc.slice(-nl[1].length) : goc; if (!nl && (TAT_MON.some(o => thuong(o.m.ten) === k) || /^(?:pizza|phở|bún|bánh mì|bánh kem|trà|sinh tố|cháo|chè|burger|sandwich)/.test(k))) { const x = themMon(t, ten1); if (x) return { t: x, noi: `Có món ${x.mon.at(-1).ten} rồi nè! Bạn mở mục Món để đổi cách làm.` }; }
    if (nl || tim(k, HINH_TU) && k.split(' ').length <= 4 && !/,| và /.test(k)) { const x = nlTu(ten1); if (t.nl.some(y => giong(y.ten, x.ten))) return { noi: `${x.ten} có trong kho rồi mà.` }; const r = themNl(t, x); return r ? { t: r.t, noi: r.n ? `Có thêm ${x.ten}, mình cho vào ${r.n} món rồi nhé.` : `${x.ten} vào kho rồi. Bạn thêm vào món trong mục Món nhé.` } : { noi: `Kho có đủ ${TOI.nl} nguyên liệu rồi.` }; }
    return null;
  }
  if (/(tiệm|phòng|tường|quán)/.test(s) && /(màu|đổi|sang|kiểu|sơn)/.test(s)) { const p = tim(s, PHONG_TU); if (p) return { t: { ...t, phong: p }, noi: `Tiệm đổi sang kiểu ${PHONG[p].ten} rồi, đẹp chưa!` }; }
  const kl = /^khách (?:là|toàn|gồm) (.+)$/.exec(s); if (kl) { const L = [...new Set(LOAI_KHACH.filter(([k]) => co(kl[1].replace(/ và |,/g, ' , '), k)).map(x => x[1]))]; if (L.length) return { t: sachTiem({ ...t, khach: L.map(khachMoi) }), noi: `Khách của tiệm giờ là ${L.map(h => KHACH[h].toLowerCase()).join(', ')}.` }; }
  return null;
}
// đơn nền thành các nút chọn của dungNen
export function docNen(don, loai) {
  const s = thuong(don), L = Object.entries(MAU).find(([, g]) => s.includes(thuong(g.ten)))?.[0] || loai, kh = /khách: ([^.]+)/.exec(s)?.[1] || s;
  return { loai: L, phong: tim((/tiệm: ([^.]+)/.exec(s)?.[1] || ''), PHONG_TU), khach: /rô|ma,|khủng|bóng ma/.test(kh) ? 'la' : /bạn bè|hàng xóm|người/.test(kh) ? 'nguoi' : 'thu', kho: /siêu khó|độ khó: khó|thật khó/.test(s) ? 2 : /độ khó: vừa/.test(s) ? 1 : 0, ngay: +(/(\d+) ngày/.exec(s)?.[1]) || 5 };
}
export const tomTatTiem = t => { const { id, bia, kieu, ...r } = t; return r; };
export { DANG };
