'use strict';
const $ = selector => document.querySelector(selector);
const audio = $('audio');
const names = ['Copy','Two Moons','Voice','Café Duet','Red Umbrella','One or Two'];
const offsets = [0,114,381,643,853,1120,1315];
const two = n => String(n).padStart(2,'0');
const stamp = s => two(Math.floor(s/60))+':'+two(Math.floor(s%60));
const lengthOf = i => offsets[i+1]-offsets[i];
let current = -1;
const entries = [];
const buttons = names.map((name,i)=>{
  const info = window.notes[i];
  const btn = document.createElement('button');
  btn.className='track';
  btn.innerHTML = '<span class="num">'+two(i+1)+'<i></i><i></i><i></i></span><strong>'+name+'</strong><span class="tag">'+info.label+'</span><span class="duration">'+stamp(lengthOf(i))+'</span>';
  btn.onclick=()=> select(i);
  $('#tracks').append(btn);
  const entry=document.createElement('details');
  entry.innerHTML='<summary><span class="index">'+two(i+1)+'</span><strong>'+name+'</strong><span class="tag">'+info.label+'</span></summary>'+
    '<div class="columns"><div><h3>创作理念</h3><p>'+info.idea+'</p><button class="listen"><svg><use href="#play"/></svg>从 '+stamp(offsets[i])+' 聆听</button></div>'+
    '<div><h3>机器语言原理</h3><p>'+info.mechanism+'</p></div></div>';
  entry.querySelector('button').onclick=()=>{select(i);$('.turntable').scrollIntoView({block:'center'})};
  $('#essays').append(entry);
  entries.push(entry);
  return btn;
});
function display(i) {
  current=i;
  buttons.forEach((b,j)=>b.setAttribute('aria-current',String(j===i)));
  $('#current').textContent=two(i+1)+'　'+names[i];
  $('#total').textContent=stamp(lengthOf(i));
  $('#seek').max=lengthOf(i);
  $('#save').href='music/'+two(i+1)+'-'+names[i].replaceAll(' ','-').replace('é','e')+'.mp3';
  if(!$('#journal').matches(':focus-within') && $('#journal').getBoundingClientRect().top>innerHeight*.7){
    entries.forEach((entry,j)=>entry.open=j===i);
  }
  if('mediaSession' in navigator && window.MediaMetadata){
    navigator.mediaSession.metadata=new MediaMetadata({title:names[i],album:'A Sonnet for Our Daughter',artist:'祥子今天还钱了没有',artwork:[{src:'cover.jpg',type:'image/jpeg'}]});
  }
}
function sync(){
  const time=audio.currentTime;
  let i=0;
  while(i<5 && time>=offsets[i+1]) i++;
  if(current!==i) display(i);
  const pos=Math.min(lengthOf(i),Math.max(0,time-offsets[i]));
  $('#elapsed').textContent=stamp(pos);
  $('#seek').value=pos;
  $('#seek').style.setProperty('--pos',100*pos/lengthOf(i)+'%');
  $('#seek').setAttribute('aria-valuetext',names[i]+' '+stamp(pos));
}
function icon(id,key,label){
  $(id+' use').setAttribute('href','#'+key);
  $(id).setAttribute('aria-label',label);
  $(id).title=label;
}
function reflect(){
  const active=!audio.paused && !audio.ended;
  document.body.classList.toggle('on',active);
  icon('#toggle',active?'pause':'play',active?'暂停':'播放');
  $('#record').setAttribute('aria-label',active?'暂停唱片':'播放唱片');
}
function fail(){
  $('#message').innerHTML='音频暂时无法加载，<a href="'+$('#save').getAttribute('href')+'">打开当前单曲</a>';
  reflect();
}
async function start(){
  $('#message').textContent='';
  try{await audio.play()}catch(e){if(e.name!=='AbortError')fail()}
}
function select(i){
  audio.currentTime=offsets[(i+6)%6];
  sync();
  start();
}
function toggle(){if(audio.paused){if(audio.ended)audio.currentTime=0;start()}else audio.pause()}
$('#record').onclick=$('#toggle').onclick=toggle;
$('#prev').onclick=()=>select(current-1);
$('#next').onclick=()=>select(current+1);
$('#mute').onclick=()=>{
  audio.muted=!audio.muted;
  icon('#mute',audio.muted?'muted':'speaker',audio.muted?'取消静音':'静音');
};
$('#seek').oninput=e=>{audio.currentTime=offsets[current]+Number(e.target.value);sync()};
for(const event of ['timeupdate','seeked','loadedmetadata'])audio.addEventListener(event,sync);
for(const event of ['play','pause','ended'])audio.addEventListener(event,reflect);
audio.addEventListener('error',fail);
document.addEventListener('keydown',e=>{
  if(e.code==='Space' && e.target===document.body){e.preventDefault();toggle()}
});
if('mediaSession' in navigator){
  for(const [key,action] of Object.entries({nexttrack:$('#next').onclick,previoustrack:$('#prev').onclick})){
    try{navigator.mediaSession.setActionHandler(key,action)}catch{}
  }
}
sync();
entries[0].open=true;
reflect();
if(audio.error)fail();
