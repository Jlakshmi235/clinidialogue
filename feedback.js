const $ = id => document.getElementById(id);
const params=new URLSearchParams(location.search);
const sampleIndex=Number(params.get('sample'));
const isSample=params.has('sample');
const sampleCases=[2,4,3];
const id=isSample?(sampleCases[sampleIndex]||3):(Number(params.get('case'))||1);
const patient=cases.find(c=>c.id===id)||cases[0];
let session=null;
if(isSample){session={elapsed:[840,1080,960][sampleIndex]||960,notes:{complaint:patient.summary,history:'Symptoms explored with the patient. Clarify associated symptoms and relevant risk factors.'},messages:[{role:'student',text:'Hello, my name is Alex. Could you tell me what brought you in today?'},{role:'patient',text:patient.summary},{role:'student',text:'When did this start, and how has it changed?'},{role:'patient',text:'It has been bothering me since it started.'},{role:'student',text:'How is it affecting your usual activities?'},{role:'patient',text:'I have been resting more than usual.'},{role:'student',text:'Do you have any past medical conditions?'},{role:'patient',text:'I can tell you about my medical history.'},{role:'student',text:'Are you taking any medications, and do you have any allergies?'},{role:'patient',text:'Let me tell you about those.'}]};}else{try{session=JSON.parse(localStorage.getItem('clinidialogue-session-'+patient.id));}catch{}}
// The chest-pain demo report is grounded in the supplied recorded conversation.
const chestTranscriptReport = patient.id === 1 && !isSample;
if(chestTranscriptReport){
 session ||= {elapsed:0,notes:{},messages:[]};
 session.messages=videoTranscript.map(([,speaker,text])=>({role:speaker==='J'?'student':'patient',text}));
}
$('feedback-title').textContent=patient.title;
$('feedback-patient').textContent=patient.patient;


$('feedback-disclosure').textContent=isSample?'':'';
const checks=[
{title:'Opening & rapport',pattern:/hello|my name|introduc|permission|comfortable/i,prompt:'Introduce yourself and ask permission to begin.'},
{title:'Presenting complaint',pattern:/brought you|tell me|main concern|what.*happen/i,prompt:'“Could you tell me what brought you in today?”'},
{title:'Symptom timeline',pattern:/when|start|how long|onset|progress|changed/i,prompt:'“When did this begin, and how has it changed?”'},
{title:'Symptom exploration',pattern:/pain|where|severity|scale|worse|better|associated|other symptom/i,prompt:'Clarify symptom character, severity, triggers, and associated symptoms.'},
{title:'Medical history',pattern:/medical|past|operation|surg|condition/i,prompt:'“Have you had any medical conditions or operations?”'},
{title:'Medications & allergies',pattern:/medic|allerg|tablet|inhaler/i,prompt:'Ask about regular medicines, recent changes, and allergies separately.'},
{title:'Family & social history',pattern:/family|smok|alcohol|live|support|occupation/i,prompt:'Explore relevant family history, lifestyle, and support at home.'},
{title:'Patient perspective',pattern:/concern|worr|expect|hop|think.*caus/i,prompt:'“What worries you most, and what were you hoping we could help with?”'},
{title:'Summary & closure',pattern:/summari|let me check|anything else|understood/i,prompt:'Summarize what you heard and invite corrections or further concerns.'}
];
function textNode(tag,text,className){const node=document.createElement(tag);node.textContent=text;if(className)node.className=className;return node;}
function listItem(target,text){$(target).append(textNode('li',text));}
function render(){if(!session||!Array.isArray(session.messages)){ $('feedback-body').hidden=true;$('feedback-empty').hidden=false;$('feedback-empty').append(textNode('h2','No saved conversation yet'),textNode('p','Start a practice session to generate a review of your questions and notes.'));return;}
const questions=session.messages.filter(m=>m.role==='student'&&typeof m.text==='string');
const quote = index => ({text:videoTranscript[index][2]});
const chestCoverage = [
 {title:'Opening & rapport',evidence:quote(0),prompt:'The student introduces their role and opens the conversation. Explicit permission to begin could strengthen the introduction.'},
 {title:'Presenting complaint',evidence:quote(0),prompt:'An open question invites Robert to describe why he attended.'},
 {title:'Symptom timeline',evidence:quote(2),prompt:'Onset and episode frequency are explored. Clarify Sarah’s report of increasing rest breaks against Robert’s account.'},
 {title:'Symptom exploration',evidence:{text:videoTranscript[2][2]+' '+videoTranscript[4][2]+' '+videoTranscript[9][2]},prompt:'Character, provoking and relieving factors, and associated symptoms are explored. Episode duration, severity, and radiation still need clarification.'},
 {title:'Daily-life impact',evidence:quote(12),prompt:'The student asks Sarah about changes in daily activities, revealing reduced gardening, walking, and lifting.'},
 {title:'Caregiver involvement',evidence:quote(9),prompt:'Sarah’s observations are acknowledged and explored. Explicitly check Robert’s permission for her involvement.'},
 {title:'Medical history',prompt:'Past conditions and operations are not explored in the supplied transcript.'},
 {title:'Medications & allergies',prompt:'Regular medicines, recent changes, and allergies are not explored.'},
 {title:'Family & social history',prompt:'Relevant family history, smoking, alcohol, and other social history are not explored. Caregiver involvement alone does not cover this domain.'},
 {title:'Patient perspective',prompt:'Robert volunteers an indigestion explanation and later worry, but the student does not explicitly explore his ideas, concerns, or expectations.'},
 {title:'Summary & closure',prompt:'The student explains escalation to a supervisor, but does not summarize or invite final questions. Robert’s closing “What happens next?” remains unanswered.'}
];
const results=chestTranscriptReport?chestCoverage:checks.map(c=>({...c,evidence:questions.find(q=>c.pattern.test(q.text))}));
const detected=results.filter(c=>c.evidence),missing=results.filter(c=>!c.evidence);
const coveragePercent=Math.round(detected.length/results.length*100);
$('coverage-percent').textContent=coveragePercent+'%';
$('coverage-ring').style.setProperty('--coverage',coveragePercent+'%');
$('coverage-ring').setAttribute('role','img');
$('coverage-ring').setAttribute('aria-label',coveragePercent+' percent history topic coverage');
$('coverage-summary').textContent=`You explored ${detected.length} of ${results.length} history topics in this practice session. ${missing.length?'Use your next attempt to explore '+missing.slice(0,3).map(c=>c.title.toLowerCase()).join(', ')+'.':'Use your next attempt to deepen your follow-up questions and explore the patient’s perspective.'}`;

const elapsed=Number(session.elapsed)||0;
for(const [label,value]of [['Time practicing',`${Math.floor(elapsed/60)}m ${elapsed%60}s`],['Questions asked',questions.reduce((total,q)=>total+(q.text.match(/\?/g)||[]).length,0)],['Notes recorded',`${Object.values(session.notes||{}).filter(note=>typeof note==='string'&&note.trim()).length} / 7`]]){const div=textNode('div','','feedback-stat');div.append(textNode('span',label),textNode('strong',String(value)));$('feedback-stats').append(div);}
const positiveExamples = {
 'Opening & rapport':'You introduced yourself and established your role before beginning the history.',
 'Presenting complaint':'You invited the patient to describe their concern with an open question.',
 'Symptom timeline':'You explored when symptoms began and how they changed over time.',
 'Symptom exploration':'You asked focused questions to understand the patient’s symptoms.',
 'Medical history':'You included past medical history in your questioning.',
 'Medications & allergies':'You raised medications or allergies as part of the history.',
 'Family & social history':'You explored the patient’s wider family or social context.',
 'Patient perspective':'You made space for the patient’s concerns and expectations.',
 'Summary & closure':'You included a question or summary to support closing the conversation.'
};
if(chestTranscriptReport){listItem('strengths','You introduced your role and used an open question to invite Robert’s story.');listItem('strengths','You explored onset, symptom character, triggers, relief, and associated symptoms.');listItem('strengths','You invited Sarah to describe changes in Robert’s daily activities.');}
else if(detected.length){for(const check of detected.slice(0,3))listItem('strengths',positiveExamples[check.title]);}
else {
 listItem('strengths','In the playback, the student introduces their role and opens with “What brings you in?”');
 listItem('strengths','The student explores what brings on the discomfort and what makes it better.');
 listItem('strengths','The student invites Sarah to describe changes in her father’s daily activities.');
}
if(chestTranscriptReport||!questions.length){
 listItem('improvements','Ask one question at a time, giving the patient space to answer before moving on.');
 listItem('improvements','Clarify the difference between the patient’s account and Sarah’s description of more frequent rest breaks.');
 listItem('improvements','Before closing, summarize what you heard and invite any remaining questions or concerns.');
} else {
 for(const check of missing.slice(0,3))listItem('improvements',`${check.title}: ${check.prompt}`);
 if(!missing.length)listItem('improvements','Review whether you followed up on each answer and gave the patient space to express their concerns.');
}
for(const check of results){const row=textNode('div','','coverage-row'),left=document.createElement('div'),right=document.createElement('div');left.append(textNode('h3',check.title),textNode('span',check.evidence?'Detected':'Not detected','coverage-label'+(check.evidence?'':' missing')));right.append(textNode('p',check.prompt));if(check.evidence)right.append(textNode('blockquote',check.evidence.text));row.append(left,right);$('coverage').append(row);}
for(const message of session.messages){if(typeof message.text!=='string')continue;const entry=textNode('div','','transcript-entry');entry.append(textNode('strong',message.role==='student'?'You':patient.patient.split(' · ')[0]),textNode('p',message.text));$('feedback-transcript').append(entry);}
for(const entry of session.audioTranscript||[]){if(typeof entry.text!=='string')continue;const row=textNode('div','','transcript-entry');row.append(textNode('strong',entry.speaker+' · Audio transcript'),textNode('p',entry.text));$('feedback-transcript').append(row);}
const titles={complaint:'Presenting complaint',history:'History of presenting complaint',medical:'Past medical & surgical history',medications:'Medications & allergies',social:'Family & social history',perspective:'Patient perspective',summary:'Summary & next steps'};
let noteCount=0;for(const [key,title]of Object.entries(titles)){const value=session.notes?.[key];if(typeof value!=='string'||!value.trim())continue;noteCount++;const note=textNode('div','','saved-note');note.append(textNode('h3',title),textNode('p',value));$('feedback-notes').append(note);}if(!noteCount)$('feedback-notes').append(textNode('p','No clinical notes were recorded for this session.'));
}
render();
const tabs=[$('transcript-tab'),$('notes-tab')];function selectTab(index){tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;$(tab.getAttribute('aria-controls')).hidden=i!==index;});}
tabs.forEach((tab,i)=>{tab.onclick=()=>selectTab(i);tab.onkeydown=event=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(event.key)){event.preventDefault();const index=event.key==='Home'?0:event.key==='End'?1:1-i;selectTab(index);tabs[index].focus();}};});

document.getElementById('practice-breadcrumb').href='conversation.html?case='+patient.id;


$('share-feedback').onclick=()=>{
 $('email-subject').value='Session feedback — '+patient.title;
 $('attachment-name').textContent=patient.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-feedback.pdf';
 $('email-demo-status').textContent='';
 $('email-dialog').showModal();
};
$('close-email').onclick=$('cancel-email').onclick=()=>$('email-dialog').close();
$('email-form').onsubmit=event=>{event.preventDefault();$('email-demo-status').textContent='Demo complete — your email and attached feedback have been previewed. No email was sent.';};
$('export-feedback').onclick=()=>window.print();
$('preview-attachment').onclick=()=>{ $('email-dialog').close(); window.print(); };
