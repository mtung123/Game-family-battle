// Bảng thẻ luật trong Xưởng: danh sách thẻ đọc thành câu, bấm vào câu để đổi, toàn nút to cho điện thoại.
// veBangThe(o, xuong): xuong = { b() bản nháp, ap(L) cất bộ thẻ mới, mo(html), dong(), bao(chữ) }
import { KHI, NEU, THI, cauThe, cauKhi, cauNeu, cauThi, luatCua, sachThe, tenMon, MAX_THE } from './luat.js';
import { DO, NHAN, LOAI, LOAI_CHOI, dung } from './mon.js';
import { THE } from './the.js';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), hoa = s => s.charAt(0).toUpperCase() + s.slice(1);

// sự kiện nào có thể xảy ra trong kiểu game này, để trẻ không ghép phải thẻ chẳng bao giờ chạy
function hopKhi(b, L) {
  const T = THE[b.the], l = T.luat(b.tham), co = k => k in T.tham, quai = l.may === 'quai' || L.some(c => c.thi === 'quai');
  return k => ({ roi: l.san === 'vuc', quai: quai || l.may === 'ma', ha: quai, bibat: ['duoi', 'tim'].includes(l.may), bathet: l.thang === 'bat', hetdot: l.thang === 'dot', hetmang: co('mang'), hetgio: co('giay') })[k] ?? true;
}
const hopThi = b => { const T = THE[b.the], l = T.luat(b.tham); return k => ({ mang: 'mang' in T.tham, gio: 'giay' in T.tham, quai: l.san === 'dat', vemoc: l.san === 'vuc' || b.do.some(o => DO[o.d].cham === 'moc') || b.the === 'mecung' })[k] ?? true; };

export function veBangThe(o, x) {
  const L = luatCua(x.b()), b = x.b();
  o.innerHTML = `<p class="mo">Bấm vào thẻ để đổi. Game chạy đúng theo các thẻ này.</p><div class="bothe">${L.map((c, i) => `<button data-the-so="${i}"><span>${c.khi === 'moi' ? 'Cứ' : 'Khi'}</span> ${esc(cauKhi(c).replace(/^cứ /, ''))}${c.neu ? ` <span>mà</span> ${esc(cauNeu(c))}` : ''} <span>thì</span> ${esc(cauThi(c))}</button>`).join('') || '<p>Chưa có thẻ nào. Thêm thẻ đầu tiên nhé!</p>'}</div><div class="hang"><button class="chinh" data-them-the>Thêm thẻ</button>${b.luat ? '<button data-goc-the>Trả về thẻ gốc</button>' : ''}</div>`;
  o.onclick = e => {
    const d = e.target.closest('button')?.dataset; if (!d) return;
    if ('themThe' in d) { if (L.length >= MAX_THE) return x.bao(`Mỗi game tối đa ${MAX_THE} thẻ.`); suaThe(x, L, -1); }
    else if (d.theSo !== undefined) suaThe(x, L, +d.theSo);
    else if ('gocThe' in d) { x.ap(null); veBangThe(o, x); x.bao('Đã trả về bộ thẻ gốc. Bấm Lùi lại nếu đổi ý.'); }
  };
  x.xong = () => veBangThe(o, x);
}

function suaThe(x, L, i) {
  const b = x.b(), c = i < 0 ? { khi: 'cham', d: '', thi: '' } : { ...L[i] }, coKhi = hopKhi(b, L), coThi = hopThi(b); let buoc = i < 0 ? 'khi' : '', hetMon = 0;
  const nut = (t, v, on, them = '') => `<button data-${t}="${esc(v)}" aria-pressed="${!!on}"${them}>`;
  const chonSo = (g, v, t) => `<div class="hang">${g.chon.map(n => `${nut(t, n, v === n)}${n < 0 ? `${g.am || 'bớt'} ${-n}` : n || 'Tất cả'} ${n ? g.dv : ''}</button>`).join('')}</div>`;
  const chonMon = (d, k, t, bay) => { // món đã có trong map đứng trước
    const co = [...new Set(b.do.map(o => o.d))], nhom = new Set([...LOAI, ...LOAI_CHOI].map(([l]) => l)), het = Object.keys(DO).filter(m => nhom.has(DO[m].loai) && dung(m, 'choi') && !co.includes(m)), L1 = [...co, ...(hetMon || d && d !== 'bay' && !co.includes(d) ? het : [])].filter(m => m !== 'xuatphat'), day = [...new Set(b.do.filter(o => o.d === d && o.k).map(o => o.k))].sort();
    return `<div class="hang">${bay ? `${nut(t, 'bay', d === 'bay')}Mọi bẫy</button>` : ''}${L1.map(m => `${nut(t, m, d === m)}${esc(DO[m].ten)}</button>`).join('')}${hetMon ? '' : '<button data-het-mon>Món khác…</button>'}</div>${day.length ? `<label>Cái nào?</label><div class="hang">${nut(t + 'k', 0, !k)}Cái nào cũng được</button>${day.map(n => `${nut(t + 'k', n, k === n)}<i class="cham" style="background:${NHAN[n - 1][0]}"></i>${NHAN[n - 1][1]}</button>`).join('')}</div>` : ''}`;
  };
  const du1 = () => sachThe({ ...c, thi: 'thua' }), du2 = () => sachThe(c);
  const ve = () => {
    const K = KHI[c.khi], T = THI[c.thi], ok = du2(), hop = document.querySelector('#bang > div'), giu = hop?.querySelector('[data-cat]') ? hop.scrollTop : 0;
    x.mo(`<h2>${i < 0 ? 'Thẻ mới' : 'Đổi thẻ'}</h2>
      <div class="khoi1"><button class="dau" data-buoc="khi"><b>${c.khi === 'moi' ? 'Cứ' : 'Khi'}</b> ${du1() ? esc(cauKhi(c).replace(/^cứ /, '')) : K && (c.d !== '' || !K.mon) ? esc(K.ten) : 'chọn chuyện xảy ra…'}</button>${buoc === 'khi' ? `<div class="hang">${Object.entries(KHI).filter(([k]) => coKhi(k) || k === c.khi).map(([k, g]) => `${nut('khi', k, k === c.khi)}${hoa(g.ten)}${g.so ? ' … ' + g.so.dv : g.mon ? ' …' : ''}</button>`).join('')}</div>${K?.mon ? `<label>Chạm vào cái gì?</label>${chonMon(c.d, c.k, 'd', 1)}` : ''}${K?.so ? `<label>Bao nhiêu?</label>${chonSo(K.so, c.n, 'n')}` : ''}` : ''}</div>
      <div class="khoi1"><button class="dau" data-buoc="thi"><b>Thì</b> ${ok ? esc(cauThi(ok)) : T ? esc(T.ten) + '…' : 'chọn việc sẽ làm…'}</button>${buoc === 'thi' ? [...new Set(Object.values(THI).map(g => g.nhom))].map(n => { const M = Object.entries(THI).filter(([k, g]) => g.nhom === n && (coThi(k) || k === c.thi)); return M.length ? `<label>${n}</label><div class="hang">${M.map(([k, g]) => `${nut('thi', k, k === c.thi)}${hoa(g.ten)}${g.so ? ' … ' + g.so.dv : g.mon ? ' …' : ''}</button>`).join('')}</div>${M.some(([k]) => k === c.thi) ? (T.mon ? `<label>Món nào?</label>${chonMon(c.td, c.tk, 'td')}` : T.so ? `<label>Bao nhiêu?</label>${chonSo(T.so, c.tn, 'tn')}` : T.chu ? `<label for="oChu">Hiện chữ gì?</label><input id="oChu" maxlength="40" autocomplete="off" value="${esc(c.chu || '')}" placeholder="Ví dụ: Cửa mở rồi!">` : '') : ''}` : ''; }).join('') : ''}</div>
      <div class="khoi1"><button class="dau" data-buoc="neu"><b>Mà</b> ${c.neu ? esc(cauNeu(c)) : 'lúc nào cũng vậy'}</button>${buoc === 'neu' ? `<div class="hang">${nut('neu', '', !c.neu)}Lúc nào cũng vậy</button>${Object.entries(NEU).map(([k, g]) => `${nut('neu', k, k === c.neu)}${hoa(g.ten)}${g.so ? ' … ' + g.so.dv : ''}</button>`).join('')}</div>${NEU[c.neu]?.so ? chonSo(NEU[c.neu].so, c.nn, 'nn') : ''}` : ''}</div>
      <p class="cauthe">${ok ? esc(cauThe(ok)) + '.' : 'Chọn cho đủ Khi và Thì nhé.'}</p><button class="chinh" data-cat ${ok ? '' : 'disabled'}>${i < 0 ? 'Thêm thẻ này' : 'Xong'}</button><div class="hang">${i < 0 ? '' : '<button data-bo-the>Xoá thẻ</button>'}<button data-dong>Thôi</button></div>`);
    const h = document.querySelector('#bang > div'); h.scrollTop = giu; const ch = document.getElementById('oChu'); if (ch) ch.oninput = () => { c.chu = ch.value; const k = du2(); h.querySelector('.cauthe').textContent = k ? cauThe(k) + '.' : 'Chọn cho đủ Khi và Thì nhé.'; h.querySelector('[data-cat]').disabled = !k; };
    h.onclick = e => {
      const d = e.target.closest('button')?.dataset; if (!d || 'dong' in d) return; const so = Number;
      if (d.buoc) buoc = buoc === d.buoc ? '' : d.buoc; else if ('hetMon' in d) hetMon = 1;
      else if (d.khi) { if (d.khi !== c.khi) { c.khi = d.khi; c.d = c.k = undefined; c.n = KHI[d.khi].so?.mac; } if (!KHI[c.khi].mon && !KHI[c.khi].so) buoc = c.thi ? '' : 'thi'; }
      else if (d.d !== undefined) { c.d = d.d; c.k = 0; if (!b.do.some(o => o.d === c.d && o.k)) buoc = c.thi ? '' : 'thi'; } else if (d.dk !== undefined) { c.k = so(d.dk); buoc = c.thi ? '' : 'thi'; } else if (d.n !== undefined) { c.n = so(d.n); buoc = c.thi ? '' : 'thi'; }
      else if (d.thi) { if (d.thi !== c.thi) { c.thi = d.thi; c.td = c.tk = c.chu = undefined; c.tn = THI[d.thi].so?.mac; } if (!THI[c.thi].mon && !THI[c.thi].so && !THI[c.thi].chu) buoc = ''; }
      else if (d.td !== undefined) { c.td = d.td; c.tk = 0; if (!b.do.some(o => o.d === c.td && o.k)) buoc = ''; } else if (d.tdk !== undefined) { c.tk = so(d.tdk); buoc = ''; } else if (d.tn !== undefined) { c.tn = so(d.tn); buoc = ''; }
      else if (d.neu !== undefined) { c.neu = d.neu || undefined; c.nn = NEU[d.neu]?.so?.mac; if (!c.nn) buoc = ''; } else if (d.nn !== undefined) { c.nn = so(d.nn); buoc = ''; }
      else if ('boThe' in d) { x.ap(L.filter((_, j) => j !== i)); x.dong(); return x.xong(); }
      else if ('cat' in d) { const k = du2(); if (!k) return; x.ap(i < 0 ? [...L, k] : L.map((q, j) => j === i ? k : q), k); x.dong(); return x.xong(); }
      ve();
    };
  };
  ve();
}
