// Hồ sơ người chơi lưu trên máy (localStorage). Có máy chủ thì may-chu.js chép qua lại giữa các máy.
import { sach, DO } from '../nv/doi.js';
import { kiemMap } from './map.js';
import { sachMonGhep, MON_GHEP } from '../xuong/mon.js';
const KHOA = 'tocu1';
export const TRAN_NGAY = 600; // xu nhiều nhất mỗi trò mỗi ngày
let nho = null; // dùng khi máy không cho lưu
export let luuDuoc = true;
const rid = () => [...crypto.getRandomValues(new Uint8Array(10))].map(b => (b % 36).toString(36)).join('');
const so = (v, t = 9999999) => Number.isFinite(v) ? Math.max(0, Math.min(t, Math.floor(v))) : 0;
export const tenSach = v => String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>&"\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);

export function sachHo(h) {
  if (!h || typeof h !== 'object' || !tenSach(h.ten)) return null;
  const nv = sach(h.nv), tui = [...new Set((Array.isArray(h.tui) ? h.tui : []).filter(k => typeof k === 'string' && Object.hasOwn(DO, k)))];
  const map = []; for (const m of Array.isArray(h.map) ? h.map.slice(0, 30) : []) try { map.push(kiemMap(m)); } catch { /* map hỏng thì bỏ */ }
  return { id: /^[a-z0-9]{6,14}$/.test(h.id) ? h.id : rid(), ten: tenSach(h.ten), nv, xu: so(h.xu), tui, to: /^[A-Z0-9]{8}$/.test(h.to) ? h.to : '', map, mon: (Array.isArray(h.mon) ? h.mon : []).slice(0, MON_GHEP.kho).map(sachMonGhep).filter(Boolean), gan: (Array.isArray(h.gan) ? h.gan : []).filter(x => typeof x === 'string' && /^[\w:-]{1,50}$/.test(x)).slice(0, 8),
    nhan: h.nhan && typeof h.nhan.ngay === 'string' && h.nhan.tro && typeof h.nhan.tro === 'object' ? { ngay: h.nhan.ngay, tro: Object.fromEntries(Object.entries(h.nhan.tro).slice(0, 30).map(([k, v]) => [k, so(v)])) } : { ngay: '', tro: {} } };
}
function docKho() {
  let d = nho; try { d = JSON.parse(localStorage.getItem(KHOA) || 'null') || nho; } catch { luuDuoc = false; }
  return { ho: (Array.isArray(d?.ho) ? d.ho : []).map(sachHo).filter(Boolean), dang: d?.dang || '' };
}
export const nghe = { ghi: () => {} }; // may-chu.js nghe để gửi lên mạng
function ghiKho(d) { nho = d; nghe.ghi(); try { localStorage.setItem(KHOA, JSON.stringify(d)); } catch { luuDuoc = false; } }
// mỗi thẻ trình duyệt nhớ riêng ai đang chơi
const the = { get() { try { return sessionStorage.getItem('tocu-dang'); } catch { return null; } }, set(v) { try { sessionStorage.setItem('tocu-dang', v); } catch { /* bỏ qua */ } } };
let dangId = the.get();

export const danhSach = () => docKho().ho;
export function toi() { const d = docKho(), id = dangId ?? d.dang; return d.ho.find(h => h.id === id) || null; }
export function chon(id) { const d = docKho(); dangId = id; the.set(id); d.dang = id; ghiKho(d); }
export const lay = id => docKho().ho.find(h => h.id === id) || null;
export function dat(h) { const d = docKho(), i = d.ho.findIndex(x => x.id === h.id); if (i >= 0) d.ho[i] = h; else d.ho.push(h); ghiKho(d); }
export const dung = (ten, nv) => sachHo({ id: rid(), ten, nv, xu: 100, tui: [] });
export function tao(ten, nv) { const h = dung(ten, nv); if (!h) return null; dat(h); chon(h.id); return h; }
// đọc lại trước khi ghi để hai thẻ cùng mở không đè lên nhau
export function sua(f) { const cu = toi(); if (!cu) return null; const d = docKho(), i = d.ho.findIndex(h => h.id === cu.id), r = f(d.ho[i]); ghiKho(d); return r; }
export function xoa(id) { const d = docKho(); d.ho = d.ho.filter(h => h.id !== id); if (d.dang === id) d.dang = ''; if (dangId === id) { dangId = ''; the.set(''); } ghiKho(d); }

export const co = (h, k) => DO[k] && (DO[k].xu === 0 || h.tui.includes(k));
export const mua = k => sua(h => { if (!DO[k] || co(h, k) || h.xu < DO[k].xu) return false; h.xu -= DO[k].xu; h.tui.push(k); return true; });
export const mac = nv => sua(h => { h.nv = sach(nv); });
const homNay = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
// xu chỉ vào đây, và chỉ từ việc chơi
export const thuong = (tro, n) => sua(h => { if (h.nhan.ngay !== homNay()) h.nhan = { ngay: homNay(), tro: {} }; const da = h.nhan.tro[tro] || 0, k = Math.min(so(n), TRAN_NGAY - da); if (k <= 0) return 0; h.nhan.tro[tro] = da + k; h.xu += k; return k; });

const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const maChuyen = () => 'TC1.' + b64(JSON.stringify(toi()));
export function nhapMa(v) {
  try { const s = String(v).trim(); if (!s.startsWith('TC1.') || s.length > 3e6) return null;
    const h = sachHo(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.slice(4).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))); if (!h) return null;
    const d = docKho(), i = d.ho.findIndex(x => x.id === h.id); if (i >= 0) d.ho[i] = h; else d.ho.push(h); ghiKho(d); chon(h.id); return h; } catch { return null; }
}
// kho map: map gắn với tài khoản người tạo
export const themMap = v => { const m = kiemMap(typeof v === 'string' ? JSON.parse(v) : v); return sua(h => { m.id = 'm' + rid(); m.tacGia = h.id; h.map.push(m); h.map = h.map.slice(-30); return m; }); };
// trò hoặc game tự làm vừa chơi, mới nhất đứng đầu
export const vuaChoi = x => sua(h => { h.gan = [x, ...h.gan.filter(y => y !== x)].slice(0, 8); });
export const boMap = id => sua(h => { h.map = h.map.filter(m => m.id !== id); });
