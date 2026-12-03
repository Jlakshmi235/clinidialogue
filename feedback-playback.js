// Teaching observations tied to the supplied Robert Wilson demonstration video.
const playbackVideo=document.getElementById('feedback-video');
const annotationList=document.getElementById('playback-annotations');
const playbackCaption=document.getElementById('playback-caption');
const annotations=[
{time:2,rating:'good',title:'Introduction & open question',type:'Communication',text:'The student introduces their role and invites the patient to describe what brought them in.'},
{time:35,rating:'good',title:'Onset & character',type:'History taking',text:'The student asks when the discomfort started and how it feels. Notice how the patient describes it in their own words.'},
{time:53,rating:'good',title:'Triggers & relief',type:'History taking',text:'The question explores what brings on the discomfort and what helps it settle.'},
{time:74,rating:'missed',title:'Current symptoms & progression',type:'Follow-up',text:'Two questions are asked together. Consider asking them separately to give each answer space.'},
{time:93,rating:'missed',title:'Caregiver perspective',type:'Collateral history',text:'Sarah describes more frequent rest breaks than the patient reports. The student moves on without clarifying this difference; ask both participants about the change over time.'},
{time:108,rating:'good',title:'Associated symptoms',type:'History taking',text:'The student follows up with questions about breathlessness and dizziness.'},
{time:136,rating:'good',title:'Impact on everyday life',type:'Patient context',text:'Sarah is invited to describe changes in daily activities, adding useful context to the history.'},
{time:153,rating:'missed',title:'Closure & next steps',type:'Communication',text:'The student thanks both participants and explains the next step. Consider inviting any remaining concerns and summarizing what you heard.'}
];
const formatTime=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
for(const [index,item]of annotations.entries()){
 const button=document.createElement('button');button.type='button';button.className='playback-annotation '+item.rating;button.dataset.index=index;
 const meta=document.createElement('span');meta.className='annotation-meta';meta.textContent=formatTime(item.time)+' · '+item.type;
 const title=document.createElement('strong');title.textContent=item.title;
 const description=document.createElement('span');description.className='annotation-description';description.textContent=item.text;
 const rating=document.createElement('span');rating.className='annotation-rating';rating.textContent=item.rating==='good'?'Good job':'Missed opportunity';button.append(rating,meta,title,description);
 button.onclick=async()=>{playbackVideo.currentTime=item.time;try{await playbackVideo.play();}catch{}updatePlayback();};
 annotationList.append(button);
}
let lastAnnotation=-2,lastCaption=-2;
function updatePlayback(){const time=playbackVideo.currentTime;let active=-1,cue=-1;annotations.forEach((a,i)=>{if(time>=a.time)active=i;});videoTranscript.forEach(([start],i)=>{if(time>=start+2)cue=i;});if(active!==lastAnnotation){lastAnnotation=active;annotationList.querySelectorAll('button').forEach((button,i)=>{button.classList.toggle('active',i===active);if(i===active)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');});}if(cue!==lastCaption){lastCaption=cue;playbackCaption.replaceChildren();if(cue>=0){const [,speaker,text]=videoTranscript[cue];const name=document.createElement('strong');name.textContent=(speaker==='J'?'Student':speaker)+': ';playbackCaption.append(name,document.createTextNode(text));}}}
playbackVideo.addEventListener('timeupdate',updatePlayback);playbackVideo.addEventListener('seeked',updatePlayback);updatePlayback();

const pinContainer=document.getElementById('timeline-pins');
function renderTimelinePins(){
 const duration=Number.isFinite(playbackVideo.duration)&&playbackVideo.duration>0?playbackVideo.duration:185;
 pinContainer.replaceChildren();
 for(const [index,item] of annotations.entries()){
  if(item.time>duration)continue;
  const pin=document.createElement('button');
  pin.type='button';pin.className='timeline-pin '+item.rating;
  pin.style.left=(item.time/duration*100)+'%';
  const label=(item.rating==='good'?'Good job':'Missed opportunity')+' · '+formatTime(item.time)+' · '+item.title;
  pin.setAttribute('aria-label',label);pin.title=label;
  pin.innerHTML='<svg width="16" height="21" viewBox="0 0 16 21" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-8 8c0 5 8 13 8 13s8-8 8-13a8 8 0 0 0-8-8Z"/><circle cx="8" cy="8" r="2.5" fill="white"/></svg>';
  pin.onclick=()=>{annotationList.children[index].click();annotationList.children[index].scrollIntoView({block:'nearest',behavior:'smooth'});};
  pinContainer.append(pin);
 }
}
playbackVideo.addEventListener('loadedmetadata',renderTimelinePins);
playbackVideo.addEventListener('durationchange',renderTimelinePins);
playbackVideo.addEventListener('timeupdate',()=>{const duration=playbackVideo.duration;if(Number.isFinite(duration)&&duration>0)document.getElementById('timeline-progress').style.width=(playbackVideo.currentTime/duration*100)+'%';});
renderTimelinePins();

const feedbackPlayButton=document.getElementById('feedback-play-toggle');
function syncFeedbackPlayButton(){const playing=!playbackVideo.paused&&!playbackVideo.ended;feedbackPlayButton.textContent=playing?'Ⅱ':'▶';feedbackPlayButton.setAttribute('aria-label',playing?'Pause video':'Play video');}
feedbackPlayButton.onclick=async()=>{if(playbackVideo.paused){try{await playbackVideo.play();}catch{feedbackPlayButton.title='Unable to play video';}}else playbackVideo.pause();};
['play','pause','ended'].forEach(event=>playbackVideo.addEventListener(event,syncFeedbackPlayButton));
syncFeedbackPlayButton();
