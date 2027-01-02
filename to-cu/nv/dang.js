// Thế đứng: góc vai/khuỷu (aF, aB) và hông/gối (lF, lB) tính bằng độ, l là độ ngả người.
const S = Math.sin;
export const THE = {
  dung: t => ({ l: 1, aF: [6 + S(t * 2) * 3, 14], aB: [-4 - S(t * 2) * 3, 14], lF: [4, -4], lB: [-4, -4] }),
  di(t) { const s = S(t * 9); return { l: 7, aF: [-s * 42, 34], aB: [s * 42, 34], lF: [s * 40, -12 - Math.max(0, -s) * 44], lB: [-s * 40, -12 - Math.max(0, s) * 44] }; },
  vay: t => ({ l: 0, aF: [160 + S(t * 9) * 16, 12], aB: [-4, 14], lF: [4, -4], lB: [-4, -4] }),
  dap: t => ({ l: 5, aF: [118 + S(t * 8) * 9, 10], aB: [-8, 16], lF: [8, -6], lB: [-8, -6] }),
  mung: t => ({ l: 0, aF: [165 + S(t * 11) * 12, 8], aB: [165 - S(t * 11) * 12, 8], lF: [14 * Math.abs(S(t * 6)), -20 * Math.abs(S(t * 6))], lB: [-6, -8] }),
  nhay(t) { const s = S(t * 7); return { l: s * 7, aF: [70 + s * 50, 60], aB: [70 - s * 50, 60], lF: [18 + s * 18, -28 - s * 20], lB: [18 - s * 18, -28 + s * 20] }; },
};
export function pha(a, b, k) {
  if (!a) return b; const m = (x, y) => x + (y - x) * k, o = { l: m(a.l, b.l) };
  for (const q of ['aF', 'aB', 'lF', 'lB']) o[q] = [m(a[q][0], b[q][0]), m(a[q][1], b[q][1])]; return o;
}
