// Khung 3D của Xưởng: chạm để chọn, kéo món để dời, kéo chỗ trống để xoay, hai ngón để phóng to. Chỉ vẽ lại khi có thay đổi.
import * as T from '../nv/three.module.min.js';
import { DO, CANH, SUNG, CHOI, NHAN } from './do.js';
import { hinhMon, hinhKhoi, bo, veTroi, vanDat, vanLong } from './dung.js';
import { khoiCua } from './mon.js';
import { THE } from './the.js';
import { nen } from './xuong.js';

export async function khoi(cv, { cham, keo, tha, co }) {
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: false }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 320), hemi = new T.HemisphereLight('#fff', '#888', 1.5), sun = new T.DirectionalLight('#fff', 2.8), giup = new T.Group();
  sun.position.set(7, 13, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 45 }); sun.shadow.normalBias = .04; S.add(hemi, sun, giup);
  const C = document.createElement('canvas'); C.width = 1024; C.height = 512; const tt = new T.CanvasTexture(C); tt.colorSpace = T.SRGBColorSpace;
  const vom = new T.Mesh(new T.SphereGeometry(90, 32, 16), new T.MeshBasicMaterial({ map: tt, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })); S.add(vom);
  const dat = new T.Mesh(new T.CircleGeometry(95, 48), new T.MeshStandardMaterial({ roughness: 1 })), san = new T.Mesh(new T.BoxGeometry(7.6, .05, 2.3), new T.MeshStandardMaterial({ roughness: 1 })); dat.rotation.x = -Math.PI / 2; dat.receiveShadow = san.receiveShadow = true; S.add(dat, san);
  // hai vòng tròn: chỗ hai võ sĩ đứng đầu hiệp
  for (const [x, c] of [[-1.47, '#ffd23f'], [1.47, '#ff6fb0']]) { const v = new T.Mesh(new T.RingGeometry(.3, .4, 32), new T.MeshBasicMaterial({ color: c, toneMapped: false })); v.rotation.x = -Math.PI / 2; v.position.set(x, .04, 0); giup.add(v); }
  const vien = new T.Mesh(new T.RingGeometry(.94, 1, 48), new T.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true, toneMapped: false })); vien.rotation.x = -Math.PI / 2; vien.renderOrder = 9; giup.add(vien); vien.visible = false;

  // sân bắn súng: viền sân và chỗ hai đội đứng đầu hiệp
  const giupS = new T.Group(), vienS = new T.Group(); giupS.visible = vienS.visible = false; S.add(giupS, vienS); const mv = new T.MeshStandardMaterial({ roughness: 1 });
  for (const s of [-1, 1]) {
    const a = new T.Mesh(new T.BoxGeometry(SUNG.x * 2 + 1, 1, .5), mv), c = new T.Mesh(new T.BoxGeometry(.5, 1, SUNG.z * 2), mv); a.position.set(0, .5, s * (SUNG.z + .25)); c.position.set(s * (SUNG.x + .25), .5, 0); a.receiveShadow = c.receiveShadow = true; vienS.add(a, c);
    const d = new T.Mesh(new T.PlaneGeometry(SUNG.rx * 2, SUNG.rz * 2), new T.MeshBasicMaterial({ color: s < 0 ? '#ffd23f' : '#ff6fb0', transparent: true, opacity: .45, toneMapped: false, depthWrite: false })); d.rotation.x = -Math.PI / 2; d.position.set(s * SUNG.dau, .03, 0); giupS.add(d);
  }
  const DAU = { y: .35, p: .42, d: 15.5, x: 0, z: -1.2 }, DAU_S = { y: .25, p: .8, d: 46, x: 0, z: 0 }; let sung = false, choi = false;
  // map của choi/: không có sàn đấu, nhìn vừa khít cả map, cao thì nhìn vào lưng chừng
  function dauChoi() { const L = (b?.do || []).filter(o => DO[o.d].loai !== 'canh' && DO[o.d].loai !== 'cay'), M = L.length ? L : [{ x: 0, z: 0, y: 0 }], n = k => Math.min(...M.map(o => o[k])), m = k => Math.max(...M.map(o => o[k])); return { y: .3, p: .75, d: Math.max(18, Math.min(110, Math.max(m('x') - n('x'), (m('z') - n('z')) * 1.3) * 1.25 + 12)), x: (n('x') + m('x')) / 2, z: (n('z') + m('z')) / 2, h: (n('y') + m('y')) / 2 }; }
  const dauNhin = () => choi ? dauChoi() : { ...(sung ? DAU_S : DAU) };
  function doiKieu(s, c) { sung = s; choi = c; giupS.visible = vienS.visible = s; giup.children.forEach(x => { if (x !== vien) x.visible = !s && !c; }); san.visible = !s && !c; const q = c ? 48 : s ? 30 : 15; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, far: c ? 130 : s ? 80 : 45 }); sun.shadow.camera.updateProjectionMatrix(); sun.position.set(7, 13, 9).multiplyScalar(c ? 3.6 : s ? 2.2 : 1); sun.shadow.mapSize.setScalar(s || c ? 2048 : 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; canh = ''; vom.scale.setScalar(c ? 2.9 : 1); vom.position.set(0, 0, 0); dat.scale.setScalar(c ? 2.7 : 1); g = dauNhin(); }
  // ---- khung quanh món đang chọn, tay nắm kéo to nhỏ, dây nối và quãng chạy ----
  const khungG = new T.Group(), tay = new T.Group(), dayG = new T.Group(); S.add(khungG, tay, dayG); const MAUTAY = ['#ff5a5f', '#3fae62', '#2b86f5'];
  const nam = MAUTAY.map((c, i) => { const m = new T.Mesh(new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true, toneMapped: false })); m.renderOrder = 12; m.userData.truc = i; const v = new T.Mesh(new T.SphereGeometry(1.28, 16, 12), new T.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true, toneMapped: false })); v.renderOrder = 11; m.add(v); v.userData.truc = i; tay.add(m); return m; });
  const truc = o => { const a = o.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[c, 0, -s], [0, 1, 0], [s, 0, c]].map(v => new T.Vector3(...v)); }; // hướng ngang, lên, trước của món
  const keoDuoc = o => o?.s && !(b.kieu !== 'choi' && b.kieu !== 'sung' && DO[o.d].san);
  function datTay() { const o = ds.length === 1 && !ghep ? b?.do[chon] : null; tay.visible = !!keoDuoc(o); if (!tay.visible) return; const t = truc(o), q = new T.Vector3(o.x, o.y + o.s[1] / 2, o.z); nam.forEach((m, i) => { m.position.copy(q).addScaledVector(t[i], o.s[i] / 2 + (i === 1 ? .25 : .2)); m.scale.setScalar(cam.position.distanceTo(m.position) * .017 * Math.max(1, 1.1 / cam.aspect)); }); }
  const noi = (a, c, m, r = .05) => { const d = c.clone().sub(a), l = d.length(); if (l < .01) return; const x = new T.Mesh(new T.CylinderGeometry(r, r, l, 6), new T.MeshBasicMaterial({ color: m, depthTest: false, transparent: true, opacity: .9, toneMapped: false })); x.position.copy(a).addScaledVector(d, .5); x.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); x.renderOrder = 8; dayG.add(x); };
  function datKhung() {
    for (const x of khungG.children.slice()) { x.geometry.dispose(); x.material.dispose(); x.removeFromParent(); } for (const x of dayG.children.slice()) bo(x); if (!b) return;
    if (ds.length > 1 || ghep) { const L = ghep ? ds.map(i => [i]) : [ds]; for (const M of L) { const q = new T.Box3(); M.forEach(i => H[i] && q.expandByObject(H[i].g)); if (q.isEmpty()) continue; const k = new T.Box3Helper(q.expandByScalar(.06), ghep ? '#ffd23f' : '#ffffff'); k.material.depthTest = false; k.renderOrder = 9; khungG.add(k); } }
    const o = ds.length === 1 ? b.do[chon] : null; if (!o) return; const g = DO[o.d], P = q => new T.Vector3(q.x, q.y + (q.s ? q.s[1] : .6), q.z);
    if (o.k) for (const q of b.do) if (q !== o && q.k === o.k && DO[q.d].day) noi(P(o), P(q), NHAN[o.k - 1][0]);
    if (o.q) { const t = truc(o)[g.dong === 'nang' ? 1 : 0], q = P(o); if (g.dong === 'nang') noi(q, q.clone().addScaledVector(t, o.q), '#ffffff', .07); else noi(q.clone().addScaledVector(t, -o.q / 2), q.clone().addScaledVector(t, o.q / 2), '#ffffff', .07); }
  }
  let ds = [], ghep = 0; // ds: các món đang chọn, ghep: đang chọn món để ghép
  let canh = '', H = [], b = null, chon = -1, ban = true, g = { ...DAU };
  const dau = o => JSON.stringify([o.d, o.t, o.r, o.m, o.s]);
  function ve(m, c, L = c >= 0 ? [c] : [], g1 = 0) {
    b = m; chon = c; ds = L; ghep = g1; const la = m.kieu === 'choi'; if (sung !== (m.kieu === 'sung') || choi !== la) doiKieu(m.kieu === 'sung', la);
    const long = la && THE[m.the].luat(m.tham).san === 'vuc'; if (canh !== m.canh) { canh = m.canh; const k = CANH[canh]; veTroi(C.getContext('2d'), 1024, 512, canh); tt.needsUpdate = true; dat.material.map?.dispose(); dat.material.map = long ? vanLong(canh) : vanDat(canh); dat.material.map.repeat.set(la ? 60 : 26, la ? 60 : 26); dat.material.needsUpdate = true; san.material.color.set(k.dat).lerp(new T.Color('#ffffff'), .35); mv.color.copy(san.material.color); S.fog = new T.Fog(k.chan, choi ? 110 : sung ? 75 : 34, choi ? 260 : sung ? 170 : 105); sun.color.set(k.nang[0]); sun.intensity = k.nang[1]; hemi.color.set(k.sao ? '#8f9ae0' : k.chan); hemi.groundColor.set(k.dat); hemi.intensity = k.sao ? 1.2 : 1; }
    m.do.forEach((o, i) => { const s = dau(o); if (H[i]?.s !== s) { if (H[i]) bo(H[i].g); const h = hinhMon(o); S.add(h); H[i] = { s, g: h }; } H[i].g.position.set(o.x, o.y, o.z); H[i].g.userData.i = i; }); for (const h of H.splice(m.do.length)) bo(h.g);
    const o = ds.length === 1 && !ghep ? m.do[chon] : null; vien.visible = !!o; if (o) { const r = o.s ? Math.max(o.s[0], o.s[2]) / 2 + .2 : DO[o.d].r * o.t + .15; vien.scale.setScalar(r); vien.position.set(o.x, .06 + (choi ? o.y : 0), o.z); } datKhung(); ban = true;
  }
  // món mới hiện dần từng cái, như đang được đặt xuống
  let moc = [];
  function hien(ids) { xongHien(); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const nhip = Math.min(160, 2600 / Math.max(1, ids.length)), t0 = performance.now(); moc = ids.filter(i => H[i]).map((i, k) => ({ g: H[i].g, c: H[i].g.scale.clone(), t: t0 + k * nhip })); moc.forEach(m => { m.g.visible = false; }); ban = true; }
  function xongHien() { for (const m of moc) { m.g.visible = true; m.g.scale.copy(m.c); } moc = []; ban = true; }
  function buocHien() { const n = performance.now(); moc = moc.filter(m => { const u = (n - m.t) / 320; if (u < 0) return true; m.g.visible = true; const e = u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; m.g.scale.copy(m.c).multiplyScalar(Math.max(.01, e)); return u < 1; }); ban = true; }
  const dai = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return 0; const d = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { R.setPixelRatio(d); R.setSize(w, h, false); ban = true; } cam.aspect = w / h; return 1; };
  function may() { const k = g.d * Math.max(1, 1.25 / cam.aspect) ** .8; cam.position.set(g.x + Math.sin(g.y) * Math.cos(g.p) * k, .6 + (g.h || 0) + Math.sin(g.p) * k, g.z + Math.cos(g.y) * Math.cos(g.p) * k); cam.lookAt(g.x, .8 + (g.h || 0), g.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (choi) vom.position.copy(cam.position); }
  (function lap() { requestAnimationFrame(lap); if (moc.length) buocHien(); if (!b || !dai() || !ban) return; ban = false; may(); datTay(); R.render(S, cam); })();

  // ---- chạm và kéo ----
  const tia = new T.Raycaster(), p2 = new T.Vector2(), mp = new T.Plane(new T.Vector3(0, 1, 0), 0), v = new T.Vector3(), P = new Map(); let k = null;
  const ngam = e => { const r = cv.getBoundingClientRect(); p2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); tia.setFromCamera(p2, cam); };
  const tren = cao => { mp.constant = -cao; return tia.ray.intersectPlane(mp, v) ? [v.x, v.z] : null; };
  // tia chạm tới đâu dọc theo một trục của món, mét tính từ mặt đối diện đang đứng yên
  function doTruc(o, i) { const t = truc(o)[i], q = new T.Vector3(o.x, o.y + o.s[1] / 2, o.z), g0 = q.clone().addScaledVector(t, -o.s[i] / 2), nhin = cam.getWorldDirection(new T.Vector3()), n = i === 1 ? new T.Vector3(nhin.x, 0, nhin.z).normalize() : new T.Vector3(0, 1, 0), p = new T.Plane().setFromNormalAndCoplanarPoint(n, i === 1 ? g0 : q), r = tia.ray.intersectPlane(p, new T.Vector3()); return r ? r.sub(g0).dot(t) : null; }
  const trung = () => { const L = tia.intersectObjects(H.map(h => h.g), true)[0]; let o = L?.object; while (o && o.userData.i === undefined) o = o.parent; return o ? [o.userData.i, L.point.y] : null; };
  const hai = () => { const [a, c] = [...P.values()]; return { d: Math.hypot(a.x - c.x, a.y - c.y), x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }; };
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 2) { k = { hai: hai(), g: { ...g } }; return; } if (P.size > 2) return;
    ngam(e); datTay(); const n = tay.visible && tia.intersectObjects(nam, true)[0]; if (n) { const o = b.do[chon], i = n.object.userData.truc; k = { nam: i, goc: o.s[i], tu: doTruc(o, i), i: -1, di: 1 }; return; }
    const t = trung(); k = { x: e.clientX, y: e.clientY, g: { ...g }, di: 0, i: -1 }; if (t) { const [i, cao] = t, q = tren(cao), o = b.do[i]; k.i = i; k.cao = cao; k.lech = q ? [o.x - q[0], o.z - q[1]] : [0, 0]; }
  });
  cv.addEventListener('pointermove', e => {
    if (!P.has(e.pointerId)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (!k) return;
    if (k.hai) { if (P.size < 2) return; const h = hai(), s = k.g.d / 500, gx = choi ? CHOI.x : sung ? SUNG.x : 9, gz = choi ? CHOI.z : sung ? SUNG.z : 9; g.d = Math.max(5, Math.min(choi ? 120 : sung ? 62 : 30, k.g.d * k.hai.d / Math.max(20, h.d))); const dx = (k.hai.x - h.x) * s, dz = (k.hai.y - h.y) * s * 1.4; g.x = Math.max(-gx, Math.min(gx, k.g.x + dx * Math.cos(g.y) + dz * Math.sin(g.y))); g.z = Math.max(-gz, Math.min(gz, k.g.z - dx * Math.sin(g.y) + dz * Math.cos(g.y))); ban = true; return; }
    if (k.nam !== undefined) { ngam(e); const q = b.do[chon] && doTruc(b.do[chon], k.nam); if (q != null && k.tu != null) co(chon, k.nam, k.goc + q - k.tu); return; }
    const dx = e.clientX - k.x, dy = e.clientY - k.y; if (!k.di && Math.hypot(dx, dy) < 7) return;
    if (k.i >= 0) { if (!k.di) { k.di = 1; cham(k.i, 1); } ngam(e); const q = tren(k.cao); if (q) keo(k.i, q[0] + k.lech[0], q[1] + k.lech[1]); } else { k.di = 1; g.y = k.g.y - dx * .008; g.p = Math.max(.08, Math.min(1.45, k.g.p + dy * .006)); ban = true; }
  });
  const het = e => { if (!P.delete(e.pointerId)) return; if (k && k.nam !== undefined) tha(); else if (k && !k.hai && e.type === 'pointerup') { if (!k.di) cham(k.i); else if (k.i >= 0) tha(); } k = null; };
  cv.addEventListener('pointerup', het); cv.addEventListener('pointercancel', het); cv.addEventListener('wheel', e => { e.preventDefault(); g.d = Math.max(5, Math.min(choi ? 120 : sung ? 62 : 30, g.d * (1 + Math.sign(e.deltaY) * .1))); ban = true; }, { passive: false }); cv.addEventListener('contextmenu', e => e.preventDefault());

  // ---- ảnh từng món cho bảng chọn: mở ngăn nào mới vẽ ngăn đó, mỗi món vẽ một lần ----
  const A = {};
  function chupMon(L) { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), s = new T.Scene(), c = new T.PerspectiveCamera(28, 1, .1, 60), h = new T.HemisphereLight('#ffffff', '#9db3a4', 2), l = new T.DirectionalLight('#fff3d2', 2.6); r.setSize(120, 120); l.position.set(3, 6, 5); s.add(h, l);
    const ra = L.map(M => { const x = hinhKhoi(M.flatMap(khoiCua)); s.add(x); const q = new T.Box3().setFromObject(x), m = q.getCenter(new T.Vector3()), u = q.getSize(new T.Vector3()).length() / 2 / Math.sin(.24); c.position.set(m.x + u * .45, m.y + u * .38, m.z + u * .8); c.lookAt(m); r.render(s, c); const u1 = r.domElement.toDataURL(); bo(x); return u1; });
    r.dispose(); r.forceContextLoss(); return ra; }
  function veAnh(ds) { const K = ds.filter(d => !A[d]); if (!K.length) return; const L = chupMon(K.map(d => [{ d, x: 0, y: 0, z: 0, t: 1, r: 0, s: DO[d].s, k: DO[d].day ? 1 : 0 }])); K.forEach((d, i) => { A[d] = L[i]; }); }
  return { ve, hien, anh: d => A[d], veAnh, chupMon, nhin() { g = dauNhin(); ban = true; }, giua: () => [g.x, g.z],
    bia() { xongHien(); // chụp ảnh bìa ở một góc cố định
      const cu = g, w = cv.width, h = cv.height, C2 = document.createElement('canvas'); C2.width = 200; C2.height = 112; g = choi ? { ...dauChoi(), p: .55, d: dauChoi().d * .72 } : sung ? { y: .3, p: .5, d: 34, x: 0, z: 0 } : { y: .3, p: .2, d: 11.5, x: 0, z: -1 }; giup.visible = giupS.visible = tay.visible = khungG.visible = dayG.visible = false; cam.aspect = w / h; may(); R.render(S, cam); giup.visible = khungG.visible = dayG.visible = true; giupS.visible = sung; g = cu; ban = true;
      const s = Math.min(w / 200, h / 112); C2.getContext('2d').drawImage(cv, (w - 200 * s) / 2, (h - 112 * s) / 2, 200 * s, 112 * s, 0, 0, 200, 112); return nen(C2); },
    diem: (x, y, z) => { may(); const r = cv.getBoundingClientRect(); v.set(x, y, z).project(cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; } };
}
