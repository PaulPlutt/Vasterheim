/* varor.js – sortiment och priser för butiker, hantverksbodar, apotek, krogar och torgförsäljare.
   Priser i koppar (cp): 1 sp = 10 cp, 1 gp = 100 cp. Grundpriser följer D&D 5e Player's Handbook; magiska/alkemiska
   prylar och egna varor är förslag som DM kan justera. Allt är deterministiskt per byggnad (samma butik = samma sortiment). */
(function(){
const G=x=>Math.round(x*100),S=x=>Math.round(x*10);
// [namn, pris i cp, taggar, effekt per kvalitet 1..5 (valfritt, ; skiljer)]
const RAW=`
Mjuk limpa|2|bak
Fullkornsbröd|3|bak
Kaka med honung|5|bak
Kanelbulle|8|bak
Festbakelse|S1|bak
Stor tårta (till 8 personer)|G2|bak
Ost, en bit (PHB)|S1|bak mat
Skinka, hel|G1|kott
Rökt korv (1 lb)|S1|kott
Salt kött (1 lb)|5|kott
Färskt kött, steka (1 lb)|S1|kott
Kyckling, slaktad|S2|kott
Fläskkotlett (1 lb)|S1|kott
Ox, hel (levande)|G15|kott
Get (levande)|G1|kott
Gris (levande)|G3|kott
Får (levande)|G2|kott
Ko (levande)|G10|kott
Färsk fisk (1 lb)|3|fisk
Saltad fisk (1 lb)|S1|fisk
Rökt fisk (1 lb)|S1|fisk
Ål, rökt (1 lb)|S3|fisk
Ostron (dussin)|S2|fisk
Fiskeredskap (PHB)|G1|fisk gear
Ingefära (1 lb)|G1|krydda
Kanel (1 lb)|G2|krydda
Peppar (1 lb)|G2|krydda
Kryddnejlika (1 lb)|G3|krydda
Saffran (1 lb)|G15|krydda
Salt (1 lb)|5|krydda mat
Honung (en kruka)|S5|krydda mat
Torkade örter (en bunt)|S1|krydda
Vetemjöl (1 lb)|2|krydda mat
Vete (1 lb)|1|krydda mat
Bok (PHB)|G25|bok gear
Bläck, 1 oz flaska|G10|bok gear
Bläckpenna|2|bok gear
Papper, ett ark|S2|bok gear
Pergament, ett ark|S1|bok gear
Kartfodral eller skriftrulle|G1|bok gear
Förseglingsvax|S5|bok gear
Besvärjelsebok|G50|bok
Lärobok (hantverk, ca 100 sidor)|G15|bok
Karta över regionen|G10|bok
Trollformelrulle: trick (föreslaget)|G50|bok 3
Trollformelrulle: nivå 1 (föreslaget)|G75|bok 3
Trollformelrulle: nivå 2 (föreslaget)|G150|bok 4
Vardagskläder (PHB)|S5|klader
Resekläder (PHB)|G2|klader
Fina kläder (PHB)|G15|klader 3
Dräkt/kostym (PHB)|G5|klader
Kåpa/ämbetsdräkt (PHB)|G1|klader
Pälsmantel|G10|klader
Handskar|S2|klader
Hatt|S2|klader
Silkesskjorta|G8|klader 3
Hovdräkt (föreslaget)|G60|klader 5
Sjal|S1|klader tyg
Resväska av tyg|S5|klader
Stövlar (ett par)|S5|skor
Sandaler (ett par)|S1|skor
Fina läderskor (ett par)|G2|skor 3
Ridstövlar (ett par)|G3|skor
Vinterstövlar med foder|G1|skor
Bomullstyg (1 kvadratyard)|S5|tyg
Ylletyg (1 kvadratyard)|S3|tyg
Linnetyg (1 kvadratyard)|S8|tyg
Silke (1 kvadratyard)|G10|tyg 4
Filt (PHB)|S5|tyg gear
Sovsäck (PHB)|G1|tyg gear
Tält, tvåmans (PHB)|G2|tyg gear
Segelduk (1 kvadratyard)|S4|tyg
Vävnadsverktyg (PHB)|G1|tyg verktyg
Läderrem|S1|lader
Läderrock (arbetsförkläde)|G2|lader
Ridsadel (PHB)|G10|lader
Packsadel (PHB)|G5|lader
Militärsadel (PHB)|G20|lader
Sadelväskor (PHB)|G4|lader
Betsel och bett (PHB)|G2|lader
Ryggsäck (PHB)|G2|lader gear
Vattenskinn (PHB)|S2|lader gear
Bälteväska (PHB)|S5|lader gear
Kogger (PHB)|G1|lader gear
Läderrustning (PHB)|G10|lader rustning
Nitläder (PHB)|G45|lader rustning 3
Hudrustning (PHB)|G10|lader rustning
Vadderad rustning (PHB)|G5|lader rustning
Läderverktyg (PHB)|G5|lader verktyg
Tunna/fat (PHB)|G2|tunna gear
Kista (PHB)|G5|tunna gear
Hink (PHB)|5|tunna gear
Korg (PHB)|S4|tunna gear
Kruka av järn (PHB)|G2|tunna gear
Flaska av glas (PHB)|G2|tunna gear
Kanna/tillbringare (PHB)|2|tunna gear
Dryckeskärl/stop (PHB)|2|tunna gear
Ölfat, 10 gallon (föreslaget)|G3|tunna
Ale, gallon (PHB)|S2|brygd
Ale, sejdel (PHB)|4|brygd
Öl, lagrat (sejdel)|8|brygd 3
Vin, vanligt, kanna (PHB)|S2|brygd
Vin, fint, flaska (PHB)|G10|brygd 4
Mjöd, kanna|S3|brygd
Starksprit (flaska)|S8|brygd
Bryggverktyg (PHB)|G20|brygd verktyg
Rep av hampa, 50 fot (PHB)|G1|rep gear
Rep av silke, 50 fot (PHB)|G10|rep gear 4
Kätting, 10 fot (PHB)|G5|rep gear
Hake, kast- (PHB)|G2|rep gear
Block och talja (PHB)|G1|rep gear
Nät (PHB)|G1|rep gear fisk
Klätterutrustning (PHB)|G25|rep gear
Stege, 10 fot (PHB)|S1|trä gear
Stav, 10 fot (PHB)|5|trä gear
Fackla (PHB)|1|gear
Ljus (PHB)|1|gear
Lampa (PHB)|S5|gear lampa
Lykta, tubformad (PHB)|G5|gear lampa
Lykta, fokuserad (PHB)|G10|gear lampa
Lampolja, flaska (PHB)|S1|gear lampa
Tändstål (PHB)|S5|gear
Hammare (PHB)|G1|gear verktyg smide
Släggha (PHB)|G2|gear verktyg smide
Kofot (PHB)|G2|gear verktyg smide
Spade (PHB)|G2|gear verktyg smide
Hacka, gruvarbetar- (PHB)|G2|gear verktyg smide
Järnspikar, 10 st (PHB)|G1|gear
Piton (PHB)|5|gear
Lås (PHB)|G10|gear smide
Handbojor (PHB)|G2|gear smide
Fotanglar (caltrops), 20 st (PHB)|G1|gear smide
Kullager, 1000 st (PHB)|G1|gear smide
Stålspegel (PHB)|G5|gear smide
Vågskål, handelsmans (PHB)|G5|gear
Förstoringsglas (PHB)|G100|gear 4
Timglas (PHB)|G25|gear 3
Kikare (PHB)|G1000|gear 5
Visselpipa (PHB)|5|gear
Ringklocka (PHB)|G1|gear
Tvål (PHB)|2|gear tvatt
Provianten, en dag (PHB)|S5|gear mat
Fällor, jakt- (PHB)|G5|gear smide
Vattentät kappa (PHB)|G1|gear klader
Läkarväska (PHB)|G5|gear apotek
Signetring (PHB)|G5|smycke gear
Helig symbol: amulett (PHB)|G5|smycke gear
Helig symbol: emblem (PHB)|G5|smycke gear
Helig symbol: relikskrin (PHB)|G5|smycke gear
Parfym, flaska (PHB)|G5|smycke apotek
Kristallkula (PHB)|G10|smycke gear
Silverring|G5|smycke
Guldring|G25|smycke 3
Pärlhalsband|G100|smycke 4
Diamantring|G500|smycke 5
Silverkedja|G15|smycke
Guldbägare|G50|smycke 4
Ädelsten, liten (10 gp)|G10|smycke
Ädelsten, medelstor (50 gp)|G50|smycke 3
Ädelsten, stor (100 gp)|G100|smycke 4
Kronjuvel (föreslaget)|G1000|smycke 5
Silver (1 lb)|G5|smycke
Guld (1 lb)|G50|smycke 4
Läkedryck (Potion of Healing, PHB 50 gp)|G50|apotek|Läker 1d4+1 och 25 % risk att ingenting händer;Läker 2d4;Läker 2d4+2 (standard);Läker 2d4+4;Läker 4d4+4 (som Greater Healing)
Motgift (Antitoxin, PHB)|G50|apotek|Gäller bara 10 min och 25 % risk verkningslöst;Gäller 30 min;Fördel mot gift i 1 timme (standard);1 timme, inga biverkningar;2 timmar
Heligt vatten (PHB)|G25|apotek|1d6 strålande skada mot odöda/demoner;1d6+1;2d6 strålande (standard);2d6+2;3d6
Syra, flaska (PHB)|G25|apotek|1d6 skada;1d6+2;2d6 (standard);2d6+2;3d6
Alkemisk eld (PHB)|G50|apotek|1d4, slocknar lätt;1d4+1;1d4 per runda (standard);1d6 per runda;1d8 per runda
Grundgift, flaska (PHB)|G100|apotek|SR 8 och 25 % utspätt;SR 9;SR 10, 1d4 gift (standard);SR 11;SR 13
Sömndryck (föreslaget)|G30|apotek|Ger sömn i 10 min vid SR 10;SR 11;SR 12, 1 timme (standard);SR 13;SR 15
Örtte mot feber (föreslaget)|S5|apotek
Balsam för sår (föreslaget)|G2|apotek|Ger ingenting mer än värme;Läker 1 HP;Läker 1d4 HP;Läker 1d4+2;Läker 2d4
Salva mot brännskador (föreslaget)|G3|apotek
Örtsamlarsats (PHB)|G5|apotek verktyg
Alkemistens utrustning (PHB)|G50|apotek verktyg
Giftblandarsats (PHB)|G50|apotek verktyg 3
Komponentpåse (PHB)|G25|apotek gear
Druidfokus: misteltein (PHB)|G1|apotek
Kristall (PHB, fokus)|G10|apotek
Trollstav (PHB, fokus)|G5|apotek
Klubba (PHB)|S1|vapen
Dolk (PHB)|G2|vapen
Stor klubba (PHB)|S2|vapen
Handyxa (PHB)|G5|vapen
Kastspjut (PHB)|S5|vapen
Lätt hammare (PHB)|G2|vapen
Spikklubba (PHB)|G5|vapen
Kampstav (PHB)|S2|vapen trä
Skära (PHB)|G1|vapen
Spjut (PHB)|G1|vapen
Lätt armborst (PHB)|G25|vapen 3
Kastpil (PHB)|5|vapen
Kortbåge (PHB)|G25|vapen 3 trä
Slunga (PHB)|S1|vapen
Stridsyxa (PHB)|G10|vapen
Stridsgissel (Flail, PHB)|G10|vapen
Glaive (PHB)|G20|vapen 3
Storyxa (PHB)|G30|vapen 3
Storsvärd (PHB)|G50|vapen 4
Hillebard (PHB)|G20|vapen 3
Lans (PHB)|G10|vapen
Långsvärd (PHB)|G15|vapen
Maul (PHB)|G10|vapen
Morgonstjärna (PHB)|G15|vapen
Pik (PHB)|G5|vapen
Rapir (PHB)|G25|vapen 3
Sabel (PHB)|G25|vapen 3
Kortsvärd (PHB)|G10|vapen
Treudd (PHB)|G5|vapen
Krigspik (PHB)|G5|vapen
Stridshammare (PHB)|G15|vapen
Piska (PHB)|G2|vapen
Blåsrör (PHB)|G10|vapen 3
Handarmborst (PHB)|G75|vapen 4
Tungt armborst (PHB)|G50|vapen 4
Långbåge (PHB)|G50|vapen 4 trä
Pilar, 20 st (PHB)|G1|vapen trä
Armborstbultar, 20 st (PHB)|G1|vapen trä
Slungkulor, 20 st (PHB)|4|vapen
Ringbrynja (PHB)|G30|rustning
Brynjeskjorta (PHB)|G50|rustning 3
Fjällrustning (PHB)|G50|rustning 3
Kyrass (PHB)|G400|rustning 4
Halv plåtrustning (PHB)|G750|rustning 5
Kedjebrynja (PHB)|G75|rustning
Skenpansar (PHB)|G200|rustning 4
Plåtrustning (PHB)|G1500|rustning 5
Sköld (PHB)|G10|rustning trä
Smedsverktyg (PHB)|G20|smide verktyg
Skomakarverktyg (PHB)|G5|skor verktyg
Snickarverktyg (PHB)|G8|trä verktyg
Murarverktyg (PHB)|G10|verktyg
Trädsnidarverktyg (PHB)|G1|trä verktyg
Krukmakarverktyg (PHB)|G10|verktyg
Guldsmedsverktyg (PHB)|G25|smycke verktyg
Tinkerverktyg (PHB)|G50|smide verktyg
Kokverktyg (PHB)|G1|verktyg mat
Kalligrafiverktyg (PHB)|G10|bok verktyg
Kartritarverktyg (PHB)|G15|bok verktyg
Målarverktyg (PHB)|G10|verktyg
Glasblåsarverktyg (PHB)|G30|verktyg
Navigatörsverktyg (PHB)|G25|verktyg 3
Tjuvverktyg (PHB)|G25|verktyg 3
Förklädnadssats (PHB)|G25|verktyg 3
Förfalskarsats (PHB)|G15|verktyg 3
Tärningsset (PHB)|S1|spel
Spelkort (PHB)|S5|spel
Drakschack (PHB)|G1|spel
Tre-drakars-spelet (PHB)|G1|spel
Fiol (PHB)|G30|instrument 3
Flöjt (PHB)|G2|instrument
Luta (PHB)|G35|instrument 3
Lyra (PHB)|G30|instrument 3
Trumma (PHB)|G6|instrument
Horn (PHB)|G3|instrument
Pipflöjt (PHB)|G12|instrument
Säckpipa (PHB)|G30|instrument
Dulcimer (PHB)|G25|instrument
Skalmeja (PHB)|G2|instrument
Åsna eller mula (PHB)|G8|djur
Ponny (PHB)|G30|djur
Ridhäst (PHB)|G75|djur 3
Dragdjur, häst (PHB)|G50|djur
Krigshäst (PHB)|G400|djur 5
Kamel (PHB)|G50|djur
Mastiff (PHB)|G25|djur
Foder, en dag (PHB)|5|djur
Stallplats, en dag (PHB)|S5|djur
Kärra (PHB)|G15|djur trä
Vagn (PHB)|G35|djur trä
Släde (PHB)|G20|djur trä
Vagn med tak, resvagn (PHB)|G100|djur trä 4
Stridsvagn (PHB)|G250|djur trä 5
Roddbåt (PHB)|G50|djur trä
Flodpråm (PHB)|G3000|djur 5
`;
const ITEMS=RAW.trim().split("\n").map(l=>{const q=l.split("|");let pr=q[1];const v=/^G/.test(pr)?G(+pr.slice(1)):/^S/.test(pr)?S(+pr.slice(1)):+pr;
  const tg=q[2].split(" ");let min=1;const mn=tg.find(t=>/^\d$/.test(t));if(mn)min=+mn;return{n:q[0],cp:v,tg:tg.filter(t=>!/^\d$/.test(t)),min,eff:q[3]?q[3].split(";"):null};});
// ---- byggnadstyp -> vilka taggar den säljer
const POOL={Handelsbod:["gear","lampa","mat"],Bageri:["bak"],Slaktare:["kott"],Helare:["*"],Kryddhandel:["krydda"],Bokhandel:["bok"],Skräddare:["klader"],Apotek:["apotek"],
 Guldsmed:["smycke"],Tvätteri:[],Smedja:["vapen","rustning","smide"],Snickare:["trä"],Skomakare:["skor"],Vävare:["tyg"],Garvare:["lader"],Tunnbindare:["tunna"],Bryggeri:["brygd"],
 Repslagare:["rep"],Fiskhandel:["fisk"],Fiskmarknad:["fisk"]};
const NAMNTYP=(n)=>{for(const k of Object.keys(POOL))if(n.indexOf(k)===0)return k;return/^Krogen|^Taverna/.test(n)?"Krogen":/^Värdshus/.test(n)?"Värdshuset":null;};
const KVAL=["Kass","Enkel","Vanlig","Fin","Mästerlig"],MULT=[0.55,0.8,1,1.6,2.8],STJARNOR=["★☆☆☆☆","★★☆☆☆","★★★☆☆","★★★★☆","★★★★★"];
const KVTXT=["slitet och sköra, går sönder lätt (förslag: 25 % risk att det inte fungerar)","enkelt utfört","gediget standardutförande","fint utfört, håller länge","mästerligt hantverk, med prestige"];
// bostad/standard per stadsdelstyp (basnivå 1–5)
const RIK={palats:4.6,adel:4.4,katedral:3.6,akademi:3.7,marknad:3.3,borgare:3,garnison:2.6,hamn:2.5,hantverk:2.9,kakstad:1.5,lant:2.4};
const hs=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return((h>>>0)%100000)/100000;};
function mkr(seed){let a=Math.floor(hs(seed)*4294967296)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function fmt(cp){cp=Math.round(cp);if(cp<=0)return"0 cp";const g=Math.floor(cp/100),s=Math.floor((cp%100)/10),c=cp%10,o=[];if(g)o.push(g.toLocaleString("sv-SE")+" gp");if(s)o.push(s+" sp");if(c)o.push(c+" cp");return o.slice(0,g>=10?1:2).join(" ");}
function tierFor(dTyp,id,extra){const r=hs("kv|"+id),base=RIK[dTyp]!==undefined?RIK[dTyp]:3;return Math.max(1,Math.min(5,Math.round(base+(r-.5)*1.7+(extra||0))));}
const LOD=[[7,3],[10,6],[50,30],[80,50],[200,80],[400,200]]; // natt, måltid (PHB: sjaskig…aristokratisk)
function lager(namn,tier,id,dTyp){const kind=NAMNTYP(namn);if(!kind)return null;
  const R=mkr("varor|"+id),rows=[];
  if(kind==="Krogen"||kind==="Värdshuset"){const t6=Math.min(6,tier+(kind==="Värdshuset"&&tier>=4?1:0)),L=LOD[t6-1],vr=()=>0.94+R()*0.12;
    rows.push({n:"Övernattning, en natt (golv/sovsal)",cp:Math.max(3,L[0]/3*vr()),t:tier},{n:"Övernattning, en natt (eget rum)",cp:L[0]*vr(),t:tier});
    if(kind==="Värdshuset")rows.push({n:"Övernattning, svit (föreslaget)",cp:L[0]*2.5*vr(),t:tier});
    rows.push({n:"Måltid (PHB)",cp:L[1]*vr(),t:tier},{n:"Frukost/lätt mål",cp:L[1]*0.5*vr(),t:tier},{n:"Bad och tvätt",cp:Math.max(2,L[0]/3),t:tier},{n:"Stallplats och foder",cp:S(5)*(0.7+tier*0.3),t:tier});
    for(const nm of ["Ale, sejdel (PHB)","Vin, vanligt, kanna (PHB)","Mjöd, kanna","Starksprit (flaska)"]){const it=ITEMS.find(x=>x.n===nm);rows.push({n:it.n,cp:it.cp*MULT[Math.min(tier,5)-1]*(0.9+R()*0.2),t:tier});}
    if(tier>=3){const it=ITEMS.find(x=>x.n==="Vin, fint, flaska (PHB)");rows.push({n:it.n,cp:it.cp*MULT[tier-1]*(0.9+R()*0.2),t:tier});}
    if(tier>=4)rows.push({n:"Bankett per person (PHB)",cp:G(10)*(tier>=5?1.3:1),t:tier});
    return{kind,tier:t6>5?5:tier,lod:true,rows};}
  if(kind==="Tvätteri"){rows.push({n:"Tvätt av vardagskläder",cp:Math.round(2*MULT[tier-1]),t:tier},{n:"Tvätt av fina kläder",cp:Math.round(S(2)*MULT[tier-1]),t:tier},{n:"Reparation av kläder",cp:Math.round(S(1)*MULT[tier-1]),t:tier});return{kind,tier,rows};}
  let tags=POOL[kind];const EXC={Smedja:["trä"],Handelsbod:["bok"]};let pool=tags.includes("*")?ITEMS.filter(i=>i.cp<=G(200)&&i.tg.some(t=>["gear","vapen","rustning","verktyg","klader","skor","spel","instrument","smycke"].includes(t))&&!i.tg.some(t=>["mat","kott","bak","fisk","krydda","djur","brygd"].includes(t))):ITEMS.filter(i=>i.tg.some(t=>tags.includes(t))&&!(EXC[kind]||[]).some(t=>i.tg.includes(t)));
  pool=pool.filter(i=>i.min<=tier+(kind==="Helare"?0:0));
  const n=Math.min(pool.length,Math.max(5,Math.round(7+tier*2.2+R()*3))),chosen=[],cp2=pool.slice();
  while(chosen.length<n&&cp2.length){chosen.push(cp2.splice(Math.floor(R()*cp2.length),1)[0]);}
  chosen.sort((a,b)=>a.cp-b.cp);
  for(const it of chosen){let t=tier;const r=R();if(r<.18)t--;else if(r>.88)t++;if(kind==="Helare")t=Math.max(1,tier-1-(R()<.4?1:0));t=Math.max(1,Math.min(5,t));
    let cp=it.cp*(it.eff||kind==="Bageri"?1:1)*MULT[t-1]*(0.92+R()*0.16);if(kind==="Helare")cp*=0.6;if(it.tg.includes("mat")||it.tg.includes("bak")||it.tg.includes("kott")||it.tg.includes("fisk")||it.tg.includes("krydda"))cp=it.cp*(0.8+0.12*t)*(0.92+R()*0.16);
    rows.push({n:it.n,cp:Math.max(1,cp),t,eff:it.eff?it.eff[t-1]:null,ex:it.cp});}
  return{kind,tier,rows};}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function tabell(L,rubrik){const k=KVAL[L.tier-1];
  let h=`<details open style="margin:6px 0"><summary><b>🛒 ${esc(rubrik||"Sortiment och priser")}</b> – kvalitet <b>${k}</b> <span style="color:#f2c94c">${STJARNOR[L.tier-1]}</span></summary>`;
  h+=`<small>${esc(KVTXT[L.tier-1][0].toUpperCase()+KVTXT[L.tier-1].slice(1))}. Priserna följer D&amp;D 5e (PHB) och justeras efter stadsdel och hantverkarens skicklighet. Egna förslag är markerade.</small>`;
  h+=`<table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-top:4px">`;
  for(const r of L.rows){h+=`<tr style="border-top:1px solid #4a4740"><td style="padding:3px 4px 3px 0;vertical-align:top">${esc(r.n)}${r.eff?`<br><small style="color:#b8d8a8">${esc(r.eff)}</small>`:""}${r.t!==L.tier&&!L.lod?`<br><small style="color:#a9a396">${KVAL[r.t-1].toLowerCase()} kvalitet</small>`:""}</td><td style="text-align:right;white-space:nowrap;vertical-align:top;padding:3px 0"><b>${fmt(r.cp)}</b></td></tr>`;}
  return h+`</table></details>`;}
window.VAROR={ITEMS,fmt,KVAL,tierFor,lager,
  html(b,di,id){try{const dTyp=LAY.D[di].typ;if(b.typ==="Gård")return"";const kind=NAMNTYP(b.namn);if(!kind)return"";const tier=tierFor(dTyp,id);const L=lager(b.namn,tier,id,dTyp);if(!L)return"";
    const rub=L.lod?(kind==="Värdshuset"?"Rum, mat och dryck":"Mat, dryck och logi"):kind==="Tvätteri"?"Tjänster och priser":kind==="Helare"?"Begagnat och 'ofraktat' gods":(/Smedja|Snickare|Skomakare|Vävare|Garvare|Tunnbindare|Bryggeri|Repslagare/.test(kind)?"Egna varor (tillverkas här)":"Sortiment och priser");
    return tabell(L,rub);}catch(e){console.error(e);return"";}},
  // torgförsäljare: varor efter produktord
  torg(prod,di,seed){try{const MAP={kryddor:["krydda"],tyger:["tyg"],krukor:["tunna"],skor:["skor"],verktyg:["verktyg","gear"],smycken:["smycke"],fisk:["fisk"],bröd:["bak"],kläder:["klader"],lampor:["lampa"],rep:["rep"],läder:["lader"]};
    const tg=MAP[(prod||"").trim().split(/[ ,]/)[0]];if(!tg)return"";const dTyp=LAY.D[di]?LAY.D[di].typ:"borgare",tier=Math.max(1,tierFor(dTyp,seed,-0.6)-0),R=mkr("torg|"+seed);
    const pool=ITEMS.filter(i=>i.tg.some(t=>tg.includes(t))&&i.min<=tier&&i.cp<=G(60)),rows=[];const c2=pool.slice();
    for(let k=0;k<Math.min(6,pool.length);k++){const it=c2.splice(Math.floor(R()*c2.length),1)[0];const t=Math.max(1,Math.min(5,tier+(R()<.2?-1:0)));rows.push({n:it.n,cp:Math.max(1,it.cp*MULT[t-1]*(0.9+R()*0.2)*(/mat|bak|fisk|krydda/.test(it.tg.join(" "))?0.9:1)),t,eff:it.eff?it.eff[t-1]:null});}
    rows.sort((a,b)=>a.cp-b.cp);return tabell({tier,rows},"Säljer på torget");}catch(e){return"";}},
  // gårdsprodukter (priser per enhet, föreslaget)
  gard(varor,seed){const P={mjölk:["Mjölk, kanna",3],smör:["Smör (1 lb)",S(1)],ost:["Ost, en bit (PHB)",S(1)],kött:["Färskt kött, 1 lb",S(1)],kål:["Kålhuvud",2],lök:["Lök (1 lb)",1],rotfrukter:["Rotfrukter (1 lb)",1],grönsaker:["Grönsaker, korg",S(1)],hästar:["Dragdjur, häst (PHB)",G(50)],hö:["Hö, en bal",S(1)],havre:["Havre (1 lb)",1],ull:["Ull, en balle",S(5)],lamm:["Lamm, levande",G(1.5)],fårost:["Fårost",S(2)],säd:["Vete (1 lb)",1],mjöl:["Vetemjöl (1 lb)",2],halm:["Halm, en bal",S(1)],fläsk:["Fläsk (1 lb)",S(1)],korv:["Rökt korv (1 lb)",S(1)],grisar:["Gris (levande)",G(3)],ägg:["Ägg, dussin",S(1)],höns:["Kyckling, levande",S(2)],gäss:["Gås, levande",S(5)],honung:["Honung (en kruka)",S(5)],vax:["Bivax (1 lb)",S(2)],äpplen:["Äpplen, korg",S(2)],päron:["Päron, korg",S(2)],bär:["Bär, korg",S(2)],ved:["Ved, famn",S(2)],kol:["Kol, säck",S(5)],timmer:["Timmer, stock",S(8)]};
    const rows=[];for(const v of varor){const q=P[v];if(q)rows.push({n:q[0],cp:q[1]*(0.9+hs(seed+v)*0.2),t:3});}return rows.length?tabell({tier:3,rows},"Gårdens varor"):"";}};
})();
