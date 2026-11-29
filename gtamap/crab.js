/* CRAB SMASH. Dorsal views of three Atlantic species, drawn in parts, passed through the JPEG encoder, cut back out per limb.
   Hammer is a small flat-shaded 3D mesh. */
window.crabGame=(()=>{
const S=256,C=128;
let box,cv,cx,goo,gx,sand,W,H,dpr,raf=0,ac=null,out=null,running=false,ready=null;
let crabs=[],bits=[],drips=[],score=0,combo=0,best=0,left=0,last=0,spawnT=0,shake=0,flash=0;
const ham={x:-400,y:-400,vx:0,t:9,yaw:0},KITS=[];
const rad=d=>d*Math.PI/180,P=(x,y)=>[C+x,C+y],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],pol=(a,l)=>[Math.cos(a)*l,Math.sin(a)*l];

/* ---------- species ---------- */
const SPECIES={
 blue:{w:.6,hw:78,fy:30,teeth:8,spine:24,tooth:6,back:[44,32],shell:['#6d6b3c','#596a52','#4f6a74'],spot:'#3c3a20',
  legBase:[[50,-8],[53,4],[49,16],[34,30]],legAng:[-26,-3,20,50],legLen:[[44,20,26,22],[47,20,26,22],[44,18,24,20],[30,14,20,18]],legCol:['#5a7f9c','#4a6c88'],legW:7,paddle:true,
  claw:{s:1,palm:'#3f7fbf',tip:['#c43a2e','#3f7fbf'],arm:'#5a7f9c',spines:true}},
 green:{w:.25,hw:62,fy:26,teeth:5,spine:0,tooth:7,back:[34,30],shell:['#4d6a2a','#5d7a2c','#3f5a24'],spot:'#2a3a16',
  legBase:[[44,-10],[46,2],[42,14],[32,24]],legAng:[-30,-6,16,40],legLen:[[36,16,22,18],[38,16,22,18],[36,15,20,17],[30,13,18,16]],legCol:['#5c7a2e','#4a6424'],legW:6,paddle:false,
  claw:{s:.85,palm:'#5f7d2e',tip:['#3a2a18','#3a2a18'],arm:'#5c7a2e',spines:false}},
 rock:{w:.15,hw:70,fy:30,teeth:9,spine:0,tooth:5,round:true,back:[40,36],shell:['#c79a5a','#b8864a','#d0a868'],spot:'#7a2c3a',
  legBase:[[48,-6],[51,6],[47,18],[36,30]],legAng:[-28,-4,18,44],legLen:[[40,18,24,20],[42,18,24,20],[40,17,22,18],[34,15,20,17]],legCol:['#c4945a','#a8783e'],legW:8,paddle:false,
  claw:{s:1.05,palm:'#c99a5c',tip:['#1a1410','#1a1410'],arm:'#c4945a',spines:false}}};
function pickSpecies(){let r=Math.random();for(const k in SPECIES){r-=SPECIES[k].w;if(r<=0)return k}return'blue'}

function carapace(sp){const pts=[],n=sp.teeth,hw=sp.hw,fy=sp.fy;
 const half=[];half.push([0,-fy-2],[5,-fy-6],[9,-fy],[14,-fy-5],[19,-fy+1]);
 for(let i=0;i<=n;i++){const t=i/n,x=22+(hw-22)*t,y=-fy+3+(fy-3-6)*t*t*.9+t*-2,nx=x/hw*.8,ny=-.7+t*.5,l=Math.hypot(nx,ny);
  half.push([x,y]);if(i<n){const tx=22+(hw-22)*(t+.5/n),ty=-fy+3+(fy-3-6)*((t+.5/n)**2)*.9;half.push(sp.round?[tx+nx/l*sp.tooth*.6,ty+ny/l*sp.tooth*.6]:[tx+nx/l*sp.tooth+2,ty+ny/l*sp.tooth-1])}}
 if(sp.spine)half.push([hw+sp.spine,-6],[hw-2,1]);half.push([hw-4,6],[sp.back[0]+14,sp.back[1]-6],[sp.back[0],sp.back[1]],[18,sp.back[1]+4],[0,sp.back[1]+5]);
 for(const p of half)pts.push(P(p[0],p[1]));for(let i=half.length-1;i>=0;i--)if(half[i][0]>0)pts.push(P(-half[i][0],half[i][1]));return pts}
function legGeo(sp,side,p){const b=sp.legBase[p],L=sp.legLen[p],a0=rad(sp.legAng[p]),bend=[rad(28),rad(-6),rad(22)];
 const base=P(side*b[0],b[1]);let ang=a0,pt=base;const pts=[base];
 L.forEach((l,i)=>{const d=pol(ang,l);pt=add(pt,[d[0]*side,d[1]]);pts.push(pt);if(i<3)ang+=bend[i]});return pts}
function clawGeo(sp,side){const s=sp.claw.s,f=(x,y)=>P(side*x*s,y*s-(1-s)*20);
 return{base:f(28,-18),merus:f(56,-40),carpus:f(64,-56),palmA:f(60,-60),palmB:f(32,-82),fixed:f(12,-90),dact:f(14,-100),hinge:f(36,-88)}}
const eyeGeo=side=>({s:P(side*16,-30),e:P(side*21,-40)});

/* ---------- painting ---------- */
function tube(x,pts,w0,w1,col){x.fillStyle=x.strokeStyle=col;x.lineCap=x.lineJoin='round';for(let i=0;i<pts.length-1;i++){x.lineWidth=w0+(w1-w0)*i/(pts.length-1);x.beginPath();x.moveTo(...pts[i]);x.lineTo(...pts[i+1]);x.stroke()}}
function paintLeg(x,sp,side,p,mask){const g=legGeo(sp,side,p),w=sp.legW+(p===3?-1:0),col=mask?'#000':sp.legCol[0],grow=mask?3:0;
 if(sp.paddle&&p===3){tube(x,g.slice(0,3),w+grow,w-1+grow,col);x.fillStyle=mask?'#000':sp.legCol[1];for(let i=2;i<4;i++){const a=g[i],b=g[i+1],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],ang=Math.atan2(b[1]-a[1],b[0]-a[0]);x.beginPath();x.ellipse(m[0],m[1],Math.hypot(b[0]-a[0],b[1]-a[1])/2+2+grow,(i===3?8:6)+grow,ang,0,7);x.fill()}
  if(!mask){x.strokeStyle='rgba(230,240,250,.35)';x.lineWidth=1;const a=g[3],b=g[4];for(let k=0;k<7;k++){const t=k/6,m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];x.beginPath();x.moveTo(m[0],m[1]+6);x.lineTo(m[0]+side*1.5,m[1]+10);x.stroke()}}}
 else{tube(x,g,w+grow,2+grow,col);if(!mask){x.fillStyle=sp.legCol[1];for(let i=1;i<4;i++){x.beginPath();x.arc(...g[i],w*.55,0,7);x.fill()}x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=1.2;x.beginPath();x.moveTo(...g[0]);g.forEach(q=>x.lineTo(q[0],q[1]-1.5));x.stroke()}}}
function paintClaw(x,sp,side,mask){const g=clawGeo(sp,side),c=sp.claw,grow=mask?3:0,s=c.s;
 tube(x,[g.base,g.merus],13*s+grow,11*s+grow,mask?'#000':c.arm);tube(x,[g.merus,g.carpus],11*s+grow,12*s+grow,mask?'#000':c.arm);
 x.fillStyle=mask?'#000':c.palm;x.beginPath();const ang=Math.atan2(g.palmB[1]-g.palmA[1],g.palmB[0]-g.palmA[0]),m=[(g.palmA[0]+g.palmB[0])/2,(g.palmA[1]+g.palmB[1])/2];x.ellipse(m[0],m[1],Math.hypot(g.palmB[0]-g.palmA[0],g.palmB[1]-g.palmA[1])/2+6+grow,10*s+grow,ang,0,7);x.fill();
 tube(x,[g.palmB,g.fixed],9*s+grow,2+grow,mask?'#000':c.tip[0]);tube(x,[g.hinge,g.dact],8*s+grow,2+grow,mask?'#000':c.tip[1]);
 if(!mask){x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=1.5;x.beginPath();x.moveTo(g.palmA[0],g.palmA[1]-4);x.lineTo(g.palmB[0],g.palmB[1]-4);x.stroke();x.strokeStyle='rgba(0,0,0,.35)';x.beginPath();x.moveTo(g.palmA[0],g.palmA[1]+4);x.lineTo(g.palmB[0],g.palmB[1]+4);x.stroke();
  x.fillStyle='#eee8d8';for(let k=1;k<5;k++){const t=k/5,q=[g.palmB[0]+(g.fixed[0]-g.palmB[0])*t,g.palmB[1]+(g.fixed[1]-g.palmB[1])*t];x.beginPath();x.arc(q[0],q[1]-2,1.4,0,7);x.fill()}
  if(c.spines){x.fillStyle=c.arm;for(const q of[g.merus,g.carpus]){x.beginPath();x.moveTo(q[0]-3,q[1]);x.lineTo(q[0]+side*2,q[1]-10);x.lineTo(q[0]+3,q[1]);x.fill()}}}}
function paintEye(x,side,mask){const g=eyeGeo(side);tube(x,[g.s,g.e],4+(mask?3:0),4+(mask?3:0),mask?'#000':'#6a5a3a');x.fillStyle=mask?'#000':'#14100c';x.beginPath();x.ellipse(g.e[0],g.e[1],4.5+(mask?2:0),3.5+(mask?2:0),side*.5,0,7);x.fill();
 if(!mask){x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.arc(g.e[0]-1,g.e[1]-1,1,0,7);x.fill();x.strokeStyle='#7a6a4a';x.lineWidth=1;x.beginPath();x.moveTo(C+side*5,C-34);x.quadraticCurveTo(C+side*8,C-50,C+side*4,C-58);x.stroke()}}
function paintBody(x,sp,pts,mask,col,spots){x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();
 if(mask){x.fillStyle='#000';x.fill();x.lineWidth=4;x.strokeStyle='#000';x.stroke();return}
 const gr=x.createRadialGradient(C,C-6,8,C,C,sp.hw+10);gr.addColorStop(0,col[0]);gr.addColorStop(.6,col[1]);gr.addColorStop(1,col[2]);x.fillStyle=gr;x.fill();
 x.save();x.clip();x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=1.6;x.beginPath();x.moveTo(C-14,C-8);x.quadraticCurveTo(C,C+4,C+14,C-8);x.moveTo(C-12,C+2);x.lineTo(C-16,C+22);x.moveTo(C+12,C+2);x.lineTo(C+16,C+22);x.moveTo(C-30,C-14);x.quadraticCurveTo(C-22,C-4,C-26,C+10);x.moveTo(C+30,C-14);x.quadraticCurveTo(C+22,C-4,C+26,C+10);x.stroke();
 for(let i=0;i<500;i++){const a=Math.random()*7,r=Math.random()*sp.hw;x.fillStyle=Math.random()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.12)';x.fillRect(C+Math.cos(a)*r,C+Math.sin(a)*r*.5,1.2,1.2)}
 x.fillStyle=sp.spot;for(const[a,b,r]of spots){x.globalAlpha=.6;x.beginPath();x.arc(a,b,r,0,7);x.fill()}x.globalAlpha=1;x.restore();x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=1.5;x.stroke()}
const cnv=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c};

function makeKit(kind){return new Promise(res=>{const sp=SPECIES[kind],pts=carapace(sp),sh=v=>{const c=v.match(/\w\w/g).map(h=>parseInt(h,16)),d=(Math.random()-.5)*24;return`rgb(${c.map(n=>Math.max(0,Math.min(255,n+d))).join(',')})`};
 const col=sp.shell.map(sh),spots=kind==='rock'?Array.from({length:140},()=>{const a=Math.random()*7,r=Math.random()*sp.hw*.9;return[C+Math.cos(a)*r,C+Math.sin(a)*r*.45,.8+Math.random()*1.6]}):Array.from({length:12},()=>[C+(Math.random()-.5)*sp.hw*1.2,C+(Math.random()-.5)*40,2+Math.random()*5]);
 const full=cnv(),x=full.getContext('2d');x.fillStyle='#3b3327';x.fillRect(0,0,S,S);
 for(const sd of[-1,1])for(let p=0;p<4;p++)paintLeg(x,sp,sd,p,false);for(const sd of[-1,1])paintClaw(x,sp,sd,false);paintBody(x,sp,pts,false,col,spots);for(const sd of[-1,1])paintEye(x,sd,false);
 const im=new Image();im.onload=()=>{const cut=f=>{const c=cnv(),y=c.getContext('2d');f(y);y.globalCompositeOperation='source-in';y.drawImage(im,0,0);return c};
  res({kind,sp,pts,col,body:cut(y=>paintBody(y,sp,pts,true)),legs:[-1,1].flatMap(sd=>[0,1,2,3].map(p=>cut(y=>paintLeg(y,sp,sd,p,true)))),claws:[-1,1].map(sd=>cut(y=>paintClaw(y,sp,sd,true))),eyes:[-1,1].map(sd=>cut(y=>paintEye(y,sd,true)))})};
 im.src=full.toDataURL('image/jpeg',.42)})}

/* ---------- sound: distortion into a hard compressor ---------- */
function audio(){if(!ac)try{ac=new (window.AudioContext||window.webkitAudioContext)();const ws=ac.createWaveShaper(),cu=new Float32Array(1024);for(let i=0;i<1024;i++)cu[i]=Math.tanh((i/512-1)*4);ws.curve=cu;
 const co=ac.createDynamicsCompressor();co.threshold.value=-18;co.ratio.value=8;co.attack.value=.002;co.release.value=.12;ws.connect(co).connect(ac.destination);out=ws}catch(e){}return ac}
function noise(t){const n=ac.sampleRate*t,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;return s}
function burst(at,dur,type,f,q,vol){const s=noise(dur),fl=ac.createBiquadFilter(),g=ac.createGain();fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+dur);s.connect(fl).connect(g).connect(out);s.start(at)}
function crack(n){if(!audio())return;const t=ac.currentTime;burst(t,.05,'bandpass',3400+Math.random()*900,4,1.4);for(let i=0;i<n;i++)burst(t+Math.random()*.09,.012,'highpass',2600+Math.random()*3000,1,.9)}
function grind(len,vol){if(!audio())return;const t=ac.currentTime;for(let i=0;i<len;i++)burst(t+i*.022+Math.random()*.012,.03,'bandpass',600+Math.random()*2200,1.6,vol*(1-i/len*.5))}
function thud(f){if(!audio())return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(28,t+.3);g.gain.setValueAtTime(1.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(out);o.start(t);o.stop(t+.36)}
function squelch(len){if(!audio())return;const t=ac.currentTime,s=noise(len),lp=ac.createBiquadFilter(),g=ac.createGain();lp.type='lowpass';lp.Q.value=14;lp.frequency.setValueAtTime(2800,t);lp.frequency.exponentialRampToValueAtTime(140,t+len);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9,t+.03);for(let k=1;k<len/.04;k++)g.gain.setValueAtTime(.2+Math.random()*.8,t+k*.04);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(lp).connect(g).connect(out);s.start(t)}
function hiss(){if(!audio())return;const t=ac.currentTime;burst(t,.4,'highpass',5000,.7,.18);for(let i=0;i<5;i++)burst(t+.05+i*.06,.02,'bandpass',1800+Math.random()*800,6,.25)}

/* ---------- what comes out of a crab ---------- */
const GORE={blood:['#9fb7c6','#86a1b2','#b8cbd6'],liver:['#c9a227','#b38b1a','#d8b84a','#a87e12'],meat:['#f1ede4','#e4ddcc'],gill:['#8c8f88','#a3a69c']};
const goreC=()=>{const r=Math.random(),k=r<.45?'blood':r<.8?'liver':r<.93?'meat':'gill',L=GORE[k];return L[Math.random()*L.length|0]};
function spurt(x,y,n,pow,blood){for(let i=0;i<n;i++){const a=Math.random()*7,v=2+Math.random()*pow;bits.push({kind:'goo',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,r:2+Math.random()*6,col:blood?GORE.blood[Math.random()*3|0]:goreC(),life:30+Math.random()*30})}}
function blob(x,a,b,r){x.beginPath();for(let i=0;i<=14;i++){const t=i/14*Math.PI*2,rr=r*(.6+Math.random()*.6);i?x.lineTo(a+Math.cos(t)*rr,b+Math.sin(t)*rr):x.moveTo(a+Math.cos(t)*rr,b+Math.sin(t)*rr)}x.fill()}
function stain(x,y,n,s){gx.save();for(let i=0;i<n;i++){gx.globalAlpha=.7;gx.fillStyle=goreC();blob(gx,x+Math.random()*s-s/2,y+Math.random()*s-s/2,8+Math.random()*s*.35)}gx.restore();
 for(let i=0;i<n;i++)drips.push({x:x+Math.random()*s-s/2,y:y+Math.random()*s*.4,w:3+Math.random()*6,v:.3+Math.random()*1.2,col:Math.random()<.6?GORE.blood[0]:GORE.liver[0],life:120+Math.random()*200})}
const toScreen=(c,p)=>{const k=c.size/S,co=Math.cos(c.rot),si=Math.sin(c.rot),dx=(p[0]-C)*k,dy=(p[1]-C)*k;return[c.x+dx*co-dy*si,c.y+dx*si+dy*co]};
function fling(c,img,pivot,pow,clip){const[x,y]=toScreen(c,pivot);bits.push({kind:'part',img,pivot,x,y,vx:(Math.random()-.5)*pow*1.6,vy:-pow*.6-Math.random()*pow,rot:c.rot,vr:(Math.random()-.5)*.4,k:c.size/S,life:200,clip})}

/* ---------- crabs ---------- */
function spawn(){const big=Math.random()<.12,sz=(big?330:200+Math.random()*80),dir=Math.random()<.5?1:-1,kit=KITS[Math.random()*KITS.length|0];
 crabs.push({x:dir>0?-sz*.6:W+sz*.6,y:H*.3+Math.random()*H*.6,dir,v:(1.4+Math.random()*1.8+Math.min(3.5,score/25))*(big?.6:1),size:sz,big,hp:big?6:3,max:big?6:3,kit,t:Math.random()*9,rot:0,pause:0,hurt:0,
  legs:[1,1,1,1,1,1,1,1],claws:[1,1],eyes:[1,1],cracks:[],stumps:[]})}
const legCount=c=>c.legs.reduce((a,b)=>a+b,0);
function local(c,px,py){const k=c.size/S,co=Math.cos(-c.rot),si=Math.sin(-c.rot),dx=px-c.x,dy=py-c.y;return[(dx*co-dy*si)/k+C,(dx*si+dy*co)/k+C]}
function segD(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function inPoly(p,pts){let ins=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins}
function lose(c,img,piv,n,pow,stain_){fling(c,img,piv,pow);const[x,y]=toScreen(c,piv);spurt(x,y,n,pow*.8,true);if(stain_)stain(x,y,2,30);c.stumps.push(piv);c.hurt=8;combo++;score++;const l=legCount(c);c.v=Math.max(.2,c.v*(l?.82:.4));c.pause=10}
function hit(px,py){ham.t=0;
 for(const c of crabs.slice().reverse()){const q=local(c,px,py),sp=c.kit.sp;if(q[0]<-20||q[0]>S+20||q[1]<-20||q[1]>S+20)continue;
  for(let j=0;j<2;j++)if(c.eyes[j]){const g=eyeGeo(j?1:-1);if(Math.hypot(q[0]-g.e[0],q[1]-g.e[1])<9){c.eyes[j]=0;lose(c,c.kit.eyes[j],g.s,8,7);crack(2);squelch(.2);shake=Math.max(shake,7);return}}
  for(let j=0;j<2;j++)if(c.claws[j]){const g=clawGeo(sp,j?1:-1);if(segD(q,g.palmA,g.palmB)<14||segD(q,g.base,g.merus)<9||segD(q,g.merus,g.carpus)<9||segD(q,g.palmB,g.fixed)<7){
   c.claws[j]=0;lose(c,c.kit.claws[j],g.base,28,10,true);crack(8);grind(6,1);squelch(.3);thud(140);hiss();shake=Math.max(shake,14);flash=.4;return}}
  for(let j=0;j<8;j++)if(c.legs[j]){const g=legGeo(sp,j<4?-1:1,j%4);let d=99;for(let i=0;i<4;i++)d=Math.min(d,segD(q,g[i],g[i+1]));if(d<8){
   c.legs[j]=0;lose(c,c.kit.legs[j],g[0],14,8,false);crack(5);grind(4,.8);squelch(.2);shake=Math.max(shake,9);return}}
  if(inPoly(q,c.kit.pts)){c.hp--;c.hurt=10;combo++;shake=Math.max(shake,12+(c.max-c.hp)*2);const[x,y]=toScreen(c,q);
   const cr=[q];let a=Math.random()*7,p=q;for(let i=0;i<4+(c.max-c.hp)*2;i++){a+=Math.random()-.5;p=[p[0]+Math.cos(a)*(8+Math.random()*10),p[1]+Math.sin(a)*(6+Math.random()*8)];cr.push(p)}c.cracks.push(cr);
   for(let i=0;i<6;i++){const b=Math.random()*7,v=4+Math.random()*8;bits.push({kind:'shard',x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v-6,r:3+Math.random()*7,col:c.kit.col[1],rot:Math.random()*7,vr:Math.random()*.6-.3,life:80})}
   spurt(x,y,6+(c.max-c.hp)*5,6,c.hp>c.max/2);if(c.hp<=0){kill(c);return}crack(5+c.max-c.hp);grind(3+c.max-c.hp,.9);thud(100);if(c.hp<=c.max/2)hiss();c.pause=14;return}}
 combo=0;shake=Math.max(shake,4);thud(70)}
function kill(c){crabs.splice(crabs.indexOf(c),1);score+=c.big?8:3;shake=c.big?36:24;flash=1;crack(16);grind(c.big?18:12,1.1);thud(90);squelch(c.big?.8:.55);hiss();
 const[x,y]=toScreen(c,[C,C]),sp=c.kit.sp;
 for(let j=0;j<8;j++)if(c.legs[j])fling(c,c.kit.legs[j],legGeo(sp,j<4?-1:1,j%4)[0],12);for(let j=0;j<2;j++){if(c.claws[j])fling(c,c.kit.claws[j],clawGeo(sp,j?1:-1).base,13);if(c.eyes[j])fling(c,c.kit.eyes[j],eyeGeo(j?1:-1).s,14)}
 for(const h of[-1,1])bits.push({kind:'part',img:c.kit.body,pivot:[C,C],x,y,vx:h*(5+Math.random()*6),vy:-9-Math.random()*8,rot:c.rot,vr:h*(.06+Math.random()*.1),k:c.size/S,life:200,clip:h,cracks:c.cracks,pts:c.kit.pts});
 for(let i=0;i<(c.big?10:6);i++){const a=Math.random()*7,v=5+Math.random()*10;bits.push({kind:'gill',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-7,r:8+Math.random()*8,rot:Math.random()*7,vr:Math.random()*.3-.15,life:120})}
 spurt(x,y,c.big?160:100,c.big?22:16);stain(x,y,c.big?8:5,c.size*.7)}

/* ---------- 3D hammer: octagonal handle, sledge head, flat shading ---------- */
const MESH=(()=>{const F=[],quad=(a,b,c,d,m)=>F.push({v:[a,b,c,d],m}),oct=(n,r)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*Math.PI*2+Math.PI/n)*r,Math.sin(i/n*Math.PI*2+Math.PI/n)*r]);
 const prismY=(y0,y1,r0,r1,m)=>{const a=oct(8,r0),b=oct(8,r1);for(let i=0;i<8;i++){const j=(i+1)%8;quad([a[i][0],y0,a[i][1]],[a[j][0],y0,a[j][1]],[b[j][0],y1,b[j][1]],[b[i][0],y1,b[i][1]],m)}F.push({v:a.map(p=>[p[0],y0,p[1]]).reverse(),m})};
 const prismX=(x0,x1,r,cy,m)=>{const a=oct(8,r);for(let i=0;i<8;i++){const j=(i+1)%8;quad([x0,cy+a[i][0],a[i][1]],[x1,cy+a[i][0],a[i][1]],[x1,cy+a[j][0],a[j][1]],[x0,cy+a[j][0],a[j][1]],m)}
  F.push({v:a.map(p=>[x1,cy+p[0],p[1]]),m});F.push({v:a.map(p=>[x0,cy+p[0],p[1]]).reverse(),m})};
 const boxM=(x0,x1,y0,y1,z0,z1,m)=>{const v=(x,y,z)=>[x,y,z];quad(v(x0,y0,z0),v(x1,y0,z0),v(x1,y1,z0),v(x0,y1,z0),m);quad(v(x1,y0,z1),v(x0,y0,z1),v(x0,y1,z1),v(x1,y1,z1),m);
  quad(v(x0,y0,z1),v(x1,y0,z1),v(x1,y0,z0),v(x0,y0,z0),m);quad(v(x0,y1,z0),v(x1,y1,z0),v(x1,y1,z1),v(x0,y1,z1),m);quad(v(x0,y0,z1),v(x0,y0,z0),v(x0,y1,z0),v(x0,y1,z1),m);quad(v(x1,y0,z0),v(x1,y0,z1),v(x1,y1,z1),v(x1,y1,z0),m)};
 prismY(18,-52,8.5,8,'grip');prismY(-52,-140,7,6,'wood');boxM(-24,24,-170,-130,-17,17,'steel');prismX(24,44,18,-150,'face');prismX(-44,-24,18,-150,'face');return F})();
const MAT={grip:[34,34,38,.1],wood:[156,104,58,.15],steel:[118,126,138,.7],face:[176,184,194,1]};
function drawHammer(){const T=ham.t,rest=.95,pitch=T<.12?rest*(1-T/.12):T<.2?-.06:rest*Math.min(1,(T-.2)/.5),tilt=-.55,yaw=ham.yaw;
 const hand=[ham.x+150*Math.sin(-tilt),ham.y+150*Math.cos(tilt)],Fc=700,L=[-.45,-.6,-.66],cp=Math.cos(pitch),sp=Math.sin(pitch),cyw=Math.cos(yaw),syw=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
 const tf=([x,y,z])=>{let y1=y*cp-z*sp,z1=y*sp+z*cp;let x2=x*cyw+z1*syw,z2=-x*syw+z1*cyw;return[x2*ct-y1*st,x2*st+y1*ct,z2]};
 const hx=ham.x+(pitch*60),hy=ham.y+(pitch*90),sr=26+pitch*30;cx.fillStyle=`rgba(0,0,0,${.35-pitch*.15})`;cx.beginPath();cx.ellipse(hx,hy,sr*1.6,sr*.7,-.3,0,7);cx.fill();
 const faces=MESH.map(f=>{const v=f.v.map(tf),a=v[0],b=v[1],c=v[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],nl=Math.hypot(...n)||1;
  return{v,m:f.m,n:n.map(q=>q/nl),z:v.reduce((s,q)=>s+q[2],0)/v.length}}).filter(f=>f.n[2]<0).sort((a,b)=>b.z-a.z);
 for(const f of faces){const m=MAT[f.m],d=Math.max(0,-(f.n[0]*L[0]+f.n[1]*L[1]+f.n[2]*L[2])),r=[2*d*f.n[0]+L[0],2*d*f.n[1]+L[1],2*d*f.n[2]+L[2]],spec=Math.pow(Math.max(0,-r[2]),18)*m[3]*255,k=.32+.78*d;
  cx.fillStyle=`rgb(${Math.min(255,m[0]*k+spec)|0},${Math.min(255,m[1]*k+spec)|0},${Math.min(255,m[2]*k+spec)|0})`;cx.beginPath();f.v.forEach((q,i)=>{const s=Fc/(Fc+q[2]),X=hand[0]+q[0]*s,Y=hand[1]+q[1]*s;i?cx.lineTo(X,Y):cx.moveTo(X,Y)});cx.closePath();cx.fill();cx.strokeStyle=cx.fillStyle;cx.lineWidth=.6;cx.stroke()}}

/* ---------- loop ---------- */
function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(50,now-last)/16.7;last=now;ham.t+=dt*16.7/1000;ham.yaw+=(Math.max(-.6,Math.min(.6,ham.vx*.03))-ham.yaw)*.2;ham.vx*=.8;
 if(running){left-=dt*16.7;if(left<=0){left=0;running=false;best=Math.max(best,score)}spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(18,58-score*.4)*(.6+Math.random()*.8)}}
 for(const c of crabs){const lame=8-legCount(c);c.t+=(.18+lame*.02)*dt;c.hurt=Math.max(0,c.hurt-dt);c.rot=Math.sin(c.t*.7)*.05*(1+lame*.4)+lame*.03*c.dir;
  if(c.pause>0)c.pause-=dt;else{c.x+=c.dir*c.v*dt;c.y+=Math.sin(c.t*.3)*.15*dt;if(Math.random()<.004*dt)c.pause=20+Math.random()*40}
  for(const s of c.stumps)if(Math.random()<.1*dt){const[x,y]=toScreen(c,s);bits.push({kind:'goo',x,y,vx:Math.random()*2-1,vy:Math.random()*-1,r:1.5+Math.random()*2.5,col:GORE.blood[Math.random()*3|0],life:24})}}
 crabs=crabs.filter(c=>{const gone=c.dir>0?c.x>W+c.size*.7:c.x<-c.size*.7;if(gone&&running)combo=0;return!gone});
 for(const b of bits){b.vy+=.55*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.985;b.life-=dt;if(b.rot!==undefined)b.rot+=b.vr*dt;
  if(b.kind==='part'&&Math.random()<.25*dt)bits.push({kind:'goo',x:b.x,y:b.y,vx:0,vy:0,r:1.5+Math.random()*2.5,col:GORE.blood[0],life:20});
  if((b.kind==='part'||b.kind==='gill')&&b.y>H-24&&b.vy>0){if(Math.abs(b.vy)>3){b.vy*=-.3;b.vx*=.6;b.vr*=.5}else{b.vy=0;b.y=H-24}}
  if(b.kind==='goo'&&b.life<6&&!b.stuck&&b.r>3){b.stuck=1;gx.globalAlpha=.8;gx.fillStyle=b.col;blob(gx,b.x,b.y,b.r*1.3);gx.globalAlpha=1;if(Math.random()<.2)drips.push({x:b.x,y:b.y,w:b.r*.6,v:.2+Math.random()*.9,col:b.col,life:80+Math.random()*120})}}
 bits=bits.filter(b=>b.life>0&&b.y<H+160);if(bits.length>1500)bits.splice(0,bits.length-1500);
 for(const d of drips){gx.fillStyle=d.col;gx.globalAlpha=.85;gx.fillRect(d.x-d.w/2,d.y,d.w,d.v*dt+1);gx.beginPath();gx.arc(d.x,d.y+d.v*dt,d.w/2,0,7);gx.fill();d.y+=d.v*dt;d.life-=dt;d.w*=.999}
 gx.globalAlpha=1;drips=drips.filter(d=>d.life>0);gx.globalCompositeOperation='destination-out';gx.fillStyle='rgba(0,0,0,.002)';gx.fillRect(0,0,W,H);gx.globalCompositeOperation='source-over';
 shake*=Math.pow(.86,dt);flash*=Math.pow(.8,dt);draw()}

function drawCracks(x,pts,list){x.save();x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.clip();x.lineJoin='round';
 for(const cr of list){x.strokeStyle='#120c06';x.lineWidth=3;x.beginPath();cr.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();x.strokeStyle='rgba(255,240,210,.45)';x.lineWidth=1;x.beginPath();cr.forEach((p,i)=>i?x.lineTo(p[0]+1.2,p[1]+1.2):x.moveTo(p[0]+1.2,p[1]+1.2));x.stroke();
  x.fillStyle=GORE.liver[1];x.beginPath();x.arc(...cr[0],3,0,7);x.fill()}x.restore()}
function drawCrab(c){const k=c.size/S,sp=c.kit.sp;cx.save();cx.translate(c.x,c.y);cx.rotate(c.rot);cx.scale(k,k);cx.translate(-C,-C);
 cx.save();cx.translate(C+6,C+10);cx.scale(1,.5);cx.fillStyle='rgba(0,0,0,.28)';cx.beginPath();cx.arc(0,0,sp.hw*.9,0,7);cx.fill();cx.restore();
 if(c.hurt>0)cx.filter='brightness(1.6) saturate(1.4)';const gait=c.pause>0?0:1;
 c.legs.forEach((on,j)=>{if(!on)return;const side=j<4?-1:1,p=j%4,g=legGeo(sp,side,p),a=Math.sin(c.t*3+(p%2?Math.PI:0)+(side>0?Math.PI/2:0))*.22*gait*(p===3&&sp.paddle?1.6:1);cx.save();cx.translate(...g[0]);cx.rotate(a*side);cx.translate(-g[0][0],-g[0][1]);cx.drawImage(c.kit.legs[j],0,0);cx.restore()});
 c.claws.forEach((on,j)=>{if(!on)return;const side=j?1:-1,g=clawGeo(sp,side),a=Math.sin(c.t*1.1+j)*.06+(c.pause>0?Math.sin(c.t*7)*.08:0);cx.save();cx.translate(...g.base);cx.rotate(a*side);cx.translate(-g.base[0],-g.base[1]);cx.drawImage(c.kit.claws[j],0,0);cx.restore()});
 cx.drawImage(c.kit.body,0,0);drawCracks(cx,c.kit.pts,c.cracks);c.eyes.forEach((on,j)=>{if(on)cx.drawImage(c.kit.eyes[j],0,0)});cx.filter='none';
 for(const s of c.stumps){cx.fillStyle='#d9d2bf';cx.beginPath();cx.arc(...s,4,0,7);cx.fill();cx.fillStyle=GORE.blood[0];cx.beginPath();cx.arc(s[0],s[1],2.5,0,7);cx.fill()}cx.restore()}
function draw(){const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;cx.setTransform(dpr,0,0,dpr,0,0);cx.drawImage(sand,0,0,W,H);
 cx.save();cx.translate(sx,sy);for(const c of crabs)drawCrab(c);
 for(const b of bits){cx.save();cx.globalAlpha=Math.min(1,b.life/15);
  if(b.kind==='part'){cx.translate(b.x,b.y);cx.rotate(b.rot);cx.scale(b.k,b.k);cx.translate(-b.pivot[0],-b.pivot[1]);if(b.clip){cx.beginPath();cx.rect(b.clip<0?0:C,0,C,S);cx.clip()}cx.drawImage(b.img,0,0);
   if(b.cracks){drawCracks(cx,b.pts,b.cracks);cx.fillStyle=GORE.liver[0];cx.beginPath();cx.ellipse(C,C+4,7,26,0,0,7);cx.fill();cx.fillStyle=GORE.meat[0];for(let i=0;i<5;i++){cx.beginPath();cx.arc(C+(b.clip*3),C-18+i*9,3,0,7);cx.fill()}}}
  else if(b.kind==='goo'){cx.fillStyle=b.col;cx.beginPath();cx.ellipse(b.x,b.y,b.r,b.r*.8,Math.atan2(b.vy,b.vx),0,7);cx.fill()}
  else if(b.kind==='shard'){cx.fillStyle=b.col;cx.translate(b.x,b.y);cx.rotate(b.rot);cx.beginPath();cx.moveTo(-b.r,-b.r*.4);cx.lineTo(b.r,-b.r*.7);cx.lineTo(b.r*.4,b.r*.8);cx.closePath();cx.fill();cx.fillStyle='#e9e1cf';cx.fillRect(-b.r*.6,b.r*.2,b.r,1.5)}
  else if(b.kind==='gill'){cx.translate(b.x,b.y);cx.rotate(b.rot);cx.strokeStyle=GORE.gill[0];cx.lineWidth=1.4;for(let i=-4;i<=4;i++){cx.beginPath();cx.moveTo(0,0);cx.lineTo(i*b.r/5,-b.r);cx.stroke()}}
  cx.restore()}
 cx.restore();cx.drawImage(goo,0,0,W,H);if(flash>.02){cx.fillStyle=`rgba(150,20,10,${flash*.3})`;cx.fillRect(0,0,W,H)}
 drawHammer();
 cx.fillStyle='#f2f4f9';cx.font='44px Anton,"Arial Narrow",sans-serif';cx.textAlign='left';cx.fillText(String(score),24,60);
 cx.font='600 17px "Barlow Semi Condensed","Arial Narrow",sans-serif';cx.fillStyle='#d8cdb8';cx.fillText((combo>1?combo+'× · ':'')+(running?Math.ceil(left/1000)+'s':''),26,86);cx.textAlign='right';cx.fillStyle='rgba(242,244,249,.5)';cx.fillText('esc',W-24,34);
 if(!running){cx.fillStyle='rgba(20,15,8,.7)';cx.fillRect(0,H/2-90,W,180);cx.textAlign='center';cx.fillStyle='#f2f4f9';cx.font='76px Anton,"Arial Narrow",sans-serif';cx.fillText(score?String(score):'CRAB SMASH',W/2,H/2+10);
  cx.font='600 20px "Barlow Semi Condensed","Arial Narrow",sans-serif';cx.fillStyle='#d8cdb8';cx.fillText(ready?(best?'best '+best+' · ':'')+'click to '+(score?'go again':'start'):'loading',W/2,H/2+50)}}

function paintSand(){sand=document.createElement('canvas');sand.width=W;sand.height=H;const x=sand.getContext('2d');const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#4a4030');g.addColorStop(1,'#3a3226');x.fillStyle=g;x.fillRect(0,0,W,H);
 for(let i=0;i<W*H/40;i++){const v=Math.random();x.fillStyle=v<.5?'rgba(255,240,210,.05)':'rgba(0,0,0,.08)';x.fillRect(Math.random()*W,Math.random()*H,1.5,1.5)}
 x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=2;for(let y=20;y<H;y+=26+Math.random()*10){x.beginPath();x.moveTo(0,y);for(let X=0;X<W;X+=30)x.quadraticCurveTo(X+15,y+(Math.random()*8-4),X+30,y+Math.sin(X*.01)*3);x.stroke()}
 x.fillStyle='rgba(90,110,120,.18)';for(let i=0;i<6;i++){x.beginPath();x.ellipse(Math.random()*W,Math.random()*H,60+Math.random()*120,20+Math.random()*40,Math.random(),0,7);x.fill()}}
function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;goo.width=W;goo.height=H;paintSand()}
function start(){score=0;combo=0;left=45000;crabs=[];bits=[];drips=[];spawnT=0;gx.clearRect(0,0,W,H);running=true}
function close(){cancelAnimationFrame(raf);raf=0;running=false;box.remove();box=null;removeEventListener('keydown',key,true);removeEventListener('resize',size)}
function key(e){if(e.key==='Escape'){e.stopPropagation();close()}}

return function open(){if(box)return;if(!KITS.length)Promise.all(Array.from({length:9},(_,i)=>makeKit(i<3?['blue','green','rock'][i]:pickSpecies()))).then(k=>{KITS.push(...k);ready=1});else ready=1;
 box=document.createElement('div');box.className='crabgame';box.setAttribute('role','dialog');box.setAttribute('aria-label','Crab smash');
 cv=document.createElement('canvas');box.append(cv);document.body.append(box);cx=cv.getContext('2d');goo=document.createElement('canvas');gx=goo.getContext('2d');size();
 box.addEventListener('pointermove',e=>{ham.vx+=e.clientX-ham.x;ham.x=e.clientX;ham.y=e.clientY});
 box.addEventListener('pointerdown',e=>{audio();ac?.resume?.();ham.x=e.clientX;ham.y=e.clientY;if(!ready)return;if(!running)start();else hit(e.clientX,e.clientY)});
 addEventListener('keydown',key,true);addEventListener('resize',size);last=performance.now();raf=requestAnimationFrame(frame)}})();
