'use strict';
const KEY='my-campus-local-v1';
const initial=['지원 대학 및 학과 확정','2027학년도 신입생 모집요강 확인','지원 자격 확인','국가장학금 신청 일정 확인','회사 학비 지원제도 확인','조기졸업 조건 확인','계절학기 수강학점 제한 확인'].map((title,i)=>({id:'seed-'+i,title,done:false}));
let data; try { const parsed=JSON.parse(localStorage.getItem(KEY)); data=parsed && Array.isArray(parsed.tasks)&&Array.isArray(parsed.dates)&&Array.isArray(parsed.docs)?parsed:null; } catch {} if(!data)data={tasks:initial,dates:[],docs:[]};
let view='home'; const $=s=>document.querySelector(s); const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function render(){let done=data.tasks.filter(x=>x.done).length;$('#progress').textContent=`입학 준비 ${done} / ${data.tasks.length} 완료`;document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.view===view));const el=$('#content');
if(view==='home'){let next=data.dates.filter(x=>x.date).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);el.innerHTML=`<section class="card"><h3>지금 확인할 일</h3><p class="muted">공식 일정은 직접 확인한 뒤 입력해 주세요.</p>${data.tasks.filter(x=>!x.done).slice(0,4).map(x=>`<div class="row">${esc(x.title)}</div>`).join('')||'<p>남은 체크리스트가 없습니다.</p>'}</section><section class="card"><h3>등록한 일정</h3>${next.map(x=>`<div class="row"><label>${esc(x.title)}</label><span>${esc(x.date)}</span></div>`).join('')||'<p class="muted">등록된 일정이 없습니다.</p>'}</section><section class="card"><h3>공식 사이트</h3><p><a href="https://go.sjcu.ac.kr/" target="_blank" rel="noopener noreferrer">세종사이버대학교 입학지원센터</a></p><p><a href="https://www.kosaf.go.kr/" target="_blank" rel="noopener noreferrer">한국장학재단</a></p></section>`;return}
if(view==='settings'){el.innerHTML=`<section class="card"><h3>데이터 관리</h3><p>데이터는 현재 브라우저에만 저장됩니다. 브라우저 데이터를 지우면 사라질 수 있으므로 백업을 보관하세요.</p><button id="export">JSON 백업</button> <label>백업 복원 <input id="import" type="file" accept="application/json"></label><p class="muted">앱 내 알림은 앱을 열어야 표시됩니다</p></section>`;$('#export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='my-campus-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};$('#import').onchange=async e=>{try{let v=JSON.parse(await e.target.files[0].text());if(!['tasks','dates','docs'].every(k=>Array.isArray(v[k])&&v[k].every(x=>x&&typeof x.id==='string'&&typeof x.title==='string')))throw Error();if(confirm('현재 데이터를 백업 파일로 교체할까요?')){data=v;save()}}catch{alert('올바른 My Campus 백업 파일이 아닙니다.')}};return}
let key=view; let titles={tasks:'입학 체크리스트',dates:'일정 관리',docs:'서류 관리'};el.innerHTML=`<section class="card"><h3>${titles[key]}</h3><p class="muted">${key==='dates'?'공식 확인 전 날짜는 입력하지 않아도 됩니다.':key==='docs'?'서류 원본이나 주민등록번호는 저장하지 마세요.':'완료 여부를 직접 관리하세요.'}</p><form class="form" id="add"><input name="title" placeholder="항목 이름" required maxlength="150">${key==='dates'?'<input type="date" name="date" aria-label="날짜">':''}<button class="primary">추가</button></form><div>${data[key].map(x=>`<div class="row ${x.done?'done':''}">${key==='tasks'?`<input type="checkbox" data-toggle="${esc(x.id)}" ${x.done?'checked':''} aria-label="완료">`:''}<label>${esc(x.title)} ${x.date?`<span class="muted">· ${esc(x.date)}</span>`:''}</label><button class="danger" data-delete="${esc(x.id)}">삭제</button></div>`).join('')||'<p class="muted">아직 항목이 없습니다.</p>'}</div></section>`;
$('#add').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target), title=String(f.get('title')).trim();if(!title)return;data[key].push({id:crypto.randomUUID(),title,done:false,...(key==='dates'?{date:String(f.get('date'))}:{})});save()};el.querySelectorAll('[data-toggle]').forEach(b=>b.onchange=()=>{data[key].find(x=>x.id===b.dataset.toggle).done=b.checked;save()});el.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('이 항목을 삭제할까요?')){data[key]=data[key].filter(x=>x.id!==b.dataset.delete);save()}})}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});function network(){$('#network').textContent=navigator.onLine?'● 온라인':'○ 오프라인'}window.addEventListener('online',network);window.addEventListener('offline',network);network();render();

// Additions keep the original local-storage format and existing records intact.
const renderOriginal=render;
render=function(){renderOriginal();
  if(view==='settings'){
    const card=$('#content .card');
    card.insertAdjacentHTML('beforeend',`<hr><h3>화면과 설치</h3><button id="theme-toggle">라이트 / 다크 모드 전환</button><p class="muted">iPhone: Safari 공유 → 홈 화면에 추가. Android: Chrome 메뉴 → 앱 설치 또는 홈 화면에 추가.</p><p>앱 버전 0.7.1 · 2026-12-01</p><p>서버 없이 기기에 저장 · 앱을 열어 알림 확인</p>`);
    $('#theme-toggle').onclick=()=>{const dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('my-campus-theme',dark?'dark':'light')};
  }
  if(view==='dates'){
    const card=$('#content .card');card.insertAdjacentHTML('beforeend','<button id="ics-export">날짜가 있는 일정 ICS 내보내기</button><p class="muted">가져온 캘린더에서 알림 시간을 직접 설정하세요. 일정 수정 시 다시 내보내야 합니다.</p>');
    $('#ics-export').onclick=exportCalendar;
  }
};
document.documentElement.dataset.theme=localStorage.getItem('my-campus-theme')||'light';
function exportCalendar(){
 const events=data.dates.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date));
 if(!events.length){alert('날짜가 있는 일정이 없습니다.');return}
 const escapeICS=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//My Campus//Calendar//KO','CALSCALE:GREGORIAN'];
 events.forEach(x=>lines.push('BEGIN:VEVENT','UID:'+escapeICS(x.id)+'@my-campus.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+x.date.replace(/-/g,''),'SUMMARY:'+escapeICS(x.title),'END:VEVENT'));
 lines.push('END:VCALENDAR');
 // Fold by UTF-8 octets, preserving multibyte characters.
 const encoder=new TextEncoder();const folded=lines.flatMap(line=>{let out=[],part='',bytes=0;for(const c of line){const n=encoder.encode(c).length;if(bytes+n>75){out.push(part);part=' ';bytes=1}part+=c;bytes+=n}out.push(part);return out});
 const url=URL.createObjectURL(new Blob([folded.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='my-campus-calendar.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
render();
window.checkCampusUpdate=async function(){const status=document.querySelector('#update-check-status');const show=s=>{if(status)status.textContent=s};if(!navigator.onLine){show('오프라인입니다. 인터넷 연결 후 다시 확인해 주세요.');return}if(!('serviceWorker'in navigator)){show('이 환경에서는 업데이트 확인을 지원하지 않습니다.');return}show('새 버전을 확인하고 있습니다…');try{const reg=await navigator.serviceWorker.getRegistration('./');if(!reg){show('앱 업데이트 등록을 찾지 못했습니다. 앱을 다시 열어 주세요.');return}await reg.update();let worker=reg.installing;if(worker){await new Promise(resolve=>{const timeout=setTimeout(resolve,12000);worker.addEventListener('statechange',()=>{if(['installed','activated','redundant'].includes(worker.state)){clearTimeout(timeout);resolve()}});if(['installed','activated','redundant'].includes(worker.state)){clearTimeout(timeout);resolve()}})}if(reg.waiting){show('새 버전이 준비됐습니다. 화면 맨 위의 업데이트 버튼을 눌러 주세요.');window.showCampusUpdate?.()}else if(worker?.state==='redundant')show('새 버전을 준비하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.');else if(reg.installing)show('새 버전을 준비하고 있습니다. 잠시 후 다시 확인해 주세요.');else show('새 버전이 감지되지 않았습니다. 배포 직후라면 잠시 후 다시 확인해 주세요.')}catch{show('업데이트 확인에 실패했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.')}};
if('serviceWorker'in navigator && (location.protocol==='https:'||location.hostname==='localhost')){
 let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!refreshing){refreshing=true;location.reload()}});
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  const offer=()=>{if(!reg.waiting||!navigator.serviceWorker.controller||$('#update-notice'))return;const box=document.createElement('div');box.id='update-notice';box.className='notice';box.innerHTML='새 버전이 준비되었습니다. <button id="update-app">업데이트</button>';document.querySelector('main').prepend(box);$('#update-app').onclick=()=>reg.waiting?.postMessage('SKIP_WAITING')};
  window.showCampusUpdate=offer;offer();reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'){offer();setTimeout(offer,1000)}})});
  const checkUpdate=()=>reg.update().then(offer).catch(()=>{});checkUpdate();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});
 }).catch(()=>{const n=document.createElement('p');n.className='notice';n.textContent='오프라인 앱 등록에 실패했습니다. HTTPS 연결을 확인하세요.';document.querySelector('main').prepend(n)});
}
