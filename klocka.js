/* klocka.js – klocka, dagsrutiner och gående människor.
   Kräver invanare.js (HUSH, IDX, ARB, hushall, husNamn, persOvr …) och kartkoden (LAY, CACHE, V, ap, valj, valjBygg, gaTillPers). */
(function(){
const TIDK="vh_tid_"+(window.STADSNAMN||"stad");
function torgNar(d,pos){const all=[];LAY.D.forEach((dd,di)=>{const tp=CACHE[di]&&CACHE[di].info&&CACHE[di].info.torgPos;if(tp)tp.forEach(t=>all.push({x:t[0],y:t[1],r:t[2],d:di}));});
  let best=null,bd=1e18;for(const t of all){const q=Math.hypot(t.x-pos.x,t.y-pos.y)+(t.d===d?-300:0);if(q<bd){bd=q;best=t;}}return best;}
const VDAG=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const vd=d=>(((d-1)%7)+7)%7;
const S={min:420,dag:1,fart:0,dir:1,visa:true};
try{const j=JSON.parse(localStorage.getItem(TIDK)||"null");if(j&&typeof j.min==="number"){S.min=j.min;S.dag=j.dag||1;}}catch(e){}
const hh=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");};
const FARTER=[["0,05 min/s (mycket långsamt)",.05],["0,1 min/s",.1],["0,25 min/s",.25],["0,5 min/s",.5],["1 min/s",1],["2 min/s",2],["5 min/s",5],["20 min/s",20],["1 tim/s",60]];
// ---------- UI ----------
const sp=document.getElementById("sparat");
if(sp){sp.insertAdjacentHTML("beforebegin",`<div class="box" id="klocka"><h3>Klocka</h3>
 <div style="display:flex;align-items:baseline;gap:10px"><span id="kl_tid" style="font:600 28px system-ui">07:00</span><small id="kl_dag">Dag 1</small></div>
 <input type="range" id="kl_sl" min="0" max="1439" step="1" style="width:100%">
 <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:4px 0"><button class="sm" id="kl_play">▶ Starta</button><select id="kl_fart" style="background:#26241f;color:#eee;border:1px solid #666;border-radius:6px;padding:5px">${FARTER.map((f,i)=>`<option value="${f[1]}"${i===2?" selected":""}>${f[0]}</option>`).join("")}</select>
 <label style="font-size:13px"><input type="checkbox" id="kl_back"> baklänges</label></div>
 <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="sec sm" data-h="-60">−1 tim</button><button class="sec sm" data-h="60">+1 tim</button><button class="sec sm" data-set="360">06:00</button><button class="sec sm" data-set="720">12:00</button><button class="sec sm" data-set="1080">18:00</button><button class="sec sm" data-set="1380">23:00</button></div>
 <label style="font-size:13px;display:block;margin-top:4px"><input type="checkbox" id="kl_vis" checked> Visa människor (zooma in)</label>
 <small id="kl_info"></small></div>`);}
const $=id=>document.getElementById(id);
function visaTid(){const t=$("kl_tid");if(!t)return;t.textContent=hh(S.min);$("kl_dag").textContent=VDAG[vd(S.dag)]+" · dag "+S.dag;$("kl_sl").value=Math.floor(S.min)%1440;}
function sattTid(m){S.min=((m%1440)+1440)%1440;urvalNu=true;visaTid();}
if(sp){$("kl_play").onclick=()=>{S.fart=S.fart>0?0:+$("kl_fart").value;$("kl_play").textContent=S.fart>0?"⏸ Paus":"▶ Starta";};
 $("kl_fart").onchange=()=>{if(S.fart>0)S.fart=+$("kl_fart").value;};
 $("kl_back").onchange=()=>{S.dir=$("kl_back").checked?-1:1;};
 $("kl_sl").oninput=()=>sattTid(+$("kl_sl").value);
 $("kl_vis").onchange=()=>{S.visa=$("kl_vis").checked;urvalNu=true;};
 document.querySelectorAll("#klocka [data-h]").forEach(b=>b.onclick=()=>{const m=S.min+ +b.dataset.h;if(m>=1440)S.dag++;if(m<0)S.dag=Math.max(1,S.dag-1);sattTid(m);});
 document.querySelectorAll("#klocka [data-set]").forEach(b=>b.onclick=()=>sattTid(+b.dataset.set));visaTid();}
// ---------- gatunät ----------
const GR={ok:false};
function byggGraf(){if(GR.ok)return;const X=[],Y=[],E=[],map=new Map();
  const nid=(x,y)=>{const k=Math.round(x*4)+"_"+Math.round(y*4);let v=map.get(k);if(v===undefined){v=X.length;map.set(k,v);X.push(x);Y.push(y);}return v;};
  const add=(a,b)=>{if(a!==b)E.push(a,b);};
  for(const d in CACHE){const g=CACHE[d].info&&CACHE[d].info.gator;if(!g)continue;const s=g.s;for(let i=0;i<s.length;i+=4)add(nid(s[i],s[i+1]),nid(s[i+2],s[i+3]));}
  const nD=X.length,cs=40,H=new Map(),hk=(x,y)=>Math.floor(x/cs)+"_"+Math.floor(y/cs);
  const put=i=>{const k=hk(X[i],Y[i]);let a=H.get(k);if(!a)H.set(k,a=[]);a.push(i);};
  for(let i=0;i<nD;i++)put(i);
  const near=(x,y,maxD,lim)=>{let best=-1,bd=maxD,r=Math.ceil(maxD/cs);const cx=Math.floor(x/cs),cy=Math.floor(y/cs);
    for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){const a=H.get((cx+dx)+"_"+(cy+dy));if(!a)continue;for(const i of a){if(i>=lim)continue;const d=Math.hypot(X[i]-x,Y[i]-y);if(d<bd){bd=d;best=i;}}}return best;};
  const road=[];
  for(const l of (LAY.vag||[])){const P=l.pts;let prev=-1;const ids=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/30));for(let k=(i===0?0:1);k<=n;k++){const id=nid(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n);if(prev>=0)add(prev,id);prev=id;ids.push(id);}}
    if(ids.length)road.push(ids);}
  for(const ids of road){ids.forEach((id,q)=>{const j=near(X[id],Y[id],(q===0||q===ids.length-1)?170:22,nD);if(j>=0)add(id,j);});}
  for(let i=nD;i<X.length;i++)put(i);
  const N=X.length,deg=new Int32Array(N+1);for(let i=0;i<E.length;i+=2){deg[E[i]]++;deg[E[i+1]]++;}
  const off=new Int32Array(N+1);for(let i=0;i<N;i++)off[i+1]=off[i]+deg[i];const pos=off.slice(0,N),to=new Int32Array(off[N]),wt=new Float32Array(off[N]);
  for(let i=0;i<E.length;i+=2){const a=E[i],b=E[i+1],w=Math.hypot(X[a]-X[b],Y[a]-Y[b]);to[pos[a]]=b;wt[pos[a]++]=w;to[pos[b]]=a;wt[pos[b]++]=w;}
  Object.assign(GR,{ok:true,X,Y,N,off,to,wt,H,cs,near:(x,y,m)=>near(x,y,m,N),g:new Float64Array(N),st:new Int32Array(N),cl:new Int32Array(N),from:new Int32Array(N),v:0,cache:new Map()});}
function stig(ax,ay,bx,by){byggGraf();const na=GR.near(ax,ay,1200),nb=GR.near(bx,by,1200);if(na<0||nb<0)return null;
  const key=na+"|"+nb;if(GR.cache.has(key))return GR.cache.get(key);
  const {X,Y,off,to,wt,g,st,cl,from}=GR,v=++GR.v;const hx=i=>Math.hypot(X[i]-X[nb],Y[i]-Y[nb]);
  const hp=[],hf=[];const push=(f,n)=>{let i=hp.length;hp.push(n);hf.push(f);while(i>0){const p=(i-1)>>1;if(hf[p]<=hf[i])break;[hf[p],hf[i]]=[hf[i],hf[p]];[hp[p],hp[i]]=[hp[i],hp[p]];i=p;}};
  const pop=()=>{const n=hp[0],l=hp.pop(),lf=hf.pop();if(hp.length){hp[0]=l;hf[0]=lf;let i=0;for(;;){let c=2*i+1;if(c>=hp.length)break;if(c+1<hp.length&&hf[c+1]<hf[c])c++;if(hf[i]<=hf[c])break;[hf[i],hf[c]]=[hf[c],hf[i]];[hp[i],hp[c]]=[hp[c],hp[i]];i=c;}}return n;};
  g[na]=0;st[na]=v;from[na]=-1;push(hx(na),na);let found=false;
  while(hp.length){const n=pop();if(cl[n]===v)continue;cl[n]=v;if(n===nb){found=true;break;}
    for(let e=off[n];e<off[n+1];e++){const m=to[e],ng=g[n]+wt[e];if(st[m]!==v||ng<g[m]){st[m]=v;g[m]=ng;from[m]=n;push(ng+hx(m),m);}}}
  let res=null;if(found){const pts=[];for(let n=nb;n!==-1;n=from[n])pts.push([X[n],Y[n]]);pts.reverse();const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));res={pts,cum,len:cum[cum.length-1]};}
  GR.cache.set(key,res);return res;}
function along(P,f){if(!P||P.len<1e-6)return null;const s=Math.max(0,Math.min(1,f))*P.len;let lo=0,hi=P.cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(P.cum[m]<=s)lo=m;else hi=m;}
  const a=P.pts[lo],b=P.pts[hi],seg=P.cum[hi]-P.cum[lo]||1,u=(s-P.cum[lo])/seg;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];}
// ---------- platser: butiker och krogar per stadsdel ----------
let LST=null;
function lista(){if(LST)return LST;LST={shop:[],krog:[],lager:[],tempel:[],hall:[]};LAY.D.forEach((d,di)=>{const ids=idLista(di);LST.shop[di]=[];LST.krog[di]=[];LST.lager[di]=[];LST.tempel[di]=[];LST.hall[di]=[];CACHE[di].bygg.forEach((b,i)=>{const o={x:b.x,y:b.y,hus:ids[i]};
  if(b.typ==="Handel")LST.shop[di].push(o);else if(b.typ==="Taverna"||b.typ==="Värdshus")LST.krog[di].push(o);else if(b.typ==="Lager")LST.lager[di].push(o);else if(b.typ==="Religiös")LST.tempel[di].push(o);if(/^Marknadshall/.test(b.namn))LST.hall[di].push(o);});});return LST;}
const narm=(arr,pos,k,R)=>{if(!arr.length)return null;const s=arr.map(o=>[Math.hypot(o.x-pos.x,o.y-pos.y),o]).sort((a,b)=>a[0]-b[0]).slice(0,k);return s[Math.floor(R()*s.length)][1];};
// ---------- dagsplan ----------
function plan(p,dag){dag=dag||S.dag;const pc=p._pls||(p._pls={});if(pc[dag])return pc[dag];const ks=Object.keys(pc);if(ks.length>3)for(const k of ks)if(Math.abs(k-dag)>1)delete pc[k];
  const wd=vd(dag),helg=wd===6,lor=wd===5,sen=wd===2||wd===4||wd===5||wd===6,CL=sen?1620:1440,
   base=CITY.namn+"|dag|"+p.hem+"|"+p.nr,R=mkRng(base+"|"+dag),Rs=mkRng(base),
   hx=IDX[p.hem],hb=CACHE[hx.d].bygg[hx.i],home={x:hb.x,y:hb.y,hus:p.hem,d:hx.d},segs=[],L=lista();let cur=0;
  const jit=(lo,hi)=>lo+Math.floor(R()*(hi-lo));
  const stay=(t0,t1,pos,vis,tag)=>{if(t1>t0)segs.push({t0,t1,k:0,a:pos,vis,tag});};
  const walk=(t0,a,b,tag)=>{const dur=Math.max(2,Math.hypot(a.x-b.x,a.y-b.y)*1.3/75);segs.push({t0,t1:t0+dur,k:1,a,b,tag});return t0+dur;};
  const route=(dep,stops)=>{if(dep<cur+3||dep>1400)return false;stay(cur,dep,home,false,"hemma");let t=dep,pos=home;for(const s of stops){t=walk(t,pos,s.pos,s.walk);stay(t,t+s.dwell,s.pos,s.vis,s.tag);t+=s.dwell;pos=s.pos;}t=walk(t,pos,home,"hem");cur=t;return true;};
  const a=p.alder,ar=p.arbete,kat=p.kat,yl=p.yrke.toLowerCase(),hd=hx.d;
  const dest0=ar&&ar.hus&&ar.hus!==p.hem?{x:ar.x,y:ar.y,hus:ar.hus,d:ar.d}:null;
  const dest=dest0;
  let plats=null;
  if(ar&&!ar.hus&&a>=13&&kat!=="jord"){const dd=ar.d!=null?ar.d:hd,Ls=kat==="fiske"?L.lager[dd]:CACHE[dd].bygg.map((b,i)=>({x:b.x,y:b.y,hus:idLista(dd)[i]}));
    const o=Ls&&Ls.length?Ls[Math.floor(Rs()*Ls.length)]:null;if(o)plats={x:o.x,y:o.y,hus:null,d:dd};}
  const ute=(c,r)=>{const t=R()*6.283,q=5+R()*r;return{x:c.x+Math.cos(t)*q,y:c.y+Math.sin(t)*q,hus:null,d:c.d};};
  const krogBesok=(lo,hi,pr,age0,age1)=>{if(a>=age0&&a<=age1&&kat!=="krog"&&cur<hi-30&&R()<pr){const k=narm(L.krog[hd],home,6,R);if(k){const dp=Math.max(cur+10,jit(lo,hi));route(dp,[{pos:{x:k.x,y:k.y,hus:k.hus,d:hd},dwell:Math.min(jit(90,210),Math.max(45,CL-30-dp)),vis:false,tag:"krog",walk:"krog"}]);}}};
  const tempel=()=>{let t=L.tempel[hd]&&L.tempel[hd][0];if(!t){let bd=1e18;for(const l of L.tempel)for(const o of (l||[])){const d=Math.hypot(o.x-home.x,o.y-home.y);if(d<bd){bd=d;t=o;}}}return t;};
  const tg=torgNar(hd,home);
  const stall=tg&&a>=13&&/torgförsäljare/.test(yl)?(()=>{const t=Rs()*6.283,q=Math.sqrt(Rs())*tg.r*0.7;return{x:tg.x+Math.cos(t)*q,y:tg.y+Math.sin(t)*q,hus:null,d:tg.d,torg:true};})():null;
  if(stall)plats=stall;
  const jordA=kat==="jord"&&a>=13;
  const jobbar=stall||(ar&&(dest||plats));
  const arbeta=(dep,dwell,w)=>{const fiske=kat==="fiske",vakt=kat==="vakt"||/nattväktare|vaktman/.test(yl),krog=kat==="krog";
    const vis=!!plats&&!fiske;const stops=[{pos:w,dwell,vis,tag:fiske?"fiske":"jobb",walk:"jobb"}];
    if(!krog&&!fiske&&!vakt&&a>=18&&a<=60&&R()<(lor?.3:.22)){const k=narm(L.krog[w.d!=null?w.d:hd],w,6,R);if(k)stops.push({pos:{x:k.x,y:k.y,hus:k.hus,d:w.d!=null?w.d:hd},dwell:jit(100,220),vis:false,tag:"krog",walk:"krog"});}
    route(dep,stops);};
  const sjuk=!helg&&a>=13&&R()<.04;
  if(a<13){if(a>=3&&R()<(helg||lor?.85:.6))route(jit(helg?600:560,helg?840:720),[{pos:ute(home,28),dwell:jit(200,420),vis:true,tag:"leker",walk:"leker"}]);
    if(helg&&a>=5&&cur<700&&R()<.5&&tempel())route(jit(540,600),[{pos:tempel(),dwell:jit(60,90),vis:false,tag:"tempel",walk:"tempel"}]);}
  else if(jordA){
    const head=p.roll==="husfar"||p.roll==="husmor"||p.roll==="make"||p.roll==="maka"||p.nr<=1;
    const tgf=torgNar(-1,home);
    const saljer=tgf&&!sjuk&&R()<(head?BONDE_NARV[wd]:(lor?.35:.04));
    if(saljer){const t=Rs()*6.283,q=Math.sqrt(Rs())*tgf.r*0.8,pos={x:tgf.x+Math.cos(t)*q,y:tgf.y+Math.sin(t)*q,hus:null,d:tgf.d,torg:true,prod:prodFor(p.hem)};
      route(lor?jit(230,330):jit(260,380),[{pos,dwell:lor?jit(560,700):jit(420,560),vis:true,tag:"jobb",walk:"bonde"}]);}
    else if(!sjuk&&!(helg&&R()<.3)){const dep=helg?jit(420,500):jit(330,420),dw=helg?jit(180,300):jit(480,600);route(dep,[{pos:Object.assign(ute({x:home.x,y:home.y,d:hd},80),{gard:true}),dwell:dw,vis:true,tag:"jobb",walk:"jobb"}]);}}
  else if(jobbar&&!sjuk){
    const w=stall||dest||plats,fiske=kat==="fiske",baker=/bagar/.test(yl),vakt=kat==="vakt"||/nattväktare|vaktman/.test(yl),krog=kat==="krog";
    let dep=0,dwell=0,gor=true;
    if(helg){ // söndag: vilodag
      if(fiske)gor=false;
      else if(vakt){gor=true;if(R()<.35){dep=jit(1020,1110);dwell=jit(690,750);}else{dep=jit(330,390);dwell=jit(660,720);}}
      else if(krog){dep=jit(900,1000);dwell=Math.max(300,CL-dep-jit(0,40));}
      else if(baker){dep=jit(150,210);dwell=jit(220,260);}
      else if(stall){dep=jit(420,500);dwell=jit(300,420);}
      else gor=R()<.06;
      if(gor&&dwell===0){dep=jit(420,540);dwell=jit(300,480);}}
    else{
      if(lor&&!vakt&&!krog&&!baker&&!/handel|hantverk/.test(kat||"")&&!stall&&R()<.45)gor=false;
      if(fiske){dep=jit(210,300);dwell=jit(540,720);}
      else if(baker){dep=jit(150,210);dwell=jit(480,540);}
      else if(vakt){if(R()<.35){dep=jit(1020,1110);dwell=jit(690,750);}else{dep=jit(330,390);dwell=jit(660,720);}}
      else if(krog){if(sen&&R()<.5){dep=jit(960,1080);dwell=Math.max(300,CL-dep-jit(0,40));}else{dep=jit(720,800);dwell=jit(sen?540:600,sen?600:660);}}
      else if(stall){dep=jit(330,420);dwell=jit(480,560);}
      else if(plats){dep=jit(330,450);dwell=jit(480,600);}
      else{dep=jit(360,480);dwell=jit(500,660);}
      if(lor&&gor&&!vakt&&!krog&&!fiske&&!baker)dwell=Math.round(dwell*.6);}
    if(gor)arbeta(dep,dwell,w);}
  if(helg&&a>=13&&cur<540&&R()<(a>=60?.7:.55)&&tempel())route(jit(520,590),[{pos:tempel(),dwell:jit(60,100),vis:false,tag:"tempel",walk:"tempel"}]);
  if(a>=16&&cur<900&&R()<(helg?.35:lor?.8:(a>=62?.3:.45))){
    const mh=L.hall[hd]&&L.hall[hd][0],tgd=tg&&Math.hypot(tg.x-home.x,tg.y-home.y)<900?tg:null,r0=R();
    let pos=null,tag="ärende";
    if(tgd&&r0<(lor||helg?.65:.3)){const t=R()*6.283,q=Math.sqrt(R())*tgd.r*0.75;pos={x:tgd.x+Math.cos(t)*q,y:tgd.y+Math.sin(t)*q,hus:null,d:tgd.d,torg:true};tag="marknad";}
    else if(mh&&r0<(lor||helg?.85:.45)){pos={x:mh.x,y:mh.y,hus:mh.hus,d:hd};tag="marknad";}
    else{const s=narm(L.shop[hd],home,lor?10:6,R);if(s)pos={x:s.x,y:s.y,hus:s.hus,d:hd};}
    if(pos)route(Math.max(cur+10,jit(lor||helg?480:540,lor||helg?780:900)),[{pos,dwell:jit(lor?30:15,lor?90:45),vis:!!pos.torg,tag,walk:tag}]);}
  krogBesok(1090,sen?1350:1230,helg?.32:lor?.36:wd===4?.3:wd===2?.22:.16,18,64);
  stay(cur,Math.max(cur,1440),home,false,"hemma");
  return pc[dag]={segs,spill:cur>1440?cur:0};}
// ---------- bönder: riktiga invånare på gårdar (kat "jord") ----------
const BONDE_NARV=[.15,.15,.3,.15,.3,1,.1];
const PROD=["grönsaker","säd","ägg","ost","mjölk och smör","höns","grisar","ved","hö","ull","äpplen","rotfrukter","honung","kött","mjöl","kål och lök"];
const prodFor=id=>{let h=0;for(let i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))>>>0;return PROD[h%PROD.length];};
function dyn(p,seg,T){return seg;}
// ---------- position ----------
let budget=0;
function posNu(p,t,dag){dag=dag||S.dag;let pl=plan(p,dag),T=t;
  const pv=plan(p,dag-1);if(pv.spill>1440&&t+1440<pv.spill){pl=pv;T=t+1440;}
  for(const s of pl.segs){if(T>=s.t0&&T<s.t1){
    if(s.k===0)return{x:s.a.x,y:s.a.y,vis:s.vis,tag:s.tag,seg:s,walk:false};
    const f=(T-s.t0)/(s.t1-s.t0);let P=s._p;if(P===undefined){if(budget>0||!GR.ok){budget--;try{P=stig(s.a.x,s.a.y,s.b.x,s.b.y);}catch(e){P=null;}s._p=P;}else P=false;}
    let q=P?along(P,f):null;if(!q)q=[s.a.x+(s.b.x-s.a.x)*f,s.a.y+(s.b.y-s.a.y)*f];return{x:q[0],y:q[1],vis:true,tag:s.walk||s.tag,seg:s,walk:true,tagW:s.tag};}}
  return null;}
function statusText(p,r){if(!r)return"–";const T=S.min;const nm=id=>id?husNamn(id):"";
  if(r.walk){const s=r.seg;const m={bonde:"på väg in till torget",bondehem:"på väg hem från torget",tempel:"på väg till templet",marknad:"på väg till marknaden",jobb:"på väg till jobbet",hem:"på väg hem",krog:"på väg till krogen",ärende:"ute på ärende",leker:"på väg ut för att leka",fiske:"på väg till kajen"};return (m[s.tag]||"på väg")+(s.b&&s.b.hus&&s.tag!=="hem"?" – "+nm(s.b.hus):"");}
  const s=r.seg;if(s.tag==="hemma"){const n=T<330||T>=1320;return n?"sover hemma":"är hemma";}
  if(s.tag==="jobb")return s.a.gard?"arbetar ute på åkrarna":s.a.torg?"står på torget och säljer"+(s.a.prod?" "+s.a.prod:""):"jobbar"+(s.a.hus?" – "+nm(s.a.hus):" utomhus");if(s.tag==="fiske")return "är ute på sjön och fiskar";if(s.tag==="krog")return "sitter på "+nm(s.a.hus);if(s.tag==="ärende")return "handlar – "+nm(s.a.hus);if(s.tag==="leker")return "leker utomhus";if(s.tag==="tempel")return "är i "+nm(s.a.hus);if(s.tag==="marknad")return s.a.torg?"handlar på torget":"handlar i "+nm(s.a.hus);return s.tag;}
window.persNu=p=>{try{if(!KLAR)return"";return statusText(p,posNu(p,S.min));}catch(e){return"";}};
// ---------- rendering ----------
const NS="http://www.w3.org/2000/svg",FARG={bonde:"#8b5a2b",tempel:"#c8b400",marknad:"#8a4fb0",jobb:"#2f5f9e",hem:"#3c8d40",krog:"#d9822b",ärende:"#8a4fb0",leker:"#d94f8a",fiske:"#2f5f9e"};
let grp=null,natt=null,pool=[],LIST=[],urvalNu=true,lastUrval=0,lastV="",BYD=null,distBB=null,lastSave=0,lastInfo=0;
function ensureGrp(){const svg=document.querySelector("#kartw svg");if(!svg)return null;if(grp&&grp.ownerSVGElement===svg&&grp.isConnected)return grp;
  natt=document.createElementNS(NS,"rect");natt.setAttribute("pointer-events","none");natt.style.fill="#0a1236";natt.style.stroke="none";natt.setAttribute("opacity","0");svg.appendChild(natt);
  grp=document.createElementNS(NS,"g");grp.setAttribute("id","folk");svg.appendChild(grp);pool=[];return grp;}
function nattOp(t){const m=((t%1440)+1440)%1440,sm=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
  const dag=sm(330,450,m)*(1-sm(1110,1230,m));return 0.62*(1-dag);}
function byggBYD(){BYD=LAY.D.map(()=>[]);for(const id in HUSH){const x=IDX[id];HUSH[id].forEach(p=>{BYD[x.d].push(p);if(p.arbete&&p.arbete.d!=null&&p.arbete.d!==x.d)BYD[p.arbete.d].push(p);});}
  distBB=LAY.D.map(d=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of d.poly){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}return[x0-120,y0-120,x1+120,y1+120];});}
function urval(){const T=S.min,m=60;LIST=[];if(!S.visa||V[2]>1500||!KLAR)return;if(!BYD)byggBYD();
  const vx0=V[0]-m,vy0=V[1]-m,vx1=V[0]+V[2]+m,vy1=V[1]+V[3]+m;const all=[];
  LAY.D.forEach((d,di)=>{const b=distBB[di];if(b[2]<vx0||b[0]>vx1||b[3]<vy0||b[1]>vy1)return;for(const p of BYD[di])all.push(p);});
  budget=40;const seen=new Set(),out=[];
  for(const p of all){if(seen.has(p))continue;seen.add(p);const r=posNu(p,T);if(!r||!r.vis)continue;if(r.x<vx0||r.x>vx1||r.y<vy0||r.y>vy1)continue;out.push({p,r});}
  if(out.length>2200){const k=Math.ceil(out.length/2200);LIST=out.filter((o,i)=>(i%k)===0);}else LIST=out;
  const c=ensureGrp();if(!c)return;
  while(pool.length<LIST.length){const e=document.createElementNS(NS,"circle");e.setAttribute("class","fp");e.style.cursor="pointer";e.setAttribute("stroke","#fff");e.appendChild(document.createElementNS(NS,"title"));c.appendChild(e);pool.push(e);}
  LIST.forEach((o,i)=>{const e=pool[i];e._o=o;e.dataset.k=i;e.style.display="";e.style.fill=FARG[o.r.tag]||"#555";e.style.stroke="#fff";e.firstChild.textContent=persNamn(o.p,persOvr(o.p.hem,o.p.nr))+", "+o.p.yrke+" – "+statusText(o.p,o.r);});
  for(let i=LIST.length;i<pool.length;i++)pool[i].style.display="none";}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(0.25,(now-(frame.l||now))/1000);frame.l=now;
  if(S.fart>0){S.min+=S.dir*S.fart*dt;if(S.min>=1440){S.min-=1440;S.dag++;}if(S.min<0){S.min+=1440;S.dag=Math.max(1,S.dag-1);}}
  if(typeof LAY==="undefined"||!LAY||typeof CACHE==="undefined"||typeof V==="undefined")return;
  const c=ensureGrp();if(!c)return;
  markUppd(now);foljUppd(now);
  if(sp&&now-(frame.t||0)>120){frame.t=now;visaTid();}
  const vk=V.map(x=>Math.round(x)).join(",");
  if(!KLAR){const inf=$("kl_info");if(inf&&S.visa&&V[2]<=1500)inf.textContent="Förbereder staden… (några sekunder)";}else{const inf=$("kl_info");if(inf&&now-lastInfo>500){lastInfo=now;inf.textContent=V[2]>1500?"Zooma in för att se människorna.":(LIST.length+" människor ute just nu i vyn.");}}
  const stor=V[2]>1500||!S.visa;grp.style.display=stor?"none":"";
  natt.setAttribute("x",V[0]);natt.setAttribute("y",V[1]);natt.setAttribute("width",V[2]);natt.setAttribute("height",V[3]);natt.setAttribute("opacity",(S.visa||true)?nattOp(S.min).toFixed(3):"0");
  if(urvalNu||vk!==lastV||now-lastUrval>(S.fart>0?300:900)){urvalNu=false;lastV=vk;lastUrval=now;try{urval();}catch(e){console.error(e);}}
  if(stor)return;
  const rr=Math.max(1.3,Math.min(6,V[2]*0.0035));budget=25;
  for(let i=0;i<LIST.length;i++){const o=LIST[i],r=posNu(o.p,S.min);const e=pool[i];if(!r||!r.vis){e.style.display="none";continue;}e.style.display="";e.setAttribute("cx",r.x.toFixed(1));e.setAttribute("cy",r.y.toFixed(1));e.setAttribute("r",rr.toFixed(2));e.setAttribute("stroke-width",(rr*0.35).toFixed(2));o.r=r;}
  document.querySelectorAll("#bygg .nu").forEach(sp2=>{const h=HUSH[sp2.dataset.hem],pp=h&&h[+sp2.dataset.nr];if(pp)sp2.textContent=statusText(pp,posNu(pp,S.min));});
  if(now-lastSave>3000){lastSave=now;try{localStorage.setItem(TIDK,JSON.stringify({min:S.min,dag:S.dag}));}catch(e){}}}
let KL_O=null;{const kw=document.getElementById("kartw");if(kw)kw.addEventListener("pointerdown",ev=>{const t=ev.target;KL_O=t&&t.classList&&t.classList.contains("fp")?t._o:null;},true);}
window.klickFolk=e=>{const o=KL_O||e._o;if(!o)return;const p=o.p,x=IDX[p.hem],b=CACHE[x.d].bygg[x.i];
  const el=document.querySelector(`#det .dg[data-d="${x.d}"] .bh[data-i="${x.i}"]`);
  document.querySelectorAll(".bh.sel").forEach(q=>q.classList.remove("sel"));if(el)el.classList.add("sel");
  valjBygg(x.d,x.i,el);
  const box=document.getElementById("bygg");
  const bt=document.createElement("button");bt.className="sec sm";bt.textContent="Zooma till huset på kartan";bt.style.marginBottom="6px";bt.onclick=()=>gaTillPers({dist:LAY.D[x.d].id,x:b.x,y:b.y,hus:p.hem,nr:p.nr});
  box.insertBefore(bt,box.firstChild);
  const dd=box.querySelector(`details.pers[data-nr="${p.nr}"]`);if(dd){dd.open=true;}
  const sida=document.getElementById("sida");if(sida)sida.scrollTop=Math.max(0,box.offsetTop-sida.offsetTop-8);};
let MARK=null;
function markera(x,y){if(x==null||y==null)return;const c=document.querySelector("#kartw svg");if(!c)return;if(MARK)MARK.g.remove();
  const g=document.createElementNS(NS,"g");g.setAttribute("pointer-events","none");
  const mk=(f,st,w)=>{const e=document.createElementNS(NS,"circle");e.setAttribute("cx",x);e.setAttribute("cy",y);e.style.fill=f;e.style.stroke=st;e.style.strokeWidth=w;e.setAttribute("vector-effect","non-scaling-stroke");e.style.vectorEffect="non-scaling-stroke";g.appendChild(e);return e;};
  const a=mk("rgba(255,60,60,.18)","#ff2d2d","4px"),b=mk("none","#fff","2px");
  MARK={g,a,b,t0:performance.now()};c.appendChild(g);}
function markUppd(now){if(!MARK)return;if(!MARK.g.isConnected){const c=document.querySelector("#kartw svg");if(c)c.appendChild(MARK.g);}
  const r=Math.max(9,V[2]*0.022)*(1+0.18*Math.sin(now/220));MARK.a.setAttribute("r",r.toFixed(1));MARK.b.setAttribute("r",(r*1.25).toFixed(1));}
{const kw=document.getElementById("kartw");if(kw)kw.addEventListener("pointerdown",ev=>{if(MARK&&performance.now()-MARK.t0>2500&&!(ev.target.closest&&ev.target.closest("#zb"))){MARK.g.remove();MARK=null;}},true);}
{const g0=window.gaTill;if(typeof g0==="function")window.gaTill=function(r){const o=g0.apply(this,arguments);if(r&&r.x!=null)markera(r.x,r.y);return o;};}
window.markeraHus=markera;
let FOLLOW=null,fLod=0;
function stoppaFolj(){if(FOLLOW&&FOLLOW.btn)FOLLOW.btn.textContent="Följ personen";FOLLOW=null;}
function centrera(r){if(V[2]>1500){V=[r.x-350,r.y-300,700,600];}else{V[0]=r.x-V[2]/2;V[1]=r.y-V[3]/2;}ap();lodNu();}
window.visaPers=(p,folj,btn)=>{try{if(!KLAR)allaStegSynk();}catch(e){}
  if(FOLLOW&&folj&&FOLLOW.p===p){stoppaFolj();return;}
  stoppaFolj();const r=posNu(p,S.min);if(!r)return;centrera(r);markera(r.x,r.y);
  if(folj){FOLLOW={p,btn};if(btn)btn.textContent="Sluta följa";}};
{const kw=document.getElementById("kartw");if(kw)kw.addEventListener("pointerdown",ev=>{if(FOLLOW&&!(ev.target.closest&&ev.target.closest("#zb")))stoppaFolj();},true);}
function foljUppd(now){if(!FOLLOW)return;const r=posNu(FOLLOW.p,S.min);if(!r)return;
  if(MARK&&MARK.a){MARK.a.setAttribute("cx",r.x);MARK.a.setAttribute("cy",r.y);MARK.b.setAttribute("cx",r.x);MARK.b.setAttribute("cy",r.y);}
  V[0]=r.x-V[2]/2;V[1]=r.y-V[3]/2;ap();if(now-fLod>500){fLod=now;lod();}}
window.KLOCKA={S,plan,posNu,stig,byggGraf,GR,urval,hh};
requestAnimationFrame(frame);
})();
