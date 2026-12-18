/* All gameplay tuning lives here. Speeds and cooldowns never scale with stage. */
window.GAME_CONFIG={
 tile:40,cols:26,rows:16,player:{speed:148,radius:11,hearts:3,shield:2,invincible:1,shieldWait:5,shieldInterval:2,knockback:24,knockbackImmediate:8,knockbackDuration:.12,hitstun:.14},
 beam:{charge:3,range:195,halfAngle:0.50,duration:.28,stun:.65,push:84,edgePush:38},
 enemy:{radius:12,normal:{speed:63},dash:{speed:58,dashSpeed:285,distance:210,interval:4.1,warning:.9,recovery:.85},thrower:{speed:54,interval:3.5,warning:.85,range:260,projectileSpeed:360,projectileLife:5}},
 rest:{left:8,right:17,top:5,bottom:11,start:{x:460,y:340},exit:{x:580,y:340},interactRange:65},
 damage:{contact:1,dash:2,projectile:2},
 sprites:window.SPRITE_CONFIG,
 stages:Array.from({length:20},(_,i)=>({number:i+1,theme:i<10?'classroom':'basement',normal:2+Math.floor(i/3),dash:1+Math.floor(i/5),thrower:1+Math.floor(i/6),layout:i%5}))
};
