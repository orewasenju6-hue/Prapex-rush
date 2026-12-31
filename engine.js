const cv=document.getElementById('c'),gl=cv.getContext('webgl2');
if(!gl||!gl.getExtension('EXT_color_buffer_float')){document.body.textContent='This game needs WebGL2 with float render targets.';throw 0}
const V=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 k;layout(location=3)in vec3 o;layout(location=4)in vec3 s;layout(location=5)in vec3 c;layout(location=6)in float r;
uniform mat4 P;out vec3 W,N,C;
void main(){mat2 m=mat2(cos(r),-sin(r),sin(r),cos(r));vec3 q=p*s;N=n/s;q.xz=m*q.xz;N.xz=m*N.xz;W=q+o;C=c*k;gl_Position=P*vec4(W,1);}`;
const COMMON=`#version 300 es
precision highp float;uniform vec3 eye,sun;uniform float day,rain,T;out vec4 O;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 sky(vec3 d){vec3 col=mix(vec3(.55,.7,.85),vec3(.07,.22,.6),max(d.y,0.))*day;
if(d.y>.03){float a=0.,lit=0.;for(int i=0;i<12;i++){vec3 q=eye+d*((60.+float(i)*3.)/d.y);vec2 u=q.xz*.012+T*.02;float dens=max(ns(u)+.5*ns(u*2.7+float(i)*.15)-.82+rain*.45,0.)*.35;lit+=(1.-a)*dens*(.35+float(i)/14.);a+=(1.-a)*dens;}
col=col*(1.-a)+vec3(1,.95,.9)*lit*day*(1.-rain*.6);}
return col+vec3(8,6,3)*pow(max(dot(d,sun),0.),900.)*(1.-rain);}`;
const F=COMMON+`
in vec3 W,N,C;uniform mat4 P,L;uniform highp sampler2DShadow sm;uniform sampler2D prev;uniform vec2 surf;
void main(){bool water=C.r<0.;vec3 base=abs(C),n=normalize(N),v=normalize(eye-W);
vec2 u=W.xz*(water?.8:2.5)+W.y*1.7+(water?T*.7:0.);float a=ns(u),e=water?.25:.16*surf.x*surf.x;
n=normalize(n+e*vec3(a-ns(u+vec2(.4,0)),0,a-ns(u+vec2(0,.4))));
if(!water&&n.y>.9&&W.y<.1&&base.b>base.g&&base.r<.12)base*=.75+.35*ns(W.xz*9.)+.2*ns(W.xz*.35);
float rough=water?.06:mix(surf.x,surf.x*.4,rain);
vec4 l=L*vec4(W+n*.15,1);vec3 q=l.xyz*.5+.5;float sh=0.;
for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)sh+=texture(sm,vec3(q.xy+vec2(x,y)/1024.,q.z-.002))/9.;
if(any(greaterThan(abs(q-.5),vec3(.5))))sh=1.;
vec3 hv=normalize(v+sun);float nl=max(dot(n,sun),0.),nv=max(dot(n,v),.05),nh=max(dot(n,hv),0.),a2=pow(rough,4.);
float D=a2/(3.14*pow(nh*nh*(a2-1.)+1.,2.)),k=pow(rough+1.,2.)/8.,G=nl/(nl*(1.-k)+k)*nv/(nv*(1.-k)+k);
vec3 F0=mix(vec3(.04),base,surf.y),Fr=F0+(1.-F0)*pow(1.-max(dot(hv,v),0.),5.);
vec3 sunc=vec3(2.6,2.3,1.9)*day*(1.-rain*.7);
vec3 amb=mix(vec3(.22,.17,.11),vec3(.35,.45,.6),n.y*.5+.5)*(day+.15);
vec3 col=base*amb+(base*(1.-Fr)*(1.-surf.y)+D*G*Fr/(4.*nv*max(nl,.05)))*sunc*nl*sh;
col+=sky(reflect(-v,n))*F0*surf.y*(1.-rough);
if(water||(n.y>.9&&(rain>.5||(surf.x>.55&&surf.x<.65)))){vec3 rd=reflect(-v,n),ref=sky(rd),q2=W;float st=.4;
for(int i=0;i<24;i++){q2+=rd*st;st*=1.12;vec4 c=P*vec4(q2,1);if(c.w<0.)break;vec2 uv=c.xy/c.w*.5+.5;if(uv!=clamp(uv,0.,1.))break;vec4 s=texture(prev,uv);float d=c.w-s.a;if(d>0.&&d<st*2.){ref=s.rgb;break;}}
col=mix(col,ref,water?.25+.7*pow(1.-nv,4.):rain>.5?.3:.1*pow(1.-nv,3.));}
if(max(base.r,max(base.g,base.b))>1.)col=base*2.;
float dist=length(W-eye);col=mix(col,vec3(.5,.6,.68)*day,clamp(dist*(rain>.5?.01:.0022),0.,1.));
O=vec4(col,1./gl_FragCoord.w);}`;
const Q=`#version 300 es
out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,.999999,1);}`;
const SKY=COMMON+`in vec2 uv;uniform vec3 X,Y,Z;void main(){vec2 p=uv*2.-1.;O=vec4(sky(normalize(Z+X*p.x+Y*p.y)),1000.);}`;
const POST=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D img;out vec4 O;
void main(){vec3 c=texture(img,uv).rgb,b=vec3(0);vec2 px=1./vec2(textureSize(img,0));
for(int i=1;i<33;i++){float a=float(i)*2.4,r=sqrt(float(i))*4.;b+=max(texture(img,uv+vec2(cos(a),sin(a))*r*px).rgb-1.4,0.)/32.;}
c+=b*1.35;c=c/(c+.6)*1.35;c=pow(c,vec3(.85));c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.18);c=(c-.5)*1.08+.5;c*=1.-.45*dot(uv-.5,uv-.5);O=vec4(c,1);}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);gl.attachShader(p,x)}gl.linkProgram(p);const u={};return{p,u:n=>u[n]??=gl.getUniformLocation(p,n)}}
const main3=prog(V,F),skyP=prog(Q,SKY),post=prog(Q,POST),meshes=[];
function mesh(d){const vao=gl.createVertexArray(),inst=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
gl.bindBuffer(gl.ARRAY_BUFFER,inst);[[3,3,0],[4,3,12],[5,3,24],[6,1,36]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,o);gl.vertexAttribDivisor(l,1)});
const m={vao,inst,n:d.length/9,q:[]};meshes.push(m);return m}
const cube=(()=>{const d=[];for(let a=0;a<3;a++)for(const g of[-1,1])for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const p=[0,0,0],n=[0,0,0];p[a]=g*.5;p[(a+1)%3]=u*.5;p[(a+2)%3]=v*.5;n[a]=g;d.push(...p,...n,1,1,1)}return mesh(d)})();
const draw=(m,o,s,c,r=0)=>m.q.push(...o,...s,...c,r);
let parts=[];const burst=(x,y,z,c,n=20,up=4)=>{for(let i=0;i<n;i++)parts.push({x,y,z,c,vx:Math.random()*4-2,vy:Math.random()*up,vz:Math.random()*4-2,t:1})};
function tex(w,h,depth){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,depth?gl.DEPTH_COMPONENT24:gl.RGBA16F,w,h);
for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
if(depth)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,depth?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
if(!depth){const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}return{t,f,w,h}}
const shadow=tex(1024,1024,true);let A,B;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>a.map(v=>v/Math.hypot(...a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const basis=(e,t)=>{const z=norm(sub(e,t)),x=norm(cross([0,1,0],z));return[x,cross(z,x),z]};
// column-major projection * view; persp: [fx,fy,A,B], otherwise orthographic
function matrix(e,[x,y,z],sx,sy,sz,tz,persp){const m=[];for(let c=0;c<4;c++){const v=c<3?[x[c],y[c],z[c]]:[-dot(x,e),-dot(y,e),-dot(z,e)];m.push(v[0]*sx,v[1]*sy,v[2]*sz+(c==3?tz:0),persp?-v[2]:c==3?1:0)}return m}
function flush(){for(const m of meshes){if(!m.q.length)continue;gl.bindVertexArray(m.vao);gl.uniform2fv(main3.u('surf'),m.surf||[.85,0]);gl.drawArraysInstanced(gl.TRIANGLES,0,m.n,m.q.length/10)}}
function frame(eye,at,day,rain,dt){const s=innerWidth<900?.7:1,w=innerWidth*s|0,h=innerHeight*s|0;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;A=tex(w,h);B=tex(w,h)}
parts=parts.filter(p=>(p.t-=dt)>0);for(const p of parts){p.vy-=5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;draw(cube,[p.x,p.y,p.z],[.12,.12,.12],p.c)}
for(const m of meshes){gl.bindBuffer(gl.ARRAY_BUFFER,m.inst);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.q),gl.DYNAMIC_DRAW)}
const sun=norm([.5,.7,.35]),le=at.map((v,i)=>v+sun[i]*80),L=matrix(le,basis(le,at),1/45,1/45,-2/199,-200/199,false);
const b=basis(eye,at),asp=w/h,f=1.5,P=matrix(eye,b,f/asp,f,-401/399,-800/399,true);
gl.enable(gl.DEPTH_TEST);gl.useProgram(main3.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
gl.bindFramebuffer(gl.FRAMEBUFFER,shadow.f);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(main3.u('P'),false,L);gl.uniform1i(main3.u('sm'),0);gl.uniform1i(main3.u('prev'),1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);flush();
const common=p=>{gl.useProgram(p.p);gl.uniform3fv(p.u('eye'),eye);gl.uniform3fv(p.u('sun'),sun);gl.uniform1f(p.u('day'),day);gl.uniform1f(p.u('rain'),rain);gl.uniform1f(p.u('T'),performance.now()/1000%1000)};
gl.bindFramebuffer(gl.FRAMEBUFFER,A.f);gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);
common(skyP);gl.uniform3fv(skyP.u('X'),b[0].map(v=>v*asp/f));gl.uniform3fv(skyP.u('Y'),b[1].map(v=>v/f));gl.uniform3fv(skyP.u('Z'),b[2].map(v=>-v));gl.drawArrays(gl.TRIANGLES,0,3);
common(main3);gl.uniformMatrix4fv(main3.u('P'),false,P);gl.uniformMatrix4fv(main3.u('L'),false,L);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadow.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,B.t);flush();
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(post.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.uniform1i(post.u('img'),0);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
[A,B]=[B,A];for(const m of meshes)m.q.length=0}
