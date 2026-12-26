/* vh.js – gemensamt för alla sidor: kontakt med kalkylarket, DM-inloggning och spelarkod.
   Inget lösenord finns i den här filen. Det kontrolleras av kalkylarkets kod (Code.gs). */
window.VH=(function(){
"use strict";
const ADR="https://script.google.com/macros/s/AKfycbz58adKsUWUQgv5FEJBxwIWlAvczTZ64HdybbQpbwQRGSL1x9EcZGcHtXusIwUkJcfD/exec";
const q=new URLSearchParams(location.search),visning=q.has("spelare");
const las=k=>{try{return localStorage.getItem(k)||"";}catch(e){return"";}},satt=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k);}catch(e){}};
// personlig länk: ?jag=KOD sparas på enheten och tas bort ur adressfältet
if(q.get("jag")){satt("vh_jag",q.get("jag").trim().toUpperCase());q.delete("jag");try{history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:"")+location.hash);}catch(e){}}
let kod=visning?"":las("vh_dm");const dm=!!kod;
const GAMMAL="Kalkylarket har fortfarande den gamla koden. Klistra in nya Code.gs i Apps Script och distribuera en ny version.";
const nat=async(u,o)=>{try{return await fetch(u,o);}catch(x){const e=new Error("Får ingen kontakt med kalkylarket. Kontrollera nätet och försök igen.");e.nat=true;throw e;}};
let utloggad=false;
function felKod(){if(utloggad)return;utloggad=true;satt("vh_dm","");alert("DM-lösenordet gäller inte längre på den här enheten. Logga in igen.");location.reload();}
async function hamta(param){const r=await nat(ADR+"?"+(param||"")+(kod?(param?"&":"")+"kod="+encodeURIComponent(kod):""));const j=await r.json();
  if(j&&(j.fel==="kod"||j.fel==="ejsatt")){if(dm)felKod();throw new Error("kod");}return j;}
async function rapost(o,param){const r=await nat(ADR+(param?"?"+param:""),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(o)});const t=await r.text();try{return JSON.parse(t);}catch(e){throw new Error(t==="Success"?GAMMAL:"Kalkylarket svarade inte som väntat");}}
/* skicka: objekt (a:"…") eller en hel flik som lista. Kastar fel med läsbar text om det inte sparades. */
async function skicka(o,sheet){let j;
  if(Array.isArray(o)){if(!dm)throw new Error("Bara DM kan spara");j=await rapost(o,(sheet?"sheet="+encodeURIComponent(sheet)+"&":"")+"kod="+encodeURIComponent(kod));}
  else j=await rapost(Object.assign({},o,dm?{kod}:{}));
  if(!j||!j.ok){if(j&&(j.fel==="kod"||j.fel==="ejsatt")){if(dm)felKod();throw new Error("Du är inte inloggad som DM");}throw new Error(j&&j.fel||"Okänt fel");}return j;}

/* ---------- dialogrutor ---------- */
const st=document.createElement("style");st.textContent=`
.vh-d{border:1px solid #447a82;border-radius:14px;background:#162a2e;color:#fff;padding:18px;width:min(380px,calc(100vw - 32px));box-sizing:border-box;font:15px/1.45 "Segoe UI",system-ui,sans-serif}
.vh-d::backdrop{background:rgba(0,0,0,.6)}.vh-d h2{margin:0 0 8px;font:700 21px/1.2 "Palatino Linotype",Palatino,Georgia,serif;color:#f2c94c}
.vh-d p{margin:0 0 12px;color:#d5e3e5}.vh-d input{width:100%;box-sizing:border-box;font-size:16px;padding:12px;border-radius:9px;border:1px solid #447a82;background:#0b1d21;color:#fff;margin:0 0 6px}
.vh-d label{display:flex;gap:8px;align-items:center;min-height:36px;margin:0 0 6px;color:#d5e3e5;font-size:14px;text-transform:none}.vh-d label input{width:20px;height:20px;margin:0;flex:none}
.vh-d .fel{color:#ffb4a8;min-height:0;margin:0 0 10px}.vh-d .fel:empty{display:none}
.vh-d button{display:block;width:100%;min-height:46px;margin:0 0 8px;border:0;border-radius:9px;background:#2a4d53;color:#fff;font:600 15px "Segoe UI",system-ui,sans-serif;cursor:pointer}.vh-d button.g{background:#f2c94c;color:#0b1d21}.vh-d button:disabled{opacity:.6}
.vh-d button:focus-visible,.vh-d input:focus-visible{outline:3px solid #f2c94c;outline-offset:1px}`;document.head.appendChild(st);
function ruta(html){const d=document.createElement("dialog");d.className="vh-d";d.innerHTML=html;document.body.appendChild(d);d.addEventListener("close",()=>d.remove());d.showModal();return d;}
function fraga({rub,txt,knapp,typ,auto,gor}){const d=ruta(`<form method="dialog"><h2>${rub}</h2><p>${txt}</p><input id="vh-in" type="${typ||"text"}" autocomplete="${auto||"off"}" autocapitalize="none" spellcheck="false" aria-label="${rub}">${typ==="password"?'<label><input type="checkbox" id="vh-visa"> Visa lösenordet</label>':""}<p class="fel" role="alert"></p><button class="g" type="submit">${knapp}</button><button type="button" data-x>Avbryt</button></form>`);
  const i=d.querySelector("#vh-in"),f=d.querySelector(".fel"),b=d.querySelector(".g"),v=d.querySelector("#vh-visa");if(v)v.onchange=()=>{i.type=v.checked?"text":"password";};d.querySelector("[data-x]").onclick=()=>d.close();i.focus();
  d.querySelector("form").onsubmit=async e=>{e.preventDefault();const t=i.value.trim();if(!t)return i.focus();b.disabled=true;const bt=b.textContent;b.textContent="Kontrollerar…";f.textContent="";
    try{const r=await gor(t);if(r)f.textContent=r;else d.close();}catch(x){f.textContent=x.message;}b.disabled=false;b.textContent=bt;};return d;}
const omladda=()=>{try{sessionStorage.setItem("vh_ater","1");}catch(e){}location.reload();};
async function login(){let s;try{s=await(await fetch(ADR+"?a=status")).json();}catch(e){return alert("Får ingen kontakt med kalkylarket. Kontrollera nätet och försök igen.");}
  if(!s||!(s.v>=2))return alert(GAMMAL);const ny=!s.satt;
  fraga({rub:ny?"Välj ditt DM-lösenord":"Logga in som DM",txt:ny?"Minst 8 tecken. Det sparas i ditt kalkylark och behövs för att se hemligheter och ändra något.":"Skriv ditt DM-lösenord. Enheten kommer ihåg dig tills du loggar ut.",knapp:ny?"Spara lösenordet":"Logga in",typ:"password",auto:ny?"new-password":"current-password",
    gor:async t=>{const j=await rapost({a:"login",kod:t,ny});if(!(j.v>=2))return GAMMAL;if(!j.ok)return j.fel==="kod"?"Fel lösenord. Försök igen.":j.fel==="ejsatt"?"Inget lösenord är valt än. Stäng rutan och försök igen.":j.fel+".";satt("vh_dm",t);omladda();}});}
function meny(){if(visning)return location.assign(location.pathname);if(!dm)return login();
  const d=ruta(`<h2>Du är inloggad som DM</h2><button class="g" data-a="se">Se som spelare</button><button data-a="lank">Kopiera spelarnas länk</button><button data-a="byt">Byt lösenord</button><button data-a="ut">Logga ut</button><button data-a="x">Stäng</button>`);
  d.onclick=e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;if(a==="lank"){kopiera(bas()+"index.html",e.target);return;}d.close();
    if(a==="se"){const u=new URLSearchParams(location.search);u.set("spelare","");location.assign(location.pathname+"?"+u.toString().replace("spelare=","spelare"));}
    if(a==="ut"){satt("vh_dm","");omladda();}
    if(a==="byt")fraga({rub:"Nytt DM-lösenord",txt:"Minst 8 tecken. Andra enheter där du är inloggad måste logga in igen.",knapp:"Byt lösenord",typ:"password",auto:"new-password",gor:async t=>{await skicka({a:"bytkod",ny:t});satt("vh_dm",t);kod=t;}});};}
const bas=()=>location.origin+location.pathname.replace(/[^\/]*$/,"");
async function kopiera(t,knapp){let ok=false;try{await navigator.clipboard.writeText(t);ok=true;}catch(e){}if(ok&&knapp){const g=knapp.textContent;knapp.textContent="Kopierad ✓";setTimeout(()=>{knapp.textContent=g;},1600);}else if(!ok)prompt("Kopiera länken:",t);}
/* länkar mellan sidorna behåller "se som spelare" */
const lank=u=>visning?u+(u.includes("?")?"&":"?")+"spelare":u;

/* ---------- öppettider (samma tider som personalens arbetspass) ---------- */
const T={Bageri:{v:[5,11],s:[5,7],f:[5,11]},Krog:{v:[13,24],s:[16,27],sen:[2,4,5],f:[13,27]},Handel:{v:[8,17]},Hantverk:{v:[7,16],l:[7,13]},Tempel:{v:[6,16],s:[6,15],f:[6,16]},Kontor:{v:[8,16],l:0},Skola:{v:[9,15],l:0},Teater:{v:[11,21]}};
const ty=(typ,namn)=>{namn=namn||"";if(/^Bageri/i.test(namn)||typ==="Bageri")return"Bageri";if(/^Kolosseum/.test(namn)||/^Härbärge|^Hospital|^Lasarett|^Sjömanshem/.test(namn))return"";if(/^Teater/.test(namn))return"Teater";if(/^(Bank|Marknadshall|Gillehus)/.test(namn))return"Handel";if(/^(Bibliotek|Akademi|Universitet|Observatorium)/.test(namn))return"Skola";
  return{Handel:"Handel",Hantverk:"Hantverk",Taverna:"Krog",Värdshus:"Krog",Religiös:"Tempel",Stadshus:"Kontor",Skola:"Skola"}[typ]||"";};
const k2=h=>String(h===24?24:h%24).padStart(2,"0");
function tider(t,wd,hog){const r=T[t];if(!r)return null;const fest=hog&&(hog.typ==="fest"||hog.typ==="festival"&&(hog.dn===1||hog.dn===hog.dt)),son=wd===6||(hog&&hog.typ==="helg");
  if(fest)return r.f||null;if(son)return r.s||null;if(wd===5&&r.l!==undefined)return r.l||null;if(r.sen&&(r.sen.includes(wd)||hog&&hog.typ==="festival"))return[r.v[0],27];return r.v;}
/* veckotext, och "öppet nu" om dag och tid skickas med: di(0)=idag, di(-1)=igår */
function oppet(typ,namn,di,min){const t=ty(typ,namn);if(!t)return null;const r=T[t],f=a=>k2(a[0])+"–"+k2(a[1]);
  let vecka="Vardagar "+f(r.v);if(r.sen)vecka="Öppet "+f(r.v)+", ons, fre och lör till 03. Söndag "+f(r.s);else vecka=r.l===0?vecka+", stängt lördag och söndag":(r.l?vecka+", lördag "+f(r.l):"Måndag till lördag "+f(r.v))+(r.s?", söndag "+f(r.s):", stängt söndag");
  let nu="",ar=false;if(di){const i=di(0),g=di(-1),a=tider(t,i.wd,i.hog),b=tider(t,g.wd,g.hog),h=min/60;
    if(b&&b[1]>24&&h<b[1]-24){ar=true;nu="Öppet nu, stänger "+k2(b[1]);}else if(a&&h>=a[0]&&h<a[1]){ar=true;nu="Öppet nu, stänger "+k2(a[1]);}else if(a&&h<a[0])nu="Stängt nu, öppnar "+k2(a[0]);else nu=a?"Stängt för idag":"Stängt idag";}
  return{vecka,nu,ar};}
return{dm,visning,hamta,skicka,rapost,login,meny,lank,kopiera,bas,oppet,fraga,adr:ADR,
  get jag(){return las("vh_jag");},set jag(v){satt("vh_jag",v);}};
})();
