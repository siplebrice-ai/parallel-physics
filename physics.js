(function (root) {
'use strict';
const catalog={
 mix:{label:'Momentum & impulse',heading:'Momentum & impulse',url:'/parallel-physics/',desc:'Generate three physics problems, customize each part, and print a worksheet with a separate answer key.'},
 impulse:{label:'Force & impulse graphs',heading:'Force & impulse',url:'/parallel-physics/impulse-worksheet/',desc:'Read force–time graphs, calculate impulse, and use the change in momentum to find final velocity.'},
 collision:{label:'Inelastic collisions',heading:'Inelastic collisions',url:'/parallel-physics/inelastic-collision-worksheet/',desc:'Practice momentum conservation and kinetic energy loss with three different cart collisions.'},
 recoil:{label:'Recoil & separation',heading:'Recoil & separation',url:'/parallel-physics/recoil-worksheet/',desc:'Use momentum conservation to predict how two carts separate when a spring releases.'}
};
function rng(s){
 let a=(s+1)>>>0;
 return n=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)%n};
}
const fmt=x=>String(Math.round(x*100)/100).replace('-','−');
const vel=x=>x===0?'at rest':fmt(Math.abs(x))+' m/s '+(x<0?'left':'right');
const m=(x,unit)=>fmt(x)+(unit==='%'?'%':' '+unit);
const choose=(r,a)=>a[r(a.length)];
function part(prompt,ask,value,unit,solution,wrong,r,letter){
 const answer=m(value,unit);
 const known=new Set([answer]);
 const opts=[];
 for(const [v,why] of wrong){
   let label=m(v,unit);
   if(!known.has(label)){known.add(label);opts.push({label,why})}
   if(opts.length===3)break;
 }
 if(opts.length!==3)throw Error('Not enough distinct alternatives');
 for(let i=2;i>0;i--){const j=r(i+1);[opts[j],opts[i]]=[opts[i],opts[j]]}
 const correct=letter??r(4);opts.splice(correct,0,{label:answer,why:solution});
 return {prompt,ask,answer,solution,value,unit,opts,correct};
}
function impulse(r,i,initial){
 const mass=initial?2:choose(r,[1,2,3,4]),u=initial?3:2+r(5),t=initial?6:2*(2+r(3));
 const shape=i%3,peak=initial?8:mass*(3+r(5)),area=[.5,1,.75][shape];
 const j=area*peak*t,d=j/mass,v=u+d;
 const pts=[[[0,0],[.5,1],[1,0]],[[0,1],[1,1]],[[0,0],[.25,1],[.75,1],[1,0]]][shape];
 const explain=['The area is a triangle. J = ½ × '+peak+' × '+t,'The area is a rectangle. J = '+peak+' × '+t,'The rectangle and two triangles give J = ¾ × '+peak+' × '+t][shape]+' = '+fmt(j)+' N·s to the right.';
 const a=part('Find the impulse on the cart.','Show how the graph gives your result.',j,'N·s',explain,[
 [shape===1?j/2:peak*t,shape===1?'Treated the rectangle as a triangle.':'Used the entire enclosing rectangle.'],
 [peak,'Read the peak force instead of finding area.'],[j/mass,'Divided the impulse by the mass.'],[-j,'Reversed the direction of the force.'],[j/2,'Halved the area twice.'],[j*2,'Counted the area twice.']],r);
 const b=part('What is the cart’s final velocity?','Use the change in momentum.',v,'m/s','Δv = J / m = '+fmt(j)+' / '+mass+' = '+fmt(d)+' m/s. Add the starting velocity. v = '+u+' + '+fmt(d)+' = '+fmt(v)+' m/s.',[
 [d,'Found the change in velocity only.'],[u-d,'Subtracted a positive impulse.'],[u+peak*t/mass,'Used the peak force for the full time.'],[u+j,'Treated impulse as a velocity change.'],[d-u,'Subtracted the initial velocity.'],[u+d/2,'Halved the velocity change.']],r,initial?2:undefined);
 if(initial)b.opts=[{label:'9 m/s',why:'Subtracted the initial velocity from the change.'},{label:'12 m/s',why:'Found the change in velocity only.'},{label:b.answer,why:b.solution},{label:'27 m/s',why:'Used the peak force for the entire time.'}];
 return {title:['Impulse from a graph','A steady push','A force that levels off'][shape],stem:'A '+mass+' kg cart moves right at '+u+' m/s when a net horizontal force acts as shown. Take right as positive.',kind:'graph',peak,t,pts,parts:[a,b]};
}
function collision(r,i,initial){
 const a=initial?2:1+r(5),b=initial?4:1+r(5),k=initial?1:1+r(2),sum=a+b;
 const w=[0,-(1+r(Math.min(3,k*sum-1))),1+r(3)][i%3],u=w+k*sum,v=w+k*a;
 const ki=(a*u*u+b*w*w)/2,kf=sum*v*v/2,loss=ki-kf;
 const left=w===0?'is at rest':'moves '+(w<0?'left':'right')+' at '+Math.abs(w)+' m/s';
 const p=part('Find their shared velocity just after impact.','Show how you conserve momentum.',v,'m/s','Total momentum is '+fmt(a*u)+' + ('+fmt(b*w)+') = '+fmt(sum*v)+' kg·m/s. Divide by '+sum+' kg to get '+fmt(v)+' m/s.',[
 [u,'Ignored the second cart.'],[0,'Assumed sticking means stopping.'],[a*u/sum,'Ignored the initial momentum of cart B.'],[w,'Used the initial velocity of cart B.'],[(u+w)/2,'Averaged velocities without weighting by mass.'],[(u-w)*2*a/sum+w,'Used an elastic collision model.'],[(a*u-b*w)/sum,'Reversed the momentum of cart B.'],[-u,'Reversed the first cart’s velocity.'],[u+1,'Added speed without balancing momentum.']],r);
 const q=part('How much kinetic energy is lost?','Compare the initial and final energies.',loss,'J','K before = ½('+a+' × '+u+'² + '+b+' × ('+fmt(w)+')²) = '+fmt(ki)+' J. K after = ½ × '+sum+' × ('+fmt(v)+')² = '+fmt(kf)+' J. The loss is '+fmt(loss)+' J.',[
 [0,'Assumed kinetic energy is conserved.'],[ki,'Reported the entire initial energy.'],[kf,'Reported the remaining energy.'],[2*loss,'Forgot the factor of ½.'],[ki+kf,'Added the energies.'],[loss/2,'Applied the factor of ½ twice.']],r);
 return {title:['Carts that stick together','A head-on collision','Catching up'][i%3],stem:'Cart A ('+a+' kg) moves right at '+u+' m/s. Cart B ('+b+' kg) '+left+'. They stick together. External horizontal impulse is negligible. Right is positive.',a,b,u,w,kind:'carts',parts:[p,q]};
}
function recoil(r,i,initial){
 const a=initial?2:1+r(4),b=initial?3:1+r(4),k=initial?2:2+r(3),u=[0,1,-1][i%3];
 const v=u-b*k,w=u+a*k,dp=b*(w-u);
 const start=u===0?'are at rest':'move together at 1 m/s '+(u>0?'right':'left');
 const p=part('Find the final velocity of cart B.','Explain the sign of your answer.',w,'m/s','The system starts with '+fmt((a+b)*u)+' kg·m/s. Subtract A’s final momentum of '+fmt(a*v)+' kg·m/s. Then vB = '+fmt(b*w)+' / '+b+' = '+fmt(w)+' m/s.',[
 [-w,'Used the wrong direction.'],[0,'Assumed B stays at rest.'],[-v,'Assumed the final velocities cancel.'],[-a*v/b,'Assumed zero initial momentum.'],[b*w,'Used momentum without dividing by B’s mass.'],[w-u+1,'Added 1 m/s to the velocity change.'],[2*w,'Counted the final velocity twice.'],[v,'Used A’s final velocity.']],r);
 const q=part('Find the impulse on cart B.','Use its initial and final momentum.',dp,'N·s','JB = mB(vB − u) = '+b+' × ('+fmt(w)+' − ('+fmt(u)+')) = '+fmt(dp)+' N·s to the right. A receives the opposite impulse.',[
 [-dp,'Found the impulse on A.'],[0,'Used the net impulse on both carts.'],[w-u,'Used the change in velocity alone.'],[b*w,'Forgot the initial momentum of B.'],[dp*2,'Added both impulse magnitudes.'],[dp/2,'Divided the impulse in half.']],r);
 return {title:['A spring between carts','Separating in motion','A moving pair'][i%3],stem:'Two carts '+start+' on a frictionless track. A spring pushes them apart. Cart A ('+a+' kg) ends up moving left at '+Math.abs(v)+' m/s. Cart B has mass '+b+' kg. Right is positive.',kind:'spring',a,b,u:v,w:null,parts:[p,q]};
}
function generate(topic,seed){
 const types=['impulse','collision','recoil'];
 const rows=types.map((type,i)=>{
 const kind=topic==='mix'?type:topic;
 const r=rng(seed*67+types.indexOf(kind)*23+i*5);
 return ({impulse,collision,recoil})[kind](r,topic==='mix'?0:i,seed===1&&(topic==='mix'||i===0))
 });return rows;
}
const api={catalog,generate,fmt,vel};
if(typeof module!=='undefined')module.exports=api;else root.Physics=api;
})(globalThis);
