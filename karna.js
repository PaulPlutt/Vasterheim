// karna.js – varje stadsdel får en egen kärna (palats, katedral, universitet, garnison, marknad, adel)
// Byggs i ett lokalt koordinatsystem: O = stadsdelens mitt, u = riktning (palatset: längs allén,
// övriga: mot stadens centrum), v = vinkelrätt mot u. Allt är deterministiskt.
(function(){
const RING=190;
const pp=a=>a.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ");
const FARG={plats:"#d9cfb2",gard:"#c9dc9c",exerc:"#d6c593",alle:"#e0d6b8",park:"#bfd68f",lawn:"#cfe0a0"};
const KANT={plats:"#a99f82",gard:"#8fae62",exerc:"#a8975f",alle:"#b3a98a",park:"#8fae62",lawn:"#a9c27a"};

function skapa(K){
  const O=K.O,u=K.u,v=[-u[1],u[0]],typ=K.typ,poly=K.poly;
  const X=(a,b)=>[O[0]+u[0]*a+v[0]*b,O[1]+u[1]*a+v[1]*b];
  const rg=mkRng("karna|"+typ+"|"+Math.round(O[0])+"|"+Math.round(O[1]));
  const zon=[],fast=[],vagar=[],trad=[],segs=[],skip={};let pc=null,pcR=40,svg="";
  const Z=(a0,a1,b0,b1,kind,block)=>{const z={poly:[X(a0,b0),X(a1,b0),X(a1,b1),X(a0,b1)],kind,farg:FARG[kind],block:block!==false};zon.push(z);return z;};
  const ZP=(pts,kind,block)=>{const z={poly:pts.map(p=>X(p[0],p[1])),kind,farg:FARG[kind],block:block!==false};zon.push(z);return z;};
  const dirv=s=>s==="u+"?u:s==="u-"?[-u[0],-u[1]]:s==="v+"?v:[-v[0],-v[1]];
  const ok=q=>q.every(p=>inPoly(p,poly));
  // byggnad: mitt (a,b), bredd w (vinkelrätt mot framsidan), djup h, framsida face
  const hus=(namn,btyp,a,b,w,h,face,van,bas)=>{const f=dirv(face),l=[-f[1],f[0]],C=X(a,b),
    q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>[C[0]+l[0]*s*w/2+f[0]*t*h/2,C[1]+l[1]*s*w/2+f[1]*t*h/2]);
    if(!ok(q))return null;
    const o={namn,typ:btyp,x:+C[0].toFixed(1),y:+C[1].toFixed(1),yta_per_vaning:Math.round(w*h),vaningar:van||1,polygon:q.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)]),fast:1};
    fast.push(o);const k=bas||namn.replace(/\s+\d+$/,"");skip[k]=(skip[k]||0)+1;return o;};
  const serie=(bas,n,gen)=>{let k=0;for(let i=0;i<n;i++){const r=gen(i);if(r)k++;}return k;};
  const vag=(pts,w,vis)=>{const P=pts.map(p=>X(p[0],p[1]));vagar.push({pts:P,w:0.5,vis:vis===false?false:true});
    for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/22));for(let k=0;k<n;k++)segs.push([[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n]]);}};
  const sPoly=(pts,fill,stroke,sw)=>`<polygon points="${pp(pts.map(p=>X(p[0],p[1])))}" fill="${fill}" stroke="${stroke||"none"}" stroke-width="${sw||0.8}" stroke-linejoin="round"/>`;
  const sRect=(a0,a1,b0,b1,fill,stroke,sw)=>sPoly([[a0,b0],[a1,b0],[a1,b1],[a0,b1]],fill,stroke,sw);
  const sCirc=(a,b,r,fill,stroke,sw)=>{const c=X(a,b);return `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="${fill}" stroke="${stroke||"none"}" stroke-width="${sw||0.8}"/>`;};
  const tree=(a,b,r)=>{const p=X(a,b);if(inPoly(p,poly))trad.push([p[0],p[1],r||3.6]);};
  const inZ=(p,z)=>inPoly(p,z.poly);
  const bd=(p)=>fast.some(f=>inPoly(p,f.polygon)||Math.hypot(p[0]-f.x,p[1]-f.y)<14);

  if(typ==="palats"){
    const R=RING;
    // slottsområdet (rund gräsmatta innanför ringvägen) och allén
    const disc=[];for(let k=0;k<40;k++){const t=k/40*Math.PI*2;disc.push([Math.cos(t)*(R-14),Math.sin(t)*(R-14)]);}
    ZP(disc,"lawn");
    const ZA=Z(R-14,430,-64,64,"alle");
    const forg=[[-39,-34],[150,-60],[150,60],[-39,34]];
    const trp=[[-96,-92],[-96,92],[-136,92],[-172,56],[-172,-56],[-136,-92]];
    // byggnader
    hus("Kejsarpalats","Övrigt",-62,0,118,46,"u+",3);
    hus("Slottskyrka","Övrigt",-70,104,32,50,"u+",2);
    hus("Kejserlig vakthall 1","Övrigt",150,-80,22,22,"v+",2,"Kejserlig vakthall");
    hus("Kejserlig vakthall 2","Övrigt",150,80,22,22,"v-",2,"Kejserlig vakthall");
    hus("Kejserlig vakthall 3","Övrigt",-26,-128,24,22,"v+",2,"Kejserlig vakthall");
    // ministerier längs allén
    for(let i=0;i<6;i++){const a=R+26+i*32;hus("Skattekontor "+(i+1),"Övrigt",a,-46,28,24,"v+",2,"Skattekontor");}
    for(let i=0;i<5;i++){const a=R+26+i*32;hus("Statsförvaltning "+(i+1),"Övrigt",a,46,28,24,"v-",2,"Statsförvaltning");}
    pc=X(62,0);pcR=58;
    // gator för gångtrafik
    vag([[R,0],[62,0],[-40,0]],3,false);vag([[62,0],[150,-70]],2.5,false);vag([[62,0],[150,70]],2.5,false);vag([[-40,0],[-70,70],[-70,104]],2.5,false);
    // ritning
    svg+=sPoly(forg,"#e8dfc4","#b3a98a",1);
    svg+=sPoly(trp,FARG.gard,KANT.gard,1);
    // parterre
    svg+=sRect(-102,-168,-4,4,"#8fb8c4","#5f8a97",.8);
    svg+=sRect(-132,-140,-86,86,"#eadfb8");
    for(const sb of [-1,1]){svg+=sRect(-144,-166,sb*10,sb*78,"#b4d083","#8fae62",.6);svg+=sRect(-108,-126,sb*10,sb*78,"#a9c77a","#8fae62",.6);}
    svg+=sCirc(-134,0,9,"#c4baa2","#8f8570",.8)+sCirc(-134,0,5.5,"#8fb8c4","#5f8a97",.6);
    for(let q=0;q<22;q++){const t=q/22*Math.PI*2;tree(-134+Math.cos(t)*40*1.02-0,Math.sin(t)*86,3);}
    // förgård: staty, fontäner, rader av träd
    svg+=sCirc(62,0,14,"#d0c6ac","#8f8570",.9)+sCirc(62,0,8.5,"#bdb49c","#8f8570",.8)+sCirc(62,0,4,"#8a7a4a","#4a4030",.8);
    for(const sb of [-1,1]){svg+=sCirc(18,sb*30,5,"#c4baa2","#8f8570",.7)+sCirc(18,sb*30,2.8,"#8fb8c4","#5f8a97",.5);svg+=sCirc(108,sb*40,5,"#c4baa2","#8f8570",.7)+sCirc(108,sb*40,2.8,"#8fb8c4","#5f8a97",.5);}
    // portar vid ringvägen
    for(const sb of [-1,1])svg+=sRect(R-5,R+5,sb*16-4,sb*16+4,"#8d9098","#4a4d54",.8);
    // allé: kantsten, vägbana, trädrader
    svg+=sRect(R+2,430,-62,62,"#e6dcc0");
    svg+=sRect(R+2,430,-24,24,"#efe6cb","#b3a98a",1.2);
    for(let a=R+14;a<=420;a+=20){tree(a,-29,4.6);tree(a,29,4.6);}
    // gräs och träd mellan förgård och ringväg
    for(let q=0,n=0;q<500&&n<46;q++){const a=-175+rg()*340,b=-175+rg()*350,p=X(a,b);if(Math.hypot(a,b)>R-22||Math.hypot(a,b)<10)continue;if(a<-92&&Math.abs(b)<95)continue;
      const inF=a>-42&&a<152&&Math.abs(b)<62+ (a+39)*0.12;if(inF)continue;if(bd(p)||Math.hypot(a+62,b)<70)continue;tree(a,b,3.4+rg()*2.4);n++;}
  }
  else if(typ==="katedral"){
    ZP([[-175,-62],[-40,-62],[-40,62],[-175,62]].map(p=>p),"gard");
    Z(-40,115,-66,66,"plats");
    ZP([[-175,40],[-44,40],[-44,146],[-175,146]],"gard");
    Z(0,52,-124,-72,"gard");
    hus("Katedral","Övrigt",-100,0,68,104,"u+",3);
    hus("Biskopspalats","Övrigt",26,-98,36,32,"v+",2);
    hus("Kloster 1","Övrigt",-160,92,40,26,"u+",2,"Kloster");hus("Kloster 2","Övrigt",-60,92,40,26,"u-",2,"Kloster");
    hus("Kloster 3","Övrigt",-110,132,58,24,"v-",2,"Kloster");hus("Kloster 4","Övrigt",-110,52,58,20,"v+",2,"Kloster");
    pc=X(38,0);pcR=58;vag([[200,0],[38,0],[-36,0]],3,false);vag([[38,0],[26,-84]],2.5,false);
    svg+=sRect(-40,115,-66,66,"#d9cfb2","#a99f82",1);svg+=sRect(-30,105,-56,56,"none","#b5aa92",.8);
    svg+=sCirc(38,0,10,"#bdb49c","#8f8570",.9)+sCirc(38,0,6,"#8d9098","#4a4d54",.8)+sCirc(38,0,3,"#779e8e","#4a4d54",.5);
    for(let q=0;q<34;q++){const a=-170+rg()*120,b=-58+rg()*116;const p=X(a,b);if(bd(p))continue;if(Math.abs(b)<36&&a>-150&&a<-48)continue;svg+=sRect(a-1.4,a+1.4,b-1,b+1,"#a9a08a","#6f6757",.4);}
    svg+=sRect(-146,-76,66,118,"#b4d083","#8fae62",.7)+sRect(-110.8,-109.2,70,116,"#eadfb8")+sRect(-140,-80,90.8,93.2,"#eadfb8");svg+=sCirc(-110,92,4.5,"#8fb8c4","#5f8a97",.6);
    for(let q=0;q<9;q++)tree(10+rg()*34,-120+rg()*46,3);
    for(let q=0;q<10;q++)tree(-178+rg()*10,-58+rg()*116,3.6);
  }
  else if(typ==="akademi"){
    Z(-150,135,-120,120,"gard");
    ZP([[-100,-80],[100,-80],[100,80],[-100,80]],"gard");
    hus("Universitet","Övrigt",-126,0,112,44,"u+",3);
    hus("Bibliotek","Övrigt",0,102,100,40,"v-",3);
    hus("Hospital","Övrigt",0,-104,80,40,"v+",2);
    hus("Kollegium 1","Övrigt",112,-64,36,34,"u-",2,"Kollegium");hus("Kollegium 2","Övrigt",112,64,36,34,"u-",2,"Kollegium");
    hus("Observatorium","Övrigt",-170,0,16,16,"u+",2);
    pc=X(10,0);pcR=58;vag([[200,0],[10,0],[-100,0]],3,false);vag([[10,0],[0,-82]],2.5,false);vag([[10,0],[0,82]],2.5,false);
    svg+=sRect(-92,92,-72,72,"#c9dc9c","#8fae62",1);
    svg+=sRect(-92,92,-5,5,"#eadfb8")+sRect(-5,5,-72,72,"#eadfb8");
    for(const sa of [-1,1])for(const sb of [-1,1])svg+=sRect(sa*14,sa*80,sb*14,sb*64,"#b4d083","#8fae62",.6);
    svg+=sCirc(0,0,11,"#c4baa2","#8f8570",.8)+sCirc(0,0,7,"#8fb8c4","#5f8a97",.7);
    for(let q=0;q<20;q++){const a=-96+q*9.6;tree(a,-77,3);tree(a,77,3);}
    for(let q=0;q<14;q++)tree(-170+rg()*20,-110+rg()*220,3.4);
  }
  else if(typ==="garnison"){
    Z(-180,160,-140,140,"plats");
    hus("Fästning","Övrigt",-142,0,104,62,"u+",3);
    hus("Exercishall","Övrigt",18,-120,60,30,"v+",2);
    for(let i=0;i<4;i++)hus("Kasern "+(i+1),"Övrigt",-40+i*38,118,32,26,"v-",2,"Kasern");
    for(let i=0;i<2;i++)hus("Kasern "+(i+5),"Övrigt",80+i*36,-120,32,26,"v+",2,"Kasern");
    hus("Garnisonsfängelse","Övrigt",-150,-104,26,26,"u+",1);
    for(let i=0;i<2;i++)hus("Stall "+(i+1),"Övrigt",-150,96+i*34,30,26,"u+",1,"Stall");
    pc=X(40,0);pcR=60;vag([[200,0],[40,0],[-100,0]],3,false);vag([[40,0],[40,-100]],2.5,false);vag([[40,0],[0,100]],2.5,false);
    svg+=sRect(-92,150,-96,96,"#d6c593","#a8975f",1);
    for(let b=-80;b<=80;b+=20)svg+=sRect(-86,144,b-.5,b+.5,"#c4b27c");
    for(let a=-80;a<=140;a+=44){svg+=sRect(a,a+1.4,-8,-3,"#8a6a3e","#4a3a22",.4);svg+=sRect(a-3,a+1.4,3,6,"#a5553a","#4a3a22",.4);}
    svg+=sCirc(40,0,8,"#a98558","#4a3a22",.8);
    for(let q=0;q<10;q++)tree(-176+rg()*10,-132+rg()*264,3.2);
  }
  else if(typ==="marknad"){
    Z(-128,128,-118,118,"plats");
    hus("Marknadshall 1","Övrigt",0,-98,56,26,"v+",2,"Marknadshall");hus("Marknadshall 2","Övrigt",0,98,56,26,"v-",2,"Marknadshall");
    for(let i=0;i<3;i++){hus("Gillehus "+(i+1),"Övrigt",-108,-44+i*44,38,28,"u+",2,"Gillehus");hus("Gillehus "+(i+4),"Övrigt",108,-44+i*44,38,28,"u-",2,"Gillehus");}
    for(const [a,b,f] of [[-82,-96,"v+"],[82,-96,"v+"],[-82,96,"v-"],[82,96,"v-"]]){hus("Bank "+(1+[[-82,-96],[82,-96],[-82,96],[82,96]].findIndex(q=>q[0]===a&&q[1]===b)),"Övrigt",a,b,30,26,f,2,"Bank");}
    pc=X(0,0);pcR=62;vag([[200,0],[0,0],[-100,0]],3,false);vag([[0,0],[0,-80]],2.5,false);vag([[0,0],[0,80]],2.5,false);
    svg+=sRect(-92,92,-74,74,"#d9cfb2","#a99f82",1);svg+=sRect(-84,84,-66,66,"none","#b5aa92",.8);
    const FA=["#c0504d","#f2c14e","#4f81bd","#9bbb59","#d98c4a","#8064a2"];
    for(let a=-72;a<=72;a+=16)for(let b=-54;b<=54;b+=14){if(Math.abs(a)<14&&Math.abs(b)<14)continue;if(rg()<.18)continue;svg+=sRect(a-5,a+5,b-3.6,b+3.6,FA[Math.floor(rg()*FA.length)],"#4a3a22",.5);}
    svg+=sCirc(0,0,10,"#c4baa2","#8f8570",.9)+sCirc(0,0,6,"#8fb8c4","#5f8a97",.7)+sCirc(0,0,2.4,"#8a7a4a","#4a4030",.6);
  }
  else if(typ==="adel"){
    Z(-62,66,-56,56,"park");Z(-20,46,-136,-76,"gard");Z(-20,46,76,136,"gard");Z(-140,-56,-60,60,"gard");
    hus("Teater","Övrigt",-96,0,66,42,"u+",2);
    hus("Herrgård 1","Övrigt",12,-108,40,40,"v+",3,"Herrgård");hus("Herrgård 2","Övrigt",12,108,40,40,"v-",3,"Herrgård");
    pc=X(0,0);pcR=50;vag([[200,0],[0,0],[-60,0]],3,false);vag([[0,0],[12,-90]],2.5,false);vag([[0,0],[12,90]],2.5,false);
    svg+=sRect(-56,60,-50,50,"#b2cf84","#8fae62",1);
    svg+=sPoly([[-50,0],[0,-44],[54,0],[0,44]],"#e3d7b0")+sPoly([[-40,0],[0,-34],[44,0],[0,34]],"#b2cf84");
    svg+=sRect(-5,5,-5,5,"#c4baa2","#8f8570",.8)+sRect(-3,3,-3,3,"#a9a08a","#6f6757",.8)+sCirc(0,0,2.1,"#8a7a4a","#4a4030",.7);
    svg+=sRect(-12,48,-134,-78,"#c9dc9c","#8fae62",.7)+sRect(-12,48,78,134,"#c9dc9c","#8fae62",.7);
    for(let q=0;q<26;q++)tree(-60+rg()*124,-52+rg()*104,3.6);
    for(let q=0;q<10;q++){tree(-16+rg()*60,-132+rg()*50,3.4);tree(-16+rg()*60,82+rg()*50,3.4);}
  }
  else return null;

  const blockCell=(c,ctr)=>{for(const z of zon){if(!z.block)continue;if(inPoly(ctr,z.poly))return z;let n=0;for(const p of c)if(inPoly(p,z.poly))n++;if(n>=3)return z;}return null;};
  return{zon,fast,vagar,trad,segs,skip,pc,pcR,svg,blockCell};
}
window.KARNA={RING,skapa};
})();
