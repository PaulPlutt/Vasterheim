/* Västerheim – världskarta med fyra riken. Kräver Leaflet, rikesdata.js och index.html */
(function(){
"use strict";
const D=window.RIKESDATA,KX=3840/2212,KY=2887/1663;
const ll=(x,y)=>[2887-y*KY,x*KX],xy=c=>[c[1]/KX,(2887-c[0])/KY],ppw=()=>KX*Math.pow(2,map.getZoom());
const RIKEN=["sastron","vostea","oswia","fluisia"],NAMN={sastron:"Sastron",vostea:"Vostea",oswia:"Oswia",fluisia:"Fluisia"};
const GRA={sastron:[620,900],vostea:[1480,900],oswia:[1800,1290],fluisia:[1200,1490]};
const TYPER={gold:"Huvudstad",blue:"Stad",green:"By",grey:"Ruin",red:"Fara",black:"Grotta",violet:"Magisk plats",orange:"Landmärke"};
const TFARG=["green","blue","gold"],EGNA=["grey","red","black","violet","orange"];
const IK={grey:'<path d="M5 18V9l2-2v3h2V6l3 1v11M14 18v-7l3-2v9M4 18h16"/>',red:'<path d="M12 4l9 15H3z"/><path d="M12 10v4M12 16.5v.5"/>',black:'<path d="M3 19c0-9 4-14 9-14s9 5 9 14z"/><path d="M8.500 19c0-5 1.500-7 3.500-7s3.500 2 3.500 7z" fill="currentColor"/>',violet:'<path d="M12 3l2.300 6.700L21 12l-6.700 2.300L12 21l-2.300-6.700L3 12l6.700-2.300z"/>',orange:'<path d="M7 21V4M7 5h11l-3 4 3 4H7"/>'};
const IKF={grey:"#6b6459",red:"#a32018",black:"#2b2116",violet:"#6d3a8c",orange:"#a65a12"};
let rike=null,dold=false,lager=null,ytor={},basL=null,rikeL=null,poster=[],kartnamn={},vald=null,sjalv=false,namnKlara=false;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);

/* ---------- utseende ---------- */
const st=document.createElement("style");st.textContent=`
.rk-m{position:absolute;width:0!important;height:0!important;margin:0!important;border:0;background:none;font-family:"Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif;color:#2b2116}
.rk-i{position:absolute;left:0;top:0;transform:translate(-50%,-50%);border-radius:50%;background:#fffaf0;border:2px solid #2b2116;box-sizing:border-box;display:flex;align-items:center;justify-content:center;cursor:pointer}
.rk-i::before{content:"";position:absolute;inset:-9px;border-radius:50%}
.rk-t0 .rk-i{width:10px;height:10px}.rk-t1 .rk-i{width:16px;height:16px}.rk-t1 .rk-i::after{content:"";width:6px;height:6px;border-radius:50%;background:#2b2116}
.rk-t2 .rk-i{width:24px;height:24px;border-width:2.500px}.rk-t2 .rk-i svg{width:17px;height:17px}
.rk-e .rk-i{width:26px;height:26px;border-color:currentColor}.rk-e .rk-i svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.rk-m.rk-visad .rk-i{box-shadow:0 0 0 3px #1f9d55}.rk-m.rk-visad.vald .rk-i{box-shadow:0 0 0 3px #1f9d55,0 0 0 7px #f2c94c,0 0 0 9px #2b2116}
.rk-l{position:absolute;white-space:nowrap;font-weight:700;line-height:1;cursor:pointer;color:#2b2116;text-shadow:-1px -1px 0 #fffaf0,1px -1px 0 #fffaf0,-1px 1px 0 #fffaf0,1px 1px 0 #fffaf0,0 -2px 1px #fffaf0,0 2px 1px #fffaf0,-2px 0 1px #fffaf0,2px 0 1px #fffaf0,0 0 4px #fffaf0}
.rk-l.stor{text-transform:uppercase;letter-spacing:.12em}
.rk-m.vald .rk-i{box-shadow:0 0 0 4px #f2c94c,0 0 0 6px #2b2116}
.rk-m:focus-visible{outline:none}.rk-m:focus-visible .rk-i{box-shadow:0 0 0 4px #1f6feb}
.rk-n{position:absolute;white-space:nowrap;font-weight:700;line-height:1.05;text-align:center;pointer-events:none}
.rk-n.dm{pointer-events:auto;cursor:pointer}
.rk-n.l{color:#2b2116;text-shadow:0 0 3px #fffaf0,0 0 3px #fffaf0,0 0 5px #fffaf0}
.rk-n.v{color:#1f4f66;font-style:italic}
.rk-n.t{color:#2b2116;text-shadow:0 0 2px #fffaf0,0 0 3px #fffaf0,0 0 4px #fffaf0;pointer-events:auto;cursor:pointer}
.rk-n.t small{display:block;font-size:.82em;color:#5a3a22;margin-top:1px;font-weight:600}
.rk-n.g{pointer-events:auto;cursor:pointer;color:#7a7460;letter-spacing:.2em}.rk-n.g.v0{color:#2b2116;letter-spacing:.12em;text-shadow:0 0 3px #fffaf0,0 0 3px #fffaf0,0 0 6px #fffaf0}
#map{position:relative}
#rk-topp{position:absolute;left:12px;top:12px;z-index:1000;display:flex;gap:8px;flex-wrap:wrap;max-width:calc(100% - 24px)}
#rk-valj{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:1000;display:flex;gap:4px;padding:5px;background:rgba(11,29,33,.92);border:1px solid #447a82;border-radius:12px;max-width:calc(100% - 20px);box-sizing:border-box}
.rk-k{min-height:42px;padding:0 14px;border:1px solid #447a82;border-radius:9px;background:rgba(22,42,46,.95);color:#e8f1f2;font:600 14px "Segoe UI",system-ui,sans-serif;cursor:pointer;white-space:nowrap}
#rk-valj .rk-k{border-color:transparent;background:transparent}
.rk-k:hover{background:#2a4d53}#rk-valj .rk-k.pa{background:#f2c94c;color:#0b1d21}
.rk-k:focus-visible{outline:3px solid #f2c94c;outline-offset:1px}
#rk-panel{position:absolute;right:12px;top:12px;bottom:12px;width:330px;z-index:1003;background:#162a2e;border:1px solid #447a82;border-radius:12px;color:#fff;display:none;flex-direction:column;overflow:hidden;font-size:14px;line-height:1.45}
#rk-panel.oppen{display:flex}
#rk-panel header{display:flex;align-items:flex-start;gap:10px;padding:14px 14px 10px;border-bottom:1px solid #2a4d53}
#rk-panel h2{margin:0;font:700 21px/1.15 "Palatino Linotype",Palatino,Georgia,serif;color:#f2c94c;overflow-wrap:anywhere}
#rk-panel header p{margin:3px 0 0;color:#a9c3c8;font-size:13px}
#rk-panel .stang{margin-left:auto;width:40px;height:40px;flex:none;border:0;border-radius:9px;background:#2a4d53;color:#fff;font-size:18px;cursor:pointer}
#rk-panel .inne{padding:12px 14px 16px;overflow-y:auto;-webkit-overflow-scrolling:touch}
#rk-panel .inne>*:first-child{margin-top:0}
#rk-panel dl{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;margin:0 0 12px}#rk-panel dt{color:#a9c3c8}#rk-panel dd{margin:0;overflow-wrap:anywhere}
#rk-panel .txt{white-space:pre-line;margin:0 0 12px;overflow-wrap:anywhere}
#rk-panel .hem{border:1px dashed #e08a80;border-radius:8px;padding:9px 11px;margin:0 0 12px;color:#ffc9c2;white-space:pre-line}
#rk-panel .kn{display:block;width:100%;box-sizing:border-box;min-height:44px;margin:0 0 8px;padding:11px 12px;border:0;border-radius:9px;background:#2a4d53;color:#fff;font:600 14px "Segoe UI",system-ui,sans-serif;text-align:center;text-decoration:none;cursor:pointer}
#rk-panel .kn.g{background:#f2c94c;color:#0b1d21}#rk-panel .kn.r{background:#8f2c22}
#rk-panel h3{margin:14px 0 6px;font-size:13px;color:#a9c3c8;font-weight:600}
#rk-panel ul{list-style:none;margin:0 0 12px;padding:0}#rk-panel li button{display:flex;width:100%;justify-content:space-between;gap:10px;min-height:40px;align-items:center;background:none;border:0;border-bottom:1px solid #2a4d53;color:#fff;font:inherit;text-align:left;cursor:pointer;padding:6px 2px}#rk-panel li span{color:#a9c3c8;white-space:nowrap}
#rk-panel input{font-size:16px;padding:10px;margin-bottom:8px}#rk-panel img.fk{width:100%;max-width:300px;border-radius:8px;display:block}
#rk-tips{position:absolute;left:50%;top:62px;transform:translateX(-50%);z-index:999;background:rgba(11,29,33,.9);border-radius:9px;padding:9px 14px;font-size:14px;color:#fff;display:none;max-width:calc(100% - 60px);text-align:center}
@media(max-width:760px){
 #top-bar{padding:6px 8px;gap:8px;flex-direction:column;align-items:stretch}
 #filter-bar{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#filter-bar::-webkit-scrollbar{display:none}#filter-bar>*{flex:none;white-space:nowrap}
 .filter-btn{min-height:34px;font-size:13px}
 #top-bar>div:last-child{display:flex;overflow-x:auto;scrollbar-width:none}#top-bar>div:last-child>*{flex:none;white-space:nowrap}
 #dm-status{margin-left:auto}
 #rk-panel{left:0;right:0;top:auto;bottom:0;width:auto;max-height:62%;border-radius:14px 14px 0 0;border-width:1px 0 0;padding-bottom:env(safe-area-inset-bottom)}
 #rk-valj{gap:2px;padding:4px}#rk-valj .rk-k{padding:0 11px}
 #editor-panel:not(.editor-hidden){position:absolute;inset:0;width:100%;z-index:1100}
 #toggle-editor-btn.panel-open{right:15px;z-index:1101;top:8px}#toggle-editor-btn{top:64px}
}`;document.head.appendChild(st);

/* ---------- hjälp ---------- */
function inne(p,x,y){let s=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])s=!s;}return s;}
function rikeVid(x,y){for(const r of RIKEN)if(D[r].kust.some(p=>inne(p,x,y)))return r;let b=null,m=1e9;for(const r of RIKEN)for(const p of D[r].kust)for(const q of p){const d=(q[0]-x)**2+(q[1]-y)**2;if(d<m){m=d;b=r;}}return b;}
const mil=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*25/278;
const milT=m=>m<1?"under 1 mil":(m<10?m.toFixed(1).replace(".",",").replace(",0",""):Math.round(m))+" mil";
const nid=(r,s,i)=>r+"/"+s+"/"+i;
/* alla platser: de inritade orterna + allt i kalkylarket */
function allaPlatser(){
  const ut=[],tag=new Set(),rad=savedData;
  RIKEN.forEach(r=>D[r].orter.forEach(o=>{
    const kid=r+"/"+o[0];let i=rad.findIndex((m,j)=>!tag.has(j)&&m.kid===kid);
    if(i<0)i=rad.findIndex((m,j)=>!tag.has(j)&&!m.kid&&(m.name||"").trim().toLowerCase()===o[0].toLowerCase()&&rikeVid(...xy(m.coords))===r);
    if(i>=0)tag.add(i);const m=i>=0?rad[i]:null;
    const eget=m&&m.kid&&TYPER[m.type],ty=eget?TFARG.indexOf(m.type):o[1];ut.push({kid,i,m,n:m&&m.name||o[0],typ:ty<0?3:o[1]===2?2:Math.min(ty,1),farg:o[1]===2?"gold":eget?m.type:TFARG[o[1]],x:o[2],y:o[3],sida:o[4],r,fast:true});
  }));
  rad.forEach((m,i)=>{if(tag.has(i)||!m.name||!m.coords||!(m.coords[0]||m.coords[1]))return;const[x,y]=xy(m.coords),t=TFARG.indexOf(m.type);ut.push({i,m,n:m.name,typ:t<0?3:Math.min(t,1),farg:TYPER[m.type]?m.type:"orange",x,y,sida:"h",r:rikeVid(x,y),fast:false});});
  return isDM?ut:ut.filter(p=>p.m&&p.m.visad);
}

/* ---------- rita ---------- */
function mk(x,y,cls,html,klick,alt){
  const m=L.marker(ll(x,y),{icon:L.divIcon({className:"rk-m "+cls,html,iconSize:[0,0]}),keyboard:!!klick,interactive:!!klick,alt:alt||""});
  if(klick)m.on("click",klick);m.addTo(lager);const e=m.getElement();if(klick){e.setAttribute("role","button");e.setAttribute("aria-label",alt);e.addEventListener("keydown",v=>{if(v.key===" "){v.preventDefault();klick();}});}return m;
}
const STJ='<svg viewBox="0 0 24 24"><path fill="#b3261e" d="M12 2l2.900 6.700 7.100.700-5.400 4.800 1.600 7.100L12 17.600l-6.200 3.700 1.600-7.100L2 9.400l7.100-.700z"/></svg>';
function rita(){
  if(dold)return;if(!lager)lager=L.layerGroup().addTo(map);lager.clearLayers();poster=[];
  const P=allaPlatser().filter(p=>(activeFilter==="all"||p.farg===activeFilter));
  if(!rike){
    P.filter(p=>p.typ!==0||activeFilter!=="all").forEach(orten);
    RIKEN.filter(r=>!P.some(p=>p.r===r&&p.typ===2)).forEach(r=>{const a=D[r].orter.find(o=>o[1]===2)||[0,0,...GRA[r]];const m=mk(a[2],a[3],"",`<div class="rk-n g v0">${esc(NAMN[r].toUpperCase())}</div>`,()=>oppna(r),"Öppna "+NAMN[r]);poster.push({m,x:a[2],y:a[3],slag:"g",pr:0});});
  }else{
    P.filter(p=>p.r===rike).forEach(orten);
    RIKEN.filter(r=>r!==rike).forEach(r=>{const a=GRA[r];const m=mk(a[0],a[1],"",`<div class="rk-n g">${esc(NAMN[r].toUpperCase())}</div>`,()=>oppna(r),"Gå till "+NAMN[r]);poster.push({m,x:a[0],y:a[1],slag:"g",pr:1});});
    if(activeFilter==="all"){
      D[rike].namn.forEach((a,i)=>{const id=nid(rike,"n",a[0]),n=kartnamn[id]||a[0],s=a[1],k=isDM?()=>namnPanel(id,n.replace(/-\|/g,"").replace(/\|/g," "),s==="v"?"Vatten":"Landskap"):null;
        const m=mk(a[2],a[3],"",`<div class="rk-n ${s}${isDM?" dm":""}"${a[7]&&s==="l"?` style="color:${a[7]}"`:""}>${esc(n).replace(/\|/g,"<br>")}</div>`,k,"Ändra namnet "+n);poster.push({m,x:a[2],y:a[3],slag:s,f:a[4],rot:a[5],sp:a[6],pr:s==="l"?5:6});});
      D[rike].toppar.forEach(a=>{const id=nid(rike,"t",a[0]),n=kartnamn[id]||a[0];const m=mk(a[2],a[3],"",`<div class="rk-n t">${esc(n)}<small>▲ ${String(a[1]).replace(/(\d)(\d{3})$/,"$1 $2")}</small></div>`,()=>toppPanel(id,n,a[1]),n+", bergstopp");poster.push({m,x:a[2],y:a[3],slag:"t",pr:7});});
    }
  }
  stada();
}
function orten(p){
  const eg=p.typ===3,m=mk(p.x,p.y,(eg?"rk-e":"rk-t"+p.typ)+(isDM&&p.m&&p.m.visad?" rk-visad":""),`<div class="rk-i"${eg?` style="color:${IKF[p.farg]||"#a65a12"}"`:""}>${p.typ===2?STJ:eg?`<svg viewBox="0 0 24 24">${IK[p.farg]||IK.orange}</svg>`:""}</div><div class="rk-l${!rike&&p.typ===2?" stor":""}">${esc(p.n)}</div>`,()=>{if(!rike){oppna(p.r,p);}else visaPlats(p);},p.n+", "+(TYPER[p.farg]||"plats").toLowerCase());
  p.mark=m;if(vald&&nyckel(vald)===nyckel(p))m.getElement().classList.add("vald");
  m.setZIndexOffset(p.typ===2?900:p.typ===1?600:eg?500:300);
  poster.push({m,x:p.x,y:p.y,slag:"o",p,pr:p.typ===2?0:p.typ===1?2:eg?3:4});
}
const nyckel=p=>p.kid||"rad:"+p.n+Math.round(p.x)+","+Math.round(p.y);

/* visa så många namn som får plats, viktigast först */
function stada(){
  if(dold||!lager)return;const s=ppw(),g=Math.max(1,Math.min(1.5,s/2.2)),lagda=[];
  const fri=b=>!lagda.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]);
  const syns=q=>rike||q.slag!=="o"||q.p.typ===2||s>.55||activeFilter!=="all";
  const R=q=>q.p.typ===2?13:q.p.typ===3?14:q.p.typ===1?9:6;
  poster.forEach(q=>{q.e=q.m.getElement();q.X=q.x*s;q.Y=q.y*s;if(q.slag==="o"){const v=syns(q);q.e.style.display=v?"":"none";q.syns=v;if(v){const r=R(q);q.rb=[q.X-r,q.Y-r,q.X+r,q.Y+r];}}});
  poster.filter(q=>q.syns&&q.p.typ!==0).forEach(q=>lagda.push(q.rb));
  const byar=poster.filter(q=>q.syns&&q.p.typ===0).map(q=>q.rb);
  [...poster].sort((a,b)=>a.pr-b.pr).forEach(q=>{
    if(q.slag==="o"){
      if(!q.syns)return;const t=q.p.typ,l=q.e.querySelector(".rk-l"),f=(t===2?(rike?19:s<.3?14:24):t===1?15.5:t===3?13.5:13)*g;l.style.fontSize=f+"px";l.style.display="";
      const w=l.offsetWidth,h=f*1.05,r=R(q)+3,X=q.X,Y=q.Y;
      const alt={h:[r,-h/2],v:[-r-w,-h/2],o:[-w/2,-r-h],u:[-w/2,r]},ord=[q.p.sida,"h","v","u","o"].filter((a,i,c)=>c.indexOf(a)===i);
      let ok=false;if(t!==0||s>=.62||!rike)for(const a of ord){const[dx,dy]=alt[a],b=[X+dx-2,Y+dy-1,X+dx+w+2,Y+dy+h+1];if(lagda.some(z=>z!==q.rb&&b[0]<z[2]&&b[2]>z[0]&&b[1]<z[3]&&b[3]>z[1]))continue;if(byar.filter(z=>z!==q.rb&&b[0]<z[2]&&b[2]>z[0]&&b[1]<z[3]&&b[3]>z[1]).length>(t>0?1:0))continue;l.style.left=dx+"px";l.style.top=dy+"px";lagda.push(b);ok=true;break;}
      if(!ok)l.style.display="none";
    }else{
      const d=q.e.firstElementChild;let f,ok=true;
      if(q.slag==="g")f=Math.max(12,Math.min(40,s*24));
      else if(q.slag==="t"){f=11.5*g;ok=s>=.95;}
      else{f=q.f*s;if(f<9.5){f=q.f>8?9.5:f;}ok=f>=9;f=Math.min(f,44);d.style.letterSpacing=(q.sp*f/q.f)+"px";}
      d.style.fontSize=f+"px";d.style.display=ok?"":"none";if(!ok)return;
      const rot=q.rot||0;d.style.transform=`translate(-50%,-50%) rotate(${rot}deg)`;
      const w=d.offsetWidth,h=d.offsetHeight,a=rot*Math.PI/180,n=Math.max(1,Math.ceil(w/Math.max(h,10))),bs=[];
      if(rot)for(let i=0;i<n;i++){const u=(i+.5)/n*w-w/2,x=q.X+u*Math.cos(a),y=q.Y+u*Math.sin(a);bs.push([x-h*.45,y-h*.45,x+h*.45,y+h*.45]);}else bs.push([q.X-w/2,q.Y-h/2,q.X+w/2,q.Y+h/2]);
      if(q.slag!=="g"&&(!bs.every(fri)||(q.slag==="t"&&bs.some(b=>byar.some(z=>b[0]<z[2]&&b[2]>z[0]&&b[1]<z[3]&&b[3]>z[1]))))){d.style.display="none";return;}
      bs.forEach(b=>lagda.push(b));
    }
  });
}

/* ---------- lägen ---------- */
const ram=r=>{const a=D[r].ram;return L.latLngBounds(ll(a[0],a[3]),ll(a[2],a[1]));};
const pad=()=>({paddingTopLeft:[14,62],paddingBottomRight:[14,70]});
const varldRam=()=>L.latLngBounds(ll(75,1610),ll(2110,65));
function oppna(r,plats,flytta){
  vald=null;const bytt=rike!==r;rike=r;stangPanel(true);
  if(bytt){
    if(!basL)basL=L.imageOverlay("karta_bas.webp",worldBounds,{zIndex:2});
    const a=D[r].ruta,ny=L.imageOverlay("karta_"+r+".webp",[ll(a[0],a[3]),ll(a[2],a[1])],{zIndex:3}),gam=rikeL;rikeL=ny;
    ny.once("load",()=>{if(rikeL!==ny)return;if(gam)map.removeLayer(gam);if(!map.hasLayer(basL))basL.addTo(map);});
    ny.once("error",()=>{if(rikeL!==ny)return;if(gam)map.removeLayer(gam);status("❌ Hittar inte karta_"+r+".webp");});ny.addTo(map);
  }
  if(flytta!==false){sjalv=true;const o=pad();if(plats)map.setView(ll(plats.x,plats.y),Math.max(map.getBoundsZoom(ram(r)),-.4),{animate:true});else map.fitBounds(ram(r),o);setTimeout(()=>{sjalv=false;},900);}
  Object.values(ytor).forEach(y=>y.setStyle({opacity:0,fillOpacity:0}));
  try{sessionStorage.setItem("rk_rike",r);}catch(e){}
  knappar();rita();if(plats){const p=allaPlatser().find(q=>nyckel(q)===nyckel(plats));if(p)visaPlats(p);}
}
function varlden(flytta){
  rike=null;vald=null;stangPanel(true);if(rikeL){map.removeLayer(rikeL);rikeL=null;}if(basL)map.removeLayer(basL);
  try{sessionStorage.removeItem("rk_rike");}catch(e){}
  if(flytta!==false){sjalv=true;map.fitBounds(varldRam(),pad());setTimeout(()=>{sjalv=false;},900);}knappar();rita();
}
function knappar(){
  $("rk-hem").style.display=rike?"":"none";$("rk-fk").style.display=rike?"":"none";
  RIKEN.forEach(r=>{const b=$("rk-b-"+r);b.classList.toggle("pa",r===rike);b.setAttribute("aria-pressed",r===rike);});
}
/* zooma själv in i ett rike, eller ut igen */
map.on("zoomend",()=>{stada();if(sjalv||dold)return;const z=map.getZoom();
  if(!rike){if(z>=map.getBoundsZoom(varldRam())+1.6){const[x,y]=xy([map.getCenter().lat,map.getCenter().lng]);oppna(rikeVid(x,y),null,false);}}
  else if(z<=Math.max(map.getBoundsZoom(varldRam())+.05,map.getBoundsZoom(ram(rike))-1.4))varlden(false);});

/* ---------- panelen ---------- */
function panel(rub,und,html){$("rk-rub").textContent=rub;$("rk-und").textContent=und;const i=$("rk-inne");i.innerHTML=html;i.scrollTop=0;$("rk-panel").classList.add("oppen");$("rk-valj").style.visibility=innerWidth<=760?"hidden":"";}
function stangPanel(tyst){vald=null;$("rk-panel").classList.remove("oppen");$("rk-valj").style.visibility="";document.querySelectorAll(".rk-m.vald").forEach(e=>e.classList.remove("vald"));}
function visaPlats(p){
  vald=p;document.querySelectorAll(".rk-m.vald").forEach(e=>e.classList.remove("vald"));const q=poster.find(q=>q.p&&nyckel(q.p)===nyckel(p));if(q)q.m.getElement().classList.add("vald");
  const m=p.m||{},ort=p.typ<3;let h="";
  let u=[formatImgUrl(m.img1,"Bilder"),formatImgUrl(m.img2,"Bilder"),formatImgUrl(m.img3,"Bilder")];if(isDM)u.push(formatImgUrl(m.dimg1,"DM_Bilder"),formatImgUrl(m.dimg2,"DM_Bilder"));u=u.filter(Boolean);
  if(u.length)h+=`<div class="carousel-container">${u.length>1?'<button class="nav-btn prev" aria-label="Förra bilden" onclick="changeImg(this,-1)">&#10094;</button>':""}${u.map((a,i)=>`<img src="${esc(a)}" alt="" class="carousel-img ${i?"":"active"}" onerror="this.closest('.carousel-container').style.display='none'">`).join("")}${u.length>1?`<button class="nav-btn next" aria-label="Nästa bild" onclick="changeImg(this,1)">&#10095;</button><div class="img-counter">1/${u.length}</div>`:""}</div>`;
  const rader=[["Invånare",m.pop&&!isNaN(m.pop)?Number(m.pop).toLocaleString("sv-SE"):m.pop],["Styre",m.pol],["Resurser",m.res],["Fara",m.danger&&!isNaN(m.danger)?m.danger+" av 10":m.danger],["Kända personer",m.leaders],["Bekanta",m.allies]].filter(a=>a[1]&&String(a[1]).trim()&&a[1]!=="-");
  if(rader.length)h+="<dl>"+rader.map(a=>`<dt>${a[0]}</dt><dd>${esc(a[1])}</dd>`).join("")+"</dl>";
  if(m.desc)h+=`<p class="txt">${esc(m.desc)}</p>`;
  if(!rader.length&&!m.desc)h+=`<p class="txt">${isDM?"Inget är skrivet om platsen än. Tryck på Ändra för att lägga till.":"Inget är känt om platsen än."}</p>`;
  if(isDM&&m.secret)h+=`<div class="hem"><b>Bara för DM</b>\n${esc(m.secret)}</div>`;
  const key=m.orig||m.name||p.n;
  if(ort&&p.kid==="sastron/Sastron")h+=`<a class="kn g" href="${VH.lank("storstad.html?stad=Sastron")}">Gå in i staden</a>`;
  else if(ort&&m.pop)h+=`<button class="kn g" data-a="stad">Öppna stadskartan</button>`;
  if(isDM)h=`<button class="kn${m.visad?"":" g"}" data-a="visad" aria-pressed="${!!m.visad}">${m.visad?"Dölj för spelarna":"Visa för spelarna"}</button>`+h;
  if(isDM){h+=`<button class="kn" data-a="andra">Ändra namn och info</button>`;if(ort&&m.name)h+=`<button class="kn" data-a="bef">Generera befolkning</button>`;if(p.m)h+=`<button class="kn r" data-a="bort">${p.fast?"Töm infon":"Ta bort platsen"}</button>`;}
  const nara=allaPlatser().filter(a=>nyckel(a)!==nyckel(p)&&a.r===p.r).map(a=>[mil([a.x,a.y],[p.x,p.y]),a]).sort((a,b)=>a[0]-b[0]).slice(0,4);
  if(nara.length)h+="<h3>I närheten (fågelvägen)</h3><ul>"+nara.map((a,i)=>`<li><button data-n="${i}">${esc(a[1].n)}<span>${milT(a[0])}</span></button></li>`).join("")+"</ul>";
  panel(p.n,(TYPER[p.farg]||"Plats")+" i "+NAMN[p.r]+"s rike"+(isDM?m.visad?" · visas för spelarna":" · dold för spelarna":""),h);
  const I=$("rk-inne");I.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{const a=nara[+b.dataset.n][1];map.panTo(ll(a.x,a.y));visaPlats(a);});
  const on=(a,f)=>{const b=I.querySelector(`[data-a=${a}]`);if(b)b.onclick=f;};
  on("stad",()=>{stangPanel();openCityMap(key);});on("andra",()=>andra(p));on("visad",()=>sattVisad(p));on("bef",()=>generatePopulation(key));on("bort",()=>{deletePoint(p.i);});
  if(innerWidth<=760){const pt=map.latLngToContainerPoint(ll(p.x,p.y)),hh=map.getSize().y;if(pt.y>hh*.34)map.panBy([0,pt.y-hh*.2]);}
  else{const pt=map.latLngToContainerPoint(ll(p.x,p.y)),b=map.getSize().x-400;if(pt.x>b)map.panBy([pt.x-b+60,0]);}
}
/* ett tryck: visa eller dölj platsen för spelarna */
async function sattVisad(p){
  if(!window.__rkLaddat)return alert("Kartans data har inte laddats än. Vänta tills det står Synkad och försök igen.");
  let m=p.i>=0?savedData[p.i]:null,ny=false;
  if(!m){const c=ll(p.x,p.y).map(Math.round);m={name:p.n,type:p.farg,coords:c,pop:"",pol:"",res:"",danger:"",leaders:"",allies:"",desc:"",secret:"",kid:p.kid||"",orig:""};savedData.push(m);ny=true;}
  m.visad=!m.visad;const igen=()=>{rita();const q=allaPlatser().find(a=>nyckel(a)===nyckel(p));if(q&&vald&&nyckel(vald)===nyckel(p))visaPlats(q);};
  igen();status("Sparar...");
  try{await persistSavedDataToCloud();status("✅ Sparat");}catch(e){m.visad=!m.visad;if(ny){const i=savedData.indexOf(m);if(i>=0)savedData.splice(i,1);}igen();status("❌ Inte sparat");alert("Det gick inte att spara. "+e.message);}
}
function andra(p){
  stangPanel();if(!window.__rkLaddat)return alert("Kartans data har inte laddats än. Vänta tills det står Synkad och försök igen.");
  if(p.i>=0)prepareEdit(p.i);else{const c=ll(p.x,p.y);switchTab("place");setEditorOpen(true);$("node-name").value=p.n;$("node-type").value=p.farg;$("edit-index").value="-1";$("node-visad").checked=false;currentCoords=[Math.round(c[0]),Math.round(c[1])];}
  window.__rkKid=p.kid||"";window.__rkOrig=p.n;
}
function namnPanel(id,n,vad){
  panel(n,vad,`<label for="rk-nn">Namn</label><input id="rk-nn" value="${esc(n)}" maxlength="40"><button class="kn g" id="rk-ns">Spara namnet</button>${kartnamn[id]?'<button class="kn" id="rk-na">Återställ</button>':""}`);
  $("rk-ns").onclick=()=>{const v=$("rk-nn").value.trim();if(v)sparaNamn(id,vad==="Bergstopp"||/[a-zåäö]/.test(id.split("/")[2])?v:v.toUpperCase());};if($("rk-na"))$("rk-na").onclick=()=>sparaNamn(id,null);
}
function toppPanel(id,n,h){if(isDM)return namnPanel(id,n,"Bergstopp");panel(n,"Bergstopp",`<dl><dt>Höjd</dt><dd>${h.toLocaleString("sv-SE")} m</dd></dl>`);}
function status(t){const e=$("cloud-status");if(e)e.innerText=t;}
/* egna namn på landskap, vatten och berg: fliken "Kartnamn" */
async function hamtaNamn(){try{const j=await VH.hamta("sheet=Kartnamn");kartnamn={};j.forEach(a=>{if(a&&a[0]&&a[1]&&String(a[0]).includes("/"))kartnamn[a[0]]=String(a[1]);});namnKlara=true;rita();}catch(e){}}
async function sparaNamn(id,v){
  if(!namnKlara){await hamtaNamn();if(!namnKlara)return alert("Når inte kalkylarket just nu, så namnet kan inte sparas. Försök igen om en stund.");}
  if(v)kartnamn[id]=v;else delete kartnamn[id];stangPanel();rita();status("📤 Sparar...");
  try{await VH.skicka([["id","namn"],...Object.entries(kartnamn)],"Kartnamn");status("✅ Sparat");}catch(e){status("❌ Namnet sparades inte");alert("Namnet sparades inte. "+e.message);}
}

/* ---------- start ---------- */
const box=$("map");box.style.background="#a9cfd3";
const yta=document.createElement("div");yta.innerHTML=`<div id="rk-topp"><button class="rk-k" id="rk-hem">← Hela världen</button><button class="rk-k" id="rk-fk">Teckenförklaring</button></div><div id="rk-tips"></div><nav id="rk-valj" aria-label="Välj rike">${RIKEN.map(r=>`<button class="rk-k" id="rk-b-${r}">${NAMN[r]}</button>`).join("")}</nav><section id="rk-panel" aria-live="polite"><header><div><h2 id="rk-rub"></h2><p id="rk-und"></p></div><button class="stang" id="rk-stang" aria-label="Stäng">✕</button></header><div class="inne" id="rk-inne"></div></section>`;
[...yta.children].forEach(e=>{box.appendChild(e);L.DomEvent.disableClickPropagation(e);L.DomEvent.disableScrollPropagation(e);});
$("rk-panel").addEventListener("click",e=>e.stopPropagation());$("rk-hem").onclick=()=>varlden();$("rk-stang").onclick=()=>stangPanel();RIKEN.forEach(r=>$("rk-b-"+r).onclick=()=>oppna(r));
$("rk-fk").onclick=()=>panel("Teckenförklaring",NAMN[rike]+"s rike",`<img class="fk" src="forklaring_${rike}.webp" alt="Teckenförklaring för vägar, terräng och orter">`);
RIKEN.forEach(r=>{const y=ytor[r]=L.polygon(D[r].kust.map(p=>[p.map(q=>ll(q[0],q[1]))]),{color:"#fffaf0",weight:2.500,opacity:0,fillColor:"#fffaf0",fillOpacity:0,bubblingMouseEvents:true});y.addTo(map);
  y.on("mouseover",()=>{if(rike!==r&&!placingMode)y.setStyle({opacity:.95,fillOpacity:rike?.25:.12});});y.on("mouseout",()=>y.setStyle({opacity:0,fillOpacity:0}));y.on("click",()=>{if(!placingMode&&rike!==r)oppna(r);});});
map.on("click",()=>{if(!placingMode)stangPanel();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")stangPanel();});
new ResizeObserver(()=>{map.invalidateSize({pan:false});}).observe(box);
window.RK={rita,oppna,varlden,
  dolj(){dold=true;stangPanel();if(lager)lager.clearLayers();[basL,rikeL,...Object.values(ytor)].forEach(l=>l&&map.removeLayer(l));["rk-topp","rk-valj"].forEach(i=>$(i).style.display="none");},
  visa(){dold=false;["rk-topp","rk-valj"].forEach(i=>$(i).style.display="");Object.values(ytor).forEach(l=>l.addTo(map));const r=rike;rike=null;rikeL=null;r?oppna(r):varlden();},
  namn(){return kartnamn;},plats(n){return allaPlatser().find(p=>p.n===n);},visaPlats};
knappar();let f=null;try{if(/storstad/.test(document.referrer)||sessionStorage.getItem("vh_ater"))f=sessionStorage.getItem("rk_rike");sessionStorage.removeItem("vh_ater");}catch(e){}
f&&D[f]?oppna(f):varlden();hamtaNamn();
})();
