const $=s=>document.querySelector(s), pad=i=>String(i).padStart(2,'0'),icons={
search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
save:'M6 3h12v18l-6-4-6 4Z',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
lab:'M9 3h6m-5 0v7L4 20q0 1 1 1h14q1 0 1-1l-6-10V3M8 14h8',
quiz:'M8 4H4v17h16V4h-4M8 3h8v4H8ZM8 14l3 3 5-6',down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',
eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',brain:'M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 19v3m6-3v3',
act:'M3 21h18M6 21l4-8-4-5 4-5 8 5-2 4-6-3M17 12l-2 4m2-4 3 3',loop:'M4 11a8 8 0 1 1 2 7M4 5v6h6'}
function icon(x,w=19,fill=false){return '<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" stroke="currentColor" fill="'+(fill?'currentColor':'none')+'" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[x]+'"/></svg>'}
const starts=[0,1,8,15,20,24,31,34,35],titles=['오리엔테이션','수학과 로봇의 움직임','제어 이론과 WBC','로봇의 학습 원리','휴머노이드 모션 추적','RFM · VLA · WAM','Agentic Robotics','종합 프로젝트']
let n,part,tab=0,d,opened,mode,st={done:[],saved:[]}
try{Object.assign(st,JSON.parse(localStorage.pailab||'{}'))}catch{}
function persist(){try{localStorage.pailab=JSON.stringify(st)}catch{}}
function nav(){
let p=Math.round(100*st.done.length/35)
$('#pct').textContent=p+'%';$('#bar').style.width=p+'%';$('#count').textContent=st.done.length+' / 35강 완료'
$('nav').innerHTML=titles.map((t,j)=>'<button class=group onclick="toggle('+j+')"><span>'+pad(j+1)+'</span>'+t+'<i></i>'+icon(opened.has(j)?'up':'down',16)+'</button>'+(opened.has(j)?'<div>'+course.slice(starts[j],starts[j+1]).map((c,k)=>{let a=starts[j]+k;return '<a href="#'+(a+1)+'" onclick="leave()" class="row '+(a===n?'active ':'')+(st.done.includes(a)?'done':'')+'"><span class=dot></span>'+c[0]+'</a>'}).join('')+'</div>':'')).join('')}
function toggle(j){opened.has(j)?opened.delete(j):opened.add(j);nav()}
function leave(){$('aside').classList.remove('open');$('dialog').close()}
function load(){
n=Math.min(34,Math.max(0,(parseInt(location.hash.slice(1))||st.last||1)-1));st.last=n+1;persist();d=course[n];part=starts.findIndex(x=>x>n)-1;opened=new Set(part===0?[0,1]:[part]);nav();leave()
$('#hero').innerHTML='<div class=eyebrow>CHAPTER '+pad(part+1)+' &nbsp; / &nbsp; LESSON '+pad(n+1)+'</div><h1>'+d[0]+'</h1><p>'+d[2]+'</p><small>'+icon('book',16)+d[1]+'</small><button id=mark aria-label="북마크" onclick="bookmark()">'+icon('save',19,st.saved.includes(n))+'</button>'
show(0);window.scrollTo(0,0);$('aside').scrollTop=Math.max(0,$('.row.active').offsetTop-220)}
function bookmark(){st.saved=st.saved.includes(n)?st.saved.filter(x=>x!==n):st.saved.concat(n);persist();$('#mark').innerHTML=icon('save',19,st.saved.includes(n))}
function show(t){
tab=t;$('#tabs').innerHTML=['핵심 이론','인터랙티브 실습','퀴즈'].map((x,j)=>'<button class="'+(t===j?'active':'')+'" onclick="show('+j+')">'+icon(['book','lab','quiz'][j])+x+'</button>').join('')
let a=$('article')
if(!t){a.innerHTML=(n===0?'<h2>피지컬 AI란 무엇일까요?</h2><p>피지컬 AI(Physical AI)는 센서로 물리 세계를 관찰하고 행동을 통해 주변을 바꾸는 인공지능입니다. 로봇이 컵을 향해 팔을 뻗으면 카메라에 보이는 장면도 달라집니다. 아래 단계를 눌러 이 과정을 따라가 보세요.</p><div class=flow>'+['인식','판단','행동','피드백'].map((x,j)=>'<button onclick="flow('+j+')">'+icon(['eye','brain','act','loop'][j],29)+x+'<small>'+['Perception','Decision','Action','Feedback'][j]+'</small></button>').join('→')+'</div><div id=desc class=note></div>':'')+
'<h2>목표 수식</h2><div class=eq>'+d[3]+'</div><p>'+d[4]+'</p><div class=note><b>기호와 발음</b><br>'+d[5]+'</div><h3>01 &nbsp; 개념부터 이해하기</h3><p>'+d[6]+'</p><h3>02 &nbsp; 수식으로 연결하기</h3><p>'+d[7]+'</p><div class=feedback><b>숫자로 따라가기</b><br>'+d[8]+'</div><h3>헷갈리기 쉬운 부분</h3><p>'+d[9]+'</p><a target=_blank rel=noopener href="'+d[14]+'">원문 더 읽기 · '+new URL(d[14]).hostname+' ↗</a>';if(!n)flow(0)}
if(t===1)lab(n,a)
if(t===2){a.innerHTML='<strong>CHECK POINT &nbsp; '+pad(n+1)+'</strong><h2>'+d[10]+'</h2>'+[0,1].map(j=>'<button class=option onclick="answer(this,'+((n*7+Math.floor(n/3)+j)%2)+')">'+(j?'B':'A')+'　'+d[11+(n*7+Math.floor(n/3)+j)%2]+'</button>').join('')+'<div id=result></div>'}
foot()}
function flow(j){document.querySelectorAll('.flow button').forEach((b,k)=>b.classList.toggle('active',k===j));$('#desc').textContent=['카메라가 파란 컵을 찾습니다. 관절 센서와 함께 손과 컵의 위치를 같은 좌표계에서 구합니다.','컵까지의 거리와 주변 장애물을 고려해 손이 지나갈 지점을 정합니다.','제어기가 목표 관절각과 현재 각도를 비교해 모터에 명령을 보냅니다.','손이 컵에 닿았는지 다시 관찰합니다. 컵이 움직였다면 새 위치를 반영해 경로를 수정합니다.'][j]}
function answer(b,wrong){document.querySelectorAll('.option').forEach(x=>x.classList.toggle('selected',x===b));$('#result').innerHTML='<div class=feedback><b>'+(wrong?'다시 생각해 보세요.':'정답입니다. 학습을 완료했습니다.')+'</b><br>'+d[13]+'</div>';if(!wrong&&!st.done.includes(n)){st.done.push(n);persist();nav()}foot()}
function foot(){$('footer').innerHTML=(tab?'<button onclick="advance(-1)">← 이전 단계</button>':n?'<a href="#'+n+'">← 이전 강의</a>':'<small>01 / 35</small>')+(tab<2?'<button class=primary onclick="advance(1)">'+(tab?'퀴즈 풀기':'실습 시작하기')+' →</button>':n<34?'<a class=primary href="#'+(n+2)+'">다음 강의 →</a>':'<button class=primary onclick="dialogue(2)">학습 결과 보기</button>')}
function advance(i){show(tab+i);window.scrollTo(0,$('#tabs').getBoundingClientRect().top+scrollY-75)}
function dialogue(m){mode=m;$('#dt').textContent=['강의 검색','북마크','남은 강의 · '+(35-st.done.length)+'개'][m];$('#find').hidden=!!m;$('#find').value='';filter();$('dialog').showModal();if(!m)$('#find').focus()}
function filter(){$('#list').innerHTML=course.map((c,i)=>(mode===1?st.saved.includes(i):mode===2?!st.done.includes(i):c.join(' ').toLowerCase().includes($('#find').value.trim().toLowerCase()))?'<a onclick="leave()" href="#'+(i+1)+'">'+pad(i+1)+'　'+c[0]+'<br><small>'+c[1]+'</small></a>':'').join('')||['검색 결과가 없습니다.','강의 표지의 북마크 아이콘을 눌러 저장하세요.','35강을 모두 완료했습니다!'][mode]}
$('#find').oninput=filter;$('#menu').onclick=()=>$('aside').classList.toggle('open');$('#close').onclick=leave;['search','saved'].forEach((x,j)=>{let b=$('#'+x),s=j?'북마크':'강의 검색';b.ariaLabel=s;b.innerHTML=icon(j?'save':'search')+'<span>'+s+'</span>';b.onclick=()=>dialogue(j)})
onhashchange=load;load()
