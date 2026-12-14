'use strict';
const $=id=>document.getElementById(id);
const icons={
sliders:'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2 M15 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M10 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M18 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
down:'m6 9 6 6 6-6',close:'M6 6l12 12M18 6 6 18',edit:'M15 5l4 4 M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15z',
shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c1.7 0 3-1.3 4.2-3M14 9c1-2 2.3-3 4-3h3m-3-3 3 3-3 3',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
paper:'M14 3H5v18h14V8zm0 0v6h5M9 13h6m-6 4h6',
key:'M14.5 3a6.5 6.5 0 0 0-6.1 8.8L3 17.2V21h4v-2h2v-2h2l1.3-1.3A6.5 6.5 0 1 0 14.5 3ZM16 7.5h.1',
link:'M10 13a4 4 0 0 0 6 .4l4-4a4 4 0 0 0-5.7-5.7L12 6M14 11a4 4 0 0 0-6-.4l-4 4a4 4 0 0 0 5.7 5.7L12 18',
print:'M7 8V3h10v5m-10 9H4a2 2 0 0 1-2-2v-5c0-1.1.9-2 2-2h16c1.1 0 2 .9 2 2v5a2 2 0 0 1-2 2h-3M7 14h10v7H7zM17 11h1',
refresh:'M20 10a8 8 0 1 0-.8 6M20 4v6h-6'
};
function icon(name){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const {catalog,generate,fmt,vel}=Physics;
const initialTopic=document.body.dataset.start;
const originPath=new URL(window.location.href);
const params=originPath.searchParams;
let topic=initialTopic;
const modes={mix:'010110',mc:'111111',wr:'000000'};
const modeOf=s=>Object.keys(modes).find(k=>modes[k]===s)||'custom';
let formats=/^[01]{6}$/.test(params.get('parts'))?params.get('parts'):modes.mix;
let seeds=(params.get('set')||'1').split('-').map(Number);
if(seeds.length===1)seeds=Array(3).fill(seeds[0]);
if(seeds.length!==3||!seeds.every(x=>Number.isInteger(x)&&x>=1&&x<=9999))seeds=[1,1,1];
let key=false,rows=[],toast;
$('margin').checked=params.get('margin')!=='0';$('space').checked=params.get('space')!=='0';
function announce(msg){clearTimeout(toast);$('toast').textContent=msg;toast=setTimeout(()=>$('toast').textContent='',2600)}
function diagram(q){
 let content,desc;
 if(q.kind==='graph'){
  const top=30,base=117,px=x=>39+x*204;
  desc='Force in newtons versus time in seconds. Straight segments connect '+q.pts.map(([x,y])=>'('+fmt(x*q.t)+', '+fmt(y*q.peak)+')').join(', ')+'.';
  let curve=q.pts.map(([x,y])=>px(x)+','+(base-y*87)).join(' ');
  let ticks=[...new Set([0,...q.pts.map(p=>p[0]),1])];
  content='<g stroke="#c1d9ce" stroke-width="1" stroke-dasharray="4 3"><path d="M39 30H243M39 73.5H243"/>'+[.25,.5,.75,1].map(x=>'<path d="M'+px(x)+' 30V117"/>').join('')+'</g>'+
  '<polygon points="39,117 '+curve+' 243,117" fill="#5ac3a0" fill-opacity=".24"/><polyline points="'+curve+'" fill="none" stroke="#067c63" stroke-width="3" stroke-linejoin="round"/>'+
  '<path d="M39 20V117H254" stroke="currentColor" stroke-width="1.8" fill="none"/><g font-size="13.5" fill="currentColor" font-weight="500">'+
  '<text x="30" y="35" text-anchor="end">'+q.peak+'</text><text x="18" y="13" font-weight="600">F (N)</text>'+
  ticks.map(x=>'<text x="'+px(x)+'" y="135" text-anchor="middle">'+fmt(x*q.t)+'</text>').join('')+
  '<text x="147" y="150" text-anchor="middle" font-weight="600">t (s)</text></g>';
 }else{
  let spring=q.kind==='spring';
  desc=spring?'After separation. Cart A travels '+vel(q.u)+'. Find the velocity of B.':'Before impact. Cart A travels '+vel(q.u)+'. Cart B '+(q.w?'travels '+vel(q.w):'is at rest')+'.';
  let cart=(x,kg,v,fill,label)=>{
    let dir=Math.sign(v);
    let vector=v?'<path d="M'+(x-dir*23)+' 36h'+dir*46+'m'+(-dir*7)+' -5l'+(dir*7)+' 5 '+(-dir*7)+' 5" fill="none" stroke="#183c33" stroke-width="2"/>':'';
    return '<g transform="translate(0 7)"><text x="'+x+'" y="21" font-size="14" font-weight="600" text-anchor="middle" fill="currentColor">'+(v===null?'v = ?':v===0?'at rest':Math.abs(v)+' m/s')+'</text>'+vector+
    '<rect x="'+(x-43)+'" y="50" width="86" height="32" rx="4" fill="'+fill+'" stroke="#143f37" stroke-width="2"/><text font-size="14" font-weight="600" x="'+x+'" y="71" text-anchor="middle" fill="#142f31">'+label+' · '+kg+' kg</text>'+
    [-26,26].map(d=>'<circle cx="'+(x+d)+'" cy="88" r="8" fill="#173732"/><circle cx="'+(x+d)+'" cy="88" r="3" fill="white"/>').join('')+'</g>';
  };
  content='<path stroke="currentColor" stroke-width="2" d="M9 104H269"/>'+cart(64,q.a,q.u,'#78ceb7','A')+cart(213,q.b,q.w,'#ffb375','B')+(spring?'<path d="M108 75h5l3-9 6 18 6-18 6 18 6-18 6 18 6-18 4 9h9" fill="none" stroke="#215344" stroke-width="2"/>':'');
 }
 return '<div class="diagram"><svg role="img" aria-label="'+desc+'" viewBox="0 0 278 '+(q.kind==='graph'?156:119)+'"><title>'+desc+'</title>'+content+'</svg></div>';
}
const letters='ABCD';
function partBlock(p,id,print){
 const mc=formats[id]==='1';
 let content='<div class="part"><span class="letter">'+(id%2?'b.':'a.')+'</span><div><div class="partText">'+p.prompt+(!mc?' '+p.ask:'')+'</div>';
 if(key){
  content+='<div class="answer"><b>'+(mc?letters[p.correct]+'. ':'')+p.answer+'</b>'+p.solution+'</div>';
  if(!print&&mc)content+='<details class="errata"><summary>Why the other choices are wrong</summary>'+p.opts.map((o,i)=>i===p.correct?'':'<p><b>'+letters[i]+'.</b> '+o.why+'</p>').join('')+'</details>';
 }else if(mc){
  content+='<ol class="options">'+p.opts.map((o,i)=>'<li>'+(print?'':'<button class="choice" data-pick="'+id+'-'+i+'" aria-pressed="false">')+'<b>'+letters[i]+'.</b> '+o.label+(print?'':'</button>')+'</li>').join('')+'</ol>'+(print?'':'<div class="feedback" role="status"></div>');
 }else if($('space').checked)content+='<div class="workline"></div>';
 return content+'</div></div>';
}
function card(q,i,print=false){
 return '<article class="problem"><div class="questionHead"><span class="num">'+(i+1)+'</span><h3>'+q.title+'</h3>'+(print?'':'<button class="reroll iconBtn" data-roll="'+i+'" aria-label="Change numbers for question '+(i+1)+'" title="Change numbers for this question">'+icon('refresh')+'</button>')+'</div><div class="qBody"><div class="stem"><p class="prompt">'+q.stem+'</p>'+diagram(q)+'</div><div class="parts">'+q.parts.map((p,j)=>partBlock(p,2*i+j,print)).join('')+'</div></div></article>';
}
function stamp(){return (seeds.every(s=>s===seeds[0])?[seeds[0]]:seeds).map(s=>String(s).padStart(3,'0')).join('-')}
function printDirections(){
 if(key)return 'Check units and accept equivalent reasoning.';
 if(formats===modes.wr)return 'Show your reasoning for each part. Include units in your answers.';
 if(formats===modes.mc)return 'Choose one answer for each part.';
 return 'Choose one answer per multiple-choice part. Show reasoning and units for written responses.';
}
function paintPaper(){
 let blocks=rows.map((q,i)=>card(q,i,true));
 let note=key?'Worked key':'Name _____________________________________    Date ______________';
 $('paper').className=(key?'withKey ':'')+($('margin').checked?'rails ':'')+($('space').checked?'room':'');
 $('paper').innerHTML='<div class="printTop"><b>'+catalog[topic].heading+'</b><span>'+note+'</span></div><div class="printMeta"><span>Parallel Physics &nbsp; / &nbsp; Set '+stamp()+' &nbsp; / &nbsp; '+formats.replaceAll('1','M').replaceAll('0','W')+'</span><span>'+printDirections()+'</span></div><div class="printCols"><div>'+blocks[0]+blocks[1]+'</div><div>'+blocks[2]+'</div></div>';
}
function urlOf(){
 const loc=new URL(catalog[topic].url,location.href);
 const put=(k,v)=>loc.searchParams.set(k,String(v));
 if(stamp()!=='001')put('set',seeds.every(x=>x===seeds[0])?seeds[0]:seeds.join('-'));
 if(formats!==modes.mix)put('parts',formats);
 if(!$('space').checked)put('space',0);
 if(!$('margin').checked)put('margin',0);
 return loc;
}
function render(){
 rows=seeds.map((s,i)=>generate(topic,s)[i]);
 $('topic').value=topic;$('format').value=modeOf(formats);
 $('questions').innerHTML=rows.map((q,i)=>card(q,i)).join('');
 for(const id of ['student','key']){
  const active=key===(id==='key');$(id).setAttribute('aria-selected',active);$(id).tabIndex=active?0:-1;
 }
 $('questions').setAttribute('aria-labelledby',key?'key':'student');
 $('print').setAttribute('aria-label',key?'Print answer key':'Print worksheet');
 $('print').title=key?'Print answer key or save as PDF':'Print student worksheet or save as PDF';
 $('setId').textContent='Set '+stamp()+'  ·  3 questions';
 $('switchview').textContent=key?'View worksheet':'View answer key';
 paintPaper();
 const u=urlOf();
 for(let [k,v] of originPath.searchParams)if(/^utm_/.test(k))u.searchParams.set(k,v);
 if(location.hash==='#sheet')u.hash='sheet';
 history.replaceState(null,'',u);
}
function showTab(toKey){if(key!==toKey){key=toKey;render()}}
$('student').onclick=()=>showTab(false);$('key').onclick=()=>showTab(true);
document.querySelector('[role=tablist]').onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();showTab(e.key==='End'||(e.key!=='Home'&&!key));$(key?'key':'student').focus()}};
$('switchview').onclick=()=>{showTab(!key);$('sheet').scrollIntoView({block:'start'});$(key?'key':'student').focus({preventScroll:true})};
function nextSet(){
 let s;do{s=1+Math.floor(Math.random()*9999)}while(seeds.includes(s));return s;
}
$('generate').onclick=()=>{
 const prev=rows.map(q=>q.stem+q.parts.map(p=>p.answer).join(':'));
 let s;do{s=nextSet()}while(generate(topic,s).some((q,i)=>prev[i]===q.stem+q.parts.map(p=>p.answer).join(':')));
 seeds=Array(3).fill(s);render();announce('New questions · Set '+stamp());
 if(matchMedia('(max-width:840px)').matches)$('sheet').scrollIntoView({block:'start'});
};
$('questions').onclick=e=>{
 const reroll=e.target.closest('[data-roll]'),pick=e.target.closest('[data-pick]');
 if(reroll){
  const i=Number(reroll.dataset.roll);
  do{seeds[i]=nextSet()}while(generate(topic,seeds[i])[i].stem===rows[i].stem);
  render();$('questions').querySelector('[data-roll="'+i+'"]').focus({preventScroll:true});announce('Question '+(i+1)+' updated');
 }
 if(pick){
  const [id,n]=pick.dataset.pick.split('-').map(Number);
  const group=pick.closest('ol'),feedback=group.nextElementSibling,p=rows[Math.floor(id/2)].parts[id%2];
  const was=pick.getAttribute('aria-pressed')==='true';
  group.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',false);b.classList.remove('correct','retry')});
  if(was){feedback.textContent='';return}
  pick.setAttribute('aria-pressed',true);
  const ok=n===p.correct;pick.classList.add(ok?'correct':'retry');
  feedback.textContent=(ok?'Correct. ':'Try again. ')+p.opts[n].why;
 }
};
$('topic').onchange=()=>{
 let dest=urlOf();dest.pathname=catalog[$('topic').value].url;dest.searchParams.delete('set');
 location.assign(dest.href)
};
$('format').onchange=()=>{let s=$('format').value;if(s==='custom'){editParts();return}formats=modes[s];render()};
$('margin').onchange=()=>{render();announce('Print scoring margins '+($('margin').checked?'on':'off'))};
$('space').onchange=()=>{render();announce('Space for work '+($('space').checked?'on':'off'))};
$('reset').onclick=()=>{if(topic!=='mix'){location.assign('/parallel-physics/');return}formats=modes.mix;seeds=[1,1,1];key=false;$('margin').checked=$('space').checked=true;render();announce('Default worksheet restored')};
$('print').onclick=()=>{paintPaper();window.print()};
window.addEventListener('beforeprint',paintPaper);
const modal=$('modal');
function popup(heading,body){$('modalH').textContent=heading;$('modalContent').innerHTML=body;modal.showModal()}
$('dismiss').onclick=()=>modal.close();
modal.onclose=()=>{modal.classList.remove('layoutMode');$('format').value=modeOf(formats)};
function editParts(){
 let rows='';
 for(let n=0;n<6;n++)rows+='<div class="editRow"><label for="part'+n+'">Question '+(1+Math.floor(n/2))+(n%2?'b':'a')+'</label><div class="selectWrap"><select id="part'+n+'"><option value="0">Written</option><option value="1">Multiple choice</option></select><i>'+icon('down')+'</i></div></div>';
 popup('Edit individual parts',rows+'<div class="dialogActions"><button class="link" id="cancelEdits">Cancel</button><button class="primary" id="apply">Apply changes</button></div>');
 for(let n=0;n<6;n++)$('part'+n).value=formats[n];
 $('cancelEdits').onclick=()=>modal.close();
 $('apply').onclick=()=>{formats=Array.from({length:6},(_,i)=>$('part'+i).value).join('');render();modal.close();announce('Response formats updated')};
}
$('parts').onclick=editParts;
$('how').onclick=()=>{
 popup('How it works','<ol><li>Choose a topic. <b>New questions</b> changes the numbers for the whole set. Use the circular icon for just one problem.</li><li>Choose a format or edit all six parts individually. Tap a multiple-choice answer to check your reasoning.</li><li>Print the <b>Worksheet</b> and <b>Answer key</b> separately. Choose landscape orientation and turn off browser headers and footers. Scoring margins appear in print.</li><li>Copy the link to reuse this set. For students, share the printed worksheet or a PDF. Anyone with the link can open the key.</li></ol><p><a href="/parallel-physics/momentum-sample.pdf" target="_blank" rel="noopener">Preview two cut-apart quizzes</a></p><p><a href="https://payhip.com/b/bUFxt" target="_blank" rel="noopener">Get the free offline demo</a></p>');
};
$('link').onclick=async()=>{
 const url=urlOf().href;
 try{await navigator.clipboard.writeText(url);announce('Link copied. Anyone with it can view the key.')}
 catch{popup('Copy worksheet link','<p>Anyone with this link can view the key. Share a printed PDF with students.</p><input aria-label="Worksheet link" type="text" id="copyURL" readonly>');$('copyURL').value=url;$('copyURL').select()}
};
render();
$('layout').onclick=()=>{
 paintPaper();
 modal.classList.add('layoutMode');
 popup(key?'Answer key layout':'Worksheet layout','<div class="previewBar"><span>Landscape · US Letter</span><button class="inkBtn" id="fromPreview">'+icon('print')+'Print or save PDF</button></div><div class="paperWrap" id="stage"><div class="mockPage" id="scaled"><div class="previewPage '+$('paper').className+'">'+$('paper').innerHTML+'</div></div></div>');
 const page=$('scaled'),frame=$('stage');
 const scale=()=>{
  const factor=Math.min(1,frame.clientWidth/1056);
  page.style.transform='scale('+factor+')';
  frame.style.height=Math.ceil(factor*page.offsetHeight)+'px';
 };
 scale();
 const watch=new ResizeObserver(scale);
 watch.observe(frame);
 modal.addEventListener('close',()=>watch.disconnect(),{once:true});
 $('fromPreview').onclick=()=>{modal.close();$('print').click()};
};

