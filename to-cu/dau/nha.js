// Bảng "Đặt tên cả nhà": tên 24 võ sĩ và tên các vai trong truyện Vượt ải.
(()=>{
const VAI=[['k','Chàng trai, sau này là bố'],['t','Cô gái, sau này là mẹ'],['q','Con trai'],['o','Con gái'],['b','Bà ngoại'],['h','Cú kể chuyện'],['l1','Làng nhà trai'],['l2','Làng nhà gái']];
const st=document.createElement('style');st.textContent=`#nha{display:none;flex:1;flex-direction:column;height:100%;background:var(--sky)}[data-screen=nha] #nha{display:flex}[data-screen=nha] #stage{display:none}
#nha .in>p{color:#fff;font-weight:700;margin:0 0 12px}#nha .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:20px}
#nha label{display:grid;grid-template-columns:64px 1fr;gap:2px 10px;align-items:center;background:var(--paper);border:3px solid var(--ink);border-radius:14px;padding:8px 10px;font-weight:700;font-size:14px}
#nha label.v{grid-template-columns:1fr}#nha canvas{width:64px;height:64px;grid-row:1/3;background:#bfe3ff;border-radius:10px}#nha input{width:100%;min-height:44px;font:700 17px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:var(--ink);background:#fff;border:2px solid var(--ink);border-radius:9px;padding:6px 10px;-webkit-user-select:text;user-select:text}`;document.head.append(st);
let doi=0,hoi=0;const than=()=>document.querySelector('#nha .in');
function ve(){
  than().innerHTML=`<p>Gõ tên bạn thích cho từng người, để trống thì dùng tên mẫu. Nên đặt biệt danh, vì người chơi cùng phòng sẽ nhìn thấy tên võ sĩ.</p>
  <h3>Võ sĩ</h3><div class="gr">${CHARS.map((c,i)=>`<label><canvas></canvas><span>${esc(c.n)}</span><input data-nv="${c.id}" maxlength="14" autocomplete="off" placeholder="${esc(c.n)}" value="${esc(TEN.nv[c.id]||'')}"></label>`).join('')}</div>
  <h3>Truyện Vượt ải</h3><div class="gr">${VAI.map(([k,n])=>`<label class="v"><span>${n}</span><input data-tr="${k}" maxlength="14" autocomplete="off" placeholder="${esc(TEN.MAU[k])}" value="${esc(TEN.rieng[k]||'')}"></label>`).join('')}</div><button id="btenmau">Xoá hết, về tên mẫu</button>`;
  than().querySelectorAll('canvas').forEach((c,i)=>face(c,i));than().scrollTop=0}
document.addEventListener('input',e=>{const d=e.target.dataset;if(!d||!d.nv&&!d.tr)return;const o=d.nv?TEN.nv:TEN.rieng,k=d.nv||d.tr,v=TEN.sach(e.target.value);if(v)o[k]=v;else delete o[k];if(d.tr)doi=1;TEN.luu()});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='bten'){netLeave();doi=hoi=0;show('nha');ve()}
  else if(t.id==='btenmau'){if(!hoi){hoi=1;t.textContent='Xoá thật? Bấm lần nữa';return}for(const o of[TEN.nv,TEN.rieng])for(const k in o)delete o[k];TEN.luu();doi=1;hoi=0;ve()}
  // lời thoại đã ghép tên lúc nạp trang, nên đổi tên trong truyện thì nạp lại
  else if(t.id==='bback4'){if(doi)location.replace(location.pathname);else title()}});
})();
