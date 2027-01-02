// Game của tổ: đưa game mình làm cho cả tổ chơi, thả tim và khen. Dữ liệu nằm ở máy chủ (may-chu/src/kho-to.js).
import * as HS from './ho-so.js';
import * as MC from './may-chu.js';
import { moGame } from './kho.js';
export const KHEN = ['Vui quá!', 'Đẹp ghê!', 'Khó mà hay!', 'Sáng tạo quá!', 'Mình muốn chơi nữa!', 'Chơi cùng bạn vui hơn!'];
const TIM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15 2 11.500 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 3.500-2 7-10 13z"/></svg>';

export function dung({ $, esc, than, BANG, bao, moBang, dangMo, choiMap, biaMap, veNha }) {
  let ql = 0, L = [], cua = '', luc = 0, xem = ''; const DA = 'tocu-lay';
  const khoa = () => { const h = HS.toi(); return h?.to && MC.CO && MC.trangThai(h.id) ? h.id + h.to : ''; };
  const daLay = () => { try { return JSON.parse(localStorage.getItem(DA)) || {}; } catch { return {}; } };
  const nhan = (r, k) => { if (k !== khoa() || !r.ds) return; const cu = JSON.stringify(L); L = r.ds; ql = r.ql; if (cu !== JSON.stringify(L)) { veNha(); if (dangMo('gameto')) BANG.gameto.ve(xem); } };
  async function goi(viec, o) { const k = khoa(), r = await MC.kho(viec, { loai: 'game', ...o }); nhan(r, k); return r; }
  async function tai(gap) { const k = khoa(); if (k !== cua) { cua = k; L = []; luc = 0; } if (!k || Date.now() - luc < (gap ? 1500 : 60000)) return; luc = Date.now(); try { await goi('ds', {}); } catch { L = []; } }
  setInterval(() => { if (document.visibilityState === 'visible' && !$('nha').hidden) tai(); }, 3000);
  async function lam(b, f) { if (b.disabled) return; b.disabled = true; try { await f(); } catch (e) { bao(MC.chuLoi(e)); } finally { b.disabled = false; } }
  const bia = x => /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x.bia) ? `<img src="${x.bia}" alt="">` : '<i style="background:linear-gradient(#8fd3f4 58%,#7cc26b 58%)"></i>';
  const tim = x => `<small class="tim">${TIM}${x.tim}</small>`;
  // mỗi người giữ bản riêng để chơi và sửa, không đụng tới game gốc
  async function choi(x, moi) {
    const h = HS.toi(), da = daLay()[h.id + x.id]; if (x.cua && h.map.some(m => m.id === x.goc)) return choiMap(x.goc);
    if (!moi && da && h.map.some(m => m.id === da.map)) return choiMap(da.map);
    if (h.map.length >= 30) return bao('Kho của bạn đầy 30 game rồi. Xoá bớt một game rồi lấy về nhé.');
    const r = await goi('lay', { id: x.id }), m = HS.themMap(r.d); try { localStorage.setItem(DA, JSON.stringify({ ...daLay(), [h.id + x.id]: { map: m.id, luc: r.luc } })); } catch { /* máy không cho lưu */ } choiMap(m.id);
  }
  BANG.gameto = { ten: 'Game của tổ', cao: 1, ve(id = '') {
    xem = id; if (id === 'dua') return this.dua(); const x = L.find(y => y.id === id); $('tamTen').textContent = x ? x.ten : this.ten;
    if (!x) { than.innerHTML = `<button class="chinh rong" id="gDua">Đưa game của mình lên</button>${L.length ? `<div class="luoi" style="margin-top:14px">${L.map(y => `<button data-g="${y.id}"><span class="bia" style="width:100%">${bia(y)}</span>${esc(y.ten)}<small>${esc(y.tac)}</small>${tim(y)}</button>`).join('')}</div>` : '<p>Chưa ai đưa game lên. Bạn làm người đầu tiên nhé!</p>'}`; $('gDua').onclick = () => this.ve('dua'); than.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => this.ve(b.dataset.g); }); tai(1); return; }
    const da = daLay()[HS.toi().id + x.id], co = da && HS.toi().map.some(m => m.id === da.map);
    than.innerHTML = `<div class="bia" style="max-width:340px">${bia(x)}</div><p>${esc(x.tac)} làm game này.</p><button class="chinh rong" id="gChoi">Chơi</button>${co && x.luc > da.luc ? '<button class="rong" id="gMoi">Lấy bản mới của bạn ấy</button>' : ''}
    ${x.cua ? '' : `<div class="hang"><button id="gTim" class="tim" aria-pressed="${!!x.minh}">${TIM}${x.minh ? 'Đã thả tim' : 'Thả tim'}</button></div><h3>Khen bạn một câu</h3><div class="noi">${KHEN.map((c, i) => `<button data-k="${i}">${c}</button>`).join('')}</div>`}
    <h3>${x.tim} tim</h3>${x.khen.some(Boolean) ? `<div class="ban">${x.khen.map((n, i) => n ? `<div><span>${KHEN[i]} <em>${n} bạn khen</em></span></div>` : '').join('')}</div>` : '<p class="mo">Chưa có lời khen nào.</p>'}${x.cua || ql ? '<button class="rong" id="gBo">Gỡ khỏi tổ</button>' : ''}<button class="rong" id="gLai">Xem game khác</button>`;
    $('gChoi').onclick = e => lam(e.currentTarget, () => choi(x)); if ($('gMoi')) $('gMoi').onclick = e => lam(e.currentTarget, () => choi(x, 1)); $('gLai').onclick = () => this.ve();
    if ($('gTim')) $('gTim').onclick = e => lam(e.currentTarget, () => goi('tim', { id, on: x.minh ? 0 : 1 })); than.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => lam(b, async () => { await goi('khen', { id, k: +b.dataset.k }); bao('Đã gửi lời khen.'); }); });
    if ($('gBo')) $('gBo').onclick = e => { const b = e.currentTarget; if (!b.dataset.chac) { b.dataset.chac = 1; b.textContent = 'Bấm lần nữa để gỡ'; return; } lam(b, async () => { await goi('bo', { id }); await goi('ds', {}); bao('Đã gỡ.'); this.ve(); }); };
  }, dua() {
    $('tamTen').textContent = 'Đưa game lên tổ'; const M = HS.toi().map.filter(m => m.kieu !== 'ai-dau' && moGame(m)), len = new Set(L.filter(x => x.cua).map(x => x.goc));
    than.innerHTML = `<p>Cả tổ sẽ chơi được game này. Bạn sửa game rồi đưa lên lại thì các bạn thấy bản mới.</p><div class="ban">${M.map(m => `<div><span>${esc(m.ten)}</span><button data-m="${m.id}">${len.has(m.id) ? 'Cập nhật' : 'Đưa lên'}</button></div>`).join('') || '<p>Bạn chưa có game nào. Vào Xưởng làm một game trước nhé.</p>'}</div><button class="rong" id="gLai">Quay lại</button>`; $('gLai').onclick = () => this.ve();
    than.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => lam(b, async () => { const m = HS.toi().map.find(y => y.id === b.dataset.m); await goi('dua', { goc: m.id, ten: m.ten, bia: m.luat?.bia || '', d: { ...m, tacGia: '' } }); xem = ''; await goi('ds', {}); bao('Đã đưa ' + m.ten + ' lên tổ.'); this.ve(); }); });
  } };
  return { tai, html: () => !khoa() ? '' : `<h2>Game của tổ</h2><div class="ncua">${L.filter(x => !x.tang).slice(0, 6).map(x => `<div class="gm"><button data-gt="${x.id}"><span class="bia">${bia(x)}</span><b>${esc(x.ten)}</b><small>${esc(x.tac)}</small>${tim(x)}</button></div>`).join('')}<div class="gm"><button data-gt=""><span class="bia tao">${TIM}</span><b>${L.length ? 'Xem tất cả' : 'Đưa game lên tổ'}</b><small>chơi game bạn làm</small></button></div></div>` };
}
