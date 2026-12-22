// Downbeats and offbeats sampled from Sweet September, starting at 00:31.556.
const hits=[[0,12,24,42,53,60,72],[95,107,119,136,148,154,167],[190,202,214,231,243,249,261],[285,296,308,326,338,344,356],[379,391,403,421,433,438,450],[474,486,498,515,527,533,545],[569,581,593,610,622,628,640],[663,675,687,705,717,723,735],[758,770,782,800,811,817,829],[853,865,877,894,906,911,924],[948,960,972,989,1002,1007,1019]];
const c=document.querySelector('#film'),g=c.getContext('2d'),W=c.width,H=c.height,wide=W>H,L=wide?100:67,C=W/2;
const pi=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-cl(x))**3;
const ink='#0c0d0e',paper='#f6f6f2',ice='#93daff',rust='#ff9561',blue='#004dd5';
let fg,bg,accent,i,f,bar,t,beat,punch;
const rng=n=>{let a=Math.sin(n*47.0743)*7123.22;return a-Math.floor(a)};
function box(x,y,w,h,col=fg,alpha=1){g.globalAlpha=alpha;g.fillStyle=col;g.fillRect(x,y,w,h);g.globalAlpha=1}
function dot(x,y,r,col=fg,alpha=1){g.globalAlpha=alpha;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();g.globalAlpha=1}
function seg(x,y,x1,y1,col=fg,w=2,a=1){g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke();g.globalAlpha=1}
function type(s,x,y,size,wt=530,align='left',col=fg,max=W-L*2,mono=false,a=1){
 g.font=wt+' '+size+'px '+(mono?'Plex':'Instrument');g.letterSpacing=(size*(mono?-.024:-.051))+'px';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.globalAlpha=a;
 g.fillText(s,x,y,max);g.globalAlpha=1
}
function small(s,x,y,align='left',col=fg,n=24){type(s,x,y,n,400,align,col,W,true)}
function logo(x,y,sz){g.save();g.translate(x,y);g.scale(sz/28,sz/28);g.lineWidth=1.65;g.strokeStyle=fg;g.lineJoin='round';g.stroke(new Path2D('M3 9.5 14 3 25 9.5 14 16Z M3 14l11 6.5L25 14M3 18.5 14 25l11-6.5'));g.restore()}
function rails(tag){
 logo(L-4,49,47);type('Modeling Atlas',L+56,74,35,550);small(tag,W-L,75,'right',fg,23);
 box(L,H-113,W-2*L,1,fg,.36);box(L,H-114,(W-L*2)*f/1042,3+punch*3);
 small('AI-NATIVE MODELING',L,H-65,'left',fg,22);small(String(i+1).padStart(2,'0')+'    /    10',W-L,H-65,'right',fg,22)
}
function headline(lines,size=122,wt=610){
 const fs=wide?size*1.08:size,sp=fs*.985;
 for(let j=0;j<lines.length;j++){
 let k=ease((bar-j*3+1)/10),y=(wide?H*.455:214+sp/2)+(wide?(j-(lines.length-1)/2)*sp:j*sp);
 g.save();g.beginPath();g.rect(L-12,y-sp*.57,wide?W*.48:W,sp*1.16);g.clip();
 type(lines[j],L-5,y+sp*(1-k),fs,wt,'left',fg,wide?W*.43:W-L*2);g.restore();
 }
}
function space(){g.save();g.translate(wide?W*.748:C,wide?H*.5:849);let sc=wide?.91:.985;g.scale(sc,sc)}
function cross(x,y,k=10){seg(x-k,y,x+k,y,fg,1.4,.7);seg(x,y-k,x,y+k,fg,1.4,.7)}
function glow(x,y,r,col,opacity=1){let gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col+'00');box(x-r,y-r,r*2,r*2,gr,opacity)}
function field(){
 g.save();g.translate(C,wide?H*.58:H*.6);g.globalCompositeOperation='lighter';
 const rad=wide?570:470;
 for(let a=0;a<2100;a++){
 const u=rng(a+341)*6.283+f*.011,v=rng(a+91)*6.283+f*.036;
 const r=rad*(.72+.27*Math.cos(v)),z=.33*Math.sin(v)+.64*Math.sin(u);
 let x=r*Math.cos(u),y=.33*r*Math.sin(u)+.27*rad*Math.sin(v);
 const b=.53*Math.cos(f*.018);let X=x*Math.cos(b)-y*Math.sin(b),Y=y*Math.cos(b)+x*Math.sin(b);
 const k=1+punch*.038;
 if(a%63===0)glow(X,Y,28,ice,.21);
 box(X*k,Y*k,1.9+2.1*(1+z),1.9+2*(1+z),a%8?ice:paper,.15+.49*(z+1)*.5)
 }g.restore()
}
function label(s,x,y,w,dark=false){
 const fill=dark?fg:bg;box(x-w/2,y-41,w,82,fill);g.strokeStyle=fg;g.lineWidth=2;g.strokeRect(x-w/2,y-41,w,82);type(s,x,y,39,530,'center',dark?bg:fg,w-26)
}
function cube(cx,cy,k,shade=1){
 g.save();g.translate(cx,cy);g.scale(k,k);
 for(const [p,col] of [['M0 0L-1 -.5V.62L0 1.12Z','#aab3bf'],['M0 0L1 -.5V.62L0 1.12Z','#66727f'],['M0 0L1 -.5 0 -1 -1 -.5Z',paper]]){
 let sh=new Path2D(p);g.lineWidth=.04;g.strokeStyle=ink;g.fillStyle=col;g.globalAlpha=shade;g.fill(sh);g.stroke(sh)
 }g.restore()
}
function shoot(frame){
 f=frame;i=hits.findLastIndex(a=>a[0]<=f);bar=f-hits[i][0];t=bar/30;beat=hits[i].map(x=>f-x);punch=Math.exp(-.27*Math.min(...beat.filter(x=>x>=0)));
 const dark=[0,2,5,7,8,10].includes(i);
 bg=dark?ink:paper;fg=dark?paper:ink;accent=dark?ice:blue;
 box(0,0,W,H,bg);
 if(i===0){
  field();
  for(let a=0;a<12;a++){
    let x=(rng(a+8)*.9+.05)*W,y=150+rng(a+11)*(H-320);
    if(Math.abs(x-C)>W*.32)small((Math.round(rng(a*13+Math.floor(f/6))*99999)+'').padStart(5,'0'),x,y,'center','#969ca3',17)
  }
  let k=bar<12?'AI':bar<24?'AI CAN':bar<42?'AI CAN READ':'YOUR DATA.';
  let fs=bar<12?384:bar<24?240:wide?252:173;
  const a=1+.04*punch;
  box(0,H*.485-fs*.49,W,fs*.97,ink,.89);type(k,C,H*.485,fs*a,780,'center',fg,W-L*1.5);
  rails('THE QUESTION')
 }
 if(i===1){
  rails('RAW DATA');
  type('BUT WHAT DOES',C,H*.23,wide?113:99,700,'center');
  const v=bar<12?String(Math.floor(100*rng(f+13))).padStart(2,'0'):'47';
  type(v,C,H*.495,wide?430:565,680,'center',ink,W-L*2);
  if(beat[2]>=0)type('MEAN?',C,H*.756,wide?132:152,730,'center',ink,600);
  for(let z of [-1,1]){let X=C+z*(wide?430:412);cross(X,H*.5,19);seg(X,H*.35,X,H*.65,ink,1,.23)}
 }
 if(i===2){
  rails('THE SEMANTIC LAYER');headline(['47 units','on hand.'],151);
  space();
  for(let a=0;a<47;a++){
   let l=Math.floor(a/16),m=a%16,x=m%4,y=Math.floor(m/4),s=67;
   let v=ease((bar-3-a*.69)/12);
   if(v>0)cube((x-y)*s,(x+y-3)*s*.5+(1-l)*s*1.12-28-185*(1-v),s*.97,v)
  }
  if(beat[3]>=0)small('WAREHOUSE A   /   ITEM 024',0,293,'center',ice,26);g.restore()
 }
 if(i===3){
  rails('ONTOLOGY');headline(['Stock connects','to orders.'],116);
  space();
  let pts=[[-300,-196,'Warehouse A',304],[263,-196,'Item 024',269],[0,34,'Stock',215],[-257,263,'Order 81',255],[255,263,'Order 82',255]];
  for(let a of [0,1,3,4]){
    let [x,y]=pts[a],q=ease((bar-(a<2?9:31))/14);
    seg(0,34,x*q,34+(y-34)*q,ink,2.5);
    if(q>=.99)dot(x*.6,34+(y-34)*.6,7,blue);
  }
  pts.forEach(([x,y,n,w],j)=>{let q=ease((bar-(j===2?0:j<2?11:34))/10);if(q){g.save();g.translate(x,y);g.scale(q,q);label(n,0,0,w,j===2);g.restore()}});
  if(beat[4]>=0){small('RESERVED FOR',0,163,'center',blue,23)}
  g.restore()
 }
 if(i===4){
  rails('AVAILABILITY');
  const y=wide?340:480;
  for(let j=0;j<3;j++){
   let show=ease((beat[[0,2,4][j]]+1)/9);
   if(show>0){
    let Y=y+(j-1)*(wide?165:204);
    seg(L,Y+(wide?82:102),W-L,Y+(wide?82:102),ink,1,.34);
    type(['47','−35','12'][j],L-6,Y+25*(1-show),wide?155:185,640,'left',j===2?blue:fg,350,false,show);
    type(['on hand','reserved','available'][j],W-L,Y,wide?109:96,460,'right',j===2?blue:fg,550,false,show)
   }
  }
  const n=Math.round(35*ease(beat[2]/16)),p=(W-L*2)/47;
  for(let j=0;j<47;j++)box(L+p*j,wide?700:917,p-4,wide?130:151,j<n?'#b4b4b0':beat[4]>=0?blue:fg)
 }
 if(i===5){
  rails('ASK THE MODEL');
  field();box(0,126,W,H-255,ink,.69);
  let phrases=['Can we','ship 20 units','today?'];
  for(let j=0;j<3;j++){const z=ease((beat[[0,1,2][j]]+1)/8);type(phrases[j],C,H*.47+(j-1)*(wide?177:162)+35*(1-z),wide?178:161,570,'center',j===1?ice:fg,W-98,false,z)}
  if(beat[4]>=0)small('ORDER 83    /    ITEM 024',C,H*.47+(wide?331:347),'center',paper,25)
 }
 if(i===6){
  rails('AI RESPONSE');headline(['We’re short','by 8 units.'],142);
  space();
  for(let j=0;j<20;j++){
    let x=(j%5-2)*152,y=(Math.floor(j/5)-1.5)*124-20;
    let v=ease((bar-j*1.44)/8);
    if(!v)continue;
    box(x-66,y-51,132,102,j<12?ink:paper,v);
    if(j>=12){g.strokeStyle=blue;g.lineWidth=2;g.strokeRect(x-66,y-51,132,102);
    if(beat[3]>=0)seg(x-58,y+43,x+58,y-43,blue,2)}
  }
  if(beat[3]>=0)small('12 AVAILABLE    /    20 REQUESTED',0,300,'center',blue,23);
  g.restore()
 }
 if(i===7||i===8){
  rails(i===7?'CONNECTED KNOWLEDGE':'PROPOSED ACTION');
  headline(i===7?['Warehouse B','has 8 spare.']:['AI proposes','a transfer.'],126);
  space();
  let m=bar+95*(i-7),left=-324,right=324;
  let v=i===7?ease(bar/24):1;
  for(let j=0;j<88;j++){
    let y=(j-43)*4.3,curve=135*Math.sin(j*.275+m*.032);
    let x0=left,y0=y*.16;
    for(let k=1;k<=40*v;k++){
     let u=k/40,x=left+648*u,Y=y*.16+Math.sin(pi*u)*(y+curve*.61);
     seg(x0,y0,x,Y,i===7?ice:rust,1.15,.09+.20*rng(j));
     if((j*3+Math.floor(m*.65)+k)%40===0)dot(x,Y,1.4,fg,.8);
     x0=x;y0=Y
    }
  }
  for(const [x,n] of [[left,'B'],[right,'A']]){
   glow(x,0,140+22*punch,i===7?ice:rust,.47);dot(x,0,55,fg);type(n,x,0,56,620,'center',bg);
   if(beat[2]>=0)small(x<0?'8 SPARE':'12 FREE',x,133,'center',fg,23)
  }
  if(i===8){
   box(-161,-34,322,68,ink);small('8 UNITS  →',0,0,'center',rust,33);
   if(beat[3]>=0)small('AWAITING APPROVAL',0,285,'center',rust,26)
  }
  g.restore()
 }
 if(i===9){
  rails('HUMAN APPROVAL');
  headline(['A manager','approves.'],131);
  space();
  const ready=beat[2]>=0;
  let v=ease(beat[2]/9);
  box(-379,-205,758,166,ready?ink:'#dededb');
  type(ready?'✓  Approved':'Review transfer',0,-122,72,550,'center',ready?paper:ink,717);
  for(let j=0;j<8;j++){
   let x=-329+j*94,k=ease((beat[2]-j*2)/10);
   box(x-37,-7+72*k,74,74,blue,k)
  }
  if(beat[3]>=0)type('8 units in transit',0,248,66,490,'center',ink);
  g.restore()
 }
 if(i===10){
  const j=ease((bar+1)/10);
  logo(C-66,H*.29-66+20*(1-j),132);
  type('Modeling Atlas',C,H*.475,wide?205:144,540,'center',paper,W-112);
  if(beat[1]>=0)type('Model the world your AI works in.',C,H*.604,wide?63:54,420,'center',fg);
  if(beat[2]>=0)small('modeling-atlas.surge.sh',C,H*.765,'center',ice,wide?35:32)
 }
}
const time={f:0};const tl=gsap.timeline({paused:true});
tl.to(time,{f:1042,duration:1042/30,ease:'none',onUpdate:()=>shoot(Math.round(time.f))});
window.__timelines={atlas:tl};
Promise.all([document.fonts.load('450 50px Instrument'),document.fonts.load('700 70px Instrument'),document.fonts.load('24px Plex')]).then(()=>shoot(Math.round(time.f)));
