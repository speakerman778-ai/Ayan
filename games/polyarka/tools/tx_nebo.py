# Небо: физическая атмосфера + объёмные облака + горы/силуэты. Равнопромежуточная развёртка,
# центр картинки = -Z, вправо = +X. Запуск: python3 tx_nebo.py [имя ...] [--w 1024]
import ctypes, json, os, subprocess, sys, tempfile
from tx_lib import *

HERE = os.path.dirname(os.path.abspath(__file__))
CSRC = r'''
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct {float x,y,z;} V;
static float *B; static float *D; enum {NB=128, ND=64};
static inline float mx(float a,float b){return a>b?a:b;} static inline float mn(float a,float b){return a<b?a:b;}
static inline float cl(float x){return x<0?0:x>1?1:x;} static inline float sm(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static inline unsigned hs(int x,int y,int z,int s){unsigned h=x*374761393u+y*668265263u+z*2147483647u+s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static inline float hf(int x,int y,int z,int s){return (hs(x,y,z,s)&0xffffff)/16777216.f;}
static float gr(int x,int y,int z,int s,float a,float b,float c){static const float G[12][3]={{1,1,0},{-1,1,0},{1,-1,0},{-1,-1,0},{1,0,1},{-1,0,1},{1,0,-1},{-1,0,-1},{0,1,1},{0,-1,1},{0,1,-1},{0,-1,-1}};const float*g=G[hs(x,y,z,s)%12];return g[0]*a+g[1]*b+g[2]*c;}
static float perlin(float x,float y,float z,int p,int s){int X=floorf(x),Y=floorf(y),Z=floorf(z);float a=x-X,b=y-Y,c=z-Z,u=a*a*a*(a*(a*6-15)+10),v=b*b*b*(b*(b*6-15)+10),w=c*c*c*(c*(c*6-15)+10),r[8];
 for(int i=0;i<8;i++){int dx=i&1,dy=i>>1&1,dz=i>>2;r[i]=gr(((X+dx)%p+p)%p,((Y+dy)%p+p)%p,((Z+dz)%p+p)%p,s,a-dx,b-dy,c-dz);}
 float q0=r[0]+(r[1]-r[0])*u,q1=r[2]+(r[3]-r[2])*u,q2=r[4]+(r[5]-r[4])*u,q3=r[6]+(r[7]-r[6])*u;q0+=(q1-q0)*v;q2+=(q3-q2)*v;return q0+(q2-q0)*w;}
static float worley(float x,float y,float z,int p,int s){int X=floorf(x),Y=floorf(y),Z=floorf(z);float m=9;for(int k=-1;k<2;k++)for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){int a=((X+i)%p+p)%p,b=((Y+j)%p+p)%p,c=((Z+k)%p+p)%p;float dx=X+i+hf(a,b,c,s)-x,dy=Y+j+hf(a,b,c,s+1)-y,dz=Z+k+hf(a,b,c,s+2)-z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d;}return 1-cl(sqrtf(m));}
void init(int seed){B=malloc(NB*NB*NB*4);D=malloc(ND*ND*ND*4);
#pragma omp parallel for num_threads(3)
 for(int z=0;z<NB;z++)for(int y=0;y<NB;y++)for(int x=0;x<NB;x++){float u=(float)x/NB,v=(float)y/NB,w=(float)z/NB,p=0,a=1,n=0;int f=4;for(int o=0;o<5;o++){p+=a*perlin(u*f,v*f,w*f,f,seed+o);n+=a;a*=.5;f*=2;}p=cl(p/n*1.05+.5);
  float q=.625f*worley(u*5,v*5,w*5,5,seed+20)+.25f*worley(u*10,v*10,w*10,10,seed+30)+.125f*worley(u*20,v*20,w*20,20,seed+40);
  float r=(p-(q-1))/(1-(q-1)); /* perlin-worley */ r=q*.55f+r*.45f+ (p-.5f)*.35f; B[(z*NB+y)*NB+x]=r;}
 /* растянуть до 0..1 */ float lo=9,hi=-9;for(int i=0;i<NB*NB*NB;i++){lo=mn(lo,B[i]);hi=mx(hi,B[i]);}for(int i=0;i<NB*NB*NB;i++)B[i]=(B[i]-lo)/(hi-lo);
#pragma omp parallel for num_threads(3)
 for(int z=0;z<ND;z++)for(int y=0;y<ND;y++)for(int x=0;x<ND;x++){float u=(float)x/ND,v=(float)y/ND,w=(float)z/ND;D[(z*ND+y)*ND+x]=.55f*worley(u*6,v*6,w*6,6,seed+60)+.3f*worley(u*12,v*12,w*12,12,seed+70)+.15f*worley(u*24,v*24,w*24,24,seed+80);}}
static inline float tri(const float*A,int N,float x,float y,float z){x*=N;y*=N;z*=N;int X=floorf(x),Y=floorf(y),Z=floorf(z);float a=x-X,b=y-Y,c=z-Z;int M=N-1,X1=(X+1)&M,Y1=((Y+1)&M)*N,Z1=((Z+1)&M)*N*N;X&=M;Y=(Y&M)*N;Z=(Z&M)*N*N;
#define L(p,q,t) ((p)+((q)-(p))*(t))
 return L(L(L(A[Z+Y+X],A[Z+Y+X1],a),L(A[Z+Y1+X],A[Z+Y1+X1],a),b),L(L(A[Z1+Y+X],A[Z1+Y+X1],a),L(A[Z1+Y1+X],A[Z1+Y1+X1],a),b),c);}
/* параметры: */
typedef struct {float sun[3]; float base,top,cov,amp,dens,Lb,Ld,ero,flat; float mie; float amb[3],gnd[3],E; float cir,cirL; float far; float soft; float seedx; float tint[3]; float ms; int steps;} P;
#define RE 6371.f
static const float BR[3]={.005802f,.013558f,.0331f},BO[3]={.00065f,.001881f,.000085f};
static float shell(float h0,float dy,float r){float b=(RE+h0)*dy,c=(RE+h0)*(RE+h0)-(RE+r)*(RE+r),d=b*b-c;return d<0?-1:-b+sqrtf(d);}
static void trans(float h,float mu,float mie,float*T){ /* до космоса */ float L=shell(h,mu,60),d[3]={0,0,0};int n=16;for(int i=0;i<n;i++){float s0=(float)i/n,s1=(float)(i+1)/n;s0*=s0;s1*=s1;float s=(s0+s1)*.5f*L,ds=(s1-s0)*L,a=sqrtf((RE+h)*(RE+h)+s*s+2*(RE+h)*s*mu)-RE;if(a<0)a=0;d[0]+=expf(-a/8)*ds;d[1]+=expf(-a/1.2f)*ds;d[2]+=mx(0,1-fabsf(a-25)/15)*ds;}
 for(int k=0;k<3;k++)T[k]=expf(-(BR[k]*d[0]+mie*1.1f*d[1]+BO[k]*d[2]));}
static float hg(float c,float g){float d=1+g*g-2*g*c;return (1-g*g)/(4*M_PI*d*sqrtf(d));}
static void atmo(V d,const P*p,float tmax,float*o){float L=shell(.1f,d.y,60);if(d.y<0){float b=(RE+.1f)*d.y,c=.1f*(2*RE);float q=b*b-c;if(q>0)L=-b-sqrtf(q);}if(tmax>0&&tmax<L)L=tmax;
 float mu=d.x*p->sun[0]+d.y*p->sun[1]+d.z*p->sun[2],pr=3/(16*M_PI)*(1+mu*mu),pm=.75f*hg(mu,.76f)+.25f*hg(mu,.35f),pd[3]={0,0,0};int n=28;o[0]=o[1]=o[2]=0;
 for(int i=0;i<n;i++){float s0=(float)i/n,s1=(float)(i+1)/n;s0*=s0;s1*=s1;float s=(s0+s1)*.5f*L,ds=(s1-s0)*L,r=sqrtf((RE+.1f)*(RE+.1f)+s*s+2*(RE+.1f)*s*d.y),a=mx(r-RE,0);
  float er=expf(-a/8)*ds,em=expf(-a/1.2f)*ds,eo=mx(0,1-fabsf(a-25)/15)*ds;float ms=((RE+.1f)*p->sun[1]+s*mu)/r;float T[3];trans(a,ms,p->mie,T);float sh=sm(-.09f,.0f,ms);
  for(int k=0;k<3;k++){float t=expf(-(BR[k]*(pd[0]+er*.5f)+p->mie*1.1f*(pd[1]+em*.5f)+BO[k]*(pd[2]+eo*.5f)));float ms2=.11f*sh*(.35f+.65f*mx(ms,0)); /* многократное рассеяние */
   o[k]+=t*((BR[k]*er*pr+p->mie*em*pm)*T[k]*sh+(BR[k]*er+p->mie*em)*ms2*(k==2?1.f:k==1?.92f:.8f))*p->E;}
  pd[0]+=er;pd[1]+=em;pd[2]+=eo;}}
static float dens(float x,float y,float z,float alt,const P*p,int lod){float h=(alt-p->base)/(p->top-p->base);if(h<=0||h>=1)return 0;x+=p->seedx;
 float W=tri(B,NB,x/57.f+.31f,.37f,z/57.f+.77f)*.65f+tri(B,NB,x/19.f+.1f,.71f,z/19.f)*.35f;
 float c=cl(p->cov+p->amp*(W-.5f)*2);if(c<=0)return 0;
 float g=p->flat>.5f?sm(0,.22f,h)*sm(1,.45f,h):sm(0,.09f,h)*sm(1,.18f,h*(1.25f-.45f*c));
 float s=tri(B,NB,x/p->Lb,alt/p->Lb*1.4f,z/p->Lb)*g;float d=(s-(1-c))/mx(c,.05f);if(d<=0)return 0;
 if(!lod){float e=tri(D,ND,x/p->Ld,alt/p->Ld,z/p->Ld)*.7f+tri(D,ND,x/p->Ld*2.7f,alt/p->Ld*2.7f,z/p->Ld*2.7f)*.3f;e=h<.25f?L(1-e,e,h*4):e;d-=e*p->ero*(1-d)*sm(1.1f,.2f,d);if(d<=0)return 0;}
 return mn(d*2.2f,1)*p->dens*(.45f+.75f*h);}
void clouds(int w,int h,int y0,const P*p,float*out,float*sky){ /* строки 0..h-1 из полной высоты 2*y0 */
 float Ts[3];float mid=(p->base+p->top)*.5f;trans(mid,p->sun[1],p->mie,Ts);for(int k=0;k<3;k++)Ts[k]*=p->tint[k];
#pragma omp parallel for num_threads(3) schedule(dynamic,4)
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){float el=(.5f-(j+.5f)/(2.f*y0))*M_PI,az=((i+.5f)/w-.5f)*2*M_PI;V d={cosf(el)*sinf(az),sinf(el),-cosf(el)*cosf(az)};
  float S[3];atmo(d,p,0,S);float*O=out+(j*w+i)*3;for(int k=0;k<3;k++)sky[(j*w+i)*3+k]=S[k];
  float mu=d.x*p->sun[0]+d.y*p->sun[1]+d.z*p->sun[2];
  /* перистые: тонкий слой на 9 км */
  if(p->cir>0&&d.y>.004f){float t=shell(.1f,d.y,9);float x=d.x*t,z=d.z*t;float a=.62f,xx=x*cosf(a)+z*sinf(a),zz=-x*sinf(a)+z*cosf(a);
   float w1=tri(B,NB,xx/60,.2f,zz/60),w2=tri(B,NB,xx/23,.6f,zz/23);xx+=w1*2;zz+=w1*2.6f+w2*.3f;
   float f=0,am=1,n=0,q=1;for(int o=0;o<5;o++){f+=am*tri(B,NB,xx/(p->cirL*7.f)*q,.13f*o,zz/(p->cirL*.75f)*q);n+=am;am*=.56f;q*=2.03f;}f/=n;
   float m=tri(B,NB,x/85+.4f,.9f,z/85)*.7f+tri(B,NB,x/30,.45f,z/30)*.3f;float tau=mx(0,f-.42f)*2.9f*sm(.38f,.68f,m)*p->cir;tau/=mx(d.y,.16f)*1.6f;
   float T[3];trans(9,p->sun[1],p->mie,T);for(int k=0;k<3;k++)T[k]*=p->tint[k];float ph=hg(mu,.72f)*.7f+hg(mu,-.15f)*.3f+.05f;float al=1-expf(-tau),hz=expf(-t/130);
   for(int k=0;k<3;k++){float c=(T[k]*ph*p->E+p->amb[k]*.55f);c=L(S[k],c,hz);S[k]=S[k]*(1-al*.75f*hz)+c*al*hz;}}
  float Tr=1,C[3]={0,0,0},dist=0,dw=0;
  if(d.y>0||1){float t0=shell(.1f,d.y,p->base),t1=shell(.1f,d.y,p->top);if(d.y<-.0f){t0=1e9;}
   if(t0<p->far){t1=mn(t1,t0+(p->top-p->base)*14);t1=mn(t1,p->far);int n=p->steps;float ds=(t1-t0)/n,jt=hf(i,j,7,3);float ph[4],aa=1;for(int o=0;o<4;o++){ph[o]=(hg(mu,.78f*aa)*.72f+hg(mu,-.22f*aa)*.28f)*p->E;aa*=.55f;}
    for(int s=0;s<n&&Tr>.01f;s++){float t=t0+(s+jt)*ds,x=d.x*t,z=d.z*t,r=sqrtf((RE+.1f)*(RE+.1f)+t*t+2*(RE+.1f)*t*d.y),alt=r-RE;float q=dens(x,alt,z,alt,p,t>45);if(q<=0)continue;
     float od=0,st=.05f,lt=0;for(int l=0;l<6;l++){float u=lt+st*.5f;float a2=alt+p->sun[1]*u;od+=dens(x+p->sun[0]*u,0,z+p->sun[2]*u,a2,p,l>2)*st;lt+=st;st*=1.9f;if(a2>p->top)break;}
     float hh=cl((alt-p->base)/(p->top-p->base)),Ls=0,a=1,b=1;for(int o=0;o<4;o++){Ls+=a*ph[o]*expf(-od*b);a*=p->ms;b*=.40f;}
     float ab=expf(-q*ds);float pw=1-.55f*expf(-q*.16f-od*2);for(int k=0;k<3;k++){float am=p->amb[k]*(.16f+.84f*hh*hh)*(p->soft>0?1:.9f)+p->gnd[k]*(1-hh)*.38f;float src=Ls*Ts[k]*pw+am;C[k]+=Tr*(1-ab)*src;}
     dist+=Tr*(1-ab)*t;dw+=Tr*(1-ab);Tr*=ab;}
   if(dw>0){dist/=dw;float A[3],hz;atmo(d,p,dist,A);for(int k=0;k<3;k++){float ex=expf(-(BR[k]*.8f+p->mie*.55f)*dist);C[k]=C[k]*ex+A[k]*dw*(1);} }}}
  for(int k=0;k<3;k++)O[k]=S[k]*Tr+C[k]; if(dw>0){ /* мягкий уход в дымку у горизонта */ }
 }}
/* горы: заполнение столбцами от ближнего к дальнему */
static float per2(float x,float z,int s){int X=floorf(x),Z=floorf(z);float a=x-X,c=z-Z,u=a*a*a*(a*(a*6-15)+10),w=c*c*c*(c*(c*6-15)+10);
#define G2(i,j) (gr(X+i,3,Z+j,s,a-i,0,c-j))
 return L(L(G2(0,0),G2(1,0),u),L(G2(0,1),G2(1,1),u),w);}
static float terr(float x,float z,float near,float amp,int oct){float r=sqrtf(x*x+z*z);float env=sm(near,near*2.3f,r);float wx=per2(x*.05f,z*.05f,91)*5,wz=per2(x*.05f+9,z*.05f,92)*5;x+=wx;z+=wz;
 float h=0,a=1,f=.075f,w=1;for(int o=0;o<oct;o++){float n=1-fabsf(per2(x*f,z*f,100+o))*1.9f;n=mx(n,0);n*=n;h+=n*a*w;w=cl(n*1.7f);a*=.46f;f*=2.07f;}
 float big=.55f+.9f*per2(x*.028f+3,z*.028f,77);return (h*.75f-.28f)*amp*mx(big,.12f)*env;}
void hills(int w,int h,float e0,float e1,const float*sun,float near,float amp,float vis,const float*csun,const float*camb,const float*rock,const float*snow,float forest,float*rgba){ /* rgba: цвет + доля дымки; a=0 небо */
#pragma omp parallel for num_threads(3) schedule(dynamic,8)
 for(int i=0;i<w;i++){float az=((i+.5f)/w-.5f)*2*M_PI,sx=sinf(az),sz=-cosf(az);int y=h-1;float t=near*.5f;while(t<70&&y>=0){float x=sx*t,z=sz*t,H=terr(x,z,near,amp,9);float el=atanf((H-.02f-t*t/(2*RE))/t);int yt=ceilf((e1-el)/(e1-e0)*h-.5f);if(yt<0)yt=0;
   if(yt<=y){float e=.05f+t*.0016f,hx=(terr(x+e,z,near,amp,9)-terr(x-e,z,near,amp,9))/(2*e),hz=(terr(x,z+e,near,amp,9)-terr(x,z-e,near,amp,9))/(2*e),q=1/sqrtf(1+hx*hx+hz*hz);
    float nl=mx(0,(-hx*sun[0]+sun[1]-hz*sun[2])*q),sh=1,u=.1f;for(int s=0;s<18;s++){float d=H+sun[1]*u-terr(x+sun[0]*u,z+sun[2]*u,near,amp,5)+.02f;sh=mn(sh,cl(.5f+d/(u*.05f+.01f)));u*=1.32f;}
    float sl=1/q-1,sn=sm(.62f,.28f,sqrtf(hx*hx+hz*hz)+per2(x*3,z*3,5)*.22f-(H/amp)*.10f);float fo=forest*sm(.32f*amp,.12f*amp,H+per2(x*2,z*2,8)*.12f*amp)*sm(-.25f,.1f,per2(x*5,z*5,9)+.12f);
    float ao=.55f+.45f*q;for(int yy=yt;yy<=y;yy++){float*o=rgba+(yy*w+i)*4;float f=expf(-t/vis);for(int k=0;k<3;k++){float al=L(rock[k],snow[k],sn);al=L(al,.035f+.01f*(k==1),fo);o[k]=al*(csun[k]*nl*sh+camb[k]*ao);}o[3]=f>0?f:1e-6f;}y=yt-1;}
   t*=1+.0032f;}}}
'''


def clib():
    d = tempfile.mkdtemp(); open(d + '/n.c', 'w').write(CSRC)
    subprocess.check_call(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', d + '/n.c', '-o', d + '/n.so', '-lm'])
    lib = ctypes.CDLL(d + '/n.so'); os.remove(d + '/n.c'); os.remove(d + '/n.so'); os.rmdir(d)
    return lib


class P(ctypes.Structure):
    _fields_ = [('sun', ctypes.c_float * 3)] + [(k, ctypes.c_float) for k in 'base top cov amp dens Lb Ld ero flat mie'.split()] + [('amb', ctypes.c_float * 3), ('gnd', ctypes.c_float * 3)] + [(k, ctypes.c_float) for k in 'E cir cirL far soft seedx'.split()] + [('tint', ctypes.c_float * 3), ('ms', ctypes.c_float), ('steps', ctypes.c_int)]


def ptr(a): return a.ctypes.data_as(ctypes.POINTER(ctypes.c_float))
def lum(c): return np.asarray(c) @ np.array([.2126, .7152, .0722])


def fbm2(w, h, seed, big, H=.8, ay=1.):
    # шум по развёртке, бесшовный по горизонтали (big в пикселях)
    r = np.random.default_rng(seed); W = r.standard_normal((2 * h, w)); fx = np.fft.fftfreq(w)[None, :]; fy = np.fft.fftfreq(2 * h)[:, None]
    f = np.sqrt(fx ** 2 + (fy * ay) ** 2); g = np.where(f > 0, np.maximum(f, 1e-9) ** -(H + 1), 0) * (1 - np.exp(-(f * big) ** 4)); o = F.ifft2(F.fft2(W) * g).real[:h]; return o / o.std()


class Sil:
    """Силуэты в полосе горизонта: рисуем в метрах на расстоянии dist, азимут в градусах."""
    def __init__(s, w, e0, e1, k=4):
        s.W, s.k = w * k, k; s.e0, s.e1 = e0, e1; s.H = int(round((e1 - e0) / 180 * (w / 2) * k / k)) * k; s.layers = []
    def new(s): s.im = Image.new('L', (s.W, s.H)); s.d = ImageDraw.Draw(s.im); return s
    def at(s, az, dist, eye=1.7): s.az, s.dist, s.eye = az, dist, eye; return s
    def pt(s, x, y):
        a = s.az + np.degrees(np.arctan2(x, s.dist)); e = np.degrees(np.arctan2(y - s.eye, np.hypot(x, s.dist)))
        return ((a / 360 + .5) * s.W, (s.e1 - e) / (s.e1 - s.e0) * s.H)
    def poly(s, pts, v=255):
        q = [s.pt(*p) for p in pts]
        for o in (-s.W, 0, s.W): s.d.polygon([(a + o, b) for a, b in q], fill=v)
    def rect(s, x0, x1, y0, y1, v=255): s.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], v)
    def bar(s, x0, y0, x1, y1, w, v=255):
        L = np.hypot(x1 - x0, y1 - y0) or 1; nx, ny = -(y1 - y0) / L * w / 2, (x1 - x0) / L * w / 2
        s.poly([(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)], v)
    def truss(s, x0, y0, x1, y1, w, n, t=.35):
        L = np.hypot(x1 - x0, y1 - y0); nx, ny = -(y1 - y0) / L * w / 2, (x1 - x0) / L * w / 2
        s.bar(x0 + nx, y0 + ny, x1 + nx, y1 + ny, t); s.bar(x0 - nx, y0 - ny, x1 - nx, y1 - ny, t)
        for i in range(n):
            a, b = i / n, (i + 1) / n; g = 1 if i % 2 else -1
            s.bar(x0 + (x1 - x0) * a + nx * g, y0 + (y1 - y0) * a + ny * g, x0 + (x1 - x0) * b - nx * g, y0 + (y1 - y0) * b - ny * g, t * .8)
    def get(s): return down_r(np.asarray(s.im, f32) / 255, s.k)


def crane(s, r, h, boom, side):
    # портальный кран: портал, башня, стрела с раскосами, противовес, трос
    q = side; w = h * .32
    for x in (-w / 2, w / 2): s.bar(x, 0, x * .55, h * .36, h * .035)
    s.bar(-w * .4, h * .2, w * .4, h * .2, h * .02); s.rect(-w * .34, w * .34, h * .34, h * .40)
    s.poly([(-w * .22, h * .40), (w * .22, h * .40), (w * .12, h * .72), (-w * .12, h * .72)]); s.rect(-w * .55 * (q > 0) - w * .3 * (q < 0), w * .3 * (q > 0) + w * .55 * (q < 0), h * .41, h * .53)
    a = boom; L = h * .95; bx, by = q * (w * .2 + np.cos(a) * L), h * .47 + np.sin(a) * L
    s.truss(q * w * .2, h * .47, bx, by, h * .042, 16, h * .010); s.bar(0, h * .80, bx, by, h * .007); s.bar(-w * .08, h * .7, 0, h * .81, h * .02); s.bar(w * .08, h * .7, 0, h * .81, h * .02)
    s.bar(0, h * .80, -q * w * .62, h * .56, h * .012); s.bar(bx, by, bx, h * r.uniform(.25, .5), h * .004)


def gantry(s, h, side):
    # причальный перегружатель контейнеров
    q = side; w = h * .5
    for x in (-w / 2, w / 2): s.bar(x, 0, x, h * .62, h * .028)
    s.bar(-w / 2, h * .22, w / 2, h * .22, h * .02); s.bar(-w / 2, h * .22, w / 2, h * .60, h * .010)
    s.truss(-q * w * .9, h * .62, q * h * 1.05, h * .62, h * .03, 26, h * .009); s.bar(-w / 2 * q, h * .62, 0, h, h * .02); s.bar(w / 2 * q, h * .62, 0, h, h * .02)
    s.bar(0, h, q * h * .95, h * .63, h * .007); s.bar(0, h, q * h * .5, h * .63, h * .007); s.bar(0, h, -q * w * .85, h * .63, h * .007); s.rect(q * h * .3 - 2, q * h * .3 + 2, h * .55, h * .61)


def trees(s, r, a0, a1, dist, hh, step):
    a = a0
    while a < a1:
        s.at(a, dist * r.uniform(.93, 1.07)); h = hh * r.uniform(.55, 1.1)
        if r.random() < .72:                               # ель
            w = h * r.uniform(.13, .2); n = 7
            for i in range(n):
                y = h * (.08 + .92 * i / n); ww = w * (1 - i / n) * r.uniform(.8, 1.15); s.poly([(-ww, y - h * .02), (ww, y - h * .02), (0, y + h * .2 * (1 if i < n - 1 else .9))])
        else:                                              # берёза: редкая крона
            s.bar(0, 0, 0, h * .8, h * .02)
            for _ in range(26): x, y = r.normal(0, h * .11), h * r.uniform(.35, .98); s.bar(x * .2, y - h * .1, x, y, h * .013, 150)
        a += np.degrees(step / dist) * r.uniform(.4, 1.5)


SC = dict(
    stanciya=dict(seed=5, cl=dict(base=3.3, top=4.3, cov=.47, amp=.62, dens=8, Lb=11, Ld=1.3, ero=.85, flat=1, mie=.007, cir=.55, cirL=26, far=120, seedx=13), hor=1.0),
    port=dict(seed=9, cl=dict(base=.75, top=2.3, cov=.80, amp=.55, dens=13, Lb=9, Ld=1.2, ero=.7, flat=1, mie=.02, cir=0, cirL=20, far=45, seedx=3), hor=1.0),
    dvor=dict(seed=14, cl=dict(base=1.6, top=2.3, cov=.30, amp=.42, dens=20, Lb=5, Ld=.6, ero=.9, flat=0, mie=.005, cir=1.0, cirL=20, far=60, seedx=31), hor=1.0),
    angar=dict(seed=21, cl=dict(base=1.3, top=2.9, cov=.53, amp=.36, dens=30, Lb=6.5, Ld=.75, ero=.9, flat=0, mie=.006, cir=.7, cirL=24, far=60, seedx=7), hor=1.0))


def karta():
    js = "import {MAPS} from './karty.js';const o={};for(const k in MAPS){const m=MAPS[k];o[k]={dir:m.sun.dir,col:m.sun.color,sky:m.sky,fog:m.fog}}console.log(JSON.stringify(o))"
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js], cwd=HERE + '/..'))


def render(name, lib, M, w=2048):
    sc = SC[name]; m = M[name]; h2 = w // 2; hh = h2 // 2; r = np.random.default_rng(sc['seed'])
    sun = np.array(m['dir'], float); sun /= np.linalg.norm(sun); top, hor = np.array(m['sky']['top']), np.array(m['sky']['hor']); fog = hexl(m['fog']['color']).astype(float)
    p = P(); [setattr(p, k, v) for k, v in sc['cl'].items()]; p.sun = (ctypes.c_float * 3)(*sun); p.E = 20.; p.steps = 110; p.ms = {'port': .62}.get(name, .47); mc_ = np.array(m['col']) / lum(m['col']); p.tint = (ctypes.c_float * 3)(*(mc_ ** {'stanciya': .62, 'port': 0}.get(name, .15))); p.soft = 0
    lib.init(sc['seed']); rows = hh
    # сначала дешёвая проба без облаков, чтобы взять рассеянный свет
    q = P.from_buffer_copy(p); q.cov = -9; q.amp = 0; q.cir = 0; a = np.zeros((32, 128, 3), f32); b = a.copy(); lib.clouds(128, 32, 32, ctypes.byref(q), ptr(a), ptr(b))
    cw = np.cos((.5 - (np.arange(32) + .5) / 64) * np.pi)[:, None, None] * np.sin((.5 - (np.arange(32) + .5) / 64) * np.pi)[:, None, None]
    amb = (b * cw).sum((0, 1)) / cw.sum() / 128; T = {'stanciya': 1.25, 'port': 1.5, 'dvor': 1.1, 'angar': 1.3}[name]
    p.amb = (ctypes.c_float * 3)(*(amb * T)); p.gnd = (ctypes.c_float * 3)(*(amb * .8 + p.E * max(sun[1], 0) * .06))
    out = np.zeros((rows, w, 3), f32); sky = out.copy(); lib.clouds(w, rows, hh, ctypes.byref(p), ptr(out), ptr(sky)); out = out.astype(float)
    el = (.5 - (np.arange(h2) + .5) / h2) * 180; az = ((np.arange(w) + .5) / w - .5) * 360; EL = el[:rows, None]
    # в шкалу карты: яркость верха и горизонта + половина оттенка
    st = el[:rows] > 50; sh = (el[:rows] > 2) & (el[:rows] < 14); wt = np.cos(np.radians(el[:rows]))[:, None]
    tm = (out[st] * wt[st][..., None]).mean((0, 1)) / wt[st].mean(); hm = out[sh].mean((0, 1))
    gt = lum(top) / lum(tm); gh = lum(hor) / lum(hm)
    k = {'stanciya': .8, 'port': .75, 'dvor': .35, 'angar': .35}[name]
    ct = (top / lum(top)) / (tm / lum(tm)); ch = (hor / lum(hor)) / (hm / lum(hm))
    v = ss(4, 60, EL)[..., None]; G = np.exp(np.log(gh * ch ** k) * (1 - v) + np.log(gt * ct ** k) * v); out *= G; sky = sky * G
    # дымка у горизонта под цвет тумана карты
    fogc = fog * lum(hor) / lum(fog); mixh = .5 * fogc + .5 * hor
    near = out[(el[:rows] < 3)].mean(0); near = nd.gaussian_filter1d(near, w * .06, axis=0, mode='wrap')
    base = near * .55 + mixh * .45 * (lum(near)[:, None] / lum(near).mean()) ** .8
    th = {'stanciya': 1.6, 'port': 7.5, 'dvor': 1.6, 'angar': 3.0}[name]
    hz = np.exp(-(EL / th) ** 1.4)[..., None]; out = out * (1 - hz) + base[None] * hz
    if name == 'stanciya':                                  # сияние: занавес напротив солнца, едва видно
        ax = np.radians(az); c0 = np.degrees(np.arctan2(sun[0], -sun[2])) + 180
        n = fbm2(w, 4, 3, w * .2, 1.0)[0]; n2 = np.clip(nd.gaussian_filter1d(fbm2(w, 4, 4, w * .02, .5)[0], w / 700, mode='wrap'), -1.6, 1.6); da = (az - c0 + 180) % 360 - 180
        aur = 0
        for o, a0, am in ((0, 30, 1.), (9, 41, .55)):
            low = a0 + 5 * np.roll(n, o * 40) + 4 * np.sin(ax * 2 + o); d = EL - low[None]
            cur = np.where(d > 0, np.exp(-np.maximum(d, 0) / (13 + 4 * n2[None])), np.exp(-(d / 1.3) ** 2)) * np.exp(-(da / 62) ** 2)[None] * (.72 + .28 * np.clip(n2, -1.5, 1.5))[None] * am
            up = ss(0, 26, d)[..., None]; cc = np.array([.10, .95, .52]) * (1 - up) + np.array([.42, .30, .85]) * up
            cur = cur * ss(74, 48, EL) * np.exp(-6 * np.maximum(lum(out) / lum(sky) - 1.06, 0))
            add = cur[..., None] * cc * lum(top) * .36; aur = aur + add
        out += aur
    # земля под горизонтом: снежная равнина, уходящая в дымку
    g0 = np.array(m['sky']['gnd']); de = el[rows:, None, None] * -1
    full = np.zeros((h2, w, 3)); full[:rows] = out; near2 = base[None]
    gfar = np.exp(-(de / 3.2)); gc = g0 * .8 + .2 * base.mean(0); full[rows:] = near2 * gfar + gc * (1 - gfar)
    # рельеф
    e0, e1 = -3., 15.; kx = 2; W, H = w * kx, int((e1 - e0) / 180 * h2) * kx; i0 = int(round((90 - e1) / 180 * h2)); n = H // kx
    if name in ('stanciya', 'port', 'dvor'):
        near_, amp, vis = dict(stanciya=(6., 2.5, 60.), port=(2.0, .62, 3.8), dvor=(8., .8, 26.))[name]
        rg = np.zeros((H, W, 4), f32); A = lambda x: ptr(np.asarray(x, f32))
        cs = np.array(m['col']) / np.pi; ca = (top * .55 + hor * .45) * 1.0
        k1, k2, k3, k4, k5 = [np.asarray(x, f32) for x in (sun, cs, ca, (.075, .068, .066), (.80, .83, .88))]
        lib.hills(W, H, ctypes.c_float(np.radians(e0)), ctypes.c_float(np.radians(e1)), ptr(k1), ctypes.c_float(near_), ctypes.c_float(amp), ctypes.c_float(vis), ptr(k2), ptr(k3), ptr(k4), ptr(k5), ctypes.c_float({'stanciya': 0, 'port': .8, 'dvor': 1.}[name]), ptr(rg))
        al = (rg[..., 3] > 0).astype(f32); f = rg[..., 3:4]; ee = (e1 - (np.arange(H) + .5) / H * (e1 - e0))[:, None, None]
        air = np.repeat(base, kx, 0)[None]; f2 = f * (1 - .55 * np.exp(-np.maximum(ee, 0) / {'stanciya': 1.1, 'port': 3., 'dvor': 1.2}[name])); c = rg[..., :3] * f2 + air * (1 - f2) * {'stanciya': np.array([.86, .93, 1.02]), 'port': 1., 'dvor': np.array([.92, .97, 1.03])}[name]
        al = al * ss(-1.0, .05, ee[..., 0]).astype(f32); c = down_r(c * al[..., None], kx); al = down_r(al, kx)[..., None]; full[i0:i0 + n] = full[i0:i0 + n] * (1 - al) + c
    # силуэты
    def lay(mask, col, haze, e_h):
        n = mask.shape[0]; ee = (e1 - (np.arange(n) + .5) / n * (e1 - e0))[:, None, None]; f = (1 - haze) * (1 - .75 * np.exp(-np.maximum(ee, 0) / e_h))
        c = np.asarray(col) * f + base[None] * (1 - f); a = mask[..., None] * ss(-.9, .05, ee); full[i0:i0 + n] = full[i0:i0 + n] * (1 - a) + c * a
    s = Sil(w, e0, e1)
    if name == 'port':
        s.new()
        for a in np.arange(-180, 180, 7.): s.at(a + r.uniform(-2, 2), 900); x = r.uniform(20, 60); s.rect(-x, x, 0, r.uniform(8, 20))
        for a in (-150, -118, -40, -28, 62, 95, 160): s.at(a + r.uniform(-5, 5), 950); gantry(s, r.uniform(62, 74), r.choice([-1, 1]))
        lay(s.get(), hor * .2, .72, 3.0); s.new()
        for a in np.arange(-180, 180, 5.):
            if r.random() < .5: s.at(a, 480); x = r.uniform(10, 26); s.rect(-x, x, 0, r.uniform(5, 13))
        for a in (-168, -98, -75, 8, 24, 48, 118, 139): s.at(a + r.uniform(-4, 4), r.uniform(420, 520)); crane(s, r, r.uniform(40, 50), r.uniform(.75, 1.15), r.choice([-1, 1]))
        lay(s.get(), hor * .13, .47, 2.2)
    if name == 'dvor':
        s.new(); trees(s, r, -180, 180, 900, 17, 4); lay(s.get(), np.array([.10, .12, .14]) * lum(hor), .52, 1.0)
        s.new(); tops = []; win = Image.new('L', (s.W, s.H)); 
        for a in list(np.arange(-172, 180, 14.)):
            if r.random() < .72:
                s.at(a + r.uniform(-4, 4), r.uniform(380, 560)); fl = r.choice([5, 5, 9, 9, 12]); hb = fl * 2.85 + 1.6; L = r.uniform(18, 46); s.rect(-L, L, 0, hb)
                for x in np.arange(-L + 6, L - 4, 14): s.rect(x - 1.6, x + 1.6, hb, hb + 2.4)
                s.bar(-L * .3, hb, -L * .3, hb + 6, .3)
                mm = s.im; s.im = win; s.d = ImageDraw.Draw(win)
                for f in range(fl):
                    for x in np.arange(-L + 1.6, L - 1.6, 3.0): s.rect(x, x + 1.5, f * 2.85 + 1.9, f * 2.85 + 3.4)
                s.im = mm; s.d = ImageDraw.Draw(mm)
        ms = s.get(); wn = down_r(np.asarray(win, f32) / 255, s.k); lit = ss(-.4, .7, np.cos(np.radians(az - np.degrees(np.arctan2(sun[0], -sun[2])) - 180)))[None, :, None]
        wall = np.array([.42, .44, .48]) * lum(hor) * .55 + np.array(m['col']) / np.pi * .30 * lit; nn = fbm2(w, ms.shape[0], 8, w * .01, .2) * .04 + 1
        lay(ms, wall * nn[..., None] * (1 - .55 * wn[..., None]), .24, .8)
        for a, d, hp in ((-61, 1500, 95), (-57.5, 1500, 95), (34, 1300, 80), (143, 1700, 110)):   # трубы ТЭЦ и дым
            s.new(); s.at(a, d); s.poly([(-4.5, 0), (4.5, 0), (2.7, hp), (-2.7, hp)]); lay(s.get(), wall * .8, .45, .9); smoke(full, el, az, a, np.degrees(np.arctan2(hp, d)), 26, 1.25, r, hor, m, sun)
        for _ in range(9): a = r.uniform(-180, 180); smoke(full, el, az, a, 1.6, 9, .45, r, hor, m, sun, .5)
        s.new(); trees(s, r, -180, 180, 210, 10.5, 2.6); q = s.get(); gate = ss(-.5, .4, fbm2(w, 4, 77, w * .09, 1.)[0])[None]; lay(q * gate, np.array([.055, .06, .062]) * lum(hor) * 1.3, .10, .35)
    if name == 'angar':
        s.new(); trees(s, r, -180, 180, 420, 16, 3.5); lay(s.get(), np.array([.09, .10, .10]) * lum(hor), .4, .8)
    return full, dict(sun=sun, gnd=g0)


def down_r(a, k): H, W = a.shape[0] // k, a.shape[1] // k; return a.reshape(H, k, W, k, *a.shape[2:]).mean((1, 3))


def smoke(full, el, az, a0, e0, L, wid, r, hor, m, sun, op=.85):
    # столб дыма: клубы поднимаются и сносятся ветром вправо
    n = 170; w = full.shape[1]; T = np.zeros(full.shape[:2]); S = T.copy(); ppd = w / 360
    for i in range(n):
        t = (i + r.random()) / n; a = a0 + L * t ** 1.15 + r.normal(0, .18 + wid * t * .5) * .6; e = e0 + 5.2 * wid * (1 - np.exp(-3.2 * t)) + r.normal(0, .10 + wid * t * .55) * .8; R = (.13 + wid * .85 * t ** .8) * r.uniform(.5, 1.15)
        cx, cy = ((a + 180) % 360) * ppd, (90 - e) * ppd; q = int(R * ppd * 2.2) + 2; yy = np.arange(max(0, int(cy) - q), min(full.shape[0], int(cy) + q)); xx = np.arange(int(cx) - q, int(cx) + q)
        d2 = ((yy[:, None] - cy) ** 2 + (xx[None] - cx) ** 2) / (R * ppd) ** 2; g = np.exp(-d2 * 1.6) * (1 - t) ** 1.1 * .5; I = np.ix_(yy, xx % w); T[I] += g; up = (cy - yy[:, None]) / (R * ppd); S[I] += g * np.clip(.55 + .45 * up, 0, 1)
    sh = S / np.maximum(T, 1e-6); nz = fbm2(w, full.shape[0], int(a0 * 7) % 997 + 1, 26, .5); al = 1 - np.exp(-np.maximum(T * (1 + .35 * nz), 0) * 1.5); al = np.clip(al * op, 0, 1)[..., None]
    lit = np.array(m['col']) / np.pi * .42 * sh[..., None] + np.asarray(hor) * .62
    full[:] = full * (1 - al) + lit * al


def main():
    a = sys.argv[1:]; w = 2048
    if '--w' in a: i = a.index('--w'); w = int(a[i + 1]); del a[i:i + 2]
    M = karta(); lib = clib(); jf = f'{OUT}/sky.json'; J = json.load(open(jf)) if os.path.exists(jf) else {}
    for name in a or SC:
        L, info = render(name, lib, M, w); L = np.maximum(L, 0)
        gain = float(np.clip(np.percentile(L.max(-1), 99.6) * 1.05, .6, 6)); x = L / gain
        mxc = x.max(-1, keepdims=True); kx = np.where(mxc > .75, .75 + .25 * (1 - np.exp(-(mxc - .75) / .25)), mxc) / np.maximum(mxc, 1e-6); x = x * kx
        e = lin2srgb(x) * 255; r = np.random.default_rng(1); e = e + (r.random(e.shape[:2]) - r.random(e.shape[:2]))[..., None] * .9
        C = np.clip(np.round(e), 0, 255).astype(np.uint8); q = webp(C, f'{OUT}/sky_{name}.webp', 158 if w == 2048 else 60)
        D = srgb2lin(np.asarray(Image.open(f'{OUT}/sky_{name}.webp').convert('RGB'), float) / 255) * gain; h = D.shape[0]; el = (.5 - (np.arange(h) + .5) / h) * 180; cw = np.cos(np.radians(el))
        av = lambda s: [round(float(v), 4) for v in (D[s] * cw[s][:, None, None]).sum((0, 1)) / cw[s].sum() / D.shape[1]]
        J[name] = dict(file=f'sky_{name}.webp', gain=round(gain, 4), top=av(el > 45), hor=av((el > 0) & (el < 12)), gnd=av(el < -5), skyline=av((el > -1) & (el < 1)), sun=[round(float(v), 4) for v in info['sun']])
        json.dump(J, open(jf, 'w'), ensure_ascii=False, indent=1); print(name, q, J[name], flush=True)


if __name__ == '__main__': main()
