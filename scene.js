/* One endless graphite tunnel: the camera flies through the logo and on past the works, each under its own spotlight.
   Works hang left and right by turns, SP metres apart, the first one at -Z1. Behind the last one the light goes out. */
const Z1=13,SP=10,WX=3.02,WY=2.35,TURN=1.2;
/* title, line, files in media/ (one 16:9, or two 9:16: left and right) */
const WORKS=[['282M views in 90 days','Animated series, made end to end.',['p1','i6']],['142M views in 30 days','Concept, scripts and production.',['i7','c2b']],['CHROME KISS','Fully 3D. The final and the working scene.',['rf','rs'],'chrome-kiss'],['Perfume ad','A fairy tale about a scent, made with AI.',['pe']],['Shampoo ad','Unreal Engine scene, final look with AI.',['sf','ss'],'shampoo-ad'],['Fashion ad','A creative clothing ad, made with AI.',['cl']],['Social media','Vertical videos that hold attention.',['s1','s2']],['Short film','A film scene made with AI.',['cn']],['','',['ya','yb']]],NW=WORKS.length;
/* a work with a page of its own gets a link to it */const MORE=p=>p?`<a class="mr" data-p="${p}" href="/${p}/">About this work</a>`:'';
/* the last screens carry lettering, one film per language */
const V=f=>/^y[ab]$/.test(f)?f+(document.documentElement.lang=='ru'?'ru':'en'):f;
/* every film is a 9:16 layer of one texture; the 16:9 ones lie on their side */
const FL=[...new Set(WORKS.flatMap(w=>w[2]))],NF=FL.length,WIDE=['cn','pe','cl'].map(f=>FL.indexOf(f)),LAMP=WORKS.map(w=>FL.indexOf(w[2][0]=='ya'?'cn':w[2].find(f=>!/^(i\d|rs|ss)$/.test(f))));
const N=11,PRE=`uniform float M[${NW}];`;
const TUN=`
const float SP=${SP}.,Z1=${Z1}.,TW=4.3,TH=2.5;
float con(vec2 p){vec2 g=abs(fract(p/vec2(2.5,1.75))-.5);float c=.66+.3*ns(p*.9)+.16*(ns(p*7.)-.5)+.1*(ns(p*34.)-.5);c*=1.-.55*smoothstep(.4925,.497,max(g.x,g.y));vec2 h=abs(fract(p/vec2(1.25,1.75)+vec2(.25,.0))-.5)*vec2(1.25,1.75);return c*(1.-.6*smoothstep(.035,.025,length(h-vec2(.0,.42))));}
/* spotlight k: lamp on the ceiling rail, axis to the work */
/* 1 along the works, 0 in the dark behind the last one */
const float KL=${NW-1}.;float lit(float z){return smoothstep(24.,4.,-z-Z1-KL*SP);}
float sid(float k){return mod(k,2.)<.5?-1.:1.;}
void lamp(float k,out vec3 P,out vec3 a,out float L){float s=sid(k),z=-Z1-k*SP;P=vec3(-s*.55,6.05,z+2.3);a=vec3(s*${WX},${WY},z)-P;L=length(a);a/=L;}
vec3 tint(float k){vec3 c=FV[int(M[k<0.||k>${NW}.-1.?${NW}-1:int(k+.5)]+.5)];c/=max(.12,max(c.r,max(c.g,c.b)));return mix(vec3(1.,.93,.82),c,.34);}
float near(float z){return floor((-z-Z1)/SP+.5);}
/* light of the lamps on a surface; the hanging screens throw a shadow on the wall */
vec3 spots(vec3 q,vec3 n,bool full){vec3 c=vec3(0.);float k0=near(q.z);for(int j=-1;j<2;j++){float k=k0+float(j),L;if(k<-1.||k>KL+.5)continue;vec3 P,a;lamp(k,P,a,L);vec3 v=q-P;float r=length(v);v/=r;float ca=dot(v,a),m=smoothstep(.86,.955,ca)+.05*smoothstep(.45,.9,ca);if(m<=.001)continue;float sh=1.;if(full)for(int i=0;i<NN;i++){vec4 A0=A[i],b=B[i];if(b.x<=0.)break;if(abs(A0.z+Z1+k*SP)>3.)continue;vec3 nn=vec3(-sin(A0.w),0.,cos(A0.w)),rt=vec3(cos(A0.w),0.,sin(A0.w));float t=dot(A0.xyz-P,nn)/dot(v,nn);if(t<.1||t>r-.05)continue;vec3 u=P+v*t-A0.xyz;vec2 e=abs(vec2(dot(u,rt),u.y))-b.xy;sh*=smoothstep(-.09,.05,max(e.x,e.y));}c+=tint(k)*m*sh*(.18+.82*max(0.,dot(-v,n)))*26./(6.+r*r);}return c;}
/* vertical walls with an arched vault */
float hitw(vec3 o,vec3 d,out vec3 n){vec3 e=d+vec3(1e-5,1e-5,0.);float t=(sign(e.x)*TW-o.x)/e.x;n=vec3(-sign(e.x),0.,0.);if(o.y+e.y*t>TH){vec2 a=vec2(o.x,o.y-TH);float A2=dot(e.xy,e.xy),b=dot(a,e.xy),c=dot(a,a)-TW*TW;t=(-b+sqrt(max(0.,b*b-A2*c)))/A2;n=vec3(-(a+e.xy*t)/TW,0.);}return t;}
/* neon tubes stand on the floor along the walls every 5 m, never on the side where a work hangs */
const vec3 NC=vec3(.6,1.,.02);const float NX=3.74,NH=3.1;
bool tub(float m,float s){return m>-4.5&&m<KL*2.+4.5&&(mod(m,2.)>.5||s*sid(floor(m*.5+.25))<0.);}
vec3 neon(vec3 o,vec3 d,float te){/* all tubes of a side share one plane: only the two next to the point where the ray crosses it matter */vec3 c=vec3(0.);float s=d.x<0.?-1.:1.,A2=max(1e-5,dot(d.xz,d.xz)),m0=floor((-o.z-d.z*(s*NX-o.x)/(s*max(1e-4,abs(d.x)))-Z1)/5.);for(int j=0;j<2;j++){float m=m0+float(j);if(!tub(m,s))continue;vec2 w=o.xz-vec2(s*NX,-Z1-m*5.);float t=-dot(w,d.xz)/A2;if(t<.05||t>te)continue;vec2 hv=w+d.xz*t;float h2=dot(hv,hv);if(h2>2.2)continue;float y=o.y+d.y*t,D=length(vec2(sqrt(h2),max(0.,abs(y-NH*.5-.03)-NH*.5))),px=t*F*1.5/R.y,k=smoothstep(.038+px,.038-px,D);c+=(mix(NC*(exp(-D*13.)*.5+exp(-D*3.)*.085),vec3(.86,1.,.42)*1.25,k))*lit(-Z1-m*5.)*exp(-max(t-14.,0.)*.035);}return c;}
vec3 nl(vec3 q,vec3 n){vec3 c=vec3(0.);float m0=floor((-q.z-Z1)/5.);for(int j=0;j<2;j++)for(float s=-1.;s<2.;s+=2.){float m=m0+float(j);if(!tub(m,s))continue;vec3 v=vec3(s*NX,clamp(q.y,.1,NH),-Z1-m*5.)-q;float r2=dot(v,v);if(r2>26.)continue;float w=max(0.,1.-r2/26.);c+=lit(-Z1-m*5.)*NC*w*w*max(0.,dot(v,n))/sqrt(r2)/(.45+r2);}return c*.47;}
/* brush strokes of the logo painted on the concrete */
float brush(vec3 q,float v){float sd=q.x>0.?17.:3.,c=floor(-q.z/5.),m=0.;float nb=fract(-q.z/5.)<.5?-1.:1.;for(int i=0;i<3;i++){int j=i/2;float k=i==1?c+nb:c,e=sd+k*2.7+float(j)*41.;vec4 h=vec4(hs(vec2(e,1.3)),hs(vec2(e,4.1)),hs(vec2(e,7.7)),hs(vec2(e,9.2)));float a=(h.x-.5)*(j==0?.9:1.5),L=j==0?1.7+h.y*1.6:.5+h.y*.5,W=j==0?.1+.17*h.z:.035+.05*h.z;vec2 u=vec2(-q.z-(k+.2+.6*h.w)*5.,v-(j==0?1.+3.4*h.z:.8+4.6*h.y));u=vec2(u.x*cos(a)+u.y*sin(a),-u.x*sin(a)+u.y*cos(a));if(m<.99&&abs(u.x)<L&&abs(u.y)<W)m=max(m,dry(vec2((h.x>.5?u.x:-u.x)/L*.5+.5,u.y/W),e));}return m;}
const vec3 FGC=vec3(.036,.039,.044);
vec3 wall(vec3 q,vec3 n,bool full){float v=q.y<TH?q.y:TH+TW*atan(q.y-TH,abs(q.x));float rib=smoothstep(.482,.49,abs(fract((q.z+Z1)/(SP*.5))-.5));float al=con(vec2(q.z+(q.x>0.?.6:0.),v))*(1.-.5*rib);vec3 li=spots(q,n,full)*1.2+light(q,n)*.9+nl(q,n)+vec3(.05,.054,.061);return lit(q.z)*mix(al*li,NC*(.2+.75*max(li.r,li.g)),full&&q.z<-16.?brush(q,v)*.94*smoothstep(-16.,-19.,q.z):0.);}
vec3 fogm(vec3 c,float t){return mix(FGC,c,exp(-max(t-12.,0.)*.042));}
/* cone in the dust, closed form: closest approach of the ray to the axis of the lamp */
vec3 dust(vec3 o,vec3 d,float te){vec3 c=vec3(0.);float k0=max(-1.,near(o.z)-1.);for(int j=0;j<6;j++){float k=k0+float(j),L;if(k>KL+.5)break;vec3 P,a;lamp(k,P,a,L);vec3 w=o-P;float b=dot(d,a),dn=max(.04,1.-b*b),e=dot(a,w),s=clamp((e-b*dot(d,w))/dn,0.,L),t=dot(P+a*s-o,d);float fg=exp(-max(t-12.,0.)*.042);if(t>0.){vec3 q=o+d*t;float D=length(q-P-a*s),r=.1+s*.36,x=max(0.,1.-D/r);if(x>0.)c+=tint(k)*x*x*(3.-2.*x)*(.6+.75*ns(q.xy*1.5+vec2(q.z*.9-T*.1,T*.06)))*.34/(.35+r)*sqrt(1./dn)*fg*smoothstep(-.5,.4,te-t);
/* lens */float l=length(cross(P-o,d));if(l<1.6&&dot(P-o,d)<te)c+=vec3(1.,.95,.86)*(exp(-l*22.)*1.5*max(0.,.25+dot(-d,a))+max(0.,exp(-l*3.2)-.006)*.07)*fg;}}return c;}
/* lamp bodies and the rail */
float rig(vec3 o,vec3 d,float te,inout vec3 c){float k0=max(-1.,near(o.z)-1.);{vec2 a=vec2(o.x,o.y-6.3);float t=-dot(a,d.xy)/max(1e-5,dot(d.xy,d.xy));if(t>0.&&t<te&&length(a+d.xy*t)<.045){c=fogm(vec3(.012),t);te=t;}}
for(int j=0;j<6;j++){float L;if(k0+float(j)>KL+.5)break;vec3 P,a;lamp(k0+float(j),P,a,L);vec3 w=o-P;float b=dot(d,a),dn=max(.02,1.-b*b),s=clamp((dot(a,w)-b*dot(d,w))/dn,-.62,-.04),t=dot(P+a*s-o,d);if(t<0.||t>te)continue;vec3 q=o+d*t-P-a*s;float D=length(q);if(D<.15){c=fogm(vec3(.016)+vec3(.05)*smoothstep(.05,.15,q.y)+vec3(.12,.11,.1)*smoothstep(-.12,-.04,s)*.6,t);te=t;}}return te;}
vec3 world(vec3 o,vec3 d,float t,vec3 c,vec2 p){vec3 n;float s=hitw(o,d,n),f=d.y<0.?-o.y/d.y:1e4;
if(s<min(t-.02,f)){t=s;c=fogm(wall(o+d*s,n,true),s);}
else if(f<t){t=f;vec3 q=o+d*f,r=reflect(d,rip(q.xz*14.,.022)),m;float g=ns(q.xz*3.)*.6+ns(q.xz*13.)*.4,tr;vec3 hz,rf=scr(q,r,.8,60.,tr,hz);float h=hitw(q,r,m);if(h<tr)rf=fogm(wall(q+r*h,m,false),h);rf+=neon(q,r,min(h,tr));
c=fogm((spots(q,vec3(0.,1.,0.),true)*.75+light(q,vec3(0.,1.,0.))*.4+nl(q,vec3(0.,1.,0.))*.5+vec3(.03))*(.45+.5*g)*lit(q.z)+(rf+hz)*(.16+.6*pow(1.-max(0.,-d.y),4.))*(.55+.55*g),f);}
else if(t>199.)c=FGC;/* past the last drawn metre: the same haze the walls fade into, so no end is seen */
t=rig(o,d,t,c);return c+dust(o,d,t)+neon(o,d,t);}`;
/* The frame is made of two layers. The scene (concrete, water, light) is traced into a picture of its own; SHOW lays the screens
   and the logo over it, each as a quad of its own, always at full sharpness, so the films never wait for the concrete. */
const TONE='vec3 tone(vec3 c){c=c/(1.+c*.1);c/=max(1.,max(c.r,max(c.g,c.b)));return max(c,vec3(AMB));}';
const GRAIN='(hs(gl_FragCoord.xy+fract(T)*61.)-.5)*.005';
const BACKG=`uniform sampler2D G;uniform vec2 GS;void main(){O=vec4(textureLod(G,min(gl_FragCoord.xy/R*GS,GS-.5/vec2(textureSize(G,0))),0.).rgb+${GRAIN},1.);}`;
/* one screen (or the logo) is one quad, a little larger than itself for a soft edge */
const QV=`#version 300 es
precision highp float;uniform vec2 R,S;uniform vec3 E;uniform float F,Q;uniform vec4 A[${N}],B[${N}];uniform int I;flat out vec3 FV[${NF}];uniform highp sampler2DArray X;void main(){for(int i=0;i<${NF};i++){vec3 c=vec3(0.);for(int j=0;j<3;j++)c+=textureLod(X,vec3(.5,.2+.3*float(j),float(i)),6.).rgb;FV[i]=c/3.;}vec4 a=A[I],b=B[I];vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.,e=k*(b.z>8.5?b.xy*1.3:b.xy+.05);vec3 v=a.xyz+vec3(cos(a.w)*e.x,e.y,sin(a.w)*e.x)-E;float cy=cos(Q),sy=sin(Q),w=v.x*sy-v.z*cy;gl_Position=vec4(((v.x*cy+v.z*sy)/F-S.x*w)*R.y/R.x,v.y/F-S.y*w,0.,w);}`;
const SHOW=TONE+`uniform int I;
void main(){vec2 p=(gl_FragCoord.xy*2.-R)/R.y;vec3 d=normalize(vec3((p.x+S.x)*F,(p.y+S.y)*F,-1.));float cy=cos(Q),sy=sin(Q);d=vec3(d.x*cy-d.z*sy,d.y,d.x*sy+d.z*cy);vec4 A0=A[I],b=B[I];
if(b.z>8.5){O=vec4(tone(LM*1.2),lover(vec3(0.),d).g/1.2);return;}
vec3 n=vec3(-sin(A0.w),0.,cos(A0.w)),rt=vec3(cos(A0.w),0.,sin(A0.w));float dn=dot(d,n),t=dot(A0.xyz-E,n)/dn;if(abs(dn)<1e-4||t<.02)discard;vec3 q=E+d*t-A0.xyz;vec2 u=vec2(dot(q,rt),q.y),e=abs(u)-b.xy;
float D=length(max(e,0.))+min(max(e.x,e.y),0.),px=t*F*2./R.y,sf=max(.0015,px*.75),w=smoothstep(sf,-sf,D);if(w<=0.)discard;vec3 c=(dn<0.?img(I,u/b.xy*.5+.5,log2(max(1.,.8*TEX/(2.*b.x)*px)))*1.2:vec3(BACK))*exp(-max(t-FS,0.)*FG);
if(hitw(E,d,n)<t-.02)discard;t=rig(E,d,t,c);O=vec4(tone((c+dust(E,d,t)+neon(E,d,t))*mix(DK,1.,smoothstep(0.,1.,W)))+${GRAIN},w);}`;
const zof=k=>-Z1-(k-1)*SP,side=k=>k%2?-1:1;
/* phones: place() measures the page and keeps equal gaps: header, logo, texts, button on the first screen; counter, screens, plate at the works */
/* img/hero-m.jpg is 390 wide: width of its logo, height of the logo's middle */
const HM=[323.7,314.5];
const MID={cy:.4,k:1,w:[]};
function short(){return{fw:(innerWidth/(document.querySelector('.dn').offsetTop+88)<.5?.92:.83)*MID.k,cy:MID.cy}}
function stop(k,m){if(!k)return{c:[0,2.6,0],hw:1.5*AR,hh:1.5,eye:1.6,...HERO(m),...(m?short():st.clientHeight<760?{fw:.6,fh:.4,cy:.47}:{fw:.6})};const s=side(k);return{c:[s*WX,WY,zof(k)],yaw:0,look:s*(m?.8:1),F:m?.8:.5,hw:2.5,hh:1.6,eye:1.65,fw:m?.84:.52,...(MID.w[k]?{fh:MID.w[k][1]}:{}),cx:0,cy:m?.3:.03}}
/* screens near the camera */
function rects(y){const o=y<1?[[0,2.6,0,0,1.5*AR,1.5,9,1]]:[];for(let k=Math.max(1,Math.floor(y));k<y+4.6&&k<=NW;k++){const w=WORKS[k-1][2],s=side(k),a=s*TURN,z=zof(k),G=cl((4.6-k+y)*1.5);if(w.length<2)o.push([s*WX,WY,z,a,2.5,1.41,-1-FL.indexOf(w[0]),G]);else for(const j of[0,1]){const d=(j-.5)*2.3;o.push([s*(WX-.08)+d*Math.cos(a),WY,z+d*Math.sin(a),a,1.035,1.84,-1-FL.indexOf(w[j]),G])}}return o}
/* the camera at stop k. On a phone the picture is shifted so that the work stands in the middle by its visible edges; the shift belongs
   to the stop, not to the work: in flight the screens go past at the side */
function pose(k,m,as){const c=fit(stop(k,m),as);if(!k)return c;const cy=Math.cos(c[3]),sy=Math.sin(c[3]);let lo=1e9,hi=-1e9,a=1e9,b=-1e9;for(const q of rects(k))if(q[6]<0&&Math.abs(q[2]-zof(k))<3)for(const e of[-1,1]){const X=q[0]+e*q[4]*Math.cos(q[3])-c[0],Z=q[2]+e*q[4]*Math.sin(q[3])-c[2],u=(X*cy+Z*sy)/(X*sy-Z*cy)/c[4];lo=Math.min(lo,u);hi=Math.max(hi,u);const D=(X*sy-Z*cy)*c[4];a=Math.min(a,(q[1]-q[5]-c[1])/D);b=Math.max(b,(q[1]+q[5]-c[1])/D)}c[5]=(lo+hi)/2;if(MID.w[k])c[6]=(a+b)/2-MID.w[k][0];return c}
/* scroll length of every leg, in screens */
const LEG=[1.8,...Array(NW-1).fill(1)],AT=k=>LEG.slice(0,k).reduce((a,b)=>a+b,0)*st.clientHeight,WHERE=s=>{let v=s/st.clientHeight;for(let i=0;i<LEG.length;i++){if(v<LEG[i])return i+Math.max(0,v)/LEG[i];v-=LEG[i]}return LEG.length};

/* figures of the first screen on two slanted tapes that run in opposite directions; each track is two equal halves, so the loop has no seam */
/* the light page: the tapes are only as long as the widest side of the screen needs; the browser moves them without redrawing */
const TN=Math.ceil((Math.max(innerWidth,innerHeight)+80)/360);
const TAPE=(()=>{const A=[['700M+','views'],['250K','followers']],t=(c,h,n)=>`<div class="tp ${c}"><div>${('<span>'+h.repeat(n)+'</span>').repeat(2)}</div></div>`;return`<ul class="sro">${A.map(([a,b])=>`<li>${a} <span>${b}</span></li>`).join('')}<li>Statistics for 180 days</li></ul><div class="tps" aria-hidden="true">${t('ta',A.map(([a,b])=>`<b>${a}</b><em>${b}</em><i>/</i>`).join(''),LITE?TN:8)}${t('tb','<em>Statistics for 180 days</em><i>/</i>'.repeat(3),LITE?TN:5)}</div>`})();
document.body.id='top';document.body.classList.add('big');
document.body.insertAdjacentHTML('beforeend',TOP+`<main><div id="tr" style="height:${(LEG.reduce((a,b)=>a+b)+1.15)*100}vh"><i id="work" style="top:${LEG[0]*100}vh"></i>${WORKS.map((_,i)=>`<i id="w${i+1}" class="an" style="top:${(LEG[0]+i)*100}vh"></i>`).join('')}<div id="st"><canvas id="gl" aria-hidden="true"></canvas>${LITE?'<img id="lg0" src="img/logo-l.webp" alt="">':''}<i class="hd"></i><div class="tx h0"><h1>AI Creative Director</h1><p>${LEAD}</p>${TAPE}</div>${WORKS.map(([a,b,,p])=>`<section class="tx wk">${a?`<div class="gs"><h2>${a}</h2>${b?`<p>${b}</p>`:''}${MORE(p)}</div>`:'<h2 class="sro">Your work goes here</h2>'}</section>`).join('')}<div class="gs pf"><b>Portfolio</b><span id="nm">1 / ${NW-1}</span></div></div></div><div class="rest">${REST.replace('id="cases">',m=>m+`<a class="gs dn" href="#cases">${LITE?'Cases':'Skip to cases'}<i><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M10 2v15M3.5 10.5 10 17l6.5-6.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></i></a>`)}</div></main><div id="cut"></div>`);middle();
{const h=document.querySelector('.top'),B=document.querySelector('.dn'),E=document.querySelector('.rest'),sc=()=>{/* the button lies under the screens of the first case: when the tunnel ends it sinks and the case comes over it */{const H=st.clientHeight,p=Math.max(0,H-E.getBoundingClientRect().top);B.style.transform=p?`translateY(${p*.62}px)`:'';B.style.visibility=p>H*.5?'hidden':'visible'}const o=st.getBoundingClientRect().top<-24;/* as soon as the tunnel starts to leave, so that its texts do not run under the logo */h.classList.toggle('sol',o);if(LITE)st.classList.toggle('far',E.getBoundingClientRect().top<0);if(o)document.body.classList.add('in')};addEventListener('scroll',sc,{passive:true});sc();
/* long jumps go through black instead of racing along the whole tunnel */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'),to=a&&document.querySelector(a.hash||'#top');if(!to||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(still){to.scrollIntoView();history.pushState(null,'',location.pathname+a.hash);return}cut.classList.add('on');setTimeout(()=>{to.id=='top'?scrollTo(0,0):to.scrollIntoView();history.pushState(null,'',location.pathname+a.hash);window.SNAP=1;if(to.id!='top'&&to.tagName!='I'){to.tabIndex=-1;to.focus({preventScroll:true})}setTimeout(()=>cut.classList.remove('on'),90)},240)})}
let born=0;
/* the dark layer under the texts of the first screen begins at the title */
function place(){const h=document.querySelector('.h0 h1');const H=st.clientHeight,p=h.nextElementSibling;
  if(innerWidth<821){const bt=document.querySelector('.dn').offsetTop,hd=document.querySelector('.top .bt'),top=hd.offsetTop+hd.offsetHeight,t=h.parentNode.querySelector('.tps'),bh=t.offsetTop+t.offsetHeight-h.offsetTop-h.offsetHeight*.14,L0=innerWidth*short().fw/MID.k/AR,L=Math.min(L0,Math.max(L0*.7,(bt-top-bh-54)/.94)),gap=Math.max(8,(bt-top-L*.94-bh)/3);MID.k=L/L0;MID.cy=1-2*(top+gap+L*.47)/H;
    /* the still picture under the canvas: its logo lies exactly where the drawn one will */{const z=L*AR/HM[0];st.style.backgroundSize=z*390+'px auto';st.style.backgroundPosition=`50% ${top+gap+L*.47-z*HM[1]}px`;/* the light page: the logo is a sharp picture of its own */if(LITE){lg0.style.width=L*AR+'px';lg0.style.top=top+gap+L*.47+'px'}}
    }
  /* the works stand in the middle: between the counter and the plate on a phone, between the counter and the button on a computer */
  {const m=innerWidth<821,bt=document.querySelector('.dn').offsetTop,p=document.querySelector('.pf'),a=p.offsetTop+p.offsetHeight;document.querySelectorAll('.wk').forEach((e,i)=>{const s=m&&e.querySelector('.gs'),b=s?e.offsetTop+s.offsetTop:bt;MID.w[i+1]=[1-(a+b)/H,Math.max(.2,(b-a-20)/((m?1.3:1.36)*H))]})}
  /* title, line and tapes stand in the middle between the lower edge of the logo and the button */
  {const c=fit(stop(0,innerWidth<821),innerWidth/H),lo=H*(.5-.5*((2.6-1.5*.93-c[1])/(c[2]*c[4])-c[6])),t=h.parentNode.querySelector('.tps'),bt=document.querySelector('.dn').offsetTop,bh=t.offsetTop+t.offsetHeight-h.offsetTop-h.offsetHeight*.14;st.style.setProperty('--pb',H-(lo+bt+bh)/2+'px');window.GAP=[lo,bt,bh].map(Math.round)}st.style.setProperty('--ht',H-h.offsetTop+'px');st.style.setProperty('--hp',H-p.offsetTop-p.offsetHeight+'px')}
st.style.setProperty('--n',TN);place();addEventListener('resize',place);document.fonts.ready.then(place);new MutationObserver(place).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const g=LITE?null:gl.getContext('webgl2',{antialias:false,alpha:false});if(g)run();else document.body.classList.add('nogl','in');
gl.addEventListener('webglcontextlost',()=>document.body.classList.add('nogl'));
function run(){quad(g);const small=innerWidth<821,TW=small?486:540,TH=TW*16/9,px=g.getExtension('KHR_parallel_shader_compile');
/* programs compile in the background; the still picture stays until they are ready */
const VF=`#version 300 es
in vec2 p;precision highp sampler2DArray;uniform sampler2DArray X;flat out vec3 FV[${NF}];void main(){for(int i=0;i<${NF};i++){vec3 c=vec3(0.);for(int j=0;j<3;j++)c+=textureLod(X,vec3(.5,.2+.3*float(j),float(i)),6.).rgb;FV[i]=c/3.;}gl_Position=vec4(p,0,1);}`;
function build(f,v=VS){const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,FH+f]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);g.attachShader(P,o)}g.bindAttribLocation(P,0,'p');g.linkProgram(P);const u={};let ok=0;return{ready:()=>ok||!px||g.getProgramParameter(P,px.COMPLETION_STATUS_KHR),use(){if(!ok){ok=1;if(!g.getProgramParameter(P,g.LINK_STATUS))console.error('LINK',g.getProgramInfoLog(P),g.getAttachedShaders(P).map(s=>g.getShaderInfoLog(s)).join())}g.useProgram(P)},u:n=>u[n]??=g.getUniformLocation(P,n)}}
const pa=build(`uniform sampler2D P;uniform float I;uniform vec4 V;
void main(){vec2 u=(gl_FragCoord.xy-V.xy)/V.zw;if(I>.5)u=vec2(u.y,1.-u.x);O=vec4(texture(P,u).rgb,1.);}`),PX='\n'+Object.entries({...DEF,NN:N,TEX:'(b.x>b.y?'+TH+'.:'+TW+'.)',HZ:'.07',FS:'12.',FG:'.042',BACK:'.014'}).map(([a,b])=>`#define ${a} ${b}`).join('\n')+'\n'+COMMON(N,PRE)+TUN,pm=build(PX+MAIN.replace('c=lover(c,d);',''),VF),ps=build(PX+SHOW,QV),pb=build(PX+BACKG,VF);
const LV=7,tex=g.createTexture();g.bindTexture(g.TEXTURE_2D_ARRAY,tex);g.texStorage3D(g.TEXTURE_2D_ARRAY,LV,g.RGBA8,TW,TH,NF);const par=(T,mn)=>{for(const[k,v]of[[g.TEXTURE_MIN_FILTER,mn],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(T,k,v)};par(g.TEXTURE_2D_ARRAY,g.LINEAR_MIPMAP_LINEAR);const fb=g.createFramebuffer();
/* two pictures of the scene: one is shown while the other is being drawn */
const BG=[0,1].map(()=>({t:g.createTexture(),f:g.createFramebuffer(),W:0,H:0,w:0,h:0}));let sh=0,part=0;g.activeTexture(g.TEXTURE3);
function room(b,W,H){if(b.W==W&&b.H==H)return;b.W=W;b.H=H;g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,b.t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,W,H,0,g.RGBA,g.UNSIGNED_BYTE,null);par(g.TEXTURE_2D,g.LINEAR);g.bindFramebuffer(g.FRAMEBUFFER,b.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,b.t,0);g.activeTexture(g.TEXTURE0)}
const ft=g.createTexture();g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,ft);par(g.TEXTURE_2D,g.LINEAR_MIPMAP_LINEAR);g.activeTexture(g.TEXTURE0);
/* copies fresh frames of the given films into their layers, at most n of them. Only the layer of that film is touched.
   Phones: a film goes straight to the graphics chip when a first comparison shows that this works there, else through a 2D canvas */
const got={},cv=matchMedia('(pointer:coarse)').matches?document.createElement('canvas'):null,cx=cv&&cv.getContext('2d');let turn=0,way=cv?0:3;
function lay(i,p){g.activeTexture(g.TEXTURE2);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,p);g.generateMipmap(g.TEXTURE_2D);g.activeTexture(g.TEXTURE0);g.bindFramebuffer(g.FRAMEBUFFER,fb);pa.use();g.uniform1i(pa.u('P'),2);g.uniform1f(pa.u('I'),WIDE.includes(i)?1:0);for(let l=0;l<LV;l++){const w=Math.max(1,TW>>l),h=Math.max(1,TH>>l);g.framebufferTextureLayer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,tex,l,i);g.viewport(0,0,w,h);g.uniform4f(pa.u('V'),0,0,w,h);g.drawArrays(g.TRIANGLES,0,3)}}
function mean(){const w=TW>>5,h=TH>>5,b=new Uint8Array(w*h*4);g.framebufferTextureLayer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,tex,5,mean.i);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,b);const s=[0,0,0];b.forEach((v,j)=>{if(j%4<3)s[j%4]+=v/(w*h)});return s}
function flat(i,s){const z=WIDE.includes(i),a=z?TH:TW,b=z?TW:TH;if(cv.width!=a||cv.height!=b){cv.width=a;cv.height=b}cx.drawImage(s,0,0,a,b);return cv}
function atlas(ids,n){let did=0;for(let q=0;q<ids.length&&did<n;q++){const i=ids[(turn+q)%ids.length],s=FM.src(V(FL[i]));if(!s)continue;const film=s.videoWidth,k=V(FL[i])+(film?FM.stamp(V(FL[i])):'p');if(got[i]==k)continue;got[i]=k;
try{if(!film||way>2)lay(i,s);else if(way<0)lay(i,flat(i,s));else{mean.i=i;lay(i,s);const a=mean();lay(i,flat(i,s));const b=mean();if(Math.max(...b)>14)way=a.some((v,j)=>Math.abs(v-b[j])>12)?-1:way+1}did++}catch(e){FM.up=FL[i]+' '+e.message;console.warn(FL[i],e.message);if(film&&cv&&way>=0)way=-1;g.activeTexture(g.TEXTURE0)}}turn=(turn+did)%840;return did}
const ALL=FL.map((_,i)=>i);FL.forEach(n=>FM.poster(V(n)));
const lt=g.createTexture();g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,lt);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));g.activeTexture(g.TEXTURE0);let key='',on=0,cur=1;
const im=new Image;im.onload=()=>{const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.drawImage(im,8,8,1008,1008);g.activeTexture(g.TEXTURE1);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);g.activeTexture(g.TEXTURE0);key=''};im.src=MARK;
new MutationObserver(()=>{key=wk=''}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const TX=[...document.querySelectorAll('.tx')],fa=['A','B','C'].map(()=>new Float32Array(N*4));let tk=false,wk='',y=0,vis=true,mx=0,my=0,ex=0,ey=0,last=0,slow=0,fast=0,q0=1,rest=0,drawn=0,base=99;new IntersectionObserver(e=>vis=e.at(-1).isIntersecting).observe(st);addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
function f(n){requestAnimationFrame(f);const dt=n-last;last=n;if(dt>6)base=Math.min(base,dt);const goal=WHERE(scrollY);if(!vis||window.SNAP){y=goal;window.SNAP=0;rest=0}if(!on){if(!pa.ready()||!pm.ready()||!ps.ready()||!pb.ready()||!im.complete)return;if(n<6000&&FL.some(f=>!FM.src(V(f))))return;on=1;atlas(ALL,NF)}else gl.style.opacity=1;if(!vis||document.hidden){if(wk){wk='';FM.want('tunnel',[])}return}
  const m=innerWidth<821,as=innerWidth/st.clientHeight;y+=(goal-y)*(still?1:1-Math.exp(-Math.min(dt,60)/170));
  if(still){const k=[y,innerWidth,innerHeight].join();if(k==key)return;key=k}else{const mv=Math.abs(goal-y)>.0004||Math.abs(mx-ex)>.012||Math.abs(my-ey)>.012;rest=mv?0:rest+dt;if(mv){slow=dt>Math.max(24,base*1.4)&&dt<200?slow+1:Math.max(0,slow-.5);fast=dt<Math.max(19,base*1.15)?fast+1:0;if(slow>14&&q0>.5&&n-born>2500){q0*=.85;slow=fast=0}else if(fast>150&&q0<1){q0=Math.min(1,q0*1.1);fast=0}}}
  /* the flight never fully stops, it only slows down beside a work */
  const a=Math.min(LEG.length-1,Math.floor(y)),r1=y-a,q=mix(r1,sm(r1),a?.8:.9),yy=a+q,t=still?4:n/1000,c0=pose(a,m,as),c1=pose(a+1,m,as),c=c0.map((v,i)=>mix(v,c1[i],q));
  if(!a){const k=sm((-1-c[2])/(-1-c1[2]));c[0]=c1[0]*k;c[3]=c1[3]*k;c[5]=mix(c0[5],c1[5],k)}/* cross the tunnel a little later, to keep clear of the screen just passed */else c[0]=mix(c0[0],c1[0],Math.pow(q,1.5));c[0]=Math.max(-2.5,Math.min(2.5,c[0]));
  ex+=(mx-ex)*.05;ey+=(my-ey)*.05;c[0]+=ex*.25;c[1]=Math.max(.25,c[1]-ey*.15);
  born||=n;
  const L=rects(yy).map(r=>[Math.hypot(r[0]-c[0],r[1]-c[1],r[2]-c[2]),r]).sort((p,r)=>p[0]-r[0]).slice(0,N);fa.forEach(v=>v.fill(0));L.forEach(([,r],i)=>{fa[0].set(r.slice(0,4),i*4);fa[1].set(r.slice(4,8),i*4);fa[2].set([0,0,1,1],i*4)});
  /* the works at hand play: on a phone 2, on a computer 4; the one after them is loaded in advance. A film is copied when it has a new frame */
  let did=0;if(still)atlas(ALL,NF);else{const k0=Math.max(1,Math.round(yy)),fl=(a,b)=>WORKS.slice(k0-1+a,k0-1+b).flatMap(w=>w[2]),cnt=m||q0<.6?2:4,near=fl(0,cnt),k=near.map(V).join(),id=l=>l.map(f=>FL.indexOf(f));if(k!=wk){wk=k;FM.want('tunnel',near.map(V));fl(cnt,cnt+1).forEach(f=>FM.load(V(f)))}did=atlas(id(fl(0,1)),2);/* standing still, only a new frame of this very work is a reason to draw */if(rest>250&&!did&&n-drawn<60)return;(tk=!tk)&&cnt>2&&atlas(id(fl(2,cnt)),1)||atlas(id(fl(1,2)),1)||did||atlas(ALL,1)}
  let calm=rest>250&&!still;drawn=n;
  const area=gl.clientWidth*gl.clientHeight,r=Math.min(Math.max(devicePixelRatio,m?1:1.3),2.2,Math.sqrt(2.3e6/area)),w=gl.clientWidth*r|0,h=gl.clientHeight*r|0;if(gl.width!=w||gl.height!=h){gl.width=w;gl.height=h;rest=0;calm=false}
  const eye=(P,w,h)=>{P.use();const U=P.u;g.uniform2f(U('R'),w,h);g.uniform1i(U('L'),1);g.uniform2f(U('S'),c[5],c[6]);g.uniform3f(U('E'),c[0],c[1],c[2]);g.uniform1f(U('Q'),c[3]);g.uniform1f(U('F'),c[4]);g.uniform1f(U('T'),t);g.uniform1f(U('W'),yy);g.uniform1fv(U('M'),LAMP);g.uniform4fv(U('A'),fa[0]);g.uniform4fv(U('B'),fa[1]);g.uniform4fv(U('C'),fa[2])};
  /* the scene: in flight whole and a little coarser, beside a work in full, a sixth of it at a time */
  {const b=BG[1-sh],z=calm||still?1:(m?.66:.8*Math.min(1,devicePixelRatio/r))*q0,bw=w*z|0,bh=h*z|0;room(b,w,h);if(!calm)part=0;b.w=bw;b.h=bh;g.bindFramebuffer(g.FRAMEBUFFER,b.f);g.viewport(0,0,bw,bh);eye(pm,bw,bh);if(calm){const y0=bh*part/6|0,y1=bh*(part+1)/6|0;g.enable(g.SCISSOR_TEST);g.scissor(0,y0,bw,y1-y0);g.drawArrays(g.TRIANGLES,0,3);g.disable(g.SCISSOR_TEST);part=(part+1)%6;if(!part)sh=1-sh}else{g.drawArrays(g.TRIANGLES,0,3);sh=1-sh}}
  {const b=BG[sh];g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,b.t);g.activeTexture(g.TEXTURE0);eye(pb,w,h);g.uniform1i(pb.u('G'),3);g.uniform2f(pb.u('GS'),b.w/b.W,b.h/b.H);g.drawArrays(g.TRIANGLES,0,3);eye(ps,w,h);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);for(let i=L.length;i--;){g.uniform1i(ps.u('I'),i);g.drawArrays(g.TRIANGLE_STRIP,0,4)}g.disable(g.BLEND)}
  document.querySelector('.hd').style.opacity=cl(1.75-yy*4.6);TX.forEach((e,k)=>{const o=cl(1.6-Math.abs(yy-k)*4.2);e.style.opacity=o;e.style.transform=`translateY(${(k-yy)*50}px)`;e.style.visibility=o?'visible':'hidden'});document.body.classList.toggle('in',yy>.3||goal>=LEG.length);const k=Math.max(1,Math.round(yy));if(k!=cur){cur=k;nm.textContent=k==NW?'+ 1':k+' / '+(NW-1);/* the lettering is painted when the camera comes up to it */if(k==NW)for(const f of WORKS[NW-1][2]){const v=FM.get(V(f)).v;if(v)v.currentTime=0}}}
window.RDY=()=>on;
requestAnimationFrame(f)}

/* the light page: three rows of works, each an endless carousel: swipe, mouse or arrows. Pictures and films load only when a row comes near */
if(LITE){const ROW={},AR0=d=>'<svg viewBox="0 0 20 20" width="22" height="22"><path d="'+d+'"/></svg>',
work=([a,b,f,p])=>({f,h:`<div class="gm ${f.length>1?'two':/^d[ks]$/.test(f[0])?'duo':'one'}"></div><h3>${a||'Your work goes here'}</h3>${b?`<p>${b}</p>`:''}${MORE(p)}`}),
kase=([t,n,p,f,r])=>({c:(r=='16:9'?' hz':'')+(f[0]?'':' nb'),f:f.filter(Boolean),h:`<div class="sg"><div class="rw">${f.map((x,j)=>x?`<div class="sc s${j}"></div>`:'').join('')}</div><div class="ct"><h3>${t}</h3><dl>${n.map(([a,b])=>`<div><dd>${a}</dd><dt>${b}</dt></div>`).join('')}</dl><p>${p}</p></div></div>`});
function row(id,name,S){const G=document.getElementById(id),n=S.length,mod=i=>((i%n)+n)%n;
G.innerHTML=`<div class="gh"><h2>${name}</h2><p class="gc" aria-hidden="true"></p><div class="gn"><button type="button" aria-label="Previous work">${AR0('M18 10H3M9.500 3.500 3 10l6.500 6.500')}</button><button type="button" aria-label="Next work">${AR0('M2 10h15M10.500 3.500 17 10l-6.500 6.500')}</button></div></div><ul class="gt">${S.map(e=>`<li class="gi${e.c||''}" data-off>${e.h}</li>`).join('')}</ul>`;
const T=G.querySelector('.gt'),I=[...T.children],C=G.querySelector('.gc');let x=0,to=0,raf=0,W=1,cur=-1,open=0,last=0;
const fill=i=>{const e=I[i],l=S[i].f.map(V);if(e._k==l.join())return;e._k=l.join();e.querySelectorAll('.vd').forEach(v=>{LT.drop(v);LT.io.unobserve(v);LT.all.delete(v);LT.near.delete(v);v.remove()});const sl=e.querySelectorAll('.sc');l.forEach((f,j)=>{const v=LT.make(f);(sl[j]||e.firstElementChild).append(v);LT.pic(v);LT.add(v)})};
const draw=()=>{I.forEach((e,i)=>{let d=mod(i-x);if(d>n/2)d-=n;const a=Math.abs(d);if(a>1.7){if(e._h!==1){e._h=1;e.style.visibility='hidden'}return}if(e._h!==0){e._h=0;e.style.visibility='visible'}e.style.transform=`translate3d(${d*W}px,0,0) scale(${1-Math.min(a,1.5)*.1})`;e.style.opacity=1-Math.min(a,1.5)*.55});const c=mod(Math.round(x));if(c!=cur){cur=c;C.textContent=c+1+' / '+n;I.forEach((e,i)=>{e.toggleAttribute('data-off',i!=c);e.setAttribute('aria-hidden',i!=c);e.inert=i!=c});if(open){for(const k of[-1,0,1])fill(mod(c+k))}LT.tick()}};
const run=t=>{const dt=Math.min(40,t-last||16);last=t;x+=(to-x)*(still?1:1-Math.exp(-dt/110));if(Math.abs(to-x)<.0008){x=to;raf=0;LT.tick()}else raf=requestAnimationFrame(run);draw()};
const go=v=>{to=v;if(!raf){last=performance.now();raf=requestAnimationFrame(run)}};
const size=()=>{W=I[0].offsetWidth*.95+12;draw()};addEventListener('resize',size);size();
let p=null;T.addEventListener('pointerdown',e=>{if(e.button)return;p={x:e.clientX,s:x,t:e.timeStamp,id:e.pointerId,v:0,lx:e.clientX};cancelAnimationFrame(raf);raf=0;to=x});
T.addEventListener('pointermove',e=>{if(!p||e.pointerId!=p.id)return;const dx=e.clientX-p.x;if(!p.go){if(Math.abs(dx)<6)return;p.go=1;T.setPointerCapture(p.id)}const q=Math.max(1,e.timeStamp-p.t);p.v=p.v*.6+(e.clientX-p.lx)/q*.4;p.t=e.timeStamp;p.lx=e.clientX;x=to=p.s-dx/W;if(!p.f)p.f=requestAnimationFrame(()=>{if(p)p.f=0;draw()})});
const up=e=>{if(!p||e.pointerId!=p.id)return;const s=Math.round(p.s),v=e.timeStamp-p.t>90?0:p.v,d=x-p.s,q=p.go;p=null;go(q&&(Math.abs(d)>.18||Math.abs(v)>.25)?s+(Math.abs(v)>.25?-Math.sign(v):Math.sign(d))*Math.max(1,Math.round(Math.abs(d))):Math.round(x))};
T.addEventListener('pointerup',up);T.addEventListener('pointercancel',up);
G.querySelectorAll('.gn button').forEach((b,i)=>b.onclick=()=>go(Math.round(to)+(i?1:-1)));
new IntersectionObserver((l,o)=>{if(l.some(e=>e.isIntersecting)){open=1;o.disconnect();for(const k of[-1,0,1])fill(mod(cur+k))}},{rootMargin:'100% 0px'}).observe(G);
new MutationObserver(()=>{if(open)I.forEach((e,i)=>{if(e._k)fill(i)})}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
ROW[id]=k=>{cancelAnimationFrame(raf);raf=0;x=to=k;draw()}}
row('r-social','Social media',CS.map(kase));
/* the final and its 3D scene are one film here, so they can never drift apart */const DUO={2:'dk',4:'ds'};row('r-comm','Commercials',[2,4,3,5,8].map(i=>work(DUO[i]?[WORKS[i][0],WORKS[i][1],[DUO[i]],WORKS[i][3]]:WORKS[i])));
row('r-film','Film and series',[['Virtual production','Shot in a room, finished in any world.',['va','vp']],WORKS[7],['Animated series','One cast, one world, many episodes.',['k1','k2']]].map(work));
row('r-des','Graphic design',[['Samsung Galaxy A14','Product cards. The phone itself is in 3D.',['d7','d8']],['POCO C75','Smartphone product cards.',['d1','d2']],['realme C55','Smartphone product cards.',['d3','d4']],['JBL LIVE 680NC','Headphone product cards.',['d5','d6']]].map(work));
/* services lead to a work of their own kind */const TO=[['r-comm',0],['r-social',1],['r-film',2],['r-film',0],['r-des',0],['r-film',1]];document.querySelectorAll('.bn a').forEach((e,i)=>{const[a,k]=TO[i];e.setAttribute('href','#'+a);e.addEventListener('click',()=>ROW[a](k))})}
