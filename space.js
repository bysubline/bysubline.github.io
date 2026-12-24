/* one ray-traced engine for all spaces: a page gives its surfaces (GLSL world), its screens and five camera stops */
const CASES=[['Viral channels','Channels grown from zero with AI-made short-form.',[['Views','XXXM in total'],['Format','9:16 series'],['Our part','Concept to publishing']]],['Commercials','Advertising for products and brands, built around one clear idea.',[['Client','Brand name'],['Format','16:9, 9:16, 1:1'],['Our part','Full production']]],['3D','Product and character work for ads, launches and series.',[['Client','Brand name'],['Format','16:9 film'],['Our part','3D, light, compositing']]],['AI art','Visual worlds and key images for campaigns and artists.',[['Client','Brand name'],['Format','9:16 films'],['Our part','Direction, generation']]]];
const FILMS=[[0],[2,3,4],[5],[1],[7,6,3]];
const AR=1.4107;/* logo letters: width / height */
const COMMON=(N,pre)=>`uniform vec2 R,S;uniform sampler2D L;const vec3 LM=vec3(.7,1.,.0);const float AR=1.4107;uniform vec3 E;uniform float F,T,W,Q;uniform vec4 A[${N}],B[${N}],C[${N}];precision highp sampler2DArray;uniform sampler2DArray X;flat in vec3 FV[${NF}];
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float a4(int i){return floor(A[i].x*3.+A[i].z*5.);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
/* dry brush: u.x 0..1 along, u.y -1..1 across, bristles tear into sharp ends */
float dry(vec2 u,float sd){float y=u.y*.5+.5,x=u.x+u.y*.05,n1=ns(vec2(y*7.,sd)),n2=ns(vec2(y*24.,sd+3.)),n3=ns(vec2(y*75.,sd+5.));float e=smoothstep(1.,.95,abs(u.y)+.1*ns(vec2(x*7.,sd+sign(u.y)*3.))+.05*ns(vec2(x*31.,sd+sign(u.y)*5.)));float a=smoothstep(0.,.008,x-.06*n1-.07*n2*n2-.03*n3),b=smoothstep(0.,.008,1.-.2*n1*n1-.26*n2*n2-.1*n3-x);float g=ns(vec2(x*2.2+n1*4.,y*62.+sd))*.65+ns(vec2(x*4.,y*140.+sd))*.35;return e*a*b*smoothstep(0.,.07,g-(x-.5)*.8);}
float lgo(vec2 v,float lod){return max(abs(v.x-.5),abs(v.y-.5))>.5?0.:textureLod(L,v,lod).r;}
/* the logo close to the camera goes out of focus and melts away: 0 sharp .. 1 gone. Its picture is never seen magnified */
float lnear(){return smoothstep(LN,LN*.2,abs(E.z));}
float lblur(vec2 v,float k){float a=0.,R=.002+.05*k,l=log2(1.+R*1024./2.6),s=0.;for(int i=0;i<16;i++){float f=sqrt((float(i)+.5)/16.);s+=lgo(v+vec2(cos(a),sin(a)*AR)*f*R,l);a+=2.39996;}return s/16.;}
/* that logo is a layer of its own over the finished picture, so that it can be half transparent */
vec3 lover(vec3 c,vec3 d){float k=lnear();if(E.z<=.02||d.z>=-.001)return c;vec2 q=(E+d*(-E.z/d.z)).xy-vec2(0.,2.6),v=q/vec2(3.*AR,3.)+.5;if(max(abs(v.x-.5),abs(v.y-.5))>.62)return c;if(k<=0.){float m=clamp(-E.z/d.z*F*22./R.y,.03,.5);return mix(c,LM*1.2,smoothstep(.5-m,.5+m,lgo(v,0.)));}float w=mix(.12,.5,smoothstep(0.,.3,k));return mix(c,LM*1.2,smoothstep(.5-w,.5+w,lblur(v,k))*(1.-smoothstep(.45,.97,k)));}
/* ids above 8: 9 logo, 10 black stroke, 11 lime stroke, 12 black outline of the logo */
vec3 tile(float id,vec2 u,float as,float lod){if(id>7.5)return id<8.5?LM:id<9.5?LM:id>10.5&&id<11.5?LM:vec3(.008);float k=floor(-id-.5);if(${WIDE.map(i=>`int(k)==${i}`).join('||')})u=vec2(1.-u.y,u.x);float m=.0016*exp2(lod);u=clamp(u,vec2(m),1.-vec2(m));return textureLod(X,vec3(u,k),lod).rgb;}
vec3 img(int i,vec2 v,float lod){vec4 b=B[i],w=C[i];return tile(b.z,w.xy+v*w.zw,b.x/w.z/(b.y/w.w),lod)*b.w;}

${pre||''}
#ifndef SHAPE
#define SHAPE(i,u,b,D) D
#endif
#ifndef OVER
#define OVER(i,u,b,D,s) s
#endif
vec3 avg(int i){float d=B[i].z;return(d<0.?FV[int(-d-.5)]:LM*.34)*B[i].w;}
float shp(int i,vec2 u,vec4 b,float D){if(b.z<8.5)return SHAPE(i,u,b,D);if(D>.04)return D;vec2 v=u/b.xy;if(b.z<9.5)return max(D,(.5-lgo(v*.5+.5,0.))*.07);if(b.z>11.5)return max(D,(.13-lgo(v*.54+.5,3.6))*.3);return max(D,(.5-dry(vec2(v.x*.5+.5,v.y),b.z+a4(i)))*.07);}
vec3 scr(vec3 o,vec3 d,float rough,float mx,out float Th,out vec3 hz){vec3 c=vec3(0.);hz=vec3(0.);Th=mx;for(int i=0;i<${N};i++){vec4 a=A[i],b=B[i];if(b.x<=0.)break;vec3 n=vec3(-sin(a.w),0.,cos(a.w)),rt=vec3(cos(a.w),0.,sin(a.w));float dn=dot(d,n);if(abs(dn)<1e-4)continue;float t=dot(a.xyz-o,n)/dn;if(t<.02||t>mx)continue;vec3 q=o+d*t-a.xyz;vec2 u=vec2(dot(q,rt),q.y),e=abs(u)-b.xy;if(max(e.x,e.y)>5.)continue;float D=shp(i,u,b,length(max(e,0.))+min(max(e.x,e.y),0.)),fog=exp(-max(t-FS,0.)*FG);
if(dn<0.)hz+=avg(i)*exp(-max(D,0.)*HR)*HZ*fog*smoothstep(-.01,.03,D)*step(t,Th);
#ifdef POSTS
if(u.y<-b.y&&abs(abs(u.x)-b.x*.62)<b.x*.022&&t<Th){c=vec3(.004);Th=t;}
#endif
float px=t*F*2./R.y,sf=max(.0015,px*.75)+rough*(.1+t*.03),w=smoothstep(sf,-sf,D);if(b.z>8.5&&b.z<9.5){float k=lnear();if(rough>0.){w*=1.-smoothstep(.1,.7,k);}else w=0.;}if(w>0.&&t<Th){vec3 s=dn<0.?img(i,u/b.xy*.5+.5,max(rough*(1.4+min(t*.12,2.)),log2(max(1.,.8*TEX/(2.*b.x)*px))))*1.2:vec3(BACK);
#ifdef BEZ
s=mix(s,vec3(.03),smoothstep(-BEZ,-BEZ+.006,D));
#endif
if(b.z<8.5&&dn<0.)s=OVER(i,u,b,D,s);if(rough>0.&&b.z>8.5&&b.z<9.5)s*=2.6;c=mix(c,s*fog,w);if(w>.5)Th=t;}}return c;}
vec3 light(vec3 q,vec3 nn){vec3 s=vec3(0.);for(int i=0;i<${N};i++){vec4 a=A[i],b=B[i];if(b.x<=0.)break;vec3 l=a.xyz-q;float r2=dot(l,l);if(r2>170.)continue;float r=sqrt(r2);s+=avg(i)*b.x*b.y*max(0.,dot(-l,vec3(-sin(a.w),0.,cos(a.w))))/r*(.25+.75*max(0.,dot(l,nn)/r))/(1.4+r2);}return s;}
vec3 floorc(vec3 q,vec3 d,vec3 n,float rough,float k0,float df){float tr;vec3 hz,r=scr(q,reflect(d,n),rough,90.,tr,hz);r+=hz;float fr=k0+(1.-k0)*pow(1.-max(0.,-d.y),4.);return light(q,vec3(0,1,0))*df+r*fr;}
vec3 rip(vec2 p,float a){return normalize(vec3((ns(p)-.5)*a,1.,(ns(p+9.)-.5)*a));}
`;
const MAIN=`void main(){vec2 p=(gl_FragCoord.xy*2.-R)/R.y;vec3 d=normalize(vec3((p.x+S.x)*F,(p.y+S.y)*F,-1.));float cy=cos(Q),sy=sin(Q);d=vec3(d.x*cy-d.z*sy,d.y,d.x*sy+d.z*cy);float t;vec3 hz,c=scr(E,d,0.,200.,t,hz);c=world(E,d,t,c,p);c+=hz;c*=mix(DK,1.,smoothstep(0.,1.,W));c=lover(c,d);c=c/(1.+c*.1);c/=max(1.,max(c.r,max(c.g,c.b)));/* keep the lime hue in bright spots */c=max(c,vec3(AMB));O=vec4(c+(hs(gl_FragCoord.xy+fract(T)*61.)-.5)*.005,1.);}`;
const DEF={DK:'.78',LN:'3.4',FS:'9.',FG:'.06',HR:'1.15',HZ:'.2',BACK:'.012',AMB:'.039,.039,.043'};
const cl=v=>Math.max(0,Math.min(1,v)),sm=v=>(v=cl(v),v*v*(3-2*v)),mix=(a,b,k)=>a+(b-a)*k;
/* camera that puts a target of half size hw,hh at (cx,cy) of the frame, filling fw,fh of it */
function fit(o,as){const F=o.F||.4,d=Math.max(o.hw/(F*as*o.fw),o.hh/(F*(o.fh||9))),b=o.look??o.yaw??0,e=o.eye??o.c[1];return[o.c[0]-Math.sin(b)*d,e,o.c[2]+Math.cos(b)*d,b,F,-(o.cx||0)*as,(o.c[1]-e)/(d*F)-(o.cy||0)]}
const HERO=m=>m?{fw:.94,fh:.5,cy:.4}:{fw:.9,fh:.5,cy:.36},STOP=(m,s='L')=>m?{fw:.92,fh:.5,cy:.42}:s=='B'?{fw:.6,fh:.6,cy:.26}:{fw:.56,fh:.66,cx:s=='R'?-.35:.38};
/* a film, or three vertical films, at the same place */
function put(k,x,y,z,a,hw,hh,g=1){const u=FILMS[k];if(u.length<2)return[[x,y,z,a,hw,hh,u[0],g]];const w=Math.min(hw*.312,hh*.5625),s=w*2+hw*.064;return u.map((id,j)=>[x+(j-1)*s*Math.cos(a),y,z+(j-1)*s*Math.sin(a),a,w,hh,id,g])}
