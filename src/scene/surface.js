export const vertex = `#version 300 es
precision highp float;
in vec3 position;
out vec2 uvScreen;
void main(){uvScreen=position.xy;gl_Position=vec4(position.xy,0.,1.);}`

export const fragment = `#version 300 es
precision highp float;
in vec2 uvScreen;
out vec4 outputColor;
uniform vec3 ink, sky;
uniform float orbit,awakening,teamPhase, spotlight, side;
vec3 pigment;
int bodyKind;
float morph;
float member;
float faceBlink;
vec2 leftOffset,midOffset,rightOffset;
float neck;
vec2 lensCenter;
float lensScale;
uniform sampler2D backdrop;
uniform vec2 cursor, grab, pull, follow;
uniform float clockTime, squeeze, wave, melt, sway, lift, blink, flap;
uniform float gloss, transmission, ior, lightPower;
uniform int form, dropCount;
uniform vec3 bead;
mat2 rot(float r){float s=sin(r),c=cos(r);return mat2(c,s,-s,c);}
float cap(vec3 p,vec3 a,vec3 b,float r){
 vec3 v=b-a;
 return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.))-r;
}
float block(vec3 p,vec3 b,float r){
 vec3 q=abs(p)-b;
 return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;
}
float blend(float a,float b,float k){
 float h=max(k-abs(a-b),0.)/k;
 return min(a,b)-h*h*k*.25;
}
float ring(vec3 p){return length(vec2(length(p.xy)-.495,p.z))-.188;}
float shape(vec3 p){
 if(bodyKind==0){
   float d=cap(p,vec3(0,-.712,0),vec3(0,.712,0),.265);
   float left=cap(p,vec3(-.637,-.368,-.04),vec3(.637,.368,.04),.268);
   float right=cap(p,vec3(-.637,.368,.042),vec3(.637,-.368,-.042),.268);
   return blend(d,blend(left,right,.188),.2);
 }
 if(bodyKind==1){
   float d=cap(p,vec3(-.18,-.6,.04),vec3(.18,.6,.04),.135);
   d=blend(d,length(p-vec3(0.,.035,.112))-.242,.11);
   p.xy=abs(p.xy);
   return min(d,cap(p,vec3(.89,0,0),vec3(.51,.39,0),.148));
 }
 if(bodyKind==2){
   p.x=abs(p.x);
   return blend(block(p-vec3(0,.105,0),vec3(.456,.08,.052),.296),
     cap(p,vec3(.53,.15,0),vec3(.74,-.337,.015),.272),.18);
 }
 if(bodyKind==3){
   vec3 q=p;q.xy=rot(.7854)*p.xy;
   float d=block(q,vec3(.57,.57,.103),.157);
   float seam=abs(q.x-.155*sin(q.y*6.));
   float crossSeam=abs(q.y+.148*sin(q.x*6.));
   float tile=-blend(-d,min(seam,crossSeam)-.018,.14);
   return blend(tile,block(p-vec3(0.,0.,.204),vec3(.112,.042,.012),.145),.075);
 }
 if(bodyKind==4){
    vec3 q=p;q.x+=.312;q.yz=rot(.91)*q.yz;
    p.x-=.312;p.yz=rot(-.91)*p.yz;
    return blend(min(ring(q),ring(p)),length(p-vec3(.312,0.,.115))-.25,.09);
 }
 if(bodyKind==8){
   float base=block(p+vec3(0,.1,0),vec3(.685,.345,.033),.192);
   float strap=abs(length(vec2(p.x,p.y-.38))-.32)-.091;
   return blend(base,length(vec2(max(0.,strap),p.z))-.062,.064);
 }
 if(bodyKind==9){
   p.x*=.94;p.xz*=1.+.22*p.y;
   return blend(length(p)-.725,block(p+vec3(0.,.45,0.),vec3(.54,.02,.18),.217),.16);
 }
 if(bodyKind==11){
   float d=block(p,vec3(.11,.28,.08),.20);
   p.x=abs(p.x);
   return blend(d,block(p-vec3(.587,-.16,.0),vec3(.057,.144,.052),.181),.12);
 }
 if(bodyKind==10){
   float d=length(p)-.375;
   for(int i=0;i<3;i++){
     vec3 q=p;q.xy=rot(float(i)*1.0472+.33)*q.xy;
     q.yz=rot(1.09)*q.yz;
     d=blend(d,length(vec2(length(q.xy)-.78,q.z))-.095,.055);
   }
   return d;
 }
 if(bodyKind==6){
   // A curved open book, with a soft cover wrapping the page block.
   p.x=abs(p.x);
   p.y-=.14*sin(p.x*3.1);
   p.z-=.09*sin(p.x*3.65);
   float cover=block(p-vec3(.445,-.09,-.135),vec3(.35,.52,.025),.113);
   float pages=block(p-vec3(.406,-.03,.062),vec3(.268,.415,.04),.132);
   return blend(cover,pages,.048);
 }
 if(bodyKind==7){
   vec2 rim=vec2(length(p.xy)-.695,p.z);
   vec2 core=vec2(length(p.xy)-.64,abs(p.z)-.04-.092*(1.-dot(p.xy,p.xy)*1.8));
   return blend(length(rim)-.164,length(max(core,0.))-.092,.082);
 }
 vec3 q=p-vec3(0,.43,.193);
 q.yz=rot(-flap*2.68)*q.yz;
 float lid=max(block(q+vec3(0,.29,0),vec3(.823,.24,.01),.065),abs(q.x)*.62-q.y-.615);
 return min(block(p,vec3(.79,.384,.072),.133),lid);
}
vec3 local(vec3 p){
 p.y-=lift;
 float strain=sin(smoothstep(.015,.49,teamPhase)*3.14159);
 vec2 axis=vec2(cos(orbit),-sin(orbit));
 p.xy-=axis*(dot(p.xy,axis)*.33+.065*side)*strain;
 p.xy+=(p.xy-axis*dot(p.xy,axis))*.20*strain;
 vec2 tug=pull*(1.-smoothstep(.06,.3,teamPhase));
 vec2 delta=p.xy-grab-tug;
 float w=exp(-dot(delta,delta)/(.167+.74*dot(tug,tug)));
 p.xy-=tug*w;
 float contact=exp(-dot(delta,delta)*12.);
 p.z+=squeeze*(contact*.196-.035);
 p.xy-=delta*contact*.18*squeeze;
 p.xy*=1.-.025*squeeze;
 p.xy*=1.+.048*wave*sin(13.*length(delta)-clockTime*21.);
 float pose=(bodyKind==0 ? .145 : bodyKind==4 ? -.48 : 0.)*(1.-morph);
 p.xy=rot(pose+sway+.043*sin(clockTime*.89))*p.xy;
 p.xz=rot(.115-.23*cursor.x+.07*sin(clockTime*.54))*p.xz;
 p.yz=rot(.07+.2*cursor.y)*p.yz;
 p.y*=1.+.023*sin(clockTime*1.87)+.16*wave;
 p.x*=1.-.11*wave;
 return p;
}
float field(vec3 p){
 vec3 q=local(p);
 if(neck>.001){
   float mid=length(q-vec3(midOffset,0.))-.46;
   float left=length(q-vec3(leftOffset,0.))-.46;
   float right=length(q-vec3(rightOffset,0.))-.46;
   return blend(mid,blend(left,right,neck),neck);
 }
 float d=mix(shape(q),length(q)-mix(.64,.46,smoothstep(.03,.30,teamPhase)),morph);
 if(bodyKind==2&&morph<.38){
   vec3 a=q-vec3(-.478,.084,.352);
   float plusKey=min(block(a,vec3(.116,.009,.008),.045),block(a,vec3(.009,.116,.008),.045));
   vec3 b=q-vec3(.487,.094,.35); b.xy=rot(-.5)*b.xy;b.x=abs(b.x)-.1;
   d=min(d,min(plusKey,length(b)-.079)+morph*.57);
 }
 return d;
}
vec3 normalAt(vec3 p){
 vec2 e=vec2(.0025,-.0025);
 return normalize(e.xyy*field(p+e.xyy)+e.yyx*field(p+e.yyx)+e.yxy*field(p+e.yxy)+e.xxx*field(p+e.xxx));
}
float card(vec2 p,vec2 size,float radius,float blur){
 vec2 q=abs(p)-size;
 return 1.-smoothstep(radius,radius+blur,length(max(q,0.))+min(max(q.x,q.y),0.));
}
float studio(vec3 r){
 float blur=.008+gloss*.36;
 vec2 q=rot(-.43)*(r.xy-vec2(-.44,.63));
 q.y+=.38*q.x*q.x;
 float key=card(q,vec2(.26,.061),.053,blur);
 float cut=card(q+vec2(.005,.148),vec2(.158,.001),.013,blur*.68);
 vec2 s=rot(.24)*(r.xy-vec2(.81,.2));
 s.x+=.4*s.y*s.y;
 float edge=card(s,vec2(.008,.245),.031,blur*.87);
 float band=card(rot(-.15)*(r.xy-vec2(-.03,-.82)),vec2(.33,.009),.032,blur*2.);
 float front=(key*.93+edge*.76+band*.29+cut*.36)*smoothstep(-.04,.52,r.z);
 float rear=pow(max(0.,dot(r,normalize(vec3(-.71,.44,-.67)))),37.)*.88;
 rear+=pow(max(0.,dot(r,normalize(vec3(.44,.72,-.55)))),22.)*.61;
 return front+rear;
}
vec3 jelly(vec3 p,vec3 n,float thickness){
 vec3 v=vec3(0,0,1);
 vec3 r=reflect(-v,n);
 float facing=clamp(n.z,0.,1.);
 float fresnel=.028+.972*pow(1.-facing,4.1);
 vec3 t=refract(-v,n,1./ior);
 vec3 exitPoint=p+t*thickness;
 // Trace through the body to the lettering and separate the outer wavelengths.
 vec2 uv=.5+(lensCenter+lensScale*(exitPoint.xy+t.xy*.31))/3.04;
 vec2 fringe=t.xy*.0043;
 vec3 letters=vec3(texture(backdrop,uv-fringe).a,texture(backdrop,uv).a,texture(backdrop,uv+fringe).a);
 vec3 behind=mix(sky,vec3(1.),.075+letters*.925);
 vec3 absorption=-log(max(pigment,vec3(.04)))*1.94+vec3(.047);
 vec3 transmitted=behind*exp(-absorption*(.04+thickness*.9));
 float key=clamp(dot(n,normalize(vec3(-.53,.84,.41)))*.5+.5,0.,1.);
 float pool=smoothstep(.14,.88,-n.y);
 float inner=pow(max(0.,dot(t,normalize(vec3(.32,.46,-.84)))),12.);
 float collar=pow(1.-abs(facing-.36),8.);
 vec3 haze=pigment*(.32+.49*key)+.07*sky;
 vec3 col=mix(haze,transmitted,.81*transmission);
 col+=pigment*(.13+.12*inner)+sky*(.035+.16*pool+.13*inner)*transmission;
 col*=1.-.27*collar;
 float rim=pow(1.-facing,2.6);
 col+=sky*rim*.34+vec3(.19,.19,.22)*pow(key,7.);
 float rimLine=pow(max(0.,1.-abs(facing-.23)),26.);
 col+=vec3(.47,.41,.58)*rimLine*(.22+.6*key);
 col+=vec3(.23,.18,.27)*pow(max(0.,dot(r,normalize(vec3(-.38,.66,.68)))),6.);
 float quiet=1.;
 if(bodyKind!=5)quiet=.2+.8*smoothstep(.15,.32,length(p.xy-vec2(0.,lift+.035)));
 col=mix(col,vec3(.98,.955,1.),min(.96,studio(r)*lightPower*quiet+fresnel*.77));
 return col;
}
float bubbles(vec2 coord,float density){
 vec2 cell=floor(coord*density);
 vec2 rnd=fract(sin(vec2(dot(cell,vec2(7.2,98.6)),dot(cell,vec2(11.4,53.2)))+2.)*2372.53);
 vec2 b=(fract(coord*density)-.21-.58*rnd)/(.021+.104*rnd.x);
 float radius=length(b);
 float rim=smoothstep(.44,.87,radius)*(1.-smoothstep(.83,1.12,radius));
 return step(.58,rnd.y)*(.39*rim+.76*(1.-smoothstep(.07,.43,length(b-vec2(-.29,.33))))-.11*(1.-smoothstep(.32,.68,radius)));
}
void main(){
 vec2 screen=uvScreen*1.52;
 vec2 uv=screen;
 bodyKind=form;
 member=0.;
 pigment=ink;
 morph=max(melt,smoothstep(0.,.30,teamPhase));
 faceBlink=blink;
 lensCenter=vec2(0.);lensScale=1.;
 neck=0.;leftOffset=midOffset=rightOffset=vec2(0.);
 // One volume contracts to a pearl, divides, and inflates into three
 // separately shaded distance fields. Reverse the same path to rejoin.
 if(teamPhase>.30){
    float spread=smoothstep(.30,.73,teamPhase);
    uv=rot(orbit)*uv;
    float grow=smoothstep(.67,1.,teamPhase);
    float gap=.86*spread;
    uv.x-=side*.26*sin(spread*3.14159);
    member=abs(uv.x)<gap*.5 ? 0. : sign(uv.x);
    float focus=1.-step(.4,abs(member-spotlight));
    float bounce=sin(3.14159*grow);
    float drift=(.037+.02*member)*sin(clockTime*(2.2+member*.63)+member*2.15);
    vec2 center=vec2(member*gap,(.09+.18*(1.-abs(member))+drift+focus*.085*grow)*spread+.095*bounce);
    float radius=mix(1.,.395,spread)+.035*bounce+.034*focus*grow;
    neck=.24*smoothstep(.01,.32,spread)*(1.-smoothstep(.64,.90,spread));
    if(neck>.001){
      leftOffset=(vec2(-gap,(.09+.041*sin(clockTime*1.79-2.15))*spread)-center)/radius;
      midOffset=(vec2(0.,(.27+.041*sin(clockTime*1.79))*spread)-center)/radius;
      rightOffset=(vec2(gap,(.09+.041*sin(clockTime*1.79+2.15))*spread)-center)/radius;
    }
    lensCenter=center;lensScale=radius;
    uv=rot(-orbit)*(uv-center)/radius;
    bodyKind=member<-.5?3:(member>.5?2:1);
    faceBlink=1.;
    pigment=mix(ink,member<-.5 ? vec3(1.,.37,.07) : (member>.5 ? vec3(.99,.52,.034) : vec3(.015,.66,.5)),spread);
    morph=1.-grow;
    faceBlink=min(1.,abs(mod(clockTime+.72*member+5.,4.7)-2.)*13.);
 }
 vec3 p=vec3(uv,1.24);
 bool hit=false;
 if(abs(uv.x)<1.23+abs(pull.x)&&abs(uv.y-lift)<1.25+abs(pull.y)){
   for(int i=0;i<60;i++){
     float d=field(p);
     if(d<.0019){hit=true;break;}
     p.z-=d*(.79-.26*length(pull));
     if(p.z< -1.18)break;
   }
 }
 vec4 finalPixel=vec4(0.);
 if(hit){
   vec3 n=normalAt(p);
   vec3 ray=refract(vec3(0,0,-1),n,1./ior);
   float thickness=.035;
   for(int i=0;i<7;i++){
     float d=field(p+ray*thickness);
     if(d>0.)break;
     thickness+=max(.01,-d*.95);
   }
   vec3 color=jelly(p,n,clamp(thickness,.03,1.));
   vec3 q=local(p);
   vec2 air=q.xy+vec2(0.,.015*sin(clockTime*.63));
   color+=bubbles(air+ray.xy*.117,7.2)*.83;
   color+=bubbles(air+ray.xy*.28+vec2(.6),11.)*.48*smoothstep(.14,.42,thickness);
   color+=bubbles(air-ray.xy*.15+vec2(.002*clockTime,.009*clockTime),23.)*.20*smoothstep(.35,.72,thickness);
   if(bodyKind!=5&&morph<.98){
     vec2 face=p.xy-vec2(0.,lift)-pull*exp(-dot(grab,grab)*3.65)*.67;
     float tilt=bodyKind==0 ? .145 : (bodyKind==4 ? -.48 : 0.);
     face=rot(tilt+sway+.043*sin(clockTime*.89))*face;
     vec2 eye=face-vec2(.052*cursor.x-.026,.035+.046*cursor.y);
     eye.x-=sign(eye.x)*(bodyKind>=6 ? .185 : bodyKind==0 ? .153 : .104);
     if(bodyKind>=6)eye/=1.14;
     else if(bodyKind==0)eye/=1.14;
     else if(bodyKind==3)eye/=.92;
     else eye/=.78;
     eye.x/=1.+.065*length(pull);
     eye.y/=max(.07,faceBlink);
     eye/=max(.001,awakening);
     float mask=length(eye*vec2(1.,.625));
     vec3 pupil=mix(vec3(.066,.022,.16),vec3(.24,.066,.48),smoothstep(-.01,.067,-eye.y)*.5);
     pupil+=.91*(1.-smoothstep(.014,.021,length(eye-vec2(-.019,.042))));
     pupil+=.38*(1.-smoothstep(.003,.009,length(eye-vec2(.011,.012))));
     color=mix(color,pupil,(1.-smoothstep(.062,.068,mask))*(1.-smoothstep(.47,.99,morph)));
   }
   if(bodyKind==7&&length(q.xy)>.55)color=mix(color,vec3(1.,.86,.37),.19);
   if(bodyKind==6&&q.z>.018)color=mix(color,vec3(.64,1.,.92),.15);
   if(bodyKind==2&&q.z>.366&&abs(q.x)>.25)color=mix(color,sky,.5);
   finalPixel=vec4(color,1.);
 }
 uv=screen;
 for(int i=0;i<7;i++){
   if(i>=dropCount&&i!=6)continue;
   float j=float(i);
   float a=j*2.39+.47+float(form)*.32+.083*sin(clockTime*.57+j);
   vec2 center=vec2(cos(a),sin(a))*(1.17+.09*sin(j*8.+clockTime))*(1.-morph*.76)+follow*.16;
   float rad=(.047+.07*(.5+.5*cos(j*2.4)))*(1.-morph);
   if(i==6){center=bead.xy;rad=bead.z;}
   rad*=1.-smoothstep(.0,.32,teamPhase);
   if(rad<=0.)continue;
   vec2 b=(uv-center)/rad;
   if(dot(b,b)<1.){
     vec3 n=vec3(b,sqrt(1.-dot(b,b)));
     finalPixel=vec4(jelly(vec3(center,0.)+n*rad,n,rad*3.),1.);
   }
 }
 outputColor=finalPixel;
}`
