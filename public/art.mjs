import {WORLD,ISLANDS,ROCKS,BUOYS,dist} from './model.mjs';
const TAU=Math.PI*2;
const noise=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const COLORS={comedy:'#e8a8ac',drama:'#bca3d1',tips:'#a5c8a0',aesthetic:'#8ac8d0',news:'#dfad88'};
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()}
function line(c,x,y,xx,yy,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()}
function label(c,s,x,y,size=16,col='#fff1cc',bg=false){c.font='700 '+size+'px Space,Arial';c.textAlign='center';c.textBaseline='middle';if(bg){const w=c.measureText(s).width+22;c.fillStyle='#10354bd9';c.beginPath();c.roundRect(x-w/2,y-14,w,28,7);c.fill()}c.fillStyle=col;c.fillText(s,x,y)}
function palm(c,x,y,size=1){line(c,x,y,x+5*size,y-40*size,'#916d53',7*size);for(let n=0;n<6;n++){const a=n*TAU/6;const xx=x+5*size+Math.cos(a)*27*size,yy=y-42*size+Math.sin(a)*13*size;line(c,x+5*size,y-40*size,xx,yy,'#568e75',8*size);line(c,x+5*size,y-42*size,xx,yy-3,'#83b08c',3*size)}}
function shore(c,i,t){
 const r=i.r;c.save();c.translate(i.x,i.y);
 ellipse(c,4,17,r+27,r*.87+22,'#092c432d');ellipse(c,0,0,r+23,r*.86+18,'#72c8b33c');
 c.strokeStyle='#c4e6c497';c.lineWidth=3;c.beginPath();c.ellipse(0,0,r+14+Math.sin(t+i.x)*2,r*.86+10,0,0,TAU);c.stroke();
 c.fillStyle='#e7c997';c.beginPath();
 for(let a=0;a<=48;a++){const theta=a/48*TAU,rr=r*(.95+noise(a%48+i.x)*.13);const x=Math.cos(theta)*rr,y=Math.sin(theta)*rr*.83;if(!a)c.moveTo(x,y);else c.lineTo(x,y)}c.closePath();c.fill();
 ellipse(c,0,-5,r*.82,r*.63,i.kind==='rest'?'#81aa87':'#92b58a');
 for(let n=0;n<15;n++){const a=noise(i.x+n)*TAU,d=noise(n+i.y)*r*.7;ellipse(c,Math.cos(a)*d,Math.sin(a)*d*.7-3,3,1.5,'#55866e55')}
 c.fillStyle='#bb976f';c.fillRect(-20,r*.65,40,35);for(let n=0;n<5;n++)line(c,-20,r*.65+n*7,20,r*.65+n*7,'#89745f',2);
 if(i.kind==='home'){
  ellipse(c,4,-5,35,17,'#61857c');c.fillStyle='#efe4ba';c.beginPath();c.moveTo(-19,0);c.lineTo(-12,-89);c.lineTo(12,-89);c.lineTo(22,0);c.closePath();c.fill();
  c.fillStyle='#a36f69';c.fillRect(-15,-55,31,14);c.fillRect(-17,-22,37,11);c.fillStyle='#2e5261';c.fillRect(-14,-104,28,21);c.fillStyle='#ffe5a0';c.fillRect(-9,-100,18,12);c.fillStyle='#6e6f69';c.beginPath();c.moveTo(-23,-104);c.lineTo(0,-121);c.lineTo(23,-104);c.fill();
  c.save();c.translate(0,-94);c.rotate(Math.sin(t*.18)*.7);c.fillStyle='#ffe6a21b';c.beginPath();c.moveTo(0,0);c.lineTo(340,-75);c.lineTo(340,75);c.closePath();c.fill();c.restore();
 }else if(i.kind==='bottle'){
  c.rotate(.4);c.fillStyle='#b3e6c6';c.fillRect(-7,-26,14,33);c.fillRect(-4,-35,8,10);c.fillStyle='#f6e5af';c.fillRect(-4,-19,8,17);c.fillStyle='#9e8063';c.fillRect(-5,-38,10,6);
 }else if(i.kind==='reel'){
  palm(c,-r*.47,-10,.8);palm(c,r*.41,-13,1);ellipse(c,0,27,33,11,'#6d9a7b');
  c.fillStyle='#2e4b60';c.beginPath();c.roundRect(-27,-45,54,76,9);c.fill();c.fillStyle=COLORS[i.category];c.beginPath();c.roundRect(-23,-40,46,64,6);c.fill();
  const b=Math.sin(t*2.5+i.x)*3;ellipse(c,0,-11+b,11,10,'#ffe9bd');ellipse(c,-4,-13+b,1.5,2,'#34526a');ellipse(c,4,-13+b,1.5,2,'#34526a');line(c,-4,-6+b,4,-6+b,'#c9828b',2);
  c.fillStyle='#fff1ceaa';c.fillRect(-15,11,19,3);c.fillRect(-15,17,28,2);
 }else{
  palm(c,-r*.4,-4,.9);palm(c,r*.47,12,.8);c.fillStyle='#d6b184';c.fillRect(-33,-6,66,35);c.fillStyle='#8da6a3';c.beginPath();c.moveTo(-44,-7);c.lineTo(0,-39);c.lineTo(44,-7);c.closePath();c.fill();c.fillStyle='#6b7c79';c.fillRect(-9,8,18,21);
 }
 c.restore();
}
export class SeaArt{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.camera={x:0,y:0,scale:1};this.width=0;this.height=0}
 resize(){const r=this.canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);this.width=r.width;this.height=r.height;this.canvas.width=Math.round(r.width*dpr);this.canvas.height=Math.round(r.height*dpr);this.dpr=dpr}
 toWorld(px,py){const r=this.canvas.getBoundingClientRect();return {x:this.camera.x+(px-r.left)/this.camera.scale,y:this.camera.y+(py-r.top)/this.camera.scale}}
 toScreen(x,y){const r=this.canvas.getBoundingClientRect();return{x:r.x+(x-this.camera.x)*this.camera.scale,y:r.y+(y-this.camera.y)*this.camera.scale}}
 boat(c,x,y,angle,t,energy){
  c.save();c.translate(x,y);c.rotate(angle);ellipse(c,0,10,34,17,'#0a2c3d40');
  c.fillStyle='#825e4b';c.beginPath();c.moveTo(38,0);c.quadraticCurveTo(-2,-26,-30,-13);c.lineTo(-30,13);c.quadraticCurveTo(-2,26,38,0);c.fill();
  c.fillStyle='#f2deae';c.beginPath();c.moveTo(31,0);c.quadraticCurveTo(-5,-19,-24,-9);c.lineTo(-24,9);c.quadraticCurveTo(-5,19,31,0);c.fill();line(c,2,-13,2,13,'#8c7655',4);
  c.fillStyle=energy?'#ffe0a5':'#eff0d4';c.beginPath();c.moveTo(2,-46);c.quadraticCurveTo(26,-25,28,3);c.lineTo(2,-2);c.closePath();c.fill();c.fillStyle='#87bdb4';c.beginPath();c.moveTo(-2,-41);c.lineTo(-21,-4);c.lineTo(-2,-5);c.closePath();c.fill();
  line(c,0,-45,0,8,'#6b796f',2);ellipse(c,-13,0,5,5,'#698c95');ellipse(c,-13,-4,4,4,'#f3cba0');c.restore()
 }
 draw(g,t,intro=false,reduced=false){
  const c=this.ctx,w=this.width,h=this.height,dpr=this.dpr||1,small=w<700;
  const scale=small?Math.min(w/690,h/760):Math.min(w/1350,h/800);
  const vw=w/scale,vh=h/scale;
  this.camera.scale=scale;this.camera.x=Math.max(0,Math.min(WORLD.w-vw,g.x-vw*.49));this.camera.y=Math.max(0,Math.min(WORLD.h-vh,g.y-vh*.55));
  const cam=this.camera;c.setTransform(dpr,0,0,dpr,0,0);
  const sky=c.createLinearGradient(0,0,w,h);sky.addColorStop(0,g.time<25?'#29465c':'#1e6575');sky.addColorStop(.6,'#174c60');sky.addColorStop(1,'#143649');c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.setTransform(dpr*scale,0,0,dpr*scale,-cam.x*dpr*scale,-cam.y*dpr*scale);
  const now=reduced?0:t;
  for(let y=Math.floor(cam.y/46)*46;y<cam.y+vh+46;y+=46)for(let x=Math.floor(cam.x/56)*56;x<cam.x+vw+56;x+=56){
   const n=noise(x*.3+y*.7),dx=Math.sin(now*.65+n*9)*6,alpha=.06+n*.08;
   line(c,x+dx,y,x+12+n*14+dx,y,'rgba(178,220,207,'+alpha+')',1.5);if(n>.85)line(c,x+20+dx,y+5,x+24+dx,y+5,'#e2e3c84a',2)
  }
  // Gentle current arrows hint at drift without hiding the sailing route.
  for(let n=0;n<12;n++){const x=450+n*233%2700,y=400+n*359%1450;if(x<cam.x-50||x>cam.x+vw+50||y<cam.y-50||y>cam.y+vh+50)continue;const a=Math.sin(y/290+now*.07);c.save();c.translate(x,y);c.rotate(a*.7);line(c,-17,0,17,0,'#b7e5d51b',2);line(c,17,0,9,-6,'#b7e5d51b',2);line(c,17,0,9,6,'#b7e5d51b',2);c.restore()}
  for(const r of ROCKS){ellipse(c,r.x,r.y+8,r.r+12,r.r*.65+10,'#96c9b22c');ellipse(c,r.x,r.y,r.r,r.r*.7,'#657a7c');ellipse(c,r.x-5,r.y-8,r.r*.75,r.r*.4,'#91a2a0');line(c,r.x-r.r*.5,r.y-12,r.x+5,r.y-22,'#b1bbad',4)}
  for(const i of ISLANDS){if(i.x+i.r+120<cam.x||i.x-i.r-120>cam.x+vw||i.y+i.r+140<cam.y||i.y-i.r-140>cam.y+vh)continue;shore(c,i,now);
   const featured=i.category===g.plan.featuredCategory&&g.centered<=0;
   if(featured){label(c,'FOR YOU',i.x,i.y-i.r-44,11,'#ffe0b8',true);if(!reduced){const a=now*.7;for(let k=0;k<3;k++){const b=a+k*TAU/3;ellipse(c,i.x+Math.cos(b)*(i.r+20),i.y+Math.sin(b)*(i.r*.85+20),3,3,'#ffe9ab')}}}
   const name=i.kind==='home'?g.homeName||i.name:i.name;
   label(c,name,i.x,i.y+i.r+52,15,i.kind==='home'?'#ffe2a4':'#d5e5cd',true)
  }
  BUOYS.forEach((b,n)=>{
   const checked=n<g.buoys,active=n===g.buoys;
   if(active){c.strokeStyle='#ffdc8a70';c.lineWidth=2;c.beginPath();c.arc(b.x,b.y,44+Math.sin(now*3)*3,0,TAU);c.stroke()}
   ellipse(c,b.x,b.y+9,18,7,'#10324755');c.fillStyle=checked?'#9be9bd':'#edcd8b';c.fillRect(b.x-6,b.y-5,12,18);line(c,b.x,b.y-4,b.x,b.y-35,'#d3d8bf',3);c.fillStyle=checked?'#8fe1bf':'#ffd78d';c.beginPath();c.moveTo(b.x,b.y-35);c.lineTo(b.x+22,b.y-27);c.lineTo(b.x,b.y-19);c.fill();label(c,checked?'✓':String(n+1),b.x,b.y+30,13,checked?'#b2f1ce':'#ffe5af',true)
  });
  if(g.path.length){c.setLineDash([4,12]);c.strokeStyle='#d6e6bf43';c.lineWidth=2;c.beginPath();c.moveTo(g.x,g.y);for(const p of g.path)c.lineTo(p.x,p.y);c.stroke();c.setLineDash([])}
  for(const p of g.wake){ellipse(c,p.x,p.y,4+p.age*8,1+p.age*3,'rgba(196,233,218,'+(.2-p.age*.07)+')')}
  if(g.anchor>0){c.strokeStyle='#c8eecb88';c.lineWidth=2;c.beginPath();c.arc(g.x,g.y,45,0,TAU);c.stroke()}
  this.boat(c,g.x,g.y,Math.sin(now)*.07+g.angle,now,g.boost>0);
  // Birds on a slow, looping flight across the far horizon.
  for(let n=0;n<5;n++){const x=(now*8+700+n*460)%3100,y=240+n*267%1600;line(c,x-9,y+Math.sin(now*4)*2,x,y-3,'#e8e8c080',2);line(c,x,y-3,x+9,y+Math.sin(now*4)*2,'#e8e8c080',2)}
  const next=g.next();if(!intro){const s=this.toScreen(next.x,next.y),margin=small?40:60;if(s.x<margin||s.x>w-margin||s.y<180||s.y>h-170){c.setTransform(dpr,0,0,dpr,0,0);const angle=Math.atan2(next.y-g.y,next.x-g.x),cx=w*.5+Math.cos(angle)*Math.min(w*.37,h*.31),cy=h*.53+Math.sin(angle)*Math.min(w*.37,h*.31);c.save();c.translate(cx,cy);c.rotate(angle);c.fillStyle='#ffe1a6';c.beginPath();c.moveTo(15,0);c.lineTo(-9,-7);c.lineTo(-5,0);c.lineTo(-9,7);c.closePath();c.fill();c.restore()}}
  c.setTransform(dpr,0,0,dpr,0,0);const v=c.createRadialGradient(w*.5,h*.5,Math.min(w,h)*.2,w*.5,h*.5,Math.max(w,h)*.7);v.addColorStop(0,'#0b2d3d00');v.addColorStop(1,'#06243870');c.fillStyle=v;c.fillRect(0,0,w,h);
 }
 chart(c,g,width=640,height=440){
  c.canvas.width=width;c.canvas.height=height;c.fillStyle='#0e3348';c.fillRect(0,0,width,height);
  const sx=width/WORLD.w,sy=height/WORLD.h;
  c.strokeStyle='#71a8ad27';c.lineWidth=1;for(let x=0;x<width;x+=50)line(c,x,0,x,height,'#71a8ad27',1);for(let y=0;y<height;y+=50)line(c,0,y,width,y,'#71a8ad27',1);
  for(const i of ISLANDS){ellipse(c,i.x*sx,i.y*sy,Math.max(5,i.r*sx),Math.max(4,i.r*sy),'#88a994');label(c,i.id==='home'?'HOME':i.kind==='rest'?'REST':i.category||'',i.x*sx,i.y*sy+20,9,'#dbdec3')}
  for(const r of ROCKS)ellipse(c,r.x*sx,r.y*sy,r.r*sx,r.r*sy,'#5c7e88');
  c.strokeStyle='#ffe0a58a';c.setLineDash([4,5]);c.beginPath();c.moveTo(g.x*sx,g.y*sy);for(const b of BUOYS.slice(g.buoys))c.lineTo(b.x*sx,b.y*sy);c.lineTo(2850*sx,370*sy);c.stroke();c.setLineDash([]);
  BUOYS.forEach((b,n)=>{ellipse(c,b.x*sx,b.y*sy,7,7,n<g.buoys?'#8be9bf':'#ffe2aa');label(c,String(n+1),b.x*sx,b.y*sy-15,11)});ellipse(c,g.x*sx,g.y*sy,5,5,'#fff3d2');
 }
 feed(c,category,n,t){
  c.canvas.width=600;c.canvas.height=220;const sky=c.createLinearGradient(0,0,0,220);sky.addColorStop(0,COLORS[category]);sky.addColorStop(1,'#356b77');c.fillStyle=sky;c.fillRect(0,0,600,220);
  for(let k=0;k<20;k++){const x=noise(k+3)*600,y=noise(k+7)*200;ellipse(c,x,y,3,3,'#fff4d132')}
  ellipse(c,300,198,75,12,'#123e5c36');const bob=Math.sin(t*2.6)*5;
  if(category==='comedy'){ellipse(c,300,128+bob,45,58,'#a37866');ellipse(c,270,80+bob,15,16,'#b89276');ellipse(c,330,80+bob,15,16,'#b89276');ellipse(c,300,106+bob,35,28,'#d7b78d');ellipse(c,287,101+bob,4,5,'#283f4d');ellipse(c,313,101+bob,4,5,'#283f4d');ellipse(c,300,115+bob,7,5,'#554948');c.fillStyle='#ffe0a1';c.fillRect(270,59+bob,60,9);c.fillRect(278,39+bob,44,22)}
  else if(category==='aesthetic'){ellipse(c,470,55,32,32,'#ffe2aa');ellipse(c,300,206,200,40,'#d8c398');palm(c,300,172,2);palm(c,180,187,1.4)}
  else if(category==='tips'){c.fillStyle='#f3e6bc';c.beginPath();c.roundRect(230,45,140,133,8);c.fill();for(let k=0;k<4;k++){line(c,260,75+k*24,340,75+k*24,'#769685',4);label(c,'✓',250,75+k*24,17,'#509b7b')}}
  else{for(let k=0;k<3;k++){const x=130+k*150,y=72+(k%2)*55+bob;c.fillStyle=k%2?'#ffe2b8':'#d9d6e0';c.beginPath();c.roundRect(x,y,120,46,9);c.fill();label(c,k===n%3?'…':'↻',x+60,y+24,25,'#5c6b83')}}
 }
}
