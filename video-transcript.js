const transcriptVideo=document.getElementById('patient-video');
const transcriptContainer=document.getElementById('messages');
let displayedCue=-2;
function syncVideoTranscript(){
 let cue=-1;
 for(let i=0;i<videoTranscript.length;i++)if(transcriptVideo.currentTime>=videoTranscript[i][0]+2)cue=i;
 if(cue===displayedCue)return;
 displayedCue=cue;
 transcriptContainer.querySelectorAll('.video-transcript-row').forEach(row=>row.remove());
 if(!transcriptContainer.dataset.videoTranscript){transcriptContainer.replaceChildren();transcriptContainer.dataset.videoTranscript='true';}
 videoTranscript.slice(0,cue+1).forEach(([time,speaker,text],i)=>{
  const row=document.createElement('p');
  row.className='video-transcript-row '+(speaker==='J'?'student-cue':speaker==='Sarah Wilson'?'caregiver-cue':'patient-cue')+(i===cue?' current-cue':'');
  const label=document.createElement('strong');label.textContent=speaker==='J'?'Student':speaker;
  const stamp=document.createElement('span');stamp.className='cue-time';stamp.textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
  const content=document.createElement('span');content.className='cue-content';content.textContent=text;row.append(stamp,label,content);transcriptContainer.append(row);
 });
 transcriptContainer.scrollTop=transcriptContainer.scrollHeight;
}
['timeupdate','seeked','loadedmetadata'].forEach(event=>transcriptVideo.addEventListener(event,syncVideoTranscript));
syncVideoTranscript();

function saveVideoPosition(){state.videoTime=transcriptVideo.currentTime;state.videoTranscriptSeen=true;save();}
transcriptVideo.addEventListener('pause',saveVideoPosition);
transcriptVideo.addEventListener('timeupdate',()=>{state.videoTime=transcriptVideo.currentTime;state.videoTranscriptSeen=true;});
window.addEventListener('pagehide',saveVideoPosition);
