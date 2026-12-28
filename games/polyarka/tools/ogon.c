/* Огонь, взрыв и клуб дыма: трёхмерная симуляция горячего газа, снятая сбоку в раскадровку.
   ./ogon boom|fire|smoke кадров подшагов файл.raw   — на кадр 128x128, три байта: жар, свет, плотность */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#ifdef _OPENMP
#include <omp.h>
#endif
#define N 96
#define NY 112
#define S (N*N*NY)
#define I(x,y,z) ((x)+N*((z)+N*(y)))
#define FY for(int y=1;y<NY-1;y++)for(int z=1;z<N-1;z++)for(int x=1;x<N-1;x++)
static float *u,*v,*w,*u0,*v0,*w0,*d,*d0,*t,*t0,*p,*p2,*dv,*cx,*cy,*cz,*cm;
static float *al(void){return calloc(S,4);}
static float cl(float a,float b,float c){return a<b?b:a>c?c:a;}
static float smp(const float*f,float x,float y,float z){x=cl(x,0,N-1.001f);y=cl(y,0,NY-1.001f);z=cl(z,0,N-1.001f);int i=x,j=y,k=z;float a=x-i,b=y-j,c=z-k;const float*q=f+I(i,j,k);
 #define L(o) (q[o]+(q[o+1]-q[o])*a)
 float e=L(0),g=L(N),h=L(N*N),m=L(N*N+N);e+=(g-e)*c;h+=(m-h)*c;return e+(h-e)*b;}
static unsigned h3(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u;n=(n^(n>>13))*1274126177u;return n^(n>>16);}
static float ns(float x,float y,float z){int i=floorf(x),j=floorf(y),k=floorf(z);float a=x-i,b=y-j,c=z-k,r=0;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);for(int q=0;q<8;q++)r+=(h3(i+(q&1),j+(q>>1&1),k+(q>>2))%65536/65535.f)*(q&1?a:1-a)*(q>>1&1?b:1-b)*(q>>2?c:1-c);return r*2-1;}
static float fb(float x,float y,float z){return ns(x,y,z)*.55f+ns(x*2.1f,y*2.1f,z*2.1f)*.3f+ns(x*4.3f,y*4.3f,z*4.3f)*.2f;}
static int mode;static float TM;
static void step(float dt,int fr,int F){
 float cxm=N/2.f;TM+=dt;
 #pragma omp parallel for
 for(int y=0;y<NY;y++)for(int z=0;z<N;z++)for(int x=0;x<N;x++){int i=I(x,y,z);float X=(x-cxm),Z=(z-cxm),r=sqrtf(X*X+Z*Z);
  if(mode==0&&TM<dt*7){float Y=y-14,q=sqrtf(X*X+Y*Y+Z*Z)*(1+.45f*fb(x*.09f,y*.09f,z*.09f));if(q<13){float k=1-q/13;d[i]=fmaxf(d[i],.6f+k);t[i]=fmaxf(t[i],2.2f+k*1.4f);float f=1+.9f*fb(x*.13f+7,y*.13f,z*.13f);u[i]+=X/(q+1)*120*f*dt*9;v[i]+=(Y+7)/(q+1)*105*f*dt*9;w[i]+=Z/(q+1)*120*f*dt*9;}}
  if(mode==1&&y<9){float q=r/(19*(1+.35f*fb(x*.1f,TM*1.7f,z*.1f)));float k=cl((1-q)*2,0,1)*cl(.42f+2.1f*fb(x*.075f,TM*2.4f,z*.075f),0,1);k*=.75f+.45f*sinf(TM*8.5f+3*fb(x*.04f,0,z*.04f));if(k>0){t[i]=fmaxf(t[i],k*2.1f);d[i]=fmaxf(d[i],k*.35f);v[i]+=k*14*dt;}}
  if(mode==2&&TM<dt*5){float Y=y-46,q=sqrtf(X*X+Y*Y+Z*Z)*(1+.4f*fb(x*.08f,y*.08f,z*.08f));if(q<30){d[i]=fmaxf(d[i],1.f*(1-q/34));t[i]=.25f;u[i]+=X*.5f*dt*9+fb(x*.1f,y*.1f,z*.1f)*30*dt*9;v[i]+=Y*.5f*dt*9+fb(x*.1f+9,y*.1f,z*.1f)*30*dt*9;w[i]+=Z*.5f*dt*9;}}
  float bu=mode==0?16:mode==1?58:7;v[i]+=dt*(bu*t[i]-1.5f*d[i]);float tb=mode==0?46:mode==1?190:26;if(d[i]>.02f||t[i]>.05f){float a=TM*(mode==1?1.6f:.7f);u[i]+=dt*tb*fb(x*.075f,y*.075f-a,z*.075f);v[i]+=dt*tb*.5f*fb(x*.075f+31,y*.075f-a,z*.075f);w[i]+=dt*tb*fb(x*.075f+57,y*.075f-a,z*.075f);}}
 /* вихри */
 #pragma omp parallel for
 FY{int i=I(x,y,z);cx[i]=(w[i+N*N]-w[i-N*N]-v[i+N]+v[i-N])*.5f;cy[i]=(u[i+N]-u[i-N]-w[i+1]+w[i-1])*.5f;cz[i]=(v[i+1]-v[i-1]-u[i+N*N]+u[i-N*N])*.5f;cm[i]=sqrtf(cx[i]*cx[i]+cy[i]*cy[i]+cz[i]*cz[i]);}
 float ep=mode==1?16:mode==0?15:7;
 #pragma omp parallel for
 FY{int i=I(x,y,z);float a=cm[i+1]-cm[i-1],b=cm[i+N*N]-cm[i-N*N],c=cm[i+N]-cm[i-N],l=1/(sqrtf(a*a+b*b+c*c)+1e-4f);a*=l;b*=l;c*=l;u[i]+=dt*ep*(b*cz[i]-c*cy[i]);v[i]+=dt*ep*(c*cx[i]-a*cz[i]);w[i]+=dt*ep*(a*cy[i]-b*cx[i]);}
 #pragma omp parallel for
 FY{int i=I(x,y,z);dv[i]=-.5f*(u[i+1]-u[i-1]+v[i+N*N]-v[i-N*N]+w[i+N]-w[i-N]);if(mode==0&&t[i]>1.2f)dv[i]+=(t[i]-1.2f)*16*expf(-TM*5);}
 for(int k=0;k<34;k++){
 #pragma omp parallel for
 FY{int i=I(x,y,z);p2[i]=(p[i-1]+p[i+1]+p[i-N]+p[i+N]+(y>1?p[i-N*N]:p[i])+p[i+N*N]+dv[i])/6;}
 float*q=p;p=p2;p2=q;}
 #pragma omp parallel for
 FY{int i=I(x,y,z);u[i]-=.5f*(p[i+1]-p[i-1]);v[i]-=.5f*(p[i+N*N]-(y>1?p[i-N*N]:p[i]));w[i]-=.5f*(p[i+N]-p[i-N]);if(y==1&&v[i]<0)v[i]=0;}
 #pragma omp parallel for
 FY{int i=I(x,y,z);float a=x-u[i]*dt,b=y-v[i]*dt,c=z-w[i]*dt;u0[i]=smp(u,a,b,c);v0[i]=smp(v,a,b,c);w0[i]=smp(w,a,b,c);d0[i]=smp(d,a,b,c);t0[i]=smp(t,a,b,c);}
 float kd=mode==0?.35f:mode==1?2.6f:.12f,dm=mode==1?2.1f:mode==0?1.1f:.6f;
 #pragma omp parallel for
 FY{int i=I(x,y,z);float T=t0[i];T-=dt*(mode==0?1.15f*T*T*.55f+.55f:mode==1?1.5f*T+1.0f+y*.085f:.05f);u[i]=u0[i]*(1-dm*dt);v[i]=v0[i]*(1-dm*dt);w[i]=w0[i]*(1-dm*dt);d[i]=d0[i]*(1-kd*dt);t[i]=T<0?0:T;}
}
static void shot(unsigned char*o){ /* 128x128: сбоку, солнце сверху слева */
 static float*lt;if(!lt)lt=al();float K=mode==1?.05f:.085f;
 #pragma omp parallel for
 for(int y=NY-1;y>=0;y--)for(int z=0;z<N;z++)for(int x=0;x<N;x++){float s=0;for(int k=1;k<26;k+=2){float X=x-k*.55f,Y=y+k*.78f,Z=z+k*.3f;if(X<0||Y>NY-2||Z>N-2)break;s+=smp(d,X,Y,Z)*2;}lt[I(x,y,z)]=expf(-s*K*1.15f);}
 float sc=mode==1?NY/128.f:NY/128.f;
 #pragma omp parallel for
 for(int j=0;j<128;j++)for(int i=0;i<128;i++){float T=1,L=0,H=0,x=(i-63.5f)*sc+N/2.f,y=(127-j)*sc;if(x>0&&x<N-1)for(float z=1;z<N-1;z+=.8f){float q=smp(d,x,y,z),h=smp(t,x,y,z);if(q<.004f&&h<.02f)continue;float a=1-expf(-q*K*1.9f*.8f);L+=T*a*(.18f+.82f*smp(lt,x,y,z));float e=h>.28f?(h-.28f):0;H+=mode==1?T*e*expf(-e*1.2f)*.06f:T*e*e*.028f;T*=1-a;}
  float A=1-T,ex=cl(fminf(i,127-i)/10.f,0,1)*cl(j/10.f,0,1);A*=ex;H*=ex;unsigned char*c=o+(j*128+i)*3;c[0]=255*cl(1-expf(-H*1.6f),0,1);c[1]=255*cl(A>.003f?L*ex/A:0,0,1);c[2]=255*cl(A,0,1);}
}
int main(int c,char**a){mode=!strcmp(a[1],"boom")?0:!strcmp(a[1],"fire")?1:2;int F=atoi(a[2]),K=atoi(a[3]);float**l[]={&u,&v,&w,&u0,&v0,&w0,&d,&d0,&t,&t0,&p,&p2,&dv,&cx,&cy,&cz,&cm};for(int i=0;i<17;i++)*l[i]=al();FILE*f=fopen(a[4],"wb");unsigned char*o=malloc(128*128*3);float dt=mode==0?.022f:mode==1?.022f:.05f;int pre=mode==1?150:0;for(int i=0;i<pre;i++)step(dt,0,F);for(int i=0;i<F;i++){float q=mode==0?.5f+1.6f*i/F:1;for(int k=0;k<K;k++)step(dt*q,i,F);shot(o);fwrite(o,1,128*128*3,f);}fclose(f);return 0;}
