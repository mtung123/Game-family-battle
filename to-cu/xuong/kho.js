// Cất map và ải vào kho map của người đang chơi trong Tổ Cú (js/ho-so.js), nên tài khoản đi tới đâu đồ đi theo tới đó.
// Mở thẳng trò mà chưa có người chơi thì cất tạm trên máy.
import * as HS from '../js/ho-so.js';
import { kiemMap } from '../js/map.js';
import { laTiem, tuMapTiem, tiemThanhMap } from '../tiem/du-lieu.js';
import { laMapDau, laMapSung, laMapChoi, laAi, tuMap, tuMapAi, thanhMap, aiThanhMap } from './do.js';
const TAM = 'tocu-xuong', DAY = 30;
const docTam = () => { try { return (JSON.parse(localStorage.getItem(TAM) || '[]') || []).flatMap(m => { try { return [kiemMap(m)]; } catch { return []; } }); } catch { return []; } };
const ghiTam = L => { try { localStorage.setItem(TAM, JSON.stringify(L)); return true; } catch { return false; } };
const rid = () => 'm' + [...crypto.getRandomValues(new Uint8Array(10))].map(b => (b % 36).toString(36)).join('');
export const tatCa = () => HS.toi()?.map || docTam();
export const mapDau = () => tatCa().filter(laMapDau).map(tuMap);
export const mapSung = () => tatCa().filter(laMapSung).map(tuMap);
export const mapChoi = () => tatCa().filter(laMapChoi).map(tuMap);
export const mapTiem = () => tatCa().filter(laTiem).map(tuMapTiem);
export const ai = () => tatCa().filter(laAi).map(tuMapAi);
// ghi đè nếu đã có mã, không thì thêm mới. Trả về mã, hoặc '' nếu kho đầy
function cat(m) {
  const h = HS.toi(), L = h ? h.map : docTam(), cu = L.findIndex(x => x.id === m.id);
  if (cu < 0) { if (L.length >= DAY) return ''; m.id = rid(); }
  if (h) { m.tacGia = h.id; HS.sua(x => { const i = x.map.findIndex(y => y.id === m.id); if (i >= 0) x.map[i] = m; else x.map.push(m); }); }
  else { if (cu >= 0) L[cu] = m; else L.push(m); if (!ghiTam(L)) return ''; }
  return tatCa().some(x => x.id === m.id) ? m.id : '';
}
export const catMap = b => cat(thanhMap(b));
export const catAi = a => cat(aiThanhMap(a));
export const catTiem = t => cat(tiemThanhMap(t));
export const bo = id => { if (HS.toi()) HS.boMap(id); else ghiTam(docTam().filter(m => m.id !== id)); };

// ---- mã gửi bạn: một map, hoặc một ải kèm các map nó dùng ----
const nen = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const mo = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export const maMap = b => 'TCX1.' + nen(JSON.stringify({ map: [{ ...b, bia: '', ...(b.kieu === 'choi' || b.kieu === 'tiem' ? { tu: b.tu || HS.toi()?.ten || 'bạn' } : {}) }] }));
export const maAi = a => 'TCX1.' + nen(JSON.stringify({ ai: { ...a, bia: '' }, map: mapDau().filter(m => a.chang.some(c => c.san === m.id)).map(m => ({ ...m, bia: '' })) }));
export function nhapMa(v) {
  const s = String(v).replace(/\s+/g, ''); if (!s.startsWith('TCX1.') || s.length > 400000) throw new Error('mã');
  const g = JSON.parse(mo(s.slice(5))), doi = {}; let n = 0;
  const L = (Array.isArray(g.map) ? g.map : []).slice(0, 10); if (tatCa().length + L.length + (g.ai ? 1 : 0) > DAY) throw new Error('đầy');
  for (const b of L) { const m = (b?.kieu === 'tiem' ? tiemThanhMap : thanhMap)({ ...b, id: '' }), id = cat(m); if (!id) throw new Error('đầy'); doi[b.id] = id; n++; }
  if (g.ai) { const a = tuMapAi(aiThanhMap({ ...g.ai, id: '' })); for (const c of a.chang) if (doi[c.san]) c.san = doi[c.san]; if (!catAi(a)) throw new Error('đầy'); return a.ten; }
  if (!n) throw new Error('mã'); return L[0].ten;
}
