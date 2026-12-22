'use strict';
const find = selector => document.querySelector(selector);
const menu = find('.menu');
function toggleMenu(open) {
  find('.links').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') === 'false');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleMenu(false);
});
const video=find('#trailer');
const pause=find('#pause'), sound=find('#sound');
function syncPlayback() {
  pause.textContent=video.paused?'▶　播放':'Ⅱ　暫停';
  pause.setAttribute('aria-label',video.paused?'播放宣傳片':'暫停宣傳片');
  sound.textContent=video.muted?'開啟聲音':'靜音';
}
for (const ev of ['play','pause','volumechange']) video.addEventListener(ev,syncPlayback);
function playFilm(){video.play().catch(syncPlayback)}
pause.onclick=()=>video.paused?playFilm():video.pause();
sound.onclick=()=>{video.muted=!video.muted; if(video.paused) playFilm()};
let previewMuted=video.muted;
function restore(){
  if(document.fullscreenElement===video || video.webkitDisplayingFullscreen) return;
  video.controls=false;
  video.muted=previewMuted;
  video.classList.remove('expanded');
  find('#collapse').hidden=true;
}
function fullscreen(){
  if(video.controls) return;
  previewMuted=video.muted;
  video.muted=false;
  video.controls=true;
  const fallback=()=>{video.classList.add('expanded');find('#collapse').hidden=false};
  if(video.requestFullscreen) video.requestFullscreen().catch(fallback);
  else if(video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  else fallback();
  playFilm();
}
video.insertAdjacentHTML('afterend','<button id="collapse" hidden>返回首頁</button>');
find('#collapse').onclick=restore;
document.addEventListener('fullscreenchange',restore);
video.addEventListener('webkitendfullscreen',restore);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&video.classList.contains('expanded'))restore()});
find('.play').onclick=fullscreen;
video.addEventListener('click',fullscreen);
syncPlayback();
video.play().catch(error=>{
  if(error.name!=='NotAllowedError' || video.controls) return syncPlayback();
  video.muted=true;
  syncPlayback();
  playFilm();
});
let resumePreview=false;
const visibility=new IntersectionObserver(([entry])=>{
  if (document.fullscreenElement || video.webkitDisplayingFullscreen || video.classList.contains('expanded')) return;
  if (!entry.isIntersecting && !video.paused) {
    resumePreview=true;
    video.pause();
  } else if (entry.isIntersecting && resumePreview) {
    resumePreview=false;
    playFilm();
  }
});
visibility.observe(video);
const areas = {
  9: ['河谷山脈','順著河道低飛。山壁會擋住前方視野，過彎前記得留出爬升空間。'],
  10: ['冰蝕峽灣','從海上甲板出發，沿著雪峰間的水道進入峽灣。'],
  7: ['港灣群島','穿過環礁與淺灘，從空中辨識島嶼間的航道與艦隊。'],
  11: ['鹿特丹','沿著馬斯河深入市區，從座艙尋找跨河大橋與港口。']
};
const area = find('#area');
document.querySelectorAll('[data-map]').forEach(button => {
  button.onclick = () => {
    const id = button.dataset.map;
    const image=find('#area img');
    image.src=button.querySelector('img').src;
    image.alt=areas[id][0]+' 空中全景';
    find('#areaTitle').textContent = areas[id][0];
    find('#area p').textContent = areas[id][1];
    area.showModal();
  };
});
document.querySelectorAll('dialog').forEach(box => {
  box.querySelector('button[aria-label]').onclick = () => box.close();
  box.onclick = event => { if (event.target === box) box.close(); };
});
const planes=[...document.querySelectorAll('.selects button')];
planes.forEach((btn,i)=>btn.onclick=()=>{
  planes.forEach(b=>b.setAttribute('aria-pressed', String(b===btn)));
  find('#plane').src='media/plane'+i+'.png';
  find('#plane').alt=btn.textContent+' 機庫側視圖';
  find('.airframe small').textContent='0'+(i+1)+' / 04';
  find('.airframe h3').textContent=btn.textContent;
});

function usePoster() {
  find('.controls').hidden=true;
  find('.play').hidden=true;
  video.style.pointerEvents='none';
}
video.addEventListener('error',usePoster);
if(video.error) usePoster();
