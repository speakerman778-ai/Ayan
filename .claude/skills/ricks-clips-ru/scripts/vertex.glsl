#version 330
in vec3 pos,nor;
in vec2 uv;
in mat4 model;
in vec4 color;
in vec2 attr;
uniform mat4 VP;
uniform mat3 viewR;
out vec3 P,N,Q;
out vec2 U;
flat out vec4 C;
flat out int K;
flat out float E;
void main(){
 K=int(attr.x+.5);E=attr.y;U=uv;C=color;
 P=(model*vec4(pos,1.)).xyz;
 N=normalize(transpose(inverse(mat3(model)))*nor);
 Q=pos*vec3(length(model[0].xyz),length(model[1].xyz),length(model[2].xyz));
 if(K>=10 && K<=14)P=model[3].xyz+viewR*Q;
 gl_Position=VP*vec4(P,1.);
}
