const $=id=>document.getElementById(id);
const id=Number(new URLSearchParams(location.search).get('case'))||1;
const patient=cases.find(c=>c.id===id)||cases[0];
let session={};try{session=JSON.parse(localStorage.getItem('clinidialogue-session-'+patient.id))||{};}catch{}
$('completed-case').textContent=patient.title+' · '+patient.patient;
const countQuestions=messages=>messages.filter(m=>m.role==='student').reduce((total,m)=>total+(m.text.match(/\?/g)||[]).length,0);
const totalQuestions=patient.id===1
 ? videoTranscript.filter(([,speaker])=>speaker==='J').reduce((total,[,,text])=>total+(text.match(/\?/g)||[]).length,0)
 : countQuestions(session.messages||[]);
$('completed-questions').textContent=totalQuestions;
const elapsed=Number(session.elapsed)||0;
$('completed-time').textContent=Math.floor(elapsed/60)+'m '+elapsed%60+'s';
$('completed-notes').textContent=Object.values(session.notes||{}).filter(n=>typeof n==='string'&&n.trim()).length+' / 7';
$('completion-review').href='review.html?case='+patient.id;
$('completion-feedback').href='feedback.html?case='+patient.id;
$('practice-breadcrumb').href='conversation.html?case='+patient.id;
