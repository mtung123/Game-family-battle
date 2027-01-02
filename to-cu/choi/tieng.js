// Nhạc nền và tiếng động, tự tạo bằng Web Audio nên không cần tải file nào.
// Mỗi bài: nhip giây một nốt, bac là các bậc trong âm giai (. là nghỉ), tram là bè trầm đổi sau mỗi 8 nốt, song là kiểu sóng.
const BAI = [
  { nhip: .2, goc: 60, giai: [0, 2, 4, 7, 9], song: 'triangle', bac: '0 . 2 3 4 . 3 2 0 . 2 3 5 . 4 . 4 . 3 2 3 . 2 0 2 . 2 1 0 . . .', tram: [0, 9, 5, 7], trong: 1 },
  { nhip: .18, goc: 57, giai: [0, 2, 3, 5, 7, 8, 10], song: 'square', bac: '0 . 0 4 . 4 3 2 3 . 3 2 . 1 0 . 0 . 0 4 . 5 4 2 3 2 1 2 0 . . .', tram: [0, 8, 3, 10], trong: 1 },
  { nhip: .34, goc: 52, giai: [0, 2, 3, 7, 8], song: 'sine', bac: '0 . . 2 . . 3 . 4 . 3 . 2 . . . 1 . . 2 . . 0 . 5 . 4 . . . . .', tram: [0, 8, 0, 7], trong: 0 },
  { nhip: .36, goc: 64, giai: [0, 2, 4, 7, 9], song: 'sine', bac: '4 . 3 . 2 . 3 . 4 . 5 . 4 . . . 3 . 2 . 1 . 2 . 0 . 2 . 0 . . .', tram: [0, 5, 9, 7], trong: 0 },
  { nhip: .15, goc: 55, giai: [0, 1, 3, 5, 7, 8], song: 'sawtooth', bac: '0 0 . 0 2 . 0 . 0 0 . 0 3 . 2 . 0 0 . 0 4 . 3 . 5 . 4 . 2 . 1 .', tram: [0, 0, 8, 1], trong: 1 },
].map(b => ({ ...b, bac: b.bac.split(' ') }));
const hz = n => 440 * 2 ** ((n - 69) / 12);

export function moTieng(layAm) { // layAm() trả về AudioContext, hoặc null khi đang tắt tiếng
  let bai = 0, i = 0, toi = 0, ong = null, h = 0;
  const not = (A, f, t, d, song, v, f2, ra) => { const o = A.createOscillator(), g = A.createGain(); o.type = song; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ra || A.destination); o.start(t); o.stop(t + d + .02); };
  let on = null; const xi = (A, t, d, v, loc, ra) => { if (!on || on.sampleRate !== A.sampleRate) { on = A.createBuffer(1, A.sampleRate * .4, A.sampleRate); const q = on.getChannelData(0); for (let k = 0; k < q.length; k++) q[k] = Math.random() * 2 - 1; } const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = on; f.type = 'bandpass'; f.frequency.value = loc; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(ra || A.destination); s.start(t); s.stop(t + d); };
  const ngat = () => { if (ong) { const g = ong; try { g.gain.cancelScheduledValues(0); g.gain.setValueAtTime(0, 0); } catch { /* bỏ qua */ } setTimeout(() => g.disconnect(), 60); } ong = null; };
  function nhip() {
    const b = BAI[bai - 1], A = b && layAm(); if (!A) return ngat(); if (!ong) { ong = A.createGain(); ong.gain.value = 1; ong.connect(A.destination); toi = A.currentTime + .06; } if (toi < A.currentTime - .3) toi = A.currentTime + .05;
    for (; toi < A.currentTime + .35; toi += b.nhip, i++) {
      const k = i % b.bac.length, n = b.bac[k], m = b.giai.length; if (n !== '.') not(A, hz(b.goc + 12 * Math.floor(n / m) + b.giai[n % m]), toi, b.nhip * 2.2, b.song, b.song === 'sine' ? .05 : b.song === 'triangle' ? .045 : .014, 0, ong);
      const t = b.goc - 24 + b.tram[Math.floor(i / 8) % 4]; if (k % 4 === 0) not(A, hz(t + (k % 8 ? 7 : 0)), toi, b.nhip * 3.4, 'triangle', .05, 0, ong); if (b.trong) { if (k % 4 === 0) not(A, 130, toi, .11, 'sine', .07, 45, ong); if (k % 4 === 2) xi(A, toi, .05, .03, 6500, ong); }
    }
  }
  return {
    bai(n) { if (n === bai) return; ngat(); bai = n; i = 0; clearInterval(h); h = n ? setInterval(nhip, 110) : 0; if (n) nhip(); }, get dang() { return bai; },
    keu(n) { const A = layAm(); if (!A) return; const t = A.currentTime; switch (n) {
      case 1: for (const [f, v] of [[880, .09], [1760, .04], [2637, .025]]) not(A, f, t, 1.3, 'sine', v); break;
      case 2: for (const d of [0, .2]) { not(A, 620, t + d, .15, 'sawtooth', .05, 380); not(A, 930, t + d, .13, 'square', .02, 560); } break;
      case 3: for (const d of [0, .16, .32, .4]) { not(A, 170, t + d, .2, 'sine', .2, 55); xi(A, t + d, .06, .07, 1800); } break;
      case 4: for (let k = 0; k < 11; k++) xi(A, t + k * .085 + Math.random() * .03, .07, .16, 1100 + Math.random() * 900); break;
      case 5: for (const d of [0, .24]) { not(A, 392, t + d, .18, 'square', .04); not(A, 494, t + d, .18, 'square', .04); } break;
      case 6: [0, 4, 7, 12, 16, 19, 24].forEach((s, k) => not(A, hz(72 + s), t + k * .065, .4, 'sine', .06)); break;
      case 'chem': xi(A, t, .13, .12, 2600); break; case 'phun': xi(A, t, .16, .05, 3400); break;
    } },
  };
}
