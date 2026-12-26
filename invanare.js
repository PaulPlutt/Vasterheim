/* invanare.js – sparande, stabila hus-ID:n, anteckningar, genererade invånare (ras, 5e-stats, utseende, intressen).
   Återanvändbar för alla storstäder som ritas med storstad.html:
   sätt window.STADSNAMN före inladdning, ha sidans boxar (#bygg, #sparat …) och variablerna LAY, CITY, CACHE, V från kartkoden. */
const STADSNAMN=window.STADSNAMN||"stad";
// ===== SPARANDE, STABILA ID:N OCH ANTECKNINGAR =====
const GENVER="2026-12-20",LSK="vh_noter_"+STADSNAMN,SPEL=!!window.SPELARE;
let NOTER={},BIDS={},SELB=null,SYNT=null;
if(!SPEL)try{NOTER=JSON.parse(localStorage.getItem(LSK)||"{}")||{};}catch(e){NOTER={};}
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nu=()=>new Date().toISOString();
function synSt(t){const e=document.getElementById("syn");if(e)e.textContent=t||"";}
function lagra(){if(SPEL)return;try{localStorage.setItem(LSK,JSON.stringify(NOTER));}catch(e){synSt("Kunde inte spara i webbläsaren – använd Spara till fil!");}
  clearTimeout(SYNT);SYNT=setTimeout(skickaSynk,1500);}
// ID = stadsdel + husets läge (2 m-ruta). Samma stad och samma seed ger alltid samma ID.
function idLista(di){if(BIDS[di])return BIDS[di];const used=new Set(),d=LAY.D[di];
  return BIDS[di]=CACHE[di].bygg.map(b=>{const id0=d.id+":"+Math.round(b.x/2)+"_"+Math.round(b.y/2);let id=id0,k=0;while(used.has(id))id=id0+"."+(++k);used.add(id);return id;});}
const levande=()=>Object.values(NOTER).filter(n=>!n.raderad);
// Om generatorn ändrats så husen flyttat sig: hitta samma typ av hus inom 10 m och flytta anteckningen dit.
function omkoppla(di,tyst){const ids=idLista(di),B=CACHE[di].bygg,dn=LAY.D[di].id,have=new Set(ids);let ch=false;
  for(const n of Object.values(NOTER)){if(n.raderad||n.dist!==dn)continue;
    const hk=n.person?n.hus:n.id;
    if(have.has(hk)){if(n.vilse){n.vilse=false;ch=true;}continue;}
    let best=-1,bd=10;B.forEach((b,i)=>{if(b.typ!==n.typ)return;{const kn=NOTER[n.person?"P|"+ids[i]+"|"+n.nr:ids[i]];if(kn&&!kn.raderad)return;}const d=Math.hypot(b.x-n.x,b.y-n.y);if(d<bd){bd=d;best=i;}});
    if(best>=0){NOTER[n.id]={id:n.id,dist:n.dist,raderad:true,andrad:nu()};n.andrad=nu();if(n.person){n.hus=ids[best];n.id="P|"+n.hus+"|"+n.nr;}else n.id=ids[best];n.x=B[best].x;n.y=B[best].y;n.vilse=false;NOTER[n.id]=n;ch=true;}
    else if(!n.vilse){n.vilse=true;ch=true;}}
  if(ch&&!tyst){lagra();listaNoter();}return ch;}
function markera(){document.querySelectorAll("#det .dg").forEach(g=>{const di=+g.dataset.d;if(!CACHE[di])return;const ids=idLista(di);
  g.querySelectorAll(".bh").forEach(e=>{const n=NOTER[ids[+e.dataset.i]];e.classList.toggle("not",!SPEL&&!!(n&&!n.raderad));});});
  if(SELB){const g=document.querySelector(`#det .dg[data-d="${SELB.di}"] .bh[data-i="${SELB.i}"]`);if(g)g.classList.add("sel");}}
window.SELB_ID=()=>typeof SELB!=="undefined"&&SELB?SELB.id:null;
function valjBygg(di,i,el){if(!KLAR){try{allaStegSynk();}catch(e){console.error(e);}}const b=CACHE[di].bygg[i],id=idLista(di)[i],n=NOTER[id]&&!NOTER[id].raderad?NOTER[id]:null;SELB={di,i,id};if(SPEL)return spelarRuta(di,i,id,b);
  const box=document.getElementById("bygg");box.style.display="";{const vt=document.getElementById("valt");if(vt)vt.style.display="none";}
  box.innerHTML=`<button class="sec sm stg" id="b_stang" title="Stäng">✕</button><h3>${esc(n&&n.namn||husNamn(id))}</h3><small>${b.typ==="Gård"?esc(gardsTyp(id).namn)+" – säljer "+esc(varorText(gardsTyp(id).varor)):b.typ==="Övrigt"?"Offentlig byggnad":esc(b.typ)} · ${b.vaningar} vån · ${b.yta_per_vaning} m² per våning · ${esc(LAY.D[di].namn)}</small><br><button class="sec sm" id="b_hus">🏠 Zooma till huset på kartan</button>
  ${oppetHtml(b)}${window.VAROR?(b.typ==="Gård"?VAROR.gard(gardsTyp(id).varor,id,gardsTyp(id).yrke):VAROR.html(b,di,id)):""}
  <details${n?" open":""} style="margin-top:6px"><summary>Eget namn och anteckning</summary>
  <label><small>Eget namn${b.typ==="Bostad"||b.typ==="Gård"?" (bara du ser det)":" (spelarna ser det)"}</small><input type="text" id="b_namn" placeholder="${esc(NAMN[id]||b.namn)}"></label>
  <label><small>Boende / ägare</small><input type="text" id="b_boende"></label>
  <label><small>Anteckning (bara du ser den)</small><textarea id="b_notis"></textarea></label>
  <small id="b_id" style="user-select:all">ID: ${esc(id)}</small><br><button class="sec sm" id="b_bort">Ta bort anteckning</button></details>`;
  document.getElementById("b_stang").onclick=()=>{box.style.display="none";document.querySelectorAll(".bh.sel").forEach(x=>x.classList.remove("sel"));};
  {const bh=document.getElementById("b_hus");if(bh)bh.onclick=tillHuset;}
  {const vs=document.getElementById("vr_skala");if(vs)vs.onclick=()=>{VAROR.sattSkala();valjBygg(di,i);};}
  if(n){document.getElementById("b_namn").value=n.namn||"";document.getElementById("b_boende").value=n.boende||"";document.getElementById("b_notis").value=n.notis||"";}
  const ev=()=>{const v=k=>document.getElementById(k).value.trim();const namn=v("b_namn"),boende=v("b_boende"),notis=v("b_notis");
    const bb=CACHE[di].bygg[i];
    if(!namn&&!boende&&!notis){if(NOTER[id]&&!NOTER[id].raderad){NOTER[id].raderad=true;NOTER[id].andrad=nu();}}
    else NOTER[id]={id,dist:LAY.D[di].id,typ:bb.typ,x:bb.x,y:bb.y,namn,boende,notis,andrad:nu(),genver:GENVER};
    lagra();listaNoter();const e=document.querySelector(`#det .dg[data-d="${di}"] .bh[data-i="${i}"]`);if(e)e.classList.toggle("not",!!NOTER[id]&&!NOTER[id].raderad);};
  ["b_namn","b_boende","b_notis"].forEach(k=>document.getElementById(k).oninput=()=>{clearTimeout(valjBygg.t);valjBygg.t=setTimeout(ev,400);});
  document.getElementById("b_bort").onclick=()=>{["b_namn","b_boende","b_notis"].forEach(k=>document.getElementById(k).value="");ev();};
  try{visaBoende(di,i,id);}catch(e){console.error(e);}}
// ===== ÖPPETTIDER OCH SPELARENS HUSRUTA =====
function oppetHtml(b){return `<div class="opp" data-typ="${esc(b.typ)}" data-namn="${esc(b.namn)}">${oppetTxt(b.typ,b.namn)}</div>`;}
function oppetTxt(typ,namn){const K=window.KLOCKA,o=VH.oppet(typ,namn,K&&(d=>K.dagInfo(Math.max(1,K.S.dag+d))),K&&K.S.min);return o?`${o.nu?`<b class="${o.ar?"":"st"}">${o.nu}</b><br>`:""}<small>${o.vecka}</small>`:"";}
window.oppetUppd=()=>{const e=document.querySelector("#bygg .opp");if(!e)return;const t=oppetTxt(e.dataset.typ,e.dataset.namn);if(e._t!==t){e._t=t;e.innerHTML=t;}};
const offentlig=b=>b.typ!=="Bostad"&&b.typ!=="Gård",slag=b=>b.typ==="Övrigt"?"Offentlig byggnad":b.typ==="Religiös"?"Tempel":b.typ;
function spelarRuta(di,i,id,b){const box=document.getElementById("bygg"),off=offentlig(b);box.style.display="";{const vt=document.getElementById("valt");if(vt)vt.style.display="none";}
  let v="";if(window.VAROR)v=b.typ==="Gård"?VAROR.gard(gardsTyp(id).varor,id,gardsTyp(id).yrke):off?VAROR.html(b,di,id):"";
  box.innerHTML=`<button class="sec sm stg" id="b_stang" title="Stäng">✕</button><h3>${off?esc(husNamn(id)):b.typ}</h3><small>${off?esc(slag(b))+" · ":""}${esc(LAY.D[di].namn)}</small>${off?oppetHtml(b):""}${v}`;
  {const vs=document.getElementById("vr_skala");if(vs)vs.remove();}
  document.getElementById("b_stang").onclick=()=>{box.style.display="none";SELB=null;document.querySelectorAll(".bh.sel").forEach(x=>x.classList.remove("sel"));};}
let HUSL=null;
function listaHus(el,q){if(q.length<2){el.innerHTML="";return;}if(!KLAR){el.innerHTML="<small>Staden förbereds, träffarna visas strax.</small>";byggReg(listaNoter);return;}
  if(!HUSL){HUSL=[];LAY.D.forEach((d,di)=>CACHE[di].bygg.forEach((b,i)=>{if(offentlig(b))HUSL.push({b,d,id:idLista(di)[i]});}));}
  const T=HUSL.map(h=>[husNamn(h.id),h]).filter(([n,h])=>(n+" "+slag(h.b)+" "+h.b.namn+" "+h.d.namn).toLowerCase().includes(q)).sort((a,b)=>a[0].localeCompare(b[0],"sv")),R=T.slice(0,40);
  el.innerHTML=R.length?R.map(([n,h],k)=>`<div class="nl" data-k="${k}"><div class="t"><b>${esc(n)}</b><small>${esc(slag(h.b))} · ${esc(h.d.namn)}</small></div></div>`).join("")+(T.length>40?`<small>Visar 40 av ${T.length}. Skriv mer för att begränsa.</small>`:""):"<small>Inga träffar.</small>";
  el.querySelectorAll(".nl").forEach(r=>r.onclick=()=>{const h=R[+r.dataset.k][1];gaTill({dist:h.d.id,x:h.b.x,y:h.b.y,id:h.id});});}
if(SPEL){document.getElementById("sok").placeholder="Butik, värdshus eller tempel…";document.getElementById("sokrub").textContent="Sök i staden";}
function listaNoter(){if(SPEL)return listaHus(document.getElementById("nlista"),document.getElementById("sok").value.trim().toLowerCase());const el=document.getElementById("nlista");if(!el)return;const q=document.getElementById("sok").value.trim().toLowerCase();
  const L=levande().filter(n=>!q||[n.namn,n.boende,n.notis,n.yrke,n.typ,n.dist].join(" ").toLowerCase().includes(q)).sort((a,b)=>(a.namn||a.boende||"").localeCompare(b.namn||b.boende||"","sv"));
  el.innerHTML=L.length?L.map(n=>`<div class="nl" data-id="${esc(n.id)}"><div class="t"><b>${esc(n.namn||n.boende||n.typ)}</b>${n.vilse?' <span style="color:#e0a070">⚠ hittar inte huset</span>':""}<small>${esc([n.person?"person":"",n.yrke,n.boende,n.notis].filter(Boolean).join(" · ")||n.typ)}</small></div></div>`).join(""):`<small>${levande().length?"Inga träffar.":""}</small>`;
  let rr=[];if(q.length>=2&&REG){rr=REG.filter(p=>p.s.includes(q)).slice(0,40);el.insertAdjacentHTML("beforeend",`<div style="padding:5px 0;border-top:1px solid #4a4740"><small>Invånare (${REG.filter(p=>p.s.includes(q)).length} träffar${rr.length>=40?", visar 40":""})</small></div>`+rr.map((p,k)=>`<div class="nl rg" data-k="${k}"><div class="t"><b>${esc(p.namn)}</b>, ${p.alder} år<small>${esc(p.yrke)} · ${esc(p.roll)}</small></div></div>`).join(""));}
  else if(q.length>=2&&!REG){el.insertAdjacentHTML("beforeend",`<br><small>Invånarna laddas, träffarna visas strax.</small>`);byggReg();}
  el.querySelectorAll(".nl:not(.rg)").forEach(r=>r.onclick=()=>gaTill(NOTER[r.dataset.id]));el.querySelectorAll(".nl.rg").forEach(r=>r.onclick=()=>gaTillPers(rr[+r.dataset.k]));}
function gaTill(n){if(!n)return;const di=LAY.D.findIndex(d=>d.id===n.dist);if(di<0)return;
  V=[n.x-75,n.y-65.6,150,131.2];ap();lodNu();let t=0;const iv=setInterval(()=>{t++;
    if(CACHE[di]&&!BUSY){const ids=idLista(di),i=ids.indexOf(n.person?n.hus:n.id);const e=i>=0&&document.querySelector(`#det .dg[data-d="${di}"] .bh[data-i="${i}"]`);
      if(e){clearInterval(iv);document.querySelectorAll(".bh.sel").forEach(x=>x.classList.remove("sel"));e.classList.add("sel");valj(di);valjBygg(di,i,e);if(n.person){const dd=document.querySelector(`#bygg details.pers[data-nr="${n.nr}"]`);if(dd){dd.open=true;dd.scrollIntoView({block:"nearest"});}}}
      else if(t>4){clearInterval(iv);synSt("Hittar inte huset – generatorn kan ha ändrats.");}}
    if(t>60)clearInterval(iv);},150);}
document.getElementById("sok").oninput=listaNoter;
// ---- sammanslagning (nyast vinner) ----
function slaIhop(inn){let n=0;for(const x of Object.values(inn||{})){if(!x||!x.id)continue;const a=NOTER[x.id];if(!a||(x.andrad||"")>(a.andrad||"")){NOTER[x.id]=x;n++;}}return n;}
function sparaLokalt(){if(SPEL)return;try{localStorage.setItem(LSK,JSON.stringify(NOTER));}catch(e){synSt("Kunde inte spara i webbläsaren – använd Spara till fil!");}}
function efterIhop(skicka){let ch=false;Object.keys(CACHE).forEach(i=>{if(omkoppla(+i,true))ch=true;});if(ch||skicka)lagra();else sparaLokalt();listaNoter();markera();}
// ---- fil ----
document.getElementById("exp").onclick=()=>{const blob=new Blob([JSON.stringify({stad:STADSNAMN,genver:GENVER,stil:(window.GRIDSTIL||new URLSearchParams(location.search).get('stil')||'plan'),noter:NOTER},null,1)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="Sastron-anteckningar.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);synSt("Filen sparad.");};
document.getElementById("imp").onclick=()=>document.getElementById("impf").click();
document.getElementById("impf").onchange=ev=>{const f=ev.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);const n=slaIhop(j.noter||j);efterIhop(true);synSt(n+" anteckningar inlästa"+(j.genver&&j.genver!==GENVER?" (filen är från en annan version – husen matchas på läge)":"")+".");}catch(e){synSt("Kunde inte läsa filen: "+e.message);}};r.readAsText(f);ev.target.value="";};
// ---- delad synk (Google Apps Script, se Code.gs) ----
async function hamtaSynk(){try{const j=await VH.hamta("stad="+encodeURIComponent(STADSNAMN));if(SPEL){NOTER=j.noter||{};Object.keys(CACHE).forEach(i=>omkoppla(+i,true));return;}
  const n=slaIhop(j.noter);if(n)efterIhop();synSt(n?n+" nya/ändrade hämtade.":"");}catch(e){if(!SPEL)synSt("Kunde inte hämta: "+(e.nat?"ingen kontakt":e.message));}}
async function skickaSynk(){try{synSt("Sparar…");const j=await VH.skicka({stad:STADSNAMN,noter:NOTER});if(j.noter&&slaIhop(j.noter))efterIhop();synSt("Sparat "+new Date().toLocaleTimeString("sv-SE",{hour:"2-digit",minute:"2-digit"}));}catch(e){synSt("⚠ Inte sparat i kalkylarket: "+(e.nat?"ingen kontakt":e.message));}}
window.addEventListener("load",()=>{listaNoter();hamtaSynk();setTimeout(()=>{try{byggReg();}catch(e){console.error(e);}},2500);});
setInterval(()=>{if(!document.hidden)hamtaSynk();},60000);
// ===== INVÅNARE: skapas av husets ID, alltid samma människor =====
const NM_K=["Greta","Maren","Sigrid","Ingrid","Astrid","Elsa","Brita","Karin","Signe","Tora","Ylva","Dagny","Embla","Liv","Hedda","Runa","Frida","Ragna","Solveig","Alma","Vilda","Nanna","Lisbet","Ebba","Märta","Idun","Thyra","Gunhild","Rakel","Vera","Livia","Lucia","Cassia","Valeria","Octavia","Aurelia","Seraphina","Calpurnia","Junia","Marcella","Agneta","Birgit","Cecilia","Disa","Eira","Freja","Gerda","Helga","Inga","Jorun","Kajsa","Lena","Malin","Nora","Olga","Pia","Randi","Sunniva","Tilda","Ulrika","Vendela","Wilma","Åsa","Anneli","Bodil","Clara","Dorotea","Elin","Fanny","Gudrun","Hilda","Iris","Johanna","Katla","Lovisa","Mimmi","Nilla","Ottilia","Pernilla","Ronja","Sofia","Tyra","Unn","Viveka","Yrsa","Agda","Beda","Emelie","Gunvor","Hanna","Ida","Jonna","Klara","Linnea","Moa","Nelly","Rut"];
const NM_M=["Olle","Anders","Erik","Gustav","Halvar","Ivar","Jon","Knut","Lars","Mats","Nils","Orm","Per","Rolf","Sven","Tore","Ulf","Vidar","Arvid","Bjarn","Dag","Einar","Folke","Gunnar","Harald","Isak","Kettil","Leif","Magnus","Oskar","Stig","Torvald","Ragnar","Albin","Marcus","Lucan","Cassian","Valerian","Octavius","Tiberon","Aurelian","Severin","Anund","Bertil","Cornelius","Dan","Eskil","Fredrik","Göran","Hjalmar","Ingvar","Jens","Kjell","Ludvig","Melker","Nikolaus","Olof","Peder","Roar","Sigvard","Tage","Ulrik","Valdemar","Wilhelm","Yngve","Åke","Arne","Bror","Carl","David","Emil","Fabian","Gösta","Henrik","Immanuel","Johan","Kasper","Lennart","Mikael","Natanael","Osvald","Pontus","Rurik","Simon","Thorsten","Uno","Viktor","Alvar","Boris","Dagfinn","Elof","Gideon","Hugo","Jarl","Konrad","Lorentz","Mårten","Rasmus","Sixten","Tobias"];
const NM_LAT_K=new Set(["Livia","Lucia","Cassia","Valeria","Octavia","Aurelia","Seraphina","Calpurnia","Junia","Marcella"]);
const NM_LAT_M=new Set(["Marcus","Lucan","Cassian","Valerian","Octavius","Tiberon","Aurelian","Severin"]);
const EF_A=["Sten","Björk","Ek","Lind","Hög","Ström","Dal","Berg","Ro","Hammar","Holm","Fors","Ask","Vik","Skog","Nord","Väster","Gran","Kron","Vall","Glim","Torp","Järn","Kol","Salt","Mjöl","Tall","Ulv","Korp","Räv","Mård","Lax","Hök","Örn","Svan","Falk","Bock","Rönn","Asp","Fur","Alm","Oxel","Hassel","Brand","Eld","Frost","Snö","Mos","Gul","Röd","Svart","Vit","Grön","Silver","Guld","Koppar","Tenn","Klint","Mörk"];
const EF_B=["berg","ström","dal","lund","holm","vik","gren","hammar","kvist","ryd","mark","gård","näs","fors","sten","by","backe","vall","lid","rud","tuna","stad","hed","ånge","sjö","ö","tjärn"];
const EF_L=["Corvin","Valerian","Aurelius","Maximin","Severan","Tiberian","Lucenti","Octavian","Pallas","Fabrian","Cassius","Marcellin","Arkadian","Domitian","Livian","Aemilian","Brutian","Claudian","Decimian","Flavian","Gaian","Hadrian","Iulian","Justin","Lepidan","Nerian","Pontian","Quirian","Rufian","Sabian","Trajan","Ulpian","Varian"];
const UTS_H=["svart hår","mörkbrunt hår","ljusbrunt hår","rödbrunt hår","rött hår","blont hår","askblont hår","grått hår","vitt hår","skallig"];
const UTS_O=["bruna ögon","mörka ögon","gröna ögon","blågrå ögon","ljusblå ögon","gråa ögon","hasselbruna ögon"];
const UTS_B=["lång och smal","kort och satt","bredaxlad","spenslig","kraftig","senig","rundnätt","knotig","medellång och vanlig"];
const UTS_S=["ärr över ena ögonbrynet","saknar en tand framtill","kraftig näsa","fräknar","krokig näsa","skrattrynkor","stor födelsemärke på halsen","sliten, valkig hud på händerna","haltar lätt","talar högt och snabbt","viskar nästan när hen pratar","ser alltid trött ut","vackert rakat och välvårdat","luktar av sitt yrke","fläckiga kläder","ovanligt rena kläder","tuggar på ett strå","kliar sig ständigt i skägget","bär en tydligt ärvd ring","har en gammal brännskada på underarmen"];
const DRAG=["vänlig och pratsam","misstänksam mot främlingar","skrytsam","blyg","argsint","nyfiken","gudfruktig","girig","generös","skvallrig","lugn och eftertänksam","retsam","orolig av sig","stolt","glad och skämtsam","tystlåten","sparsam","skuldtyngd","listig","ärlig in i det sista"];
const KROK=["är skyldig pengar till fel person","har sett något misstänkt vid hamnen/kajen","hyser en flykting i källaren","förfalskar sin släkts papper","älskar någon i ett annat kvarter","dricker mer än folk vet","har ett barn ingen känner till","sparar på en liten skatt under golvet","blir utpressad av en tulltjänsteman","hör hemligt röster på natten","tillhör ett förbjudet sällskap","drömmer om att lämna staden","bär på en gammal släktfejd","har blivit ovän med grannen","vet var en försvunnen person finns","skvallrar för stadsvakten","tjuvhandlar med varor från lagren","har ärvt en egendom hen inte kan bevisa","är trött på skatten och viskar om uppror","saknar en anhörig som försvann för länge sedan"];
const YRKE_TAB={lant:[["lantarbetare",6],["åkerarbetare",4],["herde",2]],palats:[["tjänare",4],["köksbiträde",3],["skrivare",3],["palatsvakt",3],["skatteräknare",2],["trädgårdsmästare",1],["stalldräng",2],["kammartjänare",1]],
 katedral:[["tempeltjänare",4],["kopist",3],["klockare",1],["vaktmästare",2],["almosutdelare",1],["kökshjälp",3],["gravgrävare",1],["ljusdragare",2]],
 adel:[["tjänare",5],["kammarpiga",3],["kusk",2],["kock",2],["trädgårdsmästare",2],["stalldräng",2],["hovmästare",1],["portvakt",1]],
 garnison:[["soldat",8],["vapensmed",2],["stalldräng",2],["kökskarl",2],["trumslagare",1],["sergeant",1],["pilmakare",1],["trossknekt",2]],
 akademi:[["student",5],["kopist",2],["bibliotekarie",1],["instrumentmakare",2],["laboratorieassistent",2],["lärare",2],["bokbindare",1],["pappersmakare",1]],
 marknad:[["handelsbiträde",5],["kryddhandlare",1],["lastare",3],["bokhållare",2],["torgförsäljare",4],["kassör",1],["kurir",1],["packare",2]],
 borgare:[["hantverkare",3],["handlare",2],["skrivare",2],["tvätterska",2],["bärare",2],["nattväktare",1],["sömmerska",2],["gesäll",3]],
 hantverk:[["garvare",3],["bryggeriarbetare",3],["smed",2],["vävare",2],["färgare",2],["repslagare",1],["dagsverkare",4],["tunnbindare",1]],
 hamn:[["fiskare",6],["hamnarbetare",5],["sjöman",3],["båtbyggare",1],["nätknytare",2],["tullvakt",1],["lastare",3],["fiskrensare",2]],
 kakstad:[["dagsverkare",6],["bärare",2],["tvätterska",3],["sophämtare",2],["daglönare",3],["tiggare",2],["marknadsbud",1],["trasplockare",2]]};
const YRKE_HUS={"Gård":"bonde","Bageri":"bagare","Slaktare":"slaktare","Smedja":"smed","Snickare":"snickare","Tunnbindare":"tunnbindare","Skomakare":"skomakare","Vävare":"vävare","Garvare":"garvare","Repslagare":"repslagare","Bryggeri":"bryggare","Skräddare":"skräddare","Bokhandel":"bokhandlare","Apotek":"apotekare","Guldsmed":"guldsmed","Tvätteri":"tvättare","Kryddhandel":"kryddhandlare","Handelsbod":"handelsman","Helare":"hälare","Krogen":"krögare","Värdshuset":"värdshusvärd","Kapell":"präst","Rådhus":"ämbetsman","Kvarterskansli":"ämbetsman","Vaktstuga":"vaktsoldat","Hamnkontor":"hamnkontorist","Tullhus":"tulltjänsteman","Sjömanshem":"föreståndare","Fraktbolag":"fraktkarl","Lager":"lagerförvaltare","Packhus":"lagerförvaltare"};
const YRKE_EXTRA=[["butiksbiträde",4],["skänkpiga",1],["kökspiga",1],["bryggeriarbetare",1],["bagarlärling",1],["smedsgesäll",1],["verkstadsarbetare",2],["packare",1],["tjänare",1]];
function viktat(R,tab){let t=0;tab.forEach(x=>t+=x[1]);let r=R()*t;for(const x of tab){if((r-=x[1])<0)return x[0];}return tab[0][0];}
const val=(R,a)=>a[Math.floor(R()*a.length)];
const HUSSTORLEK=[[1,10],[2,19],[3,21],[4,19],[5,14],[6,9],[7,5],[8,3]];
function hushallsStorlek(R,b,dt){const typ=b.typ;
  if(typ==="Bostad"){let n=+viktat(R,HUSSTORLEK.map(x=>[x[0],x[1]]));if(dt==="kakstad")n+=Math.floor(R()*3);if(dt==="adel")n=2+Math.floor(R()*4)+2+Math.floor(R()*3);if(dt==="palats")n=Math.max(2,n);
    const cap=Math.max(2,Math.round(b.yta_per_vaning*b.vaningar/16)*(dt==="kakstad"?2:1));return Math.min(n,Math.max(cap,dt==="adel"?9:cap));}
  if(typ==="Gård")return 6+Math.floor(R()*8);
  if(typ==="Handel"||typ==="Hantverk")return R()<.5?0:2+Math.floor(R()*4);
  if(typ==="Taverna"||typ==="Värdshus")return 3+Math.floor(R()*3);
  if(typ==="Vakt")return 4+Math.floor(R()*3);
  if(typ==="Religiös")return 3+Math.floor(R()*3);
  if(typ==="Stadshus")return 2+Math.floor(R()*3);
  if(typ==="Lager")return R()<0.55?0:1+Math.floor(R()*2);
  if(typ==="Övrigt")return 1+Math.floor(R()*3);
  return 0;}
const GARDSTYP=[["kobonde","Mjölkgård",["mjölk","smör","ost","kött"],5],["grönsaksbonde","Grönsaksgård",["kål","lök","rotfrukter","grönsaker"],4],["hästbonde","Hästgård",["hästar","hö","havre"],2],["fårbonde","Fårgård",["ull","lamm","fårost"],3],["spannmålsbonde","Spannmålsgård",["säd","mjöl","halm"],6],["grisbonde","Grisgård",["fläsk","korv","grisar"],2],["fjäderfäbonde","Hönsgård",["ägg","höns","gäss"],3],["biodlare","Bigård",["honung","vax"],1],["fruktodlare","Fruktgård",["äpplen","päron","bär"],2],["skogsbonde","Skogsgård",["ved","kol","timmer"],2]];
function gardsTyp(id){let h=0;const q=String(id)+"|gt";for(let i=0;i<q.length;i++)h=(h*31+q.charCodeAt(i))>>>0;h=(h^(h>>>13))>>>0;h=Math.imul(h,0x5bd1e995)>>>0;let t=0;GARDSTYP.forEach(g=>t+=g[3]);let r=(h%1000)/1000*t;for(const g of GARDSTYP){if((r-=g[3])<0)return{yrke:g[0],namn:g[1],varor:g[2]};}return{yrke:"spannmålsbonde",namn:"Spannmålsgård",varor:["säd","mjöl","halm"]};}
function varorText(v){return v.length<2?v.join(""):v.slice(0,-1).join(", ")+" och "+v[v.length-1];}
function skapaHushall(di,i,id){const b=CACHE[di].bygg[i],dt=LAY.D[di].typ,R=mkRng(CITY.namn+"|inv|"+id),N=hushallsStorlek(R,b,dt),PAL=dt==="palats"&&/^(Kejsarpalats|Östra flygeln|Västra flygeln|Slottskyrka)/.test(b.namn);if(!N&&!PAL)return[];
  const erk=dt==="palats"||dt==="adel"||dt==="katedral"||dt==="akademi",jobbTab=YRKE_TAB[dt]||YRKE_TAB.borgare;
  const nyckel=Object.keys(YRKE_HUS).find(k=>b.namn.indexOf(k)===0),yrkeHus=nyckel?YRKE_HUS[nyckel]:null;
  const drivs=["Gård","Handel","Hantverk","Taverna","Värdshus","Vakt","Religiös","Stadshus","Lager","Övrigt"].includes(b.typ);
  const ef=erk&&R()<.55?val(R,EF_L):val(R,EF_A)+val(R,EF_B),P=[];
  const namn=(k)=>{const lat=erk?R()<.55:R()<.15;const L=k?NM_K:NM_M,Ls=k?NM_LAT_K:NM_LAT_M;let f;for(let t=0;t<9;t++){f=val(R,L);if(Ls.has(f)===lat)break;}return f;};
  const unik=k=>{let f;for(let t=0;t<12;t++){f=namn(k);if(!P.some(q=>q.fornamn===f))break;}return f;};
  const mk=(roll,alder,kon,yrke)=>{const k=kon==="k";const o={nr:P.length,roll,alder,kon,fornamn:unik(k),efternamn:ef,yrke,hår:val(R,UTS_H),ögon:val(R,UTS_O),kropp:val(R,UTS_B),sarkdrag:val(R,UTS_S),drag:val(R,DRAG),krok:val(R,KROK)};if(alder>60)o.hår=R()<.7?val(R,["grått hår","vitt hår","skallig"]):o.hår;P.push(o);return o;};
  const jobb=()=>dt!=="lant"&&R()<.2?viktat(R,YRKE_EXTRA):viktat(R,jobbTab);
  if(PAL){const dyn0=val(R,EF_L),k2=()=>R()<.5?"k":"m",fl=(a,c)=>a+Math.floor(R()*c);
    const add=(roll,al,kon,yr,fam,v)=>{const o=mk(roll,al,kon,yr);o.efternamn=fam===1?dyn0:fam===2?val(R,EF_L):val(R,EF_A)+val(R,EF_B);if(v)o.vip=true;return o;};
    const n=(k,al,kon,yr,fam,v)=>{for(let q=0;q<k;q++)add("anställd",al+Math.floor(R()*20),kon||k2(),yr,fam||0,v);};
    if(/^Kejsarpalats/.test(b.namn)){
      add("husfar",fl(50,9),"m","kejsare",1,1);add("maka",fl(44,8),"k","kejsarinna",1,1);
      let kk=k2();add("barn",fl(24,5),kk,kk==="m"?"kronprins":"kronprinsessa",1,1);
      kk=k2();add("barn",fl(15,4),kk,kk==="m"?"prins":"prinsessa",1,1);
      add("barn",fl(6,5),k2(),"kejserligt barn",1,1);
      add("äldre släkting",fl(72,10),"k","änkekejsarinna",1,1);
      add("hovfolk",fl(48,12),"m","hovmarskalk",2,1);add("hovfolk",fl(40,15),k2(),"kejserlig livläkare",2,1);
      n(2,22,"m","kammartjänare");n(3,18,"k","kammarpiga");n(2,25,null,"kock");n(4,18,null,"tjänare");n(6,20,"m","livgardist");}
    else if(/^Östra flygeln/.test(b.namn)){
      add("hovfolk",fl(52,10),"m","rikskansler",2,1);add("hovfolk",fl(50,10),"m","riksmarskalk",2,1);add("hovfolk",fl(45,12),k2(),"kejserlig skattmästare",2,1);
      add("hovfolk",fl(55,12),"m","överhovpräst",2,1);
      for(let q=0;q<4;q++)add("hovfolk",fl(24,30),"k","hovdam",2);
      for(let q=0;q<4;q++)add("hovfolk",fl(24,30),"m","hovman",2);
      add("hovfolk",fl(30,25),k2(),"hovnarr",3);
      n(4,18,null,"tjänare");n(2,20,"k","kammarpiga");n(3,20,"m","livgardist");}
    else if(/^Västra flygeln/.test(b.namn)){
      add("hovfolk",fl(40,15),"m","hovmästare",2);
      n(6,18,null,"tjänare");n(3,22,null,"kock");n(3,18,"m","stalldräng");n(2,30,"m","trädgårdsmästare");n(3,18,"k","köksbiträde");n(4,20,"m","livgardist");n(2,20,"k","kammarpiga");}
    else{add("husfar",fl(45,20),R()<.5?"m":"k","hovpräst",2,1);n(2,18,null,"tempelhjälpare");n(1,30,null,"klockare");}
    return P;}
  const huvAlder=20+Math.floor(R()*42),huvKon=R()<.5?"k":"m",ipar=N>=2&&R()<.72;
  const huvYrke=b.typ==="Gård"?gardsTyp(id).yrke:drivs&&yrkeHus?yrkeHus:(b.typ==="Bostad"||!yrkeHus?jobb():yrkeHus);
  mk(huvKon==="k"?"husmor":"husfar",huvAlder,huvKon,b.typ==="Vakt"?"vaktsergeant":b.typ==="Religiös"?"präst":huvYrke);
  let yngst=huvAlder;
  if(ipar){const a=Math.max(18,huvAlder+Math.floor((R()-.5)*10));yngst=Math.min(huvAlder,a);const y=b.typ==="Gård"?gardsTyp(id).yrke:drivs?(R()<.6?"hjälper till i "+b.namn.replace(/ \d+$/,"").toLowerCase():jobb()):(huvKon==="m"&&R()<.4?"sköter hemmet":jobb());mk(huvKon==="k"?"make":"maka",a,huvKon==="k"?"m":"k",b.typ==="Religiös"?"tempelhjälpare":y);}
  const barnMax=yngst-18;let tries=0;
  while(P.length<N&&tries++<30){const r=R();
    if(barnMax>=0&&r<.62){const a=Math.floor(R()*Math.min(30,barnMax+1)),k=R()<.5?"k":"m";mk("barn",a,k,a<7?"barn":a<13?(dt==="akademi"||dt==="katedral"?"skolbarn":"barn"):a<16?(b.typ==="Gård"?"springpojke/springflicka":yrkeHus&&drivs?"lärling hos familjen":"springpojke/springflicka"):(b.typ==="Gård"?"lantarbetare":drivs&&yrkeHus?"gesäll hos familjen":jobb()));}
    else if(r<.74&&!P.some(p=>p.roll==="äldre släkting")&&N>=3){const a=62+Math.floor(R()*24);mk("äldre släkting",a,R()<.5?"k":"m","pensionär");}
    else if(dt==="adel"||dt==="palats"){mk("anställd",18+Math.floor(R()*35),R()<.5?"k":"m",val(R,["tjänare","kammarpiga","kock","stalldräng","kusk"]));P[P.length-1].efternamn=val(R,EF_A)+val(R,EF_B);}
    else if(b.typ==="Handel"||b.typ==="Hantverk"){mk("lärling",14+Math.floor(R()*5),R()<.5?"k":"m","lärling i "+b.namn.replace(/ \d+$/,"").toLowerCase());P[P.length-1].efternamn=val(R,EF_A)+val(R,EF_B);}
    else if(b.typ==="Vakt"){mk("vaktsoldat",20+Math.floor(R()*25),R()<.8?"m":"k","vaktsoldat");P[P.length-1].efternamn=val(R,EF_A)+val(R,EF_B);}
    else if(b.typ==="Religiös"){mk("tempeltjänare",16+Math.floor(R()*40),R()<.5?"m":"k",val(R,["präst","novis","tempelhjälpare","klockare"]));P[P.length-1].efternamn="";}
    else{mk("inneboende",18+Math.floor(R()*30),R()<.5?"k":"m",jobb());P[P.length-1].efternamn=val(R,EF_A)+val(R,EF_B);}}
  P.forEach(p=>{if(p.alder>=66&&p.yrke!=="pensionär"&&R()<.55&&!drivs)p.yrke="pensionär, förr "+p.yrke;});
  return P;}

// ===== SLÄKT: hushåll i hela staden binds ihop i små klaner (1 rot + 1–3 släktingar), oavsett var de bor =====
let KL=null,IDX={};
function klan(){return klanStad();}
function klanStad(){if(KL)return KL;const R=mkRng(CITY.namn+"|klan|stad"),ok=[],perD=LAY.D.map(()=>[]),K={};
  LAY.D.forEach((d,di)=>{skapa(di);const ids=idLista(di),B=CACHE[di].bygg;B.forEach((b,i)=>{IDX[ids[i]]={d:di,i};
    if(["Bostad","Handel","Hantverk","Gård"].includes(b.typ)&&hushallsStorlek(mkRng(CITY.namn+"|inv|"+ids[i]),b,d.typ)>0){ok.push(ids[i]);perD[di].push(ids[i]);}});});
  const used=new Set(),ord=ok.slice();for(let q=ord.length-1;q>0;q--){const j=Math.floor(R()*(q+1));[ord[q],ord[j]]=[ord[j],ord[q]];}
  for(const r of ord){if(used.has(r)||R()>.2)continue;const k=1+Math.floor(R()*3),pick=[],rd=IDX[r].d;used.add(r);
    for(let t=0;t<k;t++){for(let f=0;f<15;f++){const pool=R()<.4&&perD[rd].length>1?perD[rd]:ok,c=pool[Math.floor(R()*pool.length)];if(!used.has(c)){used.add(c);pick.push(c);break;}}}
    if(!pick.length){used.delete(r);continue;}
    K[r]={root:r,members:pick};pick.forEach(c=>K[c]={root:r});}
  return KL=K;}
const huvud=H=>H.find(p=>p.roll==="husfar"||p.roll==="husmor")||H[0];
function relTyp(R,M){const d=R.alder-M.alder;if(Math.abs(d)<=12)return"syskon";if(d>=18&&d<=48)return"barn";if(d<=-18&&d>=-48)return"förälder";return"kusin";}
// typ = vad M är i förhållande till R ("barn" = M är barn till R)
function koppla(di,id,rid,H){const ri=IDX[rid],HR=hushall(ri.d,ri.i),R=huvud(HR),M=huvud(H);if(!R||!M)return;const typ=relTyp(R,M);H.klan={root:rid,typ};
  if(R.kon==="m"&&M.kon==="m"){H.forEach(p=>{if(["husfar","husmor","make","maka","barn"].includes(p.roll))p.efternamn=R.efternamn;});}
  else if(R.kon==="m"&&M.kon==="k"&&(typ==="barn"||typ==="syskon"))M.fodd=R.efternamn;}
function relOrd(typ,kon,vy){
  const t=vy?typ:({"barn":"förälder","förälder":"barn"}[typ]||typ);
  if(t==="syskon")return kon==="k"?"syster":"bror";if(t==="barn")return kon==="k"?"dotter":"son";if(t==="förälder")return kon==="k"?"mor":"far";return "kusin";}
function slaktLista(di,i,id){const KK=klanStad(),K=KK[id];if(!K)return[];const ut=[];
  const post=(hid,rel)=>{const x=IDX[hid],H=hushall(x.d,x.i),p=huvud(H),o=persOvr(hid,p.nr),b=CACHE[x.d].bygg[x.i];ut.push({rel,namn:persNamn(p,o),alder:visaAlder(p,o),hus:hid,nr:p.nr,dist:LAY.D[x.d].id,x:b.x,y:b.y,hn:husNamn(hid),stad:LAY.D[x.d].namn});};
  if(K.root===id){const R=huvud(hushall(di,i));(K.members||[]).forEach(mid=>{const x=IDX[mid],H=hushall(x.d,x.i),M=huvud(H),typ=H.klan?H.klan.typ:relTyp(R,M);
      post(mid,relOrd(typ,M.kon,true));if(R.kon==="k"&&M.kon==="m"&&(typ==="syskon"||typ==="förälder")&&!R.fodd)R.fodd=M.efternamn;});}
  else{const H=hushall(di,i),typ=H.klan.typ,x=IDX[K.root],R=huvud(hushall(x.d,x.i));post(K.root,relOrd(typ,R.kon,false));
    (KK[K.root].members||[]).filter(m=>m!==id).forEach(mid=>post(mid,"släkting"));}
  return ut;}
const HUSH={};
function nollstallInv(){NAMN={};KL=null;IDX={};KLAR=false;ARBKLAR=false;ARB={};for(const k in HUSH)delete HUSH[k];}

function hushall(di,i){const id=idLista(di)[i];if(HUSH[id])return HUSH[id];const H=fullHushall(di,i,id,skapaHushall(di,i,id));HUSH[id]=H;const k=klanStad()[id];if(k&&k.root!==id)koppla(di,id,k.root,H);return H;}
function persOvr(hus,nr){const n=NOTER["P|"+hus+"|"+nr];return n&&!n.raderad?n:null;}
function persNamn(p,o){return o&&o.namn?o.namn:(p.fornamn+(p.efternamn?" "+p.efternamn:""));}
function arbeteHtml(p){const a=p.arbete;if(!a)return p.kat==="hem"?"ingen arbetsplats (hemma, pension eller barn)":"–";
  if(a.hus&&a.hus===p.hem)return `<b>hemma</b> (${esc(a.roll)})`;
  if(a.hus)return `<a class="alnk" data-hus="${esc(a.hus)}">${esc(husNamn(a.hus))}</a>, ${esc(a.stad)} (${esc(a.roll)})`;
  return esc(a.plats);}
function arbetarHar(id){const L=ARB[id];if(!L||!L.length)return"";const x=IDX[id],bn=CACHE[x.d].bygg[x.i].namn;
  const rader=L.slice(0,60).map(p=>{const o=persOvr(p.hem,p.nr),hx=IDX[p.hem],hb=CACHE[hx.d].bygg[hx.i];return `<div class="nl ar" data-hem="${esc(p.hem)}" data-nr="${p.nr}"><div class="t"><b>${esc(persNamn(p,o))}</b>, ${visaAlder(p,o)} år<small>${esc((o&&o.yrke)||p.yrke)} · ${esc(p.arbete.roll)} · bor ${esc(hb.namn)}, ${esc(LAY.D[hx.d].namn)}</small></div></div>`;}).join("");
  return `<div style="margin-top:6px"><b>Arbetar här (${L.length})</b>${rader}${L.length>60?`<small>…och ${L.length-60} till</small>`:""}</div>`;}
function bindArb(box){box.querySelectorAll(".alnk").forEach(a=>a.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const x=IDX[a.dataset.hus],b=CACHE[x.d].bygg[x.i];gaTill({dist:LAY.D[x.d].id,x:b.x,y:b.y,id:a.dataset.hus,typ:null});});
  box.querySelectorAll(".nl.ar").forEach(r=>r.onclick=()=>{const hx=IDX[r.dataset.hem],hb=CACHE[hx.d].bygg[hx.i];gaTillPers({dist:LAY.D[hx.d].id,x:hb.x,y:hb.y,hus:r.dataset.hem,nr:+r.dataset.nr});});}
function visaBoende(di,i,id){if(!KLAR){const st=document.getElementById("syn");if(st)st.textContent="Förbereder staden…";allaStegSynk();if(st)st.textContent="";}const box=document.getElementById("bygg"),H=hushall(di,i),b=CACHE[di].bygg[i];if(!H.length){box.insertAdjacentHTML("beforeend",`<hr style="border:0;border-top:1px solid #55524a"><small>Ingen bor här.</small>`+arbetarHar(id));bindArb(box);return;}
  const rubrik=(p,o)=>`${p.vip?"⭐ ":""}${esc(persNamn(p,o))}, ${visaAlder(p,o)} år – ${esc(o&&o.yrke||p.yrke)} <small>(${esc(p.roll)}, ${esc(effStat(p,o).ras.toLowerCase())})</small> <small class="nu" data-hem="${esc(p.hem)}" data-nr="${p.nr}" style="color:#9ec">${window.persNu?esc(persNu(p)):""}</small>`;
  let sl=[];try{sl=slaktLista(di,i,id);}catch(e){console.error(e);}
  let h=`<hr style="border:0;border-top:1px solid #55524a"><b>Boende (${H.length})</b>`;
  H.forEach(p=>{const o=persOvr(id,p.nr),s=effStat(p,o);h+=`<details class="pers" data-nr="${p.nr}"><summary>${rubrik(p,o)}</summary><div class="sbw">${statHtml(p,o)}</div>
   <div class="vp"><button class="sec sm vp_vis">📍 Visa var personen är nu</button> <button class="sec sm vp_fol">Följ personen</button> <button class="sec sm vp_hus">🏠 Till huset</button>${p.arbete&&p.arbete.hus&&p.arbete.hus!==p.hem?` <button class="sec sm vp_arb">🏢 Till arbetsplatsen</button>`:""}</div><div class="bsw">${beskrivHtml(p,o)}</div><div class="arb"><small>Arbete: ${arbeteHtml(p)}</small></div>${p.fodd?`<small>Född ${esc(p.fodd)}.</small><br>`:""}<small>Drag: ${esc(p.drag)}.<br>Krok: ${esc(p.krok)}.</small>
   <input type="text" class="p_namn" placeholder="Eget namn (annars ${esc(p.fornamn)})" value="${esc(o&&o.namn||"")}"><input type="text" class="p_yrke" placeholder="Eget yrke (annars ${esc(p.yrke)})" value="${esc(o&&o.yrke||"")}"><textarea class="p_notis" style="height:56px" placeholder="Anteckning om personen">${esc(o&&o.notis||"")}</textarea>
   <details class="sted"><summary>Ändra stats</summary><div class="sg">
   <label>Ras<select class="v_ras">${Object.keys(RASER).map(r=>`<option${r===s.ras?" selected":""}>${r}</option>`).join("")}</select></label><label>Ålder<input type="number" class="v_alder" value="${s.realAlder}"></label>
   ${AB.map(k=>`<label>${SK_SV[k]}<input type="number" class="v_${k}" value="${s.st[k]}"></label>`).join("")}
   <label>AK<input type="number" class="v_ac" value="${s.ac}"></label><label>HP<input type="number" class="v_hp" value="${s.hp}"></label><label>Fart (ft)<input type="number" class="v_fart" value="${s.fart}"></label><label>CR<input type="text" class="v_cr" value="${esc(s.cr)}"></label>
   <label style="grid-column:1/-1">Arketyp / titel<input type="text" class="v_arket" value="${esc(s.arket)}"></label><label style="grid-column:1/-1">Attack<input type="text" class="v_atk" value="${esc(s.atk)}"></label>
   <label style="grid-column:1/-1">Utseende (text, tomt = genererat)<textarea class="v_utseende" style="height:50px">${esc(o&&o.utseende||"")}</textarea></label><label style="grid-column:1/-1">Intressen (text, tomt = genererat)<input type="text" class="v_intr" value="${esc(o&&o.intr||"")}"></label><label style="grid-column:1/-1">Särskilda förmågor<textarea class="v_extra" style="height:50px">${esc(s.extra)}</textarea></label></div><button class="sec sm v_reset">Återställ stats</button></details></details>`;});
  if(sl.length)h+=`<div style="margin-top:6px"><b>Släkt i staden</b>`+sl.map((r,k)=>`<div class="nl sl" data-k="${k}"><div class="t"><b>${esc(r.namn)}</b>, ${r.alder} år<small>${esc(r.rel)} · ${esc(r.hn)}, ${esc(r.stad)}</small></div></div>`).join("")+`</div>`;
  h+=arbetarHar(id);
  box.insertAdjacentHTML("beforeend",h);bindArb(box);
  box.querySelectorAll(".nl.sl").forEach(e=>e.onclick=()=>gaTillPers(sl[+e.dataset.k]));
  box.querySelectorAll("details.pers").forEach(d=>{const nr=+d.dataset.nr,p=H[nr],k="P|"+id+"|"+nr,gen=effStat(p,null);
    {const ba=d.querySelector(".vp_arb");if(ba)ba.onclick=ev=>{ev.preventDefault();if(window.valdPers)valdPers(p);const a=p.arbete;if(window.stoppaFolj)stoppaFolj();gaTill({dist:LAY.D[a.d].id,x:a.x,y:a.y,id:a.hus,typ:null});};const bh=d.querySelector(".vp_hus");if(bh)bh.onclick=ev=>{ev.preventDefault();if(window.valdPers)valdPers(p);tillHuset();};const bv=d.querySelector(".vp_vis"),bf=d.querySelector(".vp_fol");if(bv)bv.onclick=ev=>{ev.preventDefault();if(window.visaPers)visaPers(p,false);};if(bf)bf.onclick=ev=>{ev.preventDefault();if(window.visaPers)visaPers(p,true,bf);};}
    const lasOv=()=>{const g=c=>d.querySelector(".v_"+c).value,ov={};
      if(g("ras")!==p.ras)ov.ras=g("ras");if(g("alder")!==""&&+g("alder")!==gen.realAlder)ov.alder=+g("alder");
      AB.forEach(a=>{if(g(a)!==""&&+g(a)!==gen.st[a])ov[a]=+g(a);});
      [["ac"],["hp"],["fart"]].forEach(([c])=>{if(g(c)!==""&&+g(c)!==gen[c])ov[c]=+g(c);});
      if(g("cr").trim()!==gen.cr)ov.cr=g("cr").trim();if(g("arket").trim()!==gen.arket)ov.arket=g("arket").trim();if(g("atk").trim()!==gen.atk&&g("atk").trim())ov.atk=g("atk").trim();
      if(g("extra").trim())ov.extra=g("extra").trim();return ov;};
    const sv=()=>{const q=s=>d.querySelector(s).value.trim(),namn=q(".p_namn"),yrke=q(".p_yrke"),notis=q(".p_notis"),ov=lasOv();
      const utseende=q(".v_utseende"),intr=q(".v_intr");
      if(!namn&&!yrke&&!notis&&!utseende&&!intr&&!Object.keys(ov).length){if(NOTER[k]&&!NOTER[k].raderad){NOTER[k].raderad=true;NOTER[k].andrad=nu();}}
      else NOTER[k]={id:k,person:true,hus:id,nr,dist:LAY.D[di].id,typ:b.typ,x:b.x,y:b.y,namn,yrke,notis,utseende,intr,ov,andrad:nu(),genver:GENVER};
      lagra();listaNoter();const o=persOvr(id,nr);d.querySelector("summary").innerHTML=rubrik(p,o);d.querySelector(".sbw").innerHTML=statHtml(p,o);d.querySelector(".bsw").innerHTML=beskrivHtml(p,o);};
    d.querySelectorAll(".p_namn,.p_yrke,.p_notis,.sted input,.sted textarea,.sted select").forEach(e=>{e.oninput=e.onchange=()=>{clearTimeout(sv.t);sv.t=setTimeout(sv,400);};});
    d.querySelector(".v_reset").onclick=ev=>{ev.preventDefault();const n=NOTER[k];if(n&&!n.raderad){n.ov={};n.andrad=nu();lagra();listaNoter();}
      const g=effStat(p,null);d.querySelector(".v_ras").value=p.ras;d.querySelector(".v_alder").value=g.realAlder;AB.forEach(a=>d.querySelector(".v_"+a).value=g.st[a]);["ac","hp","fart"].forEach(c=>d.querySelector(".v_"+c).value=g[c]);d.querySelector(".v_cr").value=g.cr;d.querySelector(".v_arket").value=g.arket;d.querySelector(".v_atk").value=g.atk;d.querySelector(".v_extra").value="";d.querySelector(".v_utseende").value="";d.querySelector(".v_intr").value="";if(n&&!n.raderad){n.utseende="";n.intr="";if(!n.namn&&!n.yrke&&!n.notis)n.raderad=true;}
      const o=persOvr(id,nr);d.querySelector("summary").innerHTML=rubrik(p,o);d.querySelector(".sbw").innerHTML=statHtml(p,o);d.querySelector(".bsw").innerHTML=beskrivHtml(p,o);lagra();};});}

// ===== ARBETE: varje person kopplas till ett hem och (oftast) en annan arbetsplats =====
let KLAR=false,ARBKLAR=false,ARB={};
const FILT={handel:b=>b.typ==="Handel"||/^(Bank|Marknadshall|Gillehus)/.test(b.namn),
 hantverk:b=>b.typ==="Hantverk"||/^(Garveri|Bryggeri|Vävhall|Vapensmedja)/.test(b.namn),
 krog:b=>b.typ==="Taverna"||b.typ==="Värdshus"||/^Sjömanshem/.test(b.namn),
 vakt:b=>b.typ==="Vakt"||/^(Kasern|Fästning|Exercishall|Kejserlig vakthall|Garnisonsfängelse)/.test(b.namn),
 lager:b=>b.typ==="Lager"||/^Packhus/.test(b.namn),
 tempel:b=>b.typ==="Religiös"||/^(Katedral|Biskopspalats|Slottskyrka|Prästbostad|Tempel|Kloster)/.test(b.namn),
 ambete:b=>b.typ==="Stadshus"||/^(Skattekontor|Statsförvaltning|Hamnkontor|Tullhus)/.test(b.namn),
 laro:b=>/^(Universitet|Bibliotek|Hospital|Akademi|Observatorium|Kollegium|Lasarett|Skola|Biblioteksfilial)/.test(b.namn),
 tjanst:b=>/^(Kejsarpalats|Adelspalats|Herrgård|Biskopspalats|Prästbostad|Kasern|Stall)/.test(b.namn)};
const HANDEL_NAMN=[[/smed/,/^(Smedja|Vapensmedja)/],[/bagar/,/^Bageri/],[/slaktare/,/^Slaktare/],[/skomakare/,/^Skomakare/],[/snickare/,/^Snickare/],[/tunnbindare/,/^Tunnbindare/],[/vävare/,/^(Vävare|Vävhall)/],[/garvare/,/^(Garvare|Garveri)/],[/repslagare/,/^Repslagare/],[/bryggare|bryggeri/,/^Bryggeri/],[/skräddare/,/^Skräddare/],[/apotekare/,/^Apotek/],[/bokhandlare/,/^Bokhandel/],[/guldsmed/,/^Guldsmed/],[/tvätt/,/^Tvätteri/],[/kryddhandlare/,/^Kryddhandel/],[/handelsman/,/^Handelsbod/],[/hälare/,/^Helare/]];
function katFor(y,dt){y=y.toLowerCase();
  if(/^(kejsare|kejsarinna|änkekejsarinna|kronprins|prins|prinsessa|kejserligt barn|hovmarskalk|rikskansler|riksmarskalk|kejserlig skattmästare|kejserlig livläkare|hovdam|hovman|hovnarr)/.test(y))return"hov";
  if(/^(adelsman|adelsdam|adelsarvinge)/.test(y))return"hem";
  if(/^(barn|skolbarn|sköter hemmet|pensionär)/.test(y))return"hem";
  if(/bonde$|^(biodlare|fruktodlare|lantarbetare|åkerarbetare|herde)/.test(y))return"jord";
  if(/springpojke|springflicka/.test(y))return"fri";
  if(/kopist/.test(y))return dt==="akademi"?"laro":"tempel";
  if(/^student$|lärare|bibliotekarie|laboratorie|bokbindare|pappersmakare|instrumentmakare/.test(y))return"laro";
  if(/präst|novis|tempel|klockare|vaktmästare|ljusdragare|gravgrävare|almosutdelare/.test(y))return"tempel";
  if(/skrivare|skatteräknare|ämbetsman|kontorist|tulltjänsteman|tullvakt/.test(y))return"ambete";
  if(/portvakt/.test(y))return"tjanst";
  if(/soldat|palatsvakt|livgardist|nattväktare|sergeant|trumslagare|pilmakare|trossknekt|vaktman/.test(y))return"vakt";
  if(/fiskare|nätknytare|fiskrensare|sjöman|båtbyggare/.test(y))return"fiske";
  if(/hamnarbetare|lastare|packare|bärare|fraktkarl|lagerförvaltare/.test(y))return"lager";
  if(/skänk|kökspiga|kökspojke|uppass|dörrvakt|krögare|värdinna|värdshus|krog/.test(y))return(["palats","adel","katedral","garnison","akademi"].includes(dt)&&/kök/.test(y))?"tjanst":"krog";
  if(/tjänare|kammarpiga|kammartjänare|kock|kusk|stalldräng|stallpiga|trädgårdsmästare|hovmästare|kökskarl|kökshjälp|köksbiträde/.test(y))return"tjanst";
  if(/butiksbiträde|handelsbiträde|torgförsäljare|kassör|handlare|handelsman|kryddhandlare|hälare|bokhandlare|apotekare|skräddare|bagar|slaktare|guldsmed|bokhållare/.test(y))return"handel";
  if(/smed|snickare|tunnbindare|skomakare|vävare|garvare|repslagare|bryggare|bryggeriarbetare|hantverkare|färgare|tvätt|sömmerska|verkstadsarbetare|gesäll|lärling/.test(y))return"hantverk";
  return"fri";}
function omYrke(p,ny){p.yrke=konYrke(ny,p.kon);const x=IDX[p.hem],dt=LAY.D[x.d].typ;p.stat=statta(p,p.hem,dt);skapaBeskrivning(p,p.hem);}
const KAPNAMN=[["Kejsarpalats",80],["Kasern",60],["Fästning",400],["Exercishall",150],["Garnisonsfängelse",60],["Kejserlig vakthall",80],["Biskopspalats",70],["Katedral",150],["Slottskyrka",50],["Prästbostad",12],["Tempel",40],["Kloster",50],["Universitet",300],["Biblioteksfilial",20],["Bibliotek",70],["Hospital",160],["Akademi",45],["Observatorium",15],["Kollegium",45],["Lasarett",60],["Skola",35],["Kejsarpalats",500],["Adelspalats",45],["Herrgård",40],["Stall",25],["Skattekontor",90],["Statsförvaltning",90],["Hamnkontor",90],["Tullhus",40]];
function kapacitet(b){const k=KAPNAMN.find(([n])=>b.namn.indexOf(n)===0);if(k)return k[1];if(b.typ==="Vakt")return 14;if(b.typ==="Religiös")return 25;if(/^Kvarterskansli/.test(b.namn))return 30;if(b.typ==="Stadshus")return 150;return Math.max(8,Math.round(b.yta_per_vaning*(b.vaningar||1)/25));}
function arbeteStad(){if(ARBKLAR)return;const R=mkRng(CITY.namn+"|arbete"),CAND={},nd=LAY.D.length,hamnD=LAY.D.findIndex(d=>d.typ==="hamn");
  const vikt=b=>Math.sqrt(Math.max(30,b.yta_per_vaning*(b.vaningar||1)));
  for(const k in FILT)CAND[k]={all:[],per:LAY.D.map(()=>[])};
  const hushAll=[];
  LAY.D.forEach((d,di)=>{const ids=idLista(di);CACHE[di].bygg.forEach((b,i)=>{const e={id:ids[i],d:di,i,b,w:vikt(b)};
    for(const k in FILT)if(FILT[k](b)){CAND[k].all.push(e);CAND[k].per[di].push(e);}
    const H=hushall(di,i);hushAll.push([di,i,ids[i],H,b]);
    if((d.typ==="adel"||d.typ==="palats")&&b.typ==="Bostad"&&H.some(p=>/^adels(man|dam)$/.test(p.yrke))){const e2=e;CAND.tjanst.all.push(e2);CAND.tjanst.per[di].push(e2);}});});
  const pick=arr=>{let t=0;arr.forEach(e=>t+=e.w);let r=R()*t;for(const e of arr){if((r-=e.w)<0)return e;}return arr[arr.length-1];};
  const mk=(e,roll)=>({hus:e.id,d:e.d,i:e.i,namn:e.b.namn,stad:LAY.D[e.d].namn,roll,x:e.b.x,y:e.b.y});
  const staff={};const fri=[];const alla=[];
  for(const [di,i,hid,H,b] of hushAll){const dt=LAY.D[di].typ;
    for(const p of H){p.arbete=null;alla.push(p);const kat=katFor(p.yrke,dt);p.kat=kat;
      if(kat==="hem")continue;
      if(kat==="hov"){const pe=(CAND.tjanst.per[di]||[]).find(e=>/^Kejsarpalats/.test(e.b.namn))||CAND.tjanst.all.find(e=>/^Kejsarpalats/.test(e.b.namn));if(pe){p.arbete=mk(pe,p.vip&&/kejsare|kejsarinna|prins|kejserligt/.test(p.yrke)?"kejserlig familj":"hovet");(staff[pe.id]=staff[pe.id]||[]).push(p);}else p.arbete={plats:"Vid hovet",d:di,roll:p.yrke};continue;}
      if(kat==="fri"){p.arbete={plats:"Olika arbeten i "+LAY.D[di].namn,d:di,roll:p.yrke};if(p.alder>=20&&p.alder<=59&&p.roll!=="barn")fri.push(p);continue;}
      if(kat==="jord"){p.arbete={plats:"Arbetar på gården och åkrarna",d:di,roll:p.yrke};continue;}
      if(kat==="fiske"){const hd=hamnD>=0?hamnD:di;p.arbete={plats:"Kajen i "+LAY.D[hd].namn,d:hd,roll:p.yrke};continue;}
      if((FILT[kat]&&FILT[kat](b))||(kat==="tjanst"&&p.roll==="anställd")){p.arbete=mk({id:hid,d:di,i,b},p.roll==="husfar"||p.roll==="husmor"?"ägare":(p.roll==="anställd"?"anställd":"familj"));(staff[hid]=staff[hid]||[]).push(p);continue;}
      const C=CAND[kat];if(!C||!C.all.length){p.arbete={plats:"Olika arbeten i "+LAY.D[di].namn,d:di,roll:p.yrke};continue;}
      if(["vakt","tempel","laro","ambete","tjanst"].includes(kat)){
        const fri2=e=>kapacitet(e.b)-((staff[e.id]||[]).length);
        let pl=(C.per[di]||[]).filter(e=>fri2(e)>0);
        if(!pl.length&&!(C.per[di]||[]).length)pl=C.all.filter(e=>fri2(e)>0);
        if(pl.length){let t=0;pl.forEach(e=>t+=fri2(e));let r=R()*t,e=pl[pl.length-1];for(const q of pl){if((r-=fri2(q))<0){e=q;break;}}
          p.arbete=mk(e,"anställd");(staff[e.id]=staff[e.id]||[]).push(p);continue;}
        const T={vakt:"Patrullerar i ",tempel:"Församlingstjänst i ",laro:"Undervisar och studerar i ",ambete:"Ute på uppdrag i ",tjanst:"Tjänstgör hos arbetsgivare i "};
        p.arbete={plats:T[kat]+LAY.D[di].namn,d:di,roll:p.yrke,patrull:kat==="vakt"};continue;}
      let pool=null;const yl=p.yrke.toLowerCase(),tr=HANDEL_NAMN.find(([r])=>r.test(yl));
      if(tr){const same=(C.per[di]||[]).filter(e=>tr[1].test(e.b.namn)),any=C.all.filter(e=>tr[1].test(e.b.namn));pool=(same.length&&R()<.75)?same:(any.length?any:null);}
      if(!pool){const same=C.per[di]||[],lokal=["vakt","tempel","laro","ambete","tjanst"].includes(kat);pool=(same.length&&(lokal||R()<.75))?same:C.all;}
      const e=pick(pool);p.arbete=mk(e,"anställd");(staff[e.id]=staff[e.id]||[]).push(p);}}
  // tomma butiker och verkstäder utan boende och utan personal får en ägare ur de som saknar fast arbete
  const frid=LAY.D.map(()=>[]);fri.forEach(p=>frid[IDX[p.hem].d].push(p));
  // Rådhuset, Kolosseum, teatrar och härbärgen bemannas ur de som saknar fast arbete
  const NOJE=[[/^Rådhus/,[["borgmästare",1],["ämbetsman",14],["skrivare",22],["stadsbud",8]]],[/^Kolosseum/,[["gladiator",28],["arenavakt",10],["djurskötare",8],["biljettförsäljare",4]]],[/^Teater/,[["skådespelare",12],["musikant",6],["scenarbetare",5]]],[/^Härbärge/,[["härbärgesföreståndare",1],["härbärgeshjälp",4]]]];
  LAY.D.forEach((d,di)=>CACHE[di].bygg.forEach((b,i)=>{const N=NOJE.find(q=>q[0].test(b.namn));if(!N)return;const id=idLista(di)[i],e={id,d:di,i,b};
    for(const [y,n] of N[1])for(let q=0;q<n;q++){let pl=frid[di],bj=-1;if(!pl.length)pl=frid.reduce((a,c)=>c.length>a.length?c:a,[]);if(!pl.length)return;for(let t=0;t<40;t++){const k=Math.floor(R()*pl.length);if(!/gladiator|arenavakt/.test(y)||pl[k].alder<=42){bj=k;break;}}if(bj<0)continue;
      const p=pl.splice(bj,1)[0];omYrke(p,y);p.kat=/^Rådhus/.test(b.namn)?"ambete":"noje";p.arbete=mk(e,"anställd");(staff[id]=staff[id]||[]).push(p);}}));
  const tomma=[];for(const k of["handel","hantverk"])for(const e of CAND[k].all){if(!/^(Bank|Marknadshall|Gillehus|Garveri|Bryggeri|Vävhall|Vapensmedja)/.test(e.b.namn)&&!staff[e.id]&&!(HUSH[e.id]&&HUSH[e.id].length))tomma.push(e);}
  let rr=0;for(const e of tomma){let pl=frid[e.d];if(!pl.length){for(let t=0;t<nd;t++){rr=(rr+1)%nd;if(frid[rr].length){pl=frid[rr];break;}}}if(!pl.length)break;
    const idx=Math.floor(R()*pl.length),p=pl.splice(idx,1)[0],nyckel=Object.keys(YRKE_HUS).find(k=>e.b.namn.indexOf(k)===0);
    if(nyckel)omYrke(p,YRKE_HUS[nyckel]);p.kat="agare";p.arbete=mk(e,"ägare");(staff[e.id]=staff[e.id]||[]).push(p);}
  // butiker utan boende ägare: bästa matchande eller äldsta anställd blir ägare
  for(const id in staff){const x=IDX[id],b=CACHE[x.d].bygg[x.i];if(!["Handel","Hantverk"].includes(b.typ))continue;if(HUSH[id]&&HUSH[id].length)continue;const L=staff[id];if(L.some(p=>p.arbete.roll==="ägare"))continue;
    const nyckel=Object.keys(YRKE_HUS).find(k=>b.namn.indexOf(k)===0),tr=nyckel?YRKE_HUS[nyckel]:null;
    const best=L.filter(p=>p.alder>=22).sort((a,c)=>((tr&&c.yrke===tr)-(tr&&a.yrke===tr))||(c.alder-a.alder))[0];if(best)best.arbete.roll="ägare";}
  ARB=staff;namnStad();ARBKLAR=true;}

// ===== UNIKA NAMN PÅ ALLA ARBETSPLATSER (visningsnamn; b.namn behålls som typnyckel) =====
let NAMN={};
const N_ADJ=["Gyllene","Röda","Svarta","Vita","Gamla","Glada","Törstiga","Tysta","Hungriga","Sjungande","Sovande","Dansande","Rostiga","Blå","Tjocka","Smutsiga","Kloka","Slitna","Lyckliga","Tappra"];
const N_NOUN=["Tunnan","Draken","Hjorten","Ankaret","Kitteln","Falken","Svanen","Björnen","Räven","Kråkan","Kannan","Gåsen","Oxen","Hästskon","Lyktan","Snigeln","Pilen","Kronan","Kvarnen","Fjäderkransen"];
const N_TRADE={"Bageri":["Bageri",["Det Gyllene Brödet","Mjölblomman","Varma Limpan","Brödkorgen","Kornaxet","Söta Kakan","Ugnsluckan"]],"Slaktare":["Slakteri",["Gyllene Oxen","Röda Kniven","Fläskhuset","Köttkroken"]],"Smedja":["Smedja",["Hammaren och Städet","Glödande Järnet","Svarta Smedjan","Gnistregnet"]],"Snickare":["Snickeri",["Hyveln","Den Raka Spånen","Sågverket","Trähandens"]],"Tunnbindare":["Tunnbinderi",["Fatet","Bandet och Staven","Den Runda Tunnan"]],"Skomakare":["Skomakeri",["Den Goda Sulan","Läst och Syl","Stövelknekten"]],"Vävare":["Väveri",["Silvertråden","Vävstolen","Gyllene Skytteln"]],"Garvare":["Garveri",["Läderhuset","Det Mjuka Skinnet","Barkgropen"]],"Repslagare":["Repslageri",["Tåget","Stark Tamp","Det Långa Repet"]],"Bryggeri":["Bryggeri",["Gyllene Humlen","Svarta Mältan","Skummande Tunnan"]],"Handelsbod":["Handelsbod",["Allt i Ett","Köpmannens Bod","Den Fulla Hyllan"]],"Helare":["Handel",["Den Tysta Handen","Under Disken","Hörnbutiken"]],"Kryddhandel":["Kryddhandel",["Peppar och Saffran","Kryddkrukan","Den Doftande Boden"]],"Skräddare":["Skrädderi",["Sax och Tråd","Nålen","Den Fina Sömmen"]],"Bokhandel":["Bokhandel",["Bläck och Pergament","Den Dammiga Hyllan","Sidorna"]],"Apotek":["Apotek",["Gröna Ormen","Örtkrukan","Salvhuset","Bägaren"]],"Guldsmed":["Guldsmedja",["Gnistan","Gyllene Handen","Ädelstenen"]],"Tvätteri":["Tvätteri",["Rena Linnet","Tvålen","Vita Lakanet"]],"Fiskhandel":["Fiskhandel",["Silverfisken","Dagens Fångst","Saltade Sillen"]]};
const N_ATT=["Corvin","Valerian","Aurelius","Maximin","Severan","Tiberian","Lucenti","Octavian","Pallas","Fabrian","Cassius","Marcellin","Arkadian","Domitian","Livian"];
const N_GILLE=["Smedernas","Bagarnas","Vävarnas","Skomakarnas","Skepparnas","Köpmännens","Tunnbindarnas","Garvarnas","Skräddarnas","Bryggarnas"];
const N_AKA=["Arkana","Naturfilosofi","Juridik","Medicin","Historia","Språk","Stjärnkunskap","Byggnadskonst"];
const N_REG=["Kejsarens livgarde","Hamnvärnet","Gränsjägarna","Stadsfalkarna","Murvakten","Lansiärerna"];
const N_GARD=["Åker","Ek","Björk","Lund","Berg","Sjö","Mark","Äng","Hög","Dal","Skog","Kil","Ström","Vik","Gran","Tall","Hjort","Ljung","Hässle","Sand","Mo","Kärr"];
function namnStad(){NAMN={};const used=new Set(),gen=t=>/[sxz]$/i.test(t)?t:t+"s",ord=n=>n+(n<=2?":a":":e"),cnt={};
  const rom=n=>["","","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"][n]||String(n);
  LAY.D.forEach((d,di)=>{const ids=idLista(di);CACHE[di].bygg.forEach((b,i)=>{const id=ids[i],base=b.namn.replace(/ \d+$/,""),H=HUSH[id]||[];
    const adelRes=b.typ==="Bostad"&&H.some(p=>/^adels(man|dam)$/.test(p.yrke));
    if(b.typ==="Bostad"&&!adelRes)return;
    const R=mkRng(CITY.namn+"|namn|"+id);const head=H.find(p=>p.roll==="husfar"||p.roll==="husmor"),ow=(ARB[id]||[]).find(p=>p.arbete&&p.arbete.roll==="ägare");
    const S=(head&&head.efternamn)||(ow&&ow.efternamn)||null,F=(head&&head.fornamn)||(ow&&ow.fornamn)||null;
    const rs=()=>EF_A[Math.floor(R()*EF_A.length)]+EF_B[Math.floor(R()*EF_B.length)],val2=a=>a[Math.floor(R()*a.length)];
    const sn=()=>S||rs(),stad=d.namn,k=(cnt[di+base]=(cnt[di+base]||0)+1);
    const f=()=>{
      if(adelRes)return gen(S||val2(N_ATT))+" Residens";
      if(N_TRADE[base]){const [t,fancy]=N_TRADE[base],r=R();if(r<.5)return gen(sn())+" "+t;if(r<.75||!F)return val2(fancy);return gen(F)+" "+t;}
      switch(base){
       case"Gård":return R()<.45?gen(sn())+" gård":val2(N_GARD)+val2(["gården","torp","bo","hammar","by"]);
       case"Krogen":return R()<.35?gen(sn())+" Krog":val2(N_ADJ)+" "+val2(N_NOUN);
       case"Värdshuset":return R()<.3?gen(sn())+" Värdshus":"Värdshuset "+val2(N_ADJ)+" "+val2(N_NOUN);
       case"Rådhus":return "Sastrons Rådhus".replace("Sastrons",gen(CITY.namn));case"Kvarterskansli":return "Kvarterskansliet i "+stad;case"Kolosseum":return "Kolosseum";case"Härbärge":return "Härbärget "+val2(N_ADJ)+" "+val2(N_NOUN);case"Kapell":return "Kapellet i "+stad;case"Vaktstuga":return "Vaktstugan i "+stad;
       case"Lager":return gen(sn())+" Lager";case"Fraktbolag":return sn()+" & Söner Frakt";case"Rökeri":return gen(sn())+" Rökeri";case"Torkställ":return gen(sn())+" Torkställ";case"Fiskmarknad":return "Fiskmarknaden i "+stad;
       case"Packhus":return gen(sn())+" Packhus";case"Kejsarpalats":return "Kejsarpalatset";case"Slottskyrka":return "Slottskyrkan";
       case"Skattekontor":return "Kejserliga Skattekontoret, "+ord(k)+" avdelningen";case"Statsförvaltning":return "Statsförvaltningen, "+ord(k)+" kansliet";
       case"Kejserlig vakthall":return "Kejserliga Vakthallen nr "+k;case"Katedral":return "Katedralen i "+stad;case"Biskopspalats":return "Biskopspalatset";
       case"Prästbostad":return "Prästgården nr "+k;
       case"Tempel":return "Templet "+val2(N_ATT);case"Kloster":return "Klostret "+val2(N_ATT);case"Kollegium":return "Kollegiet "+val2(N_ATT);case"Lasarett":return "Lasarettet S:t "+val2(N_ATT);case"Skola":return "Skolan "+val2(N_ATT);case"Biblioteksfilial":return "Filialbiblioteket "+val2(N_ATT);
       case"Teater":return "Teatern "+val2(N_ADJ)+" Masken";case"Herrgård":case"Adelspalats":return "Palatset "+val2(N_ATT);
       case"Kasern":return "Kasernen "+val2(N_REG)+", "+ord(k)+" kompaniet";case"Vapensmedja":return gen(sn())+" Vapensmedja";case"Exercishall":return "Exercishallen";case"Fästning":return "Fästningen";
       case"Stall":return "Garnisonsstall nr "+k;case"Garnisonsfängelse":return "Garnisonsfängelset";
       case"Universitet":return "Universitetet i "+CITY.namn;case"Bibliotek":return "Det Stora Biblioteket";case"Hospital":return "Hospitalet";case"Akademi":return "Akademin för "+val2(N_AKA);case"Observatorium":return "Observatoriet";
       case"Bank":return gen(sn())+" Bank";case"Gillehus":return val2(N_GILLE)+" Gillehus";case"Marknadshall":return "Marknadshallen "+(k===1?"i öster":"i väster");
       case"Hamnkontor":return "Hamnkontoret";case"Tullhus":return (k===1?"Norra":"Södra")+" Tullhuset";case"Sjömanshem":return "Sjömanshemmet "+val2(N_NOUN);
       case"Garveri":case"Bryggeri":case"Vävhall":return gen(sn())+" "+base;
       default:return b.namn+" i "+stad;}};
    let nm=null;for(let t=0;t<60;t++){const c=f();if(!used.has(c)){nm=c;break;}}
    if(!nm){const c=f();let q=2;while(used.has(c+" "+rom(q)))q++;nm=c+" "+rom(q);}
    used.add(nm);NAMN[id]=nm;});});}
function husNamn(id){const n=NOTER[id];if(n&&!n.raderad&&n.namn)return n.namn;if(NAMN[id])return NAMN[id];const x=IDX[id];if(x)return CACHE[x.d].bygg[x.i].namn;return id;}
function allaStegSynk(){if(KLAR)return;LAY.D.forEach((d,di)=>skapa(di));klanStad();LAY.D.forEach((d,di)=>CACHE[di].bygg.forEach((b,i)=>hushall(di,i)));arbeteStad();KLAR=true;}
function persHemArbete(p){const h=IDX[p.hem];const hb=CACHE[h.d].bygg[h.i];return{hem:{x:hb.x,y:hb.y,hus:p.hem},arbete:p.arbete&&p.arbete.x!=null?{x:p.arbete.x,y:p.arbete.y,hus:p.arbete.hus}:null};}
// ---- folkbokföring över hela staden (byggs på begäran) ----
let REG=null,REGBUSY=false;
function regRad(d,i,id,p,b,dn){const o=persOvr(id,p.nr),nm=persNamn(p,o),y=(o&&o.yrke)||p.yrke,ar=p.arbete?(p.arbete.hus?husNamn(p.arbete.hus):(p.arbete.plats||"")):"";
  return{d,i,hus:id,nr:p.nr,namn:nm,yrke:y,alder:visaAlder(p,o),roll:p.roll,x:b.x,y:b.y,dist:dn.id,arbete:ar,s:(nm+" "+y+" "+effStat(p,o).ras+" "+husNamn(id)+" "+ar).toLowerCase()};}
function byggReg(klar){if(REG){if(klar)klar();return;}if(REGBUSY)return;REGBUSY=true;const st=document.getElementById("syn"),N=LAY.D.length,arr=[];let d=0,fas=0;
  const steg=()=>{
    if(fas===0){if(d<N){st.textContent="Förbereder invånare… stadsdel "+(d+1)+"/"+N;skapa(d);d++;return setTimeout(steg,15);}fas=1;d=0;st.textContent="Knyter ihop släkt…";klanStad();return setTimeout(steg,15);}
    if(fas===1){if(d<N){st.textContent="Skapar hushåll… stadsdel "+(d+1)+"/"+N;CACHE[d].bygg.forEach((b,i)=>hushall(d,i));d++;return setTimeout(steg,15);}fas=2;return setTimeout(steg,15);}
    if(fas===2){st.textContent="Kopplar ihop människor och arbetsplatser…";arbeteStad();KLAR=true;fas=3;d=0;return setTimeout(steg,15);}
    if(d<N){const ids=idLista(d),dn=LAY.D[d];CACHE[d].bygg.forEach((b,i)=>{hushall(d,i).forEach(p=>arr.push(regRad(d,i,ids[i],p,b,dn)));});d++;return setTimeout(steg,5);}
    REG=arr;REGBUSY=false;st.textContent="";if(window.raknaFolk)raknaFolk();listaNoter();if(klar)klar();};
  steg();}
function tillHuset(){if(!SELB)return;const b=CACHE[SELB.di].bygg[SELB.i];if(window.stoppaFolj)stoppaFolj();gaTill({dist:LAY.D[SELB.di].id,x:b.x,y:b.y,id:SELB.id,typ:null});}
function gaTillPers(r){try{const pp=HUSH[r.hus]&&HUSH[r.hus][r.nr];if(pp&&window.valdPers)valdPers(pp);}catch(e){}gaTill({dist:r.dist,x:r.x,y:r.y,id:r.hus,typ:null});let t=0;const iv=setInterval(()=>{t++;if(SELB&&SELB.id===r.hus){clearInterval(iv);const dd=document.querySelector(`#bygg details.pers[data-nr="${r.nr}"]`);if(dd){dd.open=true;dd.scrollIntoView({block:"nearest"});}}if(t>60)clearInterval(iv);},200);}
// ===== RAS OCH D&D-STATS (5e), härledda ur husets ID – ändras inte mellan sidladdningar =====
const RASER={"Människa":{asi:{all:1},fart:30,storl:"Medium",mork:0,sprak:null,drag:"Mångsidig. +1 i alla värden.",lev:1},
 "Dvärg":{asi:{CON:2},fart:25,storl:"Medium",mork:60,sprak:"Dvärgiska",drag:"Dvärgisk tålighet (fördel mot gift, motstånd mot giftskada), stenkunskap.",lev:3.2},
 "Alv":{asi:{DEX:2},fart:30,storl:"Medium",mork:60,sprak:"Alviska",drag:"Alvisk härkomst (fördel mot förtrollning, kan inte sövas av magi), trans i 4 h istället för sömn.",lev:6},
 "Halvling":{asi:{DEX:2},fart:25,storl:"Liten",mork:0,sprak:"Halvlingiska",drag:"Tur (omslag vid naturlig 1), modig, kan gömma sig bakom större varelser.",lev:1.5},
 "Gnom":{asi:{INT:2},fart:25,storl:"Liten",mork:60,sprak:"Gnomiska",drag:"Gnomisk list (fördel på INT-, VIS- och KAR-räddningskast mot magi).",lev:4},
 "Halvalv":{asi:{CHA:2,rand:2},fart:30,storl:"Medium",mork:60,sprak:"Alviska",drag:"Alvisk härkomst (fördel mot förtrollning). +1 i två valfria värden.",lev:1.8},
 "Halvork":{asi:{STR:2,CON:1},fart:30,storl:"Medium",mork:60,sprak:"Orkiska",drag:"Obeveklig uthållighet (1 HP istället för 0, 1 gång), vild attack.",lev:0.9},
 "Drakfödd":{asi:{STR:2,CHA:1},fart:30,storl:"Medium",mork:0,sprak:"Drakiska",drag:"Drakarv: andedräkt och motstånd mot en skadetyp.",lev:0.9},
 "Tiefling":{asi:{CHA:2,INT:1},fart:30,storl:"Medium",mork:60,sprak:"Infernaliska",drag:"Motstånd mot eldskada, djävulsk arv.",lev:1}};
const RAS_BAS={"Människa":72,"Dvärg":7,"Alv":4,"Halvling":7,"Gnom":3,"Halvalv":3,"Halvork":2,"Drakfödd":1,"Tiefling":1};
const RAS_DIST={lant:{"Halvling":2.2,"Människa":1.15,"Alv":.4,"Tiefling":.3,"Drakfödd":.3,"Halvork":.8},hantverk:{"Dvärg":2.5,"Gnom":1.5},akademi:{"Gnom":3,"Alv":2.5,"Halvalv":2},hamn:{"Människa":.85,"Dvärg":1.4,"Alv":1.5,"Halvling":1.4,"Halvork":2,"Tiefling":2,"Drakfödd":2},kakstad:{"Människa":.9,"Halvork":3,"Tiefling":3,"Halvling":1.3},adel:{"Människa":1.3,"Dvärg":.6,"Halvork":.2,"Tiefling":.3},palats:{"Människa":1.3,"Halvork":.2,"Tiefling":.3},garnison:{"Halvork":3,"Drakfödd":3,"Dvärg":1.3},katedral:{"Människa":1.1,"Halvork":.5,"Tiefling":.3},marknad:{"Halvling":1.3,"Gnom":1.3}};
const SK_SV={STR:"STY",DEX:"SMI",CON:"KON",INT:"INT",WIS:"VIS",CHA:"KAR"},AB=["STR","DEX","CON","INT","WIS","CHA"];
const JOBB_SK=[["bonde",["Djurhantering","Natur"]],["biodlare",["Natur","Överlevnad"]],["fruktodlare",["Natur"]],["herde",["Djurhantering","Överlevnad"]],["lantarbetare",["Atletik","Natur"]],["åkerarbetare",["Atletik"]],["smed",["Atletik"]],["vapensmed",["Atletik"]],["hamnarbetare",["Atletik"]],["lastare",["Atletik"]],["bärare",["Atletik"]],["sjöman",["Atletik","Uppfattning"]],["fiskare",["Överlevnad","Uppfattning"]],["båtbyggare",["Undersöka"]],["nätknytare",["Fingerfärdighet"]],["tjänare",["Insikt"]],["kammar",["Insikt"]],["kock",["Överlevnad"]],["kusk",["Djurhantering"]],["stalldräng",["Djurhantering"]],["trädgård",["Natur"]],["skrivare",["Historia","Undersöka"]],["kopist",["Historia"]],["bokhållare",["Undersöka"]],["bibliotekarie",["Historia","Undersöka"]],["student",["Arkana","Historia"]],["lärare",["Historia","Övertyga"]],["instrumentmakare",["Undersöka","Fingerfärdighet"]],["laboratorie",["Arkana","Medicin"]],["apotekare",["Medicin","Natur"]],["präst",["Religion","Insikt"]],["tempel",["Religion"]],["novis",["Religion"]],["klockare",["Religion"]],["handel",["Övertyga"]],["kryddhandlare",["Övertyga","Insikt"]],["torgförsäljare",["Övertyga"]],["handlare",["Övertyga"]],["krögare",["Övertyga","Insikt"]],["värdshus",["Övertyga","Insikt"]],["skänkpiga",["Uppträda"]],["soldat",["Atletik","Hota"]],["sergeant",["Atletik","Hota"]],["vakt",["Uppfattning","Hota"]],["tullvakt",["Undersöka","Uppfattning"]],["tulltjänsteman",["Undersöka","Insikt"]],["bagare",["Fingerfärdighet"]],["slaktare",["Medicin"]],["guldsmed",["Fingerfärdighet","Undersöka"]],["garvare",["Natur"]],["tiggare",["Bedra","Övertyga"]],["trasplockare",["Smyga"]],["dagsverkare",["Atletik"]],["adels",["Historia","Övertyga"]]];
const JOBB_ATT=[["bonde","CON"],["biodlare","WIS"],["fruktodlare","WIS"],["lantarbetare","STR"],["åkerarbetare","STR"],["herde","WIS"],["smed","STR"],["vapensmed","STR"],["hamnarbetare","STR"],["lastare","STR"],["bärare","STR"],["soldat","STR"],["sergeant","STR"],["sjöman","CON"],["fiskare","CON"],["dagsverkare","CON"],["student","INT"],["bibliotekarie","INT"],["kopist","INT"],["skrivare","INT"],["bokhållare","INT"],["apotekare","INT"],["lärare","INT"],["laboratorie","INT"],["präst","WIS"],["tempel","WIS"],["novis","WIS"],["klockare","WIS"],["handlare","CHA"],["handelsman","CHA"],["krögare","CHA"],["värdshus","CHA"],["torgförsäljare","CHA"],["kryddhandlare","CHA"],["adels","CHA"],["guldsmed","DEX"],["nätknytare","DEX"],["bagare","CON"],["trasplockare","DEX"],["tiggare","CHA"]];
const mod=v=>Math.floor((v-10)/2),sg=n=>(n>=0?"+":"")+n;
const tarn=(R,n,d)=>{let s=0;for(let i=0;i<n;i++)s+=Math.floor(R()*d)+1;return s;};
function arketyp(p){const y=p.yrke.toLowerCase();
  if(/^pensionär/.test(y)&&p.alder>=13)return{n:"Vanlig medborgare",cr:"0",ac:10,tarn:1,d:8,vap:"Klubba",tr:2,dm:"1d4"};
  if(p.alder<13)return{n:"Barn",cr:"0",ac:10,tarn:1,d:4,vap:"Improviserat slag",tr:2,dm:"1"};
  if(/^(kejsare|kejsarinna)$/.test(y))return{n:"Kejserlig härskare",cr:"3",ac:15,tarn:9,d:8,vap:"Rapir",tr:3,dm:"1d8",fin:true,sk:["Bedra","Insikt","Övertyga","Historia"]};
  if(/^gladiator/.test(y))return{n:"Gladiatorkämpe",cr:"3",ac:16,tarn:8,d:8,vap:"Kortsvärd (2 attacker)",tr:3,dm:"1d6",mult:2,sk:["Atletik","Akrobatik"]};
  if(/arenavakt/.test(y))return{n:"Vakt",cr:"1/8",ac:16,tarn:2,d:8,vap:"Spjut",tr:2,dm:"1d6",sk:["Uppfattning"]};
  if(/livgardist/.test(y))return{n:"Gardist",cr:"2",ac:18,tarn:8,d:8,vap:"Hillebard",tr:2,dm:"1d10",sk:["Uppfattning","Atletik"]};
  if(/adelsman|adelsdam|adelsarvinge|hovmästare|kronprins|prins|änkekejsarinna|hovmarskalk|rikskansler|riksmarskalk|skattmästare|livläkare|hovdam|hovman|hovnarr/.test(y))return{n:"Adelsperson",cr:"1/8",ac:15,tarn:2,d:8,vap:"Rapir",tr:2,dm:"1d8",fin:true,sk:["Bedra","Insikt","Övertyga"]};
  if(/sergeant|veteran/.test(y))return{n:"Veteran",cr:"3",ac:17,tarn:9,d:8,vap:"Långsvärd (2 attacker)",tr:2,dm:"1d8",mult:2,sk:["Atletik","Uppfattning"]};
  if(/^präst|, präst/.test(y)||y==="präst")return{n:"Präst",cr:"2",ac:13,tarn:5,d:8,vap:"Stridsklubba",tr:2,dm:"1d6",sk:["Medicin","Övertyga","Religion"]};
  if(/novis|tempelhjälpare|tempeltjänare|klockare/.test(y))return{n:"Akolyt",cr:"1/4",ac:10,tarn:2,d:8,vap:"Klubba",tr:2,dm:"1d4",sk:["Medicin","Religion"]};
  if(/soldat|vaktsoldat|palatsvakt|tullvakt|nattväktare|portvakt|vaktman|vakt$/.test(y)||/ vakt/.test(y))return{n:"Vakt",cr:"1/8",ac:16,tarn:2,d:8,vap:"Spjut",tr:2,dm:"1d6",sk:["Uppfattning"]};
  return{n:"Vanlig medborgare",cr:"0",ac:10,tarn:1,d:8,vap:"Klubba",tr:2,dm:"1d4"};}
function slumpaRas(R,dt,mix){const t=Object.assign({},RAS_BAS),adj=RAS_DIST[dt]||{};for(const k in adj)t[k]*=adj[k];let s=0;for(const k in t)s+=t[k];let r=R()*s;for(const k in t){if((r-=t[k])<0)return k;}return"Människa";}
function tilldelaRas(H,id,dt){const R=mkRng(CITY.namn+"|ras|"+id);const hv=H.find(p=>p.roll==="husfar"||p.roll==="husmor"),mk=H.find(p=>p.roll==="make"||p.roll==="maka");
  H.forEach(p=>{if(p===hv)p.ras=slumpaRas(R,dt);});
  if(hv&&mk)mk.ras=R()<.84?hv.ras:slumpaRas(R,dt);
  H.forEach(p=>{if(p.ras)return;
    if(p.roll==="barn"&&hv){const a=hv.ras,b=mk?mk.ras:a;if(a===b)p.ras=a;else{const s=[a,b].sort().join("+");p.ras=s==="Alv+Människa"?"Halvalv":s==="Halvork+Människa"?"Halvork":(R()<.5?a:b);}}
    else if(p.roll==="äldre släkting"&&hv)p.ras=R()<.8?hv.ras:slumpaRas(R,dt);
    else p.ras=slumpaRas(R,dt);});}
function statta(p,id,dt){const R=mkRng(CITY.namn+"|stat|"+id+"|"+p.nr),ra=RASER[p.ras],a=arketyp(p),st={};
  AB.forEach(k=>st[k]=tarn(R,3,6));
  if(p.alder<13){st.STR-=3;st.CON-=1;}else if(p.alder<16){st.STR-=1;}
  if(p.alder>=65){st.STR-=2;st.DEX-=2;st.CON-=2;st.WIS+=1;}else if(p.alder>=50){st.STR-=1;st.CON-=1;}
  const y=p.yrke.toLowerCase();for(const [k,ab] of JOBB_ATT)if(y.includes(k)){st[ab]+=2;break;}
  if(a.n==="Vakt"||a.n==="Veteran"){st.STR+=1;st.CON+=1;}if(a.n==="Adelsperson")st.CHA+=1;
  const asi=ra.asi;if(asi.all)AB.forEach(k=>st[k]+=asi.all);else{for(const k in asi){if(k==="rand")continue;st[k]+=asi[k];}if(asi.rand){const l=AB.filter(k=>k!=="CHA"),x=l.splice(Math.floor(R()*l.length),1)[0],z=l[Math.floor(R()*l.length)];st[x]+=1;st[z]+=1;}}
  AB.forEach(k=>st[k]=Math.max(3,Math.min(20,st[k])));
  const die=ra.storl==="Liten"?Math.min(a.d,6):a.d,hp=Math.max(1,Math.floor(a.tarn*(die/2+.5))+a.tarn*mod(st.CON));
  let sk=(JOBB_SK.find(([k])=>y.includes(k))||[0,[]])[1].slice();(a.sk||[]).forEach(s=>{if(!sk.includes(s))sk.push(s);});
  if(p.ras==="Halvalv"||p.ras==="Alv")if(!sk.includes("Uppfattning"))sk.push("Uppfattning");
  if(p.alder<13)sk=[];
  const SKA={"Atletik":"STR","Akrobatik":"DEX","Fingerfärdighet":"DEX","Smyga":"DEX","Arkana":"INT","Historia":"INT","Undersöka":"INT","Natur":"INT","Religion":"INT","Djurhantering":"WIS","Insikt":"WIS","Medicin":"WIS","Uppfattning":"WIS","Överlevnad":"WIS","Bedra":"CHA","Hota":"CHA","Uppträda":"CHA","Övertyga":"CHA"};
  const sf=sk.map(s=>s+" "+sg(mod(st[SKA[s]])+a.tr));
  const pass=10+mod(st.WIS)+(sk.includes("Uppfattning")?a.tr:0);
  const fin=a.fin||(st.DEX>st.STR&&a.n!=="Barn"&&a.n!=="Vakt"&&a.n!=="Veteran");const am=mod(fin?st.DEX:st.STR);
  const ac=a.n==="Vanlig medborgare"||a.n==="Barn"||a.n==="Akolyt"?10+mod(st.DEX):a.ac;
  const atk=a.n==="Barn"?`${a.vap}. +${am+0} att slå, 1 skada`:`${a.vap}. ${sg(am+a.tr)} att slå, ${a.dm}${am?sg(am):""} skada`;
  const fart=ra.fart,sprak=["Allmänna"].concat(ra.sprak?[ra.sprak]:[]);
  if(/student|lärare|bibliotek|kopist|präst|novis|apotekare|laboratorie|skrivare/.test(y)&&R()<.5)sprak.push(val(R,["Himmelska","Orkiska","Dvärgiska","Alviska","Latin-liknande gammalspråk"]));
  const lev=ra.lev,hum=p.alder;let real=hum;if(lev!==1){real=Math.round(p.alder*lev*(0.9+R()*.2));}
  return{st,skn:sk,vap:a.vap,dm:a.dm,fin,kid:a.n==='Barn',mod:AB.map(k=>mod(st[k])),hp,hd:`${a.tarn}d${die}${mod(st.CON)?sg(mod(st.CON)*a.tarn):""}`,ac,fart,arket:a.n,cr:a.cr,storl:p.alder<13&&ra.storl==="Medium"?"Liten (barn)":ra.storl,sk:sf,pass,mork:ra.mork,sprak,drag:ra.drag,atk,realAlder:real,tr:a.tr};}
const KONYRKE={k:{"kammartjänare":"kammarpiga","stalldräng":"stallpiga","krögare":"värdinna","värdshusvärd":"värdshusvärdinna","dörrvakt":"dörrvakt","springpojke/springflicka":"springflicka","kökskarl":"kökspiga","hovmästare":"hovmästarinna"},m:{"kammarpiga":"kammartjänare","skänkpiga":"skänkkarl","kökspiga":"kökspojke","uppasserska":"uppasserare","tvätterska":"tvättare","sömmerska":"skräddare","springpojke/springflicka":"springpojke","stallpiga":"stalldräng"}};
// yrken som inte passar åldern byts mot något som gör det
function alderYrke(p,R){const y=p.yrke,a=p.alder;
  if(y==="student"&&a>26)return R()<.5?"lärare":"bibliotekarie";
  if(/lärling$/.test(y)&&a>22)return y.replace("lärling","biträde");
  if(y==="smedsgesäll"&&a>28)return"smed";
  if(y==="gesäll"&&a>30)return"hantverkare";
  if(/^(fiskare|sjöman)$/.test(y)&&a>58)return"nätknytare";
  if(/^(lastare|bärare|hamnarbetare|packare)$/.test(y)&&a>58)return"vaktman";
  if(/^(kusk|stalldräng|stallpiga)$/.test(y)&&a>58)return"portvakt";
  if(/^(springpojke|springflicka)/.test(y)&&a>15)return"budbärare";
  if(a<18&&/^(skräddare|repslagare|tunnbindare|båtbyggare|pilmakare|bokbindare|pappersmakare|laboratorieassistent|palatsvakt|nattväktare|tullvakt|klockare|gravgrävare|almosutdelare|kurir|vaktmästare)$/.test(y))return y+" (lärling)";
  if(y==="lärare"&&a<25)return"student";
  if(y==="bibliotekarie"&&a<22)return"kopist";
  if(y==="sergeant"&&a<28)return"soldat";
  if(y==="hovmästare"&&a<30)return"tjänare";
  if((y==="smed"||y==="vapensmed")&&a<20)return"smedsgesäll";
  if((y==="bokhållare"||y==="handlare"||y==="kassör"||y==="kryddhandlare")&&a<20)return"butiksbiträde";
  if((y==="skatteräknare"||y==="ämbetsman")&&a<24)return"skrivare";
  if((y==="trädgårdsmästare"||y==="kock"||y==="instrumentmakare"||y==="apotekare")&&a<20)return y==="kock"?"kökspiga":"verkstadsarbetare";
  return y;}
function konYrke(y,kon){const t=KONYRKE[kon];if(!t)return y;return t[y]||y;}
function fullHushall(di,i,id,H){const dt=LAY.D[di].typ,b=CACHE[di].bygg[i];
  if(dt==="adel"&&b.typ==="Bostad"){H.forEach(p=>{if(p.roll==="husfar"||p.roll==="husmor")p.yrke=p.kon==="k"?"adelsdam":"adelsman";else if(p.roll==="make"||p.roll==="maka")p.yrke=p.kon==="k"?"adelsdam":"adelsman";else if(p.roll==="barn"&&p.alder>=16)p.yrke="adelsarvinge";});}
  H.forEach(p=>{p.hem=id;p.yrke=konYrke(alderYrke(p,mkRng(CITY.namn+"|ald|"+id+"|"+p.nr)),p.kon);});tilldelaRas(H,id,dt);H.forEach(p=>{p.stat=statta(p,id,dt);skapaBeskrivning(p,id);});return H;}
const SKA={"Atletik":"STR","Akrobatik":"DEX","Fingerfärdighet":"DEX","Smyga":"DEX","Arkana":"INT","Historia":"INT","Undersöka":"INT","Natur":"INT","Religion":"INT","Djurhantering":"WIS","Insikt":"WIS","Medicin":"WIS","Uppfattning":"WIS","Överlevnad":"WIS","Bedra":"CHA","Hota":"CHA","Uppträda":"CHA","Övertyga":"CHA"};
// Effektiva värden = genererade + DM:ens ändringar (ov)
function effStat(p,o){const ov=(o&&o.ov)||{},g=p.stat,s=Object.assign({},g),st=Object.assign({},g.st);
  AB.forEach(k=>{if(ov[k]!=null&&ov[k]!=="")st[k]=+ov[k];});s.st=st;s.mod=AB.map(k=>mod(st[k]));
  const ras=ov.ras||p.ras;s.ras=ras;if(ov.ras&&ov.ras!==p.ras){const ra=RASER[ras];s.drag=ra.drag;s.mork=ra.mork;s.sprak=["Allmänna"].concat(ra.sprak?[ra.sprak]:[]);s.fart=ra.fart;s.storl=ra.storl;}
  if(ov.fart!=null&&ov.fart!=="")s.fart=+ov.fart;if(ov.arket)s.arket=ov.arket;if(ov.cr)s.cr=ov.cr;
  s.realAlder=ov.alder!=null&&ov.alder!==""?+ov.alder:g.realAlder;
  if(ov.ac!=null&&ov.ac!=="")s.ac=+ov.ac;if(ov.hp!=null&&ov.hp!==""){s.hp=+ov.hp;s.hd=null;}
  s.sf=s.skn.map(k=>k+" "+sg(mod(st[SKA[k]])+g.tr));
  s.pass=10+mod(st.WIS)+(s.skn.includes("Uppfattning")?g.tr:0);
  const am=mod(s.fin?st.DEX:st.STR);s.atk=ov.atk||(s.kid?`${s.vap}. 1 skada`:`${s.vap}. ${sg(am+g.tr)} att slå, ${s.dm}${am?sg(am):""} skada`);
  s.extra=ov.extra||"";return s;}
function visaAlder(p,o){const s=effStat(p,o);return s.realAlder;}
function statHtml(p,o){const s=effStat(p,o),e=(k,i)=>`<td><b>${SK_SV[k]}</b><br>${s.st[k]} (${sg(s.mod[i])})</td>`;
  return `<div class="sb"><b>${esc(s.arket)}</b> · ${esc(s.storl)} ${esc(s.ras.toLowerCase())}${s.realAlder!==p.alder?` · ser ut som ${p.alder}`:""} · CR ${esc(s.cr)}<br>
  <b>AK</b> ${s.ac} · <b>HP</b> ${s.hp}${s.hd?` (${s.hd})`:""} · <b>Fart</b> ${s.fart} ft (${(s.fart*.3).toFixed(1).replace(".",",")} m)
  <table><tr>${AB.map((k,i)=>e(k,i)).join("")}</tr></table>
  ${s.sf.length?`<b>Färdigheter</b> ${esc(s.sf.join(", "))}<br>`:""}<b>Sinnen</b> ${s.mork?`mörkerseende ${s.mork} ft, `:""}passiv Uppfattning ${s.pass}<br><b>Språk</b> ${esc(s.sprak.join(", "))}<br><b>Rasdrag</b> ${esc(s.drag)}<br><b>Attack</b> ${esc(s.atk)}${s.extra?`<br><b>Särskilt</b> ${esc(s.extra).replace(/\n/g,"<br>")}`:""}</div>`;}
// ===== UTSEENDE I TEXT OCH INTRESSEN =====
const INT_ALLA=["fiske","kortspel","tärningsspel","brädspel som schack och tafl","hästar","musik och sång","att dricka öl på krogen","att odla i trädgården","matlagning och bakning","jakt","att snida i trä","att läsa och skriva","teater och gatuspel","hundar","att sy och brodera","att gå på marknaden","skvaller och nyheter","att samla på mynt","spel om pengar","bön och gudstjänst","att vandra i skogen","att spela instrument","att pyssla med hantverk","att berätta historier","tävlingar och vadslagning","djur och fåglar","örter och läkekonst","att höra om främmande länder","vapen och strider","båtar och segling"];
const INT_BARN=["att leka kurragömma","att klättra på tak","att jaga katter","att samla snäckor","att rita i sanden","boll och lekar","att sjunga ramsor","att följa efter vakterna","att leka krig med pinnar","djur"];
const INT_ÄLDRE=["att berätta om gamla tider","att sticka","schack","att mata duvor","att sköta en liten täppa","att sitta och se på folk","att prata med grannarna","att minnas gamla vänner"];
const INT_RAS={"Dvärg":["ölbryggning","stenhuggning","att diskutera släktens ära"],"Alv":["dikt och sång","stjärnskådning","att göra vackra små föremål"],"Halvling":["matlagning","trädgårdsarbete","att dricka te med grannarna"],"Gnom":["uppfinningar","att meka med små maskiner","att samla på märkliga föremål"],"Halvalv":["att läsa och skriva dikter","att resa i tankarna"],"Halvork":["armbrytning","jakt","att hugga ved"],"Drakfödd":["hederstävlingar","släktsagor","att putsa sina vapen"],"Tiefling":["teater","att samla på rykten","att rita konstiga tecken"]};
const INT_JOBB=[["fiskare","att laga nät"],["sjöman","sjömansvisor"],["smed","att smida små prydnader"],["bagare","nya brödrecept"],["krögare","att lyssna på resenärer"],["kopist","vackra bokstäver"],["student","att tänka på den stora filosofin"],["soldat","vapenövningar"],["skrivare","att samla på bläck och papper"],["präst","bön och tankar om det gudomliga"],["handel","att pruta"],["tjänare","skvaller om herrskapet"],["dagsverkare","kortspel om småpengar"],["tiggare","att lyssna på gatuskvaller"]];
function skapaBeskrivning(p,id){const R=mkRng(CITY.namn+"|besk|"+id+"|"+p.nr),yl=p.yrke.toLowerCase();let pool;
  if(p.alder<13)pool=INT_BARN;else if(p.alder>=62)pool=INT_ÄLDRE.concat(INT_ALLA.slice(0,8));else pool=INT_ALLA;
  const pr=[];const jk=INT_JOBB.find(([k])=>yl.includes(k));if(jk)pr.push(jk[1]);(INT_RAS[p.ras]||[]).forEach(x=>pr.push(x));
  let a=(pr.length&&R()<.5)?pr[Math.floor(R()*pr.length)]:pool[Math.floor(R()*pool.length)],b=a,t=0;while(b===a&&t++<20)b=pool[Math.floor(R()*pool.length)];
  p.intr=[a,b];p.drakfarg=["röda","blå","gröna","svarta","vita","kopparfärgade","guldfärgade","silverfärgade"][Math.floor(R()*8)];p.tieHud=["mörkröd","lila","blåaktig","askgrå","rosa"][Math.floor(R()*5)];}
function hammare(p,ras){const k=p.kon==="k";switch(ras){
  case"Dvärg":return k?"bred och stark med långa flätor":"bred och stark med ett kraftigt skägg";
  case"Alv":return "smal och rank med spetsiga öron och skarpa drag";
  case"Halvling":return "liten till växten med runda kinder och stora fötter";
  case"Gnom":return "liten och livlig med stor näsa och glittrande ögon";
  case"Halvalv":return "med lätt spetsiga öron och fina drag";
  case"Halvork":return "med kraftig underkäke och små betar";
  case"Drakfödd":return `med ${p.drakfarg} fjäll över huden och en kraftig, ödleliknande haka`;
  case"Tiefling":return `med ${p.tieHud} hy, små horn och en smal svans`;
  default:return "";}}
function utseendeText(p,o){const s=effStat(p,o),ras=s.ras,k=p.kon==="k",a=p.alder,pr=k?"hon":"han";
  const barn=a<13,sub=barn?(k?"flicka":"pojke"):(a<20?(k?"ung kvinna":"ung man"):(a>=62?(k?"äldre kvinna":"äldre man"):(k?"kvinna":"man")));
  const alderTxt=barn?`på ${a} år`:a<20?"i tonåren":a<30?"i tjugoårsåldern":a<40?"i trettioårsåldern":a<50?"i fyrtioårsåldern":a<60?"i femtioårsåldern":a<70?"i sextioårsåldern":"i hög ålder";
  const rasT=hammare(p,ras),liten=["Halvling","Gnom","Alv","Dvärg"].includes(ras);
  let hår=p.hår;if(a<45&&/grått|vitt/.test(hår))hår="mörkbrunt hår";
  let t=`${p.fornamn} är en ${liten||barn?"":p.kropp+" "}${sub} ${alderTxt}`;
  if(ras!=="Människa")t+=`, ${ras.toLowerCase()}`;
  if(rasT)t+=`, ${rasT}`;
  t+=hår==="skallig"?`, skallig, med ${p.ögon}.`:`, med ${hår} och ${p.ögon}.`;
  t+=` Det som sticker ut: ${p.sarkdrag.replace(/\bhen\b/g,pr)}.`;return t;}
function beskrivHtml(p,o){const ut=o&&o.utseende?o.utseende:utseendeText(p,o),it=o&&o.intr?o.intr:(p.intr[0]+" samt "+p.intr[1]);return `<div class="ut">${esc(ut)}<br><b>Intressen:</b> ${esc(it)}.</div>`;}
