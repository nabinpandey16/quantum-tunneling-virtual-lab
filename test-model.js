const M=require('./model.js'),assert=require('node:assert/strict');let n=0;
function near(a,b,e=1e-8){assert(Math.abs(a-b)<=e*Math.max(1,Math.abs(b)),a+' != '+b);n++}
let base={...M.DEFAULT};for(let V of [0,1,5,12])for(let E of [.15,.6,1,2,5,12,20])for(let width of [.25,1,2.5]){
 let p={...base,E,V,width,geometry:'single'},s=M.scatter(p);near(s.T,M.analytical(E,V,width));near(s.T+s.R,1,1e-7);
 for(let x of [s.left-.1,s.left,s.left+.05,s.right-.05,s.right,s.right+.1]){let q=M.stationary(p,x,s);near(2*(q.psi.r*q.der.i-q.psi.i*q.der.r),2*Math.sqrt(E)*s.T,1e-6)}
}
for(let E of [.15,.4,1,2,5,12,20])for(let width of [.25,1,2.5])for(let gap of [.25,2,5]){
 let p={...base,E,width,gap,geometry:'double'},s=M.scatter(p);near(s.R+s.T,1,1e-6);assert(s.T>=0&&s.T<=1+1e-7);
 for(let edge of [s.left,-gap/2,gap/2,s.right]){let a=M.stationary(p,edge-1e-8,s),b=M.stationary(p,edge+1e-8,s);near(a.psi.r,b.psi.r,1e-5);near(a.psi.i,b.psi.i,1e-5);near(a.der.r,b.der.r,1e-5);near(a.der.i,b.der.i,1e-5)}
}
let p={...base,V:0},state=M.packet(p,1024,160,.01),q=M.probabilities(state);near(q.total,1);let r0=state.re.slice(),i0=state.im.slice();M.fft(r0,i0);M.fft(r0,i0,true);near(Math.max(...r0.map((x,i)=>Math.abs(x-state.re[i]))),0,1e-10);M.advance(state,200);q=M.probabilities(state);near(q.total,1,1e-9);near(q.meanX,-22+2*Math.sqrt(p.E)*2,1e-5);
let tunnel=M.packet({...base,V:4,E:2,width:1,sigma:3},2048,160,.008);M.advance(tunnel,2400);q=M.probabilities(tunnel);near(q.total,1,1e-8);assert(q.edge<.001);assert(q.inside<.015);near(q.right,tunnel.reference,.005);console.log('Packet benchmark: right',q.right,'spectral prediction',tunnel.reference,'edge',q.edge);
let fine=M.packet({...base,V:4,E:2,width:1,sigma:3},4096,160,.004);M.advance(fine,4800);let f=M.probabilities(fine);near(f.total,1,1e-8);near(q.right,f.right,.005);console.log('Refined packet right',f.right);
let r=M.rng(20261225),a=M.detection(0,100,r),b=M.detection(1,100,r);near(a.f,0);near(b.f,1);assert(a.hi>0&&b.lo<1);console.log(n+' numerical assertions passed: analytic barriers, flux conservation, continuity, FFT, packet normalization and convergence, detectors.');
