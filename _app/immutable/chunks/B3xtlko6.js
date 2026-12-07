import{n as e}from"./BLXQ4ufn.js";var t=e({default:()=>n}),n=`#version 450
// See caustics.vert: every fragment of the folded grid adds the light of its ray.
layout(location = 0) in float vLight;
layout(location = 0) out vec4 outColor;

void main() {
	outColor = vec4(vLight);
}
`;export{t as n,n as t};