const sessions=[{title:'Breathlessness',specialty:'Respiratory',date:'Nov 28',time:'14 min',insight:'A thoughtful exploration of the presenting complaint',symbol:'♧',bg:'#e9eef0',ink:'#86a0aa',strength:'You explored the timing, character, and impact of the cough and gave the patient space to respond.',improve:'Ask about occupational exposures and clarify what the patient is most concerned about.'},{title:'Headache',specialty:'Neurology',date:'Nov 26',time:'18 min',insight:'An opportunity to explore the patient’s perspective',symbol:'✺',bg:'#eeebf1',ink:'#a393ae',strength:'You established a clear timeline and asked focused questions about associated symptoms.',improve:'Explore the patient’s ideas, concerns, and expectations before wrapping up the history.'},{title:'Abdominal pain',specialty:'Gastroenterology',date:'Nov 24',time:'16 min',insight:'Good structure. A clear next step to build on.',symbol:'⌘',bg:'#f2ebe1',ink:'#b4a080',strength:'You moved logically from the presenting complaint to past medical history and medications.',improve:'Summarize back to the patient and invite them to correct or add anything you missed.'}];
let slide=0;const $=s=>document.querySelector(s);
function card(c){
  const [name, age, sex] = c.patient.split(' · ');
  const status = c.id === 5 ? 'in-progress' : c.id === 3 ? 'completed' : 'not-started';
  const resume = status === 'in-progress';
  return `<article class="case-card"><div class="case-art" style="--art-bg:${c.bg};--art-ink:${c.ink}"><span class="case-duration"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${c.duration}</span><div class="patient-portrait portrait-${c.id}" role="img" aria-label="${c.id===1?'Patient portrait':'AI-generated portrait of '+c.patient.split(' · ')[0]}"></div>${status !== 'not-started' ? `<span class="case-status">${resume ? 'In progress' : 'Completed'}</span>` : ''}</div><div class="case-content"><h3>${c.title}</h3><div class="case-patient"><span>${age} · ${sex}${c.attendance ? ` · ${c.attendance}` : ''}</span></div><p class="case-summary">${c.summary}</p><div class="case-tags"></div><div class="case-bottom"><div class="case-actions">${status === 'not-started' ? `<button class="primary" data-intake="${c.id}">View case</button>` : `${resume ? `<button class="primary" data-start="${c.id}">Resume</button>` : '<button class="primary" data-report="2">Review results</button>'}<button class="read-more-button" data-intake="${c.id}">View case</button>`}</div></div></div></article>`;
}
function renderCarousel(){const carouselCases=[cases[1],cases[2],cases[3],cases[4],cases[0],cases[5]];const visible=carouselCases.slice(slide*3,slide*3+3);$('#recommendations').innerHTML=visible.map(card).join('');$('#dots').innerHTML=[0,1].map(i=>`<span class="${slide===i?'selected':''}"></span>`).join('');}
function sessionRows(){return sessions.map((s,i)=>`<article class="session-row"><div class="session-icon" style="--art-bg:${s.bg};--art-ink:${s.ink}" aria-hidden="true">${s.symbol}</div><div class="session-info"><h3>${s.title}</h3><p>${s.specialty} &nbsp;·&nbsp; ${s.date} &nbsp;·&nbsp; ${s.time}</p><div class="session-insight">${s.insight}</div></div><button class="report-button" data-report="${i}">View report</button></article>`).join('')}
function navigate(page){if(page==='dashboard' && location.pathname.endsWith('/cases.html')){location.href='index.html';return;}['dashboard','library','sessions'].forEach(id=>$('#'+id).hidden=id!==page);document.querySelectorAll('[data-nav]').forEach(el=>el.classList.toggle('active',el.dataset.nav===page));$('#page-label').textContent={dashboard:'Home',library:'Case library',sessions:'My sessions'}[page];if(page==='library')renderLibrary();if(page==='sessions')$('#sessions').innerHTML=`<div class="eyebrow">YOUR PRACTICE JOURNAL</div><h1>Every conversation is a lesson.</h1><p>Revisit your completed sessions and find your next step.</p><p class="placeholder-note">Demo preview: showing 3 example reports from 12 completed cases.</p><div class="session-list">${sessionRows()}</div>`;window.scrollTo({top:0,behavior:'smooth'})}
function renderLibrary(){ $('#library').innerHTML=`<div class="library-filters"><input id="case-search" aria-label="Search cases" placeholder="Search cases or specialties…"><div class="filter-control"><button type="button" class="filter-icon-button" id="filter-toggle" aria-label="Filter cases" aria-expanded="false" aria-controls="filter-options"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg><span class="filter-indicator" hidden></span></button><fieldset id="filter-options" class="filter-options" hidden><legend>Difficulty</legend><label><input type="radio" name="difficulty" value="" checked>All difficulties</label><label><input type="radio" name="difficulty" value="Beginner">Beginner</label><label><input type="radio" name="difficulty" value="Intermediate">Intermediate</label></fieldset></div></div><div class="case-table-wrapper" id="library-cases"></div><div class="library-pagination" id="library-pagination"></div>`;let currentPage=1;const pageSize=6;const displayCases=[[0,1,2,3,4,5],[3,0,5,1,4,2],[1,4,0,5,2,3],[5,2,4,0,3,1],[2,5,1,4,0,3]].flatMap(order=>order.map(index=>cases[index]));const filter=()=>{let q=$('#case-search').value.toLowerCase(),d=document.querySelector('input[name="difficulty"]:checked').value;let result=displayCases.filter(c=>(c.title+' '+c.specialty).toLowerCase().includes(q)&&(!d||c.difficulty===d));$('#library-cases').innerHTML=result.length?caseTable(result.slice((currentPage-1)*pageSize,currentPage*pageSize)):'<p class="empty">No cases match your search. Try a different term.</p>';const totalPages=Math.ceil(result.length/pageSize);$('#library-pagination').innerHTML=result.length?`<span>Showing ${(currentPage-1)*pageSize+1}–${Math.min(currentPage*pageSize,result.length)} of ${result.length} cases</span><nav aria-label="Case library pagination"><button data-page="${currentPage-1}" ${currentPage===1?'disabled':''} aria-label="Previous page">Previous</button>${Array.from({length:totalPages},(_,i)=>`<button data-page="${i+1}" ${currentPage===i+1?'aria-current="page"':''}>${i+1}</button>`).join('')}<button data-page="${currentPage+1}" ${currentPage===totalPages?'disabled':''} aria-label="Next page">Next</button></nav>`:'';$('#library-pagination').onclick=event=>{const button=event.target.closest('[data-page]');if(!button||button.disabled)return;currentPage=Number(button.dataset.page);filter();}};$('#case-search').addEventListener('input',()=>{currentPage=1;filter();});$('#filter-options').addEventListener('change',()=>{currentPage=1;filter();$('.filter-indicator').hidden=!document.querySelector('input[name="difficulty"]:checked').value;});const toggle=$('#filter-toggle'),options=$('#filter-options');toggle.onclick=()=>{options.hidden=!options.hidden;toggle.setAttribute('aria-expanded',String(!options.hidden));};const closeFilters=()=>{options.hidden=true;toggle.setAttribute('aria-expanded','false');};$('#library').onclick=event=>{if(!event.target.closest('.filter-control'))closeFilters();};$('#filter-options').onkeydown=event=>{if(event.key==='Escape'){closeFilters();toggle.focus();}};toggle.onkeydown=event=>{if(event.key==='Escape')closeFilters();};filter()}
function modal(label,html){$('#modal').classList.remove('intake-modal');$('#modal').removeAttribute('aria-labelledby');$('#modal-label').textContent=label;$('#modal-content').innerHTML=html;$('#modal').showModal()}
function openCase(c,resume=false){location.href='conversation.html?case='+c.id;}

$('#next').onclick=()=>{slide=(slide+1)%2;renderCarousel()};$('#previous').onclick=()=>{slide=(slide+1)%2;renderCarousel()};$('#all-sessions').onclick=()=>navigate('sessions');$('#resume').onclick=()=>openCase(cases[4],true);$('#close-modal').onclick=()=>$('#modal').close();$('#modal').addEventListener('click',e=>{if(e.target===$('#modal')){const r=$('#modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('#modal').close()}});const showDemoHelp=()=>modal('ABOUT YOUR WORKSPACE','<h2>Confidence starts with a conversation.</h2><p>CliniDialogue is a demo space for medical students to practice clinical history taking. All patients, activity metrics, and feedback shown here are fictional sample data.</p><p>Explore cases, revisit example feedback, or pick up a sample session. Live conversations and personalized reports are coming in the next development steps.</p>');document.addEventListener('click',e=>{const nav=e.target.closest('[data-nav]');if(nav)navigate(nav.dataset.nav);const start=e.target.closest('[data-start]');if(start)openCase(cases.find(c=>c.id===Number(start.dataset.start)),Number(start.dataset.start)===5);const report=e.target.closest('[data-report]');if(report){location.href='feedback.html?sample='+report.dataset.report;}if(e.target.closest('#back-dashboard')){$('#modal').close();navigate('dashboard')}});renderCarousel();$('#session-list').innerHTML=sessionRows();

$('#header-search').addEventListener('submit', event => {
  event.preventDefault();
  const query = $('#global-search').value.trim();
  if (!location.pathname.endsWith('/cases.html')) {
    location.href = 'cases.html?q=' + encodeURIComponent(query);
    return;
  }
  navigate('library');
  $('#case-search').value = query;
  $('#case-search').dispatchEvent(new Event('input'));
  $('#case-search').focus();
});

$('#settings').addEventListener('click', () => {
  modal('SETTINGS', '<h2>Your preferences</h2><p>Personalize your practice space.</p><p class="placeholder-note">Settings are a preview for now. Practice preferences will be added in a future step.</p>');
});
$('#login').addEventListener('click', () => { location.href = 'login.html'; });


const intakeNotes = {
  1: { arrival: 'Emergency department · Walk-in', complaint: 'Chest discomfort', note: 'Patient reports chest discomfort that started earlier today and has not fully settled. Attended for assessment.', observations: 'Alert and able to speak in full sentences. Appears uncomfortable.', context: 'Detailed symptom history, medical history, medications, and allergies to be confirmed during the consultation.' },
  2: { arrival: 'Pediatric assessment unit · Attending with parent', complaint: 'Breathlessness', note: 'Parent reports that their child has been increasingly breathless during usual play. Attending together for assessment.', observations: 'Child is alert and interacting with their parent and staff.', context: 'Invite the child to describe how they feel, with the parent helping clarify the timeline, associated symptoms, and relevant history.' },
  3: { arrival: 'Emergency department · Walk-in', complaint: 'Abdominal pain', note: 'Patient presents with ongoing abdominal discomfort and requests assessment.', observations: 'Alert and able to provide a history. Appears uncomfortable while seated.', context: 'Pain location, character, timing, associated symptoms, and relevant medical history have not yet been documented.' },
  4: { arrival: 'Acute assessment unit · Attending with caregiver', complaint: 'Headache', note: 'Patient reports a headache that feels different from previous episodes and has come in for assessment.', observations: 'Alert and conversing appropriately.', context: 'Patient is attending with a caregiver. Address the patient directly and ask permission before inviting the caregiver to contribute to the history.' },
  5: { arrival: 'General medicine clinic · Primary care referral', complaint: 'Persistent fatigue', note: 'Patient describes ongoing tiredness that is affecting daily activities. Referred for assessment.', observations: 'Alert, communicating clearly, and able to participate in the consultation.', context: 'Duration, impact on daily life, sleep, mood, and relevant medical history to be explored.' },
  6: { arrival: 'General medicine clinic · Scheduled appointment', complaint: 'Anxiety and poor sleep', note: 'Patient requests support for feelings of worry and difficulty sleeping.', observations: 'Alert and engaged in conversation. Appears apprehensive.', context: 'Explore the patient’s concerns, symptom duration, daily functioning, and support network.' }
};
document.addEventListener('click', event => {
  const button = event.target.closest('[data-intake]');
  if (!button) return;
  showIntake(Number(button.dataset.intake));
});

const caseVitals = {
  1: ['138/86', '94 bpm', '98.6 °F', '98%'],
  2: ['100/64', '96 bpm', '98.6 °F', '96%'],
  3: ['124/78', '88 bpm', '99.1 °F', '99%'],
  4: ['128/82', '78 bpm', '98.4 °F', '99%'],
  5: ['116/74', '76 bpm', '98.2 °F', '99%'],
  6: ['122/78', '86 bpm', '98.6 °F', '99%']
};
function patientPortrait(id) {
  const c = cases.find(item => item.id === id);
  return `<div class="modal-patient-photo portrait-${id}" role="img" aria-label="Patient portrait: ${c.patient.split(' · ')[0]}"></div>`;
}

function showIntake(id) {
  const c = cases.find(item => item.id === id);
  const notes = intakeNotes[id];
  const [name, age, sex] = c.patient.split(' · ');
  const labels = ['BP', 'HR', 'Temp', 'SpO₂'];
  const index = cases.indexOf(c);
  const previous = cases[(index + cases.length - 1) % cases.length].id;
  const next = cases[(index + 1) % cases.length].id;
  const html = `<div class="intake-profile"><div class="intake-portrait">${patientPortrait(id)}</div><div><h2 id="intake-title">${name}</h2><p class="intake-demographics">${age} · ${sex}</p><div class="intake-tags"><span>${id===2?'Child':id===4?'Older adult':'Adult'}</span><span>${c.specialty}</span>${c.attendance?`<span>${c.attendance}</span>`:''}</div></div></div><section class="chief-complaint"><h3>CHIEF COMPLAINT</h3><strong>${notes.complaint}</strong><p>${notes.note}</p></section><div class="vitals-grid">${caseVitals[id].map((v,i)=>renderVital(v,i,labels[i],id)).join('')}</div><p class="vital-sources">${id===2?'Adult reference flags are not applied to this pediatric case.':'Resting adult reference ranges:'} ${id===2?'':`<a href="https://medlineplus.gov/ency/article/002341.htm" target="_blank" rel="noopener noreferrer">MedlinePlus</a> · <a href="https://www.fda.gov/consumers/consumer-updates/pulse-oximeter-basics" target="_blank" rel="noopener noreferrer">FDA</a>`}</p><section class="intake-additional"><h3>Additional information</h3><ul><li>${notes.observations}</li><li>${notes.context}</li></ul></section><div class="intake-controls"><button class="intake-nav" data-intake="${previous}">Previous case</button><button class="primary" data-practice="${id}">${id===5?'Resume Practice Session':'Start Practice Session'}</button><button class="intake-nav" data-intake="${next}">Next case</button></div>`;
  if ($('#modal').open) $('#modal').close();
  modal('CASE OVERVIEW', html);
  $('#modal').classList.add('intake-modal');
  $('#modal').setAttribute('aria-labelledby', 'intake-title');
  $('#modal').scrollTop = 0;
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-practice]');
  if (!button) return;
  const id = Number(button.dataset.practice);
  $('#modal').close();
  $('#modal').removeAttribute('aria-labelledby');
  openCase(cases.find(c => c.id === id), id === 5);
});

// Resting adult reference intervals: MedlinePlus vital signs; FDA pulse oximetry.
function renderVital(value, index, label, caseId) {
  if (caseId === 2) return `<div class="vital-tile"><span>${label}</span><strong>${value}</strong></div>`;
  const ranges = [[90,120,60,80],[60,100],[97.7,99.1],[95,100]];
  const reference = ['Systolic 90–120 / diastolic 60–80 mmHg', '60–100 bpm', '97.7–99.1 °F', '95–100%'];
  const range = ranges[index];
  let flag = '';
  let display = value;
  if (index === 0) {
    const parts = value.split('/').map(Number);
    display = parts.map((number, i) => {
      const low = range[i*2], high = range[i*2+1];
      const state = number < low ? 'Low' : number > high ? 'High' : '';
      if (state) flag = flag && flag !== state ? 'Outside range' : state;
      return `<span class="bp-component ${state?'abnormal-value':''}">${number}</span>`;
    }).join('/');
  } else {
    const number = parseFloat(value);
    flag = number < range[0] ? 'Low' : number > range[1] ? 'High' : '';
  }
  return `<div class="vital-tile"><span>${label}</span><strong class="${index!==0&&flag?'abnormal-value':''}">${display}</strong>${flag?`<small class="vital-flag">${flag}</small>`:''}${index === 0 ? '' : `<small class="vital-reference">${reference[index]}</small>`}</div>`;
}

if (location.pathname.endsWith('/cases.html')) {
  navigate('library');
  const query = new URLSearchParams(location.search).get('q') || '';
  $('#case-search').value = query;
  $('#global-search').value = query;
  $('#case-search').dispatchEvent(new Event('input'));
}

function caseTable(items) {
  return `<table class="case-table"><thead><tr><th scope="col">Presenting complaint</th><th scope="col">Patient</th><th scope="col">Specialty</th><th scope="col">Duration</th><th scope="col">Status</th><th scope="col" class="actions-heading">Actions</th></tr></thead><tbody>${items.map(c => {
    const [,age,sex] = c.patient.split(' · ');
    let savedSession=null;try{savedSession=JSON.parse(localStorage.getItem('clinidialogue-session-'+c.id));}catch{}
    const paused=Boolean(savedSession?.pausedAt&&!savedSession?.completedAt);
    const status = paused || c.id === 5 ? 'In progress' : c.id === 3 ? 'Completed' : 'Not started';
    const primary = paused || c.id === 5 ? `<button class="primary" data-start="${c.id}">Resume</button>` : c.id === 3 ? '<button class="primary" data-report="2">Review results</button>' : `<button class="primary" data-intake="${c.id}">View case</button>`;
    return `<tr><th scope="row">${c.title}</th><td>${age} · ${sex}${c.attendance ? `<small>${c.attendance}</small>` : ''}</td><td>${c.specialty}</td><td>${c.duration}</td><td><span class="table-status ${c.id===5?'ongoing':c.id===3?'complete':''}">${status}</span></td><td><div class="case-actions">${primary}</div></td></tr>`;
  }).join('')}</tbody></table>`;
}
