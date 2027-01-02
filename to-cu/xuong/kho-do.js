// Màn "Đồ tự ghép" trong Xưởng: đồ của mình và kho của tổ. Dữ liệu nằm ở mon-ghep.js, đây chỉ là giao diện.
// A là những thứ xuong.js cho mượn: { mo, dong, bao, esc, $, them(món), anh([món...]), con(), veThe() }
import * as G from './mon-ghep.js';
const ANH = new Map(); // ảnh nhỏ theo nội dung món
const veAnh = (L, A) => { const k = m => JSON.stringify(m.do), moi = L.filter(m => !ANH.has(k(m))); if (moi.length) A.anh(moi.map(m => m.do)).forEach((u, i) => ANH.set(k(moi[i]), u)); return L.map(m => ANH.get(k(m)) || ''); };
const khongDau = s => String(s).normalize('NFC').toLowerCase().trim();
// "thêm nhà ma" mà nhà ma là món mình đã ghép
export function monTheoTen(cau) { const m = /^(?:harry ơi[, ]*)?(?:thêm|đặt|cho|xây)\s+(?:(?:một|1|cái|con|chiếc|món)\s+)*(.+?)(?:\s+(?:đi|nhé|nha|nào|vào|vào map))*[.!]*$/u.exec(khongDau(cau)); return m && G.tatCa().find(x => khongDau(x.ten) === m[1]) || null; }
let dang = 'minh', cuaTo = null;
export async function moKhoDo(o, A) {
  const nut = (k, t) => `<button data-kho="${k}" aria-pressed="${k === dang}">${t}</button>`, khung = h => { o.innerHTML = `<div class="kd">${nut('minh', 'Của mình')}${nut('to', 'Kho của tổ')}<button data-nhan>Nhập mã</button></div>${h}`; };
  const the = L => { const anh = dang === 'to' ? L.map(m => /^data:image\/(webp|png|jpeg);base64,[\w+/=]+$/.test(m.bia) ? m.bia : '') : veAnh(L, A); return `<div class="luoi">${L.map((m, i) => `<div class="monghep"><button data-i="${i}"><img alt="" src="${anh[i]}">${A.esc(m.ten)}${dang === 'to' && m.tac ? `<small>${A.esc(m.tac)} ${!m.tang ? 'làm' : m.cua ? 'đã tặng đi' : 'tặng bạn'}</small>` : ''}</button><button data-them="${i}" aria-label="Thêm lựa chọn cho ${A.esc(m.ten)}">⋯</button></div>`).join('')}</div>`; };
  let L = [];
  o.onclick = e => { const d = e.target.closest('button')?.dataset; if (!d || !A.con()) return; if (d.kho) { dang = d.kho; cuaTo = null; moKhoDo(o, A); } else if ('nhan' in d) nhapMon(A); else if (d.i) dang === 'to' ? layVe(L[d.i], A, 1) : A.them(L[d.i]); else if (d.them) chiTiet(L[d.them], A); };
  if (dang === 'minh') { L = G.tatCa(); return khung(L.length ? the(L) : '<p>Chưa có món nào. Chạm vào một món trên map, bấm Ghép với món khác, chọn thêm vài món nữa rồi Lưu thành món.</p>'); }
  if (!cuaTo) { khung('<p>Đang mở kho của tổ…</p>'); try { cuaTo = await G.xemTo(); } catch (e) { if (A.con() && dang === 'to') khung(`<p>${A.esc(e.message)}</p>`); return; } if (!A.con() || dang !== 'to') return; }
  L = cuaTo; khung(L.length ? the(L) : '<p>Kho của tổ chưa có món nào. Vào Của mình, bấm ⋯ ở một món rồi chọn Đưa vào kho của tổ.</p>');
}
export function luuMon(M, A) {
  if (M.length > 40) return A.bao('Một món ghép có nhiều nhất 40 phần. Bớt vài phần rồi lưu nhé.');
  const day = () => A.bao('Đồ của mình đã đủ 40 món. Xoá bớt rồi lưu lại nhé.'); if (G.tatCa().length >= G.TOI_DA) return day();
  A.mo(`<h2>Lưu thành món mới</h2><label for="oTen">Đặt tên cho món này</label><input id="oTen" maxlength="24" autocomplete="off" placeholder="Ví dụ: Nhà trên cây"><button class="chinh" id="oLuu">Lưu</button><button class="phu" data-dong>Thôi</button>`);
  A.$('oLuu').onclick = () => { const m = G.gom(M, A.$('oTen').value.trim() || 'Món tự ghép'); if (!m) { A.dong(); return A.bao('Chỗ xuất phát và cúp thì không ghép được.'); } if (!G.cat(m)) return day(); A.dong(); dang = 'minh'; A.veThe(); A.bao(`Đã lưu ${m.ten} vào Đồ tự ghép.`); };
}
// món trong kho của tổ chỉ có tên và ảnh, bấm vào mới tải đủ
async function layVe(x, A, dat) { try { const m = await G.layTo(x.id); if (dat) A.them(m); else A.bao(G.cat(m) ? `Đã lấy ${m.ten}. Bạn sửa thoải mái, món gốc vẫn y nguyên.` : 'Đồ của mình đã đầy. Xoá bớt rồi lấy nhé.'); } catch (e) { A.bao(e.message); } }
// ảnh bìa nhỏ gửi kèm khi đưa món vào kho của tổ
const thuNho = u => new Promise(ok => { const i = new Image(); i.onerror = () => ok(''); i.onload = () => { const C = document.createElement('canvas'); C.width = C.height = 120; const g = C.getContext('2d'); g.fillStyle = '#e9f3ea'; g.fillRect(0, 0, 120, 120); g.drawImage(i, 0, 0, 120, 120); const v = C.toDataURL('image/webp', .6); ok(v.length < 9000 ? v : C.toDataURL('image/jpeg', .4)); }; i.src = u; });
function chiTiet(m, A) {
  const minh = dang === 'minh', [anh] = minh ? veAnh([m], A) : [A.esc(m.bia || '')];
  A.mo(`<h2>${A.esc(m.ten)}</h2><p style="text-align:center"><img alt="" src="${anh}" width="120" height="120"></p>${m.tac ? `<p class="mo">${A.esc(m.tac)} làm${m.do ? `, ${m.do.length} phần` : ''}</p>` : ''}<button class="chinh" data-v="dat">Đặt vào map</button>${minh ? '<button class="phu" data-v="to">Đưa vào kho của tổ</button><button class="phu" data-v="tang">Tặng bạn trong tổ</button><button class="phu" data-v="gui">Gửi bằng link hoặc mã</button><button class="phu" data-v="ten">Đổi tên</button><button class="phu" data-v="xoa">Xoá</button>' : `<button class="phu" data-v="lay">Lấy về đồ của mình</button>${m.cua || m.tang ? `<button class="phu" data-v="bo">${m.tang && !m.cua ? 'Cất quà đi' : 'Bỏ khỏi kho của tổ'}</button>` : ''}`}<button class="phu" data-dong>Đóng</button>`);
  let chac = 0; A.$('bang').firstElementChild.onclick = async e => {
    const t = e.target.closest('[data-v]'), v = t?.dataset.v; if (!v) return;
    if (v === 'dat') { A.dong(); minh ? A.them(m) : layVe(m, A, 1); } else if (v === 'lay') { A.dong(); layVe(m, A); }
    else if (v === 'xoa') { if (!chac) { chac = 1; t.textContent = 'Xoá thật?'; return; } G.bo(m.id); A.dong(); A.veThe(); }
    else if (v === 'ten') { A.mo(`<h2>Đổi tên</h2><input id="oTen" maxlength="24" autocomplete="off" aria-label="Tên món" value="${A.esc(m.ten)}"><button class="chinh" id="oLuu">Lưu</button><button class="phu" data-dong>Thôi</button>`); A.$('oLuu').onclick = () => { const ten = A.$('oTen').value.trim(); if (ten) G.cat({ ...m, ten }); A.dong(); A.veThe(); }; }
    else if (v === 'gui') guiMon(m, A); else if (v === 'tang') tangMon(m, A, anh);
    else { t.disabled = true; try { if (v === 'to') { await G.duaTo(m, await thuNho(anh)); A.bao('Cả tổ dùng được món này rồi!'); } else { await G.boTo(m.id); A.bao(m.tang && !m.cua ? 'Đã cất quà đi.' : 'Đã bỏ khỏi kho của tổ.'); } cuaTo = null; A.dong(); A.veThe(); } catch (x) { t.disabled = false; A.bao(x.message); } }
  };
}
function tangMon(m, A, anh) {
  A.mo(`<h2>Tặng ${A.esc(m.ten)}</h2><label for="oBan">Biệt danh của bạn trong tổ</label><input id="oBan" maxlength="14" autocomplete="off"><p>Bạn ấy thấy quà trong Kho của tổ. Món của mình vẫn còn nguyên.</p><button class="chinh" id="oTang">Tặng</button><button class="phu" data-dong>Thôi</button>`); A.$('oBan').focus();
  A.$('oTang').onclick = async () => { const cho = A.$('oBan').value.trim(), n = A.$('oTang'); if (!cho) return A.bao('Ghi biệt danh của bạn nhé.'); n.disabled = true; try { await G.tangBan(m, await thuNho(anh), cho); cuaTo = null; A.dong(); A.bao(`Đã tặng ${m.ten} cho ${cho}!`); } catch (x) { n.disabled = false; A.bao(x.message); } };
}
async function guiMon(m, A) {
  const ma = await G.maMon(m), link = location.origin + location.pathname + '#mon-' + ma;
  A.mo(`<h2>Gửi ${A.esc(m.ten)}</h2><p>Bạn mở link là thấy món này và lấy về được. Bạn có bản riêng, sửa không ảnh hưởng món của mình.</p><button class="chinh" id="oLink">${navigator.share ? 'Gửi link' : 'Chép link'}</button><button class="phu" id="oChep">Chép mã</button><button class="phu" data-dong>Đóng</button><textarea id="oMa" readonly aria-label="Mã của món" style="margin-top:10px">${ma}</textarea>`);
  const chep = async (s, t) => { try { await navigator.clipboard.writeText(s); A.bao(t); A.dong(); } catch { A.$('oMa').value = s; A.$('oMa').select(); A.bao('Bấm giữ vào ô dưới để chép nhé.'); } };
  A.$('oChep').onclick = () => chep(ma, 'Đã chép mã. Bạn của bạn vào Đồ tự ghép, bấm Nhập mã rồi dán vào.'); A.$('oLink').onclick = async () => { if (navigator.share) try { await navigator.share({ title: m.ten, url: link }); return A.dong(); } catch (e) { if (e.name === 'AbortError') return; } chep(link, 'Đã chép link.'); };
}
function nhapMon(A) {
  A.mo('<h2>Nhập mã món</h2><textarea id="oMa" aria-label="Mã hoặc link của món" placeholder="Dán mã hoặc link bạn gửi"></textarea><button class="chinh" id="oLay">Xem món</button><button class="phu" data-dong>Đóng</button>');
  A.$('oLay').onclick = () => nhanMon(A.$('oMa').value, A);
}
export async function nhanMon(v, A) { // mở mã hoặc link: cho xem rồi mới lấy
  let m; try { m = await G.docMa(v); } catch { return A.bao('Mã này không đọc được. Chép lại đủ cả mã nhé.'); } const [anh] = A.con() ? veAnh([m], A) : [''];
  A.mo(`<h2>${A.esc(m.ten)}</h2>${anh ? `<p style="text-align:center"><img alt="" src="${anh}" width="120" height="120"></p>` : ''}<p>${m.tac ? A.esc(m.tac) + ' gửi cho bạn món này.' : 'Bạn nhận được món này.'} Món có ${m.do.length} phần.</p><button class="chinh" id="oLay">Lấy về đồ của mình</button><button class="phu" data-dong>Thôi</button>`);
  A.$('oLay').onclick = () => { const ok = G.lay(m); A.dong(); dang = 'minh'; A.veThe(); if (location.hash.startsWith('#mon-')) history.replaceState(null, '', location.pathname + location.search); A.bao(ok ? `Đã lấy ${m.ten}. Mở một map, vào Đồ tự ghép để đặt.` : 'Đồ của mình đã đầy. Xoá bớt rồi lấy nhé.'); };
}
