// Kết nối trong một tổ. Ai có cùng mã tổ thì thấy nhau.
// Tin đi qua trạm chuyển tiếp MQTT công cộng (cùng loại hai game kia đang dùng) nên mọi tin đều khoá bằng AES-GCM,
// chìa và tên kênh suy ra từ mã tổ. Không có mã thì không đọc được và không chen vào được.
const TRAM = globalThis.TOCU_TRAM || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const enc = new TextEncoder(), dec = new TextDecoder(), CHU = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const maMoi = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => CHU[b & 31]).join('');
export const chuanMa = v => { const s = String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return s.length === 8 && [...s].every(c => CHU.includes(c)) ? s : ''; };
export const dep = m => m.slice(0, 4) + '-' + m.slice(4);
const chuoi = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
function goi(loai, ...phan) {
  let n = phan.reduce((a, p) => a + p.length, 0); const dau = [loai]; do { let b = n % 128; n = n >> 7; if (n) b |= 128; dau.push(b); } while (n);
  const o = new Uint8Array(dau.length + phan.reduce((a, p) => a + p.length, 0)); o.set(dau); let i = dau.length; for (const p of phan) { o.set(p, i); i += p.length; } return o;
}
function tram(url, kenh, nhan, doi) { // MQTT 3.1.1, chỉ QoS 0
  let ws, xong = false, thoi = false, lan = 0, nghe = 0, ping, hen;
  function mo() {
    if (thoi) return; let buf = new Uint8Array(0); try { ws = new WebSocket(url, 'mqtt'); } catch { return; }
    ws.binaryType = 'arraybuffer'; nghe = Date.now();
    ws.onopen = () => ws.send(goi(0x10, chuoi('MQTT'), [4, 2, 0, 40], chuoi('tc' + maMoi() + maMoi())));
    ws.onmessage = e => {
      nghe = Date.now(); const a = new Uint8Array(e.data), j = new Uint8Array(buf.length + a.length); j.set(buf); j.set(a, buf.length); buf = j;
      for (;;) {
        if (buf.length < 2) return; let n = 0, m = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; n += (b & 127) * m; m *= 128; } while (b & 128 && i < 5);
        if (buf.length < i + n) return; const t = buf[0] >> 4, p = buf.slice(i, i + n); buf = buf.slice(i + n);
        if (t === 2) { if (p[1]) return ws.close(); ws.send(goi(0x82, [0, 1], chuoi(kenh), [0])); }
        else if (t === 9) { xong = true; lan = 0; doi(); }
        else if (t === 3 && p.length < 9000) nhan(p.slice(2 + (p[0] << 8 | p[1])));
      }
    };
    ws.onclose = () => { const cu = xong; xong = false; if (cu) doi(); if (!thoi) hen = setTimeout(mo, Math.min(20000, 1500 * 2 ** lan++)); };
  }
  ping = setInterval(() => { if (!ws || ws.readyState !== 1) return; if (Date.now() - nghe > 45000) ws.close(); else ws.send(goi(0xc0)); }, 15000); mo();
  return { get on() { return xong; }, gui(b) { if (xong && ws.readyState === 1 && ws.bufferedAmount < 20000) ws.send(goi(0x30, chuoi(kenh), b)); }, dong() { thoi = true; clearInterval(ping); clearTimeout(hen); try { ws.close(); } catch { /* đã đóng */ } } };
}
// nhan(tin): tin đã mở khoá; doi(số trạm đang nối)
export async function vaoTo(ma, nhan, doi) {
  const goc = await crypto.subtle.importKey('raw', enc.encode('tocu:' + ma), 'PBKDF2', false, ['deriveBits']);
  const bit = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('to-cu-v1'), iterations: 150000 }, goc, 384));
  const khoa = await crypto.subtle.importKey('raw', bit.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const kenh = 'tocu1/' + [...bit.slice(32)].map(b => b.toString(16).padStart(2, '0')).join('');
  let het = false; const mo = async b => {
    if (het || b.length < 30) return; let o; try { o = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, khoa, b.slice(12)))); } catch { return; }
    if (!het && o && typeof o === 'object') nhan(o);
  };
  const L = TRAM.map(u => tram(u, kenh, mo, () => { if (!het) doi(L.filter(t => t.on).length); }));
  return {
    async gui(o) { if (!L.some(t => t.on)) return; const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, khoa, enc.encode(JSON.stringify(o)))), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12); L.forEach(t => t.gui(b)); },
    dong() { het = true; L.forEach(t => t.dong()); },
  };
}
