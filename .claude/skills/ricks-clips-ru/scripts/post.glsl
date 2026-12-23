#version 330
in vec2 uv;
uniform sampler2D film,depth,letter;
uniform float focus,blur,capscale,flash,zoom,now;
out vec4 outColor;
float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec2 p=vec2(uv.x,1.-uv.y);
 float z=.016/(1.00016-texture(depth,p).x);
 float b=clamp(abs(1.-focus/z)*blur,0.,.01);
 vec2 s=vec2(1.,.5625);
 vec3 co=texture(film,p).rgb;
 vec3 l=vec3(0.);
 float t=rand(gl_FragCoord.xy+fract(now)*.1);
 for(int i=0;i<12;i++){
  float j=(float(i)+t)/12.;
  vec2 dir=vec2(cos(j*30.),sin(j*30.))*s;
  vec3 x=texture(film,p+dir*(.00058+b)*sqrt(j)+(p-.5)*(j-.5)*zoom).rgb;
  co+=x;
  vec3 y=texture(film,p+dir*.042*j).rgb;
  l+=max(vec3(0.),y-.79);
 }
 co=co/13.+l*.044;
 co=(co-.42)*1.075+.42;
 co=mix(co,vec3(dot(co,vec3(.22,.68,.10))),-.11);
 co=co*(1.-.49*dot(p-.5,p-.5))+.017+vec3(.013,.003,.024);
 co+=vec3(1.,.83,.53)*flash+.016*(t-.5);
 vec2 a=(uv-vec2(.5,.704))*vec2(1.,1920./180.)/capscale+.5;
 if(abs(a.y-.5)<.5 && abs(a.x-.5)<.5){
  vec4 x=texture(letter,a);co=mix(co,x.rgb,x.a);
 }
 outColor=vec4(co,1.);
}
