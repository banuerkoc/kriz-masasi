// Kriz Masası sahneleri: ekran kartında çalışan ışık izleyici (SC = sahne numarası)
#include <metal_stdlib>
using namespace metal;
struct U{float4 ro,ta;float fov,foc,ap,fog;uint W,H,frame,spp,y0,p0,p1,p2;};
struct M{float3 kd,f0,em;float r;bool metal;};
struct L{float3 c,u,v,e;};
typedef thread uint& R;
inline float rnd(R s){s=s*747796405u+2891336453u;uint w=((s>>((s>>28)+4u))^s)*277803737u;return float((w>>22)^w)*2.3283064e-10f;}
inline float h1(float3 p){p=fract(p*float3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
inline float ns(float3 p){float3 i=floor(p),f=fract(p);f=f*f*(3-2*f);
 return mix(mix(mix(h1(i),h1(i+float3(1,0,0)),f.x),mix(h1(i+float3(0,1,0)),h1(i+float3(1,1,0)),f.x),f.y),mix(mix(h1(i+float3(0,0,1)),h1(i+float3(1,0,1)),f.x),mix(h1(i+float3(0,1,1)),h1(i+1),f.x),f.y),f.z);}
inline float fbm(float3 p){float s=0,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
inline float2x2 rot(float a){float c=cos(a),s=sin(a);return float2x2(c,-s,s,c);}
inline float box(float3 p,float3 b,float r){float3 q=abs(p)-b+r;return length(max(q,0))+min(max(q.x,max(q.y,q.z)),0.f)-r;}
inline float cyl(float3 p,float rr,float h,float r){float2 d=float2(length(p.xz)-rr+r,abs(p.y)-h+r);return min(max(d.x,d.y),0.f)+length(max(d,0))-r;}
inline float cap(float3 p,float3 a,float3 b,float r){float3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.f,1.f))-r;}
inline float ell(float3 p,float3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1)/max(b,1e-5f);}
inline float tor(float3 p,float R_,float r){return length(float2(length(p.xy)-R_,p.z))-r;}
inline float smn(float a,float b,float k){float h=max(k-abs(a-b),0.f)/k;return min(a,b)-h*h*k*.25f;}
inline float smx(float a,float b,float k){return -smn(-a,-b,k);}
inline float2 un(float2 a,float2 b){return a.x<b.x?a:b;}
inline void add(thread float2&r,float d,float m){if(d<r.x)r=float2(d,m);}
#define PI 3.14159265f

// ------------------------------------------------------------------ sahneler
#if SC==1 // baret
inline float3 hl(float3 p){p-=float3(-.35,.50,.2);p.xz=rot(-.70)*p.xz;p.xy=rot(.26)*p.xy;p.yz=rot(.10)*p.yz;return p;}
inline float kaya(float3 p,float3 c,float s){float3 q=p-c;q.xz=rot(c.x*3)*q.xz;q.xy=rot(c.z*2)*q.xy;return box(q,float3(s,s*.6,s*.8),s*.12)-ns(p*9)*s*.18;}
float2 map(float3 p){float2 r=float2(p.y+.012*fbm(p*float3(.8,0,.8)),0);
 float3 q=hl(p);float b=length(q-float3(0,.3,0))-2.4;
 if(b>.4)add(r,b,1);else{
  float3 e=q;float sirt=.06*smoothstep(.17f,.12f,abs(e.x))+.035*smoothstep(.075f,.04f,abs(abs(e.x)-.44));sirt*=smoothstep(.15f,.5f,e.y);
  float d=ell(e,float3(1.22,1.12,1.5))-sirt;float shell=max(abs(d+.03)-.035,-e.y+.02);
  float2 br=float2(length(float2(e.x/1.0,(e.z-.12)/1.24)),0);float rim=length(float2(max(br.x-1.42,0.f),max(abs(e.y-.03-.05*smoothstep(1.2f,1.9f,e.z)*-1)-.018,0.f)))-.022;rim=max(rim,-(ell(e*float3(1,0,1),float3(1.17,1,1.45))));
  add(r,min(shell,rim)*.8,1);
  float ic=max(abs(ell(e,float3(1.02,.9,1.28)))-.03,abs(e.y-.16)-.09);add(r,ic*.7,2);
  add(r,max(abs(ell(e,float3(1.05,.95,1.32)))-.02,min(abs(e.x)-.09,abs(e.z)-.09))*.7,2);}
 add(r,kaya(p,float3(1.05,.12,.75),.34),3);
 // çevredeki kırıntılar
 float2 g=floor(p.xz/1.1);if(p.y<.6)for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float2 c=g+float2(i,j);float k=h1(float3(c,3));if(k>.52){float2 o=(c+.5+.35*(float2(h1(float3(c,7)),h1(float3(c,9)))-.5)*2)*1.1;if(length(o-float2(-.3,.2))>2.5)add(r,kaya(p,float3(o.x,.03,o.y),.035+.11*pow(h1(float3(c,5)),3.f)),3);}}
 // tepe lambası
 float3 t=p-float3(3.9,0,-5.2);add(r,cyl(t-float3(0,.22,0),.62,.22,.06),4);add(r,max(length(t*float3(1,.82,1)-float3(0,.36,0))-.52,-t.y+.4),5);
 // arka plan: borular ve duvar
 add(r,p.z+13,6);for(int i=0;i<3;i++){add(r,length(p.yz-float2(4.2+i*1.5,-11.6))-.42,4);}
 float x=p.x+6.5-5.2*clamp(round((p.x+6.5)/5.2),0.f,3.f);add(r,length(float2(x,p.z+11.2))-.5,4);
 float wx=p.x+4-3.1*clamp(round((p.x+4)/3.1),-2.f,3.f);add(r,box(float3(wx,p.y-9.2,p.z+12.9),float3(.62,2.3,.12),.02),7);
 return r;}
constant int NL=3;constant L lt[NL]={{float3(-6,8,3.5),float3(1.6,0,2.4),float3(1.1,2.2,-.7),float3(8.4,8.8,9.4)},{float3(5.5,7,-7),float3(2.6,0,1.0),float3(-.6,1.4,1.6),float3(4.6,4.9,5.4)},{float3(3.9,.95,-4.55),float3(.3,0,0),float3(0,.3,0),float3(95,13,6)}};
void mat(float2 h,float3 p,thread float3&n,thread M&m,texture2d<float> tx){int i=h.y;
 if(i==0){float w=smoothstep(.40f,.58f,fbm(p*float3(.42,0,.42)+3));float f=fbm(p*float3(3,0,3));m.kd=mix(float3(.030,.031,.034),float3(.080,.082,.086),f)*mix(.35f,1.f,w);m.r=mix(.05f,.55f,w);m.f0=.04;n=normalize(n+float3(ns(p*float3(26,1,26))-.5,0,ns(p*float3(26,1,26)+9)-.5)*mix(.012f,.35f,w));}
 else if(i==1){float3 q=hl(p);float s=smoothstep(.60f,.72f,fbm(q*3.1))*.75+smoothstep(.62f,.66f,ns(q*float3(5,60,5)))*.35;float3 ic=-q;bool in=ell(q,float3(1.19,1.09,1.47))<-.005&&abs(q.y)>.1;m.kd=mix(float3(.82,.81,.78),float3(.16,.15,.14),clamp(s,0.f,1.f)*.8);if(in)m.kd*=.8;m.r=.22+.4*s;m.f0=.05;n=normalize(n+(float3(ns(p*40),ns(p*40+5),ns(p*40+9))-.5)*.03);}
 else if(i==2){m.kd=.035;m.r=.6;}
 else if(i==3){m.kd=float3(.12,.12,.115)*(.5+h1(floor(p*2)));m.r=.75;}
 else if(i==4){m.kd=float3(.07,.072,.077);m.r=.42;n=normalize(n+(float3(ns(p*7),ns(p*7+3),ns(p*7+5))-.5)*.12);}
 else if(i==5){m.kd=float3(.5,.02,.01);m.em=float3(26,2.6,.8);m.r=.2;}
 else if(i==7){m.em=float3(3.4,3.5,3.8)*(.55+.45*ns(p*1.7));m.kd=.1;}
 else{m.kd=float3(.072,.074,.080)*(.5+.7*fbm(p*.8));m.kd*=.75+.25*smoothstep(.0f,.06f,abs(fract(p.x*.8)-.5));m.r=.7;}}
#elif SC==2 // telefon
inline float3 ph(float3 p){p-=float3(-.1,1.66,0);p.xz=rot(.30)*p.xz;p.yz=rot(-.17)*p.yz;return p;}
float2 map(float3 p){float2 r=float2(p.y,0);
 float3 q=ph(p);add(r,box(q,float3(.80,1.66,.075),.07),q.z>.0665&&box(float3(q.xy,0),float3(.755,1.615,1),.12)<0?1:2);
 add(r,box(q-float3(.81,.5,0),float3(.012,.2,.025),.01),2);
 float3 s=p-float3(-.12,0,-.62);s.xz=rot(.30)*s.xz;add(r,max(box(s-float3(0,.42,0),float3(.3,.42,.03),.02),-1.f),3);add(r,box(s-float3(0,.04,.35),float3(.42,.04,.55),.03),3);
 float3 c=p-float3(-2.35,0,-1.1);float dd=length(c.xz);float cu=max(abs(dd-.5-.04*c.y)-.028,abs(c.y-.55)-.53);cu=smn(cu,cyl(c-float3(0,.07,0),.5,.05,.03),.05);float3 hc=c-float3(-.72*.8,.56,.36);hc.xz=rot(-.55)*hc.xz;cu=smn(cu,max(tor(hc,.24,.05),length(c.xz)<.5?1.f:-1.f),.05);add(r,cu*.9,4);add(r,cyl(c-float3(0,.9,0),.5,.012,.005),5);
 float3 k=p-float3(2.05,.0,-.35);k.xz=rot(-.42)*k.xz;add(r,box(k-float3(0,.09,0),float3(.85,.08,1.15),.03),6);add(r,box(k-float3(.02,.175,0),float3(.86,.012,1.16),.01),7);add(r,cap(k,float3(-.4,.245,.75),float3(.42,.245,-.55),.055),8);
 // şehir ışıkları
 if(p.z<-14){float3 g=floor(p/float3(1.25,1.15,3));for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float3 q2=float3(g.x+i,g.y+j,g.z);if(q2.z<-6||q2.z>-6)continue;}}
 float2 g=float2(1.32,1.18);float2 id=round(p.xy/g);float d=1e9;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float2 c2=id+float2(i,j);if(c2.y<1||c2.y>9||abs(c2.x)>15)continue;float bh=2.5+6.5*ns(float3(c2.x*.55,1,4));if(c2.y>bh||h1(float3(c2,2))<.38)continue;d=min(d,length(p-float3(c2*g+(float2(h1(float3(c2,4)),h1(float3(c2,6)))-.5)*.8,-19))-(.05+.07*h1(float3(c2,8))));}
 if(p.z<-16)add(r,min(d,3.f),9);else add(r,-16-p.z<0?p.z+16.2:1e9,9);
 add(r,p.z+24,10);return r;}
constant int NL=3;constant L lt[NL]={{float3(-6,6.5,2.5),float3(1.1,0,1.9),float3(.9,1.6,-.6),float3(5.0,5.3,5.8)},{float3(5.6,4.6,-3.5),float3(.6,0,1.3),float3(-.6,1.5,.3),float3(15,1.3,1.1)},{float3(0,9,-9),float3(5,0,0),float3(0,.8,1.2),float3(1.7,1.8,2.0)}};
void mat(float2 h,float3 p,thread float3&n,thread M&m,texture2d<float> tx){constexpr sampler s(filter::linear,address::clamp_to_edge);int i=h.y;
 if(i==0){float w=fbm(float3(p.x*.22,3,p.z*2.1));float g=.5+.5*sin(w*34+p.z*1.8);float f=ns(float3(p.x*2.4,2,p.z*70));m.kd=mix(float3(.022,.014,.010),float3(.105,.060,.036),clamp(.15+.55*g*w*1.5+.3*(f-.4),0.f,1.f));m.r=.20+.16*f;m.f0=.045;n=normalize(n+float3(0,0,(f-.5)*.05));}
 else if(i==1){float3 q=ph(p);float2 uv=float2(q.x/1.51+.5,.5-q.y/3.23);float3 c=pow(tx.sample(s,uv,level(0)).rgb,2.2);m.em=c*2.1;m.kd=.004;m.r=.05;m.f0=.04;}
 else if(i==2){m.metal=true;m.f0=float3(.32,.35,.37);m.r=.24;}
 else if(i==3){m.metal=true;m.f0=float3(.55,.56,.57);m.r=.34;}
 else if(i==4){m.kd=float3(.62,.63,.61);m.r=.16;m.f0=.045;n=normalize(n+(float3(ns(p*8),ns(p*8+3),ns(p*8+5))-.5)*.03);}
 else if(i==5){m.kd=float3(.03,.012,.005);m.r=.06;}
 else if(i==6){m.kd=float3(.72,.70,.64)*(.75+.25*step(.5f,fract(p.y*46)));m.r=.8;}
 else if(i==7){m.kd=float3(.42,.012,.022);m.r=.5;n=normalize(n+(float3(ns(p*46),0,ns(p*46+5))-.5)*.16);}
 else if(i==8){m.metal=true;m.f0=float3(.72,.56,.36);m.r=.2;}
 else if(i==9){float2 g=float2(1.32,1.18);float2 id=round(p.xy/g);float k=h1(float3(id,11));m.em=(k<.45?float3(10,.7,.5):k<.6?float3(8,4.4,2.0):float3(7,7.2,7.8))*(.8+2.6*h1(float3(id,12)));m.kd=0;}
 else{m.kd=.006;m.em=float3(.016,.017,.021)*(1.3-p.y*.05);m.r=1;}}
#elif SC==3 // dağılan yüz
inline float bas(float3 p){float ax=abs(p.x);float3 q=float3(ax,p.yz);
 float d=ell(p-float3(0,.62,-.16),float3(.80,.86,.98));                 // kafatası
 d=smn(d,ell(p-float3(0,-.12,.20),float3(.60,.86,.70)),.36);            // yüz
 d=smn(d,ell(p-float3(0,-.80,.42),float3(.27,.20,.26)),.24);            // çene
 d=smn(d,ell(q-float3(.40,-.02,.48),float3(.22,.17,.22)),.26);          // elmacık
 d=smn(d,cap(q,float3(.10,.40,.80),float3(.40,.38,.62),.075),.20);      // kaş
 d=smx(d,-ell(q-float3(.285,.215,.93),float3(.20,.125,.20)),.13);       // göz çukuru
 d=smn(d,ell(q-float3(.285,.20,.66),float3(.165,.105,.13)),.05);        // göz kapağı
 d=smn(d,cap(p,float3(0,.30,.80),float3(0,-.10,1.03),.062),.13);        // burun sırtı
 d=smn(d,ell(p-float3(0,-.14,1.00),float3(.105,.085,.115)),.09);d=smn(d,ell(q-float3(.10,-.165,.92),float3(.065,.06,.085)),.05);
 d=smn(d,ell(p-float3(0,-.415,.815),float3(.215,.052,.105)),.055);d=smn(d,ell(p-float3(0,-.515,.79),float3(.185,.062,.105)),.05);
 d=smx(d,-cap(q,float3(0,-.463,.945),float3(.19,-.455,.80),.012),.03);
 d=smn(d,cap(p,float3(0,-1.0,-.18),float3(0,-2.3,-.32),.44),.22);       // boyun
 float3 e=q-float3(.79,.10,-.12);e.xz=rot(.35)*e.xz;d=smn(d,max(ell(e,float3(.075,.25,.155)),-ell(e-float3(.06,.02,.02),float3(.05,.15,.085))),.05);
 d=smn(d,ell(p-float3(0,-2.75,-.36),float3(1.65,.56,.62)),.42);         // omuz
 return d;}
inline float3 hd(float3 p){p-=float3(-.35,3.05,0);p.xz=rot(-.42)*p.xz;return p;}
float2 map(float3 p){float2 r=float2(p.y,0);
 float3 q=hd(p);float b=length(q-float3(0,-.8,0))-3.4;
 if(b>.5)add(r,b,1);else{
  float cut=q.x-.10-.10*sin(q.y*3)-.05*sin(q.y*9);float d=bas(q);add(r,max(d,cut)*.72,1);
  if(q.x>-.5){float S=.155;float3 id=floor(q/S);float dv=1e9;for(int a=-1;a<2;a++)for(int c=-1;c<2;c++)for(int e=-1;e<2;e++){float3 g=id+float3(a,c,e);float3 k=(g+.5)*S;float u=h1(g+31);float yay=smoothstep(.0f,2.0f,k.x);
    float3 kaynak=k-float3(yay*(.55+1.0*u),yay*(u-.35)*.8,yay*(h1(g+7)-.4)*.5);if(kaynak.x<-.02)continue;float ic=bas(kaynak);float sil=smoothstep(.15f,2.3f,k.x);if(abs(ic)>.12||u<sil*.93)continue;float s=S*.5*(1-.55*sil);
    float3 w=q-k;float a1=yay*2.4*(h1(g+3)-.5);w.xy=rot(a1)*w.xy;w.xz=rot(a1*1.3)*w.xz;dv=min(dv,box(w,float3(s*.94),.012));}
   add(r,min(dv,.11f+.0f),dv<.11f?2:20);}}
 // mikrofonlar
 for(int i=0;i<3;i++){float3 a=i==0?float3(-1.45,1.30,2.05):i==1?float3(-.35,1.12,2.35):float3(.72,1.24,2.1);float3 c=a+(i==0?float3(-.9,-1.5,1.3):i==1?float3(-.1,-1.5,1.4):float3(.75,-1.5,1.3));float3 y=normalize(c-a);
  add(r,length(p-a-y*clamp(dot(p-a,y),0.f,.22f))-(i==1?.21:.19)-.012*ns(p*42),3);add(r,cap(p,a+y*.36,a+y*.95,.095),4);add(r,abs(dot(p-a,y)-.44)-.035<0?length((p-a)-y*dot(p-a,y))-.12:1e9,5);add(r,cap(p,a+y*.9,a+y*4,.03),4);}
 add(r,p.z+7,6);return r;}
constant int NL=4;constant L lt[NL]={{float3(-5.2,6.4,3.8),float3(1.0,0,1.4),float3(.8,1.5,-.6),float3(13,13.4,14)},{float3(5.4,4.6,-2.2),float3(.5,0,1.3),float3(-.3,2.4,.1),float3(18,1.3,1.1)},{float3(-4.6,4,-3.6),float3(.5,0,-.9),float3(0,2.2,0),float3(9,9.3,9.9)},{float3(1.2,3.6,-6.85),float3(3.1,0,0),float3(0,1.85,0),float3(.95,.045,.05)}};
void mat(float2 h,float3 p,thread float3&n,thread M&m,texture2d<float> tx){int i=h.y;
 if(i==0){m.kd=.018;m.r=.12;}
 else if(i==1){m.kd=float3(.68,.665,.64)*(.93+.1*fbm(p*7));m.r=.36;m.f0=.04;n=normalize(n+(float3(ns(p*90),ns(p*90+3),ns(p*90+5))-.5)*.05);}
 else if(i==2||i==20){float3 q=hd(p);float k=h1(floor(q/.155)+17);m.kd=k<.72?float3(.68,.665,.64):k<.9?float3(.62,.010,.025):float3(.03);m.r=.3;if(k>.955){m.em=float3(9,.42,.36);}}
 else if(i==3){m.kd=.035;m.r=.8;n=normalize(n+(float3(ns(p*60),ns(p*60+3),ns(p*60+5))-.5)*.9);}
 else if(i==4){m.metal=true;m.f0=float3(.10,.11,.115);m.r=.3;}
 else if(i==5){m.kd=p.x<-1?float3(.6,.01,.025):p.x>.3?float3(.03):float3(.75);m.r=.35;}
 else{m.kd=.034;m.r=.8;}}
#elif SC==4 // devrilen ayran
inline float bard(float3 p,thread float&rad){float y=clamp(p.y,0.f,1.7f);rad=.52+.115*y;float d=length(p.xz)-rad;float s=max(abs(d)-.018,abs(p.y-.85)-.85)*.98;s=smn(s,cyl(p-float3(0,.03,0),.52,.03,.02),.04);float2 k=float2(length(p.xz)-.725,p.y-1.70);return min(s,length(k)-.034);}
inline float3 dv(float3 p){p-=float3(.55,.86,.5);p.xz=rot(-.52)*p.xz;p.xy=rot(1.50)*p.xy;p.y+=.9;return p;}
inline float2 ic1(float3 p,float3 c,float a){p-=c;p.xz=rot(a)*p.xz;float r;float d=bard(p,r);float f=cyl(p-float3(0,1.735,0),.755+.012*sin(atan2(p.z,p.x)*46),.010,.006)-.006*ns(p*13);return d<f?float2(d,1):float2(f,2);}
float2 map(float3 p){float2 r=float2(p.y,0);
 float3 t=p-float3(0,.12,.1);float te=box(t,float3(3.5,.11,2.35),.10);float cu=box(t-float3(0,.12,0),float3(3.30,.13,2.15),.12);add(r,smx(te,-cu,.05),3);
 r=un(r,ic1(p,float3(-1.72,.135,-.62),.4));r=un(r,ic1(p,float3(-.12,.135,-1.12),2.1));
 float3 q=dv(p);float rd;add(r,bard(q,rd),6);
 float3 w=p-float3(2.02,.17,1.12);w.xy=rot(.05)*w.xy;float wk=.10*smoothstep(.25f,.75f,w.x)*smoothstep(-.6f,.6f,w.z+.2);add(r,(cyl(w-float3(0,wk,0),.74+.01*sin(atan2(w.z,w.x)*46),.008,.005)-.006*ns(p*8))*.6,2);
 // dökülen ayran
 float3 s=p-float3(0,.135,0);float2 a=float2(.72-s.x,s.z);float b=length((a-float2(1.95,1.12))*float2(.72,1.1))-.92;b=smn(b,length((a-float2(1.05,1.55))*float2(.8,1.25))-.60,.6);b=smn(b,length(a-float2(2.75,.55))-.36,.55);b=smn(b,length(a-float2(.42,1.35))-.22,.35);b=smn(b,length(a-float2(3.05,1.45))-.15,.25);b+=.09*(fbm(float3(a*1.9,1))-.5);
 float hh=.075*(1-exp(min(b,0.f)*9));add(r,max(b,s.y-hh)*.55,4);
 float3 g=p-float3(-2.30,.17,2.0);add(r,ell(g,float3(.09,.05,.08)),4);g=p-float3(.72,.16,1.85);add(r,ell(g,float3(.11,.045,.09)),4);
 // elma
 float3 e=p-float3(2.25,.78,-1.02);float ed=length(e.xz);float al=.05*smoothstep(-.1f,-.6f,e.y);float el=length(float2(ed-.20+al,e.y*.94))-.52+al*.4;add(r,el*.85,5);float3 sp=e-float3(0,.50,0);sp.xy=rot(.25)*sp.xy;add(r,cap(sp,float3(0,-.18,0),float3(.03,.2,.02),.028),7);
 // kaşık
 float3 k=p-float3(-2.86,.17,-.25);k.xz=rot(1.45)*k.xz;float ks=smn(max(abs(ell(k-float3(-.85,.02,0),float3(.36,.10,.24)))-.012,k.y-.03),box(k-float3(.42,.035+.05*smoothstep(-.5f,1.2f,k.x),0),float3(.98,.014,.055+.035*smoothstep(.2f,1.3f,k.x)),.012),.10);add(r,ks*.8,8);
 // arkadaki sandalyeler
 for(int i=0;i<3;i++){float3 c=p-float3(-6+i*5.6,-1.2,-9.5);add(r,box(c-float3(0,3.4,0),float3(1.3,.95,.07),.06),10);add(r,cap(float3(abs(c.x),c.yz),float3(1.15,0,0),float3(1.15,4.2,0),.08),8);}
 add(r,p.z+17,11);return r;}
constant int NL=3;constant L lt[NL]={{float3(-7,7.5,-3.2),float3(.6,0,2.6),float3(1.2,2.4,0),float3(13.4,13.8,14)},{float3(5.5,8,4),float3(1.5,0,-1.4),float3(-1,1.2,-1),float3(2.2,2.5,2.4)},{float3(-1,5.6,-16.8),float3(9,0,0),float3(0,3.4,0),float3(1.7,1.7,1.7)}};
void mat(float2 h,float3 p,thread float3&n,thread M&m,texture2d<float> tx){constexpr sampler s(filter::linear,address::repeat);int i=h.y;
 if(i==0){float w=fbm(float3(p.x*.2,3,p.z*1.8));m.kd=mix(float3(.42,.29,.18),float3(.60,.45,.30),clamp(w*1.2+.25*(ns(float3(p.x*2,2,p.z*60))-.5),0.f,1.f));m.r=.34;}
 else if(i==1||i==6){float3 q=i==6?dv(p):p-(p.x<-.95?float3(-1.72,.135,-.62):float3(-.12,.135,-1.12));if(i==1)q.xz=rot(p.x<-.95?.4:2.1)*q.xz;float a=atan2(q.x,q.z)/(2*PI);bool dis=length(q.xz)>.52+.115*q.y;float3 c=pow(tx.sample(s,float2(a*2+(i==6?.62f:p.x<-.95?.30f:.75f),1-q.y/1.7),level(0)).rgb,2.2);m.kd=dis&&q.y>.03&&q.y<1.68?c*.80:float3(.80,.80,.78);m.r=.22;m.f0=.045;}
 else if(i==2){m.metal=true;m.f0=float3(.80,.81,.82);m.r=.36;n=normalize(n+(float3(fbm(p*6),0,fbm(p*6+5))-.48)*.22+float3(0,0,sin(p.x*70+p.z*22)*.035));}
 else if(i==3){m.kd=float3(.040,.041,.045);m.r=.28;n=normalize(n+(float3(ns(p*60),0,ns(p*60+5))-.5)*.06);}
 else if(i==4){m.kd=float3(.86,.86,.835);m.r=.10;m.f0=.04;}
 else if(i==5){float3 e=p-float3(2.25,.78,-1.02);float a=atan2(e.z,e.x);float f=fbm(float3(cos(a)*5,e.y*1.1,sin(a)*5));m.kd=mix(float3(.50,.022,.014),float3(.62,.36,.05),smoothstep(.50f,.72f,f)+.55*smoothstep(.28f,.46f,e.y)*step(length(e.xz),.3f));m.r=.17;}
 else if(i==7){m.kd=float3(.09,.05,.02);m.r=.7;}
 else if(i==8){m.metal=true;m.f0=float3(.74,.74,.73);m.r=.16;}
 else if(i==9){m.kd=float3(.80,.80,.78);m.r=.95;n=normalize(n+(float3(ns(p*30),0,ns(p*30+5))-.5)*.3);}
 else if(i==10){m.kd=float3(.55,.015,.03);m.r=.4;}
 else{m.kd=.50;m.r=.9;}}
#elif SC==5 // kilitli koliler
inline float kol(float3 p,float2 id,thread float3&q,thread float3&hs_){float u=h1(float3(id,1));hs_=float3(1.02-.10*u,.80,.98);q=p-float3(id.x*2.14+(id.y>0.5&&id.y<1.5?.0:.0)+(u-.5)*.16,.80+id.y*1.605,(h1(float3(id,2))-.5)*.34);q.xz=rot((h1(float3(id,3))-.5)*.16)*q.xz;return box(q,hs_,.03);}
inline float3 kl(float3 p){p-=float3(.35,1.32,2.15);p.xz=rot(-.34)*p.xz;return p;}
float2 map(float3 p){float2 r=float2(p.y+1.35,0);
 // taşıyıcı bant: makaralar
 float zr=p.z-.52*clamp(round(p.z/.52),-4.f,6.f);add(r,max(length(float2(zr,p.y+.21))-.20,abs(p.x)-8),1);add(r,box(float3(abs(p.x)-8.2,p.y+.2,p.z-.4),float3(.12,.34,3.2),.04),2);
 float zz=p.z+2.4;add(r,box(float3(p.x,p.y+.16,p.z-3.65),float3(9,.30,.09),.03),2);
 float2 id=float2(round(p.x/2.14),clamp(round((p.y-.8)/1.605),0.f,3.f));for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float2 g=id+float2(i,j);if(abs(g.x)>4||g.y<0)continue;float top=2+step(.45f,h1(float3(g.x,4,4)));if(abs(g.x)<1)top=3;if(g.y>=top)continue;float3 q,s;float d=kol(p,g,q,s);add(r,d,3);}
 // zincir
 {float y=2.02;for(int k=0;k<2;k++){float3 c=p-float3(.35,k?2.02:2.02,1.36);if(k)c.xy=rot(1.12)*c.xy;else c.xy=rot(-.30)*c.xy;float a=.47;float n=round(c.x/a);n=clamp(n,-13.f,13.f);for(int j=-1;j<2;j++){float3 e=c;e.x-=(n+j)*a;float par=fmod(abs(n+j),2.f);if(par>.5)e.yz=e.zy;e.x-=clamp(e.x,-.13f,.13f);add(r,length(float2(length(e.xy)-.145,e.z))-.050,4);}}}
 // asma kilit
 float3 q=kl(p);add(r,box(q,float3(.88,.76,.30),.13),5);add(r,box(q,float3(.80,.68,.335),.07),6);float3 sh=q-float3(0,.80,0);float sd=sh.y>0?0:1;float3 s2=sh;s2.y=max(sh.y-.34,0.f);float u=length(float2(length(s2.xy)-.56,sh.z))-.128;if(sh.y<-.2)u=max(u,-sh.y-.2);add(r,u,7);
 float3 kh=q-float3(0,-.08,.335);float ky=min(length(kh.xy-float2(0,.10))-.115,max(abs(kh.x)-.045+.12*min(kh.y+.02,0.f)*0,abs(kh.y+.12)-.18));if(abs(kh.z)<.03&&ky<0)r.y=8;add(r,cyl(kh.xzy-float3(0,0,.02),.25,.028,.012)<0?1e9:cyl(float3(kh.x,kh.z,kh.y-.02),.26,.02,.01),9);if(r.y==9&&ky<0)r.y=8;
 // arka duvar ve ışık şeritleri
 add(r,p.z+9,10);float lx=p.x-6.2*round(p.x/6.2);add(r,box(float3(lx,p.y-7.4,p.z+7.4),float3(2.1,.05,.09),.02),11);return r;}
constant int NL=3;constant L lt[NL]={{float3(-6.5,8.2,5.2),float3(1.1,0,1.5),float3(1.0,1.6,-.9),float3(13,13.4,14)},{float3(7,4.2,2.6),float3(.35,0,-1.0),float3(0,2.4,0),float3(16,1.2,1.0)},{float3(-5.5,.6,6.5),float3(.6,0,.6),float3(0,.45,0),float3(13,13.2,13.8)}};
void mat(float2 h,float3 p,thread float3&n,thread M&m,texture2d<float> tx){constexpr sampler s(filter::linear,address::clamp_to_edge);int i=h.y;
 if(i==0){m.kd=.025;m.r=.25;}
 else if(i==1){m.metal=true;m.f0=float3(.56,.58,.59);m.r=.24+.12*ns(float3(p.x*3,p.y*40,p.z*40));}
 else if(i==2){m.kd=.035;m.r=.32;}
 else if(i==3){float2 id=float2(round(p.x/2.14),clamp(round((p.y-.8)/1.605),0.f,3.f));float3 q,hs_;float bd=1e9;float2 best=id;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){float2 g=id+float2(a,b);if(g.y<0)continue;float d=abs(kol(p,g,q,hs_));if(d<bd){bd=d;best=g;}}kol(p,best,q,hs_);
   float f=fbm(q*float3(2.2,14,2.2)+best.x),g=ns(q*float3(1,70,1));m.kd=float3(.44,.285,.155)*(.72+.42*f)*(.93+.12*g)*(.82+.3*h1(float3(best,9)));m.r=.78;m.f0=.025;n=normalize(n+(float3(ns(q*24),ns(q*24+3),ns(q*24+5))-.5)*.12);
   if(q.z>hs_.z-.04){if(abs(q.x)<.155){m.kd=float3(.52,.40,.25)*(.8+.3*f);m.r=.14;m.f0=.05;}
    if(h1(float3(best,12))>.30){float2 uv=(q.xy-float2(.50,-.22))/float2(.74,.50)+.5;if(all(uv>0)&&all(uv<1)){m.kd=pow(tx.sample(s,float2(uv.x,1-uv.y),level(0)).rgb,2.2)*.78;m.r=.45;}}
    float ez=min(hs_.x-abs(q.x),hs_.y-abs(q.y));m.kd*=.72+.28*smoothstep(.0f,.07f,ez);}}
 else if(i==4){m.metal=true;m.f0=float3(.46,.48,.49);m.r=.26;n=normalize(n+(float3(ns(p*30),ns(p*30+3),ns(p*30+5))-.5)*.10);}
 else if(i==5){m.metal=true;m.f0=float3(.70,.72,.73);m.r=.17;}
 else if(i==6){float3 q=kl(p);m.metal=true;m.f0=float3(.62,.64,.655);m.r=.29;n=normalize(n+float3(0,(ns(float3(q.x*2,q.y*150,1))-.5)*.10,0));}
 else if(i==7){m.metal=true;m.f0=float3(.84,.85,.86);m.r=.09;}
 else if(i==8){m.kd=.002;m.r=.9;}
 else if(i==9){m.metal=true;m.f0=float3(.80,.58,.28);m.r=.2;}
 else if(i==11){m.em=float3(6,.4,.35);m.kd=0;}
 else{m.kd=.045;m.r=.8;}}
#elif SC==7 // risk kadranı
float2 map(float3 p){float2 r=float2(p.z+.9,0);float3 q=p.xzy;add(r,cyl(q-float3(0,-.52,0),2.42,.42,.10),1);
 float l=length(p.xy);float2 b=float2(l-2.20,p.z-.10);float be=length(max(abs(b)-float2(.14,.10),0.f))-.07;add(r,be,2);add(r,length(float2(l-1.985,p.z-.05))-.035,3);
 add(r,max(l-2.05,abs(p.z+.02)-.05),4);
 float a=atan2(p.x,p.y);float st=.2617994f;float k=round(a/st);if(abs(k)<=8.5){float2 c=float2(sin(k*st),cos(k*st));float2 t=float2(dot(p.xy,float2(c.y,-c.x)),dot(p.xy,c));bool bu=fmod(abs(k+8.f),2.f)<.5;add(r,box(float3(t.x,t.y-(bu?1.66:1.72),p.z-.045),float3(bu?.030:.014,bu?.17:.10,.022),.008),k>=3.5?5:6);}
 for(int i=0;i<4;i++){float an=i*1.5708+.785;float2 c=float2(cos(an),sin(an))*2.2;float d=cyl(q-float3(c.x,.275,c.y),.052,.02,.01);d=max(d,-box(float3(rot(an*2.3)*(p.xy-c),p.z-.30),float3(.045,.010,.02),.0));add(r,d,3);}
 return r;}
constant int NL=3;constant L lt[NL]={{float3(-4.5,5.5,6.5),float3(1.6,0,1.2),float3(.6,1.3,-1.0),float3(9.5,9.8,10.4)},{float3(5.5,-.5,3.5),float3(0,0,1.1),float3(0,2.2,0),float3(9,.7,.6)},{float3(0,7.5,1.8),float3(3.4,0,0),float3(0,.2,1.0),float3(3.6,3.7,4.0)}};
void mat(float2 h,float3 p,thread float3&n,thread M&m,texture2d<float> tx){constexpr sampler s(filter::linear,address::clamp_to_edge);int i=h.y;float l=length(p.xy),a=atan2(p.y,p.x);
 if(i==0){m.kd=.016;m.r=.5;}
 else if(i==1){m.kd=.02;m.r=.4;}
 else if(i==2){m.metal=true;m.f0=float3(.50,.51,.53);m.r=.23+.06*ns(float3(a*3,l*160,1));n=normalize(n+float3(p.xy/l,0)*(ns(float3(a*2,l*230,3))-.5)*.10);}
 else if(i==3){m.metal=true;m.f0=float3(.75,.76,.78);m.r=.16;}
 else if(i==5){m.kd=float3(.7,.01,.02);m.em=float3(4.2,.10,.12);m.r=.4;}
 else if(i==6){m.kd=float3(.85);m.em=float3(.85,.87,.92);m.r=.4;}
 else{float3 c=pow(tx.sample(s,float2(p.x/4.1+.5,.5-p.y/4.1),level(0)).rgb,2.2);m.kd=c*.85+.010;m.em=c*.75;m.r=.42;n=normalize(n+(float3(ns(p*70),ns(p*70+3),0)-.5)*.05);}}
#else // SC==6 halka ışık
inline float3 tl(float3 p){p-=float3(.0,4.35,-.1);p.xz=rot(.20)*p.xz;return p;}
float2 map(float3 p){float2 r=float2(p.y,0);
 float3 q=tl(p);float a=tor(q,1.55,.0);float3 rr=float3(length(q.xy)-1.55,0,q.z);float hal=length(max(abs(rr.xz)-float2(.20,.07),0.f))-.03;add(r,hal,q.z>.085&&abs(rr.x)<.185?1:2);
 add(r,box(q-float3(0,0,.12),float3(.62,1.12,.055),.09),q.z>.170&&box(float3(q.xy,0),float3(.585,1.085,1),.10)<0?3:4);
 add(r,cap(q,float3(0,-1.3,.02),float3(0,-1.05,.05),.045),2);
 add(r,cap(p,float3(0,.95,-.12),float3(0,2.85,-.12),.045),2);add(r,cap(p,float3(0,.95,-.12),float3(0,1.7,-.12),.07),2);
 for(int i=0;i<3;i++){float an=i*2.0944+.5;float3 e=float3(cos(an)*1.25,.04,sin(an)*1.25-.12);add(r,cap(p,float3(0,1.55,-.12),e,.04),2);add(r,length(p-e)-.075,5);}
 // boş tabure
 float3 s=p-float3(3.0,0,.65);add(r,cyl(s-float3(0,2.05,0),.62,.10,.07),6);for(int i=0;i<4;i++){float an=i*1.5708+.45;add(r,cap(s,float3(cos(an)*.42,1.98,sin(an)*.42),float3(cos(an)*.66,.04,sin(an)*.66),.045),5);}add(r,abs(s.y-.72)<.2?tor(float3(s.x,s.z,s.y-.72),.58,.028):1e9,5);
 // askıdaki giysiler
 float3 g=p-float3(-3.7,0,-1.7);g.xz=rot(-.32)*g.xz;add(r,cap(g,float3(-1.75,5.0,0),float3(1.75,5.0,0),.05),7);add(r,cap(float3(abs(g.x),g.yz),float3(1.75,.05,0),float3(1.75,5.0,0),.05),7);add(r,cap(float3(abs(g.x),g.y,abs(g.z)),float3(1.75,.06,0),float3(1.75,.06,.7),.05),7);
 float k=clamp(round(g.x/.46),-3.f,3.f);for(int j=-1;j<2;j++){float n=clamp(k+j,-3.f,3.f);float3 c=g-float3(n*.46,3.15,0);float y=c.y;float om=.62+.18*smoothstep(1.35f,.6f,y)+.10*smoothstep(.0f,-1.6f,y);float bo=1.55+.25*h1(float3(n,2,1));float fold=.045*sin(c.z*9+n*2+y*.6)*smoothstep(1.1f,-1.3f,y)+.025*sin(c.z*21+n);
   float d=box(float3(c.x+fold,y,c.z),float3(.115,bo,om-.0*y),.09);float omz=smoothstep(.95f,1.6f,y);d=smx(d,(abs(c.z)*.75+(y-1.25)-.0*omz)*.75,.14);add(r,d*.62,10+n+3);add(r,cap(c,float3(0,1.5,0),float3(0,1.86,0),.018),7);}
 float dz=p.z+5.2;add(r,dz,8);return r;}
constant int NL=4;constant L lt[NL]={{float3(-5.8,8.4,3.6),float3(1.4,0,1.6),float3(1.0,1.2,-1.0),float3(4.4,4.6,5.0)},{float3(6.4,5.4,-2.8),float3(.4,0,1.2),float3(0,2.6,0),float3(10,.8,.7)},{float3(1.4,5.2,.6),float3(.5,0,.1),float3(0,.9,0),float3(0)},{float3(0,8.8,-3.8),float3(4,0,0),float3(0,.2,.8),float3(2.6,2.7,2.9)}};
void mat(float2 h,float3 p,thread float3&n,thread M&m,texture2d<float> tx){constexpr sampler s(filter::linear,address::clamp_to_edge);int i=h.y;
 if(i==0){m.kd=float3(.05)*(.8+.4*fbm(p*1.2));m.r=.10+.13*fbm(p*2.3);m.f0=.05;}
 else if(i==1){m.em=float3(4.3,4.05,3.7);m.kd=.8;}
 else if(i==2){m.kd=.02;m.r=.35;}
 else if(i==3){float3 q=tl(p);float2 uv=float2(q.x/1.17+.5,.5-q.y/2.17);m.em=pow(tx.sample(s,uv,level(0)).rgb,2.2)*2.6;m.kd=.004;m.r=.06;}
 else if(i==4){m.metal=true;m.f0=float3(.3);m.r=.25;}
 else if(i==5){m.kd=.018;m.r=.4;}
 else if(i==6){float w=fbm(float3(p.x*1.4,2,p.z*9));m.kd=mix(float3(.32,.19,.10),float3(.55,.37,.22),w);m.r=.32;}
 else if(i==7){m.metal=true;m.f0=float3(.78,.63,.42);m.r=.2;}
 else if(i==8){m.kd=float3(.080,.081,.086)*(.85+.3*fbm(p*.7));m.r=.85;}
 else{int k=i-10;float3 c[7]={float3(.74,.73,.70),float3(.06),float3(.34,.34,.35),float3(.03),float3(.72,.71,.68),float3(.58,.012,.03),float3(.16)};m.kd=c[clamp(k,0,6)]*(.85+.25*ns(p*60));m.r=.92;m.f0=.02;n=normalize(n+(float3(ns(p*float3(80,80,80)),ns(p*80+3),ns(p*80+5))-.5)*.35);}}
#endif
// ------------------------------------------------------------------ çekirdek
inline float3 nrm(float3 p,float t){float e=max(3e-4f,2.5e-4f*t);float2 k=float2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
inline float march(float3 ro,float3 rd,float tm,thread float&id,int N){float t=2e-3;for(int i=0;i<N&&t<tm;i++){float2 h=map(ro+rd*t);if(h.x<1.5e-4*(1+t*1.6)){id=h.y;return t;}t+=max(h.x*.88f,1.2e-4f);}return -1;}
inline float lhit(float3 ro,float3 rd,float tm,thread int&k){float b=-1;for(int i=0;i<NL;i++){float3 n=normalize(cross(lt[i].u,lt[i].v));float dn=dot(rd,n);if(abs(dn)<1e-4)continue;float t=dot(lt[i].c-ro,n)/dn;if(t<1e-3||t>tm)continue;float3 q=ro+rd*t-lt[i].c;if(abs(dot(q,lt[i].u))<=dot(lt[i].u,lt[i].u)&&abs(dot(q,lt[i].v))<=dot(lt[i].v,lt[i].v)){tm=t;b=t;k=i;}}return b;}
inline float3 frs(float3 f,float c){return f+(1-f)*pow(1-clamp(c,0.f,1.f),5.f);}
inline float Dg(float nh,float a){float q=nh*nh*(a*a-1)+1;return a*a/(PI*q*q);}
inline float G1(float c,float a){return 2*c/(c+sqrt(a*a+(1-a*a)*c*c));}
inline void bs(float3 n,thread float3&a,thread float3&b){a=normalize(abs(n.x)>.7?cross(n,float3(0,1,0)):cross(n,float3(1,0,0)));b=cross(n,a);}
inline float3 ev(thread M&m,float3 n,float3 V,float3 l,float ps,thread float&pdf){float nl=dot(n,l),nv=max(dot(n,V),1e-3f);if(nl<=0){pdf=0;return 0;}float a=max(m.r*m.r,.003f);float3 h=normalize(l+V);float nh=max(dot(n,h),0.f),vh=max(dot(V,h),1e-3f);float D=Dg(nh,a);float3 F=frs(m.f0,vh);float3 f=F*D*G1(nl,a)*G1(nv,a)/(4*nl*nv);if(!m.metal)f+=m.kd/PI*(1-frs(m.f0,nv).x);pdf=ps*D*nh/(4*vh)+(1-ps)*nl/PI;return f*nl;}
kernel void iz(texture2d<float,access::read_write> out[[texture(0)]],texture2d<float> tx[[texture(1)]],constant U&u[[buffer(0)]],uint2 g[[thread_position_in_grid]]){g.y+=u.y0;
 if(g.x>=u.W||g.y>=u.H)return;uint s=(g.y*u.W+g.x)*1973u+u.frame*9277u*7919u+26699u;rnd(s);rnd(s);
 float3 f=normalize(u.ta.xyz-u.ro.xyz),rt=normalize(cross(f,float3(0,1,0))),up=cross(rt,f);float fl=1/tan(.5*u.fov*PI/180);float3 sum=0;
 for(uint k=0;k<u.spp;k++){float x=(2*(g.x+rnd(s))-u.W)/u.H,y=(float(u.H)-2*(g.y+rnd(s)))/u.H;float3 d=normalize(rt*x+up*y+f*fl);float3 fp=u.ro.xyz+d*(u.foc/dot(d,f));float A=2*PI*rnd(s),q=u.ap*sqrt(rnd(s));float3 ro=u.ro.xyz+rt*q*cos(A)+up*q*sin(A),rd=normalize(fp-ro);
  float3 C=0,T=1;float pb=1;bool sp=true;
  for(int b=0;b<6;b++){float id=0;float t=march(ro,rd,70,id,b==0?260:150);int lk=0;float tl_=lhit(ro,rd,t>0?t:70,lk);
   if(b==0&&u.fog>0){float te=t>0?t:40,xx=rnd(s)*te;float3 P=ro+rd*xx;int i=min(int(rnd(s)*NL),NL-1);float3 lp=lt[i].c+lt[i].u*(2*rnd(s)-1)+lt[i].v*(2*rnd(s)-1);float3 l=lp-P;float d2=dot(l,l);l/=sqrt(d2);float3 ln=cross(lt[i].u,lt[i].v);float ar=4*length(ln);float c=abs(dot(normalize(ln),l));float dd;if(march(P,l,sqrt(d2)-.05,dd,70)<0)C+=lt[i].e*float(NL)*ar*c/max(d2,.05f)/(4*PI)*u.fog*te*exp(-u.fog*xx);T*=exp(-u.fog*te);}
   if(tl_>0&&b>0){float w=1;if(!sp){float3 ln=cross(lt[lk].u,lt[lk].v);float ar=4*length(ln);float pl=tl_*tl_/(abs(dot(normalize(ln),rd))*ar)/NL;w=pb*pb/(pb*pb+pl*pl);}C+=T*lt[lk].e*w;break;}
   if(t<0)break;float3 P=ro+rd*t,n=nrm(P,t);M m;m.kd=.5;m.f0=.04;m.em=0;m.r=.5;m.metal=false;float3 gn=n;mat(float2(0,id),P,n,m,tx);
   if(any(m.em>0)){float3 e=m.em;if(b>0)e=min(e,6.f);C+=T*e;if(max(m.em.x,m.em.z)>4)break;}
   float3 V=-rd;if(dot(n,V)<.02)n=normalize(n+V*(.03-dot(n,V)));P+=gn*max(6e-4f,3e-4f*t);float nv=max(dot(n,V),1e-3f);float3 F=frs(m.f0,nv);float lf=(F.x+F.y+F.z)/3,lk2=(m.kd.x+m.kd.y+m.kd.z)/3;float ps=m.metal?1:clamp(lf/(lf+lk2+1e-4),.12f,.88f);
   {int i=min(int(rnd(s)*NL),NL-1);float3 lp=lt[i].c+lt[i].u*(2*rnd(s)-1)+lt[i].v*(2*rnd(s)-1);float3 l=lp-P;float d2=dot(l,l),ds=sqrt(d2);l/=ds;if(dot(gn,l)>0){float pd;float3 fr_=ev(m,n,V,l,ps,pd);float dd;if(pd>0&&march(P,l,ds-.03,dd,120)<0){float3 ln=cross(lt[i].u,lt[i].v);float ar=4*length(ln);float pl=d2/(max(abs(dot(normalize(ln),l)),1e-3f)*ar)/NL;float w=pl*pl/(pl*pl+pd*pd);C+=min(T*fr_*lt[i].e*w/pl,30.f);}}}
   float3 a,c;bs(n,a,c);float r1=2*PI*rnd(s),r2=rnd(s);float3 l;if(rnd(s)<ps){float al=max(m.r*m.r,.003f);float ct=sqrt((1-r2)/(1+(al*al-1)*r2)),st=sqrt(max(1-ct*ct,0.f));float3 h=a*st*cos(r1)+c*st*sin(r1)+n*ct;l=reflect(-V,h);}else{float q2=sqrt(r2);l=a*q2*cos(r1)+c*q2*sin(r1)+n*sqrt(1-r2);}
   if(dot(gn,l)<=0||dot(n,l)<=0)break;float pd;float3 fr_=ev(m,n,V,l,ps,pd);if(pd<1e-5)break;T*=fr_/pd;pb=pd;sp=false;ro=P;rd=normalize(l);
   if(b>1){float q3=min(max(T.x,max(T.y,T.z)),.96f);if(rnd(s)>q3)break;T/=q3;}}
  if(all(isfinite(C)))sum+=min(C,24.f);}
 float4 o=out.read(g);out.write(o+float4(sum,float(u.spp)),g);}
