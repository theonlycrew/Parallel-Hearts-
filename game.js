const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const titleScreen=$('titleScreen'),gameScreen=$('gameScreen'),dialogue=$('dialogue'),prompt=$('prompt');
let running=false,paused=false,dialogueOpen=false,nearSanchita=false,progress=0,metSanchita=false;
const player={x:470,y:420,r:15,speed:190,dx:0,dy:0,face:1};
const keys={};let joy={x:0,y:0,active:false};let last=0,scene=0,choiceMade=false;
const sanchita={x:650,y:300};
const lines=[
 {speaker:'Ayushman',text:'Another ordinary college morning. The campus is already buzzing with people.',next:'The first class should be starting soon. I should probably head inside.'},
 {speaker:'Ayushman',text:'Wait… is that Sanchita? I have seen her around, but we have never really talked.',next:'Maybe I should say hello. Or maybe I should just keep walking…'},
 {speaker:'Sanchita',text:'Oh, hi! You are in my class, right? I think I have seen you around.',choices:['“Yeah, I’m Ayushman. Nice to meet you.”','“I think so… I’m still learning everyone’s names.”']},
 {speaker:'Sanchita',text:'Nice to meet you, Ayushman. See you in class!',next:'That was… easier than I expected. Maybe this semester will be interesting.'}
];
function drawCampus(){
 const w=960,h=600;
 ctx.fillStyle='#7c9b83';ctx.fillRect(0,0,w,h);
 // grass texture
 for(let i=0;i<170;i++){let x=(i*137)%w,y=(i*83)%h;ctx.fillStyle=i%2?'#89a98c':'#72967e';ctx.fillRect(x,y,3,2)}
 // top academic building
 ctx.fillStyle='#596b78';ctx.fillRect(180,40,600,165);
 ctx.fillStyle='#d5c7ae';ctx.fillRect(195,54,570,138);
 ctx.fillStyle='#536b7a';ctx.fillRect(195,54,570,24);
 for(let x=220;x<745;x+=68){ctx.fillStyle='#78929b';ctx.fillRect(x,95,42,58);ctx.fillStyle='#e9d9b7';ctx.fillRect(x+4,99,34,50);ctx.fillStyle='#6b8791';ctx.fillRect(x+17,99,4,50)}
 ctx.fillStyle='#b5a58d';ctx.fillRect(430,153,100,39);ctx.fillStyle='#5a6876';ctx.fillRect(464,153,32,39);
 // walkway
 ctx.fillStyle='#d1c0a4';ctx.beginPath();ctx.moveTo(385,205);ctx.lineTo(575,205);ctx.lineTo(770,600);ctx.lineTo(180,600);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#b4a58e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(480,205);ctx.lineTo(480,600);ctx.stroke();
 // trees and benches
 tree(95,230,1);tree(850,235,1.05);tree(125,475,.75);tree(830,470,.8);
 bench(270,300);bench(690,450);
 // flowers
 for(let i=0;i<18;i++){let x=30+(i*47)%900,y=250+(i*61)%320;ctx.fillStyle=i%2?'#f0c1bd':'#f6d58f';ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill()}
 // Sanchita character
 character(sanchita.x,sanchita.y,'#e6a7b5','#342d3c','S');
 // player
 character(player.x,player.y,'#526f9a','#263047','A');
}
function tree(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#604e43';ctx.fillRect(-7,20,14,55);ctx.fillStyle='#315d4d';ctx.beginPath();ctx.arc(0,0,43,0,Math.PI*2);ctx.fill();ctx.fillStyle='#47765d';ctx.beginPath();ctx.arc(-17,-13,24,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(18,-12,24,0,Math.PI*2);ctx.fill();ctx.restore()}
function bench(x,y){ctx.fillStyle='#785a48';ctx.fillRect(x-28,y,56,7);ctx.fillRect(x-24,y-13,48,7);ctx.fillStyle='#51463f';ctx.fillRect(x-21,y+7,5,15);ctx.fillRect(x+16,y+7,5,15)}
function character(x,y,shirt,hair,label){
 ctx.save();ctx.translate(x,y);ctx.fillStyle='#24314344';ctx.beginPath();ctx.ellipse(0,13,19,8,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#283347';ctx.fillRect(-10,1,8,18);ctx.fillRect(3,1,8,18);
 ctx.fillStyle=shirt;ctx.beginPath();ctx.roundRect(-14,-20,28,26,7);ctx.fill();
 ctx.fillStyle='#f0c7a7';ctx.beginPath();ctx.arc(0,-28,12,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=hair;ctx.beginPath();ctx.arc(0,-32,13,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-12,-33,24,7);
 ctx.fillStyle='#fff';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillText(label,0,-42);
 ctx.restore();
}
function draw(){ctx.clearRect(0,0,960,600);drawCampus();if(!dialogueOpen&&!paused){let d=Math.hypot(player.x-sanchita.x,player.y-sanchita.y);nearSanchita=d<65;prompt.classList.toggle('hidden',!nearSanchita);}}
function update(dt){if(!running||paused||dialogueOpen)return;let x=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0)+joy.x;let y=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0)+joy.y;let len=Math.hypot(x,y);if(len>1){x/=len;y/=len}player.x=Math.max(35,Math.min(925,player.x+x*player.speed*dt));player.y=Math.max(230,Math.min(565,player.y+y*player.speed*dt));if(x)player.face=Math.sign(x);}
function loop(t){let dt=Math.min((t-last)/1000,.04)||0;last=t;update(dt);draw();requestAnimationFrame(loop)}
function showLine(i){scene=i;let l=lines[i];$('speaker').textContent=l.speaker;$('dialogueText').textContent=l.text;$('sceneCount').textContent=String(i+1).padStart(2,'0')+' / 04';$('choices').innerHTML='';$('nextBtn').style.display=l.choices?'none':'block';if(l.choices){l.choices.forEach((c,n)=>{let b=document.createElement('button');b.className='choice';b.textContent=c;b.onclick=()=>{choiceMade=true;$('dialogueText').textContent=n===0?'Ayushman. That is a nice name! I’m Sanchita.':'That is okay. I’m Sanchita, by the way. Nice to meet you!';$('choices').innerHTML='';$('nextBtn').style.display='block';};$('choices').appendChild(b)})}dialogue.classList.remove('hidden');dialogueOpen=true;prompt.classList.add('hidden')}
function nextLine(){
 if(scene===0){showLine(1);return}
 if(scene===1){dialogue.classList.add('hidden');dialogueOpen=false;$('objective').textContent='Find Sanchita near the walkway';return}
 if(scene===2){showLine(3);return}
 if(scene===3){dialogue.classList.add('hidden');dialogueOpen=false;metSanchita=true;progress=25;$('progress').textContent='Story 25%';$('objective').textContent='Chapter 1 • First meeting complete';$('locationTag').textContent='CAMPUS WALKWAY • NEW CONNECTION';}
}
function interact(){if(dialogueOpen){nextLine();return}if(nearSanchita&&!metSanchita)showLine(2);else if(!nearSanchita){$('objective').textContent='Walk closer to Sanchita to talk';}else{$('objective').textContent='Explore the college';}}
$('startBtn').onclick=()=>{titleScreen.classList.add('hidden');gameScreen.classList.remove('hidden');running=true;showLine(0);};
$('nextBtn').onclick=nextLine;
$('interactBtn').onclick=interact;
$('menuBtn').onclick=()=>{$('pausePanel').classList.remove('hidden');paused=true};
$('resumeBtn').onclick=()=>{$('pausePanel').classList.add('hidden');paused=false};
$('restartBtn').onclick=()=>{player.x=470;player.y=420;scene=0;progress=0;metSanchita=false;paused=false;$('pausePanel').classList.add('hidden');showLine(0);$('objective').textContent='Explore the college';$('progress').textContent='Story 0%';};
window.addEventListener('keydown',e=>{keys[e.key]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if((e.key==='e'||e.key===' '||e.key==='Enter')&&running)interact()});
window.addEventListener('keyup',e=>keys[e.key]=false);
const stick=$('stick'),knob=stick.querySelector('.stick-knob');let pointer=null;
function moveStick(e){let r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=35,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max}joy.x=dx/max;joy.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`}
stick.addEventListener('pointerdown',e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);joy.active=true;moveStick(e)});
stick.addEventListener('pointermove',e=>{if(pointer===e.pointerId)moveStick(e)});
function release(){pointer=null;joy.x=joy.y=0;knob.style.transform='translate(0,0)'}stick.addEventListener('pointerup',release);stick.addEventListener('pointercancel',release);
requestAnimationFrame(loop);
