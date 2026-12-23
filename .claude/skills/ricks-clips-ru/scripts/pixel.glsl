#version 330
in vec3 P,N,Q;
in vec2 U;
flat in vec4 C;
flat in int K;
flat in float E;
uniform float now,day,fx;
uniform vec3 eye;
uniform sampler2D pic;
out vec4 o;
float hash(vec2 v){
 vec3 p=fract(vec3(v.xyx)*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);
}
float noise(vec2 x){
 vec2 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
}
float fb(vec2 p){return .58*noise(p)+.27*noise(p*2.32)+.15*noise(p*6.9);}
void main(){
 vec3 v=eye-P;float d=length(v);v/=d;
 vec3 n=normalize(N),col=C.rgb;float a=C.a;
 vec2 u=U*2.-1.;float rr=dot(u,u);
 float haze=1.-exp(-max(0.,d-1.5)*mix(.088,.027,day));
 vec3 fog=mix(vec3(.225,.264,.478),vec3(1.,.789,.593),day);
 if(K==7){o=vec4(col,max(0.,1.-rr)*max(0.,1.-rr)*a*(1.-haze));return;}
 if(K==10){o=vec4(col*1.38,a*max(0.,exp(-4.5*rr)-.012)*.64);return;}
 if(K==11){o=vec4(col*1.6,a*max(0.,1.-rr));return;}
 if(K==12||K==14){
  float b=fb(u*3.+Q.xy+vec2(now*.4,now*.53));
  float p=1.-smoothstep(.16,.85,rr+.52*(b-.5));
  o=vec4(col*(.79+.4*b-.17*u.y),a*p*(K==12?1.:.33+b));return;
 }
 if(K==13){
  float x=u.x+.19*sin(u.y*4.+now*13.)*(.6-u.y),l=length(vec2(x*(1.22-.61*u.y),u.y-.12));
  o=vec4(mix(vec3(2.,1.5,.52),vec3(1.7,.32,.02),smoothstep(.1,.89,l)),1.-smoothstep(.65,.94,l));return;
 }
 if(K==16){
  float h=max(0.,-v.y);
  vec2 p=v.xz/(h+.09);
  float b=smoothstep(.48,.81,fb(p*1.7+now*.028));
  vec3 sky=mix(vec3(1.,.8,.55),mix(vec3(.39,.72,1.),vec3(.11,.31,.71),smoothstep(.1,.82,h)),smoothstep(0.,.35,h));
  sky=mix(sky,vec3(1.,.953,.88),b*.85);
  float sun=distance(-v,normalize(vec3(-.37,.32,-1.)));
  o=vec4(sky+vec3(1.,.81,.52)*(.32*exp(-3.4*sun)+2.*exp(-10.*sun)+1.-smoothstep(.08,.09,sun)),1.);return;
 }
 if(K==9){
  vec4 base=texture(pic,U);
  if(base.a<.31)discard;
  col=base.rgb*C.rgb;
  col*=mix(vec3(.95,.94,1.02),vec3(1.05,1.,.95),day);
  col+=vec3(.06,.031,.014)*max(0.,.61-U.x);
  o=vec4(mix(col,fog,haze*.7),1.);return;
 }
 if(K==8){
  float stripe=sin(Q.x*44.+Q.y*22.+v.x*9.);
  float fres=1.-abs(dot(n,v));
  o=vec4(mix(col,vec3(1.),.35),a*(.23+.95*pow(fres,3.)+.75*smoothstep(.69,.8,stripe)));return;
 }
 if(K==4){o=vec4(mix(col*1.52,fog,haze*.7),1.);return;}
 if(K==1){
  vec2 p=vec2(Q.x+Q.z,Q.y*.16);
  float knots=fb(p*8.);
  vec2 w=vec2(118.*p.x+6.*knots,p.y*9.);
  float f=noise(w)*.78+.22*noise(w*4.2);
  col*=.68+.38*f+.36*knots-.12*smoothstep(.73,.76,f);
 }
 if(K==3||K==6||K==15){
  vec2 p=vec2(P.x+P.z*.815,P.y+P.x*.29+.05*P.z);
  if(K==6)p=P.xz;
  float g=fb(p*vec2(4.,10.))+noise(p*78.)*.24;
  float sel=sin(p.y*22.+fb(p*2.)*7.);
  col*=.69+.54*g+(K==6?0.:.08*sel+.12*smoothstep(.86,.98,sel));
  if(K==15)col+=vec3(.09,.085,.11)*smoothstep(.92,.99,g);
 }
 float m=K==2?1.:0.;
 float rim=pow(1.-abs(dot(n,v)),3.);
 vec3 sun=normalize(vec3(-.55,.87,.4));
 vec3 ref=reflect(-v,n);
 vec3 electric=vec3(.46,.57,.97);
 vec3 light=vec3(-1.47,2.28,3.8*floor((P.z+1.9)/3.8))-P;
 float dist=length(light);
 light/=max(dist,.001);
 float lamp=1.43/(.44+dist*dist*.78);
 float df=max(0.,dot(n,sun));
 vec3 key=vec3(1.,.747,.436);
 vec3 fill=(.67+.33*n.y)*vec3(.54,.57,.79);
 vec3 L=fill*.78+(key*df*.86)+max(0.,dot(n,light))*key*lamp+electric*max(0.,dot(n,vec3(.5,.22,-.8)))*.82;
 L+=vec3(1.,.29,.037)*fx*max(0.,.3-dot(n,vec3(0.,-.3,1.)))*1.55;
 L=mix(L,fill+vec3(.94,.78,.56)*df+key*max(0.,-n.z)*.35,day);
 L*=.71+.29*smoothstep(.0,.48,P.y);
 if(K==6||K==15)L*=.64+.36*smoothstep(0.,.25,abs(mod(P.z+1.9,3.8)-1.9));
 float sp=pow(max(dot(ref,sun),0.),33.)+lamp*pow(max(dot(ref,light),0.),23.);
 col=col*L+key*sp*(.04+.63*m)+rim*vec3(.08,.10,.17);
 if(K==2){
  float edge=smoothstep(.47,.59,ref.y)-.7*smoothstep(.73,.82,ref.y);
  col+=C.rgb*(.31*edge+.12*smoothstep(-.6,-.57,ref.y))+.19*rim+.29*vec3(.83,.82,.8)*pow(abs(ref.x),19.);
  col+=vec3(.12,.154,.21)*smoothstep(.83,.89,ref.z);
 }
 if(K==15)col+=vec3(.12,.15,.26)*pow(max(0.,ref.z),8.);
 o=vec4(mix(col,fog,haze),a);
}
