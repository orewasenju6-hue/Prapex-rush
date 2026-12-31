const $=id=>document.getElementById(id),TAU=Math.PI*2;
// track
const N=400,pts=[],len=[0];
for(let i=0;i<=N;i++){const t=i/N*TAU,r=120+30*Math.sin(3*t)+18*Math.cos(2*t);pts.push([r*Math.cos(t)*1.3,r*Math.sin(t)]);if(i)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))}
const L=len[N];
function at(s,d=0){s=(s%L+L)%L;let i=1;while(len[i]<s)i++;const a=pts[i-1],b=pts[i],l=len[i]-len[i-1],f=(s-len[i-1])/l,tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;return{x:a[0]+(b[0]-a[0])*f-tz*d,z:a[1]+(b[1]-a[1])*f+tx*d,yaw:Math.atan2(tx,tz)}}
const turn=s=>{let a=at(s+8).yaw-at(s).yaw;return Math.atan2(Math.sin(a),Math.cos(a))/8};
const road=[],paint=[];
function quad(m,i,d0,d1,y,c){const P=(k,d)=>{const p=at(len[k]+.001,d);return[p.x,y,p.z,0,1,0,...c]};m.push(...P(i,d0),...P(i,d1),...P(i+1,d1),...P(i,d0),...P(i+1,d1),...P(i+1,d0))}
for(let i=0;i<N;i++){quad(road,i,-8,8,.02,[.09,.09,.1]);for(const d of[-9,8])quad(paint,i,d,d+1,.05,i%4<2?[.8,.05,.04]:[.9,.9,.9]);if(i%6<3)quad(paint,i,-.12,.12,.06,[.7,.7,.7])}
for(let k=0;k<16;k++)quad(paint,0,-8+k,-7+k,.08,k%2?[.02,.02,.02]:[1,1,1]);
const roadM=mesh(road),paintM=mesh(paint);roadM.surf=[.6,0];
// F1 style car (rounded, built in code)
function rbox(d,w,h,l,x,y,z,c,rad=.1){const G=5,half=[w/2,h/2,l/2],r=Math.min(rad,...half);
for(let a=0;a<3;a++)for(const g of[-1,1])for(let i=0;i<G;i++)for(let j=0;j<G;j++)for(const[u,v]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const p=[0,0,0];p[a]=g*half[a];p[(a+1)%3]=((i+u)/G*2-1)*half[(a+1)%3];p[(a+2)%3]=((j+v)/G*2-1)*half[(a+2)%3];
const k=p.map((q,m)=>Math.max(r-half[m],Math.min(half[m]-r,q))),n=p.map((q,m)=>q-k[m]),l2=Math.hypot(...n)||1,n1=n.map(q=>q/l2);d.push(k[0]+n1[0]*r+x,k[1]+n1[1]*r+y,k[2]+n1[2]*r+z,...n1,...c)}return d}
const body=[];const W=[1,1,1],K=[.03,.03,.03];
rbox(body,.9,.45,3,0,.55,-.2,W,.22);rbox(body,.45,.28,1.8,0,.48,1.9,W,.14);
for(const x of[-.72,.72])rbox(body,.55,.4,1.6,x,.45,-.5,W,.2);
rbox(body,2.2,.1,.6,0,.25,2.75,W);rbox(body,1.9,.14,.55,0,1.15,-2,W);for(const x of[-.9,.9])rbox(body,.1,.7,.6,x,.85,-2,W);
rbox(body,.42,.4,.45,0,.98,-.1,[.9,.9,.9],.2);rbox(body,.5,.45,.6,0,.9,-.8,W,.2);
const wheels=[];for(const x of[-1.12,1.12])for(const z of[-1.5,1.7]){const k=z<0?1.12:.95;rbox(wheels,z<0?.68:.5,k,k,x,k/2,z,K,.4);rbox(wheels,.58,.3,.3,x,.45,z,[.6,.6,.65],.14)}
// halo, suspension, diffuser, mirrors, rear light
for(const x of[-.33,.33])rbox(body,.09,.09,1,x,1.32,.1,K,.04);rbox(body,.75,.09,.09,0,1.32,.6,K,.04);rbox(body,.08,.4,.08,0,1.1,.62,K,.03);
for(const z of[-1.5,1.7])for(const y of[.38,.62])rbox(body,1.9,.06,.09,0,y,z,K,.03);
for(let i=-4;i<5;i++)rbox(body,.05,.25,.5,i*.16,.27,-2,K,.02);
for(const x of[-.55,.55])rbox(body,.3,.15,.12,x,1,.55,W,.05);
rbox(body,1.9,.08,.3,0,1.38,-2.15,K,.03);rbox(body,.16,.16,.08,0,.55,-2.32,[3,.15,.05],.04);
const bodyM=mesh(body),wheelM=mesh(wheels);bodyM.surf=[.25,.55];wheelM.surf=[.9,0];
let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const pine=[];for(const[y0,r,y1,c]of[[0,.3,2,[.2,.12,.07]],[1,2,4,[.05,.16,.08]],[2.4,1.6,5.4,[.07,.21,.1]],[3.8,1.1,7,[.09,.26,.12]]])for(let i=0;i<7;i++){const a=i/7*TAU,b=(i+1)/7*TAU,m=(a+b)/2,top=y0?0:r;for(const p of[[Math.cos(a)*r,y0,Math.sin(a)*r],[Math.cos(b)*r,y0,Math.sin(b)*r],[Math.cos(m)*top,y1,Math.sin(m)*top]])pine.push(...p,Math.cos(m)*.85,.5,Math.sin(m)*.85,...c)}
const pineM=mesh(pine),forest=[];for(let i=0;i<2600&&forest.length<900;i++){const x=rnd()*520-260,z=rnd()*440-220,near=Math.min(...pts.map(q=>Math.hypot(q[0]-x,q[1]-z)));if(near>30)forest.push({x,z,y:Math.max(0,near-40)*.12,h:.8+rnd()*.7,r:rnd()*6})}
const hill=mesh(rbox([],1,1,1,0,0,0,[1,1,1],.5));
const colors=[[.9,.05,.03],[.03,.25,.9],[.95,.5,.02],[.03,.6,.35],[.7,.7,.75],[.45,.05,.6],[.9,.8,.05],[.04,.04,.05]];
let cars,me,state='menu',time=0,lapStart=0,wet=0,keys={},best=0;try{best=+localStorage.apexBest||0}catch(e){}
let ac,osc,vol;function sound(){if(ac)return;ac=new AudioContext();osc=ac.createOscillator();vol=ac.createGain();osc.type='sawtooth';vol.gain.value=0;osc.connect(vol);vol.connect(ac.destination);osc.start()}
function start(w){wet=w;sound();cars=colors.map((c,i)=>({c,s:-8-i*7,d:i%2?3.5:-3.5,v:0,top:64+(7-i)*1.6,lane:i%2?3.5:-3.5}));me=cars[7];me.c=colors[0];cars[0].c=colors[7];
state='race';time=-3;lapStart=0;me.nitro=1;me.lap=1;$('menu').style.display='none'}
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
function finish(){state='done';const pos=1+cars.filter(c=>c!=me&&c.s>me.s).length;$('menu').style.display='flex';$('title').textContent='Finished P'+pos;$('info').textContent='Race time '+fmt(time)+(best?' · Best lap '+fmt(best):'')}
function update(dt){time+=dt;if(time<0)return;
const steer=(keys.right?1:0)-(keys.left?1:0),boost=keys.nitro&&me.nitro>.02,off=Math.abs(me.d)>9;
me.nitro=Math.max(0,Math.min(1,me.nitro+(boost?-.35:.07)*dt));
const target=keys.brake?22:off?28:boost?95:72;me.v+=(target-me.v)*Math.min(1,dt*(keys.brake||off?2.2:boost?1.2:.55));
me.steer=(me.steer||0)+(steer-(me.steer||0))*Math.min(1,dt*9);
me.d+=(me.steer*15+turn(me.s)*me.v*me.v*(wet?.17:.12))*dt*Math.min(1,me.v/20);me.d=Math.max(-13,Math.min(13,me.d));
for(const c of cars){if(c!=me){const bend=Math.abs(turn(c.s+20)),want=c.top*(wet?.93:1)-Math.min(18,bend*700);c.v+=(want-c.v)*dt*.7;c.d+=(c.lane-c.d)*dt;if(Math.random()<dt*.15)c.lane=Math.random()*10-5;
const gap=((c.s-me.s)%L+L*1.5)%L-L/2;if(Math.abs(gap)<4.6&&Math.abs(c.d-me.d)<2.2){if(gap>0)me.v=Math.min(me.v,c.v*.85);me.d+=me.d>c.d?.25:-.25}}c.s+=c.v*dt}
const p=at(me.s,me.d),bx=p.x-Math.sin(p.yaw)*2,bz=p.z-Math.cos(p.yaw)*2;
if(me.v>55&&Math.random()<.5)burst(bx,.15,bz,[4,2,.4],5,2.5);
if((keys.brake&&me.v>30)||(Math.abs(me.steer)>.8&&me.v>55))for(const k of[-1.1,1.1])burst(bx+Math.cos(p.yaw)*k,.25,bz-Math.sin(p.yaw)*k,[.8,.8,.82],2,1.5);
if(off&&me.v>20)burst(p.x,.3,p.z,[.35,.25,.12],2,2);if(boost)burst(p.x-Math.sin(p.yaw)*2.4,.6,p.z-Math.cos(p.yaw)*2.4,[3,1.2,.2],3,1);if(wet&&me.v>30)burst(p.x-Math.sin(p.yaw)*2,.2,p.z-Math.cos(p.yaw)*2,[.6,.7,.8],1,2);
if(me.s>=me.lap*L){const t=time-lapStart;lapStart=time;if(!best||t<best){best=t;try{localStorage.apexBest=t}catch(e){}}if(++me.lap>3)finish()}}
let camYaw=0,last=0;
function render(dt){const p=at(me.s,me.d),a=at(me.s).yaw;camYaw=a;const fx=Math.sin(camYaw),fz=Math.cos(camYaw),back=(innerWidth<innerHeight?7.2:6.2)+me.v*.012;
draw(cube,[0,-.6,0],[700,1,600],[.09,.24,.07]);draw(roadM,[0,0,0],[1,1,1],[1,1,1]);draw(paintM,[0,0,0],[1,1,1],[1,1,1]);
for(const c of cars){const q=at(c.s,c.d),y=q.yaw-(c.steer||0)*.2;draw(bodyM,[q.x,0,q.z],[1,1,1],c.c,y);draw(wheelM,[q.x,0,q.z],[1,1,1],[1,1,1],y)}
for(const t of forest)if(Math.hypot(t.x-p.x,t.z-p.z)<230){if(t.y>1&&t.r<1.5)draw(hill,[t.x,0,t.z],[24,t.y*2,24],[.08,.2,.08]);draw(pineM,[t.x,t.y,t.z],[t.h,t.h,t.h],[1,1,1],t.r)}
// barriers, fences and ad boards
for(let s=0;s<L;s+=5){if(Math.hypot(at(s).x-p.x,at(s).z-p.z)>170)continue;for(const side of[-1,1]){const q=at(s,side*14.5);draw(cube,[q.x,.5,q.z],[.5,1,5.2],[.55,.56,.58],q.yaw);draw(cube,[q.x,2,q.z],[.12,2,.12],[.2,.2,.22]);draw(cube,[q.x,2.9,q.z],[.06,.08,5.2],[.3,.3,.32],q.yaw);if(s%20==0)draw(cube,[q.x-(q.x-at(s).x)*.03,1.4,q.z-(q.z-at(s).z)*.03],[.2,1.1,4.6],colors[(s/20+side+1)%6],q.yaw)}}
// crowded grandstands
for(const start of[20,L*.35,L*.7])for(let t=0;t<9;t++){if(Math.hypot(at(start).x-p.x,at(start).z-p.z)>190)break;const s=start+t*5,yaw=at(s).yaw;for(let k=0;k<5;k++){const r=at(s,-18-k*1.8);draw(cube,[r.x,(k*.9+.6)/2,r.z],[1.8,k*.9+.6,5.1],[.3,.32,.36],yaw);for(let j=-2;j<3;j++){const c=at(s+j*.95,-18-k*1.8);draw(cube,[c.x,k*.9+.95,c.z],[.4,.7,.4],colors[(t*7+k*3+j+9)%7],yaw)}}const top=at(s,-23);draw(cube,[top.x,7.2,top.z],[11,.3,5.2],[.6,.1,.08],yaw)}
// start gantry
const g=at(0);for(const d of[-10,10]){const q=at(0,d);draw(cube,[q.x,3.5,q.z],[.6,7,.6],[.3,.3,.35],g.yaw)}draw(cube,[g.x,7,g.z],[21,1.2,.8],[.05,.05,.07],g.yaw);
for(let i=0;i<5;i++){const c=time<0&&i<(time+3)*2?[4,.1,.05]:time>=0&&time<1.5?[.1,4,.2]:[.2,.02,.02],q=at(-.5,i*1.6-3.2);draw(cube,[q.x,7,q.z],[.7,.7,.3],c,g.yaw)}
const shake=(Math.random()-.5)*me.v*(keys.nitro?.0012:.0004);
frame([p.x-fx*back+shake,2.7,p.z-fz*back],[p.x+fx*7,1.1,p.z+fz*7],wet?.7:1,wet,dt)}
function hud(){const pos=1+cars.filter(c=>c!=me&&c.s>me.s).length;
$('top').textContent=`P${pos}/8   LAP ${Math.min(3,me.lap)}/3   ${fmt(Math.max(0,time))}`;$('speed').textContent=Math.round(me.v*4.2)+' km/h';$('bar').style.width=me.nitro*100+'%';
$('count').textContent=time<0?Math.ceil(-time):time<1?'GO!':Math.abs(me.d)>9?'OFF TRACK':'';
const m=$('map').getContext('2d');m.clearRect(0,0,120,100);m.strokeStyle='#fff8';m.lineWidth=3;m.beginPath();pts.forEach((q,i)=>m[i?'lineTo':'moveTo'](60-q[0]*.26,50-q[1]*.26));m.stroke();for(const c of cars){const q=at(c.s);m.fillStyle=c==me?'#ff0':'#f55';m.fillRect(58-q.x*.26,48-q.z*.26,c==me?6:4,c==me?6:4)}}
const names={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowDown:'brake',s:'brake',' ':'nitro',Shift:'nitro'};
onkeydown=e=>keys[names[e.key]]=1;onkeyup=e=>keys[names[e.key]]=0;
for(const b of document.querySelectorAll('[data-k]')){const set=v=>e=>{e.preventDefault();keys[b.dataset.k]=v};b.onpointerdown=set(1);b.onpointerup=b.onpointercancel=b.onpointerleave=set(0)}
$('dry').onclick=()=>start(0);$('wet').onclick=()=>start(1);
start(0);state='menu';time=-3;$('menu').style.display='flex';ac?.suspend();ac=null;
requestAnimationFrame(function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(state!='menu')update(dt);else time=-3;render(dt);hud();
if(ac){osc.frequency.value=50+(me.v%19)*7+me.v;vol.gain.value=state=='race'?.025:0}requestAnimationFrame(loop)});
