// Map và ải người chơi tự làm trong Xưởng (../xuong/). Thêm map vào danh sách sàn, dựng hình cho nó,
// chạy lò xo và bẫy gai, chạy ải nhiều chặng, và gửi map cho máy bạn khi đấu qua mạng.
import * as T from './three.module.min.js';
import { BUILD } from './world.js';
import { DO, CANH, SAN, MUC, thanhMap, tuMap, khoiCua } from '../xuong/do.js';
import { hinhMon, veTroi, vanDat } from '../xuong/dung.js';
import { mapDau, ai } from '../xuong/kho.js';

const bam = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + s.length.toString(36); };
const X = x => 480 + x * 95;
// ---- thêm một map vào danh sách sàn ----
function them(b, an) {
  const k = bam(JSON.stringify([b.canh, b.nhe, b.do])), id = 'tv-' + (an ? k : b.id), cu = STAGES.findIndex(s => s.id === id); if (cu >= 0) return cu;
  const dks = b.do.filter(o => o.d === 'buc').map(o => ({ x0: X(o.x - o.s[0] / 2), x1: X(o.x + o.s[0] / 2), h: o.s[1] * 95 })), bay = b.do.filter(o => o.d === 'loxo' || o.d === 'gai').map(o => ({ g: o.d === 'gai', x: X(o.x) }));
  STAGES.push({ id, n: b.ten, k, ...(an ? { an: 1 } : {}), ...(b.nhe ? { grav: .42 } : {}), ...(dks.length ? { dks, dk: dks[0] } : {}), tv: { b, san: f => bay.length && san(f, bay) } });
  BUILD[id] = S => canh(S, b); return STAGES.length - 1;
}
function canh(S, b) {
  const k = CANH[b.canh]; S.light = [k.nang[0], k.nang[1], [6, 10, 7], k.sao ? '#8f9ae0' : k.chan, k.dat, k.sao ? 1 : 1.2]; S.fog = [k.chan, 34, 105]; S.sky((g, W) => veTroi(g, W, W / 2, b.canh));
  const dat = vanDat(b.canh); dat.repeat.set(26, 26); S.add(new T.CircleGeometry(95, 64), new T.MeshStandardMaterial({ map: dat, roughness: 1 }), 0, 0, 0, { r: [-Math.PI / 2, 0, 0] });
  S.add(new T.BoxGeometry(7.6, .05, 2.3), new T.MeshStandardMaterial({ color: new T.Color(k.dat).lerp(new T.Color('#ffffff'), .35), roughness: 1 }), 0, 0, 0);
  const tren = new T.Group(); S.g.add(tren);
  for (const o of b.do) {
    const h = hinhMon(o), g = DO[o.d]; if (g.san) { tren.add(h); continue; }
    const cao = Math.max(...khoiCua(o).map(q => q.p[1] + q.s[1])), r = o.s ? Math.max(o.s[0], o.s[2]) / 2 : g.r * o.t;
    if (cao < 1.1 || o.y > 2.5) S.g.add(h); else S.prop(o.x, 0, o.z, r, p => { h.position.set(0, o.y, 0); p.add(h); });
  }
  S.tv = () => { tren.visible = !hutBack(); }; // màn mừng thắng đi lại khắp sàn nên cất bục, lò xo, gai
}
// ---- lò xo và bẫy gai ----
function san(f, bay) {
  if (G.phase !== 'fight' || G.ffa || f.hp <= 0 || f.b) return;
  for (const q of bay) {
    const d = f.x - q.x; if (f.cpu && q.g && f.y <= 0 && Math.abs(d) < 85 && d * f.vx < 0 && Math.random() < .2) f.in.u = 8; // máy biết nhảy qua gai
    if (f.y > 0 || Math.abs(d) > (q.g ? 46 : 40)) continue;
    if (!q.g) { if (!['idle', 'block', 'hurt'].includes(f.st)) continue; if (f.st === 'block') set(f, 'idle'); f.y = .1; f.vy = 15.5; sfx('jump'); puff(f.x, GY - 8, 6, '#9ff5e8'); return; }
    if (guess() || tick < (f.tg || 0) || ['down', 'held', 'throw', 'fly', 'sp', 'climb'].includes(f.st)) continue;
    f.tg = tick + 60; const n = lose(f, 5); f.flash = 6; pop('ÁI GAI! -' + n, f.x, GY - 190 * f.c.h, '#ff9f6d'); puff(f.x, GY - 10, 8, '#ffffff'); sfx('hit'); set(f, 'hurt'); f.stun = 16; f.y = .1; f.vy = 6.5; f.vx = (d || -f.face) > 0 ? 4 : -4; return;
  }
}
// ---- đấu qua mạng: chủ phòng gửi map một lần, máy bạn báo đã nhận rồi mới vào trận ----
const sanNay = () => STAGES[S.stage]?.tv ? STAGES[S.stage] : null;
window.TV = {
  st: m => typeof m.tv === 'string' ? STAGES.findIndex(s => s.k === m.tv) : m.st,
  kem: () => { const s = sanNay(); return s ? { tv: s.k } : {}; },
  cho() {
    const s = sanNay(), me = NET; if (!s || me.tvOk === me.opp?.peer + s.k) return false;
    me.tvCho = s.k; send({ tv: { k: s.k, b: { ...s.tv.b, id: '', bia: '' } } }); $('bgo').disabled = true; $('bgo').textContent = 'Đang gửi map cho bạn';
    clearTimeout(me.tvHen); me.tvHen = setTimeout(() => { if (NET !== me || !me.tvCho) return; me.tvCho = ''; send({ tv: null }); netFoot(); dlg('<h2>Chưa gửi được map</h2><p>Nhờ bạn tải lại trang rồi vào phòng lần nữa, hoặc chọn một sàn có sẵn.</p><button class="big" data-a="close">Đã hiểu</button>'); }, 15000); return true;
  },
  mang(q) {
    if (netGuest()) { const t = q.tv; if (t && typeof t.k === 'string' && t.k !== NET.tvCo) { try { const b = tuMap(thanhMap(t.b)), i = them(b, 1); STAGES[i].k = t.k; NET.tvCo = t.k; send({ tvk: t.k }); } catch (e) { console.error(e); } } return; }
    if (NET.tvCho && q.tvk === NET.tvCho) { clearTimeout(NET.tvHen); NET.tvOk = NET.opp?.peer + NET.tvCho; NET.tvCho = ''; send({ tv: null }); setTimeout(() => { if (netHost() && screen === 'select') netGo(); }, 0); }
  },
};
for (const b of mapDau()) them(b);
const cua = id => STAGES.findIndex(s => s.id === 'tv-' + id || s.id === id);

// ---- ải tự làm ----
let A = null; // { a, k, toi }: ải, chặng đang đánh, võ sĩ của mình
let tuXuong = ''; try { tuXuong = sessionStorage.getItem('tocu-tu-xuong') || ''; } catch { /* bỏ qua */ }
const doi = c => Math.max(0, byId(c.doi)), tenSan = c => STAGES[Math.max(0, cua(c.san))].n;
const mat = () => $('dlg').querySelectorAll('canvas[data-f]').forEach(c => face(c, +c.dataset.f));
const anh = i => `<canvas class="tvf" data-f="${i}"></canvas>`;
function moAi(a) {
  A = { a, k: 0, toi: A?.toi ?? S.sel[0] ?? 0 }; veMo();
}
function veMo() {
  dlg(`<h2>${esc(A.a.ten)}</h2><p>${A.a.chang.length} chặng. Thắng người này mới gặp người kế tiếp.</p><div class="tvh">${A.a.chang.map(c => anh(doi(c))).join('')}</div><p>Bạn chơi <b>${esc(nameOf(A.toi))}</b></p><button class="big" data-tv="chang">Bắt đầu</button><button data-tv="chon">Đổi võ sĩ</button><button data-tv="thoi">Để sau</button>`); mat();
}
function chon() { dlg(`<h2>Chọn võ sĩ của bạn</h2><div class="tvg">${CHARS.map((c, i) => `<button data-tvi="${i}">${anh(i)}<span>${esc(nameOf(i))}</span></button>`).join('')}</div>`); mat(); }
function chang() {
  const c = A.a.chang[A.k], i = doi(c); dlg(`<h2>Chặng ${A.k + 1} trên ${A.a.chang.length}</h2><div class="tvh">${anh(i)}</div><p><b>${esc(nameOf(i))}</b>${c.trum ? ', trùm khổng lồ' : ''}<br>${esc(tenSan(c))}, ${MUC[c.muc].toLowerCase()}</p>${c.loi ? `<p class="tvl">${esc(c.loi)}</p>` : ''}<button class="big" data-tv="danh">Vào trận</button>`); mat();
}
function danh() { const c = A.a.chang[A.k]; netLeave(); S.mode = 'cpu'; S.act = 0; S.sel = [A.toi, doi(c)]; S.diff = c.muc; audio(); pads(); show('fight'); start(S.sel[0], S.sel[1], { cpu1: 1, stage: Math.max(0, cua(c.san)), D: DIFF[c.muc], trum: c.trum }); }
{
  const end0 = end, title0 = title, sel0 = selectUI, dlg0 = dlg;
  end = function () {
    end0(); if (!A) return; const box = $('dlg').firstElementChild, won = G.w === G.f[0], het = won && A.k >= A.a.chang.length - 1;
    box.querySelectorAll('button,.row').forEach(b => b.remove()); if (het) box.querySelector('h2').textContent = `Phá đảo ${A.a.ten}!`;
    box.insertAdjacentHTML('beforeend', (het ? '<button class="big" data-tv="lai">Chơi lại từ đầu</button>' : won ? '<button class="big" data-tv="tiep">Chặng tiếp theo</button>' : '<button class="big" data-tv="danh">Đánh lại chặng này</button>') + veXuong() + '<button data-a="menu">Màn hình chính</button>');
  };
  title = function () { A = null; title0(); }; selectUI = function () { A = null; if (S.mode === 'ffa' && sanNay()) S.stage = HUTI; sel0(); };
  dlg = function (h) { dlg0(h); if (!A && tuXuong && h.includes('data-a="menu"')) $('dlg').firstElementChild.insertAdjacentHTML('beforeend', veXuong()); };
}
const veXuong = () => tuXuong ? '<button data-tv="xuong">Về Xưởng sửa tiếp</button>' : '';
// ---- bảng map và ải của mình ----
function bang() {
  const M = mapDau(), L = ai();
  dlg(`<h2>Map và ải tự làm</h2><div class="tvd">${L.map(a => `<button data-tvai="${esc(a.id)}"><b>${esc(a.ten)}</b><span>Ải ${a.chang.length} chặng</span></button>`).join('')}${M.map(b => `<button data-tvmap="${esc(b.id)}"><b>${esc(b.ten)}</b><span>Map đấu</span></button>`).join('') || (L.length ? '' : '<p>Chưa có gì. Vào Xưởng dựng cái đầu tiên nhé.</p>')}</div><button class="big" data-tv="moi">Mở Xưởng</button><button data-a="close">Đóng</button>`);
}
const moMap = id => { const i = cua(id); if (i < 0) return hong(); S.stage = i; dlg(`<h2>${esc(STAGES[i].n)}</h2><p>Chơi map này kiểu nào?</p><button class="big" data-mode="cpu">Đấu với máy</button><button data-mode="two">Hai người chung máy</button><button data-mode="net">Qua mạng</button><button data-a="close">Đóng</button>`); };
const hong = () => dlg('<h2>Không thấy map này</h2><p>Có thể map đã xoá, hoặc thuộc về người chơi khác trên máy này.</p><button class="big" data-a="close">Đã hiểu</button>');
const tim = id => ai().find(a => a.id === id);
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (t.id === 'btutao') bang(); else if (d.tvi !== undefined) { A.toi = +d.tvi; veMo(); } else if (d.tvai) { const a = tim(d.tvai); a?.chang.length ? moAi(a) : hong(); } else if (d.tvmap) moMap(d.tvmap);
  else if (d.tv === 'chang') chang(); else if (d.tv === 'chon') chon(); else if (d.tv === 'thoi') { A = null; $('dlg').hidden = true; } else if (d.tv === 'danh') danh(); else if (d.tv === 'tiep') { A.k++; chang(); } else if (d.tv === 'lai') { A.k = 0; chang(); }
  else if (d.tv === 'moi') location.href = '../xuong/#tao'; else if (d.tv === 'xuong') location.href = '../xuong/#sua-' + tuXuong;
});
{ const st = document.createElement('style'); st.textContent = '.tvf{width:64px;height:64px;border-radius:12px;background:#bfe3ff;border:3px solid var(--ink)}.tvh{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.tvg{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px;max-height:52vh;overflow:auto}.tvg button{padding:5px;display:grid;justify-items:center;gap:3px;font-size:13px}.tvl{background:#fff;border:3px solid var(--ink);border-radius:14px;padding:8px 12px;font-weight:700}.tvd{display:grid;gap:8px;max-height:46vh;overflow:auto}.tvd button{display:flex;justify-content:space-between;gap:10px;text-align:left}.tvd span{font-weight:500;white-space:nowrap}'; document.head.append(st); }
// ---- mở thẳng từ Tổ Cú hoặc từ Xưởng ----
function theoHash() {
  const m = /^#(map|ai|thu)-([A-Za-z0-9]{1,40})$/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname);
  if (m[1] === 'map') return moMap(m[2]); const a = tim(m[2]); if (m[1] === 'ai') return a?.chang.length ? moAi(a) : hong();
  const i = cua(m[2]); if (i < 0) return hong(); S.mode = 'cpu'; S.act = 0; S.stage = i; go();
}
addEventListener('hashchange', theoHash); theoHash();
