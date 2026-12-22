import {Voyage,PURPOSES,ISLANDS,FEEDS,WORLD,dist,clamp,validPlan} from './model.mjs';
import {SeaArt} from './art.mjs';
const $=id=>document.getElementById(id),art=new SeaArt($('ocean')),keys=new Set(),joy={x:0,y:0};
let g=new Voyage(),chosen='create',started=false,feed=null,last=0,acc=0,ui=0,toastUntil=0,serial=0,calls=0,abort=null,muted=true,audio=null,completed=false,feedCategory='',feedTitle=null;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function tone(note=660){if(muted)return;try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.setValueAtTime(note,audio.currentTime);o.frequency.exponentialRampToValueAtTime(note*.7,audio.currentTime+.18);v.gain.setValueAtTime(.045,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.3);o.connect(v).connect(audio.destination);o.start();o.stop(audio.currentTime+.3)}catch{}}
function toast(s){$('toast').textContent=s;toastUntil=performance.now()+4200}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function button(text,fn,cls=''){const n=el('button',text,cls);n.onclick=fn;return n}
function paragraph(text,cls){return el('p',text,cls)}
function open(label,title){keys.clear();joy.x=joy.y=0;resetStick();feed=null;$('dialogLabel').textContent=label;$('dialogTitle').textContent=title;$('dialogBody').replaceChildren();$('close').hidden=false;if(!$('dialog').open)$('dialog').showModal();sync();return $('dialogBody')}
function close(){feed=null;$('dialog').close();last=performance.now();keys.clear();sync()}
$('close').onclick=()=>{if(g.result)results();else close()};
$('dialog').addEventListener('cancel',e=>{if(g.result){e.preventDefault();if(completed)results()}else{feed=null;keys.clear()}});
function actions(body,...buttons){const a=el('div',undefined,'actions');a.append(...buttons);body.append(a)}
function remember(){if(!started||g.result)return;g.centered=5;tone(440);toast('You came here to '+PURPOSES[g.purpose].label.toLowerCase()+'. Follow the gold buoy.');}
$('recenter').onclick=remember;
function stats(){return{purpose:g.purpose,choices:{...g.choices},buoys:g.buoys,watched:g.watched,timeRemaining:Math.round(g.time),stage:g.result?'reflection':calls===0?'departure':'decision'}}
async function director(){
 if(calls>=4||location.protocol==='file:'||location.hostname.endsWith('github.io'))return;
 const payload=stats();calls++;const voyage=serial,request=new AbortController();abort?.abort();abort=request;
 const timer=setTimeout(()=>request.abort(),14000);
 try{const r=await fetch('/api/director',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:request.signal});if(!r.ok)return;const data=await r.json();if(voyage!==serial||!validPlan(data.plan))return;g.setPlan(data.plan,data.source);sync();if(feedTitle&&feedCategory===g.plan.featuredCategory)feedTitle.textContent=g.plan.invitation;if(g.result&&completed)results();}catch{}finally{clearTimeout(timer)}
}
function start(){serial++;abort?.abort();calls=0;completed=false;g=new Voyage(chosen);g.homeName=PURPOSES[chosen].home;started=true;$('intro').hidden=true;for(const id of ['hud','controls','compass','director','voyageStats'])$(id).hidden=false;close();toast('Collect the three gold buoys, then dock at your lighthouse. Tap the sea to set a course.');tone();director();sync();$('start').blur()}
$('start').onclick=start;
document.querySelectorAll('[data-purpose]').forEach(n=>n.onclick=()=>{chosen=n.dataset.purpose;document.querySelectorAll('[data-purpose]').forEach(b=>{const on=b===n;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)})});
$('anchor').onclick=()=>{g.anchor=g.anchor>0?0:4;tone(220);toast(g.anchor?'Anchor down for 4 seconds. Time still passes.':'Anchor raised.');};
$('boost').onclick=()=>{g.boost=2.5;tone(880)};
$('sound').onclick=()=>{muted=!muted;$('sound').setAttribute('aria-pressed',String(!muted));tone(520)};
function help(){const b=open('HOW TO SAIL','Keep a destination. Enjoy the voyage.');b.append(paragraph('Collect the three numbered gold buoys in order. Then sail near the lighthouse and choose Go ashore. You have 120 seconds of daylight.'),paragraph('Steer with WASD / arrows or drag the mobile helm. Tap the sea or Chart to set a safe course around islands. Manual steering takes over immediately.'),paragraph('Hold Shift for a limited boost. Hold Space to drop anchor and resist currents. On touch screens, tap these buttons for a short burst. Reefs damage your hull; islands are safe to explore.'),paragraph('Reel islands offer hearts, but every “one more” spends 14 seconds of daylight. The Breathing Bay restores time once. Dialogs pause sailing; the cost of watching is shown before you choose.'));actions(b,button(started?'Back to sea':'Got it',close,'primary'))}
$('help').onclick=help;
function pause(){if(!started||g.result)return;if($('dialog').open){close();return}const b=open('ANCHOR YOUR ATTENTION','The sea can wait.');b.append(paragraph('Your voyage is paused. Take your time.'));actions(b,button('Keep sailing',close,'primary'),button('Start a new voyage',start))}
$('pause').onclick=pause;
function chart(){if(!started||g.result)return;const b=open('YOUR CHART','A small route through a big sea.');b.append(paragraph('Tap a point to sail there. Gold numbers are your route; REST restores daylight once. Explore freely, and leave enough daylight to get home.'));const c=el('canvas',undefined,'chart');c.setAttribute('aria-label','Sea chart. Tap a destination, or use the button below to follow the next buoy.');b.append(c);art.chart(c.getContext('2d'),g);c.onclick=e=>{const r=c.getBoundingClientRect();setCourse({x:(e.clientX-r.left)/r.width*WORLD.w,y:(e.clientY-r.top)/r.height*WORLD.h});close()};actions(b,button(g.buoys<3?'Course to next buoy':'Course to lighthouse',()=>{setCourse(g.next());close()},'primary'),button('Back to sea',close))}
$('map').onclick=chart;
function setCourse(p){if(g.aim(p))toast('Course set. Steer at any time to take over.');else toast('Too close to shore. Choose a point in open water.');}
$('ocean').onclick=e=>{if(started&&!g.result&&!$('dialog').open)setCourse(art.toWorld(e.clientX,e.clientY))};
function dock(){
 if(!started||g.result||$('dialog').open)return;const i=g.nearest();if(!i)return;g.visited.add(i.id);g.vx=g.vy=0;g.path=[];
 if(i.kind==='reel'){feedCategory=i.category;showFeed(i);return}
 if(i.kind==='home'){
  if(g.buoys<3){const b=open('THE LIGHTHOUSE','Your route is still out there.');b.append(paragraph('Find all three numbered buoys to bring your intention home. The chart can set your next course.'));actions(b,button('Open chart',chart,'primary'),button('Keep exploring',close));return}
  if(g.finish()){director();mini();return}
 }
 if(i.kind==='rest'){const restored=g.harbor(),b=open('THE BREATHING BAY',restored?'A pause that gives something back.':'You remember this quiet place.');b.append(paragraph(restored?'You put the phone down. +18 seconds of daylight, repaired hull, and a full sail boost. This harbor restores you once per voyage.':'The harbor already restored you this voyage. There is no endless reward to collect here.'),paragraph('Real rest has a stopping point. You can leave feeling ready.','hint'));actions(b,button('Back to my destination',close,'primary'));tone(520);return}
 if(i.kind==='bottle'){g.bottle=true;const b=open('MESSAGE IN A BOTTLE','Decide before the next wave.');b.append(paragraph('“I used to wait until I felt ready to stop. Now I decide what I came for before I open the app.”'),paragraph('Try a boundary: one clip, then back to your route. Your anchor can resist a current, but only you can choose to leave.','hint'));actions(b,button('Carry this thought',close,'primary'));return}
 const b=open('POCKET HARBOR','You set sail for a reason.');b.append(paragraph(PURPOSES[g.purpose].action));actions(b,button('Back to the sea',close,'primary'));
}
$('dock').onclick=dock;
function showFeed(i){
 const b=open('A REEL ISLAND · SAILING IS PAUSED',i.name),card=el('div',undefined,'feedCard'),c=el('canvas');c.setAttribute('aria-label','Original animated miniature video');const copy=el('div');feedTitle=el('h3',g.plan.featuredCategory===i.category?g.plan.invitation:FEEDS[i.category][Math.min(3,g.choices[i.category])]);copy.append(feedTitle,el('small','FOR YOU · '+(g.choices[i.category]?'ANOTHER ONE':'A NEW DISCOVERY')));card.append(c,copy);b.append(card,paragraph('The island promises a tiny break. The destination is still waiting.'),paragraph('Each clip spends 14 seconds of daylight. Hearts cannot buy that time back.','attentionCost'));feed={ctx:c.getContext('2d'),category:i.category};
 actions(b,button('Watch one more · 14s',()=>{g.watch(i.category);tone(760);sync();if(g.result){results();director();return}showFeed(i);if(g.watched===1||g.watched===3)director()}),button('Set sail instead',()=>{close();toast('You can enjoy something and still choose to leave.');tone(420)},'primary'));
}
function mini(){
 const p=g.purpose,b=open('YOU MADE IT HOME',p==='create'?'Make one imperfect constellation.':p==='rest'?'Three breaths. No feed.':'A message worth more than a heart.');$('close').hidden=true;
 if(p==='create'){
  b.append(paragraph('Touch the three stars in order. A small beginning is enough.'));const c=el('canvas',undefined,'artboard');c.width=600;c.height=220;c.tabIndex=0;c.setAttribute('aria-label','Connect three stars with clicks, or press Enter for each star.');b.append(c);const points=[{x:100,y:150},{x:300,y:65},{x:500,y:145}];let n=0;
  const draw=()=>{const x=c.getContext('2d');x.fillStyle='#e9e5ce';x.fillRect(0,0,600,220);x.strokeStyle='#407c77';x.lineWidth=4;x.beginPath();points.slice(0,n).forEach((p,k)=>k?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.stroke();points.forEach((p,k)=>{x.fillStyle=k<n?'#3d8c7a':'#8d9982';x.beginPath();x.arc(p.x,p.y,17,0,Math.PI*2);x.fill();x.fillStyle='#fff9dc';x.font='bold 16px Arial';x.textAlign='center';x.fillText(k<n?'✓':k+1,p.x,p.y+6)})};
  const advance=()=>{if(n>=3)return;n++;draw();tone(480+n*120);if(n===3)finishMini(b)};
  c.onclick=e=>{const r=c.getBoundingClientRect(),p=points[n];if(p&&Math.hypot((e.clientX-r.x)/r.width*600-p.x,(e.clientY-r.y)/r.height*220-p.y)<52)advance()};c.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();advance()}};draw();
 }else if(p==='rest'){
  b.append(paragraph('Take a comfortable breath, then tap below. Repeat at your own pace.'));let n=0;const dots=el('div','○ ○ ○','progressDots'),next=button('One calm breath',()=>{n++;dots.textContent=Array.from({length:3},(_,k)=>k<n?'●':'○').join(' ');tone(300+n*70);if(n===3){next.disabled=true;finishMini(b)}},'primary');b.append(dots);actions(b,next);
 }else{
  b.append(paragraph('Choose a small, real way to reach out. Nothing is sent by the game.'));const preview=paragraph('Hey, I was thinking of you.','hint');b.append(preview);let n=0;const options=[['How has your day been?','Want to catch up soon?'],['No rush to reply.','Hope you’re doing okay.']];const row=el('div',undefined,'miniButtons');b.append(row);const render=()=>{row.replaceChildren(...options[n].map(s=>button(s,()=>{preview.textContent+=' '+s;n++;if(n===2){row.remove();finishMini(b)}else render()})))};render();
 }
 sync();
}
function finishMini(b){completed=true;b.append(paragraph('You used your attention to do something you chose.','hint'));actions(b,button('Unpack the voyage',results,'primary'))}
function results(){
 const home=g.result==='home',b=open('VOYAGE LOG',home?'You brought your afternoon back.':g.result==='wreck'?'A rough sea. A new chance.':'The sun set while the sea kept scrolling.');$('close').hidden=true;
 b.append(paragraph(home?'A destination reached. Something real begun.':g.result==='wreck'?'Reefs damaged the hull. Use the chart for safe routes, slow down near rocks, or restore at the Breathing Bay.':'A reel always offered another reel. Your next voyage can have a boundary: one clip, then follow a buoy.'));
 const cargo=el('div',undefined,'cargo');for(const [v,l]of [[g.buoys+'/3','ROUTE BUOYS'],[g.stolen+'s','SPENT WATCHING'],[g.likes+' ♥','VIRTUAL HEARTS']]){const c=el('div');c.append(el('b',String(v)),el('span',l));cargo.append(c)}b.append(cargo,paragraph(g.plan.captainNote,'hint'),el('div',PURPOSES[g.purpose].action,'realAction'),paragraph((g.source==='ai'?'AI sea director':'Local adaptive director')+' · '+(g.source==='ai'?'Adapted from this voyage’s game choices.':'This voyage works without an API connection. No real browsing history is collected.')));
 actions(b,button('Sail again',start,'primary'),button('Choose another purpose',()=>{serial++;abort?.abort();close();started=false;$('intro').hidden=false;for(const id of ['hud','controls','compass','director','voyageStats','dockHint'])$(id).hidden=true}));completed=true;sync();
}
function sync(){
 if(!started)return;$('purpose').textContent=PURPOSES[g.purpose].label;$('daylight').textContent=Math.ceil(g.time)+'s';$('lightFill').style.width=(g.time/120*100)+'%';$('hull').textContent=Math.ceil(g.hull);$('hullFill').style.width=g.hull+'%';$('boostFill').style.width=g.energy+'%';$('buoys').textContent=Array.from({length:3},(_,k)=>k<g.buoys?'●':'○').join(' ');$('likes').textContent=g.likes+' ♥';$('seen').textContent=g.visited.size+' islands explored';$('bearing').textContent=g.buoys<3?'Buoy '+(g.buoys+1)+' · '+g.next().name:g.homeName;$('distance').textContent=Math.round(dist(g,g.next()))+' m · '+(g.path.length?'following your course':'tap sea or Chart for a course');$('directorLabel').textContent=g.source==='ai'?'AI sea director':'Local adaptive director';$('directorMark').classList.toggle('ai',g.source==='ai');$('anchor').classList.toggle('active',g.anchor>0||keys.has(' '));$('boost').classList.toggle('active',g.boost>0||keys.has('shift'));
 const i=g.nearest();$('dockHint').hidden=!i||!!g.result||$('dialog').open;if(i){$('islandName').textContent=i.kind==='home'?g.homeName:i.name;$('islandKind').textContent=i.kind==='reel'?'REEL ISLAND':i.kind==='home'?'YOUR DESTINATION':i.kind==='rest'?'REST & REPAIR':'A PLACE TO EXPLORE'}
}
const joystick=$('joystick');let pointer=null;
function resetStick(){$('stick').style.transform='translate(0px,0px)'}
function steer(e){if(e.pointerId!==pointer)return;const r=joystick.getBoundingClientRect(),radius=r.width*.32,dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2,d=Math.hypot(dx,dy),ratio=d>radius?radius/d:1;joy.x=dx*ratio/radius;joy.y=dy*ratio/radius;$('stick').style.transform=`translate(${dx*ratio}px,${dy*ratio}px)`}
joystick.onpointerdown=e=>{if($('dialog').open)return;pointer=e.pointerId;joystick.setPointerCapture(pointer);steer(e)};joystick.onpointermove=steer;function release(){pointer=null;joy.x=joy.y=0;resetStick()}joystick.onpointerup=release;joystick.onpointercancel=release;joystick.onlostpointercapture=release;
window.addEventListener('keydown',e=>{
 if(e.target.closest('button,a,input,textarea,select')&&(e.key===' '||e.key==='Enter'))return;
 const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(e.repeat)return;
 if(k==='escape'&&!$('dialog').open){pause();return}if(k==='p'){pause();return}if($('dialog').open||!started||g.result)return;
 keys.add(k);if(k==='e')dock();if(k==='m')chart();if(k==='q')remember();
});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();release();if(started&&!g.result&&!$('dialog').open)pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!g.result&&!$('dialog').open)pause()});
function frame(now){const dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(started&&!g.result&&!$('dialog').open){acc+=dt;while(acc>=1/60){g.tick(1/60,{x:joy.x+(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),y:joy.y+(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0),anchor:keys.has(' '),boost:keys.has('shift')});acc-=1/60}for(const e of g.events.splice(0)){if(e.type==='buoy'){tone(600+e.detail*120);toast(e.detail===3?'All three buoys found. Your lighthouse is waiting!':'Buoy '+e.detail+' found. Boost refilled. Follow the next gold marker.')}if(e.type==='bump'){tone(150);toast(e.detail)}if(e.type==='end'){results();director()}}}else acc=0;art.draw(g,now/1000,!started,reduced);if(feed)art.feed(feed.ctx,feed.category,g.choices[feed.category],reduced?0:now/1000);if(now>toastUntil)$('toast').textContent='';ui+=dt;if(ui>.1){sync();ui=0}requestAnimationFrame(frame)}
window.addEventListener('resize',()=>{art.resize();release()});art.resize();requestAnimationFrame(frame);
// Read-only diagnostics for QA and reproducible bug reports; no gameplay mutations.
Object.defineProperty(window,'__sea',{value:Object.freeze({read:()=>({x:g.x,y:g.y,time:g.time,hull:g.hull,energy:g.energy,buoys:g.buoys,watched:g.watched,stolen:g.stolen,result:g.result,source:g.source,purpose:g.purpose,path:g.path.map(p=>({...p})),nearest:g.nearest()?.id,dialog:$('dialog').open,completed}),screen:(x,y)=>art.toScreen(x,y)})});
