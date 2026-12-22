const STADSDEL={
 "vanlig":{},
 "palats":{cs:1.7,ingen:1,tunn:0.12,hs:1.35,hws:1.25,gron:0.09,grand:3,gard:0.1,mat:"sten",pFiske:0,pJord:0,pHandel:10,pHant:5,egna:"Kejsarpalats: 1: 2400\nSlottskyrka: 1: 1200\nSkattekontor: 2: 420\nStatsförvaltning: 3: 450\nKejserlig vakthall: 3: 320"},
 "katedral":{stil:"organiskt",hs:1.1,hws:1.1,gron:0.08,grand:2,gard:0.4,mat:"sten",pFiske:0,pJord:0,pHandel:12,pHant:8,egna:"Katedral: 1: 1500\nBiskopspalats: 1: 1100\nTempel: 12: 450\nKloster: 6: 600\nPrästbostad: 14: 220"},
 "garnison":{hs:0.95,gron:0.02,grand:2,gard:0,mat:"sten",pFiske:0,pJord:0,pHandel:8,pHant:25,egna:"Fästning: 1: 1300\nExercishall: 1: 1100\nKasern: 22: 420\nVapensmedja: 6: 260\nStall: 8: 300\nGarnisonsfängelse: 1: 450"},
 "hamn":{tunn:-0.3,hs:0.9,gron:0.01,grand:1,gard:0,mat:"tra",pFiske:50,pJord:0,pHandel:35,pHant:10,egna:"Hamnkontor: 1: 1100\nTullhus: 2: 350\nPackhus: 12: 450\nSjömanshem: 8: 250"},
 "marknad":{tunn:-0.25,stil:"organiskt",hs:0.95,gron:0.03,grand:2,gard:0.2,mat:"tegel",pFiske:0,pJord:0,pHandel:80,pHant:15,egna:"Bank: 4: 320\nGillehus: 6: 380\nMarknadshall: 2: 1100"},
 "akademi":{stil:"lugn",hs:1.1,gron:0.1,grand:3,gard:0.3,mat:"sten",pFiske:0,pJord:0,pHandel:25,pHant:15,egna:"Universitet: 1: 1100\nBibliotek: 1: 1100\nHospital: 1: 1100\nAkademi: 6: 320\nKollegium: 16: 340\nLasarett: 4: 420\nSkola: 8: 300\nBiblioteksfilial: 4: 260\nObservatorium: 1: 200"},
 "hantverk":{tunn:-0.25,stil:"organiskt",hs:0.95,gron:0.02,grand:1,gard:0.1,mat:"tegel",pFiske:0,pJord:0,pHandel:15,pHant:70,egna:"Gillehus: 1: 1100\nBryggeri: 4: 450\nGarveri: 6: 350\nVävhall: 4: 450"},
 "adel":{cs:1.6,stil:"lugn",torgmitt:"staty",tunn:0.2,hs:3.6,hws:1.5,gron:0.2,grand:3,gard:0.2,mat:"sten",pFiske:0,pJord:0,sh:100,pHandel:5,pHant:2,egna:"Teater: 1: 1100\nHerrgård: 2: 1100\nAdelspalats: 6: 600"},
 "borgare":{stil:"organiskt",hs:1.0,gron:0.05,grand:1,egna:"Teater: 1: 1100",gard:0.4,mat:"tegel",pFiske:0,pJord:0,pHandel:30,pHant:15},
 "kakstad":{tunn:-0.3,stil:"organiskt",hs:0.55,hws:0.7,gron:0,gard:0,gator:16,mat:"tra",pFiske:5,pJord:0,pHandel:12,pHant:12}
};
const NAMNH={"norr":12,"nordost":1.5,"öster":3,"sydost":4.5,"söder":6,"sydväst":7.5,"väster":9,"nordväst":10.5};
function hourOf(x){if(typeof x==="number")return x;if(NAMNH[x]!==undefined)return NAMNH[x];const n=parseFloat(x);return isNaN(n)?12:n;}
function dirOf(h){const t=hourOf(h)/12*2*Math.PI;return[Math.sin(t),-Math.cos(t)];}
function mkRng(seed){let h=1779033703^seed.length;for(let i=0;i<seed.length;i++){h=Math.imul(h^seed.charCodeAt(i),3432918353);h=h<<13|h>>>19;}let a=h>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
function polyArea(p){let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1];}return Math.abs(a)/2;}
function bil(c,u,v){return[(1-u)*(1-v)*c[0][0]+u*(1-v)*c[1][0]+u*v*c[2][0]+(1-u)*v*c[3][0],(1-u)*(1-v)*c[0][1]+u*(1-v)*c[1][1]+u*v*c[2][1]+(1-u)*v*c[3][1]];}
function hullOf(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[];for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}const up=[];for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}up.pop();lo.pop();return lo.concat(up);}
function offsetPoly(h,m){const n=h.length,out=[];let g=[0,0];h.forEach(p=>{g[0]+=p[0]/n;g[1]+=p[1]/n;});const lines=[];for(let i=0;i<n;i++){const a=h[i],b=h[(i+1)%n];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;let nx=dy,ny=-dx;if(dot([nx,ny],[a[0]-g[0],a[1]-g[1]])<0){nx=-nx;ny=-ny;}lines.push({p:[a[0]+nx*m,a[1]+ny*m],d:[dx,dy]});}
for(let i=0;i<n;i++){const L1=lines[(i+n-1)%n],L2=lines[i];const den=L1.d[0]*L2.d[1]-L1.d[1]*L2.d[0];if(Math.abs(den)<1e-6){out.push(L2.p);continue;}const t=((L2.p[0]-L1.p[0])*L2.d[1]-(L2.p[1]-L1.p[1])*L2.d[0])/den;out.push([L1.p[0]+L1.d[0]*t,L1.p[1]+L1.d[1]*t]);}return out;}
function inPoly(p,h){let c=false;for(let i=0,j=h.length-1;i<h.length;j=i++){if(((h[i][1]>p[1])!==(h[j][1]>p[1]))&&(p[0]<(h[j][0]-h[i][0])*(p[1]-h[i][1])/(h[j][1]-h[i][1])+h[i][0]))c=!c;}return c;}
function alongPoly(h,s){const n=h.length;let L=0;for(let i=0;i<n;i++)L+=len(h[i],h[(i+1)%n]);s=((s%L)+L)%L;for(let i=0;i<n;i++){const a=h[i],b=h[(i+1)%n],l=len(a,b);if(s<=l){const t=s/l;return{p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],d:[(b[0]-a[0])/l,(b[1]-a[1])/l],L};}s-=l;}return{p:h[0],d:[1,0],L};}
function chaikin(p,it){for(let k=0;k<it;k++){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}p=o;}return p;}
function nearestS(h,p){const n=h.length;let best=1e9,bs=0,acc=0;for(let i=0;i<n;i++){const a=h[i],b=h[(i+1)%n],l=len(a,b);const t=Math.max(0,Math.min(1,dot([p[0]-a[0],p[1]-a[1]],[b[0]-a[0],b[1]-a[1]])/(l*l||1)));const q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];const d=len(p,q);if(d<best){best=d;bs=acc+t*l;}acc+=l;}return bs;}

function dseg(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;let t=L2?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t);}
function P2(a){return a.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ");}
const LOV=["#6f9a55","#5f8c4c","#7aa85b","#6b9450","#78a35a"],LOVH=["#92bd6c","#84b062","#9ac36f","#8ab465","#97bf6e"];
function treeSvg(x,y,r,rr,kind){r*=0.68;
  if(kind==="g"){const n=9,pts=[];for(let k=0;k<n*2;k++){const a=k*Math.PI/n+rr()*0.12,rad=(k%2?0.52:1)*r*(0.92+rr()*0.16);pts.push([x+Math.cos(a)*rad,y+Math.sin(a)*rad]);}
    return `<polygon points="${P2(pts.map(p=>[p[0]+r*0.22,p[1]+r*0.28]))}" fill="#2c3626" opacity=".3"/><polygon points="${P2(pts)}" fill="#3f6b45" stroke="#2c4a31" stroke-width=".5"/><circle cx="${(x-r*0.12).toFixed(1)}" cy="${(y-r*0.14).toFixed(1)}" r="${(r*0.3).toFixed(1)}" fill="#5f9060"/>`;}
  const n=20,ph=rr()*6.28,lob=5+Math.floor(rr()*3),ci=Math.floor(rr()*LOV.length),pts=[],hp=[];
  for(let k=0;k<n;k++){const a=k*2*Math.PI/n,rad=r*(1+0.17*Math.sin(a*lob+ph)+(rr()-0.5)*0.07);pts.push([x+Math.cos(a)*rad,y+Math.sin(a)*rad]);hp.push([x-r*0.2+Math.cos(a)*rad*0.55,y-r*0.22+Math.sin(a)*rad*0.55]);}
  return `<polygon points="${P2(pts.map(p=>[p[0]+r*0.25,p[1]+r*0.3]))}" fill="#2c3626" opacity=".28"/><polygon points="${P2(pts)}" fill="${LOV[ci]}" stroke="#46703a" stroke-width=".5"/><polygon points="${P2(hp)}" fill="${LOVH[ci]}" opacity=".75"/>`;}
function generera(spec,att,skip){
  att=att||0;const sfx=att?"|a"+att:"";
  const R=mkRng(spec.namn+"|"+spec.seed+sfx);
  const P=STADSDEL[spec.stadsdel]||{},hs=P.hs||1,hws=P.hws||1,gronF=P.gron===undefined?0.04:P.gron,grandN=P.grand||0;
  const D=spec.delar||null;
  const C=D?D.C:[500,500], TC=D?D.dc:C, dW=dirOf(spec.dirW), dM=dirOf(spec.dirM);
  const pW=[-dW[1],dW[0]], pM=[-dM[1],dM[0]];
  const vatten=spec.vatten==="ja", berg=spec.berg==="ja";
  const waveW=t=>42*Math.sin(t/120)+24*Math.sin(t/53+2);
  const shoreAt=t=>D&&D.shoreFn?D.shoreFn(t):95+waveW(t);
  const mAt=t=>230+40*Math.sin(t/90);
  const rel=p=>[p[0]-C[0],p[1]-C[1]];
  const inWater=p=>vatten&&dot(rel(p),dW)>shoreAt(dot(rel(p),pW));
  const inMount=p=>berg&&dot(rel(p),dM)>mAt(dot(rel(p),pM));
  const dShore=p=>vatten?shoreAt(dot(rel(p),pW))-dot(rel(p),dW):1e3;
  const inv=spec.inv, skala=inv/500, hus=D?99999:Math.round(inv/3.6);
  const sh=P.sh||Math.max(1,spec.pFiske+spec.pJord+spec.pHandel+spec.pHant);
  const fF=vatten?spec.pFiske/sh:0, fJ=spec.pJord/sh, fH=spec.pHandel/sh, fK=spec.pHant/sh;
  const ff=fF/0.6;
  const ANG=D?D.ang:0.42+(vatten?Math.atan2(dW[1],dW[0]):0), ca=Math.cos(ANG), sa=Math.sin(ANG), CS=P.cs||1, CW=64*CS, CH=70*CS, AMP=spec.gator;
  const ST=(D&&D.stil)||"nu",hsh=(p,q)=>{const s=Math.sin(p*127.1+q*311.7)*43758.5453;return s-Math.floor(s);},STM={nu:[1,0],organiskt:[2.2,9],solfjader:[1.3,3],gammal:[1.5,6],lugn:[0.8,4],plan:[0.8,4]}[ST]||[1,0];
  function F(i,j){let x=i*CW,y=j*CH;if(ST==="gammal"){x=i*CW+CW*(0.35*Math.sin(i*1.9)+0.25*Math.sin(i*0.7+2));y=j*CH+CH*(0.35*Math.sin(j*1.7+1)+0.25*Math.sin(j*0.6));}
    if(ST==="lugn"||ST==="plan"){x=i*CW+CW*(0.16*Math.sin(i*1.9)+0.10*Math.sin(i*0.7+2));y=j*CH+CH*(0.16*Math.sin(j*1.7+1)+0.10*Math.sin(j*0.6));}
    if(ST==="solfjader"){const ph=0.6*Math.sin(i/7+1.2)*Math.cos(j/9),c=Math.cos(ph),s=Math.sin(ph);const x2=x*c-y*s,y2=x*s+y*c;x=x2;y=y2;}
    let X=C[0]+x*ca-y*sa,Y=C[1]+x*sa+y*ca;if(D){const X0=X,Y0=Y,bf=STM[0]*D.bend*1.35*(0.55+0.45*Math.sin(X0/530+1)*Math.cos(Y0/470)+0.35*Math.sin((X0+Y0)/300));X+=bf*Math.sin(Y0/420)+(ST==='plan'?0:bf*0.6*Math.sin(Y0/170+1));Y+=bf*Math.sin(X0/380+2)+(ST==='plan'?0:bf*0.5*Math.sin(X0/150));}
    if(STM[1]){X+=STM[1]*(hsh(i,j)-.5)*2;Y+=STM[1]*(hsh(i+9.3,j-4.1)-.5)*2;}
    const AM=ST==='plan'?3:AMP;return[X+AM*Math.sin(Y/55+X/80),Y+AM*Math.sin(X/50)];}
  const hw=k=>(k%3===0?5.4:3.3)*hws*(D&&k%7===0?1.5:1)*(D?0.72+0.56*(0.5+0.5*Math.sin(k*12.9898+78.233)*Math.cos(k*4.1+1.7)):1);
  function split(c,u0,u1,v0,v1,out,o){const w=len(bil(c,u0,v0),bil(c,u1,v0)),h=len(bil(c,u0,v0),bil(c,u0,v1));const target=o.min+R()*(o.max-o.min);
    if(w*h>target*1.5||Math.max(w,h)>o.side){let alongU=w>=h;if(o.axis)alongU=o.axis==="u";const f=0.4+R()*0.2;
      if(alongU){if(w>o.minSide*2){const m=u0+(u1-u0)*f;split(c,u0,m,v0,v1,out,o);split(c,m,u1,v0,v1,out,o);return;}}
      else if(h>o.minSide*2){const m=v0+(v1-v0)*f;split(c,u0,u1,v0,m,out,o);split(c,u0,u1,m,v1,out,o);return;}}
    out.push({c,u0,u1,v0,v1,w,h});}
  const NORM={min:80*hs,max:170*hs,side:22*Math.sqrt(hs),minSide:5*Math.sqrt(hs)},BIG={min:300,max:560,side:40,minSide:12};
  function shape(l,notch){let pts=[[0,0],[1,0],[1,1],[0,1]];
    if(notch){const fu=0.4+R()*0.2,fv=0.4+R()*0.2,k=Math.floor(R()*4);pts=[[[fu,0],[1,0],[1,1],[0,1],[0,fv],[fu,fv]],[[0,0],[1-fu,0],[1-fu,fv],[1,fv],[1,1],[0,1]],[[0,0],[1,0],[1,1-fv],[1-fu,1-fv],[1-fu,1],[0,1]],[[0,0],[1,0],[1,1],[fu,1],[fu,1-fv],[0,1-fv]]][k];}
    const p=pts.map(([a,b])=>bil(l.c,l.u0+(l.u1-l.u0)*a,l.v0+(l.v1-l.v0)*b));const m=[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
    return p.map(q=>[m[0]+(q[0]-m[0])*0.94,m[1]+(q[1]-m[1])*0.94]);}
  const total=Math.round((hus+Math.round(45*skala))*1.15)+18, GR=inv>1500?14:9;
  const KA=(D&&D.karna&&window.KARNA)?window.KARNA.skapa(D.karna):null;
  function lotsFor(RAD){const cells=[],bl=[],G2=D?36:GR;
    for(let i=-G2;i<G2;i++)for(let j=-G2;j<G2;j++){const c=[F(i,j),F(i+1,j),F(i+1,j+1),F(i,j+1)],ctr=bil(c,.5,.5);
      if(D&&!inPoly(ctr,D.poly))continue;
      if(KA){const bz=KA.blockCell(c,ctr);if(bz){bl.push({c,z:bz});continue;}}
      if(inWater([ctr[0]+dW[0]*36,ctr[1]+dW[1]*36])||inMount([ctr[0]+dM[0]*34,ctr[1]+dM[1]*34])||(D&&D.noBuild(ctr)))continue;
      const d=len(ctr,TC);if(!D){if(d>RAD*(0.85+0.3*Math.abs(Math.sin(i*1.7+j*2.3))))continue;if(i===0&&j===0)continue;}
      cells.push({i,j,c,ctr,d,dS:dShore(ctr)});}
    const torg=[];
    if(D&&cells.length>20){const srt=[...cells].sort((a,b)=>a.d-b.d),hela=c=>c.c.every(p=>inPoly(p,D.poly));if(KA&&KA.pc){const s0=KA.pcR||40,q=KA.pc;torg.push({c:[[q[0]-s0,q[1]-s0],[q[0]+s0,q[1]-s0],[q[0]+s0,q[1]+s0],[q[0]-s0,q[1]+s0]],i:0,j:0,d:0,dS:1e3,syn:1});}else torg.push((KA&&KA.minD?srt.find(c=>c.d>KA.minD&&hela(c)):null)||srt[0]);const tr=mkRng(spec.namn+"|"+spec.seed+"|torg"),c2=cells.filter(k=>k.d>260&&k.d<430&&hela(k));if(c2.length)torg.push(c2[Math.floor(tr()*c2.length)]);
      for(const t of torg){const ix=cells.indexOf(t);if(ix>=0)cells.splice(ix,1);}
      torg.forEach((t,ti)=>{if(t.syn){t.us=1;t.vs=1;t.ext=[];return;}t.us=1;t.vs=1;t.ext=[];const rs=mkRng(spec.namn+"|"+spec.seed+"|span"+ti);if(rs()<(ti===0?0.4:0.25)){t.us=rs()<.5?2:1;t.vs=t.us===2?(rs()<.5?2:1):2;
        for(let a=0;a<t.us;a++)for(let b=0;b<t.vs;b++){if(!a&&!b)continue;const ix=cells.findIndex(c=>c.i===t.i+a&&c.j===t.j+b&&hela(c));if(ix>=0)t.ext.push(cells.splice(ix,1)[0]);else{t.us=1;t.vs=1;t.ext.forEach(c=>cells.push(c));t.ext=[];a=9;break;}}}});}
    const civic=new Set([...cells].filter(c=>!D||(c.d>105&&!cellBlocked||(c.d>105&&!cellBlocked(c)))).sort((a,b)=>a.d-b.d).slice(0,2));
    if(vatten&&cells.length){civic.add([...cells].filter(c=>!D||c.d>105).sort((a,b)=>a.dS-b.dS)[0]||cells[0]);}
    const far=[...cells].sort((a,b)=>b.d-a.d)[0];if(far)civic.add(far);
    const gSet=new Set([...cells].filter(c=>!D||(c.d>105&&(!cellBlocked||!cellBlocked(c)))).sort((a,b)=>a.d-b.d).slice(0,grandN));
    const lr=mkRng(spec.namn+"|"+spec.seed+"|kind"+sfx),out=[],yd=[];
    for(const k of cells){const du=hw(k.i)/CW,dv=hw(k.j)/CH,du2=hw(k.i+1)/CW,dv2=hw(k.j+1)/CH,u0=du,u1=1-du2,v0=dv,v1=1-dv2,L=[];
      if(gSet.has(k))L.push({c:k.c,u0,u1,v0,v1,w:len(bil(k.c,u0,v0),bil(k.c,u1,v0)),h:len(bil(k.c,u0,v0),bil(k.c,u0,v1))});
      else if(civic.has(k))split(k.c,u0,u1,v0,v1,L,BIG);
      else if(lr()<spec.gard){const tu=13/CW,tv=13/CH,o={min:80,max:130,side:16,minSide:5};
        split(k.c,u0,u1,v0,v0+tv,L,Object.assign({axis:"u"},o));split(k.c,u0,u1,v1-tv,v1,L,Object.assign({axis:"u"},o));
        split(k.c,u0,u0+tu,v0+tv,v1-tv,L,Object.assign({axis:"v"},o));split(k.c,u1-tu,u1,v0+tv,v1-tv,L,Object.assign({axis:"v"},o));
        yd.push([[u0+tu,v0+tv],[u1-tu,v0+tv],[u1-tu,v1-tv],[u0+tu,v1-tv]].map(([a,b])=>bil(k.c,a,b)));}
      else split(k.c,u0,u1,v0,v1,L,NORM);
      for(const l of L){l.notch=!civic.has(k)&&!gSet.has(k)&&l.w*l.h>110&&lr()<0.3;out.push(l);}}
    return {out,yd,cells:cells.concat(torg.filter(t=>!t.syn),...torg.map(t=>t.ext||[])),torg,bl};}
  let GATOR_SEG=[],GATOR_VAG=[];
  function corFor(res){const cor=[];
  const addCor=(arr,w)=>{for(let i=1;i<arr.length;i++){const a=arr[i-1],b=arr[i],L=len(a,b),n=Math.max(1,Math.ceil(L/3));for(let k=0;k<n;k++)cor.push({p:[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],w});}};
  let PC=null;if(D&&res.torg.length){const k0=res.torg[0];PC=bil(k0.c,k0.us/2,k0.vs/2);}
  const VG=D?D.vagLinjer.map(l=>({w:l.w,pts:l.pts.map(p=>PC&&len(p,D.dc)<1?PC:p)})):[];
  const VL=[];
  if(D){const ra=mkRng(spec.namn+"|"+spec.seed+"|avenyer"),tc=res.torg.map((k,ti)=>ti===0?PC:bil(k.c,k.us/2,k.vs/2));
    const curva=(p0,p1)=>{const m=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2],L=len(p0,p1),nx=-(p1[1]-p0[1])/L,ny=(p1[0]-p0[0])/L,o=(ra()-.5)*L*0.18,q=[m[0]+nx*o,m[1]+ny*o],pts=[];
      for(let t=0;t<=1.0001;t+=1/Math.max(6,Math.round(L/25))){const u=1-t;pts.push([u*u*p0[0]+2*u*t*q[0]+t*t*p1[0],u*u*p0[1]+2*u*t*q[1]+t*t*p1[1]]);}return pts;};
    const klipp=pts=>{const o=[];for(const p of pts){if(!inPoly(p,D.poly)||D.noBuild(p)||inWater(p))break;o.push(p);}return o;};
    if(tc.length>1){let src=tc[0],bd=len(tc[0],tc[1])*0.8;for(const l of VG)for(const p of l.pts){const d=len(p,tc[1]);if(d<bd&&inPoly(p,D.poly)){bd=d;src=p;}}
      const c=klipp(curva(src,tc[1]));while(KA&&c.length&&KA.zoneHit([c[0]]))c.shift();if(c.length>3)VL.push({pts:c,w:7});}
}
  if(D&&res.torg.length){const k0=res.torg[0],Rr=0.5*Math.hypot(CW*k0.us,CH*k0.vs)*1.02;
    for(let r=0;r<=Rr;r+=4){const n=Math.max(1,Math.round(2*Math.PI*r/4));for(let q=0;q<n;q++){const t=q/n*Math.PI*2;cor.push({p:[PC[0]+Math.cos(t)*r,PC[1]+Math.sin(t)*r],w:4.5});}}}
  if(D&&KA)for(const l of KA.vagar)VL.push(l);
  if(D){for(const l of VG)addCor(l.pts,l.w);for(const l of VL)addCor(l.pts,l.w);}
  const stubs=[],stubCor=[];
  if(D){const rs=mkRng(spec.namn+"|"+spec.seed+"|stubb"),segs=[],seen=new Set();
    for(const k of res.cells){const c=k.c;for(let e=0;e<4;e++){const a=c[e],b=c[(e+1)%4],key=[a,b].map(p=>Math.round(p[0])+","+Math.round(p[1])).sort().join("|");if(seen.has(key))continue;seen.add(key);segs.push([a,b]);}}
    GATOR_SEG=segs;GATOR_VAG=VG.concat(VL).map(l=>l.pts);
    const rayHit=(o,d,maxL)=>{let best=1e9;for(const [a,b] of segs){const ex=b[0]-a[0],ey=b[1]-a[1],den=d[0]*ey-d[1]*ex;if(Math.abs(den)<1e-9)continue;const t=((a[0]-o[0])*ey-(a[1]-o[1])*ex)/den,u=((a[0]-o[0])*d[1]-(a[1]-o[1])*d[0])/den;if(t>0&&t<maxL&&u>=0&&u<=1&&t<best)best=t;}return best<1e8?best:null;};
    for(const l of VG.concat(VL)){const pts=l.pts;if(pts.length<3)continue;let acc=rs()*60,next=40+rs()*70;
      for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=len(a,b);if(L<0.01)continue;const tx=(b[0]-a[0])/L,ty=(b[1]-a[1])/L;
        while(acc+L>=next){const f=(next-acc)/L,P=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];next+=75+rs()*75;
          if(!inPoly(P,D.poly))continue;
          for(const sd of [-1,1]){if(rs()<0.28)continue;const ang=(rs()-.5)*0.5,nx0=-ty*sd,ny0=tx*sd,nx=nx0*Math.cos(ang)-ny0*Math.sin(ang),ny=nx0*Math.sin(ang)+ny0*Math.cos(ang),O=[P[0]+nx*(l.w+1.2),P[1]+ny*(l.w+1.2)];
            const h=rayHit(O,[nx,ny],150);if(h===null||h<24)continue;const E=[O[0]+nx*h,O[1]+ny*h];
            if(!inPoly(E,D.poly)||inWater(E)||D.noBuild(E)||inWater(O))continue;stubs.push([O,E]);}}
        acc+=L;next=Math.max(next,acc);next=next;}}
    for(const [O,E] of stubs){addCor([O,E],3.1);}
  }

  const cg=new Map(),CG=12;for(const c of cor){const key=Math.floor(c.p[0]/CG)+","+Math.floor(c.p[1]/CG);if(!cg.has(key))cg.set(key,[]);cg.get(key).push(c);}
  const hitCor=poly=>{if(!cor.length)return false;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of poly){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}
    for(let gx=Math.floor((x0-7)/CG);gx<=Math.floor((x1+7)/CG);gx++)for(let gy=Math.floor((y0-7)/CG);gy<=Math.floor((y1+7)/CG);gy++){const arr=cg.get(gx+","+gy);if(!arr)continue;
      for(const c of arr){if(c.p[0]<x0-7||c.p[0]>x1+7||c.p[1]<y0-7||c.p[1]>y1+7)continue;if(inPoly(c.p,poly))return true;for(let i=0;i<poly.length;i++)if(dseg(c.p,poly[i],poly[(i+1)%poly.length])<c.w)return true;}}
    return false;};
    hitCor.stubs=stubs;hitCor.cor=cor;
    hitCor.fit=p=>{const gx=Math.floor(p[0]/CG),gy=Math.floor(p[1]/CG);let best=null,bd=1e9;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const arr=cg.get((gx+dx)+","+(gy+dy));if(!arr)continue;for(const c of arr){const d=len(p,c.p)-c.w;if(d<bd){bd=d;best=c;}}}
      if(best&&bd<1.4){const dd=len(p,best.p)||0.001,k=(best.w+1.4)/dd;return[best.p[0]+(p[0]-best.p[0])*k,best.p[1]+(p[1]-best.p[1])*k];}return p;};
    return hitCor;}
  let cellBlocked=null,EH=null;
  let res,RAD;if(D){RAD=D.radius;const res0=lotsFor(RAD),hc0=corFor(res0);cellBlocked=c=>hc0(c.c);res=lotsFor(RAD);}else for(RAD=90;RAD<720;RAD+=6){res=lotsFor(RAD);if(res.out.length>=total)break;}
  const yards=res.yd;
  // hus vid gränsen klipps mot den egna stadsdelen, så att grannstadsdelars hus aldrig hamnar på varandra
  const DP=D?(()=>{const P=D.poly;let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];}return a>0?P:P.slice().reverse();})():null;
  const klippHus=poly=>{if(!DP||poly.every(p=>inPoly(p,DP)))return poly;let o=poly;for(let i=0;i<DP.length&&o.length;i++){const A=DP[i],B=DP[(i+1)%DP.length],L=len(A,B)||1,sd=p=>((B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]))/L-.7,n=[];
     for(let k=0;k<o.length;k++){const p=o[k],q=o[(k+1)%o.length],a=sd(p),b=sd(q);if(a>=0)n.push(p);if((a>=0)!==(b>=0)){const t=a/(a-b);n.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}o=n;}return o;};
  const lots=res.out.map(l=>{const hel=shape(l,l.notch);let poly=klippHus(hel);if(poly!==hel&&(poly.length<3||polyArea(poly)<Math.max(28,.3*polyArea(hel))))return null;return{poly,m:[poly.reduce((s,q)=>s+q[0],0)/poly.length,poly.reduce((s,q)=>s+q[1],0)/poly.length],area:polyArea(poly)};}).filter(l=>l&&l.poly.every(q=>!inWater(q)&&!inMount(q)&&!(D&&D.noBuild(q))));
  lots.forEach(l=>{l.dT=len(l.m,TC);l.dS=dShore(l.m);});
  const earlyVerge=[];
  if(D){const hitCor=corFor(res);EH=hitCor;
    for(const l of lots){if(!hitCor(l.poly))continue;const p2=l.poly.map(hitCor.fit),a2=polyArea(p2);if(a2>=Math.max(45,0.4*l.area)&&!hitCor(p2)){l.poly=p2;l.area=a2;l.m=[p2.reduce((s,q)=>s+q[0],0)/p2.length,p2.reduce((s,q)=>s+q[1],0)/p2.length];}}
    for(let i=lots.length-1;i>=0;i--)if(hitCor(lots[i].poly)){earlyVerge.push(lots[i].poly);lots.splice(i,1);}}
  const bygg=[],used=new Set();
  function pick(typ,namn,score,minA,maxA,van){let m=minA||0;for(let t=0;t<4;t++){let best=null,bs=1e9;lots.forEach((l,i)=>{if(used.has(i)||l.area<m||(maxA&&l.area>maxA)||(l.area>1400&&typ!=="Övrigt"))return;const s=score(l)+R()*8;if(s<bs){bs=s;best=i;}});
    if(best!==null){used.add(best);const l=lots[best];bygg.push({namn,typ,x:+l.m[0].toFixed(1),y:+l.m[1].toFixed(1),yta_per_vaning:Math.round(l.area),vaningar:van||1,polygon:l.poly.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)])});return;}m*=0.7;}}
  const dt=l=>l.dT, nn=x=>Math.max(1,Math.round(x*skala));
  const NO=!!P.ingen;
  const vMin=Math.max(150,Math.min(430,inv*0.8));
  if(!NO)pick("Värdshus","Värdshuset",l=>l.dT*0.3-l.area*0.1,vMin,null,2);
  if(!NO)pick("Stadshus",D&&spec.stadsdel!=="marknad"?"Kvarterskansli":"Rådhus",l=>l.dT*0.3,Math.min(260,vMin),null,2);
  if(!NO)pick("Religiös","Kapell",l=>l.dT*0.4,Math.min(170,vMin));
  if(inv>300&&!NO)pick("Taverna","Krogen",l=>l.dT*0.3,Math.min(200,vMin),null,2);
  {const nV=NO?0:Math.round(inv/2800),nT=NO?0:Math.max(0,Math.round(inv/650)-1);
   for(let i=0;i<nV;i++)pick("Värdshus","Värdshuset "+(i+2),l=>Math.abs(l.dT-RAD*(0.25+R()*0.5)),Math.min(180,vMin),null,2);
   if(inv>300)for(let i=0;i<nT;i++)pick("Taverna","Krogen "+(i+2),l=>Math.abs(l.dT-RAD*(0.2+R()*0.6)),Math.min(120,vMin),null,2);}
  const parkSet=new Set();
  {const nP=gronF>0?Math.max(1,Math.round(lots.length*gronF)):0,cand=lots.map((l,i)=>i).filter(i=>!used.has(i)&&lots[i].area>=140&&lots[i].area<=560&&lots[i].dT>RAD*0.22&&lots[i].dT<RAD*0.85),ch=[];
   for(let t=0;t<cand.length*2&&ch.length<nP;t++){const i=cand[Math.floor(R()*cand.length)];if(used.has(i))continue;if(ch.every(j=>len(lots[i].m,lots[j].m)>70)){ch.push(i);used.add(i);parkSet.add(i);}}}
  const HN=["Handelsbod","Bageri","Slaktare","Helare","Kryddhandel","Skräddare","Bokhandel","Apotek","Guldsmed","Tvätteri"];
  // vilka butiker som är vanliga beror på vilka som bor i stadsdelen
  const HV={katedral:{Bokhandel:1.5,Guldsmed:1,Helare:.05},adel:{Skräddare:4,Guldsmed:3,Kryddhandel:2,Bokhandel:1,Helare:0},garnison:{Tvätteri:3,Bokhandel:.1,Guldsmed:.1,Kryddhandel:.4,Helare:.4},akademi:{Bokhandel:4,Apotek:2,Helare:.05},
    marknad:{Kryddhandel:3,Guldsmed:2,Skräddare:3,Handelsbod:3.5,Bokhandel:.8,Apotek:1.3},borgare:{Guldsmed:.8,Bokhandel:.6,Skräddare:2.5},hamn:{Handelsbod:4,Kryddhandel:1,Helare:.9,Bokhandel:.08,Guldsmed:.1},hantverk:{Bokhandel:.1,Guldsmed:.4},kakstad:{Handelsbod:4,Bageri:4,Slaktare:3,Helare:1.6,Skräddare:1.5,Apotek:.5,Kryddhandel:.25,Bokhandel:.03,Guldsmed:.03}}[spec.stadsdel];
  const HB=Object.assign({Handelsbod:3,Bageri:3,Slaktare:2,Tvätteri:1.5,Skräddare:2,Kryddhandel:.8,Apotek:.8,Bokhandel:.4,Guldsmed:.4,Helare:.2},HV||{});
  const nH=NO?0:Math.min(400,Math.max(3,Math.round(inv*fH/18))),hc={},hnm=i=>{if(!HV)return HN[i%HN.length]+(i>=HN.length?" "+(Math.floor(i/HN.length)+1):"");let k=null,m=-1;for(const n of HN){const v=HB[n]/((hc[n]||0)+.5);if(v>m){m=v;k=n;}}hc[k]=(hc[k]||0)+1;return k+(hc[k]>1?" "+hc[k]:"");};
  for(let i=0;i<nH;i++){const central=i<Math.ceil(nH*0.5);pick("Handel",hnm(i),central?dt:(l=>Math.abs(l.dT-RAD*0.6)+R()*RAD*0.5),90,200);}
  if(vatten&&ff>0.2)pick("Handel","Fiskhandel",l=>Math.abs(l.dT-RAD*0.45)+(l.dS<45?80:0)+R()*30,90,200);
  const KN=["Smedja","Snickare","Tunnbindare","Skomakare","Vävare","Garvare","Repslagare","Bryggeri"];
  for(let i=0;i<(NO?0:Math.min(300,Math.max(1,Math.round(inv*fK/25))));i++)pick("Hantverk",KN[i%KN.length]+(i>=KN.length?" "+(Math.floor(i/KN.length)+1):""),l=>Math.abs(l.dT-RAD*0.55)+R()*RAD*0.4,90,220);
  pick("Vakt","Vaktstuga",l=>Math.abs(l.dT-150),60,140);
  {const nVs=Math.max(0,Math.round(inv/900)-1);for(let i=0;i<nVs;i++)pick("Vakt","Vaktstuga "+(i+2),l=>Math.abs(l.dT-RAD*(0.2+R()*0.7)),60,160);}
  if(vatten&&ff>0.2){pick("Handel","Fiskmarknad",l=>l.dS+l.dT*0.2,220);}
  for(let i=0;i<(NO?0:Math.max(1,Math.round(4*skala*(0.4+ff*0.6))));i++)pick("Lager","Lager "+(i+1),l=>l.dT*0.15-l.area*0.3,300);
  for(let i=0;i<(NO?0:Math.max(1,Math.round(2*skala*(0.4+ff*0.6))));i++)pick("Lager","Fraktbolag "+(i+1),l=>-l.dT*0.3,200);
  if(ff>0.2){for(let i=0;i<Math.round(3*skala*ff);i++)pick("Fiske","Rökeri "+(i+1),l=>l.dS+20,110,200);
    for(let i=0;i<Math.round(2*skala*ff);i++)pick("Fiske","Torkställ "+(i+1),l=>l.dS+30,90,200);
    for(let i=0;i<Math.round(18*skala*ff);i++)pick("Fiske","Båthus "+(i+1),l=>l.dS,40,130);}
  for(let i=0;i<Math.min(12,Math.round(inv*fJ/20));i++)pick("Jordbruk","Gård "+(i+1),l=>-l.dT,120);
  const egna=(spec.egna||"").split("\n").map(s=>s.trim()).filter(Boolean);
  for(const e of egna){const m3=e.match(/^(.+?)\s*:\s*(\d+)(?:\s*:\s*(\d+))?$/),m=m3||e.match(/^(.+?)\s*[:x]\s*(\d+)$/);const nm=m?m[1].trim():e,ant=m?Math.min(200,+m[2]):1,mina=m3&&m3[3]?+m3[3]:60;for(let i=(KA&&KA.skip&&KA.skip[nm])||0;i<ant;i++)pick("Övrigt",ant>1?nm+" "+(i+1):nm,l=>l.dT,mina,(m3&&m3[3]&&mina<1000)?mina*3:null,mina>=500?2:1);}
  const rest=lots.map((l,i)=>i).filter(i=>!used.has(i)&&lots[i].area<=220*hs).sort((a,b)=>lots[a].dT-lots[b].dT);
  let hn=0;for(const i of rest){if(hn>=hus)break;const l=lots[i];used.add(i);bygg.push({namn:"Hus "+(++hn),typ:"Bostad",x:+l.m[0].toFixed(1),y:+l.m[1].toFixed(1),yta_per_vaning:Math.round(l.area),vaningar:l.area>140*hs?2:1,polygon:l.poly.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)])});}
  // --- mur, torn, portar
  const bd=bygg.filter(b=>b.typ==="Bostad").map(b=>len([b.x,b.y],C)).sort((a,b)=>a-b);const rb=(bd[Math.floor(bd.length*0.85)]||200)*1.12+20;
  const wallPts=[];bygg.forEach(b=>{if(b.typ==="Jordbruk"||b.typ==="Lager"||b.typ==="Fiske"||len([b.x,b.y],C)>rb)return;b.polygon.forEach(p=>wallPts.push(p));});if(D)wallPts.length=0;
  let hull=null,hull0=null;if(wallPts.length>=3){hull0=offsetPoly(hullOf(wallPts),20);
    const toLand=p=>{if(!(vatten&&dShore(p)<14))return p;let lo=0,hi=1;for(let k=0;k<14;k++){const m=(lo+hi)/2,q=[p[0]+(C[0]-p[0])*m,p[1]+(C[1]-p[1])*m];if(vatten&&dShore(q)<14)lo=m;else hi=m;}return[p[0]+(C[0]-p[0])*hi,p[1]+(C[1]-p[1])*hi];};
    hull0=hull0.map(toLand);hull=chaikin(hull0,3).map(toLand);}
  const torn=[],portar=[];
  // väg
  const explicit=Array.isArray(spec.vagar)&&spec.vagar.length>0;
  const vagH=(explicit?spec.vagar:[spec.dirR!==undefined?spec.dirR:"söder"]).map(hourOf);
  const pend=[];let roadMoved=false;
  function roadFor(d,bowV){const pr=[-d[1],d[0]],q=[],P0=[C[0]+d[0]*1100,C[1]+d[1]*1100],P1=[C[0]+d[0]*650+pr[0]*bowV,C[1]+d[1]*650+pr[1]*bowV],P2=[C[0]+d[0]*230,C[1]+d[1]*230],P3=C;
    for(let t=0;t<=1.0001;t+=0.02){const u=1-t,w0=u*u*u,w1=3*u*u*t,w2=3*u*t*t,w3=t*t*t;q.push([w0*P0[0]+w1*P1[0]+w2*P2[0]+w3*P3[0],w0*P0[1]+w1*P1[1]+w2*P2[1]+w3*P3[1]]);}return q;}
  const wet=q=>q.filter(p=>inWater(p)).length;
  const mainRoads=[];
  for(const h of vagH){const d0=dirOf(h),bw=60*(R()-.5)*2;let q=roadFor(d0,bw),d=d0;
    if(wet(q)>0){let best=wet(q),bq=q,bd=d0;for(const a of (explicit?[15,-15,30,-30,45,-45]:[45,-45,90,-90,135,-135,180])){const r=a*Math.PI/180,dd=[d0[0]*Math.cos(r)-d0[1]*Math.sin(r),d0[0]*Math.sin(r)+d0[1]*Math.cos(r)],qq=roadFor(dd,bw),w=wet(qq);if(w<best){best=w;bq=qq;bd=dd;if(w===0)break;}}
      if(bq!==q){q=bq;d=bd;roadMoved=true;}if(wet(q)>0)pend.push("Vägen från kl "+h+" går ut i vattnet");}
    mainRoads.push({h,d,pts:q});}
  const pts=mainRoads[0].pts;
  const gateS=mainRoads.map(m=>{if(!hull)return null;for(let i=1;i<m.pts.length;i++){if(!inPoly(m.pts[i-1],hull)&&inPoly(m.pts[i],hull))return nearestS(hull,m.pts[i]);}return null;});
  const sGate=gateS[0];
  const kajP=q=>vatten&&dShore(q)<10;
  const roadsOut=[];
  if(hull){const Ltot=alongPoly(hull,0).L,nG=explicit?vagH.length:Math.max(1,spec.portar);
    const mk=(sv)=>{const q=alongPoly(hull,sv);let n=[-q.d[1],q.d[0]];if(dot(n,[q.p[0]-C[0],q.p[1]-C[1]])<0)n=[-n[0],-n[1]];return{p:q.p,d:q.d,n,s:sv};};
    const gOK=g=>{if(inWater(g.p))return false;for(const dd of [25,60,110]){const q=[g.p[0]+g.n[0]*dd,g.p[1]+g.n[1]*dd];if(inWater(q)||inMount(q))return false;}return true;};
    gateS.forEach(sv=>{if(sv!==null)portar.push(Object.assign(mk(sv),{main:true}));});
    const base=sGate===null?R()*Ltot:sGate;
    for(let k=explicit?nG:(portar.length?1:0);k<nG;k++){const tg=base+k*Ltot/nG;let got=null;
      for(let o=0;o<=Ltot/(nG*2.2)&&!got;o+=8)for(const sg of (o?[1,-1]:[1])){const g=mk((((tg+sg*o)%Ltot)+Ltot)%Ltot);if(gOK(g)&&portar.every(q=>len(q.p,g.p)>70)){got=g;break;}}
      if(got)portar.push(got);}
    if(vatten&&ff>0.2&&spec.mur!=="ingen"){const fv=bygg.filter(b=>b.typ==="Fiske").map(b=>dot(rel([b.x,b.y]),pW));
      if(fv.length){const tm=fv.reduce((a,b)=>a+b,0)/fv.length,pt=[C[0]+dW[0]*(shoreAt(tm)-30)+pW[0]*tm,C[1]+dW[1]*(shoreAt(tm)-30)+pW[1]*tm],g=mk(nearestS(hull,pt));
        if(portar.every(q=>len(q.p,g.p)>50)){g.hamn=true;portar.push(g);}}}
    for(const g of portar){if(g.main)continue;if(g.hamn){roadsOut.push([g.p,[g.p[0]+g.n[0]*30,g.p[1]+g.n[1]*30]]);continue;}const sg=R()<.5?1:-1,per=[-g.n[1],g.n[0]],q=[];
      for(let t=0;t<=1.0001;t+=0.05){const p=[g.p[0]+g.n[0]*t*200+per[0]*sg*Math.sin(t*3.4)*16,g.p[1]+g.n[1]*t*200+per[1]*sg*Math.sin(t*3.4)*16];if(inWater(p)||inMount(p))break;q.push(p);}
      if(q.length>1)roadsOut.push(q);}
    const nT=spec.torn;
    if(nT>0){const step=4;let land=0;for(let sv=0;sv<Ltot;sv+=step)if(!kajP(alongPoly(hull,sv).p))land+=step;
      const sp=Math.max(40,land/nT);let acc=sp*0.5;const s0=portar.length?portar[0].s:0;
      for(let sv=s0;sv<s0+Ltot&&torn.length<nT;sv+=step){const q=alongPoly(hull,sv%Ltot).p;if(kajP(q))continue;acc+=step;
        if(acc>=sp&&!portar.some(g=>len(g.p,q)<30)&&!torn.some(t=>len(t,q)<sp*0.5)){torn.push(q);acc=0;}}}}
  // inga hus mitt på vägen
  const cor=[],verge=earlyVerge.slice();
  const addCor=(arr,w)=>{for(let i=1;i<arr.length;i++){const a=arr[i-1],b=arr[i],L=len(a,b),n=Math.max(1,Math.ceil(L/3));for(let k=0;k<n;k++)cor.push({p:[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],w});}};
  let PC=null;if(D&&res.torg.length){const k0=res.torg[0];PC=bil(k0.c,k0.us/2,k0.vs/2);}
  const VG=D?D.vagLinjer.map(l=>({w:l.w,pts:l.pts.map(p=>PC&&len(p,D.dc)<1?PC:p)})):[];
  const VL=[];
  if(D){const ra=mkRng(spec.namn+"|"+spec.seed+"|avenyer"),tc=res.torg.map((k,ti)=>ti===0?PC:bil(k.c,k.us/2,k.vs/2));
    const curva=(p0,p1)=>{const m=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2],L=len(p0,p1),nx=-(p1[1]-p0[1])/L,ny=(p1[0]-p0[0])/L,o=(ra()-.5)*L*0.18,q=[m[0]+nx*o,m[1]+ny*o],pts=[];
      for(let t=0;t<=1.0001;t+=1/Math.max(6,Math.round(L/25))){const u=1-t;pts.push([u*u*p0[0]+2*u*t*q[0]+t*t*p1[0],u*u*p0[1]+2*u*t*q[1]+t*t*p1[1]]);}return pts;};
    const klipp=pts=>{const o=[];for(const p of pts){if(!inPoly(p,D.poly)||D.noBuild(p)||inWater(p))break;o.push(p);}return o;};
    if(tc.length>1){let src=tc[0],bd=len(tc[0],tc[1])*0.8;for(const l of VG)for(const p of l.pts){const d=len(p,tc[1]);if(d<bd&&inPoly(p,D.poly)){bd=d;src=p;}}
      const c=klipp(curva(src,tc[1]));while(KA&&c.length&&KA.zoneHit([c[0]]))c.shift();if(c.length>3)VL.push({pts:c,w:7});}
}
  if(D&&res.torg.length){const k0=res.torg[0],Rr=0.5*Math.hypot(CW*k0.us,CH*k0.vs)*1.02;
    for(let r=0;r<=Rr;r+=4){const n=Math.max(1,Math.round(2*Math.PI*r/4));for(let q=0;q<n;q++){const t=q/n*Math.PI*2;cor.push({p:[PC[0]+Math.cos(t)*r,PC[1]+Math.sin(t)*r],w:4.5});}}}
  if(D&&KA)for(const l of KA.vagar)VL.push(l);
  if(D){for(const l of VG)addCor(l.pts,l.w);for(const l of VL)addCor(l.pts,l.w);}
  if(D&&EH)for(const [O,E] of EH.stubs)addCor([O,E],3.1);
  if(hull){const hr=Math.max(...hull.map(h=>len(h,C)))+60;
    for(const m of mainRoads)addCor(m.pts.filter(p=>len(p,C)<hr),5.6);
    for(const g of portar)if(!g.main)addCor([g.p,C],4.2);
    for(const q of roadsOut)addCor(q,4);
    if(spec.mur!=="ingen"){const hc=hull.concat([hull[0]]);for(let i=0;i<hc.length;i+=2)hc[i]&&0;addCor(hc,3.4);}}
  const CIV=["Värdshus","Stadshus","Religiös","Taverna"],isCiv=b=>CIV.includes(b.typ)||(b.typ==="Övrigt"&&b.yta_per_vaning>=400);
  const cg=new Map(),CG=12;for(const c of cor){const key=Math.floor(c.p[0]/CG)+","+Math.floor(c.p[1]/CG);if(!cg.has(key))cg.set(key,[]);cg.get(key).push(c);}
  const hitCor=poly=>{if(!cor.length)return false;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of poly){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}
    for(let gx=Math.floor((x0-7)/CG);gx<=Math.floor((x1+7)/CG);gx++)for(let gy=Math.floor((y0-7)/CG);gy<=Math.floor((y1+7)/CG);gy++){const arr=cg.get(gx+","+gy);if(!arr)continue;
      for(const c of arr){if(c.p[0]<x0-7||c.p[0]>x1+7||c.p[1]<y0-7||c.p[1]>y1+7)continue;if(inPoly(c.p,poly))return true;for(let i=0;i<poly.length;i++)if(dseg(c.p,poly[i],poly[(i+1)%poly.length])<c.w)return true;}}
    return false;};
  let borta=0;
  for(let i=bygg.length-1;i>=0;i--){const b=bygg[i];if(isCiv(b))continue;if(hitCor(b.polygon)){verge.push(b.polygon);bygg.splice(i,1);borta++;}}
  for(const b of bygg){if(!isCiv(b)||!hitCor(b.polygon))continue;
    let bi=-1,bs=1e9;for(const fr of [0.55,0.35,0.2,0.05]){lots.forEach((l,i)=>{if(used.has(i)||parkSet.has(i)||l.area<b.yta_per_vaning*fr||(hull&&!inPoly(l.m,hull))||hitCor(l.poly))return;const sc=l.dT+Math.abs(l.area-b.yta_per_vaning)*0.05;if(sc<bs){bs=sc;bi=i;}});if(bi>=0)break;}
    if(bi>=0){const l=lots[bi];verge.push(b.polygon);used.add(bi);b.x=+l.m[0].toFixed(1);b.y=+l.m[1].toFixed(1);b.yta_per_vaning=Math.round(l.area);b.polygon=l.poly.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)]);}else if(D){b.tas=1;}}
  const tagna=[];if(D){for(let i=bygg.length-1;i>=0;i--)if(bygg[i].tas){verge.push(bygg[i].polygon);tagna.push("Byggnaden "+bygg[i].namn+" fick inte plats utanför vägar och togs bort");bygg.splice(i,1);}}
  {let nb=bygg.filter(b=>b.typ==="Bostad").length;
   for(const i of lots.map((l,i)=>i).filter(i=>!used.has(i)&&lots[i].area<=220*hs).sort((a,b)=>lots[a].dT-lots[b].dT)){if(nb>=hus)break;const l=lots[i];if(hitCor(l.poly))continue;used.add(i);nb++;
     bygg.push({namn:"Hus "+(++hn),typ:"Bostad",x:+l.m[0].toFixed(1),y:+l.m[1].toFixed(1),yta_per_vaning:Math.round(l.area),vaningar:l.area>140*hs?2:1,polygon:l.poly.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)])});}}
  if(KA){for(const f of KA.fast)bygg.push(Object.assign({},f));
    const fp=KA.fast.map(f=>f.polygon),hit=b=>fp.some(q=>b.polygon.some(p=>inPoly(p,q))||q.some(p=>inPoly(p,b.polygon))||inPoly([b.x,b.y],q));
    const BD=KA.band,inB=p=>{if(!BD)return false;const r=Math.hypot(p[0]-BD.O[0],p[1]-BD.O[1]);return r>BD.r0&&r<BD.r1;};
    const flytt=[];
    for(let i=bygg.length-1;i>=0;i--){const b=bygg[i];if(b.fast)continue;if(isCiv(b)){if(hit(b)){flytt.push(b);verge.push(b.polygon);bygg.splice(i,1);}continue;}if(hit(b)||inB([b.x,b.y])||b.polygon.some(inB)||KA.zoneHit(b.polygon)){verge.push(b.polygon);bygg.splice(i,1);}}
    // krogar, kapell m.m. som krockade med kärnan tar över närmaste tillräckligt stora bostadshus
    for(const f of flytt){let bb=null,bd=1e18;for(const b of bygg){if(b.typ!=="Bostad"||b.yta_per_vaning<Math.min(110,f.yta_per_vaning*.6))continue;const d=Math.hypot(b.x-f.x,b.y-f.y);if(d<bd){bd=d;bb=b;}}if(bb){bb.typ=f.typ;bb.namn=f.namn;bb.vaningar=f.vaningar;}}}
  const varn=[];let poang=1;tagna.forEach(t=>varn.push(t));
  {const bost=bygg.filter(b=>b.typ==="Bostad").length;const rH=D?1:Math.min(1,bost/hus);if(rH<0.95)varn.push("Bara "+bost+" av "+hus+" bostadshus fick plats");
   const need=["Värdshus","Stadshus","Religiös"].concat(inv>300?["Taverna"]:[]);const rS=need.filter(t=>bygg.some(b=>b.typ===t)).length/need.length;if(rS<1)varn.push("Någon viktig byggnad (värdshus, rådhus, kapell) fick inte plats");
   let dens=1,outS=1,rT=1,rG=1,rF=1;
   if(hull){const ha=polyArea(hull),ba=bygg.filter(b=>inPoly([b.x,b.y],hull)).reduce((q,b)=>q+b.yta_per_vaning,0);dens=Math.min(1,(ba/ha)/0.3);if(dens<0.8)varn.push("Muren omger mycket tom mark");
     if(spec.mur!=="ingen"){const out=bygg.filter(b=>["Bostad","Värdshus","Stadshus","Religiös","Taverna","Handel","Hantverk"].includes(b.typ)&&!inPoly([b.x,b.y],hull)).length;outS=Math.max(0,1-out/5);if(out>0)varn.push(out+" byggnader hamnade utanför muren");
       const miss=gateS.filter(v=>v===null).length;if(miss>0){rG*=Math.max(0,1-miss/gateS.length);varn.push(miss+" väg(ar) möter inte muren – ingen port där");}}
     if(spec.torn>0){rT=Math.min(1,torn.length/spec.torn);if(rT<1)varn.push("Bara "+torn.length+" av "+spec.torn+" torn fick plats");}
     const wantG=explicit?vagH.length:spec.portar;rG*=Math.min(1,portar.length/Math.max(1,wantG));if(portar.length<wantG)varn.push("Bara "+portar.length+" av "+wantG+" portar fick plats");}
   if(ff>0.2){const want=Math.round(18*skala*ff),got=bygg.filter(b=>b.namn.indexOf("Båthus")===0).length;rF=Math.min(1,got/Math.max(1,want));if(rF<0.8)varn.push("Bara "+got+" av "+want+" båthus fick plats");}
   const onRoad=bygg.filter(b=>!b.fast&&hitCor(b.polygon)).length;if(onRoad>0)varn.push(onRoad+" byggnad(er) ligger på en väg ("+bygg.filter(b=>!b.fast&&hitCor(b.polygon)).map(b=>b.typ).join(",")+")");
   poang=-Math.min(0.2,0.04*onRoad)+0.22*rH+0.13*rS+0.35*dens+0.08*outS+0.08*rT+0.05*rG+0.09*rF;}
  pend.forEach(m=>varn.push(m));
  if(roadMoved)varn.push("Vägen vreds något för att inte gå ut i vattnet");
  if(skip)return{poang,varn};
  // --- svg
  const FARG={"Bostad":{tra:"#e8b06a",sten:"#cfc8bd",tegel:"#d98a6a"}[spec.mat],"Handel":"#f2c14e","Taverna":"#c0504d","Värdshus":"#d98c4a","Hantverk":"#a8a39a","Religiös":"#f08a2a","Vakt":"#6f7fb8","Stadshus":"#8a86c0","Fiske":"#7fb4c4","Lager":"#c9a56a","Jordbruk":"#b5c46a","Övrigt":"#b79ad6"};
  if(D){const GROUND="#d6c699",STR="#f3e9c9",GARD="#cfe0a0",PARK="#b2cf84",rg=mkRng(spec.namn+"|"+spec.seed+"|gr"+sfx),tt=[],ptr=[],rpt=mkRng(spec.namn+"|"+spec.seed+"|torgtrad");let sv="";
    const Zf=p=>0.5+0.5*Math.sin(p[0]/260+1.3)*Math.cos(p[1]/310)+0.22*Math.sin((p[0]+p[1])/170)-0.3*Math.max(0,1-len(p,D.dc)/380),ZG=0.74-(P.tunn||0);
    {const rz=mkRng(spec.namn+"|"+spec.seed+"|gallra");for(let i=bygg.length-1;i>=0;i--){const b=bygg[i];if(b.typ!=="Bostad"&&b.typ!=="Hantverk"&&b.typ!=="Lager")continue;const z=Zf([b.x,b.y]);if(z>ZG-0.06&&rz()<Math.min(0.85,(z-ZG+0.06)*3.2+0.15)){verge.push(b.polygon);bygg.splice(i,1);}}}
    const parkC=new Set();{const rp=mkRng(spec.namn+"|"+spec.seed+"|stpark"),cen=k=>{const c=k.c;return[(c[0][0]+c[2][0])/2,(c[0][1]+c[2][1])/2];},ch=[],nP=2+Math.floor(rp()*2);
      const cand=res.cells.filter(k=>Zf(bil(k.c,.5,.5))>ZG+0.02&&!res.torg.some(t=>len(cen(t),cen(k))<170)&&len(cen(k),D.dc)>140&&inPoly(cen(k),D.poly)&&!bygg.some(b=>b.typ!=="Bostad"&&b.typ!=="Hantverk"&&b.typ!=="Lager"&&inPoly([b.x,b.y],k.c)));
      for(let t=0;t<cand.length*3&&ch.length<nP;t++){const k=cand[Math.floor(rp()*cand.length)];if(ch.includes(k))continue;if(ch.every(o=>len(cen(o),cen(k))>260))ch.push(k);}
      for(const k of ch){parkC.add(k);for(let i=bygg.length-1;i>=0;i--)if(inPoly([bygg[i].x,bygg[i].y],k.c)){bygg.splice(i,1);}}}
    const inPark=p=>{for(const k of parkC)if(inPoly(p,k.c))return true;return false;};
    const antalD={};bygg.forEach(b=>{antalD[b.typ]=(antalD[b.typ]||0)+1;});
    if(D.hamn){const HW=D.hamn,sh=HW.sh||D.shoreFn,oo=p=>dot(p,HW.dW),tt0=p=>dot(p,HW.pW),W=(t,o)=>[HW.dW[0]*o+HW.pW[0]*t,HW.dW[1]*o+HW.pW[1]*t];
      let t0=1e9,t1=-1e9;for(const p of D.poly){const t=tt0(p);if(t<t0)t0=t;if(t>t1)t1=t;}
      if(!HW.sh){let nl=0;for(const b of bygg){if(b.typ!=="Bostad"&&b.typ!=="Handel"&&b.typ!=="Hantverk"&&b.typ!=="Övrigt")continue;const c=[b.x,b.y],dd=sh(tt0(c))-oo(c);if(dd<100){antalD[b.typ]=(antalD[b.typ]||1)-1;antalD.Lager=(antalD.Lager||0)+1;b.typ="Lager";b.namn="Packhus "+(++nl)+"k";b._k=1;}}
        for(let pass=0;pass<3;pass++){const K=bygg.filter(b=>b._k);for(const b of K){if(!b._k||b._d)continue;let best=null,bd=1e9;for(const c of K){if(c===b||c._d||!c._k)continue;const d=len([b.x,b.y],[c.x,c.y]);if(d<26&&d<bd){const hu=hullOf(b.polygon.concat(c.polygon)),ah=polyArea(hu);if(Math.abs(ah)<=1.3*(Math.abs(polyArea(b.polygon))+Math.abs(polyArea(c.polygon)))&&Math.abs(ah)<620){bd=d;best=[c,hu,ah];}}}
          if(best){const [c,hu,ah]=best;b.polygon=hu.map(q=>[+q[0].toFixed(1),+q[1].toFixed(1)]);b.x=+(hu.reduce((s2,q)=>s2+q[0],0)/hu.length).toFixed(1);b.y=+(hu.reduce((s2,q)=>s2+q[1],0)/hu.length).toFixed(1);b.yta_per_vaning=Math.round(Math.abs(ah));c._d=1;}}
          for(let i=bygg.length-1;i>=0;i--)if(bygg[i]._d){antalD.Lager--;bygg.splice(i,1);}}
        bygg.forEach(b=>{delete b._k;});}
      {const rp=mkRng(spec.namn+"|"+spec.seed+"|packhus"),tH=dot(D.dc,HW.pW),skip=HW.sh?[]:[tH-210,tH-140,tH-45,tH+45,tH+140,tH+210];let n=0;
       for(const [d1,d2] of [[30,20],[50,38],[70,58]])for(let t=t0+30;t<t1-30;t+=26+rp()*16){if(skip.some(s=>Math.abs(t-s)<34))continue;const L2=18+rp()*18,o1=sh(t)-d1,o2=sh(t)-d2;
        const cs=[W(t-L2/2,o1),W(t+L2/2,o1),W(t+L2/2,o2),W(t-L2/2,o2)],ct=[(cs[0][0]+cs[2][0])/2,(cs[0][1]+cs[2][1])/2];
        if(res.torg.some(tk=>len(bil(tk.c,tk.us/2,tk.vs/2),ct)<0.62*Math.hypot(CW*tk.us,CH*tk.vs)+14))continue;
        {const dsg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l2));return Math.hypot(p[0]-a[0]-u*dx,p[1]-a[1]-u*dy);};
         const pts=cs.concat([ct,[(cs[0][0]+cs[1][0])/2,(cs[0][1]+cs[1][1])/2],[(cs[2][0]+cs[3][0])/2,(cs[2][1]+cs[3][1])/2]]);let bad=false;
         for(const k of res.cells){if(len(k.c[0],ct)>150)continue;for(let e=0;e<4&&!bad;e++){const a1=k.c[e],b1=k.c[(e+1)%4],hh=(e%2===0?hw(k.j+(e===2?1:0)):hw(k.i+(e===1?1:0)))+2.5;if(pts.some(q=>dsg(q,a1,b1)<hh))bad=true;}if(bad)break;}
         if(bad)continue;}
        if(bygg.some(b=>len([b.x,b.y],ct)<45&&(cs.some(q=>inPoly(q,b.polygon))||b.polygon.some(q=>inPoly(q,cs))||inPoly(ct,b.polygon))))continue;
        bygg.push({namn:"Packhus "+(++n),typ:"Lager",x:+ct[0].toFixed(1),y:+ct[1].toFixed(1),yta_per_vaning:Math.round(L2*10),vaningar:1,polygon:cs.map(q=>[+q[0].toFixed(1),+q[1].toFixed(1)])});}}
      const up=[],dn=[];for(let t=t0;t<=t1;t+=15){up.push(W(t,sh(t)-110));dn.push(W(t,sh(t)-3));}
      sv+=`<polygon points="${P2(up.concat(dn.reverse()))}" fill="#d9cfb2" stroke="#d9cfb2" stroke-width="1"/>`;}
    // sista kontrollen: två vanliga hus får aldrig ligga på varandra (det mindre tas bort)
    {const kr=(b,f)=>b.polygon.map(p=>[b.x+(p[0]-b.x)*f,b.y+(p[1]-b.y)*f]),G=new Map(),nk=b=>Math.floor(b.x/50)+","+Math.floor(b.y/50),bort=new Set(),fri=b=>!b.fast&&["Bostad","Lager","Hantverk","Handel"].includes(b.typ);
     for(const b of bygg){const k=nk(b);(G.get(k)||G.set(k,[]).get(k)).push(b);}
     for(const a of bygg){if(bort.has(a))continue;const gx=Math.floor(a.x/50),gy=Math.floor(a.y/50),A=kr(a,.85);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const b of G.get((gx+u)+","+(gy+v))||[]){if(b===a||bort.has(b)||bort.has(a))continue;const B=kr(b,.85);if(!(A.some(p=>inPoly(p,B))||B.some(p=>inPoly(p,A))||inPoly([a.x,a.y],B)))continue;
       const o=fri(a)&&(!fri(b)||a.yta_per_vaning<=b.yta_per_vaning)?a:fri(b)?b:null;if(o)bort.add(o);}}
     for(let i=bygg.length-1;i>=0;i--)if(bort.has(bygg[i]))bygg.splice(i,1);
     let pn=0;for(const b of bygg)if(/^Packhus/.test(b.namn))b.namn="Packhus "+(++pn);}
    for(const k of res.cells){if(parkC.has(k)){const q=bil(k.c,.5,.5),pt=(u,v)=>bil(k.c,u,v);sv+=`<polygon points="${P2(k.c)}" fill="${PARK}" stroke="${PARK}" stroke-width="1.2"/>`;
        sv+=`<path d="M${pt(.08,.5).map(v=>v.toFixed(1))} Q${pt(.5,.15).map(v=>v.toFixed(1))} ${pt(.92,.5).map(v=>v.toFixed(1))} M${pt(.5,.06).map(v=>v.toFixed(1))} Q${pt(.62,.5).map(v=>v.toFixed(1))} ${pt(.5,.94).map(v=>v.toFixed(1))}" fill="none" stroke="#e3d7b0" stroke-width="2.2" stroke-linecap="round"/>`;
        const pp=pt(.3+rg()*.4,.3+rg()*.4);sv+=`<ellipse cx="${pp[0].toFixed(1)}" cy="${pp[1].toFixed(1)}" rx="${(10+rg()*8).toFixed(1)}" ry="${(6+rg()*5).toFixed(1)}" fill="#8fb8c4" stroke="#5f8a97" stroke-width=".8"/>`;
        for(let q=0;q<26;q++){const p=pt(.06+rg()*.88,.06+rg()*.88);if(Math.hypot(p[0]-pp[0],p[1]-pp[1])>20)tt.push([p[0],p[1],3+rg()*3.4]);}continue;}
      const z=Zf(bil(k.c,.5,.5)),gr=z>ZG,col=gr?"#cfe0a0":GROUND;sv+=`<polygon points="${P2(k.c)}" fill="${col}" stroke="${col}" stroke-width="1.2"/>`;if(gr){const nt=2+Math.floor(rg()*4);for(let q=0;q<nt;q++){const p=bil(k.c,.15+rg()*.7,.15+rg()*.7);tt.push([p[0],p[1],2.8+rg()*2.4]);}}}
    {const seen=new Set(),ln=(key,p,q,h)=>{if(seen.has(key))return;seen.add(key);sv+=`<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${STR}" stroke-width="${(2*h).toFixed(1)}" stroke-linecap="round"/>`;};
      for(const k of res.cells){const c=k.c,i=k.i,j=k.j;ln("H"+i+","+j,c[0],c[1],hw(j));ln("H"+i+","+(j+1),c[3],c[2],hw(j+1));ln("V"+i+","+j,c[0],c[3],hw(i));ln("V"+(i+1)+","+j,c[1],c[2],hw(i+1));}}
    if(D.hamn){const HW=D.hamn,sh=HW.sh||D.shoreFn,oo=p=>dot(p,HW.dW),tt0=p=>dot(p,HW.pW),W=(t,o)=>[HW.dW[0]*o+HW.pW[0]*t,HW.dW[1]*o+HW.pW[1]*t];
      let t0=1e9,t1=-1e9;for(const p of D.poly){const t=tt0(p);if(t<t0)t0=t;if(t>t1)t1=t;}t0+=30;t1-=30;
      const qr=[];for(let t=t0;t<=t1;t+=15)qr.push(W(t,sh(t)-12));
      sv+=`<polyline points="${P2(qr)}" fill="none" stroke="${STR}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
      const deg=new Map(),key=p=>p[0].toFixed(1)+","+p[1].toFixed(1),eds=[];
      for(const k of res.cells){const c=k.c;for(let e=0;e<4;e++){const p=c[e],q=c[(e+1)%4],kk=[key(p),key(q)].sort().join("|");if(eds.some&&false)continue;eds.push([p,q,kk]);}}
      const uniq=new Map();for(const [p,q,kk] of eds)if(!uniq.has(kk))uniq.set(kk,[p,q]);
      const nb=new Map();for(const [p,q] of uniq.values()){for(const [u,v] of [[p,q],[q,p]]){const kv=key(v);if(!nb.has(kv))nb.set(kv,{v,n:[]});nb.get(kv).n.push(u);}}
      const hws2=hw;let cnt=0;
      for(const {v,n} of nb.values()){if(n.length!==1)continue;const u=n[0],dl=len(u,v);if(!dl)continue;const d=[(v[0]-u[0])/dl,(v[1]-u[1])/dl],dd=dot(d,HW.dW);if(dd<0.25)continue;const t=tt0(v),o=oo(v),tg=sh(t)-12,sl=(tg-o)/dd;if(sl<=2||sl>190)continue;
        const E=[v[0]+d[0]*sl,v[1]+d[1]*sl];if(!inPoly(E,D.poly)&&len(v,E)>60)continue;sv+=`<line x1="${v[0].toFixed(1)}" y1="${v[1].toFixed(1)}" x2="${E[0].toFixed(1)}" y2="${E[1].toFixed(1)}" stroke="${STR}" stroke-width="7" stroke-linecap="round"/>`;cnt++;}
      sv+=`<polyline points="${P2(W(t0,sh(t0)-4)&&(()=>{const a=[];for(let t=t0;t<=t1;t+=15)a.push(W(t,sh(t)-4));return a;})())}" fill="none" stroke="#9a8f74" stroke-width="1.6"/>`;}
    if(EH)for(const [O,E] of EH.stubs)sv+=`<line x1="${O[0].toFixed(1)}" y1="${O[1].toFixed(1)}" x2="${E[0].toFixed(1)}" y2="${E[1].toFixed(1)}" stroke="${STR}" stroke-width="6" stroke-linecap="round"/>`;
    for(const v of verge){if(inPark(v[0]))continue;sv+=`<polygon points="${P2(v)}" fill="${GARD}" stroke="${GARD}" stroke-width=".6"/>`;}
    lots.forEach((l,i)=>{if(used.has(i)||parkSet.has(i)||inPark(l.m))return;sv+=`<polygon points="${P2(l.poly)}" fill="${GARD}" stroke="${GARD}" stroke-width=".6"/>`;
      const nt=l.area>100?(rg()<0.6?1+Math.floor(rg()*2):0):0;for(let k=0;k<nt;k++)tt.push([l.m[0]+(rg()-.5)*Math.sqrt(l.area)*0.5,l.m[1]+(rg()-.5)*Math.sqrt(l.area)*0.5,2.6+rg()*2]);});
    const iKA=p=>{if(!KA)return false;if(KA.zoneHit([p]))return true;const B=KA.band;if(!B)return false;const r=Math.hypot(p[0]-B.O[0],p[1]-B.O[1]);return r>B.r0-6&&r<B.r1;};
    for(const y of yards){const ty=rg(),cy=[(y[0][0]+y[1][0]+y[2][0]+y[3][0])/4,(y[0][1]+y[1][1]+y[2][1]+y[3][1])/4];if(inPark(cy)||iKA(cy)||(KA&&y.some(iKA)))continue;
      if(ty<0.12){sv+=`<polygon points="${P2(y)}" fill="#cfc6b0" stroke="#8f8570" stroke-width="0.6"/><circle cx="${cy[0].toFixed(1)}" cy="${cy[1].toFixed(1)}" r="3.4" fill="#bdb49c" stroke="#8f8570" stroke-width=".6"/><circle cx="${cy[0].toFixed(1)}" cy="${cy[1].toFixed(1)}" r="2.1" fill="#779e8e" stroke="#4a4d54" stroke-width=".6"/>`;continue;}
      if(ty<0.22){sv+=`<polygon points="${P2(y)}" fill="#d6cdb4" stroke="#8f8570" stroke-width="0.6"/>`;for(let q=0;q<5;q++){const u=0.2+rg()*0.6,v=0.2+rg()*0.6,p=[(1-v)*((1-u)*y[0][0]+u*y[1][0])+v*((1-u)*y[3][0]+u*y[2][0]),(1-v)*((1-u)*y[0][1]+u*y[1][1])+v*((1-u)*y[3][1]+u*y[2][1])];sv+=`<rect x="${(p[0]-1.6).toFixed(1)}" y="${(p[1]-1.1).toFixed(1)}" width="3.2" height="2.2" fill="#c9a05a" stroke="#6f5a30" stroke-width=".5"/>`;}continue;}
      sv+=`<polygon points="${P2(y)}" fill="#c9d9a0" stroke="#8a9a60" stroke-width="0.6"/>`;const nt=1+Math.floor(polyArea(y)/160);
      for(let k=0;k<nt;k++){const u=0.2+rg()*0.6,v=0.2+rg()*0.6;tt.push([(1-v)*((1-u)*y[0][0]+u*y[1][0])+v*((1-u)*y[3][0]+u*y[2][0]),(1-v)*((1-u)*y[0][1]+u*y[1][1])+v*((1-u)*y[3][1]+u*y[2][1]),2.6+rg()*1.8]);}}
    for(const i of parkSet){const l=lots[i],p=l.poly,n=p.length;sv+=`<polygon points="${P2(p)}" fill="${PARK}" stroke="#8fae62" stroke-width=".8"/>`;
      const e0=[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2],k2=Math.floor(n/2),e1=[(p[k2][0]+p[(k2+1)%n][0])/2,(p[k2][1]+p[(k2+1)%n][1])/2],mid=[(e0[0]+e1[0])/2+(rg()-.5)*10,(e0[1]+e1[1])/2+(rg()-.5)*10],pd=`M${e0[0].toFixed(1)} ${e0[1].toFixed(1)}Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${e1[0].toFixed(1)} ${e1[1].toFixed(1)}`;
      sv+=`<path d="${pd}" fill="none" stroke="#b9aa7c" stroke-width="3.4" stroke-linecap="round"/><path d="${pd}" fill="none" stroke="#eadfb8" stroke-width="2.2" stroke-linecap="round"/>`;
      const nt=4+Math.floor(rg()*4);for(let k=0,tr=0;tr<nt&&k<40;k++){const q=[l.m[0]+(rg()-.5)*Math.sqrt(l.area)*1.1,l.m[1]+(rg()-.5)*Math.sqrt(l.area)*1.1];if(inPoly(q,p)&&len(q,mid)>5){tt.push([q[0],q[1],3+rg()*2.2]);tr++;}}}
    if(KA){for(let k=tt.length-1;k>=0;k--)if(iKA(tt[k]))tt.splice(k,1);for(const q of res.bl)sv+=`<polygon points="${P2(q.c)}" fill="${q.z.farg}" stroke="${q.z.farg}" stroke-width="1.2"/>`;sv+=KA.svg;for(const t of KA.trad)tt.push(t.slice());}
    for(const l of VL){if(l.vis===false)continue;sv+=`<polyline points="${P2(l.pts)}" fill="none" stroke="${STR}" stroke-width="${l.w*2}" stroke-linecap="round" stroke-linejoin="round"/>`;}
    const sv1=sv;sv="";
    const bil2=(c,us,vs)=>[bil(c,0,0),bil(c,us,0),bil(c,us,vs),bil(c,0,vs)];
    res.torg.forEach((k,ti)=>{if(k.syn)return;const c0=k.c,du=hw(k.i)/CW,dv=hw(k.j)/CH,du2=hw(k.i+k.us)/CW,dv2=hw(k.j+k.vs)/CH,rt=mkRng(spec.namn+"|"+spec.seed+"|tf"+ti),form=Math.floor(rt()*5);
      const mp=([x,y])=>bil(c0,du+(x+1)/2*(k.us-du-du2),dv+(y+1)/2*(k.vs-dv-dv2));
      let sh;
      if(form===0)sh=[[-1,-1],[1,-1],[1,1],[-1,1]];
      else if(form===1){const c=0.38;sh=[[-1+c,-1],[1-c,-1],[1,-1+c],[1,1-c],[1-c,1],[-1+c,1],[-1,1-c],[-1,-1+c]];}
      else if(form===2){sh=[];const ex=0.78+rt()*0.22,ey=0.78+rt()*0.22;for(let q=0;q<28;q++){const t=q/28*Math.PI*2;sh.push([Math.cos(t)*ex,Math.sin(t)*ey]);}}
      else if(form===3){const w=0.45+rt()*0.2;sh=[[-w,-1],[w,-1],[1,1],[-1,1]];}
      else{const s2=(rt()<.5?-1:1)*0.5;sh=[[-1,-1],[0.5+s2*0.4,-1],[1,0.2],[0.6,1],[-0.8,1]];}
      const cc0=bil(c0,k.us/2,k.vs/2),sh0=[0,0];
      const pz=sh.map(mp).map(q=>[q[0]+sh0[0],q[1]+sh0[1]]);
      for(let bi2=bygg.length-1;bi2>=0;bi2--){const b2=bygg[bi2];if(inPoly([b2.x,b2.y],pz)||b2.polygon.some(q=>inPoly(q,pz))){antalD[b2.typ]=(antalD[b2.typ]||1)-1;bygg.splice(bi2,1);}}
      sv+=`<polygon points="${P2(pz)}" fill="#cfc6b0" stroke="#8f8570" stroke-width="1"/>`;
      const mm=[pz.reduce((s,q)=>s+q[0],0)/pz.length,pz.reduce((s,q)=>s+q[1],0)/pz.length],ins=pz.map(q=>[mm[0]+(q[0]-mm[0])*0.8,mm[1]+(q[1]-mm[1])*0.8]);
      sv+=`<polygon points="${P2(ins)}" fill="none" stroke="#b5aa92" stroke-width="0.8" stroke-dasharray="3 3"/>`;
      let acc=0;const stp=k.us*k.vs>1?9:11;
      for(let e=0;e<ins.length;e++){const p0=ins[e],p1=ins[(e+1)%ins.length],L=len(p0,p1),ux=(p1[0]-p0[0])/L,uy=(p1[1]-p0[1])/L;
        for(let d=acc===0?stp/2:acc;d<L;d+=stp){acc=0;if(Math.floor(d/stp+e)%4===3)continue;const x=p0[0]+ux*d,y=p0[1]+uy*d,hx=ux*1.7,hy=uy*1.7,nx=-uy*1.2,ny=ux*1.2;
          sv+=`<polygon points="${P2([[x-hx-nx,y-hy-ny],[x+hx-nx,y+hy-ny],[x+hx+nx,y+hy+ny],[x-hx+nx,y-hy+ny]])}" fill="#c9a05a" stroke="#6f5a30" stroke-width=".6"/>`;}
        acc=(Math.floor(L/stp)+1)*stp-L>0&&0?0:0;}
      {const R=ins.reduce((s,q)=>s+len(q,mm),0)/ins.length,big=k.us*k.vs>1;
        if(rpt()<0.75){ins.forEach((q,e)=>{if(R>20&&rpt()<(big?0.7:0.5))ptr.push([mm[0]+(q[0]-mm[0])*0.7,mm[1]+(q[1]-mm[1])*0.7,5.5+rpt()*3.5+(big?1.5:0)]);});
          if(big)for(let q=0;q<2;q++){const e=Math.floor(rpt()*ins.length),f=0.45+rpt()*0.2;ptr.push([mm[0]+(ins[e][0]-mm[0])*f,mm[1]+(ins[e][1]-mm[1])*f,7+rpt()*3]);}}
        pz.forEach((q,e)=>{const n2=pz[(e+1)%pz.length];if(rpt()<0.55)tt.push([mm[0]+(q[0]-mm[0])*1.1,mm[1]+(q[1]-mm[1])*1.1,4.2+rpt()*2.4]);if(rpt()<0.4)tt.push([mm[0]+((q[0]+n2[0])/2-mm[0])*1.12,mm[1]+((q[1]+n2[1])/2-mm[1])*1.12,4+rpt()*2.2]);});}
      const rf=(form===2||form===1?5:3.4)*(k.us*k.vs>1?1.5:1);
      if(P.torgmitt==="staty"){const s=rf*1.45*(k.us*k.vs>1?1.2:1),px=mm[0],py=mm[1],ca=Math.cos(ANG),sa=Math.sin(ANG),rot=(dx,dy)=>[px+dx*ca-dy*sa,py+dx*sa+dy*ca],sq=f=>P2([[-s*f,-s*f],[s*f,-s*f],[s*f,s*f],[-s*f,s*f]].map(q=>rot(q[0],q[1])));
        sv+=`<polygon points="${sq(1.7)}" fill="#c4baa2" stroke="#8f8570" stroke-width=".8"/><polygon points="${sq(1.15)}" fill="#a9a08a" stroke="#6f6757" stroke-width=".9"/><polygon points="${sq(.62)}" fill="#d8d0bb" stroke="#6f6757" stroke-width=".7"/>`;
        sv+=`<ellipse cx="${(px+s*.25).toFixed(1)}" cy="${(py+s*.3).toFixed(1)}" rx="${(s*.38).toFixed(1)}" ry="${(s*.3).toFixed(1)}" fill="#5c5a48" opacity=".45"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(s*.34).toFixed(1)}" fill="#8a7a4a" stroke="#4a4030" stroke-width=".7"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(s*.14).toFixed(1)}" fill="#b9a56a"/>`;}
      else{sv+=`<circle cx="${mm[0].toFixed(1)}" cy="${mm[1].toFixed(1)}" r="${rf+3}" fill="#bdb49c" stroke="#8f8570" stroke-width=".8"/><circle cx="${mm[0].toFixed(1)}" cy="${mm[1].toFixed(1)}" r="${rf}" fill="#8d9098" stroke="#4a4d54" stroke-width="1"/><circle cx="${mm[0].toFixed(1)}" cy="${mm[1].toFixed(1)}" r="${rf*0.55}" fill="#779e8e"/>`;}});
    {const SG=new Map(),BK=60,segs=[],add=(p,q,h)=>{const s=[p,q,h];segs.push(s);const x0=Math.floor((Math.min(p[0],q[0])-h-8)/BK),x1=Math.floor((Math.max(p[0],q[0])+h+8)/BK),y0=Math.floor((Math.min(p[1],q[1])-h-8)/BK),y1=Math.floor((Math.max(p[1],q[1])+h+8)/BK);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=x+","+y;if(!SG.has(k))SG.set(k,[]);SG.get(k).push(s);}};
      const seen2=new Set(),ad=(key,p,q,h)=>{if(seen2.has(key))return;seen2.add(key);add(p,q,h);};
      for(const k of res.cells){const c=k.c,i=k.i,j=k.j;ad("H"+i+","+j,c[0],c[1],hw(j));ad("H"+i+","+(j+1),c[3],c[2],hw(j+1));ad("V"+i+","+j,c[0],c[3],hw(i));ad("V"+(i+1)+","+j,c[1],c[2],hw(i+1));}
      if(EH)for(const [O,E] of EH.stubs)add(O,E,3.2);
      const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l2));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);};
      const onRoad=t=>{const r=t[2]*0.55;const arr=SG.get(Math.floor(t[0]/BK)+","+Math.floor(t[1]/BK));if(arr)for(const s of arr)if(dseg(t,s[0],s[1])<s[2]+r)return true;const d=r+1;return hitCor([[t[0]-d,t[1]-d],[t[0]+d,t[1]-d],[t[0]+d,t[1]+d],[t[0]-d,t[1]+d]]);};
      const nb=tt.length;for(let i=tt.length-1;i>=0;i--)if(onRoad(tt[i]))tt.splice(i,1);}
    for(const t of tt)sv+=treeSvg(t[0],t[1],t[2],rg,"l");
    for(const t of ptr)sv+=treeSvg(t[0],t[1],t[2],rg,"l");
    const varia=(poly,sd)=>{if(poly.length!==4)return poly;let s=sd*2654435761>>>0;const r=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
      const pt=(u,v)=>[(1-v)*((1-u)*poly[0][0]+u*poly[1][0])+v*((1-u)*poly[3][0]+u*poly[2][0]),(1-v)*((1-u)*poly[0][1]+u*poly[1][1])+v*((1-u)*poly[3][1]+u*poly[2][1])];
      const t=r(),a=0.35+r()*0.3,b2=0.35+r()*0.3,ins=r()*0.08;
      if(t<0.4)return [pt(ins,ins),pt(1-ins,ins),pt(1-ins,1-ins),pt(ins,1-ins)];
      if(t<0.62){const c=Math.floor(r()*4),P=[[0,0],[1,0],[1,1],[0,1]],o=[];for(let k=0;k<4;k++){const q=P[k];if(k===c){const pv=P[(k+3)%4],nx=P[(k+1)%4],p1=[q[0]+(pv[0]-q[0])*b2,q[1]+(pv[1]-q[1])*b2],p3=[q[0]+(nx[0]-q[0])*a,q[1]+(nx[1]-q[1])*a],p2=[p1[0]+p3[0]-q[0],p1[1]+p3[1]-q[1]];o.push(pt(p1[0],p1[1]),pt(p2[0],p2[1]),pt(p3[0],p3[1]));}else o.push(pt(q[0],q[1]));}return o;}
      if(t<0.78){const c=Math.floor(r()*4),P=[[0,0],[1,0],[1,1],[0,1]],o=[],cut=0.18+r()*0.18;for(let k=0;k<4;k++){const q=P[k];if(k===c){const pv=P[(k+3)%4],nx=P[(k+1)%4];o.push(pt(q[0]+(pv[0]-q[0])*cut,q[1]+(pv[1]-q[1])*cut),pt(q[0]+(nx[0]-q[0])*cut,q[1]+(nx[1]-q[1])*cut));}else o.push(pt(q[0],q[1]));}return o;}
      if(t<0.9){const w=0.28+r()*0.2,d=0.35+r()*0.25,side=Math.floor(r()*2);return side?[pt(0,0),pt(0.5-w/2,0),pt(0.5-w/2,d),pt(0.5+w/2,d),pt(0.5+w/2,0),pt(1,0),pt(1,1),pt(0,1)]:[pt(0,0),pt(1,0),pt(1,0.5-w/2),pt(1-d,0.5-w/2),pt(1-d,0.5+w/2),pt(1,0.5+w/2),pt(1,1),pt(0,1)];}
      return [pt(0.04,0.04),pt(0.96,0.06),pt(0.94,0.96),pt(0.06,0.94)];};
    const civShape=(poly,nm,typ)=>{if(poly.length!==4)return null;const n=nm.toLowerCase();
      const pt=(u,v)=>[(1-v)*((1-u)*poly[0][0]+u*poly[1][0])+v*((1-u)*poly[3][0]+u*poly[2][0]),(1-v)*((1-u)*poly[0][1]+u*poly[1][1])+v*((1-u)*poly[3][1]+u*poly[2][1])];
      const P=a=>a.map(q=>pt(q[0],q[1])),box=(u,v,w)=>P([[u-w,v-w],[u+w,v-w],[u+w,v+w],[u-w,v+w]]);
      const cir=(u,v,r,k)=>{const o=[];for(let q=0;q<k;q++){const t=q/k*Math.PI*2;o.push([u+Math.cos(t)*r,v+Math.sin(t)*r]);}return P(o);};
      if(/kloster|prästbostad/.test(n))return{o:P([[0,0],[1,0],[1,1],[0,1]]),h:P([[.3,.3],[.7,.3],[.7,.7],[.3,.7]]),ex:[]};
      if(/katedral|kyrka|tempel|kapell|basilika|helgedom|pilgrimshus|katakomb/.test(n)||typ==="Religiös")return{o:P([[.33,0],[.67,0],[.67,.3],[1,.3],[1,.55],[.67,.55],[.67,1],[.33,1],[.33,.55],[0,.55],[0,.3],[.33,.3]]),ex:[box(.5,.42,.11)]};
      if(/observatorium|arena|kolosseum|teater|badhus|mausoleum|vattentorn|kupolhall|rotunda/.test(n))return{o:cir(.5,.5,.5,22),ex:[cir(.5,.5,.2,14)]};
      if(/rådhus|stadshus|skatt|förvaltning|vakthall|tingshus|domstol|tullkammare|hamnkontor|gillestuga|rådssal|kansli|ämbetsverk/.test(n)||typ==="Stadshus")return{o:P([[0,.2],[.35,.2],[.35,0],[.65,0],[.65,.2],[1,.2],[1,1],[0,1]]),ex:[box(.5,.12,.07)]};
      if(/palats|residens|ämbetsbostad|hertigsäte|ambassad|herrgård|kungsgård|sällskapshus/.test(n))return{o:P([[0,0],[1,0],[1,1],[.72,1],[.72,.42],[.28,.42],[.28,1],[0,1]]),ex:[box(0.05,0.05,.06),box(.95,.05,.06),box(.05,.95,.06),box(.95,.95,.06)]};
      if(/universitet|akademi|bibliotek|skola|lärosäte|kollegium|sjukhus|hospital|handelshus|gillehus|karavanserai|marknadshall|barack/.test(n))return{o:P([[0,0],[1,0],[1,1],[0,1]]),h:P([[.27,.27],[.73,.27],[.73,.73],[.27,.73]]),ex:[]};
      if(/värdshus|krog|taverna|gästgiveri|herberge|bryggeri|bondgård|handelsgård|bageri|slakteri/.test(n)||typ==="Värdshus"||typ==="Taverna")return{o:P([[0,0],[.62,0],[.62,.5],[1,.5],[1,1],[0,1]]),ex:[]};
      if(typ==="Vakt"||/vakt|garnison|kasern|fästning|slott|(^|\s)borg|(^|\s)fort(\s|$)|arsenal|tullhus|fängelse/.test(n))return{o:P([[0,0],[1,0],[1,1],[0,1]]),ex:[box(.06,.06,.1),box(.94,.06,.1),box(.06,.94,.1),box(.94,.94,.1)]};
      return null;};
    const pth=a=>"M"+a.map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L")+"Z";
    const VAR=new Set(["Bostad","Hantverk","Lager","Handel","Fiske"]);
    for(const [bi,b] of bygg.entries()){const cs=VAR.has(b.typ)?null:civShape(b.polygon,b.namn,b.typ);
      if(cs){const dd=pth(cs.o)+(cs.h?pth(cs.h):""),sh=pth(cs.o.map(p=>[p[0]+1.4,p[1]+1.9]));
        sv+=`<path d="${sh}" fill="#5c5a48" pointer-events="none"/><path class="bh" data-i="${bi}" d="${dd}" fill-rule="evenodd" fill="${FARG[b.typ]||"#e8b06a"}" stroke="#5c5a48" stroke-width="0.9"><title>${b.namn.replace(/^Helare/,"Hälare")} (${b.typ}, ${b.yta_per_vaning} m² × ${b.vaningar})</title></path>`;
        if(cs.h)sv+=`<path d="${pth(cs.h)}" fill="#c9d9a0" stroke="#8a9a60" stroke-width=".7" pointer-events="none"/>`;
        for(const e of cs.ex)sv+=`<path d="${pth(e)}" fill="#efe6cf" stroke="#5c5a48" stroke-width=".8" pointer-events="none"/>`;
        continue;}
      const bp=VAR.has(b.typ)?varia(b.polygon,bi+7):b.polygon;sv+=`<polygon points="${P2(bp.map(p=>[p[0]+0.45,p[1]+0.6]))}" fill="#5c5a48" pointer-events="none"/><polygon class="bh" data-i="${bi}" points="${P2(bp)}" fill="${FARG[b.typ]||"#e8b06a"}" stroke="#5c5a48" stroke-width="0.9"><title>${b.namn.replace(/^Helare/,"Hälare")} (${b.typ}, ${b.yta_per_vaning} m² × ${b.vaningar})</title></polygon>`;}
    return{svg:sv1,svg2:sv,bygg,antal:antalD,poang,varn,info:{torgPos:(res.torg||[]).map(k=>{const c=bil(k.c,k.us/2,k.vs/2);return[+c[0].toFixed(1),+c[1].toFixed(1),+(k.syn?(KA.folkR||KA.pcR):0.5*Math.hypot(CW*k.us,CH*k.vs)).toFixed(1)];}),gator:{s:GATOR_SEG.concat(KA?KA.segs:[]).flatMap(sg=>[+sg[0][0].toFixed(1),+sg[0][1].toFixed(1),+sg[1][0].toFixed(1),+sg[1][1].toFixed(1)]),v:GATOR_VAG.map(pts=>pts.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)]))},pc:PC,plz:D?res.torg.map(k=>null):0,hus:antalD.Bostad||0,torg:res.torg.length,vl:VL.length,tc:res.torg.map(k=>[k.us,k.vs])}};}
  const allp=[];if(hull)hull.forEach(p=>allp.push(p));else bygg.filter(b=>b.typ!=="Jordbruk").forEach(b=>b.polygon.forEach(p=>allp.push(p)));
  const marg={nara:22,mellan:70,lang:140}[spec.zoom]||70;
  const xs=allp.map(p=>p[0]),ys=allp.map(p=>p[1]);
  const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,half=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))/2+marg;
  const VB=[cx-half,cy-half,half*2,half*2].map(v=>v.toFixed(0)).join(" ");
  const poly2=(a)=>a.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ");
  function band(dir,perp,off,wave,ext){const p=[];for(let t=-ext;t<=ext;t+=20){const o=off(t);p.push([C[0]+dir[0]*o+perp[0]*t,C[1]+dir[1]*o+perp[1]*t]);}
    const far1=[C[0]+dir[0]*(ext*2)+perp[0]*ext,C[1]+dir[1]*(ext*2)+perp[1]*ext],far2=[C[0]+dir[0]*(ext*2)-perp[0]*ext,C[1]+dir[1]*(ext*2)-perp[1]*ext];return p.concat([far1,far2]);}
  const ext=1400,MEAD="#e4e8b4",GROUND="#e9d9a9",cl=half*1.7;
  const rf=mkRng(spec.namn+"|"+spec.seed+"|fa"+sfx),rt=mkRng(spec.namn+"|"+spec.seed+"|tr"+sfx);
  const wayL=mainRoads.map((m,i)=>({a:m.pts,w:i?6.5:7.5}));for(const g of portar)if(!g.main)wayL.push({a:[g.p,C],w:5.5});for(const q of roadsOut)wayL.push({a:q,w:5});
  const roadAll=[];for(const wy of wayL){for(let i=1;i<wy.a.length;i++){const p0=wy.a[i-1],p1=wy.a[i],L=len(p0,p1),n=Math.max(1,Math.ceil(L/8));for(let k=0;k<=n;k++){const p=[p0[0]+(p1[0]-p0[0])*k/n,p0[1]+(p1[1]-p0[1])*k/n];if(Math.abs(p[0]-cx)<cl&&Math.abs(p[1]-cy)<cl)roadAll.push(p);}}}
  const roadD=p=>{let m=1e9;for(const q of roadAll){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<m)m=d;}return m;};
  const hullD=p=>{if(!hull)return 1e9;let m=1e9;for(let i=0;i<hull.length;i++){const d=dseg(p,hull[i],hull[(i+1)%hull.length]);if(d<m)m=d;}return (inPoly(p,hull)?-1:1)*m;};
  const inRect=(p,f,pad)=>{const dx=p[0]-f.x,dy=p[1]-f.y,c=Math.cos(-f.a),sn=Math.sin(-f.a),u=dx*c-dy*sn,v=dx*sn+dy*c;return Math.abs(u)<=f.w/2+pad&&Math.abs(v)<=f.h/2+pad;};
  const rectPts=f=>{const c=Math.cos(f.a),sn=Math.sin(f.a),o=[];for(const[u,v] of [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[0,0]]){const x=u*f.w/2,y=v*f.h/2;o.push([f.x+x*c-y*sn,f.y+x*sn+y*c]);}return o;};
  // åkrar
  const fields=[];
  {const am=spec.akrar===undefined?1:+spec.akrar,nF=Math.round((8+60*fJ+4*Math.sqrt(skala))*am);
   if(hull&&nF>0){const Rt=Math.max(...hull.map(h=>len(h,C))),farms=bygg.filter(b=>b.typ==="Jordbruk"),ga=ANG+(rf()-.5)*0.5;
    const COL=[["#e8d77c","#c9b85a"],["#c9d46e","#a3b04a"],["#dcbc6c","#b99a4c"],["#b5cc78","#8fa95a"],["#cdb872","#a8944e"],["#d6dc86","#b0b862"]];
    for(let t=0;t<1200&&fields.length<nF;t++){let ax,ay;
      if(farms.length&&rf()<0.5){const f0=farms[Math.floor(rf()*farms.length)],an=rf()*6.283,d=30+rf()*90;ax=f0.x+Math.cos(an)*d;ay=f0.y+Math.sin(an)*d;}
      else{const an=rf()*6.283,d=Rt+25+rf()*half*0.95;ax=C[0]+Math.cos(an)*d;ay=C[1]+Math.sin(an)*d;}
      if(Math.abs(ax-cx)>cl||Math.abs(ay-cy)>cl)continue;
      const f={x:ax,y:ay,w:45+rf()*50,h:30+rf()*40,a:ga+(rf()<.25?Math.PI/2:0)+(rf()-.5)*0.15,c:COL[Math.floor(rf()*COL.length)]};
      const ps=rectPts(f);let ok=true;
      for(const p of ps){if(inWater(p)||inMount(p)||hullD(p)>-1&&hullD(p)<16||hullD(p)<=-1||roadD(p)<10){ok=false;break;}}
      if(ok)for(const o of fields){if(ps.some(p=>inRect(p,o,3))||rectPts(o).some(p=>inRect(p,f,3))){ok=false;break;}}
      if(ok)for(const b of bygg){if(b.typ!=="Jordbruk"&&inRect([b.x,b.y],f,8)){ok=false;break;}if(b.typ==="Jordbruk"&&inRect([b.x,b.y],f,-2)){ok=false;break;}}
      if(ok)fields.push(f);}}}
  // träd utanför staden (skogsdungar)
  const trees=[];
  {const fc=[];for(let k=0;k<10;k++)fc.push([cx+(rt()-.5)*cl*1.8,cy+(rt()-.5)*cl*1.8,30+rt()*45]);
   for(let t=0;t<900&&trees.length<300;t++){let x,y;if(rt()<0.72){const c0=fc[Math.floor(rt()*fc.length)],an=rt()*6.283,d=Math.abs((rt()+rt()+rt()-1.5))*c0[2]*1.6;x=c0[0]+Math.cos(an)*d;y=c0[1]+Math.sin(an)*d;}else{x=cx+(rt()-.5)*cl*2;y=cy+(rt()-.5)*cl*2;}
     const p=[x,y];if(Math.abs(x-cx)>cl||Math.abs(y-cy)>cl||inWater(p))continue;if(hull&&hullD(p)<30)continue;if(len(p,C)<RAD*1.05+30)continue;if(roadD(p)<9)continue;
     if(fields.some(f=>inRect(p,f,5)))continue;
     const r=4+rt()*4.5,kind=(inMount(p)?rt()<0.85:rt()<0.28)?"g":"l";trees.push({x,y,r,kind});}}
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}"><rect x="-1500" y="-1500" width="4000" height="4000" fill="${MEAD}"/>`;
  s+=`<defs><clipPath id="cp"><rect x="${cx-cl}" y="${cy-cl}" width="${cl*2}" height="${cl*2}"/></clipPath></defs><g clip-path="url(#cp)">`;
  if(berg)s+=`<polygon points="${poly2(band(dM,pM,mAt,0,ext))}" fill="#869c72" stroke="#5c6b50" stroke-width="2"/>`;
  for(const f of fields){let d="";for(let y=-f.h/2+1.6;y<f.h/2;y+=3.2)d+=`M${(-f.w/2).toFixed(1)} ${y.toFixed(1)}L${(f.w/2).toFixed(1)} ${y.toFixed(1)}`;
    s+=`<g transform="translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) rotate(${(f.a*180/Math.PI).toFixed(1)})"><rect x="${(-f.w/2).toFixed(1)}" y="${(-f.h/2).toFixed(1)}" width="${f.w.toFixed(1)}" height="${f.h.toFixed(1)}" fill="${f.c[0]}" stroke="#7c8a4a" stroke-width=".9"/><path d="${d}" stroke="${f.c[1]}" stroke-width=".9" fill="none"/></g>`;}
  for(const t of trees)s+=treeSvg(t.x,t.y,t.r,rt,t.kind);
  if(hull)s+=`<polygon points="${poly2(hull)}" fill="${GROUND}"/>`;
  if(vatten)s+=`<polygon points="${poly2(band(dW,pW,shoreAt,0,ext))}" fill="#779e8e" stroke="#4f6b60" stroke-width="2"/>`;
  // grönt och mark inne i staden
  const GARD="#d2e0a4",PARK="#b7d08a",townTrees=[],rg=mkRng(spec.namn+"|"+spec.seed+"|gr"+sfx);
  for(const v of verge)s+=`<polygon points="${poly2(v)}" fill="${GARD}" stroke="#b2c382" stroke-width=".5"/>`;
  lots.forEach((l,i)=>{if(used.has(i)||parkSet.has(i)||(hull&&!inPoly(l.m,hull)))return;s+=`<polygon points="${poly2(l.poly)}" fill="${GARD}" stroke="#b2c382" stroke-width=".5"/>`;
    const nt=l.area>100?(rg()<0.6?1+Math.floor(rg()*2):0):0;for(let k=0;k<nt;k++)townTrees.push([l.m[0]+(rg()-.5)*Math.sqrt(l.area)*0.5,l.m[1]+(rg()-.5)*Math.sqrt(l.area)*0.5,2.6+rg()*2]);});
  for(const y of yards){s+=`<polygon points="${poly2(y)}" fill="#c9d9a0" stroke="#8a9a60" stroke-width="0.6"/>`;
    const nt=1+Math.floor(polyArea(y)/160);for(let k=0;k<nt;k++){const u=0.2+rg()*0.6,v=0.2+rg()*0.6;townTrees.push([(1-v)*((1-u)*y[0][0]+u*y[1][0])+v*((1-u)*y[3][0]+u*y[2][0]),(1-v)*((1-u)*y[0][1]+u*y[1][1])+v*((1-u)*y[3][1]+u*y[2][1]),2.6+rg()*1.8]);}}
  for(const i of parkSet){const l=lots[i],p=l.poly,n=p.length;s+=`<polygon points="${poly2(p)}" fill="${PARK}" stroke="#8fae62" stroke-width=".8"/>`;
    const e0=[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2],k2=Math.floor(n/2),e1=[(p[k2][0]+p[(k2+1)%n][0])/2,(p[k2][1]+p[(k2+1)%n][1])/2],mid=[(e0[0]+e1[0])/2+(rg()-.5)*10,(e0[1]+e1[1])/2+(rg()-.5)*10];
    s+=`<path d="M${e0[0].toFixed(1)} ${e0[1].toFixed(1)}Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${e1[0].toFixed(1)} ${e1[1].toFixed(1)}" fill="none" stroke="#b9aa7c" stroke-width="3.4" stroke-linecap="round"/><path d="M${e0[0].toFixed(1)} ${e0[1].toFixed(1)}Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${e1[0].toFixed(1)} ${e1[1].toFixed(1)}" fill="none" stroke="#eadfb8" stroke-width="2.2" stroke-linecap="round"/>`;
    const nt=4+Math.floor(rg()*4);for(let k=0,tr=0;tr<nt&&k<40;k++){const q=[l.m[0]+(rg()-.5)*Math.sqrt(l.area)*1.1,l.m[1]+(rg()-.5)*Math.sqrt(l.area)*1.1];if(inPoly(q,p)&&dseg(q,e0,e1)>0&&len(q,mid)>5){townTrees.push([q[0],q[1],3+rg()*2.2]);tr++;}}}
  // vägar
  const rd=(a,w,col)=>`<polyline points="${poly2(a)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for(const wy of wayL)s+=rd(wy.a,wy.w+2,"#a8946a");
  for(const wy of wayL)s+=rd(wy.a,wy.w,"#dccfa9");
  // torg
  {const c0=[F(0,0),F(1,0),F(1,1),F(0,1)],du=hw(0)/CW,dv=hw(0)/CH,du2=hw(1)/CW,dv2=hw(1)/CH,pz=[[du,dv],[1-du2,dv],[1-du2,1-dv2],[du,1-dv2]].map(([a,b])=>bil(c0,a,b));
   s+=`<polygon points="${poly2(pz)}" fill="#cfc6b0" stroke="#8f8570" stroke-width="1"/>`;
   for(let i=0;i<5;i++)for(const v of [0.22,0.78]){const u=0.2+i*0.15,q=[bil(c0,u-0.03,v-0.025),bil(c0,u+0.03,v-0.025),bil(c0,u+0.03,v+0.025),bil(c0,u-0.03,v+0.025)];s+=`<polygon points="${poly2(q)}" fill="#c9a05a" stroke="#6f5a30" stroke-width=".6"/>`;}
   const mc=bil(c0,.5,.5);s+=`<circle cx="${mc[0].toFixed(1)}" cy="${mc[1].toFixed(1)}" r="3.4" fill="#8d9098" stroke="#4a4d54" stroke-width="1"/><circle cx="${mc[0].toFixed(1)}" cy="${mc[1].toFixed(1)}" r="1.8" fill="#779e8e"/>`;}
  for(const t of townTrees)s+=treeSvg(t[0],t[1],t[2],rg,"l");
  if(hull&&spec.mur!=="ingen"){const sten=spec.mur==="sten";const Lw=alongPoly(hull,0).L,st=4,N=Math.ceil(Lw/st),sm=[];
    for(let k=0;k<N;k++){const p=alongPoly(hull,k*st).p;sm.push({p,k:vatten&&dShore(p)<2.5});}
    const mkRuns=flag=>{const runs=[];let cur=[];for(let i=0;i<=N;i++){const q=sm[i%N];if(q.k===flag)cur.push(q.p);else{if(cur.length>1)runs.push(cur);cur=[];}}if(cur.length>1)runs.push(cur);return runs;};
    const strokeR=(runs,col,w,extra)=>runs.map(r=>`<polyline points="${poly2(r)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`).join("");
    const mur=mkRuns(false),kaj=mkRuns(true);
    s+=strokeR(mur,sten?"#4a4d54":"#4d3a22",sten?5.2:4,"")+strokeR(mur,sten?"#8d9098":"#8a6a3e",sten?3.2:2.4,sten?"":' stroke-dasharray="2 1.2"');
    s+=strokeR(kaj,sten?"#5a5d64":"#4d3a22",3.4,"")+strokeR(kaj,sten?"#a3a6ad":"#8a6a3e",1.8,"");}
  if(vatten&&ff>0.2){const tv=bygg.filter(b=>b.typ==="Fiske").map(b=>dot(rel([b.x,b.y]),pW));if(tv.length){
    const t0=Math.min(...tv)-12,t1=Math.max(...tv)+12,sk=Math.max(1,Math.sqrt(skala)),rh=mkRng(spec.namn+"|"+spec.seed+"|hamn"+sfx);
    const W=(t,o)=>[C[0]+dW[0]*o+pW[0]*t,C[1]+dW[1]*o+pW[1]*t];
    const ln=(pts,w,c,cap)=>`<polyline points="${poly2(pts)}" fill="none" stroke="${c}" stroke-width="${w.toFixed(1)}" stroke-linecap="${cap||"butt"}" stroke-linejoin="round"/>`;
    const quay=[];for(let t=t0;t<=t1;t+=8)quay.push(W(t,shoreAt(t)-2));
    s+=ln(quay,10,"#4a4d54")+ln(quay,7,"#b4b0a2");
    const nP=Math.min(5,Math.max(2,Math.round(1.5+sk)));
    for(let k=0;k<nP;k++){const t=t0+(t1-t0)*(k+0.5)/nP,L=44+Math.min(46,7*sk)+rh()*14,wid=11+Math.min(5,sk),a0=W(t,shoreAt(t)-6),b0=W(t+2,shoreAt(t)+L);
      s+=ln([a0,b0],wid+3,"#4a4d54")+ln([a0,b0],wid,"#c9bd98");
      for(const sd of [-1,1]){if(rh()<0.4)continue;const f=0.4+0.4*rh(),pc=[a0[0]+(b0[0]-a0[0])*f+pW[0]*sd*(wid/2+4),a0[1]+(b0[1]-a0[1])*f+pW[1]*sd*(wid/2+4)];
        const bt=[[-7.5,0],[-4,-2.6],[5,-2.6],[8,0],[5,2.6],[-4,2.6]].map(([x,y])=>[pc[0]+dW[0]*x+pW[0]*y,pc[1]+dW[1]*x+pW[1]*y]);s+=`<polygon points="${poly2(bt)}" fill="#8a6a3e" stroke="#4a3a22" stroke-width=".6"/>`;}}
    if(inv>=300){const te=t1+38,mole=[W(te,shoreAt(te)-4),W(te+8,shoreAt(te)+60+sk*6),W(te-40,shoreAt(te)+105+sk*6)];s+=ln(mole,14,"#4a4d54","round")+ln(mole,10,"#9a9da4","round");}}}
  for(const [bi,b] of bygg.entries()){s+=`<polygon points="${poly2(b.polygon.map(p=>[p[0]+0.45,p[1]+0.6]))}" fill="#5c5a48" pointer-events="none"/><polygon class="bh" data-i="${bi}" points="${poly2(b.polygon)}" fill="${FARG[b.typ]||"#e8b06a"}" stroke="#5c5a48" stroke-width="0.9"><title>${b.namn.replace(/^Helare/,"Hälare")} (${b.typ}, ${b.yta_per_vaning} m² × ${b.vaningar})</title></polygon>`;}
  const tw=(p,r,col)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${col}" stroke="#2f3238" stroke-width="1.6"/>`;
  for(const t of torn)s+=tw(t,spec.mur==="ingen"?5:8.5,spec.mur==="tra"?"#8a6a3e":"#8d9098");
  for(const g of (spec.utanPortar?[]:portar)){const nx=-g.d[1],ny=g.d[0];const kq=g.hamn?1.5:1,q=[[-9,-6],[9,-6],[9,6],[-9,6]].map(([a,b])=>[g.p[0]+g.d[0]*a*kq+nx*b*kq,g.p[1]+g.d[1]*a*kq+ny*b*kq]);
    s+=`<polygon points="${poly2(q)}" fill="#b8905a" stroke="#4a3a22" stroke-width="1.2"/>`;
    if(spec.mur!=="ingen"){s+=tw([g.p[0]+g.d[0]*13*kq,g.p[1]+g.d[1]*13*kq],6.5*kq,"#8d9098")+tw([g.p[0]-g.d[0]*13*kq,g.p[1]-g.d[1]*13*kq],6.5*kq,"#8d9098");}}
  s+=`</g></svg>`;
  const antal={};bygg.forEach(b=>antal[b.typ]=(antal[b.typ]||0)+1);
  return {svg:s,bygg,antal,FARG,poang,varn,info:{akrar:fields.length,borta,murLangd:hull?Math.round(alongPoly(hull,0).L):0,torn:torn.length,portar:portar.length,lotter:lots.length,vattenSamma:false,inv:inv,hus:hus}};
}
function genereraBast(spec){let best=null,ba=0,n=0;for(let att=0;att<14;att++){n=att+1;const r=generera(spec,att,true);if(!best||r.poang>best.poang){best=r;ba=att;}if(r.poang>=0.93)break;}const f=generera(spec,ba,false);f.forsok=n;return f;}
