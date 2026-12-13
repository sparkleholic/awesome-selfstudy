const $=s=>document.querySelector(s),num=n=>String(n+1).padStart(2,'0'),icon=(d,f='none')=>'<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="'+f+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>',mark='M5 4Q5 2 7 2H17Q19 2 19 4V22L12 17L5 22Z'
$('#search').innerHTML=icon('M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22')+'<span>강의 검색</span>'
$('#marks').innerHTML=icon(mark)+'<span>북마크</span>'
let state={done:[],saved:[],n:0},n,d,only
try{Object.assign(state,JSON.parse(localStorage.mlCourse||'{}'))}catch{}
function save(){try{localStorage.mlCourse=JSON.stringify(state)}catch{}}
function nav(){
let count=state.done.length
$('aside').innerHTML='<div class=progress><div class=flex><strong>학습 진도</strong><span class=green>'+count+' / 20강</span></div><progress value="'+count+'" max="20"></progress></div>'+groups.map((g,i)=>'<details '+(Math.floor(n/4)==i&&i<2||n>= [0,4,8,11,15,18][i]&&n<[4,8,11,15,18,20][i]?'open':'')+'><summary>'+g+'</summary>'+lessons.map((l,j)=>j>=[0,4,8,11,15,18][i]&&j<[4,8,11,15,18,20][i]?'<button class="'+(j===n?'current':'')+'" onclick="go('+j+')"><span>'+(state.done.includes(j)?'✓':num(j))+'</span>'+l[0]+'</button>':'').join('')+'</details>').join('')
}
function bookmark(){let a=state.saved;a.includes(n)?a.splice(a.indexOf(n),1):a.push(n);save();bookmarkIcon()}
function bookmarkIcon(){$('#bookmark').innerHTML=icon(mark,state.saved.includes(n)?'currentColor':'none');$('#bookmark').setAttribute('aria-pressed',state.saved.includes(n))}
function lookup(b){only=b;$('#title').textContent=b?'북마크':'강의 검색';$('dialog input').value='';$('dialog input').hidden=b;findLessons();$('dialog').showModal();if(!b)$('dialog input').focus()}
function findLessons(){$('#results').innerHTML=lessons.map((l,i)=>(only?state.saved.includes(i):l.join(' ').toLowerCase().includes($('dialog input').value.trim().toLowerCase()))?'<button class=item onclick="go('+i+')">'+num(i)+'　'+l[0]+'<br><small>'+l[1]+'</small></button>':'').join('')||(only?'강의 제목 옆 북마크를 눌러 저장하세요.':'검색 결과가 없습니다.')}
function answer(i){
let pass=i==d[12]
document.querySelectorAll('.option').forEach((el,j)=>el.className='option '+(i===j?pass?'right':'wrong':''))
$('#feedback').innerHTML=(pass?'<strong class=green>정답입니다. </strong>':'다시 풀어 보세요. ')+d[13]
if(pass&&!state.done.includes(n)){state.done.push(n);save();nav()}
$('#status').textContent=state.done.length===20?'20강을 모두 완료했습니다!':state.done.includes(n)?'✓ 학습 완료':''
}
function go(i){
n=state.n=i;d=lessons[n];save();nav();$('dialog').close();document.body.classList.remove('show')
$('article').innerHTML=`<div class=flex><div class=eyebrow>LESSON ${num(i)}　·　${d[1]}</div><button id=bookmark aria-label="이 강의 북마크" onclick="bookmark()"></button></div><h1>${d[0]}</h1><p>${d[2]}</p><div class=tabs>${['실습','이론과 수식','확인 퀴즈'].map((t,j)=>'<button onclick="document.querySelectorAll(\'.card\')['+j+'].scrollIntoView({behavior:\'smooth\'})">'+t+'</button>').join('')}</div>
<section class="card lab"><div class=flex><h2><span class=green>${icon('M2 18L9 10L14 14L22 5M2 22H22')}</span>${titles[n]}</h2><button onclick="resetLab()">↺ 초기화</button></div><div class=panel><div id=graph></div><div class=controls><div id=inputs></div><div id=read></div><div id=actions></div></div></div><div class=hint>${icon('M9 18H15M10 22H14M9 15C9 12 5 12 5 8A7 7 0 0 1 19 8C19 12 15 12 15 15Z')}${d[9]}</div></section>
<section class="card theory"><h2>핵심 수식</h2><div class=eq>${d[3]}</div><p>${d[4]}</p><div class=gloss>${d[5].split(' / ').map(x=>'<span>'+x+'</span>').join('')}</div>${d.slice(6,9).map(s=>'<h3>'+s.split('~')[0]+'</h3><p>'+s.split('~')[1]+'</p>').join('')}</section>
<section class=card><div class=flex><h2>확인 퀴즈</h2><small id=status>${state.done.includes(n)?'✓ 학습 완료':'정답을 맞히면 진도가 저장됩니다'}</small></div><h3>${d[10]}</h3>${d[11].split('/').map((v,j)=>'<button class=option onclick="answer('+j+')">'+['A','B','C'][j]+'　'+v+'</button>').join('')}<p id=feedback aria-live=polite></p></section><div class=flex><button class=outline onclick="go(n-1)" ${n?'':'disabled'}>이전 강의</button><button class=primary onclick="go(${n===19?0:n+1})">${n===19?'첫 강의로':'다음 강의'}</button></div>`
bookmarkIcon();resetLab();window.scrollTo(0,0);highlight()
}
function highlight(){let active=0;document.querySelectorAll('.card').forEach((el,j)=>{if(el.getBoundingClientRect().top<160)active=j});if(innerHeight+scrollY>=document.body.scrollHeight-4)active=2;document.querySelectorAll('.tabs button').forEach((el,j)=>el.className=j===active?'on':'')}
window.onscroll=highlight;go(state.n)
