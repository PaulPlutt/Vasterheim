/* klocka.js – klocka, dagsrutiner och gående människor.
   Kräver invanare.js (HUSH, IDX, ARB, hushall, husNamn, persOvr …) och kartkoden (LAY, CACHE, V, ap, valj, valjBygg, gaTillPers). */
(function(){
const TIDK="vh_tid_"+(window.STADSNAMN||"stad");
function torgNar(d,pos){const all=[];LAY.D.forEach((dd,di)=>{const tp=CACHE[di]&&CACHE[di].info&&CACHE[di].info.torgPos;if(tp)tp.forEach(t=>all.push({x:t[0],y:t[1],r:t[2],d:di}));});
  let best=null,bd=1e18;for(const t of all){const q=Math.hypot(t.x-pos.x,t.y-pos.y)+(t.d===d?-300:0);if(q<bd){bd=q;best=t;}}return best;}
// hälften av bönderna säljer på närmaste torg, resten sprids på stadens övriga torg (större torg får fler)
let BT=null;function bondTorg(p,home){const k=p.hem+"|btorg";if(hsh(k)<.5)return torgNar(-1,home);if(!BT){BT=[];let s=0;LAY.D.forEach((dd,di)=>{if(dd.lant||dd.typ==="palats")return;((CACHE[di]&&CACHE[di].info.torgPos)||[]).forEach(t=>{s+=t[2]*t[2];BT.push([s,{x:t[0],y:t[1],r:t[2],d:di}]);});});BT.s=s;}
  const v=hsh(k+"2")*BT.s;for(const q of BT)if(v<=q[0])return q[1];return torgNar(-1,home);}
const VDAG=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const MAN=["Januari","Februari","Mars","April","Maj","Juni","Juli","Augusti","September","Oktober","November","December"];
const S={min:420,dag:1,fart:0,dir:1,visa:true,d0:90,w0:0,ar0:412};
try{const j=JSON.parse(localStorage.getItem(TIDK)||"null");if(j&&typeof j.min==="number"){S.min=j.min;S.dag=j.dag||1;if(j.d0!=null)S.d0=j.d0;if(j.w0!=null)S.w0=j.w0;if(j.ar0!=null)S.ar0=j.ar0;}}catch(e){}
const SPELARE=new URLSearchParams(location.search).has("spelare");
{const u=new URLSearchParams(location.search).get("sync");if(u){try{localStorage.setItem("vh_sync_url_"+(window.STADSNAMN||"stad"),u);}catch(e){}}}
const SYNKU=()=>{try{return localStorage.getItem("vh_sync_url_"+(window.STADSNAMN||"stad"))||"";}catch(e){return"";}};
const DMK="vh_dmkod_"+(window.STADSNAMN||"stad"),STK="vh_stat_"+(window.STADSNAMN||"stad");
let OFF=0,bestRtt=1e9;const NOWS=()=>Date.now()+OFF;
function settOff(j,t0){if(!j||!j.nu)return;const t1=Date.now(),rtt=t1-t0,off=j.nu+rtt/2-t1;if(bestRtt>1e8||rtt<=bestRtt+30){OFF=off;bestRtt=rtt;}else bestRtt=bestRtt*1.03+1;}
const inomPal=(x,y)=>{const P=window.PALATS;return !!P&&Math.hypot(x-P.c[0],y-P.c[1])<P.R-2;};
const vd=d=>(((d-1+S.w0)%7)+7)%7;
// Typer: fest (allt stängt), festival (flerdagars: första och sista dagen som fest, dagarna emellan öppet men fest på kvällen), spel (arenaspel, vanlig dag), helg, marknad. 6:e värdet = andel som går till Kolosseum.
// Kalender: 12 månader à 30 dagar, 7-dagarsvecka. [månad(0-11), från, till, namn, typ]; typ: fest (stängt, torgfest, krog till 03), helg (som söndag), marknad (stor marknadsdag)
const HOG=[[0,1,1,"Nyårsdagen","fest"],[2,21,23,"Vårfesten","festival"],[3,10,10,"Gladiatorspelen","spel",.2],[4,15,15,"Kejsarens födelsedag","fest",.25],[5,21,22,"Midsommar","fest"],[6,1,7,"Kejsarspelen","festival",.4],[7,10,12,"Stora marknaden","marknad"],[8,20,24,"Skördefesten","festival"],[9,3,5,"Tornerspelet","spel",.3],[10,1,1,"Minnesdagen","helg"],[11,21,21,"Midvinterblot","helg"],[11,24,25,"Vinterfesten","fest"]];
const DIC={};
function dagInfo(dag){let r=DIC[dag+"|"+S.d0+"|"+S.w0];if(r)return r;const t=dag-1+S.d0,doy=((t%360)+360)%360,mo=Math.floor(doy/30),dom=doy%30+1,ar=S.ar0+Math.floor(t/360),wd=vd(dag);
  const sa=(mo===11||mo<=1)?"vinter":mo<=4?"vår":mo<=7?"sommar":"höst",len=12+5*Math.sin(2*Math.PI*(doy-80)/360),hg=HOG.find(h=>h[0]===mo&&dom>=h[1]&&dom<=h[2]);
  r={doy,mo,dom,ar,wd,sa,len,up:720-len*30,down:720+len*30,hog:hg?{namn:hg[3],typ:hg[4],dn:dom-hg[1]+1,dt:hg[2]-hg[1]+1,kol:hg[5]||0}:null};if(Object.keys(DIC).length>400)for(const k in DIC)delete DIC[k];return DIC[dag+"|"+S.d0+"|"+S.w0]=r;}
let ST=null;try{ST=JSON.parse(localStorage.getItem(STK)||"null");}catch(e){}
if(!ST||!ST.klocka)ST={ver:0,klocka:{tot0:(S.dag-1)*1440+S.min,kor:false,fart:.25,dir:1,t0:0},kal:{d0:S.d0,w0:S.w0,ar0:S.ar0},typer:[],handelser:[]};
ST.typer=ST.typer||[];ST.handelser=ST.handelser||[];ST.kal=ST.kal||{d0:S.d0,w0:S.w0,ar0:S.ar0};
function klTot(){const k=ST.klocka;if(!k.kor)return k.tot0;return Math.max(0,k.tot0+k.dir*k.fart*(NOWS()-k.t0)/1000);}
function tillampaKlocka(){const tot=klTot(),k=ST.klocka;S.dag=Math.floor(tot/1440)+1;S.min=tot%1440;S.fart=k.kor?k.fart:0;S.dir=k.dir;S.d0=ST.kal.d0;S.w0=ST.kal.w0;S.ar0=ST.kal.ar0;}
const EV_STD=[
 {key:"samling",namn:"Folksamling",ikon:"📣",effekt:"samling",radie:260,dur:90,andel:.6,vakter:false,synlig:true,txt:"har samlats vid en folksamling"},
 {key:"brand",namn:"Brand",ikon:"🔥",effekt:"flykt",radie:200,dur:120,andel:.7,vakter:true,synlig:true,txt:"flyr undan en brand"},
 {key:"utegang",namn:"Utegångsförbud",ikon:"🚫",effekt:"inomhus",radie:99999,dur:480,andel:.95,vakter:false,synlig:true,txt:"håller sig inomhus (utegångsförbud)"},
 {key:"ran",namn:"Rån / brott",ikon:"🗡",effekt:"inomhus",radie:160,dur:60,andel:.5,vakter:true,synlig:false,txt:"har sökt skydd inomhus efter ett brott"},
 {key:"fest",namn:"Fest / spektakel",ikon:"🎪",effekt:"samling",radie:320,dur:180,andel:.5,vakter:false,synlig:true,txt:"har samlats för festligheterna"},
 {key:"kung",namn:"Kungligt besök",ikon:"👑",effekt:"samling",radie:300,dur:150,andel:.55,vakter:true,synlig:true,txt:"har samlats för att se det kungliga besöket"},
 {key:"kol_kvall",hem:.035,namn:"Gladiatorspel (kväll)",ikon:"⚔️",effekt:"samling",radie:420,dur:180,andel:.12,vakter:true,synlig:true,kol:true,txt:"är på Kolosseum för gladiatorspelen"},
 {key:"kol_dag",hem:.04,namn:"Tornerspel (en dag)",ikon:"🏇",effekt:"samling",radie:700,dur:480,andel:.25,vakter:true,synlig:true,kol:true,txt:"tittar på tornerspelet vid Kolosseum"},
 {key:"kol_3",hem:.05,namn:"Turnering (3 dagar)",ikon:"🏆",effekt:"samling",radie:900,dur:4320,andel:.3,vakter:true,synlig:true,kol:true,dagtid:[600,1080],txt:"är på turneringen vid Kolosseum"},
 {key:"fest_3",hem:.05,namn:"Festival (3 dagar)",ikon:"🎊",effekt:"samling",radie:450,dur:4320,andel:.35,vakter:false,synlig:true,dagtid:[660,1380],txt:"firar på festivalen"},
 {key:"fest_5",hem:.06,namn:"Festival (5 dagar)",ikon:"🎉",effekt:"samling",radie:450,dur:7200,andel:.3,vakter:false,synlig:true,dagtid:[660,1380],txt:"firar på festivalen"},
 {key:"fest_7",hem:.08,namn:"Festival (7 dagar)",ikon:"🎆",effekt:"samling",radie:500,dur:10080,andel:.3,vakter:true,synlig:true,dagtid:[660,1380],txt:"firar på den stora festivalen"},
 {key:"avstang",namn:"Avstängt område",ikon:"⛔",effekt:"ingen",radie:150,dur:240,andel:0,vakter:true,synlig:true,txt:""}];
const evTyper=()=>EV_STD.concat(ST.typer||[]);
const typDef=k=>evTyper().find(t=>t.key===k);
let stT=0;
function publicera(){ST.ver=NOWS();stT=performance.now();try{localStorage.setItem(STK,JSON.stringify(ST));}catch(e){}pushST();}
function klSatt(patch,kal){if(SPELARE)return;const tot=klTot();ST.klocka=Object.assign({},ST.klocka,{tot0:tot,t0:NOWS()},patch);if(patch.tot!=null){ST.klocka.tot0=Math.max(0,patch.tot);delete ST.klocka.tot;}if(kal)ST.kal=kal;tillampaKlocka();publicera();}
let synkSt="",ARM=null,EVV="samling";
async function pushST(){const u=SYNKU();if(!u||SPELARE)return;try{const t0=Date.now();const r=await fetch(u,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({a:"tillstand",stad:window.STADSNAMN,kod:localStorage.getItem(DMK)||"",state:ST})});const j=await r.json();settOff(j,t0);synkSt=j.ok===false?"⚠ "+(j.fel||"Servern nekade"):"✔ delad";}catch(e){synkSt="⚠ ingen kontakt";}}
async function pollST(){const u=SYNKU();if(!u)return;try{const t0=Date.now();const r=await fetch(u+(u.includes("?")?"&":"?")+"a=tillstand&stad="+encodeURIComponent(window.STADSNAMN));const j=await r.json();settOff(j,t0);if(j.state&&j.state.ver>ST.ver&&performance.now()-stT>1500){ST=j.state;ST.typer=ST.typer||[];ST.handelser=ST.handelser||[];try{localStorage.setItem(STK,JSON.stringify(ST));}catch(e){}tillampaKlocka();urvalNu=true;handUI();}synkSt=SPELARE?"✔ följer DM:ens klocka":"✔ delad";}catch(e){synkSt="⚠ ingen kontakt";}}
setInterval(()=>{if(!document.hidden)pollST();},2500);document.addEventListener("visibilitychange",()=>{if(!document.hidden)pollST();});
const hh=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");};
const FARTER=[["0,05 min/s",.05],["0,1 min/s",.1],["0,25 min/s",.25],["0,5 min/s",.5],["1 min/s",1],["2 min/s",2],["5 min/s",5],["20 min/s",20],["1 tim/s",60]];
// ---------- UI ----------
const sp=document.getElementById("sparat");
if(sp){sp.insertAdjacentHTML("beforebegin",`<div class="box" id="klocka">
 <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><span id="kl_tid" style="font:600 28px system-ui">07:00</span><span id="kl_dag">Dag 1</span></div>
 <div id="kl_kal" style="font-size:13px;line-height:1.4;color:#cde"></div>
 <div class="dmk"><input type="range" id="kl_sl" min="0" max="1439" step="1" style="width:100%">
 <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button class="sm" id="kl_play" style="margin:0">▶ Starta</button><select id="kl_fart" title="Hur snabbt tiden går" style="SEL">${FARTER.map((f,i)=>`<option value="${f[1]}"${i===2?" selected":""}>${f[0]}</option>`).join("")}</select><button class="sec sm" data-h="-60" style="margin:0">−1 tim</button><button class="sec sm" data-h="60" style="margin:0">+1 tim</button></div>
 <details style="font-size:13px;margin-top:6px"><summary>Datum och riktning</summary><div style="display:flex;gap:4px;flex-wrap:wrap;margin:4px 0"><select id="kl_vd" style="SEL">${VDAG.map((m,i)=>`<option value="${i}">${m}</option>`).join("")}</select><input id="kl_dom" type="number" min="1" max="30" value="1" style="width:56px;SEL"><select id="kl_man" style="SEL">${MAN.map((m,i)=>`<option value="${i}">${m}</option>`).join("")}</select><input id="kl_ar" type="number" value="412" style="width:70px;SEL"><button class="sec sm" id="kl_setd" style="margin:0">Sätt datum</button></div>
 <label><input type="checkbox" id="kl_back"> Låt tiden gå baklänges</label></details></div>
 <small id="kl_info" style="display:block;margin-top:4px"></small><small id="kl_syn" style="display:block;color:#f2c94c"></small>
 <div id="kl_hpag" style="font-size:13px"></div></div>`.replace(/SEL/g,"background:#26241f;color:#eee;border:1px solid #666;border-radius:6px;padding:5px"));}
const $=id=>document.getElementById(id);
if(SPELARE){const st=document.createElement("style");st.textContent="#klocka .dmk,#handbox,#instbox{display:none!important}";document.head.appendChild(st);}
function visaTid(){const t=$("kl_tid");if(!t)return;t.textContent=hh(S.min);const di=dagInfo(S.dag);$("kl_dag").textContent=VDAG[di.wd]+" "+di.dom+" "+MAN[di.mo].toLowerCase()+", år "+di.ar;$("kl_sl").value=Math.floor(S.min)%1440;const pb=$("kl_play");if(pb)pb.textContent=ST.klocka.kor?"⏸ Paus":"▶ Starta";const sy=$("kl_syn");if(sy){const tx=!SYNKU()?"Klockan delas inte med spelarna":/^⚠/.test(synkSt)?synkSt+" med delningen":"";if(sy.textContent!==tx)sy.textContent=tx;}
  const k=$("kl_kal");if(k)k.innerHTML=`${{vinter:"❄ Vinter",vår:"🌱 Vår",sommar:"☀ Sommar",höst:"🍂 Höst"}[di.sa]} · ☀ upp ${hh(di.up)}, ner ${hh(di.down)}`+(di.hog?`<br><b style="color:#f2c94c">🎉 ${di.hog.namn}</b> <small>(${{fest:"fest, allt stängt",festival:(di.hog.dn===1||di.hog.dn===di.hog.dt?"festivaldag, allt stängt":"festival, öppet men fest på kvällen"),spel:"spel vid Kolosseum",helg:"helgdag",marknad:"stor marknadsdag"}[di.hog.typ]+(di.hog.dt>1?" – dag "+di.hog.dn+" av "+di.hog.dt:"")})</small>`:"");}
function sattTid(m){klSatt({tot:(S.dag-1)*1440+((m%1440)+1440)%1440});urvalNu=true;visaTid();}
if(sp){$("kl_play").onclick=()=>{klSatt({kor:!ST.klocka.kor,fart:+$("kl_fart").value});};
 $("kl_fart").onchange=()=>{klSatt({fart:+$("kl_fart").value});};
 $("kl_back").onchange=()=>{klSatt({dir:$("kl_back").checked?-1:1});};
 $("kl_sl").oninput=()=>sattTid(+$("kl_sl").value);
 $("kl_setd").onclick=()=>{const mo=+$("kl_man").value,dom=Math.max(1,Math.min(30,+$("kl_dom").value||1)),ar=+$("kl_ar").value||412,wdn=+$("kl_vd").value;let d0=((mo*30+dom-1)-(S.dag-1))%360;if(d0<0)d0+=360;const ar0=ar-Math.floor((S.dag-1+d0)/360),w0=((wdn-(S.dag-1))%7+7)%7;klSatt({},{d0,w0,ar0});urvalNu=true;visaTid();};
 $("kl_vis").onchange=()=>{S.visa=$("kl_vis").checked;urvalNu=true;};
 document.querySelectorAll("#klocka [data-h]").forEach(b=>b.onclick=()=>klSatt({tot:klTot()+ +b.dataset.h}));
 $("kl_spl").onclick=()=>{const u=SYNKU(),l=location.origin+location.pathname+"?spelare"+(u?"&sync="+encodeURIComponent(u):"");try{navigator.clipboard.writeText(l);}catch(e){}prompt(u?"Spelarlänk (kopierad). Spelarna följer din klocka:":"Spelarlänk. OBS: delad synk är inte påslagen (Inställningar > Delad synk), så klockan delas inte än:",l);};
 $("kl_kod").onclick=()=>{const k=prompt("DM-kod (samma som du satt som DMKOD i Apps Script; tomt = ingen):",localStorage.getItem(DMK)||"");if(k===null)return;try{localStorage.setItem(DMK,k.trim());}catch(e){}publicera();};
 if(SPELARE)document.getElementById("klocka").classList.add("sp");visaTid();handUI();}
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
function stigP(a,b){const PL=window.PALATS;if(!PL)return stig(a.x,a.y,b.x,b.y);const ia=inomPal(a.x,a.y),ib=inomPal(b.x,b.y);
  if(!ia&&!ib)return stig(a.x,a.y,b.x,b.y);if(ia&&ib)return null;
  const o=ia?b:a,i=ia?a:b;let g=1,bd=1e18;for(const s of[1,-1]){const d=Math.hypot(PL.c[0]+PL.u[0]*s*PL.R-o.x,PL.c[1]+PL.u[1]*s*PL.R-o.y);if(d<bd){bd=d;g=s;}}
  const at=r=>[PL.c[0]+PL.u[0]*g*r,PL.c[1]+PL.u[1]*g*r],P1=stig(at(PL.R+26)[0],at(PL.R+26)[1],o.x,o.y);if(!P1)return null;
  const mid=[at(PL.R-14),at(PL.R),at(PL.R+26)];
  return ia?cumOf([[i.x,i.y]].concat(mid,P1.pts)):cumOf(P1.pts.slice().reverse().concat(mid.slice().reverse(),[[i.x,i.y]]));}
function along(P,f){if(!P||P.len<1e-6)return null;const s=Math.max(0,Math.min(1,f))*P.len;let lo=0,hi=P.cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(P.cum[m]<=s)lo=m;else hi=m;}
  const a=P.pts[lo],b=P.pts[hi],seg=P.cum[hi]-P.cum[lo]||1,u=(s-P.cum[lo])/seg;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];}
// ---------- platser: butiker och krogar per stadsdel ----------
let LST=null;
function lista(){if(LST)return LST;LST={shop:[],krog:[],lager:[],tempel:[],hall:[],vakt:[],kol:[]};LAY.D.forEach((d,di)=>{const ids=idLista(di);LST.shop[di]=[];LST.krog[di]=[];LST.lager[di]=[];LST.tempel[di]=[];LST.hall[di]=[];LST.vakt[di]=[];CACHE[di].bygg.forEach((b,i)=>{const o={x:b.x,y:b.y,hus:ids[i]};
  if(b.typ==="Handel")LST.shop[di].push(o);else if(b.typ==="Taverna"||b.typ==="Värdshus")LST.krog[di].push(o);else if(b.typ==="Lager")LST.lager[di].push(o);else if(b.typ==="Religiös")LST.tempel[di].push(o);if(/^Marknadshall/.test(b.namn))LST.hall[di].push(o);if(/^Kolosseum/.test(b.namn))LST.kol.push({x:b.x,y:b.y,hus:ids[i],d:di,poly:b.polygon});if(b.typ==="Vakt"||/^(Kasern|Fästning|Exercishall|Kejserlig vakthall|Garnisonsfängelse)/.test(b.namn))LST.vakt[di].push(o);});});return LST;}
const narm=(arr,pos,k,R)=>{if(!arr.length)return null;const s=arr.map(o=>[Math.hypot(o.x-pos.x,o.y-pos.y),o]).sort((a,b)=>a[0]-b[0]).slice(0,k);return s[Math.floor(R()*s.length)][1];};
// ---------- vakthjälpare ----------
function hsh(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return((h>>>0)%100000)/100000;}
function cumOf(pts){const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,cum,len:cum[cum.length-1]};}
function subPoly(P,s0,s1){const out=[];const at=s=>{let i=1;while(i<P.cum.length-1&&P.cum[i]<s)i++;const u=(s-P.cum[i-1])/((P.cum[i]-P.cum[i-1])||1),a=P.pts[i-1],b=P.pts[i];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];};
  out.push(at(s0));for(let i=0;i<P.pts.length;i++)if(P.cum[i]>s0&&P.cum[i]<s1)out.push(P.pts[i]);out.push(at(s1));return cumOf(out);}
function revPoly(P){return cumOf(P.pts.slice().reverse());}
const SNOD={};
function ippoly(x,y,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function gatuNoder(d){if(SNOD[d])return SNOD[d];byggGraf();const out=[];if(!GR.ok)return out;const poly=LAY.D[d].poly;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of poly){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}
  for(let i=0;i<GR.N;i++){if(GR.off[i+1]-GR.off[i]<3)continue;const x=GR.X[i],y=GR.Y[i];if(x<x0||x>x1||y<y0||y>y1)continue;if(ippoly(x,y,poly))out.push([x,y]);}return SNOD[d]=out;}
let PDW=null;
function patrolD(d0,Rs){const Dd=LAY.D;if(Dd[d0]&&Dd[d0].typ!=="garnison"&&!Dd[d0].lant)return d0;if(!PDW){PDW=[];let t=0;Dd.forEach((d,i)=>{if(d.lant||d.typ==="garnison")return;t+=d.inv||1000;PDW.push([i,t]);});PDW.tot=t;}
  if(Rs()>.88||!PDW.length)return d0;const r=Rs()*PDW.tot;for(const q of PDW)if(r<=q[1])return q[0];return d0;}
// ---------- dagsplan ----------
function plan(p,dag){dag=dag||S.dag;const pc=p._pls||(p._pls={});if(pc[dag])return pc[dag];const ks=Object.keys(pc);if(ks.length>3)for(const k of ks)if(Math.abs(k-dag)>1)delete pc[k];
  const di=dagInfo(dag),wd=di.wd,hog=di.hog,festV=!!(hog&&hog.typ==="festival"),festH=festV&&(hog.dn===1||hog.dn===hog.dt),festM=festV&&!festH,fest=!!(hog&&hog.typ==="fest")||festH,mmark=!!(hog&&hog.typ==="marknad"),
   helg=wd===6||(hog&&hog.typ==="helg")||fest,lor=wd===5&&!helg,sa=di.sa,vinter=sa==="vinter",torgDag=lor||mmark||fest||festM,
   sen=wd===2||wd===4||wd===5||wd===6||fest||festM,CL=sen?1620:1440,
   base=CITY.namn+"|dag|"+p.hem+"|"+p.nr,R=mkRng(base+"|"+dag),Rs=mkRng(base),
   hx=IDX[p.hem],hb=CACHE[hx.d].bygg[hx.i],home={x:hb.x,y:hb.y,hus:p.hem,d:hx.d},segs=[],L=lista();let cur=0;
  const jit=(lo,hi)=>lo+Math.floor(R()*(hi-lo));
  const stay=(t0,t1,pos,vis,tag)=>{if(t1>t0)segs.push({t0,t1,k:0,a:pos,vis,tag});};
  const walk=(t0,a,b,tag)=>{const dur=Math.max(2,Math.hypot(a.x-b.x,a.y-b.y)*1.3/75);segs.push({t0,t1:t0+dur,k:1,a,b,tag});return t0+dur;};
  const route=(dep,stops)=>{if(dep<cur+3||dep>1400)return false;stay(cur,dep,home,false,"hemma");let t=dep,pos=home;for(const s of stops){t=walk(t,pos,s.pos,s.walk);stay(t,t+s.dwell,s.pos,s.vis,s.tag);t+=s.dwell;pos=s.pos;}t=walk(t,pos,home,"hem");cur=t;return true;};
  const a=p.alder,ar=p.arbete,kat=p.kat,yl=p.yrke.toLowerCase(),hd=hx.d;
  const PL=window.PALATS,pa=inomPal(home.x,home.y)||!!(ar&&ar.x!=null&&inomPal(ar.x,ar.y))||(!!PL&&kat==="vakt"&&LAY.D[hd].typ==="palats");p._pa=pa;
  const dest=ar&&ar.hus&&ar.hus!==p.hem?{x:ar.x,y:ar.y,hus:ar.hus,d:ar.d}:null;
  let plats=null;
  if(ar&&!ar.hus&&a>=13&&kat!=="jord"&&kat!=="vakt"){const dd=ar.d!=null?ar.d:hd,Ls=kat==="fiske"?L.lager[dd]:CACHE[dd].bygg.map((b,i)=>({x:b.x,y:b.y,hus:idLista(dd)[i]})).filter(o=>pa||!inomPal(o.x,o.y));
    const o=Ls&&Ls.length?Ls[Math.floor(Rs()*Ls.length)]:null;if(o)plats={x:o.x,y:o.y,hus:null,d:dd};}
  const ute=(c,r)=>{const t=R()*6.283,q=5+R()*r;return{x:c.x+Math.cos(t)*q,y:c.y+Math.sin(t)*q,hus:null,d:c.d};};
  const krogBesok=(lo,hi,pr,age0,age1)=>{if(a>=age0&&a<=age1&&kat!=="krog"&&cur<hi-30&&R()<pr){const k=narm(L.krog[hd],home,6,R);if(k){const dp=Math.max(cur+10,jit(lo,hi));route(dp,[{pos:{x:k.x,y:k.y,hus:k.hus,d:hd},dwell:Math.min(jit(90,210),Math.max(45,CL-30-dp)),vis:false,tag:"krog",walk:"krog"}]);}}};
  const tempel=()=>{const okT=o=>pa||!inomPal(o.x,o.y);let t=(L.tempel[hd]||[]).find(okT);if(!t){let bd=1e18;for(const l of L.tempel)for(const o of (l||[])){if(!okT(o))continue;const d=Math.hypot(o.x-home.x,o.y-home.y);if(d<bd){bd=d;t=o;}}}return t;};
  const tg=torgNar(hd,home);
  const stall=tg&&a>=13&&/torgförsäljare/.test(yl)?(()=>{const tz=hsh(p.hem+"|"+p.nr+"|stall")<.45?tg:bondTorg({hem:p.hem+"|"+p.nr},home),t=Rs()*6.283,q=Math.sqrt(Rs())*tz.r*0.8;return{x:tz.x+Math.cos(t)*q,y:tz.y+Math.sin(t)*q,hus:null,d:tz.d,torg:true,prod:TORGV[Math.floor(Rs()*TORGV.length)]};})():null;
  if(stall)plats=stall;
  const jordA=kat==="jord"&&a>=13;
  const bt=ar&&ar.hus&&CACHE[ar.d]&&CACHE[ar.d].bygg[ar.i]?CACHE[ar.d].bygg[ar.i].typ:"";
  const sjuk=!helg&&a>=13&&R()<.04;
  const patrullA=kat==="vakt"&&a>=16&&!sjuk&&((ar&&ar.patrull&&Rs()<.12)||(/nattväktare|vaktman|palatsvakt|soldat|trossknekt/.test(yl)&&Rs()<.08));
  const SM=window.STADSMUR;if(SM&&!SM.P)SM.P=(SM.runs||[]).map(cumOf).filter(P=>P.len>=250);const vh=kat==="vakt"&&a>=16&&!sjuk&&!patrullA&&SM&&SM.gates.length?hsh(p.hem+"|"+p.nr+"|vp"):1,portA=vh<.012,murA=!portA&&vh<.027&&SM&&SM.P&&SM.P.length>0;
  let vaktPost=null;if(kat==="vakt"&&ar&&ar.patrull&&!patrullA&&!portA&&!murA){const dd=ar.d!=null?ar.d:hd,V0=L.vakt[dd]&&L.vakt[dd].length?L.vakt[dd]:null;if(V0){let bd=1e18;for(const o of V0){const q=Math.hypot(o.x-home.x,o.y-home.y);if(q<bd){bd=q;vaktPost={x:o.x,y:o.y,hus:o.hus,d:dd};}}}}
  const palV=!!PL&&pa&&kat==="vakt"&&a>=16&&!sjuk&&!patrullA&&!portA&&!murA&&hsh(p.hem+"|"+p.nr+"|pg")<.22;
  // arbetstider per yrke och dag
  const skift=()=>{const fiske=kat==="fiske",baker=/bagar/.test(yl),krog=kat==="krog",handel=kat==="handel"||bt==="Handel",hantv=kat==="hantverk"||bt==="Hantverk";let dep,dwell;
    if(fest&&!(krog||kat==="noje"||kat==="tjanst"||kat==="vakt"||baker))return{gor:false};
    if(fiske){if(helg)return{gor:false};dep=Math.max(150,Math.round(di.up)-jit(40,100));dwell=sa==="sommar"?jit(780,900):vinter?jit(360,480):jit(540,660);if(lor)dwell=Math.round(dwell*.7);return{gor:true,dep,dwell};}
    if(baker){return{gor:true,dep:jit(120,180),dwell:helg?jit(200,260):jit(450,520)};}
    if(krog){if(helg&&!fest){dep=jit(900,1000);dwell=Math.max(300,CL-dep-jit(0,40));}else if(sen&&R()<.5){dep=jit(960,1080);dwell=Math.max(300,CL-dep-jit(0,40));}else{dep=jit(720,800);dwell=jit(sen?540:600,sen?600:660);}return{gor:true,dep,dwell};}
    if(kat==="tempel")return{gor:true,dep:helg?jit(330,390):jit(300,360),dwell:helg?jit(540,600):jit(600,660)};
    if(kat==="ambete"){if(helg||lor)return{gor:false};return{gor:true,dep:jit(450,510),dwell:jit(480,540)};}
    if(stall){if(helg&&!fest)return{gor:true,dep:jit(420,500),dwell:jit(300,420)};return{gor:true,dep:jit(330,420)+(vinter?60:0),dwell:jit(480,560)-(vinter?100:0)};}
    if(handel){if(helg&&R()<.85)return{gor:false};return{gor:true,dep:jit(420,500),dwell:jit(540,620)};}
    if(hantv){if(helg&&R()<.94)return{gor:false};if(lor&&R()<.4)return{gor:false};dep=/smed/.test(yl)?jit(300,360):jit(330,420);dwell=jit(540,640);if(lor)dwell=Math.round(dwell*.6);return{gor:true,dep,dwell};}
    if(kat==="lager"){if(helg&&R()<.8)return{gor:false};return{gor:true,dep:jit(300,380),dwell:jit(600,660)};}
    if(kat==="laro"){if(helg||(lor&&R()<.5))return{gor:false};return{gor:true,dep:jit(480,540),dwell:jit(360,420)};}
    if(kat==="tjanst"){if(helg&&R()<.3)return{gor:false};if(R()<.5)return{gor:true,dep:jit(300,360),dwell:jit(540,600)};return{gor:true,dep:jit(660,720),dwell:jit(600,660)};}
    if(kat==="noje"){const sp=!!(hog&&(hog.kol||hog.typ!=="helg"));if(/härbärge/.test(yl))return{gor:true,dep:R()<.5?jit(360,420):jit(840,900),dwell:jit(540,600)};if(sp)return{gor:true,dep:jit(480,560),dwell:jit(700,800)};if(helg)return{gor:false};return{gor:true,dep:jit(600,680),dwell:/gladiator|arenavakt|djur/.test(yl)?jit(420,500):jit(560,660)};}
    if(kat==="vakt"){const r=R();return{gor:true,dep:r<.33?jit(330,390):r<.66?jit(990,1050):jit(1290,1350),dwell:jit(480,540)};}
    if(helg&&R()>.06)return{gor:false};if(lor&&R()<.45)return{gor:false};
    dep=plats?jit(330,450):jit(360,480);dwell=plats?jit(480,600):jit(500,660);if(lor)dwell=Math.round(dwell*.6);return{gor:true,dep,dwell};};
  if(a<13){if(a>=3&&R()<(helg||lor?(vinter?.5:.85):({vinter:.35,vår:.6,sommar:.85,höst:.5})[sa]))route(jit(helg?600:560,helg?840:720),[{pos:ute(home,28),dwell:jit(200,420),vis:true,tag:"leker",walk:"leker"}]);
    if(helg&&a>=5&&cur<700&&R()<.5&&tempel())route(jit(540,600),[{pos:tempel(),dwell:jit(60,90),vis:false,tag:"tempel",walk:"tempel"}]);}
  else if(jordA){
    const head=p.roll==="husfar"||p.roll==="husmor"||p.roll==="make"||p.roll==="maka"||p.nr<=1;
    const tgf=bondTorg(p,home),gt=window.gardsTyp?gardsTyp(p.hem):{varor:["varor"]};
    const vf=vinter?.5:sa==="höst"?1.3:sa==="vår"?.8:1;
    const pr=head?((mmark||fest)?1:lor?(vinter?.7:1):helg?.1:Math.min(1,[.15,.15,.3,.15,.3][wd]*vf)):(torgDag?.35:.04);
    const saljer=tgf&&!sjuk&&R()<pr;
    if(saljer){const t=Rs()*6.283,q=Math.sqrt(Rs())*tgf.r*0.8,pos={x:tgf.x+Math.cos(t)*q,y:tgf.y+Math.sin(t)*q,hus:null,d:tgf.d,torg:true,prod:varorText(gt.varor.slice(0,3))};
      const dep=Math.max(180,Math.round(di.up)-jit(120,200));let dw=torgDag?jit(560,700):jit(420,560);dw=Math.max(240,Math.min(dw,Math.round(di.down)+90-dep-30));
      route(dep,[{pos,dwell:dw,vis:true,tag:"jobb",walk:"bonde"}]);}
    else if(!sjuk){
      const mk=(d,w)=>({pos:Object.assign(ute({x:home.x,y:home.y,d:hd},80),{gard:true}),dwell:w,vis:true,tag:"jobb",walk:"jobb"});
      if(helg){ // endast djurskötsel morgon och kväll
        route(Math.max(160,Math.round(di.up)-jit(20,60)),[mk(0,jit(100,150))]);
        if(R()<.8)route(Math.round(di.down)-jit(140,190),[mk(0,jit(90,130))]);}
      else{const dep=Math.max(170,Math.round(di.up)-jit(20,60));route(dep,[mk(0,Math.max(240,Math.min(840,Math.round(di.down)-dep-jit(30,90))))]);}}}
  else if(palV){const g=hsh(p.hem+"|"+p.nr+"|pgg")<.5?1:-1,sd=hsh(p.hem+"|"+p.nr+"|pgs")<.5?-1:1,rr=PL.R+(hsh(p.hem+"|"+p.nr+"|pgi")<.4?-9:9),
     pos={x:PL.c[0]+PL.u[0]*g*rr-PL.u[1]*sd*7,y:PL.c[1]+PL.u[1]*g*rr+PL.u[0]*sd*7,hus:null,d:PL.d,post:true},r3=hsh(p.hem+"|"+p.nr+"|sh"),dp=r3<.34?jit(330,380):r3<.67?jit(810,860):jit(1290,1340);
    route(dp,[{pos,dwell:jit(470,500),vis:true,tag:"post",walk:"post"}]);segs.forEach(q=>{if(q.tag==="post")q.sub=q.k?"på väg till sin post vid palatsporten":"vaktar palatsporten och stoppar obehöriga";});}
  else if(portA){
    const gg=SM.gates[Math.floor(hsh(p.hem+"|"+p.nr+"|g")*SM.gates.length)],sd=hsh(p.hem+"|"+p.nr+"|s")<.5?-1:1,r3=hsh(p.hem+"|"+p.nr+"|sh"),
     pos={x:gg.x+gg.tx*sd*4,y:gg.y+gg.ty*sd*4,hus:null,d:hd,post:true},dp=r3<.34?jit(330,380):r3<.67?jit(810,860):jit(1290,1340);
    route(dp,[{pos,dwell:jit(470,500),vis:true,tag:"post",walk:"post"}]);}
  else if(murA){
    const k0=Math.floor(hsh(p.hem+"|"+p.nr+"|m")*SM.P.length),P0=SM.P[k0],span=Math.min(P0.len,520),f0=hsh(p.hem+"|"+p.nr+"|m2")*(P0.len-span),
     fw=subPoly(P0,f0,f0+span),bw=revPoly(fw),A={x:fw.pts[0][0],y:fw.pts[0][1],hus:null,d:hd},B2={x:fw.pts[fw.pts.length-1][0],y:fw.pts[fw.pts.length-1][1],hus:null,d:hd},
     r3=hsh(p.hem+"|"+p.nr+"|sh"),dep=r3<.34?jit(330,380):r3<.67?jit(810,860):jit(1290,1340),end=dep+jit(470,500),dur=Math.max(4,fw.len/55);
    stay(0,dep,home,false,"hemma");let t=walk(dep,home,A,"post"),at=0;
    while(t+dur<end&&segs.length<150){const P1=at?bw:fw,a1=at?B2:A,b1=at?A:B2;segs.push({t0:t,t1:t+dur,k:1,a:a1,b:b1,tag:"patrull",_p:P1,sub:"patrullerar stadsmuren"});t+=dur;const w=jit(1,4);stay(t,t+w,b1,true,"patrull");t+=w;at=1-at;}
    t=walk(t,at?B2:A,home,"hem");cur=t;}
  else if(patrullA){
    const d=patrolD(ar&&ar.d!=null?ar.d:hd,Rs),B=CACHE[d].bygg,g=Math.floor(Rs()*8),RP=mkRng(CITY.namn+"|ptr|"+d+"|"+g),wp=[],GN=gatuNoder(d);
    for(let k=0;k<5;k++){if(GN.length>=6){const q=GN[Math.floor(RP()*GN.length)];wp.push({x:q[0],y:q[1],hus:null,d});}else{const b=B[Math.floor(RP()*B.length)];wp.push({x:b.x,y:b.y,hus:null,d});}}
    const natt=/nattväktare/.test(yl)||Rs()<.3,kv=!natt&&Rs()<.4,dep=natt?jit(1230,1290):kv?jit(1000,1060):jit(330,390),len=natt?jit(480,540):jit(600,660);
    stay(0,dep,home,false,"hemma");let t=dep,pos=home,ix=Math.floor(Rs()*wp.length);const end=dep+len;
    t=walk(t,pos,wp[ix],"patrull");pos=wp[ix];
    while(t<end&&segs.length<160){const w=jit(2,7);stay(t,t+w,pos,true,"patrull");t+=w;ix=(ix+1)%wp.length;t=walk(t,pos,wp[ix],"patrull");pos=wp[ix];}
    t=walk(t,pos,home,"hem");cur=t;}
  else if(ar&&ar.hus===p.hem&&pa&&!sjuk&&a>=13&&kat!=="hem"){const rl=kat==="hov"&&/kejsare|kejsarinna|prins|kejserligt|änke/.test(yl);
    route(rl?jit(560,640):jit(480,540),[{pos:ute(home,55),dwell:rl?jit(60,100):jit(200,300),vis:true,tag:rl?"promenad":"jobb",walk:rl?"promenad":"jobb"}]);}
  else if((stall||vaktPost||ar&&(dest||plats))&&!sjuk){
    const w=stall||vaktPost||dest||plats,sk=skift(),krog=kat==="krog",fiske=kat==="fiske",vakt=kat==="vakt";
    if(sk.gor){const vis=!!plats&&!fiske,stops=[{pos:w,dwell:sk.dwell,vis,tag:fiske?"fiske":"jobb",walk:"jobb"}];
      if(!krog&&!fiske&&!vakt&&a>=18&&a<=60&&R()<(lor||fest?.3:.22)){const k=narm(L.krog[w.d!=null?w.d:hd],w,6,R);if(k)stops.push({pos:{x:k.x,y:k.y,hus:k.hus,d:w.d!=null?w.d:hd},dwell:jit(100,220),vis:false,tag:"krog",walk:"krog"});}
      route(sk.dep,stops);}}
  if(helg&&a>=13&&cur<540&&R()<(a>=60?.7:.55)&&tempel())route(jit(520,590),[{pos:tempel(),dwell:jit(60,100),vis:false,tag:"tempel",walk:"tempel"}]);
  if(a>=16&&cur<900&&R()<(helg&&!fest?.35:torgDag?.8:(a>=62?.3:.45))){
    const mh=L.hall[hd]&&L.hall[hd][0],tgd=tg&&Math.hypot(tg.x-home.x,tg.y-home.y)<900?tg:null,r0=R();
    let pos=null,tag="ärende";
    if(tgd&&r0<(torgDag||helg?.65:.3)){const t=R()*6.283,q=Math.sqrt(R())*tgd.r*0.75;pos={x:tgd.x+Math.cos(t)*q,y:tgd.y+Math.sin(t)*q,hus:null,d:tgd.d,torg:true};tag="marknad";}
    else if(mh&&r0<(torgDag||helg?.85:.45)){pos={x:mh.x,y:mh.y,hus:mh.hus,d:hd};tag="marknad";}
    else{const s=narm(L.shop[hd],home,torgDag?10:6,R);if(s)pos={x:s.x,y:s.y,hus:s.hus,d:hd};}
    if(pos)route(Math.max(cur+10,jit(torgDag||helg?480:540,torgDag||helg?780:900)),[{pos,dwell:jit(torgDag?30:15,torgDag?90:45),vis:!!pos.torg,tag,walk:tag}]);}
  if((fest||festM)&&a>=8&&cur<1000&&tg&&R()<.65){const t=R()*6.283,q=Math.sqrt(R())*tg.r*0.8;route(Math.max(cur+10,jit(960,1080)),[{pos:{x:tg.x+Math.cos(t)*q,y:tg.y+Math.sin(t)*q,hus:null,d:tg.d,torg:true},dwell:jit(120,260),vis:true,tag:"fest",walk:"fest"}]);}
  const KO=L.kol&&L.kol[0];
  if(hog&&hog.kol&&a>=8&&KO&&cur<800&&(p.vip||R()<hog.kol*(a<14?.7:1))){R();R();const q=kolPlats(p,"kal")||[KO.x,KO.y];route(Math.max(cur+10,jit(780,840)),[{pos:{x:q[0],y:q[1],hus:null,d:KO.d},dwell:jit(150,260),vis:true,tag:"spel",walk:"spel"}]);}
  krogBesok(1090,sen?1350:1230,fest||festM?.5:helg?.32:lor?.36:wd===4?.3:wd===2?.22:.16,18,64);
  stay(cur,Math.max(cur,1440),home,false,"hemma");
  return pc[dag]={segs,spill:cur>1440?cur:0};}
const TORGV=["kryddor","tyger","krukor","skor","verktyg","smycken","fisk","bröd","kläder","lampor","rep","läder"];
// ---------- bönder: riktiga invånare på gårdar (kat "jord") ----------
function dyn(p,seg,T){return seg;}
// ---------- position ----------
let budget=0,DEADL=0;
function posBas(p,t,dag){const r=posBas0(p,t,dag),P=window.PALATS;if(r&&P&&!p._pa&&inomPal(r.x,r.y)){const dx=r.x-P.c[0],dy=r.y-P.c[1],dl=Math.hypot(dx,dy)||1,o=Object.assign({},r);o.x=P.c[0]+dx/dl*(P.R+4);o.y=P.c[1]+dy/dl*(P.R+4);return o;}return r;}
function posBas0(p,t,dag){dag=dag||S.dag;let pl=plan(p,dag),T=t;
  const pv=plan(p,dag-1);if(pv.spill>1440&&t+1440<pv.spill){pl=pv;T=t+1440;}
  for(const s of pl.segs){if(T>=s.t0&&T<s.t1){
    if(s.k===0)return{x:s.a.x,y:s.a.y,vis:s.vis,tag:s.tag,seg:s,walk:false};
    const f=(T-s.t0)/(s.t1-s.t0);let P=s._p;if(P===undefined){if(performance.now()<DEADL||!GR.ok){try{P=stigP(s.a,s.b);}catch(e){P=null;}s._p=P;}else P=false;}
    if(P===false)return{x:s.a.x,y:s.a.y,vis:false,tag:s.tag,seg:s,walk:true,tagW:s.tag};
    let q=P?along(P,f):null;if(!q)q=[s.a.x+(s.b.x-s.a.x)*f,s.a.y+(s.b.y-s.a.y)*f];return{x:q[0],y:q[1],vis:true,tag:s.walk||s.tag,seg:s,walk:true,tagW:s.tag};}}
  return null;}
function statusText(p,r){if(!r)return"–";if(r.evtxt)return r.evtxt;if(r.seg&&r.seg.sub)return r.seg.sub;const T=S.min;const nm=id=>id?husNamn(id):"";
  if(r.walk){const s=r.seg;const m={post:"på väg till sin post vid stadsporten",patrull:"patrullerar som vakt",fest:"på väg till festen på torget",bonde:"på väg in till torget",bondehem:"på väg hem från torget",tempel:"på väg till templet",marknad:"på väg till marknaden",jobb:"på väg till jobbet",hem:"på väg hem",krog:"på väg till krogen",ärende:"ute på ärende",leker:"på väg ut för att leka",fiske:"på väg till kajen",spel:"på väg till Kolosseum",promenad:"ute på en promenad i palatsparken"};return (m[s.tag]||"på väg")+(s.b&&s.b.hus&&s.tag!=="hem"?" – "+nm(s.b.hus):"");}
  const s=r.seg;if(s.tag==="hemma"){const n=T<330||T>=1320;return n?"sover hemma":"är hemma";}
  if(s.tag==="post")return "vaktar stadsporten";if(s.tag==="patrull")return "patrullerar som vakt";if(s.tag==="fest")return "firar på torget";if(s.tag==="spel")return "tittar på spelen vid Kolosseum";if(s.tag==="promenad")return "promenerar i palatsparken";if(s.tag==="jobb")return s.a.gard?"arbetar ute på åkrarna":s.a.torg?"står på torget och säljer"+(s.a.prod?" "+s.a.prod:""):"jobbar"+(s.a.hus?" – "+nm(s.a.hus):" utomhus");if(s.tag==="fiske")return "är ute på sjön och fiskar";if(s.tag==="krog")return "sitter på "+nm(s.a.hus);if(s.tag==="ärende")return "handlar – "+nm(s.a.hus);if(s.tag==="leker")return "leker utomhus";if(s.tag==="tempel")return "är i "+nm(s.a.hus);if(s.tag==="marknad")return s.a.torg?"handlar på torget":"handlar i "+nm(s.a.hus);return s.tag;}
window.persNu=p=>{try{if(!KLAR)return"";return statusText(p,posNu(p,S.min));}catch(e){return"";}};

// plats på Kolosseums läktare: följer byggnadens form, mellan arenan och ytterväggen
function kolPlats(p,sa){const K=lista().kol[0],P=K&&K.poly;if(!P||P.length<4)return null;const k="|"+p.hem+"|"+p.nr+"|"+sa,t=hsh("a"+k)*6.283,q=.5*(.5+.42*Math.sqrt(hsh("q"+k))),a=Math.cos(t)*q,b=Math.sin(t)*q;return[K.x+(P[1][0]-P[0][0])*a+(P[3][0]-P[0][0])*b,K.y+(P[1][1]-P[0][1])*a+(P[3][1]-P[0][1])*b];}
// ---------- händelser (DM-styrda) ----------
function posNu(p,t,dag){dag=dag||S.dag;const r=posBas(p,t,dag);if(!r||!ST.handelser.length)return r;const hemma=!r.vis&&r.tag==="hemma"&&p.alder>=8;if(!r.vis&&!hemma)return r;
 const tot=(dag-1)*1440+t;
 for(const e of ST.handelser){if(tot<e.t0||tot>=e.t0+e.dur)continue;const ty=typDef(e.typ);if(!ty)continue;
  let w=Math.max(0,Math.min(1,(tot-e.t0)/20,(e.t0+e.dur-tot)/20));if(ty.dagtid){const mm=((tot%1440)+1440)%1440;if(mm<ty.dagtid[0]||mm>=ty.dagtid[1])continue;w=Math.min(w,(mm-ty.dagtid[0])/20,(ty.dagtid[1]-mm)/20);w=Math.max(0,w);}
  const d=Math.hypot(r.x-e.x,r.y-e.y),h=hsh(p.hem+"|"+p.nr+"|"+e.id),a=hsh(e.id+"|"+p.nr+p.hem)*6.283;
  let tx=null,ty2=null,txt=ty.txt,gone=false;
  if(hemma){if(ty.effekt!=="samling"||d>=Math.max(ty.radie,900)||h>=(ty.hem!=null?ty.hem:.05))continue;const q=ty.kol&&kolPlats(p,e.id);if(q){tx=q[0];ty2=q[1];}else{const rr=15+Math.sqrt(hsh(e.id+p.nr+p.hem+"r"))*Math.min(120,ty.radie*.3);tx=e.x+Math.cos(a)*rr;ty2=e.y+Math.sin(a)*rr;}}
  else if(p.kat==="vakt"&&ty.vakter&&d<ty.radie*(ty.kol?1:3.5)&&(!ty.kol||h<.25)){const rr=ty.kol?85+h*60:15+h*ty.radie*.25;tx=e.x+Math.cos(a)*rr;ty2=e.y+Math.sin(a)*rr;txt="har skyndat till platsen ("+ty.namn.toLowerCase()+")";}
  else if(ty.effekt!=="ingen"&&d<ty.radie&&h<ty.andel){
   if(ty.effekt==="samling"){const q=ty.kol&&kolPlats(p,e.id);if(q){tx=q[0];ty2=q[1];}else{const rr=15+Math.sqrt(h/Math.max(.01,ty.andel))*Math.min(120,ty.radie*.3);tx=e.x+Math.cos(a)*rr;ty2=e.y+Math.sin(a)*rr;}}
   else if(ty.effekt==="flykt"){const rr=ty.radie*1.6+h*80;tx=e.x+Math.cos(a)*rr;ty2=e.y+Math.sin(a)*rr;}
   else if(ty.effekt==="inomhus"){const x=IDX[p.hem];if(x){const b=CACHE[x.d]&&CACHE[x.d].bygg[x.i];if(b){tx=b.x;ty2=b.y;gone=w>=.98;}}}}
  if(tx!==null&&window.PALATS&&!p._pa&&inomPal(tx,ty2)){const P=window.PALATS,dx=tx-P.c[0],dy=ty2-P.c[1],dl=Math.hypot(dx,dy)||1;tx=P.c[0]+dx/dl*(P.R+14);ty2=P.c[1]+dy/dl*(P.R+14);}
  if(tx!==null){const o=Object.assign({},r);o.x=r.x+(tx-r.x)*w;o.y=r.y+(ty2-r.y)*w;o.evtxt=w>=.98?txt:ty.effekt==="samling"?"är på väg till "+ty.namn.toLowerCase():txt||ty.namn;if(gone)o.vis=false;if(hemma){o.vis=w>.01;o.tag="fest";o.walk=w<.98;}return o;}}
 return r;}
function evTid(m){const tot=m;const di=dagInfo(Math.floor(tot/1440)+1);return hh(tot%1440);}
function nyHand(t,x,y){ST.handelser.push({id:Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36),typ:t.key,x,y,t0:klTot(),dur:t.dur,namn:t.namn});ARM=null;publicera();urvalNu=true;handUI();}
function durTxt(m){return m>=2880?Math.round(m/1440)+" dagar":m>=120?(Math.round(m/6)/10+"").replace(".",",")+" timmar":m+" minuter";}
function nyUI(){const el=$("kl_hny");if(!el)return;const t=typDef(EVV)||typDef("samling"),grp=[["Oväntat",["samling","brand","utegang","ran","avstang"]],["Fest",["fest","kung","fest_3","fest_5","fest_7"]],["Vid Kolosseum",["kol_kvall","kol_dag","kol_3"]],["Egna",(ST.typer||[]).map(q=>q.key)]],
  gor={samling:"Folk samlas",flykt:"Folk flyr",inomhus:"Folk går inomhus",ingen:"Bara en markering"}[t.effekt];
 const h=`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><select id="kl_evv" style="background:#26241f;color:#eee;border:1px solid #666;border-radius:6px;padding:5px">${grp.filter(g=>g[1].length).map(g=>`<optgroup label="${g[0]}">${g[1].map(k=>{const q=typDef(k);return q?`<option value="${k}"${k===t.key?" selected":""}>${q.ikon} ${q.namn}</option>`:"";}).join("")}</optgroup>`).join("")}</select><button class="sm" id="kl_evgo" style="margin:0">${ARM?"Avbryt":t.kol?"Starta":"Placera på kartan"}</button></div><small style="display:block;margin-top:4px${ARM?";color:#f2c94c":""}">${ARM?"Klicka på kartan där det ska hända.":gor+", pågår i "+durTxt(t.dur)+"."}</small><button class="sec sm" id="kl_nyev">Skapa egen typ</button>`;
 if(el._h===h)return;el._h=h;el.innerHTML=h;
 $("kl_evv").onchange=e=>{EVV=e.target.value;ARM=null;handUI();};
 $("kl_evgo").onclick=()=>{if(ARM){ARM=null;handUI();return;}const K=t.kol&&window.PALATS&&KLAR&&lista().kol[0];if(K){nyHand(t,K.x,K.y);return;}ARM=t.key;handUI();};
 $("kl_nyev").onclick=nyTyp;}
function handUI(){const el=$("kl_hpag");if(!el)return;const tot=klTot();
 const akt=ST.handelser.filter(e=>tot>=e.t0&&tot<e.t0+e.dur),gam=ST.handelser.filter(e=>tot>=e.t0+e.dur||tot<e.t0);
 let h="";if(!SPELARE)nyUI();
 const synliga=SPELARE?akt.filter(e=>{const t=typDef(e.typ);return t&&t.synlig!==false;}):akt;
 h+=synliga.length?`<div style="margin-top:6px;border-top:1px solid #55524a;padding-top:4px">`+synliga.map(e=>{const t=typDef(e.typ)||{ikon:"❓",namn:e.typ};return `<div>${t.ikon} <b>${t.namn}</b> <small>${e.dur>1440?"dag "+(Math.floor((tot-e.t0)/1440)+1)+" av "+Math.ceil(e.dur/1440):"till "+hh((e.t0+e.dur)%1440)}</small> <button class="sec sm" data-evgo="${e.id}">📍</button>${SPELARE?"":` <button class="sec sm" data-evx="${e.id}">Avsluta</button>`}</div>`;}).join("")+`</div>`:"";
 if(!SPELARE&&gam.length)h+=`<details><summary style="font-size:12px">Avslutade händelser (${gam.length})</summary>`+gam.slice(-20).reverse().map(e=>{const t=typDef(e.typ)||{ikon:"❓",namn:e.typ};return `<div style="font-size:12px">${t.ikon} ${t.namn} <button class="sec sm" data-evx="${e.id}">Ta bort</button></div>`;}).join("")+`</details>`;
 document.getElementById("kartw").style.cursor=ARM?"crosshair":"";if(el._h===h)return;el._h=h;el.innerHTML=h;
 el.querySelectorAll("[data-evx]").forEach(b=>b.onclick=()=>{ST.handelser=ST.handelser.filter(e=>e.id!==b.dataset.evx);publicera();handUI();});
 el.querySelectorAll("[data-evgo]").forEach(b=>b.onclick=()=>{const e=ST.handelser.find(x=>x.id===b.dataset.evgo);if(e&&window.zoomaTill)zoomaTill(e.x,e.y,400);else if(e&&typeof V!=="undefined"){const w=500;V=[e.x-w/2,e.y-w*V[3]/V[2]/2,w,w*V[3]/V[2]];ap();if(typeof lod==="function")lod();}});
 document.getElementById("kartw").style.cursor=ARM?"crosshair":"";}
function nyTyp(){const namn=prompt("Namn på den nya händelsetypen (t.ex. Översvämning, Drakattack, Gladiatorspel):");if(!namn)return;
 const ikon=prompt("Emoji/ikon på kartan:","⚡")||"⚡";
 const ef=prompt("Vad ska folk göra?\n1 = samlas vid platsen\n2 = fly från platsen\n3 = gå inomhus\n4 = ingen effekt (bara markering)","1");
 const effekt={"1":"samling","2":"flykt","3":"inomhus","4":"ingen"}[(ef||"1").trim()]||"samling";
 const radie=Math.max(30,+prompt("Radie i kartenheter (påverkar folk inom detta avstånd; 200 ≈ ett kvarter eller två):","250")||250);
 const dur=Math.max(5,+prompt("Hur länge varar den, i spelminuter:","90")||90);
 const andel=Math.max(0,Math.min(1,(+prompt("Hur stor andel av folket inom radien påverkas, i procent:","60")||60)/100));
 const vakter=confirm("Ska stadens vakter skynda till platsen? (OK = ja)");
 const synlig=confirm("Ska spelarna se markeringen på sin karta? (OK = ja, Avbryt = bara du)");
 const txt=prompt("Vad står det om personerna när de är påverkade? (t.ex. 'har samlats för att se draken')","är påverkad av "+namn.toLowerCase())||"";
 const key="eget_"+Date.now().toString(36);ST.typer.push({key,namn,ikon,effekt,radie,dur,andel,vakter,synlig,txt});publicera();EVV=key;ARM=key;handUI();}
function plats(ev){const svg=document.querySelector("#kartw svg"),t=typDef(ARM);if(!svg||!t){ARM=null;return;}
 const pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const q=pt.matrixTransform(svg.getScreenCTM().inverse());
 nyHand(t,q.x,q.y);}
function installKK(){if(window.klickKarta&&!window.klickKarta._ev){const kk=window.klickKarta;const nyf=function(ev,e){if(ARM&&!SPELARE){plats(ev);return;}return kk.apply(this,arguments);};nyf._ev=1;window.klickKarta=nyf;}}
setInterval(installKK,400);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&ARM){ARM=null;handUI();}});
let evG=null,evT=0;
function evRita(now){if(now-evT<250)return;evT=now;const svg=document.querySelector("#kartw svg");if(!svg||typeof V==="undefined")return;
 if(!evG||evG.ownerSVGElement!==svg||!evG.isConnected){evG=document.createElementNS(NS,"g");evG.setAttribute("id","evgrp");evG.setAttribute("pointer-events","none");svg.appendChild(evG);}
 const tot=klTot(),fs=Math.max(14,V[2]*0.022);let h="";
 for(const e of ST.handelser){if(tot<e.t0||tot>=e.t0+e.dur)continue;const t=typDef(e.typ);if(!t)continue;if(SPELARE&&t.synlig===false)continue;
  const rad=Math.min(t.radie,9000);h+=`<g><circle cx="${e.x}" cy="${e.y}" r="${rad}" style="fill:#ff7a00;fill-opacity:.10;stroke:#ff7a00;stroke-width:${Math.max(1.5,V[2]*.003)};stroke-dasharray:${fs*.5} ${fs*.35}"/><text x="${e.x}" y="${e.y}" font-size="${fs*1.6}" text-anchor="middle" dominant-baseline="central">${t.ikon}</text><text x="${e.x}" y="${e.y+fs*1.6}" font-size="${fs}" text-anchor="middle" style="fill:#7a2d00;paint-order:stroke;stroke:#fff;stroke-width:${fs*.25}" font-weight="700">${t.namn}</text></g>`;}
 if(evG._h!==h){evG._h=h;evG.innerHTML=h;}}
// ---------- rendering ----------
const STAR=(()=>{const q=[];for(let i=0;i<10;i++){const r=i%2?0.45:1,a=-Math.PI/2+i*Math.PI/5;q.push((Math.cos(a)*r).toFixed(3)+","+(Math.sin(a)*r).toFixed(3));}return q.join(" ");})();
const NS="http://www.w3.org/2000/svg",FARG={spel:"#c2185b",promenad:"#7b1fa2",patrull:"#d62828",fest:"#e6a800",bonde:"#8b5a2b",tempel:"#c8b400",marknad:"#8a4fb0",jobb:"#2f5f9e",hem:"#3c8d40",krog:"#d9822b",ärende:"#8a4fb0",leker:"#d94f8a",fiske:"#2f5f9e"};
let grp=null,natt=null,pool=[],pool2=[],LIST=[],urvalNu=true,lastUrval=0,lastV="",BYD=null,distBB=null,lastSave=0,lastInfo=0;
function ensureGrp(){const svg=document.querySelector("#kartw svg");if(!svg)return null;if(grp&&grp.ownerSVGElement===svg&&grp.isConnected)return grp;
  natt=document.createElementNS(NS,"rect");natt.setAttribute("pointer-events","none");natt.style.fill="#0a1236";natt.style.stroke="none";natt.setAttribute("opacity","0");svg.appendChild(natt);
  grp=document.createElementNS(NS,"g");grp.setAttribute("id","folk");svg.appendChild(grp);pool=[];pool2=[];return grp;}
function nattOp(t){const di=dagInfo(S.dag),m=((t%1440)+1440)%1440,sm=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};const dag=sm(di.up-40,di.up+50,m)*(1-sm(di.down-50,di.down+40,m));return 0.62*(1-dag);}
function byggBYD(){BYD=LAY.D.map(()=>[]);for(const id in HUSH){const x=IDX[id];HUSH[id].forEach(p=>{BYD[x.d].push(p);if(p.arbete&&p.arbete.d!=null&&p.arbete.d!==x.d)BYD[p.arbete.d].push(p);});}
  distBB=LAY.D.map(d=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of d.poly){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}return[x0-120,y0-120,x1+120,y1+120];});}
function urval(){const T=S.min,m=60;LIST=[];if(!S.visa||V[2]>1500||!KLAR)return;if(!BYD)byggBYD();
  const vx0=V[0]-m,vy0=V[1]-m,vx1=V[0]+V[2]+m,vy1=V[1]+V[3]+m;const all=[];
  LAY.D.forEach((d,di)=>{const b=distBB[di];if(b[2]<vx0||b[0]>vx1||b[3]<vy0||b[1]>vy1)return;for(const p of BYD[di])all.push(p);});
  DEADL=performance.now()+12;const seen=new Set(),out=[];
  for(const p of all){if(seen.has(p))continue;seen.add(p);const r=posNu(p,T);if(!r||!r.vis)continue;if(r.x<vx0||r.x>vx1||r.y<vy0||r.y>vy1)continue;out.push({p,r});}
  if(out.length>2200){const k=Math.ceil(out.length/2200);LIST=out.filter((o,i)=>(i%k)===0);}else LIST=out;
  const c=ensureGrp();if(!c)return;
  while(pool.length<LIST.length){const e=document.createElementNS(NS,"circle");e.setAttribute("class","fp");e.style.cursor="pointer";e.setAttribute("stroke","#fff");e.appendChild(document.createElementNS(NS,"title"));c.appendChild(e);pool.push(e);const st=document.createElementNS(NS,"polygon");st.setAttribute("class","fp");st.setAttribute("points",STAR);st.style.cursor="pointer";st.style.fill="#d62828";st.style.stroke="#fff";st.style.strokeWidth="1.2px";st.style.vectorEffect="non-scaling-stroke";st.style.display="none";st.appendChild(document.createElementNS(NS,"title"));c.appendChild(st);pool2.push(st);}
  LIST.forEach((o,i)=>{const e=pool[i],st=pool2[i];st._o=o;st.dataset.k=i;st.firstChild.textContent=persNamn(o.p,persOvr(o.p.hem,o.p.nr))+", "+o.p.yrke+" – "+statusText(o.p,o.r);e._o=o;e.dataset.k=i;e.style.display="";e.style.fill=FARG[o.r.tag]||"#555";e.style.stroke="#fff";e.firstChild.textContent=persNamn(o.p,persOvr(o.p.hem,o.p.nr))+", "+o.p.yrke+" – "+statusText(o.p,o.r);});
  for(let i=LIST.length;i<pool.length;i++){pool[i].style.display="none";pool2[i].style.display="none";}}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(0.25,(now-(frame.l||now))/1000);frame.l=now;
  evRita(now);tillampaKlocka();if(ST.klocka.kor&&ST.klocka.dir<0&&klTot()<=0&&!SPELARE)klSatt({kor:false,tot:0});
  if(typeof LAY==="undefined"||!LAY||typeof CACHE==="undefined"||typeof V==="undefined")return;
  const c=ensureGrp();if(!c)return;
  markUppd(now);foljUppd(now);if(mkOpen&&now-mkT>1500){mkT=now;try{marknadRita();}catch(e){}}if(now-vpT>400){vpT=now;vpUppd();}
  if(sp&&now-(frame.t||0)>120){frame.t=now;visaTid();}if(now-(frame.h||0)>1000){frame.h=now;try{handUI();}catch(e){}}
  const vk=V.map(x=>Math.round(x)).join(",");
  if(!KLAR){const inf=$("kl_info");if(inf&&S.visa&&V[2]<=1500)inf.textContent="Förbereder staden… (några sekunder)";}else{const inf=$("kl_info");if(inf&&now-lastInfo>500){lastInfo=now;inf.textContent=V[2]>1500&&S.visa?"Zooma in för att se människorna.":"";}}
  const stor=V[2]>1500||!S.visa;grp.style.display=stor?"none":"";
  natt.setAttribute("x",V[0]);natt.setAttribute("y",V[1]);natt.setAttribute("width",V[2]);natt.setAttribute("height",V[3]);natt.setAttribute("opacity",(S.visa||true)?nattOp(S.min).toFixed(3):"0");
  if(urvalNu||vk!==lastV||now-lastUrval>(S.fart>0?300:900)){urvalNu=false;lastV=vk;lastUrval=now;try{urval();}catch(e){console.error(e);}}
  if(stor)return;
  const rr=Math.max(1.3,Math.min(6,V[2]*0.0035));DEADL=performance.now()+5;
  for(let i=0;i<LIST.length;i++){const o=LIST[i],r=posNu(o.p,S.min);const e=pool[i],st=pool2[i];if(!r||!r.vis){e.style.display="none";st.style.display="none";continue;}
    o.r=r;if(r.tag==="patrull"||r.tag==="post"){e.style.display="none";st.style.display="";st.setAttribute("transform",`translate(${r.x.toFixed(1)} ${r.y.toFixed(1)}) scale(${(rr*2.1).toFixed(2)})`);continue;}
    st.style.display="none";e.style.display="";e.setAttribute("cx",r.x.toFixed(1));e.setAttribute("cy",r.y.toFixed(1));e.setAttribute("r",rr.toFixed(2));e.setAttribute("stroke-width",(rr*0.35).toFixed(2));e.style.fill=FARG[r.tag]||"#555";}
  document.querySelectorAll("#bygg .nu").forEach(sp2=>{const h=HUSH[sp2.dataset.hem],pp=h&&h[+sp2.dataset.nr];if(pp)sp2.textContent=statusText(pp,posNu(pp,S.min));});
  if(now-lastSave>3000){lastSave=now;try{localStorage.setItem(TIDK,JSON.stringify({min:S.min,dag:S.dag,d0:S.d0,w0:S.w0,ar0:S.ar0}));}catch(e){}}}
let KL_O=null;{const kw=document.getElementById("kartw");if(kw)kw.addEventListener("pointerdown",ev=>{const t=ev.target;KL_O=t&&t.classList&&t.classList.contains("fp")?t._o:null;},true);}
window.klickFolk=e=>{const o=KL_O||e._o;if(!o)return;const p=o.p,x=IDX[p.hem],b=CACHE[x.d].bygg[x.i];
  const el=document.querySelector(`#det .dg[data-d="${x.d}"] .bh[data-i="${x.i}"]`);
  document.querySelectorAll(".bh.sel").forEach(q=>q.classList.remove("sel"));if(el)el.classList.add("sel");
  valjBygg(x.d,x.i,el);valdPers(p);
  const box=document.getElementById("bygg");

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
let MP=null,mkOpen=false,mkT=0;
function marknadNu(){if(!MP){MP=[];for(const id in HUSH)for(const p of HUSH[id])if((p.kat==="jord"&&p.alder>=13)||/torgförsäljare/.test(p.yrke))MP.push(p);}
  const T=[];LAY.D.forEach((d,di)=>{const tp=CACHE[di]&&CACHE[di].info&&CACHE[di].info.torgPos;if(tp)tp.forEach((t,k)=>T.push({x:t[0],y:t[1],r:t[2],d:di,nr:k+1,n:0,v:{}}));});
  for(const p of MP){const r=posNu(p,S.min);if(!r||r.walk||!r.seg||!r.seg.a||!r.seg.a.torg)continue;const a=r.seg.a;let bt=null,bd=1e18;for(const t of T){const d=Math.hypot(t.x-a.x,t.y-a.y);if(d<bd){bd=d;bt=t;}}if(!bt)continue;bt.n++;(a.prod||"").split(/, | och /).forEach(v=>{if(v)bt.v[v]=(bt.v[v]||0)+1;});}
  return T.filter(t=>t.n).sort((a,b)=>b.n-a.n);}
function marknadRita(){const bx=$("kl_marklist");if(!bx)return;const T=marknadNu();
  bx.innerHTML=T.length?T.map((t,i)=>`<div class="nl" data-i="${i}"><div class="t"><b>Torget i ${LAY.D[t.d].namn}${LAY.D.length&&T.filter(q=>q.d===t.d).length>1?" nr "+t.nr:""}</b> · ${t.n} säljare<br><small>${Object.entries(t.v).sort((a,b)=>b[1]-a[1]).slice(0,8).map(e=>e[0]+" "+e[1]).join(" · ")}</small></div></div>`).join(""):"<small>Inga säljare på torgen just nu.</small>";
  bx.querySelectorAll(".nl").forEach(e=>e.onclick=()=>{const t=T[+e.dataset.i];if(t){stoppaFolj();centrera({x:t.x,y:t.y});markera(t.x,t.y);}});}
{const mb=$("markbox");if(mb)mb.ontoggle=()=>{mkOpen=mb.open;if(mkOpen){try{if(!KLAR)allaStegSynk();}catch(e){}marknadRita();}};}
let FOLLOW=null,fLod=0;
function stoppaFolj(){if(FOLLOW&&FOLLOW.btn)FOLLOW.btn.textContent="Följ personen";FOLLOW=null;}
function centrera(r){if(V[2]>1500){V=[r.x-350,r.y-300,700,600];}else{V[0]=r.x-V[2]/2;V[1]=r.y-V[3]/2;}ap();lodNu();}
window.stoppaFolj=stoppaFolj;
// ---- "Vald person": snabbknappar som alltid ligger kvar, oavsett vilket hus som visas ----
let VP=null,vpT=0;
window.valdPers=p=>{if(!p||!p.hem||!HUSH[p.hem])return;VP=p;let bx=document.getElementById("valdp");
  if(!bx){bx=document.createElement("div");bx.className="box";bx.id="valdp";bx.style.cssText="position:sticky;top:0;z-index:6;border:1px solid #6a8;background:#2f3d36";const by=document.getElementById("bygg");if(!by)return;by.insertAdjacentElement("beforebegin",bx);}
  const o=persOvr(p.hem,p.nr),ar=p.arbete&&p.arbete.hus&&p.arbete.hus!==p.hem?p.arbete:null;
  let vh="";try{if(window.VAROR){if(p.kat==="jord"&&window.gardsTyp)vh=VAROR.gard(gardsTyp(p.hem).varor,p.hem,gardsTyp(p.hem).yrke);else{const sg=plan(p,S.dag).segs.find(s=>s.a&&s.a.prod);if(sg)vh=VAROR.torg(sg.a.prod,sg.a.d,p.hem+"|"+p.nr);}}}catch(e){}
  bx.innerHTML=`<b>👤 ${esc(persNamn(p,o))}</b>, ${esc(o&&o.yrke||p.yrke)}<br><small class="vpst"></small><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="sec sm" data-a="var">📍 Var är personen</button><button class="sec sm" data-a="folj">${FOLLOW&&FOLLOW.p===p?"Sluta följa":"Följ"}</button><button class="sec sm" data-a="hem">🏠 Bostaden</button><button class="sec sm" data-a="arb" title="${ar?"":"Ingen särskild byggnad: går till platsen där personen arbetar (åkern, patrullrutten eller stadsdelen)"}">🏢 Arbetsplatsen</button><button class="sec sm" data-a="x">✕</button></div><div id="vp_varor">${vh}</div>`;
  bx.querySelectorAll("button").forEach(bt=>bt.onclick=()=>{const a=bt.dataset.a;
    if(a==="var")visaPers(p,false);
    else if(a==="folj"){visaPers(p,true,bt);}
    else if(a==="hem"){stoppaFolj();const x=IDX[p.hem],b=CACHE[x.d].bygg[x.i];gaTillPers({dist:LAY.D[x.d].id,x:b.x,y:b.y,hus:p.hem,nr:p.nr});}
    else if(a==="arb"){stoppaFolj();const msg=t=>{let m=document.getElementById("vp_msg");if(!m){m=document.createElement("small");m.id="vp_msg";m.style.cssText="display:block;margin-top:4px;color:#f2c94c";bx.appendChild(m);}m.textContent=t;};
      if(ar){gaTill({dist:LAY.D[ar.d].id,x:ar.x,y:ar.y,id:ar.hus,typ:null});msg("");}
      else{let pt=null,vad="";const pl=plan(p,S.dag);const sg=pl.segs.find(s=>(s.tag==="jobb"||s.tag==="patrull"||s.tag==="post"||s.tag==="fiske")&&s.a&&s.a.x!=null&&(s.k===0||s.b));
        if(sg){pt=sg.k===0?sg.a:sg.b;vad=sg.tag==="patrull"?"patrullrutten (första punkten)":sg.tag==="post"?"posten":sg.a&&sg.a.gard?"åkrarna":sg.tag==="fiske"?"fiskeplatsen":"arbetsplatsen utomhus";}
        else if(p.arbete&&p.arbete.d!=null&&LAY.D[p.arbete.d]){const d=LAY.D[p.arbete.d];pt={x:d.mid[0],y:d.mid[1]};vad="arbetsområdet ("+d.namn+")";}
        if(pt){V=[pt.x-75,pt.y-65.6,150,131.2];ap();lodNu();markera(pt.x,pt.y);msg("Ingen byggnad som arbetsplats – visar "+vad+".");}
        else msg("Den här personen har ingen särskild arbetsplats (hemma, barn eller pensionär).");}}
    else if(a==="x"){stoppaFolj();VP=null;bx.remove();}});
  vpUppd(true);};
function vpUppd(f){document.querySelectorAll("#bygg details.pers").forEach(d=>{const r=d.querySelector(".vp");if(r)r.style.display=VP&&window.SELB_ID&&SELB_ID()===VP.hem&&+d.dataset.nr===VP.nr&&document.getElementById("valdp")?"none":"";});const bx=document.getElementById("valdp");if(!bx||!VP)return;const el=bx.querySelector(".vpst");if(!el)return;try{el.textContent=statusText(VP,posNu(VP,S.min));}catch(e){}
  const fb=bx.querySelector('[data-a="folj"]');if(fb)fb.textContent=FOLLOW&&FOLLOW.p===VP?"Sluta följa":"Följ";}
window.visaPers=(p,folj,btn)=>{try{if(!KLAR)allaStegSynk();}catch(e){}
  if(VP!==p)valdPers(p);
  if(FOLLOW&&folj&&FOLLOW.p===p){stoppaFolj();return;}
  stoppaFolj();const r=posNu(p,S.min);if(!r)return;centrera(r);markera(r.x,r.y);
  if(folj){FOLLOW={p,btn};if(btn)btn.textContent="Sluta följa";}};
{const kw=document.getElementById("kartw");if(kw)kw.addEventListener("pointerdown",ev=>{if(FOLLOW&&!(ev.target.closest&&ev.target.closest("#zb")))stoppaFolj();},true);}
function foljUppd(now){if(!FOLLOW)return;const r=posNu(FOLLOW.p,S.min);if(!r)return;
  if(MARK&&MARK.a){MARK.a.setAttribute("cx",r.x);MARK.a.setAttribute("cy",r.y);MARK.b.setAttribute("cx",r.x);MARK.b.setAttribute("cy",r.y);}
  V[0]=r.x-V[2]/2;V[1]=r.y-V[3]/2;ap();if(now-fLod>500){fLod=now;lod();}}
window.KLOCKA={kolPlats,dagInfo,S,ST:()=>ST,klSatt,klTot,typDef,plan,posNu,stig,byggGraf,GR,urval,hh};
requestAnimationFrame(frame);
})();
