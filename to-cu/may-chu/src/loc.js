// Lọc tin nhắn: che số điện thoại, địa chỉ trang web và từ xấu bằng dấu •••. Chạy ở máy chủ, không gọi AI.
// Không bộ lọc nào bắt được hết; phần còn lại nhờ nút Báo và người quản lý xem lại.
const CHE = '•••';
// Từ viết có dấu: chỉ bắt khi đúng cả dấu, để "các", "lớn", "buổi", "đeo" không bị che oan.
const CO_DAU = `lồn|lờn|cặc|cặk|kặc|kặk|buồi|địt|dịt mẹ|dịt má|đụ|đéo|déo|đếch|đách|đĩ|điếm|phò|chịch|nứng|dâm|hiếp|cứt|dái|vãi lồn|óc chó|đồ chó|thằng chó|ngu như chó|chó chết|chó má|chó đẻ|đồ ngu|thằng ngu|con ngu|ngu vl|khốn nạn|đồ khốn|thằng khốn|mất dạy|mẹ mày|má mày|bố mày|cha mày|con mẹ nó|mẹ kiếp|bà mẹ mày|đồ điên|thằng điên|con điên|súc vật|súc sinh|đi chết đi|chết mẹ|chết cha|khoe hàng|cởi truồng|khỏa thân|khoả thân|ảnh nóng|làm tình`.split('|');
// Từ viết không dấu hoặc viết tắt. Từ một chữ dễ trùng từ hiền thì chỉ bắt theo cụm.
const KHONG_DAU = `dm|dmm|dkm|dcm|dcmm|ddm|dme|dmay|vcl|vkl|vl|vlz|vcc|clgt|clm|cmm|cmn|cmnr|cc|loz|lozz|lonz|kak|cak|kac|djt|dit me|dit ma|dit con|dit bo|dit nhau|ditme|ditmemay|dume|duma|du me|du ma|deo biet|deo co|deo can|deo thich|deo hieu|deo cho|deo them|deo phai|deo ai|deo choi|deo muon|deo duoc|con cac|cai cac|nhu cac|an cac|dau cac|cu cac|cai lon|nhu lon|mat lon|vai lon|an lon|ve lon|lon me|lon ma|vai loz|dau buoi|nhu buoi|con buoi|oc cho|do cho|thang cho|ngu nhu cho|cho chet|cho ma|cho de|do ngu|thang ngu|con ngu|khon nan|do khon|mat day|me may|ma may|bo may|con di|lam di|chich nhau|hiep dam|nung|suc vat|di chet di|chet me|khoe hang|coi truong|khoa than|lam tinh|sex|sexy|porn|xnxx|xvideos|hentai|nude|fuck|fuk|fck|fucking|fucker|shit|bitch|asshole|bastard|dick|pussy|cunt|nigga|nigger|whore|slut|wtf|stfu`.split('|');
const GIONG = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', і: 'i', ѕ: 's', ԁ: 'd', ɡ: 'g', ı: 'i' }, SO_CHU = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', $: 's', '!': 'i' };
const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').normalize('NFC');
const gon = s => s.replace(/([^\d])\1+/gu, '$1');
// dấu thanh đặt kiểu cũ hay mới đều thành một: so phần chữ và phần dấu riêng ra
const dauThanh = s => { const d = s.normalize('NFD'), t = (d.match(/[\u0300\u0301\u0303\u0309\u0323]/g) || []).join(''); return d.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC') + '\u0001' + t; };
const A = new Set(CO_DAU.flatMap(c => [c, gon(c)]).map(c => c.split(' ').map(dauThanh).join(' '))), P = new Set(KHONG_DAU.flatMap(c => gon(c).length > 2 ? [c, gon(c)] : [c]).filter(c => !['as', 'di'].includes(c)));
const MAU = [...new Set([...CO_DAU, ...KHONG_DAU])].filter(c => !c.includes(' ') && c.length > 2 && c.length < 8); // để dò kiểu thay chữ bằng dấu sao: l*n, đ*t

function laXau(cum) { // cum: mảng các chữ liền nhau, đã viết thường
  const xet = f => { const w = cum.map(f); if (A.has(w.map(dauThanh).join(' '))) return true; const p = w.map(boDau); return w.every((x, i) => x.replace(/đ/g, 'd') === p[i]) && P.has(p.join(' ')); };
  const doi = s => /[a-zà-ỹđ]/i.test(s) ? [...s].map(c => SO_CHU[c] || c).join('') : s, sach = s => doi(s).replace(/[^\p{L}\p{N}]/gu, '');
  return xet(s => s) || xet(sach) || xet(s => gon(sach(s))) || xet(s => gon(sach(s)).replace(/z$/, '')) || xet(s => gon(sach(s)).replace(/j/g, 'i').replace(/k$/, 'c'));
}
// dò nhanh trước khi so kỹ, để tin toàn chữ rời cũng không tốn máy
const tron = s => gon(boDau([...s].map(c => SO_CHU[c] || c).join('')).replace(/[^\p{L}\p{N}]/gu, '').replace(/j/g, 'i').replace(/k/g, 'c')).replace(/z$/, '');
const DAU_CUM = new Set([...CO_DAU, ...KHONG_DAU].filter(c => c.includes(' ')).map(c => tron(c.split(' ')[0]))), LIEN = new Set([...CO_DAU, ...KHONG_DAU].filter(c => !c.includes(' ')).map(tron));
const saoXau = s => { if (!/[\p{L}][*#_]+[\p{L}]/u.test(s)) return false; const c = [...s.replace(/[*#_]+/g, '*')]; return MAU.some(m => { const k = [...boDau(m)]; return k.length === c.length && k.every((x, i) => c[i] === '*' || boDau(c[i]) === x); }); };

const CHU_SO = { không: 0, khong: 0, một: 1, mot: 1, mốt: 1, hai: 2, ba: 3, bốn: 4, bon: 4, tư: 4, năm: 5, nam: 5, lăm: 5, sáu: 6, sau: 6, bảy: 7, bẩy: 7, bay: 7, tám: 8, tam: 8, chín: 9, chin: 9 };
const soCua = w => { if (Object.hasOwn(CHU_SO, w)) return 1; const t = w.replace(/[^\p{L}\p{N}]/gu, ''); return /\d/.test(t) && /^[\doil]+$/.test(t) ? t.length : 0; };
const DUOI = 'com|net|org|vn|io|gg|me|tv|co|info|xyz|link|site|online|app|dev|shop|club|top|ly|be|ru|cn|us|uk|edu|gov|biz|store|live|pro|fun|cc|to';
const WEB = [
  /(?:https?|ftp|wss?)\s*[:：]\s*\/\s*\/\s*\S*/giu, /\bwww\s*[.,]\s*\S+/giu, /[\p{L}\p{N}._%+-]+\s?@\s?[\p{L}\p{N}-]+(?:\s?\.\s?[\p{L}\p{N}-]+)+/giu, /(?<![\p{L}\p{N}])@[\p{L}\p{N}_.]{3,}/giu,
  new RegExp(`(?<![\\p{L}\\p{N}])[a-z0-9][a-z0-9-]*(?:\\s?\\.\\s?[\\p{L}\\p{N}-]+)*(?:\\.|\\s+\\.\\s*|\\s*[(\\[]\\s*(?:\\.|dot|chấm|cham)\\s*[)\\]]\\s*|\\s+(?:dot|chấm|cham)\\s+)(?:${DUOI})(?![\\p{L}\\p{N}])(?:\\s*\\/\\S*)?`, 'giu'),
  /(?:\d{1,3}\.){3}\d{1,3}(?:[:/]\S*)?/gu,
];

export const sachChu = v => { const s = String(v ?? '').normalize('NFKC').replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/[\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u206f\u3164\ufeff]/g, '').replace(/\p{M}{3,}/gu, '').replace(/\s+/g, ' ').trim(); return [...s].slice(0, 200).join('').trim(); };
const tachChu = s => [...s.matchAll(/[\p{L}\p{M}\p{N}@$!*#_]+/gu)].map(m => ({ a: m.index, b: m.index + m[0].length, w: [...m[0].toLowerCase()].map(c => GIONG[c] || c).join('') }));

// truoc: các tin vừa gửi của cùng người, để bắt số điện thoại bị chẻ ra nhiều tin
export function loc(chu, truoc = []) {
  const s = sachChu(chu), che = []; for (const r of WEB) for (const m of s.matchAll(r)) che.push([m.index, m.index + m[0].length]);
  const T = tachChu(s);
  // số điện thoại: từ 8 chữ số liền nhau trở lên, kể cả cách nhau bằng dấu hoặc đọc bằng chữ
  let i = 0; while (i < T.length) { let j = i, n = 0; while (j < T.length && soCua(T[j].w) && (j === i || T[j].a - T[j - 1].b <= 4)) n += soCua(T[j++].w); if (n >= 8) che.push([T[i].a, T[j - 1].b]); i = Math.max(j, i + 1); }
  const chiSo = x => { const L = tachChu(x), n = L.reduce((a, t) => a + soCua(t.w), 0); return n >= 1 && L.filter(t => !soCua(t.w)).length <= 1 ? n : 0; };
  if (chiSo(s)) { let n = chiSo(s); for (const x of truoc) { const k = chiSo(x) || (x.includes(CHE) ? 8 : 0); if (!k) break; n += k; } if (n >= 8 && truoc.length) che.push([0, s.length]); }
  // từ xấu: cụm tới 4 chữ, và chữ bị tách rời từng ký tự (đ ị t, v.c.l)
  for (let a = 0; a < T.length; a++) {
    if (saoXau(T[a].w)) che.push([T[a].a, T[a].b]);
    const nhieu = DAU_CUM.has(tron(T[a].w)) ? 4 : 1; for (let n = 1; n <= nhieu && a + n <= T.length; n++) if (laXau(T.slice(a, a + n).map(t => t.w))) che.push([T[a].a, T[a + n - 1].b]);
    if ([...T[a].w].length === 1 && (!a || [...T[a - 1].w].length > 1 || T[a].a - T[a - 1].b > 3)) {
      let e = a; while (e + 1 < T.length && [...T[e + 1].w].length === 1 && T[e + 1].a - T[e].b <= 3) e++;
      const C = T.slice(a, e + 1).map(t => t.w), R = C.map(c => boDau(SO_CHU[c] || c).replace('j', 'i').replace('k', 'c'));
      for (let x = a; x < e; x++) for (let y = Math.min(e, x + 7); y > x; y--) if (LIEN.has(gon(R.slice(x - a, y - a + 1).join('')).replace(/z$/, '')) && laXau([T.slice(x, y + 1).map(t => t.w).join('')])) { che.push([T[x].a, T[y].b]); break; }
    }
  }
  if (!che.length) return { chu: s, che: 0 };
  che.sort((x, y) => x[0] - y[0]); let ra = '', p = 0; for (const [a, b] of che) { if (b <= p) continue; if (a >= p) ra += s.slice(p, a) + CHE; p = b; } return { chu: ra + s.slice(p), che: 1 };
}
