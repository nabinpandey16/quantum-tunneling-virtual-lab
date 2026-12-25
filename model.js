/* 1-D dimensionless quantum scattering: i*dψ/dt = -d²ψ/dx² + Vψ. */
(function(root){
'use strict';
const C=(r=0,i=0)=>({r,i}),add=(a,b)=>C(a.r+b.r,a.i+b.i),mul=(a,b)=>C(a.r*b.r-a.i*b.i,a.r*b.i+a.i*b.r),scale=(a,s)=>C(a.r*s,a.i*s),div=(a,b)=>{let d=b.r*b.r+b.i*b.i;return C((a.r*b.r+a.i*b.i)/d,(a.i*b.r-a.r*b.i)/d)},norm=a=>a.r*a.r+a.i*a.i,expi=a=>C(Math.cos(a),Math.sin(a));
const DEFAULT={E:2,V:5,width:1,gap:2,sigma:3,geometry:'single'};
function segments(p){let a=p.width,d=p.gap;if(p.geometry==='double')return [{l:-d/2-a,r:-d/2,V:p.V},{l:-d/2,r:d/2,V:0},{l:d/2,r:d/2+a,V:p.V}];return [{l:-a/2,r:a/2,V:p.V}]}
function potential(p,x){for(const s of segments(p))if(x>=s.l&&x<s.r)return s.V;return 0}
function mat(E,V,d){const q=E-V;if(Math.abs(q)<1e-12)return [1,d,0,1];let k=Math.sqrt(Math.abs(q)),z=k*d,co=q>0?Math.cos(z):Math.cosh(z),si=q>0?Math.sin(z):Math.sinh(z);return [co,si/k,-q*si/k,co]}
function product(A,B){return [A[0]*B[0]+A[1]*B[2],A[0]*B[1]+A[1]*B[3],A[2]*B[0]+A[3]*B[2],A[2]*B[1]+A[3]*B[3]]}
function apply(A,u,v){return [add(scale(u,A[0]),scale(v,A[1])),add(scale(u,A[2]),scale(v,A[3]))]}
function scatter(p){if(!(p.E>0))throw Error('E must be positive');let k=Math.sqrt(p.E),ss=segments(p),M=[1,0,0,1];for(let s of ss)M=product(mat(p.E,s.V,s.r-s.l),M);let [a,b,c,d]=M,t=div(C(2),C(a+d,c/k-k*b)),r=add(mul(t,C(d,-k*b)),C(-1));return {T:norm(t),R:norm(r),t,r,k,segments:ss,left:ss[0].l,right:ss.at(-1).r}}
function stationary(p,x,sol=scatter(p)){
 let {left,right,k,t,r,segments:ss}=sol;
 if(x<left){let phase=k*(x-left),a=expi(phase),b=mul(r,expi(-phase));return {psi:add(a,b),der:mul(C(0,k),add(a,scale(b,-1)))}}
 if(x>=right){let v=mul(t,expi(k*(x-right)));return {psi:v,der:mul(C(0,k),v)}}
 let psi=t,der=mul(C(0,k),t);for(let j=ss.length-1;j>=0;j--){let s=ss[j],to=Math.max(x,s.l);[psi,der]=apply(mat(p.E,s.V,to-s.r),psi,der);if(x>=s.l)break}return {psi,der}
}
function analytical(E,V,a){if(V===0)return 1;let q=E-V;if(Math.abs(q)<1e-12)return 1/(1+V*a*a/4);let s=q>0?Math.sin(Math.sqrt(q)*a):Math.sinh(Math.sqrt(-q)*a);return 1/(1+V*V*s*s/(4*E*Math.abs(q)))}
function wkb(p){return p.geometry==='single'&&p.E<p.V?Math.exp(-2*Math.sqrt(p.V-p.E)*p.width):null}
function fft(re,im,inverse=false){const n=re.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let len=2;len<=n;len<<=1){let phi=(inverse?2:-2)*Math.PI/len,c0=Math.cos(phi),s0=Math.sin(phi);for(let i=0;i<n;i+=len){let c=1,s=0;for(let j=0;j<len/2;j++){let u=i+j,v=u+len/2,ar=re[v]*c-im[v]*s,ai=re[v]*s+im[v]*c;re[v]=re[u]-ar;im[v]=im[u]-ai;re[u]+=ar;im[u]+=ai;let cc=c*c0-s*s0;s=s*c0+c*s0;c=cc}}}if(inverse)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}}
function packet(p,N=2048,L=160,dt=.008){if((N&(N-1))!==0)throw Error('FFT grid needs power of 2');const ss=segments(p),dx=L/N,re=new Float64Array(N),im=new Float64Array(N),x=new Float64Array(N),v=new Float64Array(N),pc=new Float64Array(N),ps=new Float64Array(N),kc=new Float64Array(N),ks=new Float64Array(N),k0=Math.sqrt(p.E),x0=-22;let sum=0;
 for(let j=0;j<N;j++){x[j]=-L/2+j*dx;v[j]=ss.reduce((sum,s)=>sum+s.V*Math.max(0,Math.min(s.r,x[j]+dx/2)-Math.max(s.l,x[j]-dx/2))/dx,0);let z=(x[j]-x0)/(2*p.sigma),a=Math.exp(-z*z);re[j]=a*Math.cos(k0*x[j]);im[j]=a*Math.sin(k0*x[j]);sum+=a*a*dx;let pv=-v[j]*dt/2,kv=2*Math.PI*(j<N/2?j:j-N)/L,ph=-kv*kv*dt;pc[j]=Math.cos(pv);ps[j]=Math.sin(pv);kc[j]=Math.cos(ph);ks[j]=Math.sin(ph)}
 for(let j=0;j<N;j++){re[j]/=Math.sqrt(sum);im[j]/=Math.sqrt(sum)}let fr=re.slice(),fi=im.slice();fft(fr,fi);let total=0,pred=0,negative=0,meanE=0;for(let j=0;j<N;j++){let k=2*Math.PI*(j<N/2?j:j-N)/L,w=fr[j]**2+fi[j]**2;total+=w;meanE+=w*k*k;if(k>1e-10){if(w>1e-18)pred+=w*scatter({...p,E:k*k}).T}else negative+=w}
 return {p:{...p},N,L,dx,dt,x,v,re,im,pc,ps,kc,ks,time:0,steps:0,reference:pred/total,negative:negative/total,meanE:meanE/total,ss}}
function rotate(re,im,c,s){for(let j=0;j<re.length;j++){let a=re[j],b=im[j];re[j]=a*c[j]-b*s[j];im[j]=a*s[j]+b*c[j]}}
function advance(state,n=1){for(let i=0;i<n;i++){rotate(state.re,state.im,state.pc,state.ps);fft(state.re,state.im);rotate(state.re,state.im,state.kc,state.ks);fft(state.re,state.im,true);rotate(state.re,state.im,state.pc,state.ps);state.steps++}state.time=state.steps*state.dt;return state}
function probabilities(state){let left=0,inside=0,right=0,edge=0,meanX=0,lo=state.ss[0].l,hi=state.ss.at(-1).r;for(let j=0;j<state.N;j++){let x=state.x[j],w=(state.re[j]**2+state.im[j]**2)*state.dx;meanX+=w*x;if(x<lo)left+=w;else if(x>=hi)right+=w;else inside+=w;if(Math.abs(x)>state.L/2-10)edge+=w}return {left,inside,right,total:left+inside+right,edge,meanX}}
function rng(seed){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
function detection(T,n,random){let hits=0;for(let i=0;i<n;i++)if(random()<T)hits++;let f=hits/n,z=1.959964,d=1+z*z/n,center=(f+z*z/(2*n))/d,span=z*Math.sqrt(f*(1-f)/n+z*z/(4*n*n))/d;return {n,hits,f,lo:Math.max(0,center-span),hi:Math.min(1,center+span)}}
function spectrum(p,max=12,count=1200){return Array.from({length:count+1},(_,i)=>{let E=.05+(max-.05)*i/count;return {E,T:scatter({...p,E}).T}})}
const api={C,add,mul,scale,norm,mat,segments,potential,scatter,stationary,analytical,wkb,fft,packet,advance,probabilities,rng,detection,spectrum,DEFAULT};if(typeof module!=='undefined')module.exports=api;else root.QT=api;
})(typeof window==='undefined'?globalThis:window);
