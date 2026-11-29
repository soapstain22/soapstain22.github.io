/* CRAB SMASH. Crabs are drawn here, then run through the browser's JPEG encoder at rock-bottom quality. */
window.crabGame=(()=>{
let box,cv,cx,goo,gx,W,H,dpr,raf=0,ac=null,running=false;
let crabs=[],bits=[],drips=[],words=[],score=0,combo=0,best=0,left=0,last=0,spawnT=0,shake=0,flash=0;
const hammer={x:-200,y:-200,swing:0};
const SPR=[];

function crabCanvas(hue,big){const c=document.createElement('canvas'),S=128;c.width=c.height=S;const x=c.getContext('2d');
 x.fillStyle=`hsl(${hue+190},25%,${18+Math.random()*10}%)`;x.fillRect(0,0,S,S);
 const shell=`hsl(${hue},${70+Math.random()*20}%,${42+Math.random()*10}%)`,dark=`hsl(${hue},70%,22%)`;
 x.strokeStyle=dark;x.lineWidth=5;x.lineCap='round';
 for(const sd of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.moveTo(64+sd*22,72+i*7);x.lineTo(64+sd*44,78+i*12);x.lineTo(64+sd*52,96+i*9);x.stroke()}
 for(const sd of[-1,1]){x.beginPath();x.moveTo(64+sd*24,60);x.lineTo(64+sd*38,40);x.stroke();
  x.fillStyle=shell;x.beginPath();x.ellipse(64+sd*42,30,13,16,sd*.4,0,7);x.fill();x.stroke();
  x.fillStyle=`hsl(${hue+190},25%,20%)`;x.beginPath();x.moveTo(64+sd*42,30);x.lineTo(64+sd*56,14);x.lineTo(64+sd*34,16);x.fill()}
 x.fillStyle=shell;x.beginPath();x.ellipse(64,70,34,24,0,0,7);x.fill();x.stroke();
 x.fillStyle=dark;for(let i=0;i<9;i++){x.beginPath();x.arc(44+Math.random()*40,60+Math.random()*20,1.5+Math.random()*2.5,0,7);x.fill()}
 x.lineWidth=3;for(const sd of[-1,1]){x.beginPath();x.moveTo(64+sd*8,50);x.lineTo(64+sd*12,36);x.stroke();
  x.fillStyle='#f4f1e8';x.beginPath();x.arc(64+sd*12,34,6,0,7);x.fill();x.fillStyle='#111';x.beginPath();x.arc(64+sd*12+Math.random()*3-1.5,34+Math.random()*2,3,0,7);x.fill()}
 x.fillStyle='#2a0d08';x.beginPath();x.ellipse(64,80,9,5,0,0,Math.PI);x.fill();
 const im=new Image();im.src=c.toDataURL('image/jpeg',big?.02:.04+Math.random()*.05);return im}

function audio(){if(!ac)try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}return ac}
function noise(t){const a=audio();if(!a)return null;const n=a.sampleRate*t,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;return s}
function crunch(big){const a=audio();if(!a)return;const t=a.currentTime;
 const s=noise(.18),bp=a.createBiquadFilter(),g=a.createGain();bp.type='bandpass';bp.frequency.value=1400+Math.random()*900;bp.Q.value=.8;g.gain.setValueAtTime(big?1:.8,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);s.connect(bp).connect(g).connect(a.destination);s.start(t);
 const o=a.createOscillator(),og=a.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(35,t+.2);og.gain.setValueAtTime(.9,t);og.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(og).connect(a.destination);o.start(t);o.stop(t+.26);
 const q=noise(.5),lp=a.createBiquadFilter(),qg=a.createGain();lp.type='lowpass';lp.Q.value=9;lp.frequency.setValueAtTime(2600,t+.04);lp.frequency.exponentialRampToValueAtTime(160,t+.45);
 qg.gain.setValueAtTime(0,t);qg.gain.linearRampToValueAtTime(.7,t+.05);for(let k=0;k<6;k++)qg.gain.setValueAtTime(.25+Math.random()*.5,t+.08+k*.05);qg.gain.exponentialRampToValueAtTime(.001,t+.5);q.connect(lp).connect(qg).connect(a.destination);q.start(t)}
function plip(){const a=audio();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(900+Math.random()*500,t);o.frequency.exponentialRampToValueAtTime(220,t+.08);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.1)}

const GOO=['#7a8f1c','#a3b52a','#5c6b12','#c9c25a','#8a3b14','#d9d2a0','#4f2a10'];
function splat(c){const n=c.big?120:70;crunch(c.big);shake=c.big?28:16;flash=1;
 for(let i=0;i<n;i++){const a=Math.random()*7,v=4+Math.random()*(c.big?22:15);
  bits.push({x:c.x,y:c.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-6,r:3+Math.random()*(c.big?14:9),col:GOO[Math.random()*GOO.length|0],life:40+Math.random()*30,kind:'goo'})}
 for(let i=0;i<(c.big?18:10);i++){const a=Math.random()*7,v=6+Math.random()*16;bits.push({x:c.x,y:c.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-9,r:6+Math.random()*12,col:`hsl(${c.hue},75%,${35+Math.random()*20}%)`,rot:Math.random()*7,vr:Math.random()*.6-.3,life:90,kind:'shard'})}
 for(let i=0;i<6;i++){const a=Math.random()*7,v=8+Math.random()*12;bits.push({x:c.x,y:c.y,vx:Math.cos(a)*v,vy:-10-Math.random()*10,len:22+Math.random()*20,col:`hsl(${c.hue},70%,24%)`,rot:Math.random()*7,vr:Math.random()*.8-.4,life:120,kind:'leg'})}
 for(let i=0;i<2;i++)bits.push({x:c.x+(i?12:-12),y:c.y-30,vx:Math.random()*16-8,vy:-14-Math.random()*8,r:7,life:160,kind:'eye',bounce:0})
 const s=c.size*1.4;gx.save();for(let i=0;i<(c.big?7:4);i++){gx.globalAlpha=.75;gx.fillStyle=GOO[Math.random()*GOO.length|0];blob(gx,c.x+Math.random()*s-s/2,c.y+Math.random()*s-s/2,12+Math.random()*s*.45)}gx.restore();
 for(let i=0;i<(c.big?9:5);i++)drips.push({x:c.x+Math.random()*s-s/2,y:c.y+Math.random()*s*.4,w:3+Math.random()*7,v:.3+Math.random()*1.4,col:GOO[Math.random()*3|0],life:120+Math.random()*200});
 const W2=['CRUNCH','SQUELCH','OH GOD','GROSS','SPLORCH','WHY','SHELL EVERYWHERE','IT TWITCHED','RANCID','ITS IN MY HAIR'];
 words.push({t:W2[Math.random()*W2.length|0],x:c.x,y:c.y-c.size*.6,life:50,rot:Math.random()*.5-.25,s:c.big?72:46})}
function blob(x,cx_,cy,r){x.beginPath();const n=14;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,rr=r*(.6+Math.random()*.6),px=cx_+Math.cos(a)*rr,py=cy+Math.sin(a)*rr;i?x.lineTo(px,py):x.moveTo(px,py)}x.fill()}

function spawn(){const big=Math.random()<.12,sz=(big?190:90+Math.random()*60),dir=Math.random()<.5?1:-1,hue=Math.random()<.85?(Math.random()*25|0):(Math.random()*360|0);
 crabs.push({x:dir>0?-sz:W+sz,y:H*.25+Math.random()*H*.62,dir,v:(1.6+Math.random()*2.2+Math.min(4,score/12))*(big?.6:1),size:sz,big,hp:big?3:1,hue,img:big?crabCanvas(hue,true):SPR[Math.random()*SPR.length|0],t:Math.random()*9,pause:0,hurt:0})}

function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(50,now-last)/16.7;last=now;
 if(running){left-=dt*16.7;if(left<=0){left=0;running=false;best=Math.max(best,score)}
  spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(14,46-score*.8)*(.6+Math.random()*.8)}}
 for(const c of crabs){c.t+=.25*dt;c.hurt=Math.max(0,c.hurt-dt);if(c.pause>0){c.pause-=dt}else{c.x+=c.dir*c.v*dt;if(Math.random()<.004*dt)c.pause=20+Math.random()*40}}
 crabs=crabs.filter(c=>{const gone=c.dir>0?c.x>W+c.size*1.2:c.x<-c.size*1.2;if(gone&&running)combo=0;return!gone});
 for(const b of bits){b.vy+=.55*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.985;b.life-=dt;if(b.rot!==undefined)b.rot+=b.vr*dt;
  if(b.kind==='eye'&&b.y>H-20&&b.vy>0&&b.bounce<4){b.vy*=-.55;b.bounce++;plip()}
  if(b.kind==='goo'&&b.life<8&&!b.stuck){b.stuck=1;gx.globalAlpha=.85;gx.fillStyle=b.col;blob(gx,b.x,b.y,b.r*1.3);gx.globalAlpha=1;if(Math.random()<.25)drips.push({x:b.x,y:b.y,w:b.r*.6,v:.2+Math.random()*.9,col:b.col,life:80+Math.random()*120})}}
 bits=bits.filter(b=>b.life>0&&b.y<H+80);
 for(const d of drips){gx.fillStyle=d.col;gx.globalAlpha=.9;gx.fillRect(d.x-d.w/2,d.y,d.w,d.v*dt+1);gx.beginPath();gx.arc(d.x,d.y+d.v*dt,d.w/2,0,7);gx.fill();d.y+=d.v*dt;d.life-=dt;d.w*=.999}
 gx.globalAlpha=1;drips=drips.filter(d=>d.life>0);
 gx.globalCompositeOperation='destination-out';gx.fillStyle='rgba(0,0,0,.0025)';gx.fillRect(0,0,W,H);gx.globalCompositeOperation='source-over';
 shake*=Math.pow(.86,dt);flash*=Math.pow(.8,dt);hammer.swing=Math.max(0,hammer.swing-.12*dt);draw()}

function draw(){const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;cx.setTransform(dpr,0,0,dpr,0,0);
 cx.fillStyle='#120a06';cx.fillRect(0,0,W,H);cx.save();cx.translate(sx,sy);
 cx.fillStyle='#1d120b';for(let y=0;y<H;y+=46)cx.fillRect(0,y,W,2);
 for(const c of crabs){const bob=Math.sin(c.t)*4,s=c.size;cx.save();cx.translate(c.x,c.y+bob);cx.rotate(Math.sin(c.t*.5)*.08);if(c.dir<0)cx.scale(-1,1);
  if(c.hurt>0)cx.filter='saturate(4) brightness(1.6)';cx.drawImage(c.img,-s/2,-s/2,s,s);cx.filter='none';
  if(c.big){cx.fillStyle='#ffef5a';cx.font=`${s*.16}px Anton,"Arial Narrow",sans-serif`;cx.textAlign='center';cx.fillText('BIG BOY '+'I'.repeat(c.hp),0,-s*.58)}cx.restore()}
 for(const b of bits){cx.save();cx.fillStyle=b.col;cx.strokeStyle=b.col;cx.globalAlpha=Math.min(1,b.life/15);
  if(b.kind==='goo'){cx.beginPath();cx.ellipse(b.x,b.y,b.r,b.r*.8,Math.atan2(b.vy,b.vx),0,7);cx.fill()}
  else if(b.kind==='shard'){cx.translate(b.x,b.y);cx.rotate(b.rot);cx.beginPath();cx.moveTo(-b.r,-b.r*.4);cx.lineTo(b.r,-b.r*.7);cx.lineTo(b.r*.4,b.r*.8);cx.closePath();cx.fill()}
  else if(b.kind==='leg'){cx.translate(b.x,b.y);cx.rotate(b.rot);cx.lineWidth=5;cx.lineCap='round';cx.beginPath();cx.moveTo(0,0);cx.lineTo(b.len*.6,-b.len*.3);cx.lineTo(b.len,b.len*.2);cx.stroke()}
  else if(b.kind==='eye'){cx.fillStyle='#f4f1e8';cx.beginPath();cx.arc(b.x,b.y,b.r,0,7);cx.fill();cx.fillStyle='#111';cx.beginPath();cx.arc(b.x+b.vx*.2,b.y+b.vy*.2,b.r*.5,0,7);cx.fill();cx.strokeStyle='#7a2a10';cx.lineWidth=3;cx.beginPath();cx.moveTo(b.x,b.y+b.r);cx.lineTo(b.x-b.vx*1.5,b.y+b.r+12);cx.stroke()}
  cx.restore()}
 cx.restore();cx.drawImage(goo,0,0,W,H);
 for(const w of words){w.life-=1;w.y-=.6;cx.save();cx.translate(w.x,w.y);cx.rotate(w.rot);cx.globalAlpha=Math.min(1,w.life/12);cx.font=`${w.s}px Anton,"Arial Narrow",sans-serif`;cx.textAlign='center';cx.lineWidth=8;cx.strokeStyle='#120a06';cx.strokeText(w.t,0,0);cx.fillStyle='#c9e03a';cx.fillText(w.t,0,0);cx.restore()}
 words=words.filter(w=>w.life>0);
 if(flash>.02){cx.fillStyle=`rgba(190,20,10,${flash*.35})`;cx.fillRect(0,0,W,H)}
 cx.save();cx.translate(hammer.x,hammer.y);cx.rotate(-.9+hammer.swing*1.6);cx.fillStyle='#6b4423';cx.fillRect(-5,-10,10,90);cx.fillStyle='#9aa1ad';cx.fillRect(-30,-34,60,28);cx.fillStyle='#c7ccd4';cx.fillRect(-30,-34,60,6);cx.restore();
 cx.fillStyle='#f2f4f9';cx.font='44px Anton,"Arial Narrow",sans-serif';cx.textAlign='left';cx.fillText(score+' SMASHED',24,60);
 cx.font='600 18px "Barlow Semi Condensed","Arial Narrow",sans-serif';cx.fillStyle='#c9b9a8';cx.fillText((combo>1?combo+'× COMBO · ':'')+(running?Math.ceil(left/1000)+'s':'')+'   ESC TO LEAVE',26,88);
 if(!running){cx.fillStyle='rgba(10,5,3,.72)';cx.fillRect(0,H/2-110,W,220);cx.textAlign='center';cx.fillStyle='#c9e03a';cx.font='84px Anton,"Arial Narrow",sans-serif';cx.fillText(score?score+' CRABS DESTROYED':'CRAB SMASH',W/2,H/2);
  cx.font='600 22px "Barlow Semi Condensed","Arial Narrow",sans-serif';cx.fillStyle='#f2f4f9';cx.fillText((best?'BEST '+best+' · ':'')+'CLICK TO '+(score?'GO AGAIN':'START SMASHING'),W/2,H/2+50)}}

function hit(x,y){hammer.swing=1;let any=false;
 for(const c of crabs.slice().reverse()){if(Math.abs(c.x-x)<c.size*.45&&Math.abs(c.y-y)<c.size*.42){any=true;c.hp--;c.hurt=8;shake=Math.max(shake,8);
  if(c.hp<=0){crabs.splice(crabs.indexOf(c),1);score+=c.big?5:1;combo++;splat(c)}else{crunch(false);c.pause=10}break}}
 if(!any){combo=0;shake=Math.max(shake,3);const a=audio();if(a){const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.value=70;g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.08);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.08)}}}

function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;const old=goo.width?goo:null;goo.width=W;goo.height=H}
function start(){score=0;combo=0;left=45000;crabs=[];bits=[];drips=[];words=[];spawnT=0;gx.clearRect(0,0,W,H);running=true}
function close(){cancelAnimationFrame(raf);raf=0;running=false;box.remove();box=null;removeEventListener('keydown',key,true);removeEventListener('resize',size)}
function key(e){if(e.key==='Escape'){e.stopPropagation();close()}}

return function open(){if(box)return;if(!SPR.length)for(let i=0;i<10;i++)SPR.push(crabCanvas(Math.random()<.8?(Math.random()*25|0):(Math.random()*360|0),false));
 box=document.createElement('div');box.className='crabgame';box.setAttribute('role','dialog');box.setAttribute('aria-label','Crab smash');
 cv=document.createElement('canvas');box.append(cv);document.body.append(box);cx=cv.getContext('2d');goo=document.createElement('canvas');gx=goo.getContext('2d');size();
 box.addEventListener('pointermove',e=>{hammer.x=e.clientX;hammer.y=e.clientY});
 box.addEventListener('pointerdown',e=>{audio()?.resume?.();hammer.x=e.clientX;hammer.y=e.clientY;if(!running)start();else hit(e.clientX,e.clientY)});
 addEventListener('keydown',key,true);addEventListener('resize',size);last=performance.now();raf=requestAnimationFrame(frame)}})();
