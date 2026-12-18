// Colonne de lumière v9, 6644ccd. Même contexte et même horloge que le chapitre ADN.
function createFilaments(gl){
const K=46,TR=9,TL=70;
const L=[],Pt=[];let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
for(let k=0;k<K;k++){
  for(let j=0;j<64;j++){const ph=j/64*6.2832+rnd()*.05,s=rnd();for(let i=0;i<16;i++)L.push(i/16,ph,k,s,(i+1)/16,ph,k,s);}
  [0,.04,.5,.96,1].forEach(t=>{const s=rnd();for(let j=0;j<44;j++)L.push(t,j/44*6.2832,k,s+2,t,(j+1)/44*6.2832,k,s+2);});
  for(let j=0;j<3;j++)Pt.push(.5+(rnd()-.5)*.2,rnd()*6.2832,k,10+rnd());
  for(let j=0;j<26;j++)Pt.push(rnd(),rnd()*6.2832,k,rnd());
}
const COMMON='uniform float uRot,uOff,uF,uAsp,uD,uCx,uT,uFocus,uTilt;'+
'vec4 proj(vec3 q){float c=cos(uRot),s=sin(uRot);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);float ct=cos(uTilt),st=sin(uTilt);q=vec3(q.x,q.y*ct-q.z*st,q.y*st+q.z*ct);float w=uD-q.z;return vec4(q.x*uF/uAsp+uCx*w,q.y*uF,0.,w);}';
const VS='attribute vec4 a;'+COMMON+'uniform float uPt,uMix;varying vec4 vC;varying float vP;'+
'void main(){float t=a.x,ph=a.y,k=a.z,sd=fract(a.w),core=step(9.5,a.w),ring=step(1.5,a.w)*(1.-core);'+
'float lip=pow(abs(2.*t-1.),2.4),sc=.82+.22*sin(k*.21+.6);'+
'ph+=(1.-ring)*.1*sin(t*8.+sd*40.+uT*.5);'+
'float r=(.22+.7*lip)*sc;r*=1.+lip*(.34*cos(2.*ph+k*.7)+.14*cos(3.*ph+k*1.3+1.));r+=(1.-ring)*.035*sin(t*13.+sd*60.+uT*.8);r*=mix(1.,.25,core);'+
'vec3 q=vec3(r*cos(ph)+sin(k*.19+1.)*.14,-(k+(t-.5)*.9)+uOff,r*sin(ph)+sin(k*.33)*.3);'+
'gl_Position=proj(q);float near=exp(-pow(abs(k-uFocus)/2.6,2.)),depth=clamp(1.-(gl_Position.w-uD+1.5)/3.,0.,1.);'+
'vec3 blue=vec3(.19,.31,.94),vio=vec3(.56,.3,1.),hot=vec3(1.,.72,.86);'+
'vec3 col=mix(blue,vio,.5+.5*sin(k*.9+ph*1.+uT*.25))+vec3(.75,.8,1.)*pow(lip,3.)*.9;'+
'float I=(.1+.5*lip+.35*ring)*(.4+.6*depth)*(.75+.9*near);'+
'if(uPt>.5){float tw=.5+.5*sin(uT*(1.+sd*3.)+sd*50.);if(core>.5){col=mix(vio,hot,.65);I=(.3+.5*near)*(.6+.4*tw);gl_PointSize=uPt*(26.+30.*near)/gl_Position.w;}else{col=vec3(.8,.85,1.);I=.55*tw*(.3+.7*depth);gl_PointSize=uPt*(2.2+3.*sd)/gl_Position.w;}}'+
'vC=vec4(col,I*uMix);vP=uPt;}';
const FS='precision mediump float;varying vec4 vC;varying float vP;void main(){float f=1.;if(vP>.5){float d=length(gl_PointCoord-.5)*2.;f=pow(max(1.-d,0.),2.2);}vec3 c=vC.rgb*vC.a*f;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}';
const VS2='attribute vec4 a;'+COMMON+'varying vec4 vC;varying float vP;void main(){gl_Position=proj(a.xyz);float h=pow(a.w,2.);vC=vec4(mix(vec3(.4,.35,1.),vec3(.9,.9,1.),h),a.w*.85);vP=0.;}';
function mk(vs,fs){const p=gl.createProgram();[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o);});
  gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
  const U={};['uRot','uOff','uF','uAsp','uD','uCx','uT','uFocus','uTilt','uPt','uMix'].forEach(n=>U[n]=gl.getUniformLocation(p,n));return {p,U};}
const A=mk(VS,FS),B=mk(VS2,FS);if(!A||!B)return;
const bL=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bL);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.STATIC_DRAW);
const bP=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bP);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(Pt),gl.STATIC_DRAW);
const nL=L.length/4,nP=Pt.length/4,tr=new Float32Array(TR*TL*4),bT=gl.createBuffer();
const orb=Array.from({length:TR},(_,i)=>({r:1.3+rnd()*1.9,y:(rnd()-.5)*9,sp:(.35+rnd()*.5)*(i%2?1:-1),ph:rnd()*6.28,tl:.25+rnd()*.5,e:.55+rnd()*.45,len:.03+rnd()*.03}));

let spin=0;
return function render(progress,T,dpr,weight){
  const W=gl.drawingBufferWidth/dpr,H=gl.drawingBufferHeight/dpr;
  const F=1/Math.tan(17.5*Math.PI/180),ppu=H/(8.5-progress*3),D=F*H/(2*ppu);
  const axis=W*.5,off=12+progress*10,rot=-progress*3+Math.sin(T*.3)*.2;
  gl.enableVertexAttribArray(0);
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE);
  const set=o=>{gl.useProgram(o.p);const U=o.U;gl.uniform1f(U.uRot,rot);gl.uniform1f(U.uOff,off);gl.uniform1f(U.uF,F);gl.uniform1f(U.uAsp,W/H);gl.uniform1f(U.uD,D);gl.uniform1f(U.uCx,(axis/W)*2-1);gl.uniform1f(U.uT,T);gl.uniform1f(U.uFocus,off);gl.uniform1f(U.uTilt,-.2);return U;};
  
  let U=set(A);gl.uniform1f(U.uMix,weight);gl.bindBuffer(gl.ARRAY_BUFFER,bL);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.uniform1f(U.uPt,0);gl.drawArrays(gl.LINES,0,nL);
  gl.bindBuffer(gl.ARRAY_BUFFER,bP);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.uniform1f(U.uPt,dpr*ppu*D/F*.02);gl.drawArrays(gl.POINTS,0,nP);
  /* traînées : des filaments de lumière en orbite, plus vifs quand on défile */
  spin+=.016;let o=0;
  for(const b of orb){for(let j=0;j<TL;j++){const a=b.ph+spin*b.sp*2.2-j*b.len*Math.sign(b.sp),rr=b.r*(1+.25*Math.sin(a*2+b.ph));
      tr[o++]=Math.cos(a)*rr;tr[o++]=b.y+Math.sin(a+b.ph)*b.r*b.tl+Math.sin(spin*.3+b.ph)*.6;tr[o++]=Math.sin(a)*rr*b.e;tr[o++]=weight*Math.pow(1-j/TL,1.6);}}
  U=set(B);gl.uniform1f(U.uRot,rot*.3);gl.bindBuffer(gl.ARRAY_BUFFER,bT);gl.bufferData(gl.ARRAY_BUFFER,tr,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  for(let i=0;i<TR;i++)gl.drawArrays(gl.LINE_STRIP,i*TL,TL);

  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
};
}
