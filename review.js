const $=id=>document.getElementById(id);
const id=Number(new URLSearchParams(location.search).get('case'))||1;
const patient=cases.find(c=>c.id===id)||cases[0];
const key='clinidialogue-session-'+patient.id;
let session={messages:[],notes:{},elapsed:0};
try{const saved=JSON.parse(localStorage.getItem(key));if(saved)session={...session,...saved};}catch{}
$('review-patient').textContent=patient.title+' · '+patient.patient;

function save(){try{localStorage.setItem(key,JSON.stringify(session));$('review-status').textContent='';return true;}catch{$('review-status').textContent='Unable to save notes on this device. Keep this page open to preserve your edits.';return false;}}
const labels={complaint:'Presenting complaint',history:'History of presenting complaint',medical:'Past medical & surgical history',medications:'Medications & allergies',social:'Family & social history',perspective:'Patient ideas, concerns & expectations',summary:'Summary & next steps'};
for(const [key,label]of Object.entries(labels)){const field=document.createElement('label');field.className='review-field';const title=document.createElement('span');title.textContent=label;const input=document.createElement('textarea');input.value=session.notes?.[key]||'';input.placeholder='Add notes…';input.oninput=()=>{session.notes||={};session.notes[key]=input.value;save();};field.append(title,input);$('review-fields').append(field);}
function addMessage(speaker,text,role){const row=document.createElement('article');row.className='review-message '+role;const label=document.createElement('strong');label.textContent=speaker;const content=document.createElement('p');content.textContent=text;row.append(label,content);$('review-transcript').append(row);}
// Show the entire supplied video transcript, followed by typed exchanges.
videoTranscript.forEach(([,speaker,text])=>addMessage(speaker==='J'?'Student':speaker,text,speaker==='J'?'student':speaker==='Sarah Wilson'?'caregiver':'patient'));
for(const message of session.messages||[])if(typeof message.text==='string')addMessage(message.role==='student'?'You':patient.patient.split(' · ')[0],message.text,message.role);
if(!$('review-transcript').children.length)$('review-transcript').textContent='No conversation recorded yet.';
$('complete-review').onclick=()=>{session.completedAt=new Date().toISOString();if(save())location.href='feedback.html?case='+patient.id;};

document.getElementById('practice-breadcrumb').href='conversation.html?case='+patient.id;
