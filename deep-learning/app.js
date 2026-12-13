const $=s=>document.querySelector(s),units=['딥러닝의 기초','학습을 위한 수학','신경망과 역전파','모델 학습과 개선','주요 신경망 구조','응용과 실전 프로젝트'],pad=x=>String(x).padStart(2,'0')
function icon(d,fill='none'){return '<svg width="19" height="19" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'}
let n=0,openUnit=0,state={done:[],saved:[],last:0}
try{state=JSON.parse(localStorage.neural24)||state}catch{}
function save(){try{localStorage.neural24=JSON.stringify(state)}catch{}}
function toggle(){document.body.classList.toggle('show')}
function menu(){
$('#status').innerHTML='<strong>딥러닝 첫걸음</strong><div class="row"><small>학습 진도</small><small>'+state.done.length+' / 24강</small></div><progress max="24" value="'+state.done.length+'"></progress>'
$('nav').innerHTML=units.map((u,j)=>'<button onclick="openUnit=openUnit==='+j+'?-1:'+j+';menu()" aria-expanded="'+(openUnit===j)+'"><b>'+pad(j+1)+'</b>'+u+icon(j===openUnit?'M6 15l6-6 6 6':'M6 9l6 6 6-6')+'</button>'+(j===openUnit?'<div>'+data.slice(j*4,j*4+4).map(([t],k)=>{let a=j*4+k;return '<button onclick="go('+a+')" class="'+(n===a?'on ':'')+(state.done.includes(a)?'done':'')+'"><i></i>'+t+'</button>'}).join('')+'</div>':'')).join('')
let m=state.saved.includes(n)
$('#bookmark').innerHTML=icon('M6 3h12v18l-6-4-6 4Z',m?'currentColor':'none');$('#bookmark').className=m?'active':'';$('#bookmark').title=m?'저장 해제':'이 강의 저장'
}
function mark(){state.saved=state.saved.includes(n)?state.saved.filter(x=>x!==n):state.saved.concat(n);save();menu()}
$('#search').innerHTML=icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6')+'검색'
function searchAll(saved){let input=$('dialog input');$('#title').textContent=saved?'저장한 강의':'전체 강의 검색';input.value='';input.oninput=()=>$('#results').innerHTML=data.map((a,i)=>(!saved||state.saved.includes(i))&&a.join(' ').toLowerCase().includes(input.value.trim().toLowerCase())?'<button class="item" onclick="go('+i+')"><span>'+pad(i+1)+'　'+a[0]+'<small>'+a[1]+'</small></span></button>':'').join('')||(saved?'북마크 아이콘으로 강의를 저장해 보세요.':'일치하는 강의가 없습니다.');input.oninput();$('dialog').showModal();input.focus()}
function answer(b,k){let ok=k===n%2;b.className=ok?'good':'bad';$('#feedback').textContent=(ok?'정답입니다. ':'다시 생각해 보세요. ')+data[n][13]}
function finish(){if(!state.done.includes(n))state.done.push(n);save();menu();if(n<23)go(n+1);else{let left=data.findIndex((_,i)=>!state.done.includes(i));if(left>=0)go(left);else $('#finish').textContent='전 과정 완료 ✓'}}
function go(i){if(location.hash==='#'+(i+1))render(i);else location.hash=i+1}
function render(i){n=i;state.last=i;save();openUnit=i>>2;menu();$('dialog').close();document.body.classList.remove('show');$('#crumb').textContent=units[openUnit];let a=data[i];document.title=a[0]+' · Neural Lab'
$('article').innerHTML='<em>LESSON '+pad(i+1)+'</em>　<span class="meta">'+a[1]+'</span><h1>'+a[0]+'</h1><p id="intro">'+a[2]+'</p><div class="lab"><div class="screen"><div class="row"><strong style="display:flex;gap:9px;align-items:center">'+icon('M9 3h6M10 3v7L4 20q0 1 1 1h14q1 0 1-1l-6-10V3M8 14h8')+labs[i][0]+'</strong><button onclick="setup()">'+icon('M4 10a8 8 0 1 1 2 8M4 4v6h6')+'초기화</button></div><div id="viz"></div></div><div id="controls"></div><div id="runner"></div><div id="read"></div></div><h2>핵심 수식</h2><div class="eq">'+a[3]+'<p>'+a[4]+'</p></div><div id="symbols">'+a[5].split(' / ').map(t=>'<span>'+t+'</span>').join('')+'</div><h2>단계별로 이해하기</h2>'+a.slice(6,9).map((t,j)=>'<section><b>'+(j+1)+'</b><p>'+t+'</p></section>').join('')+'<div class="example"><h3>숫자로 확인하기</h3><p>'+a[9]+'</p></div><div class="quiz"><em>CHECK POINT</em><h3>'+a[10]+'</h3>'+[0,1].map(k=>'<button onclick="answer(this,'+k+')">'+(k?'B':'A')+'　'+a[11+k]+'</button>').join('')+'<p id="feedback" aria-live="polite"></p></div><div class="row">'+(i?'<button class="btn" onclick="go(n-1)">이전 강의</button>':'<span></span>')+'<button id="finish" class="primary" onclick="finish()">'+(i===23?'학습 완료':'완료하고 다음 강의')+'</button></div>'
setup();window.scrollTo(0,0)}
function route(){let i=Number(location.hash.slice(1));render(Number.isInteger(i)&&i>=1&&i<=24?i-1:state.last)}
onhashchange=route
