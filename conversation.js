const el = id => document.getElementById(id);
const caseId = Number(new URLSearchParams(location.search).get('case')) || 1;
const patient = cases.find(c => c.id === caseId) || cases[0];
const storageKey = 'clinidialogue-session-' + patient.id;
let state = {messages:[], notes:{}, elapsed:0};
try {
 const saved=JSON.parse(localStorage.getItem(storageKey));
 if(saved && Array.isArray(saved.messages)) {
  if(saved.completedAt) {
   // Retain the completed attempt before starting a fresh practice session.
   localStorage.setItem(storageKey+'-completed-'+saved.completedAt,JSON.stringify(saved));
  } else state={...state,...saved};
 }
} catch {}
let storageAvailable=true;
function save() {try {localStorage.setItem(storageKey,JSON.stringify(state));el('save-status').textContent='';el('save-status').hidden=true;}catch{storageAvailable=false;el('save-status').textContent='Unable to save on this device';el('save-status').hidden=false;}}
const [name,age,sex] = patient.patient.split(' · ');
el('case-title').textContent=patient.title;
el('patient-name').textContent=name;
el('patient-details').textContent=`${age} · ${sex}${patient.attendance?' · '+patient.attendance:''}`;
el('initials').textContent=name.split(' ').map(s=>s[0]).join('');
if(patient.id===2) el('patient-role').textContent='Virtual patient · Parent present';
if(patient.id===4) el('patient-role').textContent='Virtual patient · Caregiver present';
const opening={1:"Hello. I've had this pressure in my chest since this morning, and it's worrying me.",2:"Parent: Sarah has been getting out of breath when she plays over the last two days. We're worried about her.",3:"Hello. My stomach has been hurting since yesterday, and I haven't wanted to eat much.",4:"Hello. I've had a headache since yesterday. It feels different from the headaches I've had before.",5:"Hello. I've been feeling tired for weeks. Even the usual things feel like a lot of effort.",6:"Hi. I've been worrying a lot lately, and I'm finding it hard to sleep."};
if(!state.messages.length)state.messages.push({role:'patient',text:opening[patient.id]});
function renderMessages(){el('messages').replaceChildren();for(const message of state.messages){const article=document.createElement('article');article.className='message '+message.role;const label=document.createElement('span');label.className='message-label';label.textContent=message.role==='student'?'You':name;const p=document.createElement('p');p.textContent=message.text;article.append(label,p);el('messages').append(article);}el('messages').scrollTop=el('messages').scrollHeight;}
const fields=[['complaint','Presenting complaint'],['history','History of presenting complaint'],['medical','Past medical & surgical history'],['medications','Medications & allergies'],['social','Family & social history'],['perspective','Patient ideas, concerns & expectations'],['summary','Summary & next steps']];
for(const [key,label]of fields){const wrapper=document.createElement('label');wrapper.className='note-field';const span=document.createElement('span');span.textContent=label;const input=document.createElement('textarea');input.value=state.notes[key]||'';input.placeholder='Add notes…';input.addEventListener('input',()=>{state.notes[key]=input.value;save()});wrapper.append(span,input);el('note-fields').append(wrapper);}
const details={
1:{onset:'It started this morning while I was getting ready. It has been there most of the time since then.',pain:'It feels like pressure in the middle of my chest. I would say about six out of ten.',impact:'Walking around makes it more noticeable. I have been trying to sit still.',associated:'I have felt a little sick and sweaty as well.',history:'I have been told my blood pressure is high.',medication:'I take amlodipine for my blood pressure. I do not have any known medication allergies.'},
2:{onset:'Parent: We first noticed it two days ago, when Sarah was playing outside.',pain:'Sarah: It does not really hurt. I just feel like I need to stop and catch my breath.',impact:'Parent: She has been stopping during games that she usually enjoys.',associated:'Parent: She has had a little cough as well.',history:'Parent: She has had episodes of wheezing before.',medication:'Parent: She has a prescribed reliever inhaler. We are not aware of any medication allergies.'},
3:{onset:'It began yesterday and has been bothering me since then.',pain:'It is an ache around the middle of my stomach, about five out of ten.',impact:'I do not feel like eating and have stayed home today.',associated:'I have felt a bit nauseated. I have not vomited.',history:'I have not had any major illnesses or operations.',medication:'I do not take regular medicines and have no known medication allergies.'},
4:{onset:'It started yesterday. It is still bothering me today.',pain:'It feels like a steady ache, about five out of ten. It is different from my usual headaches.',impact:'I have been resting more and finding it difficult to focus on my usual activities.',associated:'I have not noticed anything else, but please ask me about anything specific.',history:'I have high blood pressure and have had occasional headaches before.',medication:'I take a tablet for my blood pressure. My caregiver has my medication list; you can ask them with my permission.'},
5:{onset:'It has been going on for several weeks. It crept up rather than starting suddenly.',pain:'I do not have pain. It is more a feeling of being exhausted.',impact:'I need breaks during everyday tasks and have less energy after work.',associated:'My sleep has not felt refreshing.',history:'I have not had any major illnesses or operations.',medication:'I do not take regular medication and have no known medication allergies.'},
6:{onset:'It has been building over the last few weeks.',pain:'I do not have pain. I feel tense and find it difficult to switch off.',impact:'It is affecting my sleep and my concentration during the day.',associated:'I sometimes feel restless and notice my heart beating faster when I worry.',history:'I have felt stressed before, but it has been harder to manage recently.',medication:'I do not take regular medication and have no known medication allergies.'}
};
function reply(text){const q=text.toLowerCase(),d=details[patient.id];if(/hello|hi\b|my name|introduc/.test(q))return 'Hello. Thank you for seeing me.';if(/allerg|medic|tablet|drug|inhaler/.test(q))return d.medication;if(/past|medical history|operation|surg|illness/.test(q))return d.history;if(/when|start|how long|onset|sudden/.test(q))return d.onset;if(/pain|hurt|severity|scale|radiat|where|feel like/.test(q))return d.pain;if(/worse|better|activit|affect|impact|exercise|work/.test(q))return d.impact;if(/other symptom|associated|cough|nause|sweat|vomit|sleep/.test(q))return d.associated;if(/concern|worr|expect|hop|think|idea/.test(q))return 'I am worried about what is causing this. I hope you can help me understand what is happening.';if(/smok|alcohol|drink|family|live|support/.test(q))return patient.id===2?'Parent: Sarah lives with us at home. Please ask me about one part of her home or family history at a time.':'Could you ask me about one specific part of my lifestyle or family history?';if(/thank|summari|understood/.test(q))return 'Thank you for listening. Is there anything else you would like to ask me?';return 'Could you ask that another way, focusing on one symptom or concern?';}
let pending=false;
el('chat-form').addEventListener('submit',event=>{event.preventDefault();const text=el('question').value.trim();if(!text||pending)return;state.messages.push({role:'student',text});el('question').value='';pending=true;el('send').disabled=true;renderMessages();save();setTimeout(()=>{state.messages.push({role:'patient',text:reply(text)});pending=false;el('send').disabled=false;renderMessages();save();el('question').focus();},450)});
el('question').addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();el('chat-form').requestSubmit();}});
function renderTimer(){el('timer').textContent=String(Math.floor(state.elapsed/60)).padStart(2,'0')+':'+String(state.elapsed%60).padStart(2,'0');}
setInterval(()=>{if(!document.hidden&&!el('session-dialog').open&&!el('pause-dialog').open){state.elapsed++;renderTimer();if(state.elapsed%10===0)save();}},1000);
el('save-exit').onclick=()=>{el('patient-video').pause();el('pause-dialog').showModal();el('cancel-pause').focus();};
el('cancel-pause').onclick=()=>el('pause-dialog').close();
el('confirm-pause').onclick=()=>{state.pausedAt=new Date().toISOString();save();if(storageAvailable)location.href='cases.html';};
el('finish').onclick=()=>{if(pending)return;el('session-dialog').showModal();el('continue').focus();};
el('confirm-end').onclick=()=>{state.completedAt=new Date().toISOString();save();if(storageAvailable)location.href='complete.html?case='+patient.id;};
el('continue').onclick=()=>el('session-dialog').close();
window.addEventListener('pagehide',save);renderMessages();renderTimer();save();

let videoObjectUrl = null;
const videoInput=el('video-file');
videoInput.addEventListener('change',()=>{
  const file=videoInput.files[0];
  if(!file)return;
  if(!file.type.startsWith('video/')){el('video-status').textContent='Choose a video file.';return;}
  if(videoObjectUrl)URL.revokeObjectURL(videoObjectUrl);
  videoObjectUrl=URL.createObjectURL(file);
  el('patient-video').src=videoObjectUrl;
  el('patient-video').hidden=false;
  el('video-placeholder').hidden=true;
  el('remove-video').hidden=false;
  el('video-status').textContent=file.name;
});
el('remove-video').onclick=()=>{
  el('patient-video').pause();
  el('patient-video').removeAttribute('src');
  el('patient-video').load();
  el('patient-video').hidden=true;
  el('video-placeholder').hidden=false;
  el('remove-video').hidden=true;
  videoInput.value='';
  el('video-status').textContent='Local preview only';
  if(videoObjectUrl){URL.revokeObjectURL(videoObjectUrl);videoObjectUrl=null;}
};
el('patient-video').addEventListener('error',()=>{el('video-status').textContent='This video could not be played. Try an MP4 or WebM file.';});

el('play-audio').onclick=async()=>{
  const video=el('patient-video');
  video.muted=false;
  try{await video.play();el('play-audio').hidden=true;}catch{el('video-status').textContent='Unable to play this video with audio.';}
};

const playbackButton=el('video-play-toggle');
function updatePlaybackButton(){
 const playing=!el('patient-video').paused&&!el('patient-video').ended;
 playbackButton.setAttribute('aria-label',playing?'Pause video':'Play video');
 playbackButton.title=playing?'Pause video':'Play video';
 playbackButton.innerHTML=playing?'<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>':'<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 4v16l12-8z"/></svg>';
}
playbackButton.onclick=async()=>{const video=el('patient-video');if(video.paused){try{await video.play();}catch{playbackButton.title='Unable to play video';}}else video.pause();};
['play','pause','ended'].forEach(event=>el('patient-video').addEventListener(event,updatePlaybackButton));
updatePlaybackButton();

const microphoneButton=el('microphone-toggle');
microphoneButton.setAttribute('aria-pressed','true');
microphoneButton.setAttribute('aria-label','Mute microphone');
microphoneButton.title='Mute microphone';
microphoneButton.onclick=()=>{
 const listening=microphoneButton.getAttribute('aria-pressed')!=='true';
 microphoneButton.setAttribute('aria-pressed',String(listening));
 microphoneButton.setAttribute('aria-label',listening?'Mute microphone':'Unmute microphone');
 microphoneButton.title=listening?'Mute microphone':'Unmute microphone';
};

el('hints-toggle').onclick=()=>{
 const expanded=el('hints-toggle').getAttribute('aria-expanded')!=='true';
 el('hints-toggle').setAttribute('aria-expanded',String(expanded));
 el('practice-hints').hidden=!expanded;
};



el('patient-video').addEventListener('loadedmetadata',()=>{if(state.pausedAt&&Number.isFinite(state.videoTime))el('patient-video').currentTime=state.videoTime;},{once:true});

const videoAudioButton=el('video-audio-toggle');
function updateVideoAudioButton(){
 const muted=el('patient-video').muted||el('patient-video').volume===0;
 videoAudioButton.setAttribute('aria-pressed',String(!muted));
 videoAudioButton.setAttribute('aria-label',muted?'Unmute patient audio':'Mute patient audio');
 videoAudioButton.title=muted?'Unmute patient audio':'Mute patient audio';
 videoAudioButton.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/>'+(muted?'<path d="m16 9 5 6m0-6-5 6"/>':'<path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>')+'</svg>';
}
videoAudioButton.onclick=()=>{const video=el('patient-video');if(video.volume===0){video.volume=1;video.muted=false;}else video.muted=!video.muted;updateVideoAudioButton();};
el('patient-video').addEventListener('volumechange',updateVideoAudioButton);
updateVideoAudioButton();
