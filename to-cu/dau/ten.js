// Tên do người chơi tự đặt. Nạp trước mọi file khác, vì lời thoại Vượt ải ghép tên ngay lúc nạp trang.
// Lưu trên máy ở khoá 'tocu-dau-ten', gọn trong một gói: {v:1, nv:{mã võ sĩ: tên}, tr:{vai trong truyện: tên}}.
// Sau này chuyển lên máy chủ thì chỉ cần cất và trả lại đúng gói này. Tên mẫu đều là tên chung, không lấy của ai.
const TEN=(()=>{
  const KHOA='tocu-dau-ten',MAU={k:'Bờm',t:'Mận',q:'Tí',o:'Bống',b:'Mây',h:'Mun',l1:'Sen Xanh',l2:'Tre Vàng'};
  // tên đi thẳng vào lời thoại dạng HTML, nên chỉ nhận chữ, số, dấu cách và vài dấu thường gặp
  const sach=s=>String(s??'').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);
  let g={};try{g=JSON.parse(localStorage.getItem(KHOA)||'null')||{}}catch{}
  const loc=o=>{const r={};if(o&&typeof o==='object')for(const k of Object.keys(o).slice(0,60)){const v=sach(o[k]);if(v&&/^\w{1,16}$/.test(k))r[k]=v}return r};
  const nv=loc(g.nv),rieng=loc(g.tr),tr={};for(const k in MAU)tr[k]=rieng[k]||MAU[k];
  return{MAU,sach,nv,rieng,tr,cua:id=>nv[id]||CHARS.find(c=>c.id===id).n,
    luu(){try{localStorage.setItem(KHOA,JSON.stringify({v:1,nv:loc(nv),tr:rieng}))}catch{}}}})();
