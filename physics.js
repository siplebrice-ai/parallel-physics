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
Object.assign(catalog,{
 "kinematics": {
  "label": "Kinematics",
  "heading": "Kinematics",
  "url": "/parallel-physics/kinematics-worksheet/",
  "desc": "Use velocity graphs, vertical motion and horizontal launches to connect time, speed and displacement.",
  "unit": 1
 },
 "forces": {
  "label": "Forces & motion",
  "heading": "Forces and dynamics",
  "url": "/parallel-physics/forces-and-dynamics-worksheet/",
  "desc": "Resolve opposing forces, explain static friction and predict the inward force needed for circular motion.",
  "unit": 2
 },
 "energy": {
  "label": "Work & energy",
  "heading": "Work, energy & power",
  "url": "/parallel-physics/work-energy-power-worksheet/",
  "desc": "Track work, spring energy and power through a sliding crate, a spring cart and a steady lift.",
  "unit": 3
 },
 "torque": {
  "label": "Torque & rotation",
  "heading": "Torque & rotation",
  "url": "/parallel-physics/torque-rotational-dynamics-worksheet/",
  "desc": "Compare lever arms, calculate angular acceleration and balance a beam using rotational equilibrium.",
  "unit": 5
 },
 "rotation": {
  "label": "Rotational energy",
  "heading": "Rotational energy & momentum",
  "url": "/parallel-physics/rotational-energy-momentum-worksheet/",
  "desc": "Analyze a rolling hoop, a spinning skater and two disks that lock together. Track angular momentum and energy separately.",
  "unit": 6
 },
 "oscillations": {
  "label": "Oscillations",
  "heading": "Oscillations",
  "url": "/parallel-physics/simple-harmonic-motion-worksheet/",
  "desc": "Find spring and pendulum periods, compare speeds and read a position graph for simple harmonic motion.",
  "unit": 7
 },
 "fluids": {
  "label": "Fluids",
  "heading": "Fluids",
  "url": "/parallel-physics/fluids-worksheet/",
  "desc": "Calculate gauge pressure, predict how much of a block floats underwater and apply continuity in a narrowing pipe.",
  "unit": 8
 }
});
const courseBank={
kinematics:(i,n,pick,f,q,p)=>{
 if(i===0){
 const u=n(1,5),a=n(1,4),t=n(3,6),v=u+a*t,s=(v+u)*t/2;
 return q('Velocity on a straight track',`A cart’s velocity increases linearly from ${u} to ${v} m/s over ${t} s. Take right as positive.`,[u,v,t],
 p('What is its acceleration?','Use the slope.',a,'m/s²',`a = (${v} − ${u}) / ${t} = ${a} m/s².`,[[v/t,'Ignored the initial velocity.'],[v-u,'Found the change in velocity only.'],[-a,'Reversed the subtraction.']]),
 p('Find the displacement.','Use the area under the line.',s,'m',`Average velocity is (${u} + ${v}) / 2 = ${f(s/t)} m/s. Multiply by ${t} s to get ${f(s)} m.`,[[v*t,'Assumed the final velocity held throughout.'],[(v-u)*t/2,'Missed the rectangle below the triangle.'],[u*t,'Ignored the increase in velocity.'],[s*2,'Forgot to average the endpoint velocities.']]));
 }
 if(i===1){
 const u=n(4,13)*2,t=u/10,h=u*u/20;
 return q('At the top of a toss',`A ball leaves a hand at ${u} m/s straight up. Ignore air resistance. Use g = 10 m/s².`,[u],
 p('When does it reach the top?','State the velocity there.',t,'s',`At the top v = 0, so t = ${u} / 10 = ${f(t)} s.`,[[2*t,'Used the round-trip time.'],[0,'Confused zero velocity with zero time.'],[t/2,'Used half the time to the peak.']]),
 p('How far above the hand does it rise?','Show your model.',h,'m',`The average upward speed is ${u/2} m/s. The rise is ${u/2} × ${f(t)} = ${f(h)} m.`,[[2*h,'Used the initial speed for the entire rise.'],[0,'Used the displacement for the full trip.'],[-h,'Gave the rise the sign of gravity.']]));
 }
 const t=n(2,5)/2,u=n(3,10),h=5*t*t;
 return q('A horizontal launch',`A ball rolls off a ${f(h)} m high ledge at ${u} m/s horizontally. Ignore drag. Use g = 10 m/s².`,[h,u],
 p('How long is the ball in the air?','Use vertical motion.',t,'s',`h = ½gt² gives t = √(2 × ${f(h)} / 10) = ${f(t)} s.`,[[t/Math.SQRT2,'Omitted ½ from the fall equation.'],[t/2,'Used impact speed for the whole fall.'],[0,'Mistook zero initial vertical speed for zero flight time.']]),
 p('How far from the base does it land?','Use horizontal motion.',u*t,'m',`Horizontal speed stays constant. Range = ${u} × ${f(t)} = ${f(u*t)} m.`,[[u*t/2,'Halved a constant horizontal speed.'],[2*u*t,'Doubled the flight time.'],[u*t/Math.SQRT2,'Used √(h/g) for the flight time.']]));
},
forces:(i,n,pick,f,q,p)=>{
 const m=n(2,7);
 if(i===0){
 const a=n(1,5),L=n(3,8),R=L+m*a,t=n(2,6);
 return q('Two competing pulls',`A ${m} kg cart starts at rest. Two constant forces pull it horizontally, ${R} N right and ${L} N left. Neglect friction. Right is positive.`,[m,L,R,t],
 p('Find the acceleration.','Write the net force first.',a,'m/s²',`Fnet = ${R} − ${L} = ${m*a} N. Divide by ${m} kg to get ${a} m/s².`,[[(R+L)/m,'Added opposing force magnitudes.'],[R/m,'Ignored the leftward pull.'],[-a,'Took left as positive.']]),
 p(`Find the velocity after ${t} s.`,'Use the initial condition.',a*t,'m/s',`Starting from rest, v = at = ${a} × ${t} = ${a*t} m/s.`,[[a,'Reported acceleration as velocity.'],[R*t/m,'Ignored the opposing force.'],[(R+L)*t/m,'Used the sum of both force magnitudes.']]));
 }
 if(i===1){
 const k=n(3,5),F=m*n(1,k-1),limit=m*k;
 return q('A crate that stays put',`A horizontal push of ${F} N acts on a stationary ${m} kg crate on level ground. The crate remains at rest. Use μₛ = ${k/10} and g = 10 m/s².`,[m,F,k/10],
 p('Find the actual friction magnitude.','Explain why the crate stays still.',F,'N',`No acceleration means zero net force. Friction balances the ${F} N push.`,[[limit,'Used the maximum static friction.'],[0,'Assumed friction requires sliding.'],[m*10,'Used the normal force.']]),
 p('What is the maximum static friction?','Show the normal force.',limit,'N',`N = mg = ${10*m} N. The maximum is μₛN = ${k/10} × ${m*10} = ${limit} N.`,[[F,'Reported the current friction.'],[m*10,'Omitted the coefficient of friction.'],[F*k/10,'Multiplied by the push instead of the normal force.'],[0,'Assumed no friction while stationary.']]));
 }
 const radius=n(2,5),v=radius*n(1,3),a=v*v/radius,F=4*m*a;
 return q('Around a level bend',`A ${m} kg model car travels at ${v} m/s around a level circular track of radius ${radius} m. Its speed is constant.`,[m,radius,v],
 p('Find the acceleration magnitude.','State its direction.',a,'m/s²',`The acceleration points inward. a = v²/r = ${v}² / ${radius} = ${a} m/s².`,[[0,'Constant speed still allows a changing direction.'],[v/radius,'Forgot to square the speed.'],[a/2,'Used the diameter as the radius.'],[2*a,'Halved the radius.']]),
 p('What inward net force would twice the speed require?','Keep the radius fixed.',F,'N',`Doubling speed quadruples the required force. F = 4 × ${m} × ${a} = ${F} N.`,[[F/4,'Kept the original speed.'],[F/2,'Scaled force linearly with speed.'],[0,'Confused constant speed with zero acceleration.']]));
},
energy:(i,n,pick,f,q,p)=>{
 const m=n(2,7);
 if(i===0){
 const a=n(1,4),t=n(2,4),v=a*t,d=a*t*t/2,R=n(2,7),F=R+m*a,W=m*a*d;
 return q('Work against friction',`A ${m} kg crate starts at rest on level ground. A constant ${F} N horizontal pull moves it ${f(d)} m against ${R} N of friction.`,[m,F,R,d],
 p('Calculate the net work.','Include the sign of each contribution.',W,'J',`W = (${F} − ${R}) × ${f(d)} = ${f(W)} J. Weight and the normal force do no work.`,[[F*d,'Ignored friction.'],[(F+R)*d,'Counted friction as positive work.'],[-R*d,'Included only friction.']]),
 p('Find the final speed.','Use the work–energy theorem.',v,'m/s',`Net work equals the gain in kinetic energy. v = √(2 × ${f(W)} / ${m}) = ${v} m/s.`,[[v/Math.SQRT2,'Omitted the ½ in kinetic energy.'],[v*v,'Found speed squared.'],[Math.sqrt(2*F*d/m),'Ignored energy transferred by friction.'],[0,'Reported the starting speed.']]));
 }
 if(i===1){
 const w=n(2,6)*2,k=m*w*w,x=n(1,5)/10,v=x*w,E=m*v*v/2;
 return q('A compressed spring',`A ${m} kg cart at rest compresses a horizontal ideal spring by ${x} m. The spring constant is ${k} N/m. Release the cart without friction.`,[m,k,x],
 p('Find the stored elastic energy.','Show how compression enters.',E,'J',`U = ½kx² = ½ × ${k} × ${x}² = ${f(E)} J.`,[[2*E,'Omitted the factor ½.'],[k*x,'Used spring force as energy.'],[k*x/2,'Did not square compression.'],[0,'Confused rest with zero potential energy.']]),
 p('What is the speed at the relaxed length?','Use energy conservation.',v,'m/s',`½kx² = ½mv², so v = ${x}√(${k}/${m}) = ${f(v)} m/s.`,[[w,'Left out the compression.'],[v*Math.SQRT2,'Doubled only the initial energy.'],[0,'Confused zero spring force with zero speed.']]));
 }
 const h=n(2,6),t=pick([2,4,5,8,10]),W=m*10*h;
 return q('A steady lift',`A motor raises a ${m} kg load vertically through ${h} m in ${t} s at constant speed. Neglect losses. Use g = 10 m/s².`,[m,h,t],
 p('Find the work done by the motor on the load.','Distinguish it from net work.',W,'J',`The lift force balances weight. W = mgh = ${m} × 10 × ${h} = ${W} J.`,[[0,'Used net work on the load.'],[-W,'Found the work done by gravity.'],[10*m,'Used force without displacement.']]),
 p('What is the average output power?','Relate power to work.',W/t,'W',`P = W / t = ${W} / ${t} = ${f(W/t)} W.`,[[W,'Did not divide by time.'],[W*t,'Multiplied by time.'],[0,'Found net power on the load.']]));
},
torque:(i,n,pick,f,q,p)=>{
 if(i===0){
 const I=n(2,5),a=n(2,5),R=pick([0.2,0.25,0.5]),F=I*a/R,T=I*a;
 return q('A tangential pull',`A cord pulls tangentially with ${F} N at the rim of a wheel of radius ${R} m. The wheel has rotational inertia ${I} kg·m². Neglect axle friction.`,[I,R,F],
 p('Find the torque magnitude about the axle.','Explain the lever arm.',T,'N·m',`The force is perpendicular to the radius. τ = ${R} × ${F} = ${T} N·m.`,[[2*T,'Used the diameter.'],[F,'Omitted the lever arm.'],[0,'Treated the pull as radial.'],[T/2,'Halved the lever arm.']]),
 p('Find the angular acceleration magnitude.','Use rotational dynamics.',a,'rad/s²',`α = τ / I = ${T} / ${I} = ${a} rad/s².`,[[T*I,'Multiplied by rotational inertia.'],[a*2,'Used the diameter in the torque.'],[F/I,'Omitted the radius in the torque.'],[0,'Assumed no net torque.']]));
 }
 if(i===1){
 const u=n(1,5),a=n(1,4),t=n(2,5),w=u+a*t,theta=(u+w)*t/2;
 return q('A wheel speeds up',`A wheel starts at ${u} rad/s and speeds up with constant angular acceleration ${a} rad/s² for ${t} s. Its rotation never reverses.`,[u,a,t],
 p('Find its final angular speed.','Track the change in angular speed.',w,'rad/s',`ω = ω₀ + αt = ${u} + ${a} × ${t} = ${w} rad/s.`,[[w-u,'Omitted the starting speed.'],[u,'Ignored the acceleration.'],[(u+w)/2,'Found the average angular speed.'],[w+a*t,'Counted the speed change twice.']]),
 p('Through what angle does it rotate?','Use the average angular speed.',theta,'rad',`The average is (${u} + ${w}) / 2 rad/s. Multiply by ${t} s to get ${f(theta)} rad.`,[[w*t,'Used the final speed throughout.'],[u*t,'Used only the initial speed.'],[theta*2,'Added the speeds without averaging.']]));
 }
 const x=n(1,3),a=n(2,6),k=n(2,3),b=a*k,d=x*k;
 return q('Balance the beam',`A massless horizontal beam rests on one pivot. A ${b} kg mass hangs ${x} m to its left. A ${a} kg mass balances it on the right. Use g = 10 m/s².`,[b,x,a],
 p('How far right of the pivot is the lighter mass?','Balance the torques.',d,'m',`Equal opposing torques give ${b} × ${x} = ${a} × d after canceling g. Thus d = ${d} m.`,[[x/k,'Inverted the mass ratio.'],[x,'Assumed equal lever arms.'],[x+d,'Measured from the left mass.']]),
 p('Find the upward support force.','Balance the vertical forces.',(a+b)*10,'N',`The pivot supports both masses. F = (${a} + ${b}) × 10 = ${(a+b)*10} N.`,[[(b-a)*10,'Subtracted the two downward forces.'],[10*b,'Counted only the larger weight.'],[0,'Found net force instead of support force.']]));
},
rotation:(i,n,pick,f,q,p)=>{
 if(i===0){
 const m=n(2,6),v=n(2,6),R=pick([0.2,0.25,0.5]),w=v/R,E=m*v*v;
 return q('A rolling hoop',`A thin hoop of mass ${m} kg and radius ${R} m rolls without slipping at ${v} m/s. About its center, I = mR².`,[m,R,v],
 p('Find its angular speed.','Use the no-slip condition.',w,'rad/s',`v = ωR, so ω = ${v} / ${R} = ${f(w)} rad/s.`,[[v*R,'Multiplied by radius.'],[w/2,'Used the diameter.'],[w/(2*Math.PI),'Found revolutions per second.']]),
 p('What is its total kinetic energy?','Include both kinds of motion.',E,'J',`Each part is ½mv² = ${f(E/2)} J since I = mR² and ωR = v. Total K = ${E} J.`,[[E/2,'Counted just one contribution.'],[0.75*E,'Used the inertia of a solid disk.'],[2*E,'Left out both factors of ½.']]));
 }
 if(i===1){
 const B=n(2,4),k=n(2,3),A=B*k,w=n(2,5),L=A*w;
 return q('Arms pull inward',`A skater spins at ${w} rad/s. Pulling arms inward changes the rotational inertia from ${A} to ${B} kg·m². External torque is negligible.`,[A,B,w],
 p('Find the initial angular momentum magnitude.','Use the initial inertia.',L,'kg·m²/s',`L = Iω = ${A} × ${w} = ${L} kg·m²/s.`,[[B*w,'Used the final inertia.'],[A/w,'Divided by angular speed.'],[0,'Zero torque means constant angular momentum.'],[L/2,'Inserted a factor of ½.']]),
 p('Find the new angular speed.','State what is conserved.',L/B,'rad/s',`Angular momentum stays constant. ω = ${L} / ${B} = ${L/B} rad/s.`,[[w/k,'Inverted the inertia ratio.'],[w,'Kept angular speed constant.'],[w*Math.sqrt(k),'Assumed kinetic energy stays constant.']]));
 }
 const a=n(1,4),b=a*pick([1,2,3]),v=n(2,6),w=v*(a+b)/a,loss=100*b/(a+b);
 return q('Two disks lock together',`A disk of inertia ${a} kg·m² spins at ${w} rad/s. A stationary disk of inertia ${b} kg·m² couples to it on the same axis. Neglect external torque.`,[a,b,w],
 p('Find their common angular speed.','Conserve angular momentum.',v,'rad/s',`ω = ${a} × ${w} / (${a} + ${b}) = ${v} rad/s.`,[[w,'Ignored the second inertia.'],[w*Math.sqrt(a/(a+b)),'Conserved kinetic energy.'],[0,'Assumed locking together stops rotation.']]),
 p('What percentage of the initial kinetic energy is lost?','Compare both energies.',loss,'%',`Kᵢ = ${f(a*w*w/2)} J and Kf = ${f((a+b)*v*v/2)} J. Loss = 100(1 − Kf/Kᵢ) = ${f(loss)}%.`,[[0,'Assumed an energy-conserving coupling.'],[100,'Assumed the disks stopped.'],[100*(1-(v/w)**2),'Ignored the change in total rotating inertia.']]));
},
oscillations:(i,n,pick,f,q,p)=>{
 const pi=Math.PI;
 if(i===0){
 const m=n(1,5),w=n(3,8),k=m*w*w,A=n(1,5)/10,T=2*pi/w,v=A*w;
 return q('An oscillating cart',`A ${m} kg cart on a frictionless track oscillates on a spring of stiffness ${k} N/m. The amplitude is ${A} m.`,[m,k,A],
 p('What is the period?','Use the spring model.',T,'s',`T = 2π√(m/k) = 2π√(${m}/${k}) ≈ ${f(T)} s.`,[[T/2,'Found the time between opposite turning points.'],[1/w,'Omitted the factor 2π.'],[2*pi*w,'Inverted the mass-to-stiffness ratio.']]),
 p('Find the maximum speed.','State where it occurs.',v,'m/s',`At equilibrium all energy is kinetic. v = A√(k/m) = ${A} × ${w} = ${f(v)} m/s.`,[[0,'Found the speed at a turning point.'],[2*v,'Used peak-to-peak distance.'],[v/(2*pi),'Multiplied by frequency in cycles per second.']]));
 }
 if(i===1){
 const L=n(3,16)/10,k=pick([4,9]),T=2*pi*Math.sqrt(L/10);
 return q('A longer pendulum',`A simple pendulum of length ${L} m swings through a small angle. Use g = 10 m/s². Ignore drag.`,[L,k],
 p('Find the period.','Use the small-angle model.',T,'s',`T = 2π√(L/g) = 2π√(${L}/10) ≈ ${f(T)} s.`,[[T/2,'Found the time for half a cycle.'],[Math.sqrt(L/10),'Omitted 2π.'],[2*pi*Math.sqrt(10/L),'Inverted the ratio inside the root.']]),
 p(`What is the period at ${k} times the length?`,'Use a ratio.',T*Math.sqrt(k),'s',`T scales with √L. Multiply the unrounded period by √${k} = ${Math.sqrt(k)} to get ${f(T*Math.sqrt(k))} s.`,[[T*k,'Scaled period linearly with length.'],[T,'Ignored the length change.'],[T/Math.sqrt(k),'Used the frequency scaling.']]));
 }
 const A=n(2,8),T=pick([2,4,5,10]),h=1/T;
 return q('Reading a position graph',`An oscillator moves between +${A} cm and −${A} cm. The graph begins at a crest and shows one full cycle ending at ${T} s.`,[A,T],
 p('What is the amplitude?','Identify the equilibrium position.',A,'cm',`Equilibrium is 0 cm. The maximum distance from it is ${A} cm.`,[[2*A,'Used the peak-to-peak distance.'],[-A,'Amplitude is a magnitude.'],[0,'Reported the equilibrium position.']]),
 p('Find the frequency.','Identify the period first.',h,'Hz',`Crest to crest takes ${T} s. f = 1/T = 1/${T} ≈ ${f(h)} Hz.`,[[T,'Reported the period.'],[2*h,'Counted two half-cycles as complete cycles.'],[2*pi*h,'Found angular frequency.']]));
},
fluids:(i,n,pick,f,q,p)=>{
 if(i===0){
 const d=n(2,9),A=pick([0.1,0.2,0.25,0.4,0.5]),P=10000*d,F=P*A;
 return q('A hatch under water',`A horizontal hatch of area ${A} m² is ${d} m below an open water surface. Air beneath it is at atmospheric pressure. Use ρ = 1000 kg/m³ and g = 10 m/s².`,[d,A],
 p('Find the gauge pressure at the hatch.','Measure from the surface.',P,'Pa',`P = ρgh = 1000 × 10 × ${d} = ${P} Pa above atmospheric pressure.`,[[P/10,'Left out g.'],[10000,'Used a depth of one meter.'],[0,'Used the gauge pressure at the surface.'],[-P,'Reversed the direction of the pressure change with depth.']]),
 p('Find the net downward pressure force.','Account for the air below.',F,'N',`Atmospheric pressure cancels. F = PA = ${P} × ${A} = ${f(F)} N.`,[[P/A,'Divided by area.'],[P,'Omitted the hatch area.'],[0,'Canceled the water contribution as well.']]));
 }
 if(i===1){
 const rho=n(2,7)*100,V=n(2,8)/100,m=rho*V,F=10*m;
 return q('A floating block',`A uniform block has density ${rho} kg/m³ and volume ${V} m³. It floats freely in water of density 1000 kg/m³. Use g = 10 m/s². Neglect air buoyancy.`,[rho,V],
 p('What percentage of the block is submerged?','Start with force balance.',rho/10,'%',`ρwater Vsub g = ρblock Vg. The submerged fraction is ${rho}/1000, or ${rho/10}%.`,[[100-rho/10,'Found the percentage above water.'],[100,'Assumed full submersion.'],[0,'Assumed floating means no displaced water.'],[rho/1000,'Did not convert the fraction to a percent.']]),
 p('Find the buoyant force.','Use vertical equilibrium.',F,'N',`Buoyancy balances the weight. F = ${rho} × ${V} × 10 = ${f(F)} N.`,[[10000*V,'Used the full volume as the displaced volume.'],[m,'Used the mass without g.'],[0,'Reported the net force on the block.']]));
 }
 const b=n(2,6),a=b*n(2,4),v=n(2,5),t=n(2,5),w=a*v/b,V=a*v*t;
 return q('Water in a narrowing pipe',`Water flows steadily at ${v} m/s through a pipe of area ${a} cm². The pipe narrows to ${b} cm². Treat water as incompressible. Observe it for ${t} s.`,[a,b,v,t],
 p('Find the speed in the narrow section.','Use continuity.',w,'m/s',`A₁v₁ = A₂v₂, so v₂ = ${a} × ${v} / ${b} = ${f(w)} m/s.`,[[v,'Assumed constant speed.'],[v*b/a,'Inverted the area ratio.'],[v*(a/b)**2,'Squared an area ratio as if it were a diameter ratio.']]),
 p(`How much water passes in ${t} s?`,'Use 1 m = 100 cm.',V*100,'cm³',`Use the wider section. V = Avt = ${a} × ${v*100} × ${t} = ${V*100} cm³.`,[[V,'Treated meters per second as centimeters per second.'],[V*100/t,'Found the volume for one second.'],[b*v*t*100,'Paired the small area with the lower speed.'],[a*w*t*100,'Paired the large area with the higher speed.']]));
}
};
function courseQuestion(topic,i,r){
 const n=(min,count)=>min+r(count),pick=arr=>choose(r,arr),f=fmt;
 const build=(title,stem,data,a,b)=>({kind:topic,index:i,title,stem,data,parts:[a,b]});
 const p=(prompt,ask,val,unit,work,wrong)=>part(prompt,ask,val,unit,work,wrong,r);
 return courseBank[topic](i,n,pick,f,build,p);
}
function generate(topic,seed){
 if(Object.prototype.hasOwnProperty.call(courseBank,topic))return [0,1,2].map(i=>courseQuestion(topic,i,rng(seed*193+catalog[topic].unit*19+i*5)));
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