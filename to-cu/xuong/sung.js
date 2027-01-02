// Cầu nối cho game bắn súng (ban-sung/index.html): đọc map trong kho của người đang chơi, gói gọn để gửi cho bạn
// trong phòng, và tính khối chắn. Không dùng three.js để máy khách nạp cho nhẹ.
import { DO, CANH, CHE, sachDsSung, khoiCua, vatCan, SUNG } from './mon.js';
export { DO, CANH, CHE, khoiCua, vatCan, SUNG };
const chu = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e<>&"]/g, '').trim().slice(0, n);
const bam = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + s.length.toString(36); };
// k là mã theo nội dung: hai map giống hệt nhau thì cùng mã, nên máy khách đã có thì không cần gửi lại
function sach(id, ten, l) {
  const che = l?.che && Object.hasOwn(CHE, l.che) ? l.che : '';
  const m = { id: chu(id, 40), ten: chu(ten, 30) || 'Map của mình', canh: Object.hasOwn(CANH, l?.canh) ? l.canh : 'dongco', nhe: l?.nhe ? 1 : 0, che, do: sachDsSung(l?.do).ds.filter(o => !DO[o.d].che || DO[o.d].che === che) };
  m.k = bam(JSON.stringify([m.canh, m.nhe, m.do, ...(che ? [che] : [])])); return m;
}
const doc = (kho, k) => { try { return JSON.parse(kho.getItem(k) || 'null'); } catch { return null; } };
// Kho nằm ở js/ho-so.js (khoá tocu1); chưa có người chơi thì ở kho tạm của Xưởng (tocu-xuong)
export function docKho() {
  let L = [];
  try {
    const d = doc(localStorage, 'tocu1'), ho = Array.isArray(d?.ho) ? d.ho : [], id = sessionStorage.getItem('tocu-dang') ?? d?.dang, h = ho.find(x => x?.id === id);
    L = h ? h.map : doc(localStorage, 'tocu-xuong');
  } catch { /* máy không cho đọc kho */ }
  return (Array.isArray(L) ? L : []).filter(m => m?.kieu === 'sung' && m.luat).map(m => sach(m.id, m.ten, m.luat));
}
// gói gửi bạn: mỗi món là một mảng ngắn
export const goi = m => [m.k, m.ten, m.canh, m.nhe, m.do.map(o => [o.d, o.x, o.y, o.z, o.t, o.r, o.m || 0, ...(o.s || [])]), m.che];
export function moGoi(q) {
  if (!Array.isArray(q) || !/^[a-z0-9]{1,24}$/.test(q[0]) || !Array.isArray(q[4])) return null;
  const m = sach('', q[1], { canh: q[2], nhe: q[3], che: q[5], do: q[4].filter(Array.isArray).map(([d, x, y, z, t, r, c, ...s]) => ({ d, x, y, z, t, r, m: c, s })) }); m.k = q[0]; return m;
}
