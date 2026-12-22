export const WORLD={w:3200,h:2200};
export const PURPOSES={create:{label:'Make something',home:'The Maker’s Lighthouse',action:'Open your project and make one imperfect line.'},rest:{label:'Rest my mind',home:'Quiet Harbor',action:'Put the phone face down. Take three unhurried breaths.'},connect:{label:'Reach a friend',home:'The Letter Light',action:'Send one real person a short, thoughtful message.'}};
export const BUOYS=[{x:880,y:1540,name:'The first intention'},{x:1660,y:1120,name:'The boundary buoy'},{x:2410,y:680,name:'The way back'}];
export const ISLANDS=[
 {id:'start',name:'Pocket Harbor',x:280,y:1860,r:95,kind:'start'},
 {id:'comedy',name:'One More Cove',x:1030,y:1840,r:112,kind:'reel',category:'comedy'},
 {id:'drama',name:'The Reply Reef',x:1350,y:1340,r:102,kind:'reel',category:'drama'},
 {id:'tips',name:'Almost Useful Atoll',x:1930,y:760,r:108,kind:'reel',category:'tips'},
 {id:'aesthetic',name:'Somewhere Else',x:2340,y:1170,r:104,kind:'reel',category:'aesthetic'},
 {id:'news',name:'Breaking Again',x:2730,y:900,r:90,kind:'reel',category:'news'},
 {id:'rest',name:'The Breathing Bay',x:570,y:760,r:95,kind:'rest'},
 {id:'bottle',name:'A note in a bottle',x:1280,y:590,r:32,kind:'bottle'},
 {id:'home',name:'The Lighthouse',x:2850,y:370,r:112,kind:'home'},
];
export const ROCKS=[{x:1440,y:1780,r:52},{x:2000,y:1460,r:62},{x:2210,y:430,r:55},{x:740,y:1120,r:43},{x:2650,y:1620,r:54},{x:960,y:410,r:42}];
export const CATEGORIES=['comedy','drama','tips','aesthetic','news'];
export const PRESETS=['gentle','crosswind','eddies'];
export const FEEDS={
 comedy:['An otter stole the captain’s hat','Wait for the very small sneeze','The hat thief has returned','Just the otter again. Different music.'],
 drama:['The gull has finally responded','The reply to the reply just dropped','You need the whole story first','Same argument. Another sunset.'],
 tips:['The one trick before you start','Five tools to choose before making anything','A better way to choose the five tools','Still preparing. Still no first line.'],
 aesthetic:['A quiet cabin somewhere else','This beach would fix everything','Another perfect morning in another life','Your own afternoon is still waiting.'],
 news:['Something happened somewhere','You might miss the next update','An update about the earlier update','The horizon is still right here.'],
};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function localPlan(state){
 const favorite=CATEGORIES.reduce((a,b)=>(state.choices[b]||0)>(state.choices[a]||0)?b:a,'comedy');
 const watches=Object.values(state.choices).reduce((a,b)=>a+b,0);
 return {currentPreset:watches>2?'eddies':watches?'crosswind':'gentle',featuredCategory:favorite,invitation:FEEDS[favorite][Math.min(3,state.choices[favorite]||0)],captainNote:watches?`You watched ${watches} short ${watches===1?'clip':'clips'}. The buoy route kept waiting. Remember why you set sail.`:'You kept a destination in mind. A small boundary can make the way back easier.'};
}
export function validPlan(p){return p&&PRESETS.includes(p.currentPreset)&&CATEGORIES.includes(p.featuredCategory)&&typeof p.invitation==='string'&&p.invitation.length>0&&p.invitation.length<=110&&typeof p.captainNote==='string'&&p.captainNote.length>0&&p.captainNote.length<=240}
export function clearWater(x,y,margin=22){return x>28&&x<WORLD.w-28&&y>28&&y<WORLD.h-28&&![...ISLANDS,...ROCKS].some(o=>Math.hypot(x-o.x,y-o.y)<o.r+margin)}
export function routePath(start,target){
 const size=64,cols=50,rows=35;
 const near=(px,py)=>{const a=Math.floor(px/size),b=Math.floor(py/size);for(let r=0;r<7;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const c=a+x,d=b+y;if(c>=0&&d>=0&&c<cols&&d<rows&&clearWater(c*size+32,d*size+32))return d*cols+c}return -1};
 const from=near(start.x,start.y),to=near(target.x,target.y);if(from<0||to<0)return [];
 const q=[from],prev=new Int32Array(cols*rows);prev.fill(-1);prev[from]=from;let head=0;
 while(head<q.length){const n=q[head++];if(n===to)break;const x=n%cols,y=n/cols|0;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=b*cols+a;if(a<0||b<0||a>=cols||b>=rows||prev[k]>=0||!clearWater(a*size+32,b*size+32))continue;prev[k]=n;q.push(k)}}
 if(prev[to]<0)return [];const path=[];let n=to;while(n!==from){path.push({x:n%cols*size+32,y:(n/cols|0)*size+32});n=prev[n]}path.reverse();
 if(clearWater(target.x,target.y))path.push({x:target.x,y:target.y});return path;
}
export class Voyage{
 constructor(purpose='create'){
  this.purpose=PURPOSES[purpose]?purpose:'create';this.x=470;this.y=1740;this.vx=0;this.vy=0;this.angle=-.7;this.time=120;this.elapsed=0;this.hull=100;this.energy=100;this.buoys=0;this.likes=0;this.watched=0;this.stolen=0;this.choices=Object.fromEntries(CATEGORIES.map(k=>[k,0]));this.visited=new Set();this.rested=false;this.bottle=false;this.damageCooldown=0;this.anchor=0;this.boost=0;this.plan=localPlan(this);this.source='local';this.result=null;this.path=[];this.wake=[];this.wakeTimer=0;this.lastEvent='';this.events=[];this.centered=0;
 }
 emit(type,detail){this.events.push({type,detail});if(this.events.length>30)this.events.shift()}
 setPlan(plan,source){if(validPlan(plan)){this.plan={...plan};this.source=source==='ai'?'ai':'local'}}
 aim(target){this.path=routePath(this,target);return this.path.length>0}
 next(){return this.buoys<3?BUOYS[this.buoys]:ISLANDS.find(i=>i.id==='home')}
 current(){
  let dx=Math.sin(this.y/290+this.elapsed*.07)*7,dy=Math.cos(this.x/360+this.elapsed*.05)*6;
  if(this.plan.currentPreset==='crosswind')dx+=10;
  if(this.plan.currentPreset==='eddies')for(const i of ISLANDS.filter(i=>i.kind==='reel')){const d=Math.hypot(this.x-i.x,this.y-i.y);if(d<330){const t=(1-d/330)*18;dx-=(this.y-i.y)/Math.max(d,1)*t;dy+=(this.x-i.x)/Math.max(d,1)*t}}
  const m=Math.hypot(dx,dy);if(m>25){dx=dx/m*25;dy=dy/m*25}return {x:dx,y:dy}
 }
 tick(dt,input={}){
  if(this.result)return;
  this.elapsed+=dt;this.time=Math.max(0,this.time-dt);this.damageCooldown=Math.max(0,this.damageCooldown-dt);this.centered=Math.max(0,this.centered-dt);
  this.anchor=Math.max(0,this.anchor-dt);this.boost=Math.max(0,this.boost-dt);
  let ax=input.x||0,ay=input.y||0,anchored=input.anchor||this.anchor>0,boosting=(input.boost||this.boost>0)&&this.energy>1;
  if(ax||ay)this.path=[];
  else if(this.path.length){const p=this.path[0],d=dist(this,p);if(d<34)this.path.shift();else {ax=(p.x-this.x)/d;ay=(p.y-this.y)/d}}
  const len=Math.hypot(ax,ay);if(len>1){ax/=len;ay/=len}
  const max=boosting?330:212,accel=boosting?530:350;
  if(anchored){this.vx*=Math.exp(-dt*10);this.vy*=Math.exp(-dt*10)}
  else{this.vx+=ax*accel*dt;this.vy+=ay*accel*dt;this.vx*=Math.exp(-dt*1.65);this.vy*=Math.exp(-dt*1.65)}
  const v=Math.hypot(this.vx,this.vy);if(v>max){this.vx=this.vx/v*max;this.vy=this.vy/v*max}
  this.energy=clamp(this.energy+(boosting&&!anchored?-31:16)*dt,0,100);
  const cur=this.current(),drift=anchored?0:1;
  this.x=clamp(this.x+(this.vx+cur.x*drift)*dt,20,WORLD.w-20);this.y=clamp(this.y+(this.vy+cur.y*drift)*dt,20,WORLD.h-20);
  for(const i of [...ISLANDS,...ROCKS]){
   const d=dist(this,i),r=i.r+14;
   if(d<r){const nx=d?(this.x-i.x)/d:1,ny=d?(this.y-i.y)/d:0;this.x=i.x+nx*(r+1);this.y=i.y+ny*(r+1);const impulse=Math.min(0,this.vx*nx+this.vy*ny);this.vx-=impulse*1.5*nx;this.vy-=impulse*1.5*ny;
    if(ROCKS.includes(i)&&!this.damageCooldown){this.hull=Math.max(0,this.hull-12);this.damageCooldown=1.2;this.emit('bump','Reef ahead! Slow down or set a new course.')}}
  }
  const speed=Math.hypot(this.vx,this.vy);if(speed>5){const target=Math.atan2(this.vy,this.vx);this.angle+=Math.atan2(Math.sin(target-this.angle),Math.cos(target-this.angle))*Math.min(1,dt*6)}
  this.wakeTimer+=dt;if(this.wakeTimer>.1){this.wakeTimer=0;this.wake.push({x:this.x,y:this.y,age:0})}this.wake=this.wake.filter(p=>(p.age+=dt)<2.3);
  if(this.buoys<3&&dist(this,BUOYS[this.buoys])<60){this.buoys++;this.emit('buoy',this.buoys);this.energy=100}
  if(this.time<=0){this.result='sunset';this.emit('end',this.result)}else if(this.hull<=0){this.result='wreck';this.emit('end',this.result)}
 }
 nearest(){return ISLANDS.filter(i=>dist(this,i)<i.r+91).sort((a,b)=>dist(this,a)-a.r-(dist(this,b)-b.r))[0]||null}
 watch(category){if(this.result||!CATEGORIES.includes(category))return false;this.choices[category]++;this.watched++;this.likes+=this.watched<4?this.watched*7:21;this.time=Math.max(0,this.time-14);this.stolen+=14;this.setPlan(localPlan(this),'local');this.emit('watch',category);if(this.time<=0){this.result='sunset';this.emit('end',this.result)}return true}
 harbor(){if(this.rested)return false;this.rested=true;this.time=Math.min(120,this.time+18);this.hull=Math.min(100,this.hull+24);this.energy=100;return true}
 finish(){if(this.result)return false;if(this.buoys<3)return false;const home=ISLANDS.find(i=>i.id==='home');if(dist(this,home)>home.r+110)return false;this.result='home';return true}
}
