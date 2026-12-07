import{n as e}from"./BLXQ4ufn.js";var t=e({default:()=>n}),n=`#version 320 es
// One triangle that covers the screen: every full-screen pass uses it.
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;export{t as n,n as t};