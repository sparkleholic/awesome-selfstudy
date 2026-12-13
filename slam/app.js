const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0'),math=(s,d=false)=>katex.renderToString(s,{displayMode:d}),fmt=s=>s.replace(/\$([^$]+)\$/g,(_,f)=>math(f))
const settings=['주행 편향|0|2|0.1|1|m;반사점 잡음|0|12|1|4|cm','방향|-180|180|5|45|°;거리|0|3|0.1|2|m','왼쪽 바퀴|0|1|0.1|0.4|m;오른쪽 바퀴|0|1|0.1|0.6|m','방향|-180|180|5|30|°;상대 x|-5|5|1|3|m','x 표준편차|0.2|2|0.1|1.5|m;상관계수|-0.95|0.95|0.05|0.5','A 사전확률|0|1|0.05|0.6;A에서 관측할 확률|0|1|0.05|0.8','예측 분산|0.1|6|0.1|4|m²;측정 분산|0.1|6|0.1|1|m²','측정 거리|2|6|0.1|5|m;표식 분산|0.1|5|0.1|3|m²','측정 위치|0|10|0.1|6|m;표준편차|0.1|3|0.1|1|m','반사|0|8|1|2|회;통과|0|8|1|1|회','초기 이동|-3|3|0.1|1.4|m;반복|0|8|1|1|회','잔차|0|2|0.05|0.6|m;표준편차|0.1|1|0.05|0.2|m','첫 가중치|1|10|1|3;둘째 가중치|1|10|1|1','초기값|1|6|0.1|5;반복|0|6|1|1|회','주행 편향|0|2|0.1|1|m;재방문 가중치|0|0.2|0.01|0.09','잔차|0|6|0.1|5;문턱|0.5|6|0.1|2','시차|4|50|1|20|px;간격|0.05|0.3|0.01|0.1|m','편향|0|0.1|0.005|0.02|m/s²;시간|0|20|1|10|s','odom 위치|1|7|0.1|5|m;전역 보정|-1|1|0.1|-0.4|m','주행 편향|0|2|0.1|1|m;반사점 잡음|0|12|1|4|cm']
let done=[],i=0,L,timer,step,sim,csv
try{done=JSON.parse(localStorage.slamDone||'[]');i=Number(localStorage.slamLast)||0}catch{}
function progressUI(){
$('pr').value=done.length;$('count').innerText=done.length+' / 20강'
$('side').innerHTML='<b>강의 목차</b>'+groups.map((g,j)=>'<details open><summary><b class=num>'+pad(j+1)+'</b>'+g+'</summary>'+lessons.map((l,k)=>Math.floor(k/4)==j?'<button class="'+(i===k?'active':'')+'" onclick="go('+k+')"><em>'+pad(k+1)+'</em>'+(k?l[0]:'SLAM의 개념')+(done.includes(k)?'<i class=ok>✓</i>':'<i></i>')+'</button>':'').join('')+'</details>').join('')
}
function stop(){clearInterval(timer);timer=null;if($('play'))$('play').textContent='▶'}
function run(){if(timer)return stop();if(step>=100)step=0;$('play').textContent='Ⅱ';timer=setInterval(()=>{step++;draw();if(step>=100)stop()},100/+$('speed').value)}
function go(k){
stop();i=k;L=lessons[i];sim=[0,14,19].includes(i);step=i?100:67
try{localStorage.slamLast=i}catch{}
progressUI();$('side').classList.remove('show');$('side').scrollTop=Math.max(0,$('side').querySelector('.active').offsetTop-230)
$('page').innerHTML='<div class=tag>LESSON '+pad(i+1)+' &nbsp; / &nbsp; '+groups[Math.floor(i/4)]+'</div><h1>'+L[0]+'</h1><p id=lead>'+L[2]+'</p><section class=card><div class=sim><div class=screen><div class=row><b>'+(sim?'2D SLAM 시뮬레이션':L[1])+'</b><span>'+(sim?'<b style="color:#37e6c5">━</b> 실제 경로 &nbsp; <b style="color:#ffb563">┅</b> 추정 경로':'INTERACTIVE LAB')+'</span></div><svg id=plot viewBox="0 0 600 320"></svg>'+(sim?'<div class=tool><button id=play onclick=run() aria-label="재생 또는 정지">▶</button><input aria-label="주행 단계" id=time type=range min=0 max=100 oninput="stop();step=+this.value;draw()"><span id=tick></span><select aria-label="속도" id=speed onchange="if(timer){stop();run()}"><option value=".5">0.5×</option><option selected value="1">1×</option><option value="2">2×</option></select></div>':'')+'</div><div class=panel><div class=row><h2>실험 설정</h2><button onclick="go(i)">↺ 초기화</button></div>'+settings[i].split(';').map((s,j)=>{let [n,m,M,d,v,u='']=s.split('|');return '<label><div class=row>'+n+'<output id=o'+j+'></output></div><input type=range id=v'+j+' min='+m+' max='+M+' step='+d+' value='+v+' data-unit="'+u+'" oninput=draw()></label>'}).join('')+(sim?'<label class=row>루프 폐쇄 보정<input type=checkbox id=loop onchange=draw() '+(i?'checked':'')+'></label>':'')+'<div class=stats id=stats></div>'+(i===19?'<button class=outline onclick=downloadCSV()>↓ 주행 기록 CSV</button>':'')+'</div></div><div class=tip><b>실험 가이드</b>'+L[10]+'</div></section><nav>'+['핵심 이론','수식 풀이','확인 퀴즈','참고 자료'].map((s,j)=>'<button onclick="tab('+j+')">'+s+'</button>').join('')+'</nav><div id=body class=card></div><footer class=row><button '+(!i?'disabled':'onclick="go(i-1)"')+'>← 이전 강의</button><button class=primary onclick=finish()>'+(i==19?'학습 마치기':'학습 완료 · 다음 강의 →')+'</button></footer>'
draw();tab(0);window.scrollTo(0,0)}
function finish(){if(!done.includes(i))done.push(i);try{localStorage.slamDone=JSON.stringify(done)}catch{}if(i<19)return go(i+1);progressUI();$('body').innerHTML='<h2>'+done.length+'강 학습 완료</h2><p>'+(done.length===20?'전 과정을 마쳤습니다. 종합 실습의 가중치와 오차를 다시 비교해 보세요.':'목차의 빈 원은 아직 완료하지 않은 강의입니다.')+'</p><button class=primary onclick="go(Math.max(0,lessons.findIndex((l,k)=>!done.includes(k))))">목차 순서로 복습하기</button>'}
function tab(n){document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',n==j))
let eq='<div class=math>'+math(L[3],true)+'</div>',terms=L[5].split(';').map(s=>{let j=s.indexOf(' ');return '<span class=term>'+math(s.slice(0,j))+' '+s.slice(j)+'</span>'}).join('')
$('body').innerHTML=[ '<h2>'+L[1]+'</h2><p>'+L[4]+'</p>'+eq+'<p>'+fmt(L[6])+'</p><h2>숫자로 이해하기</h2><p>'+fmt(L[8])+'</p><button class=outline onclick="tab(1)">기호와 유도 과정 보기 →</button>', '<h2>목표 수식</h2>'+eq+'<p>'+L[4]+'</p>'+terms+['출발점','계산 과정','예제','심화와 적용 조건'].map((s,j)=>'<h2 style="margin-top:22px">'+(j+1)+'. '+s+'</h2><p>'+fmt(L[j+6])+'</p>').join(''),'<h2>'+L[11]+'</h2>'+L[12].split(',').map((v,j)=>'<button class="outline choice" onclick="answer('+j+')">'+(j+1)+'. '+v+'</button>').join('')+'<p id=result role=status></p>', '<h2>더 깊이 공부하기</h2><p>영문 교재와 구현 자료에서 관련 단원을 찾아보세요.</p>'+[['좌표 변환 · ICP · Pose SLAM','https://www.roboticsbook.org/S64_driving_perception.html'],['베이즈 추정과 위치 추정','https://www.roboticsbook.org/S44_logistics_perception.html'],['팩터 그래프 · GTSAM 예제','https://gtsam.org/tutorials/intro.html'],['시각 기반 SLAM','https://www.roboticsbook.org/S74_drone_perception.html'],['ROS 좌표계 표준 REP 105','https://www.ros.org/reps/rep-0105.html']].map(([s,u])=>'<p><a href="'+u+'" target=_blank rel=noopener>'+s+' ↗</a></p>').join('')+'<p>실습은 브라우저에서 계산하는 합성 예제입니다. 진행률은 이 브라우저에 저장됩니다.</p>'][n]}
function answer(j){let ok=j===i%3;document.querySelectorAll('.choice').forEach((el,k)=>el.className='outline choice '+(k===j?ok?'correct':'wrong':''));$('result').innerText=(ok?'정답입니다. ':'다시 생각해 보세요. ')+L[13]}
$('terms').innerHTML=['Pose · 위치와 방향을 합친 자세','Landmark · 다시 알아볼 수 있는 표식','Drift · 시간이 지나며 쌓이는 오차','Prior · 관측 전의 사전분포','Likelihood · 특정 상태가 관측을 설명하는 정도','Posterior · 관측을 반영한 사후분포','Residual · 측정과 모델 예측의 차이','Front-end · 센서 자료로 대응과 제약을 만드는 단계','Back-end · 제약을 모아 상태를 추정하는 단계','Loop closure · 재방문으로 과거와 현재를 연결하는 과정','Ground truth · 평가에 쓰는 기준값'].map(s=>'<p>'+s+'</p>').join('')+'<hr>'+lessons.map((l,k)=>'<button onclick="$(\'gloss\').close();go('+k+')">'+l[1]+' ↗</button>').join('')
function downloadCSV(){let el=document.createElement('a');el.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));el.download='slam-'+step+'.csv';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),1000)}

function draw(){
let [a,b]=[0,1].map(j=>{let v=$('v'+j);$('o'+j).value=v.value+' '+v.dataset.unit;return +v.value})
const C='#3de3bd',O='#ffb462',B='#71afff',W='#dcebf8',G='#607896',{sin,cos,PI,hypot,exp,sqrt,atan2,abs}=Math,rad=PI/180,f=x=>x.toFixed(2),arr=(n,fn)=>Array.from({length:n},(_,j)=>fn(j))
let s='<defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#21364a" fill="none"/></pattern></defs><rect width="600" height="320" fill="url(#grid)"/>'
function path(p,c=C,w=3,d='',fill='none'){s+='<polyline points="'+p.join(' ')+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+d+'"/>'}
function dot(x,y,c=C,r=6){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
function txt(x,y,t,c=W,size=17){s+='<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'">'+t+'</text>'}
function box(x,y,w,h,c){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}
function stats(...r){$('stats').innerHTML=r.map(([n,v])=>'<div class=row><small>'+n+'</small><strong>'+v+'</strong></div>').join('')}
if(sim){
$('time').value=step;$('tick').innerText=step+' / 100'
let w=i===14?b:.09,correct=$('loop').checked&&step===100,frac=correct?100*w/(1+100*w):0
let walls=[[38,30,566,30],[566,30,566,289],[566,289,38,289],[38,289,38,30],[38,117,114,117],[114,117,114,160],[38,210,106,210],[166,30,166,60],[315,30,315,49],[470,30,470,70],[470,70,566,70],[500,212,566,212],[500,212,500,253],[317,257,317,289],[194,252,194,289],[218,133,369,133],[369,133,369,185],[369,185,218,185],[218,185,218,133],[250,133,250,185],[418,136,446,136],[446,136,446,170],[446,170,418,170],[418,170,418,136]]
let truth=[],est=[],sum=0,err,dist=0
csv='step,true_x_m,true_y_m,estimated_x_m,estimated_y_m,error_m\n'
for(let j=0;j<=step;j++){
let u=j/100,t=u*2*PI-2.5,x=300+180*sin(t),y=159-85*cos(t),dx=a*(u*(1-frac)+.22*sin(2*PI*u)),dy=a*(.55*u*(1-frac)-.23*sin(4*PI*u))
if(j)dist+=hypot(x-truth[j-1][0],y-truth[j-1][1])/40
truth.push([x,y]);est.push([x+40*dx,y+40*dy]);err=hypot(dx,dy);sum+=err**2;csv+=[j,x/40,-y/40,x/40+dx,-y/40+dy,err].join(',')+'\n'}
let [x,y]=truth.at(-1),[X,Y]=est.at(-1)
for(let j=0;j<96;j++){
let t=j*PI/48,v=cos(t),h=sin(t),r=500
for(let [l,m,n,o] of walls){let d=l==n?(l-x)/v:(m-y)/h;if(d>0&&x+v*d>=Math.min(l,n)-.001&&x+v*d<=Math.max(l,n)+.001&&y+h*d>=Math.min(m,o)-.001&&y+h*d<=Math.max(m,o)+.001)r=Math.min(d,r)}
path([[x,y],[x+r*v,y+r*h]],'#3ecff03b',1);dot(x+r*v,y+r*h,'#91f9ff',2)}
let noise=i===14?1:b*.4
walls.forEach(([l,m,n,o],k)=>{path([[l,m],[n,o]],'#436078',5);let len=hypot(n-l,o-m);for(let j=0;j<len;j+=1.9){let u=j/len,e=sin(j*77+k*31)*noise;dot(l+(n-l)*u+(l===n?e:0),m+(o-m)*u+(m===o?e:0),j%5<2?'#abebff':'#609dbc',1.35);if(j%4<1)dot(l+(n-l)*u+e*2.6,m+(o-m)*u+e*2.6,'#669fc799',1.2)}})
path(truth,C,3.6);path(est,O,2.8,'7 6');dot(...truth[0],W,6);dot(...truth[0],'#102636',3);txt(truth[0][0]-24,truth[0][1]+24,'출발',W,14)
path([[x,y],[X,Y]],O,1.8,'3 3');dot(X,Y,O,6)
let t=step*.02*PI-2.5,angle=atan2(85*sin(t),180*cos(t))/rad
dot(x,y,'#27e4bf22',26);dot(x,y,W,14);dot(x,y,'#009b89',12);s+='<path transform="translate('+x+' '+y+') rotate('+angle+')" d="M9 0L-6 -7L-3 0L-6 7Z" fill="white"/>'
path([[44,305],[84,305]],W,2);txt(104,310,'1 m',W,13)
stats(['이동 거리',f(dist)+' m'],['위치 오차',f(err)+' m'],['전체 ATE',f(sqrt(sum/(step+1)))+' m'])
}else{
let X=x=>50+x*50,Y=y=>260-y*40
function axes(mx,my){path([[50,42],[50,260],[550,260]],G,2);for(let k=0;k<=4;k++)txt(50+k*125,287,+(mx*k/4).toFixed(2));txt(26,53,+my.toFixed(1),W,13)}
function curve(mx,my,fn,c=C){path(arr(161,j=>[50+j*500/160,260-210*fn(mx*j/160)/my]),c)}
function mark(mx,my,x,y,c=O){dot(50+x*500/mx,260-210*y/my,c,7)}
if(i===1||i===3){
let x=i===1?b*cos(a*rad):b,y=i===1?b*sin(a*rad):4,t=a,h=atan2(y,x)/rad-t
h=atan2(sin(h*rad),cos(h*rad))/rad
path([[65,165],[535,165]],G,2);path([[300,24],[300,299]],G,2);txt(551,168,'x');txt(317,28,'y')
path([[300,165],[300+92*cos(t*rad),165-92*sin(t*rad)]],O,6);path([[300,165],[300+x*30,165-y*30]],C,3,'6 5');dot(300,165,W);dot(300+x*30,165-y*30,C,9);txt(114,302,'주황 · 로봇 정면',O);txt(460,302,'민트 · 관측점',C)
if(i===1)stats(['지도 x',f(2+x)+' m'],['지도 y',f(1+y)+' m']);else stats(['거리',f(hypot(x,y))+' m'],['방위',f(h)+'°'])
}else if(i===2){
let d=(b-a)/.5,r=(a+b)/2/(d||1),p=arr(101,j=>[120+350*(d?r*sin(d*j/100):a*j/100),160-350*r*(1-cos(d*j/100))])
path([[80,160],[530,160]],G,2,'4 6');path(p);dot(...p[0],W);dot(...p.at(-1),O,9);txt(300,300,'중심 궤적 · 바퀴 간격 0.5 m');stats(['호 길이',f((a+b)/2)+' m'],['회전각',f(d/rad)+'°'])
}else if(i===4){
path([[40,160],[560,160]],G);path([[300,22],[300,298]],G);for(let k of [1,2.448])path(arr(121,j=>{let t=j*PI/60;return [300+48*k*a*cos(t),160-48*k*(b*cos(t)+sqrt(1-b*b)*sin(t))]}),C,2,'','#33eabe20');txt(300,26,'95% 영역 · σy = 1 m');stats(['공분산',f(a*b)+' m²'],['x 분산',f(a*a)+' m²'])
}else if(i===5){
let p=a*b/(a*b+.2*(1-a));[a,p].forEach((v,j)=>{let y=92+j*120;txt(300,y-15,(j?'사후':'사전')+' · A '+(isNaN(v)?'정의 불가':f(v)));if(!isNaN(v)){box(60,y,480*v,38,C);box(60+480*v,y,480*(1-v),38,O)}});txt(300,297,'민트 A      /      주황 B');stats(['A 사후확률',isNaN(p)?'정의 불가':f(p)],['B 사후확률',isNaN(p)?'정의 불가':f(1-p)])
}else if(i===6){
let k=a/(a+b),u=2+3*k,v=a*b/(a+b),m=.42/sqrt(v);axes(8,m);[[2,a,B],[5,b,O],[u,v,C]].forEach(([x,r,c],j)=>{curve(8,m,z=>.399/sqrt(r)*exp(-((z-x)**2)/(2*r)),c);txt(140+j*160,29,['예측','측정','보정'][j],c)});stats(['칼만 이득',f(k)],['보정 위치',f(u)+' m'],['보정 분산',f(v)+' m²'])
}else if(i===7||i===18){
let e=(a-4)/(b+2),x=i===7?2-e:a,y=i===7?6+b*e:a+b
axes(8,0);[[i===7?2:a,i===7?6:a],[x,y]].forEach(([u,v],j)=>{let h=102+j*98;path([[50+62.5*u,h],[50+62.5*v,h]],W);dot(50+62.5*u,h,C,9);dot(50+62.5*v,h,O,7);txt(300,h-28,j?'보정 후':'보정 전')});stats([i===7?'로봇':'odom',f(x)+' m'],[i===7?'표식':'map',f(y)+' m'])
}else if(i===8){
let p=arr(41,j=>exp(-.5*((j/4-a)/b)**2)),sum=p.reduce((x,y)=>x+y);p=p.map(v=>v/sum);let m=Math.max(...p);axes(10,m);p.forEach((v,j)=>{path([[50+j*12.5,260],[50+j*12.5,260-210*v/m]],B,2);dot(50+j*12.5,260-210*v/m,C,4)});txt(300,28,'입자별 가중치');stats(['유효 입자 수',f(1/p.reduce((s,v)=>s+v*v,0))],['최대 가중치',f(m)])
}else if(i===9){
let l=(a-b)*Math.log(7/3),p=1/(1+exp(-l));for(let j=0;j<77;j++){let k=j%11,h=Math.floor(j/11);box(82+40*k,18+40*h,37,37,j===38?'rgba(255,176,80,'+p+')':h===3&&k<5?'#166563':'#30485e')}path([[102,156],[302,156]],C,2);dot(102,156);txt(300,316,'왼쪽부터 통과 · 중앙 셀의 점유 확률 계산',W,14);stats(['로그 오즈',f(l)],['점유 확률',f(p*100)+' %'])
}else if(i===10){
let p=[[0,0],[1,.2],[2,.5],[3,1],[3.8,2.6],[4,4]],t=a
let close=([x,y])=>p.reduce((q,r)=>hypot(x+t-r[0],y-r[1])<hypot(x+t-q[0],y-q[1])?r:q)
for(let j=0;j<b;j++)t=p.reduce((s,v)=>s+close(v)[0]-v[0],0)/p.length
let pt=([x,y],u=0)=>[200+50*(x+u),245-46*y];p.forEach(v=>{path([pt(v,t),pt(close(v))],W,1,'4 4');dot(...pt(v),C,9);dot(...pt(v,t),O,5)});txt(300,300,'민트 · 기준점    주황 · 이동점');stats(['남은 x 이동',f(t)+' m'],['반복 횟수',b])
}else if(i===11){
let d=(a/b)**2;axes(2,4);box(50,49,Math.min(500,250*1.96*b),211,'#34e9c129');curve(2,4,x=>Math.min(4,(x/b)**2));mark(2,4,a,Math.min(4,d));txt(300,30,'허용 영역 · 세로축 4에서 잘라 표시');stats(['제곱거리',f(d)],['판정',d<=3.84146?'통과':'제외'])
}else if(i===12||i===15){
let q=i===12?x=>a*(x-2)**2+b*(x-6)**2:x=>x<=b?x*x/2:b*(x-b/2),m=i===12?8:6,h=i===12?Math.max(q(0),q(8)):18,z=i===12?(2*a+6*b)/(a+b):a;axes(m,h);if(i===15)curve(m,h,x=>x*x/2,O);curve(m,h,q);mark(m,h,z,q(z),W);txt(300,26,i===12?'가중 비용 J(x)':'민트 · Huber    주황 · 제곱 손실');stats([i===12?'최적 위치':'잔차',f(z)],['비용',f(q(z))])
}else if(i===13){
let x=a;axes(6,36);curve(6,36,z=>z*z);path([[50,207.5],[550,207.5]],W,2,'4 5');for(let j=0;j<b;j++){let u=(x+9/x)/2;path([[50+x*500/6,260-x*x*210/36],[50+u*500/6,207.5],[50+u*500/6,260-u*u*210/36]],O,2);x=u}mark(6,36,x,x*x);txt(300,28,'y = x²   /   목표 y = 9');stats(['현재 x',f(x)],['잔차',f(x*x-9)])
}else{
let cam=i===16,q=cam?x=>400*b/(x+4):x=>.5*a*x*x,m=cam?46:20,h=cam?q(0):q(20)||1,z=cam?a-4:b;axes(m,h);curve(m,h,q);mark(m,h,z,q(z));txt(300,30,cam?'깊이(m) · 가로축은 시차 − 4(px)':'위치 오차(m) · 시간(s)');if(cam)stats(['깊이',f(q(z))+' m'],['시차 −1 px',f(q(z-1))+' m']);else stats(['속도 오차',f(a*b)+' m/s'],['위치 오차',f(q(z))+' m'])
}}
$('plot').innerHTML=s}
go(i)
