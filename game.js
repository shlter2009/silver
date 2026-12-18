'use strict';
(() => {
const C=window.GAME_CONFIG, T=C.tile, W=T*C.cols,H=T*C.rows, TAU=Math.PI*2;
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d'),overlay=document.getElementById('overlay');
const $=id=>document.getElementById(id), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const DIR={down:[0,1,Math.PI/2,0],left:[-1,0,Math.PI,1],right:[1,0,0,2],up:[0,-1,-Math.PI/2,3]}, KEY={KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right'};
const images={}, held=[], effects=[]; let spaceDown=false, last=0, toastTimer=0, beamSerial=0, navClock=0, nav=[], audio=null, muted=true;
let save={unlocked:1,best:{},cleared:[]},storageOK=true;
try { const old=JSON.parse(localStorage.getItem('last-bell-v1'));if(old&&typeof old==='object'){save.unlocked=clamp(+old.unlocked||1,1,20);save.best=old.best||{};save.cleared=Array.isArray(old.cleared)?old.cleared:[];} }catch{storageOK=false;}
const G={mode:'menu',stage:1,map:null,p:null,enemies:[],shots:[],beams:[],keys:[],time:0,clock:0,rest:false,shake:0,loadError:false};
function persist(){try{localStorage.setItem('last-bell-v1',JSON.stringify(save));}catch{storageOK=false;toast('저장 공간을 사용할 수 없습니다. 현재 창에서는 진행이 유지됩니다.');}}
function clearInput(){held.length=0;/* preserve held space until physical keyup to prevent cross-screen repeats */}
function toast(s){$('toast').textContent=s;$('toast').classList.add('visible');toastTimer=3;}
function tone(hz=420, duration=.07){if(muted)return;try{audio ||=new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.value=hz;v.gain.setValueAtTime(.045,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+duration);}catch{}}
function timeString(t){return `${String(Math.floor(t/60)).padStart(2,'0')}:${(t%60).toFixed(1).padStart(4,'0')}`;}
function burst(x,y,color,n=9){for(let i=0;i<n;i++){let a=i/n*TAU;effects.push({x,y,vx:Math.cos(a)*(20+i%3*16),vy:Math.sin(a)*(20+i%3*16),life:.4,max:.4,color});}}
function label(x,y,text,color){effects.push({x,y,vy:-23,vx:0,life:.9,max:.9,color,text});}
function makeMap(stage,rest=false){
 const grid=Array.from({length:C.rows},(_,y)=>Array.from({length:C.cols},(_,x)=>x===0||y===0||x===25||y===15?1:0));
 const decor=[];
 if(rest){for(let y=0;y<C.rows;y++)for(let x=0;x<C.cols;x++)grid[y][x]=(x>C.rest.left&&x<C.rest.right&&y>C.rest.top&&y<C.rest.bottom)?0:1;}
 if(!rest){
  // Broad, connected aisles; each variant has a different furniture arrangement.
  const variant=C.stages[stage-1].layout;
  if(stage<=10){for(let y of [4,8,11])for(let x of [5,10,15,20]){let xx=x+((y===8&&variant%2)?1:0);if((x/5+y+variant)%5===0)continue;grid[y][xx]=2;grid[y][xx+1]=2;decor.push({x:xx*T,y:y*T,w:80,h:40,type:2});}}
  else {for(let y of [4,8,11])for(let x of [5,10,15,20]){if((x+y+variant)%4===0)continue;grid[y][x]=3;grid[y][x+1]=3;decor.push({x:x*T,y:y*T,w:80,h:40,type:(x+y)%2?3:4});}}
  if(variant===2||variant===4){for(let y=5;y<=6;y++){grid[y][13]=stage<=10?2:3;}decor.push({x:520,y:200,w:40,h:80,type:stage<=10?2:4});}
 }
 return {grid,decor,start:rest?{...C.rest.start}:{x:100,y:100},exit:rest?{...C.rest.exit}:{x:940,y:540},keySpots:[{x:900,y:100},{x:100,y:540},{x:540,y:380}]};
}
function blocked(x,y,r=0){if(!G.map)return true;const g=G.map.grid;for(let yy=Math.floor((y-r)/T);yy<=Math.floor((y+r)/T);yy++)for(let xx=Math.floor((x-r)/T);xx<=Math.floor((x+r)/T);xx++){if(!g[yy]||g[yy][xx]===undefined||g[yy][xx])return true;}return false;}
function move(e,dx,dy,r){let hit=false;const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/5));for(let i=0;i<steps;i++){if(!blocked(e.x+dx/steps,e.y,r))e.x+=dx/steps;else if(dx)hit=true;if(!blocked(e.x,e.y+dy/steps,r))e.y+=dy/steps;else if(dy)hit=true;}return hit;}
function los(x,y,xx,yy,r=0){const d=Math.hypot(xx-x,yy-y),n=Math.max(1,Math.ceil(d/5));for(let i=0;i<=n;i++)if(blocked(x+(xx-x)*i/n,y+(yy-y)*i/n,r))return false;return true;}
function bfs(target){let field=Array.from({length:16},()=>Array(26).fill(Infinity)),sx=clamp(Math.floor(target.x/T),1,24),sy=clamp(Math.floor(target.y/T),1,14);let q=[[sx,sy]],p=0;field[sy][sx]=0;while(p<q.length){let [x,y]=q[p++];for(let [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){let xx=x+dx,yy=y+dy;if(G.map.grid[yy]?.[xx]===0&&field[yy][xx]===Infinity){field[yy][xx]=field[y][x]+1;q.push([xx,yy]);}}}return field;}
function follow(e,dt,away=false){
 let dx=G.p.x-e.x,dy=G.p.y-e.y;
 const cx=Math.floor(e.x/T),cy=Math.floor(e.y/T),px=Math.floor(G.p.x/T),py=Math.floor(G.p.y/T);
 if(away){dx=-dx;dy=-dy;}
 else if(cx!==px||cy!==py){
  let best={x:cx,y:cy,n:nav[cy]?.[cx]??Infinity};
  for(const [ox,oy] of [[0,1],[1,0],[0,-1],[-1,0]]){const n=nav[cy+oy]?.[cx+ox]??Infinity;if(n<best.n)best={x:cx+ox,y:cy+oy,n};}
  const centerX=cx*T+T/2,centerY=cy*T+T/2;
  if(best.x!==cx&&Math.abs(e.y-centerY)>.2){dx=0;dy=centerY-e.y;}
  else if(best.y!==cy&&Math.abs(e.x-centerX)>.2){dx=centerX-e.x;dy=0;}
  else {dx=best.x*T+T/2-e.x;dy=best.y*T+T/2-e.y;}
 }
 const len=Math.hypot(dx,dy);e.moving=len>1;if(len<.01)return;
 const amount=Math.min(C.enemy[e.type].speed*dt,len);
 move(e,dx/len*amount,dy/len*amount,C.enemy.radius);
}
function newPlayer(pos){return {...pos,dir:'down',moving:false,hp:3,shield:2,charge:C.beam.charge,inv:0,hurt:0,shoot:0,hitstun:0,knockX:0,knockY:0,knockTime:0,lastDamage:-100,regenCount:0,walk:0};}
function startStage(n){
 n=clamp(n,1,20);G.stage=n;G.rest=false;G.map=makeMap(n);G.p=newPlayer(G.map.start);G.time=0;G.clock=0;G.shots=[];G.beams=[];effects.length=0;G.keys=G.map.keySpots.map(p=>({...p,got:false}));G.enemies=[];
 const st=C.stages[n-1],spots=[];
 for(let y=2;y<=13;y++)for(let x=3;x<=23;x++){let p={x:x*T+20,y:y*T+20};if(!blocked(p.x,p.y,15)&&dist(p,G.p)>330&&dist(p,G.map.exit)>65)spots.push(p);}
 // Stable per-stage shuffle means retries retain the same enemy spawn arrangement.
 let seed=n*8729;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=spots.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[spots[i],spots[j]]=[spots[j],spots[i]];}
 for(let type of ['normal','dash','thrower'])for(let i=0;i<st[type];i++){const p=spots.pop();G.enemies.push({...p,id:G.enemies.length,type,hp:2,state:'chase',timer:0,cool:type==='dash'?2+i*.7:type==='thrower'?1.6+i*.8:0,stun:0,pushX:0,pushY:0,moving:false,anim:rand()*10,flash:0,telegraph:null});}
 nav=bfs(G.p);navClock=0;clearInput();G.mode='playing';hideOverlay();canvas.focus();updateHUD();toast(`${String(n).padStart(2,'0')}번 방 · 열쇠를 모아 탈출하세요`);
}
function enterRest(){
 G.rest=true;G.map=makeMap(G.stage,true);G.p=newPlayer(G.map.start);G.enemies=[];G.shots=[];G.beams=[];G.keys=[];effects.length=0;clearInput();G.mode='rest';hideOverlay();canvas.focus();toast(`탈출 성공! 다음 방 ${G.stage+1}이 해금되었습니다.`);updateHUD();
}
function clearStage(){
 if(!save.cleared.includes(G.stage))save.cleared.push(G.stage);
 save.best[G.stage]=Math.min(save.best[G.stage]??Infinity,G.time);save.unlocked=Math.max(save.unlocked,Math.min(20,G.stage+1));persist();tone(780,.2);
 if(G.stage===20){G.mode='won';clearInput();showOverlay(`<div class="dialog"><span class="tag">ALL 20 TRACKS SKIPPED</span><div class="big">↗</div><h2>드디어, 내 플레이리스트.</h2><p>20개의 방을 지나 최애 영업에서 탈출했습니다.<br>이제 내가 고른 노래를 들을 차례입니다.<br>20번 방 기록 <b>${timeString(G.time)}</b></p><div class="actions"><button class="primary" data-action="select">스테이지 선택</button><button data-action="menu">시작 화면</button></div></div>`);}else enterRest();
}
function takeDamage(amount=C.damage.contact,source=null){const p=G.p;if(p.inv>0||G.mode!=='playing')return false;const absorbed=Math.min(p.shield,amount);p.shield-=absorbed;p.hp=Math.max(0,p.hp-(amount-absorbed));p.lastDamage=G.clock;p.regenCount=0;p.inv=C.player.invincible;p.hurt=.22;p.hitstun=C.player.hitstun;
 let dx=source?p.x-source.x:-DIR[p.dir][0],dy=source?p.y-source.y:-DIR[p.dir][1],length=Math.hypot(dx,dy);
 if(length<.01&&source){dx=source.vx||0;dy=source.vy||0;length=Math.hypot(dx,dy);}
 if(length<.01){dx=-DIR[p.dir][0];dy=-DIR[p.dir][1];length=1;}dx/=length;dy/=length;
 move(p,dx*C.player.knockbackImmediate,dy*C.player.knockbackImmediate,C.player.radius);
 p.knockX=dx*(C.player.knockback-C.player.knockbackImmediate);p.knockY=dy*(C.player.knockback-C.player.knockbackImmediate);p.knockTime=C.player.knockbackDuration;
 G.shake=.17;burst(p.x,p.y-12,'#f19a8b');label(p.x,p.y-58,'−'+amount,'#f2aaa0');tone(135,.15);if(p.hp<=0){G.mode='dead';clearInput();showOverlay(`<div class="dialog" role="dialog" aria-modal="true" aria-label="실패 화면"><span class="tag">ROOM ${String(G.stage).padStart(2,'0')}</span><h2>탈출에 실패했습니다.</h2><p>다시 도전해 보세요.</p><div class="actions"><button class="primary" data-action="retry">다시 도전</button><button data-action="select">방 선택</button></div></div>`);}return true;}
function muzzle(p){const o=C.sprites.muzzles[p.dir];return {x:p.x+o[0],y:p.y+12+o[1]};}
function fire(){if(G.mode==='rest'){if(dist(G.p,G.map.exit)<65){startStage(G.stage+1);}else toast('오른쪽 입구에 가까이 가서 SPACE를 누르세요');return;}if(G.mode!=='playing'||G.p.charge<C.beam.charge)return;
 const p=G.p,m=muzzle(p);p.charge=0;p.shoot=.23;const b={...m,dir:p.dir,angle:DIR[p.dir][2],age:0,id:++beamSerial,hit:new Set()};G.beams.push(b);tone(290,.14);burst(m.x,m.y,'#65f5f0',5);applyBeam(b);updateHUD();
}
function beamContains(b,e,r=0){const dx=e.x-b.x,dy=(e.y-12)-b.y,d=Math.hypot(dx,dy),along=dx*Math.cos(b.angle)+dy*Math.sin(b.angle);if(along<0||d>C.beam.range+r)return false;const angle=Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-b.angle),Math.cos(Math.atan2(dy,dx)-b.angle)));return angle<=C.beam.halfAngle&&los(b.x,b.y,e.x,e.y-12);}
function applyBeam(b){for(const e of G.enemies){if(e.hp<=0||b.hit.has(e.id)||!beamContains(b,e))continue;b.hit.add(e.id);e.hp--;e.flash=.18;e.stun=C.beam.stun;e.state='chase';e.cool=C.enemy[e.type].interval??0;e.telegraph=null;const dx=e.x-b.x,dy=e.y-12-b.y,a=Math.atan2(dy,dx),difference=Math.abs(Math.atan2(Math.sin(a-b.angle),Math.cos(a-b.angle))),force=C.beam.edgePush+(C.beam.push-C.beam.edgePush)*(1-difference/C.beam.halfAngle);e.pushX=Math.cos(a)*force;e.pushY=Math.sin(a)*force;burst(e.x,e.y-25,e.hp?'#71efe2':'#c7e9bc',e.hp?7:16);label(e.x,e.y-65,e.hp?'남은 타격 1':'추천 중단','#b3f0d5');}
 for(const s of G.shots){if(s.reflected||!beamContains(b,{x:s.x,y:s.y+12}))continue;s.vx=-s.vx;s.vy=-s.vy;s.reflected=true;s.life=Math.min(s.life,1.6);burst(s.x,s.y,'#6df0ee');}
}
function updatePlayer(dt){const p=G.p;p.inv=Math.max(0,p.inv-dt);p.hurt=Math.max(0,p.hurt-dt);p.shoot=Math.max(0,p.shoot-dt);p.charge=Math.min(C.beam.charge,p.charge+dt);const wasStunned=p.hitstun>0;p.hitstun=Math.max(0,p.hitstun-dt);if(p.hitstun<1e-6)p.hitstun=0;
 if(p.knockTime>0){const fraction=Math.min(1,dt/p.knockTime);move(p,p.knockX*fraction,p.knockY*fraction,C.player.radius);p.knockX*=1-fraction;p.knockY*=1-fraction;p.knockTime=Math.max(0,p.knockTime-dt);}
 p.moving=held.length>0&&!wasStunned;
 if(p.moving){p.dir=KEY[held[held.length-1]];let [x,y]=DIR[p.dir];move(p,x*C.player.speed*dt,y*C.player.speed*dt,C.player.radius);p.walk+=dt;}
 if(G.mode==='playing'&&p.shield<C.player.shield){const elapsed=G.clock-p.lastDamage,threshold=C.player.shieldWait+p.regenCount*C.player.shieldInterval;if(elapsed>=threshold){p.shield++;p.regenCount++;burst(p.x,p.y-20,'#8ad2f3');label(p.x,p.y-65,'방어력 +1','#95d8f2');tone(610);}}
}
function updateEnemy(e,dt){e.dashContactThisFrame=e.state==='dash'&&e.stun<=0;if(e.hp<=0)return;e.anim+=dt;e.flash=Math.max(0,e.flash-dt);e.moving=false;
 if(Math.hypot(e.pushX,e.pushY)>1){const fraction=1-Math.exp(-12*dt);move(e,e.pushX*fraction,e.pushY*fraction,C.enemy.radius);e.pushX*=1-fraction;e.pushY*=1-fraction;}
 if(e.stun>0){e.stun-=dt;return;}e.cool-=dt;const cfg=C.enemy[e.type],d=dist(e,G.p);
 if(e.state==='warning'){e.timer-=dt;if(e.timer<=0){if(e.type==='dash'){e.state='dash';e.travel=0;}else{const a=e.telegraph;G.shots.push({x:e.x,y:e.y-30,vx:a.x*cfg.projectileSpeed,vy:a.y*cfg.projectileSpeed,life:cfg.projectileLife,reflected:false,angle:0});e.state='recovery';e.timer=.4;e.cool=cfg.interval;e.telegraph=null;tone(235);}}return;}
 if(e.state==='dash'){const amount=Math.min(cfg.dashSpeed*dt,cfg.distance-e.travel);const hit=move(e,e.telegraph.x*amount,e.telegraph.y*amount,C.enemy.radius);e.travel+=amount;e.moving=true;if(hit||e.travel>=cfg.distance-.01){e.state='recovery';e.timer=cfg.recovery;e.cool=cfg.interval;e.telegraph=null;}return;}
 if(e.state==='recovery'){e.timer-=dt;if(e.timer<=0)e.state='chase';return;}
 if((e.type==='dash'||e.type==='thrower')&&e.cool<=0&&d<(e.type==='dash'?410:cfg.range+40)&&los(e.x,e.y-20,G.p.x,G.p.y-12)){const dx=G.p.x-e.x,dy=G.p.y-12-(e.y-20),len=Math.hypot(dx,dy)||1;e.telegraph={x:dx/len,y:dy/len};e.state='warning';e.timer=cfg.warning;return;}
 if(e.type==='thrower'){if(d>230)follow(e,dt);else if(d<150)follow(e,dt,true);}else follow(e,dt);
}
function update(dt){if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('visible');}if(!['playing','rest'].includes(G.mode))return;G.clock+=dt;if(G.mode==='playing')G.time+=dt;G.shake=Math.max(0,G.shake-dt);updatePlayer(dt);
 if(G.mode==='playing'){
 navClock-=dt;if(navClock<=0){nav=bfs(G.p);navClock=.25;}
 for(const e of G.enemies)updateEnemy(e,dt);
 // Soft separation never alters attack parameters and is disabled during committed dashes.
 for(let i=0;i<G.enemies.length;i++){const a=G.enemies[i];if(a.hp<=0||a.state==='dash')continue;for(let j=i+1;j<G.enemies.length;j++){const b=G.enemies[j];if(b.hp<=0||b.state==='dash')continue;let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d<27){if(d<.01){dx=1;dy=(i%2)*2-1;d=Math.hypot(dx,dy);}const push=(27-d)*Math.min(.5,dt*5);move(a,dx/d*push,dy/d*push,C.enemy.radius);move(b,-dx/d*push,-dy/d*push,C.enemy.radius);}}}
 for(const b of G.beams){b.age+=dt;if(b.age<=C.beam.duration)applyBeam(b);}G.beams=G.beams.filter(b=>b.age<C.beam.duration);
 for(const s of G.shots){s.life-=dt;s.angle+=dt*6;const dx=s.vx*dt,dy=s.vy*dt,steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/5));for(let i=0;i<steps;i++){s.x+=dx/steps;s.y+=dy/steps;if(blocked(s.x,s.y,7)){s.life=0;burst(s.x,s.y,'#a7b5b4',4);break;}if(!s.reflected&&Math.hypot(s.x-G.p.x,s.y-(G.p.y-12))<20){takeDamage(C.damage.projectile,{x:s.x,y:s.y+12,vx:s.vx,vy:s.vy});s.life=0;break;}}}G.shots=G.shots.filter(s=>s.life>0);
 for(const e of G.enemies)if(e.hp>0&&dist(e,G.p)<C.player.radius+C.enemy.radius)takeDamage(e.type==='dash'&&(e.state==='dash'||e.dashContactThisFrame)&&e.stun<=0?C.damage.dash:C.damage.contact,e);
 if(G.mode==='playing'){for(const k of G.keys)if(!k.got&&dist(k,G.p)<25){k.got=true;burst(k.x,k.y,'#f7d987',15);tone(850,.13);label(k.x,k.y-25,'열쇠 획득','#f4db96');const n=G.keys.filter(k=>k.got).length;toast(n===3?'출구가 열렸습니다! 오른쪽 아래 문으로 가세요':`열쇠 ${n} / 3`);if(n===3)burst(G.map.exit.x,G.map.exit.y,'#b8f8be',25);}if(G.p.hitstun<=0&&G.keys.every(k=>k.got)&&dist(G.p,G.map.exit)<28){clearStage();}}
 }
 for(const e of effects){e.life-=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;}for(let i=effects.length-1;i>=0;i--)if(effects[i].life<=0)effects.splice(i,1);updateHUD();
}
function updateHUD(){const p=G.p;if(!p)return;const rest=G.rest;$('chapter').textContent=rest?'INTERLUDE / 열차 휴게실':G.stage<=10?'ASTRAL EXPRESS / 라운지 객실':'ASTRAL EXPRESS / 승객 객실';$('roomTitle').textContent=rest?'여기서는 자동 재생 OFF.':G.stage<=10?'오늘은 내 취향대로!':'열차에서도 이어지는 추천곡.';$('roomIndex').innerHTML=String(rest?G.stage+1:G.stage).padStart(2,'0')+' <span>/ 20</span>';$('hearts').textContent=Array.from({length:3},(_,i)=>i<p.hp?'♥':'♡').join(' ');$('shields').textContent=Array.from({length:2},(_,i)=>i<p.shield?'◆':'◇').join(' ');$('keys').innerHTML=`⚿ ${G.keys.filter(k=>k.got).length} <em>/ 3</em>`;$('beamBar').style.width=(p.charge/C.beam.charge*100)+'%';$('beamLabel').textContent=rest?'휴식 중':p.charge>=C.beam.charge?'거절 준비 완료':(C.beam.charge-p.charge).toFixed(1)+'s';const wait=C.player.shieldWait+(Math.max(0,p.regenCount-1))*C.player.shieldInterval;let regen=p.shield>=2?1:clamp((G.clock-p.lastDamage-(p.regenCount?C.player.shieldWait+(p.regenCount-1)*C.player.shieldInterval:0))/(p.regenCount?C.player.shieldInterval:C.player.shieldWait),0,1);$('shieldBar').style.width=regen*100+'%';$('shieldBar').parentNode.title=p.shield>=2?'방어력 최대':`다음 회복까지 ${Math.max(0,C.player.shieldWait+p.regenCount*C.player.shieldInterval-(G.clock-p.lastDamage)).toFixed(1)}초`;$('timer').textContent=timeString(G.time);$('objective').innerHTML='<i></i>'+(rest?`${G.stage+1}번 방 · ${G.stage+1<=10?'라운지 객실':'승객 객실'} / 오른쪽 입구에서 SPACE` :G.keys.every(k=>k.got)?'출구 개방 · 오른쪽 아래 문으로 탈출하세요':'열쇠 3개를 모아 출구로 탈출하세요');$('enemyCount').textContent=rest?'안전 구역 · 시간 제한 없음':`영업 중인 은준 ${G.enemies.filter(e=>e.hp>0).length}명`;
}
// Rendering -----------------------------------------------------------------
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
function text(s,x,y,color='#b8d0bf',size=12,align='center'){ctx.fillStyle=color;ctx.font=`600 ${size}px "Noto Sans KR",sans-serif`;ctx.textAlign=align;ctx.fillText(s,Math.round(x),Math.round(y));}
function rr(x,y,w,h,r,fill){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();}
function circle(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill();}
function spaceWindow(x,y,w,h,seed=1){
 rect(x,y,w,h,'#baa06a');rect(x+2,y+2,w-4,h-4,'#263951');
 ctx.save();ctx.beginPath();ctx.rect(x+4,y+4,w-8,h-8);ctx.clip();
 const sky=ctx.createLinearGradient(x,y,x+w,y+h);sky.addColorStop(0,'#15233f');sky.addColorStop(.5,'#29466c');sky.addColorStop(1,'#202947');ctx.fillStyle=sky;ctx.fillRect(x+4,y+4,w-8,h-8);
 ctx.globalAlpha=.14;circle(x+w*.7,y+h*.45,Math.max(w,h)*.3,'#b9a2f4');ctx.globalAlpha=1;
 for(let i=0;i<26;i++){const xx=x+5+((i*73+seed*29)%997)/997*(w-10),yy=y+5+((i*47+seed*61)%991)/991*(h-10);rect(xx,yy,i%7===0?2:1,i%7===0?2:1,i%3?'#cbdcf4':'#ffe5af');}
 ctx.restore();
}
function drawCoachFloor(x,y,w,h,passenger=false){
 rect(x,y,w,h,passenger?'#eee9df':'#f2ece0');
 for(let yy=y;yy<y+h;yy+=80){rect(x,yy,w,1,'#d8cfc0');for(let xx=x;xx<x+w;xx+=80){rect(xx,yy,1,80,'#e1d8ca');rect(xx+11,yy+13,49,1,'#ffffff66');}}
 const rugX=x+w*.42,rugW=w*.16;rect(rugX,y,rugW,h,passenger?'#a77775':'#b87e7a');rect(rugX+4,y,rugW-8,h,passenger?'#bc918a':'#ce9b91');
 rect(rugX+7,y,2,h,'#e0c18c');rect(rugX+rugW-9,y,2,h,'#e0c18c');
 ctx.strokeStyle='#e6cba7';ctx.lineWidth=1;
 for(let yy=y+40;yy<y+h;yy+=80){ctx.beginPath();ctx.moveTo(rugX+rugW/2,yy-13);ctx.lineTo(rugX+rugW/2+13,yy);ctx.lineTo(rugX+rugW/2,yy+13);ctx.lineTo(rugX+rugW/2-13,yy);ctx.closePath();ctx.stroke();}
}
function drawCoachWalls(left,top,right,bottom){
 const x=left*T,y=top*T,w=(right-left+1)*T,h=(bottom-top+1)*T;
 rect(x,y,w,T,'#33445a');rect(x,y,T,h,'#33445a');rect(right*T,y,T,h,'#33445a');rect(x,bottom*T,w,T,'#33445a');
 rect(x+T-4,y+T-3,w-T*2+8,3,'#b99c62');rect(x+T-3,y+T,3,h-T*2,'#b99c62');rect(right*T,y+T,3,h-T*2,'#b99c62');rect(x+T,bottom*T,w-T*2,3,'#b99c62');
 for(let xx=x+54;xx<right*T-80;xx+=170)spaceWindow(xx,y+5,Math.min(134,right*T-xx-8),28,xx);
 for(let yy=y+58;yy<bottom*T-65;yy+=135){spaceWindow(x+5,yy,28,94,yy);spaceWindow(right*T+7,yy,28,94,yy+5);}
 for(let xx=x+72;xx<right*T-45;xx+=170){circle(xx,bottom*T+20,5,'#d9bb7d');circle(xx,bottom*T+20,3,'#fff2c0');}
}
function drawRestFloor(){const r=C.rest;rect(0,0,W,H,'#eae6e0');
 drawCoachFloor((r.left+1)*T,(r.top+1)*T,(r.right-r.left-1)*T,(r.bottom-r.top-1)*T);
 drawCoachWalls(r.left,r.top,r.right,r.bottom);
 rr(433,208,173,24,4,'#f3ead6');text('은하열차 · 휴게실',520,224,'#705b3d',11);
 rr(382,267,64,26,5,'#ae7773');rect(385,268,58,6,'#d2a199');rect(388,286,52,2,'#bba16c');
 text('열차 휴게실 · 완전 회복',520,502,'#7b6854',11);
}
function drawFloor(){if(G.rest){drawRestFloor();return;}const passenger=G.stage>10;
 rect(0,0,W,H,'#e4ddd1');drawCoachFloor(40,40,960,560,passenger);drawCoachWalls(0,0,25,15);
 rr(405,5,230,28,5,'#e9dfc7');text('ASTRAL EXPRESS',520,23,'#725f3e',12);
 // Gold clock, globe lamps and plants remain entirely inside existing wall tiles.
 for(const x of [365,675]){circle(x,20,11,'#c4a46a');circle(x,20,7,'#fff2bd');}
 circle(520,619,14,'#c8ae79');circle(520,619,10,'#f8ecd4');ctx.strokeStyle='#886c42';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(520,619);ctx.lineTo(520,611);ctx.moveTo(520,619);ctx.lineTo(526,622);ctx.stroke();
 for(const x of [220,820]){rr(x-12,607,24,24,3,'#9b795c');for(const dx of [-8,0,8]){ctx.beginPath();ctx.ellipse(x+dx,610,6,12,dx*.045,0,TAU);ctx.fillStyle=dx===0?'#739a72':'#5b8168';ctx.fill();}}
}
function drawFurniture(o){const {x,y,w,h,type}=o;const sofa=type===2||type===3;
 rect(x+4,y+7,w,h,'#65513d35');
 if(sofa){const blue=type===3;
 rr(x,y,w,h-1,5,'#aa915f');rr(x+3,y+2,w-6,h-7,5,blue?'#84969c':'#aa7472');
 rect(x+5,y+3,w-10,7,blue?'#b7c4c4':'#d1a09a');
 for(let xx=x+8;xx<x+w-8;xx+=32){rect(xx,y+13,1,h-21,blue?'#677e87':'#8d5959');}
 rr(x+2,y+8,6,h-12,2,blue?'#aabbbb':'#c08b84');rr(x+w-8,y+8,6,h-12,2,blue?'#aabbbb':'#c08b84');
 rect(x+6,y+h-7,w-12,2,'#d7be86');rect(x+9,y+h-3,5,5,'#827255');rect(x+w-14,y+h-3,5,5,'#827255');
 }else{rr(x,y,w,h,4,'#8c7557');rr(x+3,y+2,w-6,h-5,3,'#c2ac87');rect(x+12,y+3,3,h-7,'#ead5a6');rect(x+w-15,y+3,3,h-7,'#ead5a6');rr(x+w/2-7,y+7,14,8,2,'#92784e');rect(x+w/2-4,y+9,8,3,'#e7d4ab');}
}
function drawExit(){const e=G.map.exit,open=G.rest||G.keys.every(k=>k.got);ctx.save();ctx.translate(e.x,e.y);if(open){ctx.fillStyle='#8dbf7f22';ctx.fillRect(-30,-44,60,58);ctx.strokeStyle='#5e9254';ctx.lineWidth=2;ctx.strokeRect(-24,-40,48,52);rect(-20,-36,40,45,'#e4efd2');text(G.rest?'NEXT →':'EXIT ↑',0,-18,'#356244',10);rect(-2,-11,4,14,'#619851');}else{rect(-25,-42,50,53,'#9a8254');rect(-21,-38,42,45,'#dfd7bf');text('EXIT',0,-19,'#645536',10);text('▣',0,0,'#99701b',17);}text(G.rest?`${G.stage+1}번 방 · SPACE`:open?'탈출구':'열쇠 3개 필요',0,31,open?'#3e6c43':'#7e6749',11);ctx.restore();}
function drawKey(k){if(k.got)return;const yy=k.y+Math.sin(G.clock*3+k.x)*3;ctx.save();ctx.shadowColor='#e4b248';ctx.shadowBlur=13;circle(k.x,yy-4,8,'#d69b24');circle(k.x,yy-4,3,'#fff4d3');rect(k.x-2,yy+1,4,14,'#d69b24');rect(k.x,yy+9,8,4,'#d69b24');ctx.restore();circle(k.x,k.y+21,2,'#b58b2d');}
function drawFrame(key,x,y,height,alpha=1,width=null){const im=images[key+'.png'];if(!im||!im.complete)return;const meta=C.sprites.frames[key]||{},crop=meta.crop,anchor=meta.anchor||[.5,1];let h=height,w=width??(crop?crop[2]/crop[3]:im.width/im.height)*h;ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=false;const dest=[Math.round(x-w*anchor[0]),Math.round(y-h*anchor[1]),Math.round(w),Math.round(h)];if(crop)ctx.drawImage(im,...crop,...dest);else ctx.drawImage(im,...dest);ctx.restore();}
function drawPlayer(){let p=G.p;if(!p)return;ctx.save();ctx.fillStyle='#11231d65';ctx.beginPath();ctx.ellipse(p.x,p.y+10,17,6,0,0,TAU);ctx.fill();ctx.restore();
 const alpha=p.inv>0&&Math.floor(p.inv*14)%2?.32:1;const di=DIR[p.dir][3];let key=`player-movement-${di}-${p.hurt>0?3:p.moving?1+Math.floor(p.walk*C.sprites.fps.playerWalk)%2:0}`;let height=C.sprites.playerBodyHeight;
 if(p.shoot>0){key=`player-shoot-0-${di}`;height=p.dir==='up'?76:62;}
 drawFrame(key,p.x,p.y+12,height,alpha);
 const [dx,dy]=DIR[p.dir];ctx.save();ctx.translate(p.x+dx*25,p.y+dy*22+5);ctx.rotate(DIR[p.dir][2]);ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-4,-4);ctx.lineTo(-4,4);ctx.closePath();ctx.fillStyle='#6e9d61';ctx.fill();ctx.restore();
 if(p.shield>0){ctx.strokeStyle='#7299aa60';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p.x,p.y-13,24,33,0,0,TAU);ctx.stroke();}
}
function musicNote(x,y,color,double=false){ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,2.5,1.8,-.4,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(x+2,y);ctx.lineTo(x+2,y-10);ctx.lineTo(x+7,y-7);ctx.stroke();if(double){ctx.beginPath();ctx.ellipse(x+8,y-2,2.5,1.8,-.4,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(x+10,y-2);ctx.lineTo(x+10,y-12);ctx.lineTo(x+2,y-10);ctx.stroke();}}
function drawEnemy(e){if(e.hp<=0)return;ctx.fillStyle='#13211d66';ctx.beginPath();ctx.ellipse(e.x,e.y+10,17,5,0,0,TAU);ctx.fill();const typeIndex={normal:0,dash:1,thrower:2}[e.type];let frame=Math.floor(e.anim*(e.state==='dash'?C.sprites.fps.dash:C.sprites.fps.enemyWalk))%4,key=`eunjun-walk-${typeIndex}-${e.moving?frame:0}`,height=C.sprites.enemyBodyHeight*(e.type==='thrower'?1.18:1),yy=e.y+12;
 if(e.state==='dash'){key=`eunjun-dash-aura-0-${frame}`;height=70;}
 if(e.type==='thrower'&&e.state==='warning')yy-=Math.sin((1-e.timer/C.enemy.thrower.warning)*Math.PI)*6;
 drawFrame(key,e.x,yy,height,e.stun>0?.75:1);
 if(e.hp===1){rr(e.x-11,e.y-65,22,4,2,'#142a26');rect(e.x-10,e.y-64,10,2,'#eda382');}
 if(e.state==='warning'){const progress=1-e.timer/C.enemy[e.type].warning;circle(e.x,e.y-77,10,e.type==='dash'?'#df816d':'#e7ca76');text('!',e.x,e.y-73,'#1e2926',13);ctx.strokeStyle=e.type==='dash'?'#f39a81':'#ebd28d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y+4,22,-Math.PI/2,-Math.PI/2+TAU*progress);ctx.stroke();}
 if(e.flash>0){circle(e.x,e.y-30,5,'#b3fff1');}
 if(e.stun>0)text('· · ·',e.x,e.y-70,'#468d88',13);
 if(e.stun<=0&&e.state!=='dash')musicNote(e.x+23,e.y-37+Math.sin(e.anim*3)*3,'#a4699e',e.type==='thrower');
}
function drawTelegraphs(){for(let e of G.enemies){if(e.hp<=0||e.state!=='warning'||!e.telegraph)continue;const a=e.telegraph,length=e.type==='dash'?C.enemy.dash.distance:100;ctx.save();ctx.strokeStyle=e.type==='dash'?'#f3a08b99':'#f8d78099';ctx.lineWidth=e.type==='dash'?24:2;ctx.setLineDash(e.type==='dash'?[9,7]:[4,8]);ctx.beginPath();ctx.moveTo(e.x,e.y);let end=0;for(let i=0;i<length;i+=4){if(blocked(e.x+a.x*i,e.y+a.y*i,12))break;end=i;}ctx.lineTo(e.x+a.x*end,e.y+a.y*end);ctx.stroke();ctx.restore();}}
function drawBeam(b){const im=images[`beam-effect-0-${Math.min(3,Math.floor(b.age/C.beam.duration*4))}.png`];if(!im)return;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.angle);
 // Visibility fan is clipped to the exact angle and raycast wall boundary used by hit tests.
 ctx.beginPath();ctx.moveTo(0,0);for(let i=0;i<=64;i++){const a=-C.beam.halfAngle+2*C.beam.halfAngle*i/64;let r=0;for(let k=0;k<=C.beam.range;k+=3){if(blocked(b.x+Math.cos(b.angle+a)*k,b.y+Math.sin(b.angle+a)*k))break;r=k;}ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.clip();ctx.globalAlpha=1-b.age/C.beam.duration*.35;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,0,-Math.tan(C.beam.halfAngle)*C.beam.range,C.beam.range,Math.tan(C.beam.halfAngle)*C.beam.range*2);ctx.restore();}
function draw(){ctx.imageSmoothingEnabled=false;ctx.save();if(G.shake>0&&G.mode==='playing')ctx.translate(Math.sin(G.clock*90)*3,Math.cos(G.clock*77)*2);drawFloor();drawExit();for(const k of G.keys)drawKey(k);drawTelegraphs();const objects=G.map.decor.map(o=>({y:o.y+o.h,draw:()=>drawFurniture(o)}));objects.push({y:G.p.y+10,draw:drawPlayer});for(const e of G.enemies)if(e.hp>0)objects.push({y:e.y+10,draw:()=>drawEnemy(e)});objects.sort((a,b)=>a.y-b.y);for(const o of objects)o.draw();for(const s of G.shots){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);drawFrame('laptop',0,10,23,s.reflected?.8:1);if(s.reflected){ctx.strokeStyle='#79f2e7';ctx.strokeRect(-13,-13,26,26);}ctx.restore();}for(const b of G.beams)drawBeam(b);for(const e of effects){ctx.globalAlpha=clamp(e.life/e.max,0,1);if(e.text)text(e.text,e.x,e.y,e.color,12);else rect(e.x,e.y,3,3,e.color);}ctx.globalAlpha=1;if(G.rest&&dist(G.p,G.map.exit)<70){rr(G.map.exit.x-72,G.map.exit.y-100,144,29,4,'#f0e3f8');text('SPACE  다음 방으로',G.map.exit.x,G.map.exit.y-80,'#6e507e',12);}ctx.restore();
 // Soft daylight at the edges, preserving readable attack indicators.
 const v=ctx.createRadialGradient(W/2,H/2,H/3,W/2,H/2,W*.66);v.addColorStop(0,'#0000');v.addColorStop(1,'#fff7dd12');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
}
// Screens and input ----------------------------------------------------------
function showOverlay(html){window.GAME_MUSIC?.setPaused(['paused','help'].includes(G.mode));overlay.innerHTML=html;overlay.classList.remove('hidden');$('pauseBtn').textContent='Ⅱ 일시정지';}
function hideOverlay(){window.GAME_MUSIC?.setPaused(false);overlay.classList.add('hidden');}
function menu(){G.mode='menu';clearInput();G.rest=false;G.stage=1;G.map=makeMap(1);G.p=newPlayer({x:240,y:330});G.enemies=[];G.keys=G.map.keySpots.map(k=>({...k,got:false}));G.shots=[];G.beams=[];effects.length=0;updateHUD();showOverlay(`<div class="intro"><div><span class="tag"><span class="mini-eq" aria-hidden="true">▂ ▆ ▃ ▇</span> 은준의 최애 영업 시뮬레이터</span><h2>끝없는 추천,<br><em>오늘은 탈출.</em></h2><p>최애 가수의 노래와 영상을 추천하는 친구 은준.<br>은하열차 안에서도 추천은 끝날 줄 모르고,<br>나는 오늘, 내 플레이리스트를 지키러 간다.</p><div class="actions"><button class="primary" data-action="continue">${save.unlocked>1?'이어서 피하기':'안 듣고 도망가기'} ↗</button><button data-action="select">방 선택</button></div><div class="micro">WASD 이동 &nbsp;·&nbsp; SPACE 거절 빔 &nbsp;·&nbsp; 열쇠 3개면 탈출</div></div><div class="intro-art train-art"><div class="train-reference"><img src="${window.SINGLE_FILE?window.TRAIN_REFERENCE_DATA:'assets/astral-express-reference.jpg'}" alt="검색해 참고한 붕괴 스타레일 은하열차 내부 공식 이미지"><span>ASTRAL EXPRESS · 은하열차</span></div><div class="sprite-pair"><img class="hero-player" src="${window.SPRITE_DATA['player-movement-2-1.png']}" alt="빔 포를 들고 피하는 플레이어"><img class="hero-eunjun" src="${window.SPRITE_DATA['eunjun-walk-0-1.png']}" alt="노트북으로 최애 영상을 보여주려는 은준"></div><div class="recommendation-card"><span class="album-mark" aria-hidden="true">▶</span><div><small>은준님이 추천한 곡</small><strong>최애 무대 모음 · 무한 재생</strong><span class="fake-progress"><i></i></span></div><span class="repeat-mark" aria-hidden="true">↻</span></div><span class="art-caption">NOW BOARDING : 은하열차의 끝없는 추천</span></div></div>`);}
function stageSelect(){G.mode='select';clearInput();let buttons='';for(let i=1;i<=20;i++){const unlocked=i<=save.unlocked,best=save.best[i];buttons+=`<button data-stage="${i}" ${unlocked?'':'disabled'}>${unlocked?String(i).padStart(2,'0'):'▣'}<small>${best!==undefined?timeString(best):i<=10?'라운지':'승객칸'}</small></button>`;}showOverlay(`<div class="dialog"><span class="tag">CHOOSE A TRACK TO SKIP</span><h2>이번엔 어느 방에서 피할까?</h2><p>은준의 추천을 피해 나온 최단 기록입니다.</p><div class="stage-grid">${buttons}</div><div class="actions"><button data-action="menu">시작 화면</button></div><p style="margin:12px 0 0;font-size:10px">${storageOK?'진행도는 이 브라우저에 자동 저장됩니다.':'브라우저 저장을 사용할 수 없어 이 창에서만 진행됩니다.'}</p></div>`);}
let pauseReturn='playing',helpReturn=null;
function pause(){if(['playing','rest'].includes(G.mode)){pauseReturn=G.mode;G.mode='paused';clearInput();showOverlay(`<div class="dialog"><span class="tag">PLAYBACK PAUSED</span><h2>추천도 잠깐 일시정지.</h2><p>은준의 재생 버튼도, 탈출 시간도 잠시 멈췄습니다.</p><div class="actions"><button class="primary" data-action="resume">계속하기 ↗</button><button data-action="help">조작 안내</button><button data-action="select">방 선택</button></div><p style="margin:18px 0 0;font-size:11px">${timeString(G.time)} · ${G.rest?'안전 구역':G.stage+'번 방'}</p></div>`);$('pauseBtn').textContent='▶ 계속하기';}else if(G.mode==='paused')resume();}
function resume(){G.mode=pauseReturn;clearInput();hideOverlay();canvas.focus();}
function help(){helpReturn=G.mode;if(['playing','rest'].includes(G.mode)){pauseReturn=G.mode;clearInput();}G.mode='help';showOverlay(`<div class="dialog"><span class="tag">PLAYLIST ESCAPE GUIDE</span><h2>친구의 최애 영업에서 살아남기.</h2><div class="help-list"><div><b>01 · 움직이고 모으기</b><br>WASD로 네 방향 이동. 마지막으로 누른 방향이 우선합니다. 열쇠 3개를 모아 EXIT로 가세요.</div><div><b>02 · 빔으로 길 만들기</b><br>SPACE로 바라보는 방향에 발사. 충전 3초. 은준은 두 발을 맞으면 이번 방의 추천을 포기합니다. 벽 너머는 맞지 않습니다.</div><div><b>03 · 세 가지 추격자</b><br>파랑은 추적, 빨강은 돌진, 노랑은 노트북 투척. 돌진 선과 느낌표를 보고 피하세요. 빔은 돌진을 끊고 노트북을 튕깁니다.</div><div><b>04 · 회복하고 쉬기</b><br>일반 접촉 1, 돌진·노트북 2 피해. 방어력부터 소모됩니다. 맞으면 짧게 밀려나며 이동이 잠깐 끊깁니다. 무적 1초. 피해 없이 5초 후 방어력이 회복됩니다.</div></div><div class="actions"><button class="primary" data-action="closeHelp">알겠어요</button><button data-action="sound">효과음 ${muted?'켜기':'끄기'}</button></div></div>`);}
function closeHelp(){if(helpReturn==='playing'||helpReturn==='rest'){G.mode=helpReturn;hideOverlay();canvas.focus();}else if(helpReturn==='paused'){G.mode=pauseReturn;pause();}else menu();}
const actions={continue:()=>startStage(save.unlocked),retry:()=>startStage(G.stage),select:stageSelect,menu,resume,help,closeHelp,sound:()=>{muted=!muted;if(!muted)tone(500);overlay.querySelector('[data-action="sound"]').textContent='효과음 '+(muted?'켜기':'끄기');}};
overlay.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.stage)startStage(+b.dataset.stage);else actions[b.dataset.action]?.();});
$('pauseBtn').onclick=pause;$('helpBtn').onclick=help;document.querySelector('.brand').onclick=e=>{e.preventDefault();if(['playing','rest'].includes(G.mode))pause();else menu();};
window.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();if(e.repeat)return;if(G.mode==='help')closeHelp();else pause();return;}if(!['playing','rest'].includes(G.mode))return;if(e.target!==canvas)return;
 if(KEY[e.code]){e.preventDefault();if(!e.repeat&&!held.includes(e.code))held.push(e.code);}if(e.code==='Space'){e.preventDefault();if(!spaceDown&&!e.repeat){spaceDown=true;fire();}}
});window.addEventListener('keyup',e=>{if(KEY[e.code]){let i=held.indexOf(e.code);if(i>=0)held.splice(i,1);}if(e.code==='Space'){spaceDown=false;if(e.target===canvas)e.preventDefault();}});
function loseFocus(){clearInput();spaceDown=false;if(['playing','rest'].includes(G.mode))pause();}
window.addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus();});canvas.addEventListener('blur',e=>{if(e.relatedTarget?.closest?.('header'))return;if(['playing','rest'].includes(G.mode))loseFocus();});canvas.addEventListener('pointerdown',()=>canvas.focus());
function loop(now){const dt=Math.min(.034,(now-last)/1000||0);last=now;update(dt);draw();requestAnimationFrame(loop);}
async function init(){const paths=Object.entries(C.sprites.frames).map(([key,meta])=>[key+'.png',meta.file]);paths.push(['laptop.png','laptop.png']);await Promise.all(paths.map(([k,file])=>new Promise(resolve=>{const im=new Image();images[k]=im;im.onload=resolve;im.onerror=()=>{if(file===k&&window.SPRITE_DATA[k]&&!im._fallback){im._fallback=true;im.src=window.SPRITE_DATA[k];}else{G.loadError=true;resolve();}};im.src=window.SINGLE_FILE&&file===k&&window.SPRITE_DATA[k]?window.SPRITE_DATA[k]:/^(data:|https?:)/.test(file)?file:'assets/'+file;})));menu();if(G.loadError)toast('일부 이미지 로딩에 실패했습니다. 페이지를 다시 열어주세요.');requestAnimationFrame(loop);}
// Read-only diagnostics plus explicit test hooks are only enabled with ?test=1.
if(new URLSearchParams(location.search).has('test'))window.__game={G,C,held,startStage,enterRest,clearStage,takeDamage,fire,update,move,blocked,los,beamContains,applyBeam,makeMap,bfs,save,pause,resume,clearInput,images,updateEnemy,follow,menu,stageSelect,draw,get spaceDown(){return spaceDown;},get stage(){return G.stage;}};
init();
})();
