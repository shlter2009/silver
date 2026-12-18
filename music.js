'use strict';
(() => {
const track=document.getElementById('bgm'),button=document.getElementById('musicBtn'),status=document.getElementById('musicStatus');
let enabled=false,gamePaused=false,requestId=0,failed=false;
track.volume=.30;track.loop=true;
const shouldPlay=()=>enabled&&!gamePaused&&!document.hidden;
function render(){button.textContent=enabled?'♫ 음악 끄기':failed?'♫ 음악 다시 켜기':'♫ 음악 켜기';button.setAttribute('aria-pressed',String(enabled));button.setAttribute('aria-label',enabled?'배경음악 끄기':'배경음악 켜기');button.title=enabled?(gamePaused||document.hidden?'배경음악 켜짐 · 일시정지 중':'배경음악 켜짐 · 반복 재생'):'浴槽とネオンテトラ REISAIcover - dongdang · 배경음악 켜기';}
function sync(){const id=++requestId;if(!shouldPlay()){track.pause();render();return Promise.resolve();}
 let result;try{result=track.play();}catch(error){result=Promise.reject(error);}render();
 return Promise.resolve(result).catch(()=>{if(id!==requestId||!enabled)return;enabled=false;failed=true;track.pause();render();status.textContent='음악을 재생하지 못했습니다. 음악 켜기 버튼을 다시 눌러주세요.';});
}
button.addEventListener('click',()=>{enabled=!enabled;failed=false;if(enabled&&track.error)track.load();status.textContent=enabled?'배경음악 켜짐':'배경음악 꺼짐';sync();document.getElementById('game').focus();});
track.addEventListener('playing',()=>{if(!shouldPlay())track.pause();render();});
track.addEventListener('error',()=>{if(!enabled)return;++requestId;enabled=false;failed=true;track.pause();render();status.textContent='음악 파일을 불러오지 못했습니다. 음악 켜기 버튼을 다시 눌러주세요.';});
document.addEventListener('visibilitychange',()=>{sync();});
window.GAME_MUSIC={setPaused(value){if(gamePaused===value)return;gamePaused=value;sync();}};
render();
})();
