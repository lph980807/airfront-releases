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
const planes = [...document.querySelectorAll('.selects button')];
const frame = find('.airframe');
const loadStatus = find('#plane-status');
const retry = find('#plane-retry');
const images = [find('#plane')];
let selected = 0;
let request = 0;

function aircraftImage(index, retrying = false) {
  if (!images[index]) {
    const image = new Image();
    image.alt = planes[index].textContent + ' 機庫側視圖';
    image.src = 'media/plane' + index + '.png' + (retrying ? '?retry=' + request : '');
    images[index] = image;
  }
  return images[index];
}

async function selectPlane(index, retrying = false) {
  const ticket = ++request;
  selected = index;
  planes.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  const image = aircraftImage(index, retrying);
  image.loading = 'eager';
  frame.classList.add('pending');
  retry.hidden = true;
  loadStatus.textContent = '正在載入 ' + planes[index].textContent + '…';
  const slow = setTimeout(() => {
    if (ticket !== request) return;
    loadStatus.textContent = planes[index].textContent + ' 載入較久，可繼續等待或重試';
    retry.hidden = false;
  }, 12000);
  try {
    await image.decode();
  } catch {
    if (ticket !== request) return;
    images[index] = null;
    loadStatus.textContent = planes[index].textContent + ' 圖片載入失敗';
    retry.hidden = false;
    return;
  } finally {
    clearTimeout(slow);
  }
  // A slower, earlier selection must never replace the latest one.
  if (ticket !== request) return;
  const current = find('#plane');
  if (current !== image) {
    current.removeAttribute('id');
    image.id = 'plane';
    current.replaceWith(image);
  }
  find('.airframe small').textContent = '0' + (index + 1) + ' / 04';
  find('.airframe h3').textContent = planes[index].textContent;
  retry.hidden = true;
  loadStatus.textContent = '';
  frame.classList.remove('pending');
}

planes.forEach((button, index) => {
  button.onclick = () => selectPlane(index);
});
retry.onclick = () => {
  images[selected] = null;
  selectPlane(selected, true);
};
const hangar = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  hangar.disconnect();
  if (!request) selectPlane(0);
  if (!navigator.connection?.saveData) planes.forEach((_, i) => aircraftImage(i));
}, {rootMargin: '450px'});
hangar.observe(frame);

const address = find('.address');
const mailStatus = find('#mail-status');
find('#mail').onclick = () => {
  mailStatus.textContent = '若沒有跳出郵件視窗，請改用 Gmail 或複製信箱。';
};
find('#copy-mail').hidden = false;
find('#copy-mail').onclick = async () => {
  try {
    await navigator.clipboard.writeText(address.textContent);
    mailStatus.textContent = '已複製信箱，請貼到收件人欄位。';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    mailStatus.textContent = '已選取信箱，請長按或按 Ctrl+C 複製。';
  }
};

function usePoster() {
  find('.controls').hidden=true;
  find('.play').hidden=true;
  video.style.pointerEvents='none';
}
video.addEventListener('error',usePoster);
if(video.error) usePoster();
