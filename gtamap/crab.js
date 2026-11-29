/* CRAB SMASH. Each crab is drawn in parts, fried through the browser's JPEG encoder, then cut back out per limb. */
window.crabGame=(()=>{
const S=128,SIDES=[-1,1];
let box,cv,cx,goo,gx,W,H,dpr,raf=0,ac=null,out=null,running=false,ready=null;
let crabs=[],bits=[],drips=[],words=[],score=0,combo=0,best=0,left=0,last=0,spawnT=0,shake=0,flash=0;
const hammer={x:-200,y:-200,swing:0},KITS=[];

/* ---------- geometry, in a 128 box centred on 64,64 ---------- */
const LEG=(sd,i)=>({s:[64+sd*22,72+i*7],k:[64+sd*44,78+i*12],f:[64+sd*52,96+i*9]});
const CLAW=sd=>({s:[64+sd*24,60],e:[64+sd*38,40],p:[64+sd*42,30]});
const EYE=sd=>({s:[64+sd*8,50],e:[64+sd*12,34]});
function drawLeg(x,sd,i,w){const g=LEG(sd,i);x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(...g.s);x.lineTo(...g.k);x.lineTo(...g.f);x.stroke()}
function drawClaw(x,sd,c,grow){const g=CLAW(sd);x.lineWidth=5+grow;x.lineCap='round';x.beginPath();x.moveTo(...g.s);x.lineTo(...g.e);x.stroke();
 x.fillStyle=c.shell;x.beginPath();x.ellipse(g.p[0],g.p[1],13+grow,16+grow,sd*.4,0,7);x.fill();x.stroke();
 x.fillStyle=c.gap;x.beginPath();x.moveTo(g.p[0],g.p[1]);x.lineTo(g.p[0]+sd*14,g.p[1]-16);x.lineTo(g.p[0]-sd*8,g.p[1]-14);x.fill()}
function drawEye(x,sd,grow){const g=EYE(sd);x.lineWidth=3+grow;x.beginPath();x.moveTo(...g.s);x.lineTo(...g.e);x.stroke();
 x.fillStyle='#f4f1e8';x.beginPath();x.arc(g.e[0],g.e[1],6+grow,0,7);x.fill();x.fillStyle='#111';x.beginPath();x.arc(g.e[0]+Math.random()*3-1.5,g.e[1]+Math.random()*2-1,3,0,7);x.fill()}
function drawBody(x,c,grow){x.fillStyle=c.shell;x.beginPath();x.ellipse(64,70,34+grow,24+grow,0,0,7);x.fill();x.lineWidth=5;x.stroke();
 x.fillStyle=c.dark;for(const[a,b,r]of c.spots){x.beginPath();x.arc(a,b,r,0,7);x.fill()}x.fillStyle='#2a0d08';x.beginPath();x.ellipse(64,80,9,5,0,0,Math.PI);x.fill()}
const cnv=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c};

function makeKit(hue){return new Promise(res=>{
 const c={shell:`hsl(${hue},${75+Math.random()*20}%,${42+Math.random()*10}%)`,dark:`hsl(${hue},70%,20%)`,gap:'#120a06',spots:Array.from({length:9},()=>[44+Math.random()*40,58+Math.random()*24,1.5+Math.random()*2.5])};
 const full=cnv(),x=full.getContext('2d');x.fillStyle='#120a06';x.fillRect(0,0,S,S);x.filter='saturate(1.7) contrast(1.35)';x.strokeStyle=c.dark;
 SIDES.forEach(sd=>{for(let i=0;i<3;i++)drawLeg(x,sd,i,6)});SIDES.forEach(sd=>{drawClaw(x,sd,c,0);drawEye(x,sd,0)});x.strokeStyle=c.dark;drawBody(x,c,0);
 const im=new Image();im.onload=()=>{const cut=draw=>{const p=cnv(),y=p.getContext('2d');y.strokeStyle=y.fillStyle='#000';draw(y);y.globalCompositeOperation='source-in';y.drawImage(im,0,0);return p};
  res({hue,c,body:cut(y=>drawBody(y,{...c,shell:'#000',dark:'#000'},2)),
   legs:SIDES.flatMap(sd=>[0,1,2].map(i=>cut(y=>drawLeg(y,sd,i,9)))),
   claws:SIDES.map(sd=>cut(y=>drawClaw(y,sd,{shell:'#000',gap:'rgba(0,0,0,0)'},2))),
   eyes:SIDES.map(sd=>cut(y=>drawEye(y,sd,2)))})};
 im.src=full.toDataURL('image/jpeg',.04+Math.random()*.05)})}

/* ---------- sound: everything goes through distortion and a squashing compressor ---------- */
function audio(){if(!ac)try{ac=new (window.AudioContext||window.webkitAudioContext)();const ws=ac.createWaveShaper(),cu=new Float32Array(1024);for(let i=0;i<1024;i++){const v=i/512-1;cu[i]=Math.tanh(v*4)}ws.curve=cu;
 const co=ac.createDynamicsCompressor();co.threshold.value=-18;co.ratio.value=8;co.attack.value=.002;co.release.value=.12;const g=ac.createGain();g.gain.value=.9;ws.connect(co).connect(g).connect(ac.destination);out=ws}catch(e){}return ac}
function noise(t){const n=ac.sampleRate*t,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;return s}
function burst(at,dur,type,f,q,vol){const s=noise(dur),fl=ac.createBiquadFilter(),g=ac.createGain();fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+dur);s.connect(fl).connect(g).connect(out);s.start(at)}
function crack(n){if(!audio())return;const t=ac.currentTime;burst(t,.05,'bandpass',3400+Math.random()*900,4,1.4);for(let i=0;i<n;i++)burst(t+Math.random()*.09,.012,'highpass',2600+Math.random()*3000,1,.9)}
function grind(len,vol){if(!audio())return;const t=ac.currentTime;for(let i=0;i<len;i++)burst(t+i*.022+Math.random()*.012,.03,'bandpass',600+Math.random()*2200,1.6,vol*(1-i/len*.5))}
function thud(f){if(!audio())return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(28,t+.3);g.gain.setValueAtTime(1.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(out);o.start(t);o.stop(t+.36)}
function squelch(len){if(!audio())return;const t=ac.currentTime,s=noise(len),lp=ac.createBiquadFilter(),g=ac.createGain();lp.type='lowpass';lp.Q.value=14;lp.frequency.setValueAtTime(2800,t);lp.frequency.exponentialRampToValueAtTime(140,t+len);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9,t+.03);for(let k=1;k<len/.04;k++)g.gain.setValueAtTime(.2+Math.random()*.8,t+k*.04);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(lp).connect(g).connect(out);s.start(t)}
function squeal(hi){if(!audio())return;const t=ac.currentTime,d=.35+Math.random()*.35,o=ac.createOscillator(),v=ac.createOscillator(),vg=ac.createGain(),bp=ac.createBiquadFilter(),g=ac.createGain();
 o.type='sawtooth';const f=(hi?1700:1100)+Math.random()*700;o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.25,t+.06);o.frequency.exponentialRampToValueAtTime(f*.35,t+d);
 v.frequency.value=22+Math.random()*18;vg.gain.value=f*.08;v.connect(vg).connect(o.frequency);bp.type='bandpass';bp.frequency.value=f;bp.Q.value=2.5;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(bp).connect(g).connect(out);o.start(t);v.start(t);o.stop(t+d);v.stop(t+d)}
function plip(){if(!audio())return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(900+Math.random()*500,t);o.frequency.exponentialRampToValueAtTime(220,t+.08);g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(g).connect(out);o.start(t);o.stop(t+.1)}

/* ---------- gore ---------- */
const GOO=['#7a8f1c','#a3b52a','#5c6b12','#c9c25a','#8a3b14','#d9d2a0','#4f2a10'],gooC=()=>GOO[Math.random()*GOO.length|0];
const SAY={leg:['LEG GONE','SNAP','THERE GOES A LEG','IT KEEPS WALKING','DE-LEGGED','STILL TWITCHING'],claw:['CLAW OFF','DISARMED','NO MORE PINCHING','RIPPED CLEAN'],eye:['POP','EYE GONE','IT SAW THAT','BLINDED'],
 crack:['CRACK','SPLINTER','IT FELT THAT','SHELL BREACHED','CRUNCH'],kill:['SPLORCH','OH GOD','GROSS','SHELL EVERYWHERE','RANCID','ITS IN MY HAIR','WHY','IT TWITCHED','UNSPEAKABLE']};
function say(kind,x,y,s){const L=SAY[kind];words.push({t:L[Math.random()*L.length|0],x,y,life:52,rot:Math.random()*.5-.25,s})}
function spurt(x,y,n,pow,dir){for(let i=0;i<n;i++){const a=dir===undefined?Math.random()*7:dir+Math.random()-.5,v=2+Math.random()*pow;bits.push({kind:'goo',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,r:2+Math.random()*6,col:gooC(),life:30+Math.random()*30})}}
function blob(x,cx_,cy,r){x.beginPath();const n=14;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,rr=r*(.6+Math.random()*.6),px=cx_+Math.cos(a)*rr,py=cy+Math.sin(a)*rr;i?x.lineTo(px,py):x.moveTo(px,py)}x.fill()}
function stain(x,y,n,s){gx.save();for(let i=0;i<n;i++){gx.globalAlpha=.75;gx.fillStyle=gooC();blob(gx,x+Math.random()*s-s/2,y+Math.random()*s-s/2,8+Math.random()*s*.4)}gx.restore();
 for(let i=0;i<n;i++)drips.push({x:x+Math.random()*s-s/2,y:y+Math.random()*s*.4,w:3+Math.random()*7,v:.3+Math.random()*1.4,col:GOO[Math.random()*3|0],life:120+Math.random()*200})}
const toScreen=(c,p)=>{const k=c.size/S;return[c.x+(p[0]-64)*k*c.dir,c.y+c.bob+(p[1]-64)*k]};
function fling(c,img,pivot,pow,clip){const[x,y]=toScreen(c,pivot);bits.push({kind:'part',img,pivot,x,y,vx:(Math.random()-.5)*pow*1.6,vy:-pow-Math.random()*pow,rot:0,vr:(Math.random()-.5)*.5,k:c.size/S,dir:c.dir,life:160,clip})}

/* ---------- crabs ---------- */
function spawn(){const big=Math.random()<.13,sz=big?200:110+Math.random()*50,dir=Math.random()<.5?1:-1;
 crabs.push({x:dir>0?-sz:W+sz,y:H*.28+Math.random()*H*.6,dir,v:(1.5+Math.random()*2+Math.min(4,score/20))*(big?.55:1),size:sz,big,hp:big?6:3,max:big?6:3,
  kit:KITS[Math.random()*KITS.length|0],t:Math.random()*9,bob:0,pause:0,hurt:0,legs:[1,1,1,1,1,1],claws:[1,1],eyes:[1,1],cracks:[],stumps:[]})}
function hurtWalk(c){const n=c.legs.reduce((a,b)=>a+b,0);c.v=Math.max(.25,c.v*(n?.8:.45));c.pause=12}
function hit(px,py){hammer.swing=1;
 for(const c of crabs.slice().reverse()){const k=c.size/S,lx=(px-c.x)/(k*c.dir)+64,ly=(py-c.y-c.bob)/k+64;if(lx<-10||lx>S+10||ly<-10||ly>S+10)continue;
  const near=(p,r)=>Math.hypot(lx-p[0],ly-p[1])<r,seg=(a,b,r)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((lx-a[0])*dx+(ly-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(lx-a[0]-t*dx,ly-a[1]-t*dy)<r};
  for(let j=0;j<2;j++)if(c.eyes[j]){const g=EYE(SIDES[j]);if(near(g.e,10)){c.eyes[j]=0;fling(c,c.kit.eyes[j],g.s,9);const[x,y]=toScreen(c,g.s);spurt(x,y,14,7,-Math.PI/2);crack(2);squelch(.25);squeal(true);score+=1;combo++;shake=Math.max(shake,8);c.hurt=8;c.stumps.push(g.s);say('eye',x,y-20,40);return}}
  for(let j=0;j<2;j++)if(c.claws[j]){const g=CLAW(SIDES[j]);if(near(g.p,18)||seg(g.s,g.e,9)){c.claws[j]=0;fling(c,c.kit.claws[j],g.s,11);const[x,y]=toScreen(c,g.s);spurt(x,y,30,10);stain(x,y,2,40);crack(6);grind(5,.9);squelch(.3);squeal(false);thud(140);
   score+=1;combo++;shake=Math.max(shake,14);flash=.5;c.hurt=10;c.stumps.push(g.s);hurtWalk(c);say('claw',x,y-24,48);return}}
  for(let j=0;j<6;j++)if(c.legs[j]){const g=LEG(SIDES[j/3|0],j%3);if(seg(g.s,g.k,7)||seg(g.k,g.f,7)){c.legs[j]=0;fling(c,c.kit.legs[j],g.s,10);const[x,y]=toScreen(c,g.s);spurt(x,y,18,8);crack(5);grind(4,.7);squelch(.22);if(Math.random()<.6)squeal(false);
   score+=1;combo++;shake=Math.max(shake,10);c.hurt=8;c.stumps.push(g.s);hurtWalk(c);say('leg',x,y-16,40);return}}
  if(((lx-64)/36)**2+((ly-70)/26)**2<=1){c.hp--;c.hurt=10;shake=Math.max(shake,12+(c.max-c.hp)*2);const[x,y]=toScreen(c,[lx,ly]);
   const cr=[[lx,ly]];let a=Math.random()*7,p=[lx,ly];for(let i=0;i<3+(c.max-c.hp);i++){a+=Math.random()-.5;p=[p[0]+Math.cos(a)*(6+Math.random()*8),p[1]+Math.sin(a)*(5+Math.random()*7)];cr.push(p)}c.cracks.push(cr);
   for(let i=0;i<5;i++){const b=Math.random()*7,v=4+Math.random()*8;bits.push({kind:'shard',x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v-6,r:3+Math.random()*6,col:c.kit.c.shell,rot:Math.random()*7,vr:Math.random()*.6-.3,life:70})}
   spurt(x,y,8+(c.max-c.hp)*4,6);
   if(c.hp<=0){kill(c);return}crack(4+c.max-c.hp);grind(3+c.max-c.hp,.8);thud(100);if(c.hp<=c.max/2)squeal(Math.random()<.5);c.pause=14;say('crack',x,y-30,44);return}}
 combo=0;shake=Math.max(shake,3);if(audio()){thud(70)}}
function kill(c){crabs.splice(crabs.indexOf(c),1);const big=c.big;score+=big?8:3;combo++;shake=big?36:22;flash=1;crack(14);grind(big?16:10,1.1);thud(90);squelch(big?.7:.5);squeal(true);
 const[x,y]=toScreen(c,[64,70]);
 for(let j=0;j<6;j++)if(c.legs[j])fling(c,c.kit.legs[j],LEG(SIDES[j/3|0],j%3).s,12);for(let j=0;j<2;j++){if(c.claws[j])fling(c,c.kit.claws[j],CLAW(SIDES[j]).s,13);if(c.eyes[j])fling(c,c.kit.eyes[j],EYE(SIDES[j]).s,14)}
 for(const h of[-1,1])bits.push({kind:'part',img:c.kit.body,pivot:[64,70],x,y,vx:h*c.dir*(5+Math.random()*6),vy:-10-Math.random()*8,rot:0,vr:h*(.08+Math.random()*.12),k:c.size/S,dir:c.dir,life:170,clip:h,cracks:c.cracks});
 spurt(x,y,big?140:80,big?22:15);stain(x,y,big?8:5,c.size*1.2);say('kill',x,y-c.size*.5,big?78:56)}

/* ---------- loop ---------- */
function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(50,now-last)/16.7;last=now;
 if(running){left-=dt*16.7;if(left<=0){left=0;running=false;best=Math.max(best,score)}spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(16,52-score*.5)*(.6+Math.random()*.8)}}
 for(const c of crabs){c.t+=(.22+(6-c.legs.reduce((a,b)=>a+b,0))*.04)*dt;c.hurt=Math.max(0,c.hurt-dt);const lame=6-c.legs.reduce((a,b)=>a+b,0);c.bob=Math.sin(c.t)*(3+lame*2.2)+lame*2.5;
  if(c.pause>0)c.pause-=dt;else{c.x+=c.dir*c.v*dt;if(Math.random()<.004*dt)c.pause=20+Math.random()*40}
  for(const s of c.stumps)if(Math.random()<.12*dt){const[x,y]=toScreen(c,s);bits.push({kind:'goo',x,y,vx:Math.random()*2-1,vy:Math.random()*-1,r:1.5+Math.random()*3,col:gooC(),life:24})}}
 crabs=crabs.filter(c=>{const gone=c.dir>0?c.x>W+c.size*1.2:c.x<-c.size*1.2;if(gone&&running)combo=0;return!gone});
 for(const b of bits){b.vy+=.55*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.985;b.life-=dt;if(b.rot!==undefined)b.rot+=b.vr*dt;
  if(b.kind==='part'&&Math.random()<.3*dt)bits.push({kind:'goo',x:b.x,y:b.y,vx:0,vy:0,r:1.5+Math.random()*2.5,col:gooC(),life:20});
  if(b.kind==='part'&&b.y>H-30&&b.vy>0){if(Math.abs(b.vy)>3){b.vy*=-.35;b.vx*=.6;b.vr*=.5;if(Math.random()<.5)plip()}else{b.vy=0;b.y=H-30}}
  if(b.kind==='goo'&&b.life<6&&!b.stuck&&b.r>3){b.stuck=1;gx.globalAlpha=.85;gx.fillStyle=b.col;blob(gx,b.x,b.y,b.r*1.3);gx.globalAlpha=1;if(Math.random()<.2)drips.push({x:b.x,y:b.y,w:b.r*.6,v:.2+Math.random()*.9,col:b.col,life:80+Math.random()*120})}}
 bits=bits.filter(b=>b.life>0&&b.y<H+120);if(bits.length>1400)bits.splice(0,bits.length-1400);
 for(const d of drips){gx.fillStyle=d.col;gx.globalAlpha=.9;gx.fillRect(d.x-d.w/2,d.y,d.w,d.v*dt+1);gx.beginPath();gx.arc(d.x,d.y+d.v*dt,d.w/2,0,7);gx.fill();d.y+=d.v*dt;d.life-=dt;d.w*=.999}
 gx.globalAlpha=1;drips=drips.filter(d=>d.life>0);gx.globalCompositeOperation='destination-out';gx.fillStyle='rgba(0,0,0,.0022)';gx.fillRect(0,0,W,H);gx.globalCompositeOperation='source-over';
 shake*=Math.pow(.86,dt);flash*=Math.pow(.8,dt);hammer.swing=Math.max(0,hammer.swing-.12*dt);draw()}

function drawCracks(x,list){x.save();x.beginPath();x.ellipse(64,70,35,25,0,0,7);x.clip();x.lineJoin='round';
 for(const cr of list){x.strokeStyle='#1a0603';x.lineWidth=3.2;x.beginPath();cr.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();x.strokeStyle='rgba(255,230,190,.55)';x.lineWidth=1;x.beginPath();cr.forEach((p,i)=>i?x.lineTo(p[0]+1,p[1]+1):x.moveTo(p[0]+1,p[1]+1));x.stroke();
  x.fillStyle='#6b7a16';x.beginPath();x.arc(...cr[0],2.5,0,7);x.fill()}x.restore()}
function drawCrab(c){const k=c.size/S;cx.save();cx.translate(c.x,c.y+c.bob);cx.rotate(Math.sin(c.t*.5)*.08*(1+(6-c.legs.reduce((a,b)=>a+b,0))*.3));cx.scale(k*c.dir,k);cx.translate(-64,-64);
 if(c.hurt>0)cx.filter='saturate(3) brightness(1.7)';
 c.legs.forEach((on,j)=>{if(!on)return;const g=LEG(SIDES[j/3|0],j%3),a=Math.sin(c.t*2+j*1.3)*.28;cx.save();cx.translate(...g.s);cx.rotate(a*SIDES[j/3|0]);cx.translate(-g.s[0],-g.s[1]);cx.drawImage(c.kit.legs[j],0,0);cx.restore()});
 c.claws.forEach((on,j)=>{if(!on)return;const g=CLAW(SIDES[j]),a=Math.sin(c.t*1.3+j)*.15+(c.pause>0?Math.sin(c.t*9)*.2:0);cx.save();cx.translate(...g.s);cx.rotate(a*SIDES[j]);cx.translate(-g.s[0],-g.s[1]);cx.drawImage(c.kit.claws[j],0,0);cx.restore()});
 c.eyes.forEach((on,j)=>{if(on)cx.drawImage(c.kit.eyes[j],0,0)});cx.drawImage(c.kit.body,0,0);drawCracks(cx,c.cracks);cx.filter='none';
 cx.fillStyle='#3d470c';for(const s of c.stumps){cx.beginPath();cx.arc(...s,4.5,0,7);cx.fill()}
 if(c.big){cx.fillStyle='#ffef5a';cx.font='20px Anton,"Arial Narrow",sans-serif';cx.textAlign='center';cx.scale(c.dir,1);cx.fillText('BIG BOY '+'I'.repeat(c.hp),64*c.dir,6)}cx.restore()}
function draw(){const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#120a06';cx.fillRect(0,0,W,H);
 cx.save();cx.translate(sx,sy);cx.fillStyle='#1d120b';for(let y=0;y<H;y+=46)cx.fillRect(0,y,W,2);
 for(const c of crabs)drawCrab(c);
 for(const b of bits){cx.save();cx.globalAlpha=Math.min(1,b.life/15);
  if(b.kind==='part'){cx.translate(b.x,b.y);cx.rotate(b.rot);cx.scale(b.k*b.dir,b.k);cx.translate(-b.pivot[0],-b.pivot[1]);if(b.clip){cx.beginPath();cx.rect(b.clip*b.dir<0?0:64,0,64,S);cx.clip()}cx.drawImage(b.img,0,0);if(b.cracks)drawCracks(cx,b.cracks);
   if(b.clip){cx.fillStyle='#7a8f1c';cx.fillRect(62,46,4,48)}}
  else if(b.kind==='goo'){cx.fillStyle=b.col;cx.beginPath();cx.ellipse(b.x,b.y,b.r,b.r*.8,Math.atan2(b.vy,b.vx),0,7);cx.fill()}
  else if(b.kind==='shard'){cx.fillStyle=b.col;cx.translate(b.x,b.y);cx.rotate(b.rot);cx.beginPath();cx.moveTo(-b.r,-b.r*.4);cx.lineTo(b.r,-b.r*.7);cx.lineTo(b.r*.4,b.r*.8);cx.closePath();cx.fill()}
  cx.restore()}
 cx.restore();cx.drawImage(goo,0,0,W,H);
 for(const w of words){w.life-=1;w.y-=.6;cx.save();cx.translate(w.x,w.y);cx.rotate(w.rot);cx.globalAlpha=Math.min(1,w.life/12);cx.font=`${w.s}px Anton,"Arial Narrow",sans-serif`;cx.textAlign='center';cx.lineWidth=8;cx.strokeStyle='#120a06';cx.strokeText(w.t,0,0);cx.fillStyle='#c9e03a';cx.fillText(w.t,0,0);cx.restore()}
 words=words.filter(w=>w.life>0);if(flash>.02){cx.fillStyle=`rgba(190,20,10,${flash*.35})`;cx.fillRect(0,0,W,H)}
 cx.save();cx.translate(hammer.x,hammer.y);cx.rotate(-.9+hammer.swing*1.6);cx.fillStyle='#6b4423';cx.fillRect(-5,-10,10,90);cx.fillStyle='#9aa1ad';cx.fillRect(-30,-34,60,28);cx.fillStyle='#c7ccd4';cx.fillRect(-30,-34,60,6);cx.restore();
 cx.fillStyle='#f2f4f9';cx.font='44px Anton,"Arial Narrow",sans-serif';cx.textAlign='left';cx.fillText(score+' POINTS OF SUFFERING',24,60);
 cx.font='600 18px "Barlow Semi Condensed","Arial Narrow",sans-serif';cx.fillStyle='#c9b9a8';cx.fillText((combo>1?combo+'× COMBO · ':'')+(running?Math.ceil(left/1000)+'s · ':'')+'LEGS, CLAWS AND EYES COME OFF · ESC TO LEAVE',26,88);
 if(!running){cx.fillStyle='rgba(10,5,3,.74)';cx.fillRect(0,H/2-110,W,220);cx.textAlign='center';cx.fillStyle='#c9e03a';cx.font='84px Anton,"Arial Narrow",sans-serif';cx.fillText(score?score+' POINTS OF SUFFERING':'CRAB SMASH',W/2,H/2);
  cx.font='600 22px "Barlow Semi Condensed","Arial Narrow",sans-serif';cx.fillStyle='#f2f4f9';cx.fillText(ready?(best?'BEST '+best+' · ':'')+'CLICK TO '+(score?'GO AGAIN':'START SMASHING'):'FRYING CRABS',W/2,H/2+50)}}

function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;goo.width=W;goo.height=H}
function start(){score=0;combo=0;left=45000;crabs=[];bits=[];drips=[];words=[];spawnT=0;gx.clearRect(0,0,W,H);running=true}
function close(){cancelAnimationFrame(raf);raf=0;running=false;box.remove();box=null;removeEventListener('keydown',key,true);removeEventListener('resize',size)}
function key(e){if(e.key==='Escape'){e.stopPropagation();close()}}

return function open(){if(box)return;if(!KITS.length)Promise.all(Array.from({length:8},()=>makeKit(Math.random()<.8?(Math.random()*25|0):(Math.random()*360|0)))).then(k=>{KITS.push(...k);ready=1});else ready=1;
 box=document.createElement('div');box.className='crabgame';box.setAttribute('role','dialog');box.setAttribute('aria-label','Crab smash');
 cv=document.createElement('canvas');box.append(cv);document.body.append(box);cx=cv.getContext('2d');goo=document.createElement('canvas');gx=goo.getContext('2d');size();
 box.addEventListener('pointermove',e=>{hammer.x=e.clientX;hammer.y=e.clientY});
 box.addEventListener('pointerdown',e=>{audio();ac?.resume?.();hammer.x=e.clientX;hammer.y=e.clientY;if(!ready)return;if(!running)start();else hit(e.clientX,e.clientY)});
 addEventListener('keydown',key,true);addEventListener('resize',size);last=performance.now();raf=requestAnimationFrame(frame)}})();
