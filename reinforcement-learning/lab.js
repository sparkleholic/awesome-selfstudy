const $=s=>document.querySelector(s), fmt=x=>+x.toFixed(3), arrows=['↑','←','↓','→']
function grid(train){
$('#exp').innerHTML='<div class="scene"><canvas role="img" aria-label="7열 4행 격자. 왼쪽 아래에서 오른쪽 위 깃발까지 이동"></canvas><div class="hud"><b>🎮　그리드 월드</b><button id="reset">↻　초기화</button></div></div><div class="tools"><div class="row keys">'+(train?'<button class="primary" style="width:auto;font:600 15px Pre;padding:9px" id="learn">100회 학습</button><button style="width:auto;font:600 15px Pre;padding:9px" id="play">정책 실행</button>':arrows.map((a,i)=>'<button aria-label="'+['위','왼쪽','아래','오른쪽'][i]+'">'+a+'</button>').join(''))+'</div><div id="score" aria-live="polite"></div></div><div id="msg" class="hint"></div>'
const c=$('canvas'),g=c.getContext('2d'),holes=[4,8,17,19,23,26],end=s=>s===6||holes.includes(s),R=s=>s===6?10:end(s)?-5:-1,next=(s,a)=>[s<7?s:s-7,s%7?s-1:s,s>=21?s:s+7,s%7===6?s:s+1][a]
let s,n,total,episodes,Q,path,timer,seed
function reset(){clearInterval(timer);s=21;n=total=episodes=0;seed=37;Q=Array.from({length:28},()=>[0,0,0,0]);path=[];draw()}
function draw(){
const W=c.width=Math.max(256,Math.round(c.clientWidth/(innerWidth<=650?248:c.clientWidth*.388)*180)),O=Math.floor(W/2)-105
c.height=180
const rect=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
for(let y=0;y<150;y+=5)rect(0,y,W,5,'hsl(202,95%,'+(74+y*.15)+'%)')
for(let x=3;x<W;x+=87){let y=24+Math.floor(15*Math.cos(x));for(let [a,b,w,h] of [[0,0,50,5],[6,-6,39,7],[14,-12,17,8],[19,-15,9,5]])rect(x+a,y+b,w,h,'#f6feff')}
for(let i=0;i<3;i++)for(let x=0;x<W;x+=3){let y=Math.round((98+i*22-15*Math.sin(x*.043+i)-8*Math.sin(x*.08+i))/3)*3;rect(x,y,3,180-y,['#87c8e7','#54b8b4','#319d82'][i])}
for(let x=0;x<W;x+=20){let y=130+Math.round(10*Math.sin(x)),h=24+Math.round(14*Math.cos(x*4));rect(x,y,5,28,'#775236');for(let j=0;j<3;j++)for(let k=0;k<6;k++){rect(x-k*2,y-h+j*9+k*3,5+k*4,4,['#147866','#0f6958','#0c5649'][j]);rect(x-k*2,y-h+j*9+k*3,3+k,3,'#32a46b')}}
for(let y=148;y<180;y+=4)rect(0,y,W,4,y<154?'#b4e94b':y<159?'#7acc42':'#54b643')
for(let j=0;j<100;j++){let x=j*89%W,y=159+j*17%21;rect(x,y,4,2,j%3?'#86d84a':'#338e41');if(j%9===0)rect(x,y-2,3,3,'#fff183')}
rect(O-3,36,216,130,'#225d47');rect(O-1,40,212,124,'#9b612f')
for(let i=0;i<28;i++){
let x=O+i%7*30,y=38+Math.floor(i/7)*30
rect(x,y,30,30,'#519834');rect(x+1,y+1,28,28,path.includes(i)?'#fff19b':(i+Math.floor(i/7))%2?'#99df52':'#a9e95e');rect(x+1,y+1,28,2,'#c1f978')
for(let j=1;j<=4;j++)rect(x+3+(i*13+j*5)%23,y+4+(i*7+j*13)%22,2,2,'#84d049')
if(holes.includes(i)){rect(x+3,y+4,24,23,'#568d2e');rect(x+4,y+5,22,19,'#623b2a');rect(x+5,y+8,20,15,'#312438');for(let k=0;k<6;k++){rect(x+9+k*2,y+10+k*2,3,3,'#ff7264');rect(x+19-k*2,y+10+k*2,3,3,'#ff7264')}}
else if(i===6){rect(x+7,y+3,3,23,'#373c58');rect(x+6,y+1,5,4,'#fff8c2');rect(x+10,y+5,14,10,'#f73446');rect(x+10,y+5,14,2,'#ff9170');rect(x+23,y+9,4,9,'#d52e42')}
else if(train&&episodes&&Q[i].some(Boolean)){g.fillStyle='#265f35';g.font='bold 15px sans-serif';g.fillText(arrows[best(i)],x+8,y+20)}
if(i===s){
rect(x+4,y+24,22,3,'#56913b')
let sprite=['.....kkk.....','......k......','..kkkkkkkkk..','.kwwwwwwwbbk.','.kwkkkkkkkbk.','kkkcckkcckkkk','kbkcckkcckkbk','kkkrrrrrrrkkk','.kwwwwwwwbbk.','..kkbbbbkkk..','.kwkwwwwbkwk.','.kkkbbbbkkkk.','...kk..kkk...']
sprite.forEach((l,v)=>[...l].forEach((p,u)=>{if(p!=='.')rect(x+2+u*2,y+v*2,2,2,({k:'#172944',w:'white',c:'#39edff',b:'#4382fa',r:'#182f56'})[p])}))
}}
$('#score').innerHTML=(train?'<span>학습</span><strong>'+episodes+'</strong>':'')+'<span>이동</span><strong>'+n+'</strong><span>누적 보상</span><strong>'+total+'</strong>'
$('#msg').innerText=end(s)?(s===6?'목표 도착! ':'함정에 빠졌습니다. ')+n+'회 이동으로 '+total+'점을 얻었습니다. '+(train?'다시 정책을 실행할 수 있습니다.':'방향키를 누르면 새로 시작합니다.'):(train?'학습 전에는 위쪽을 우선합니다. 학습 후 화살표는 가장 높은 Q값을 가진 행동입니다.':'방향키로 깃발에 도착해 보세요. 일반 이동 −1점 · 함정 −5점 · 깃발 +10점')
}
function best(i){return Q[i].indexOf(Math.max(...Q[i]))}
function step(a){if(end(s)){s=21;n=total=0;path=[]}path.push(s);s=next(s,a);n++;total+=R(s);draw()}
$('#reset').onclick=reset
if(train){
const rand=()=> (seed=seed*16807%2147483647)/2147483647
$('#learn').onclick=()=>{clearInterval(timer);for(let e=0;e<100;e++){let i=21;for(let t=0;t<80&&!end(i);t++){let a=rand()<.2?Math.floor(rand()*4):best(i),j=next(i,a);Q[i][a]+=.4*(R(j)+.9*Math.max(...Q[j])-Q[i][a]);i=j}episodes++}s=21;n=total=0;path=[];draw()}
$('#play').onclick=()=>{clearInterval(timer);s=21;n=total=0;path=[];draw();timer=setInterval(()=>{step(best(s));if(end(s)||n>=18){clearInterval(timer);if(!end(s))$('#msg').innerText='18회 안에 도착하지 못했습니다. 더 학습해 보세요.'}},220)}
}else{document.querySelectorAll('.keys button').forEach((b,i)=>b.onclick=()=>step(i));document.onkeydown=e=>{let i=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].indexOf(e.key);if(i>=0&&!$('dialog').open){e.preventDefault();step(i)}}}
reset();window.onresize=draw;cleanup=()=>{clearInterval(timer);document.onkeydown=window.onresize=null}
}

const prob=['확률',0,1,.05,.6],gamma=['할인율 γ',0,1,.05,.9],sig=z=>1/(1+Math.exp(-z)),bar=(name,v,max=10)=>'<div class="split"><span>'+name+'</span><b>'+fmt(v)+'</b></div><div class="bar"><div style="width:'+Math.min(100,100*Math.abs(v)/max)+'%;background:'+(v<0?'#e96951':'#285ef2')+'"></div></div>'
const labs=[null,
['안전한 길과 지름길',[prob],p=>bar('안전한 길',2)+bar('지름길',15*p-5)+'<p>성공 기여분 '+fmt(10*p)+'점, 실패 기여분 '+fmt(-5*(1-p))+'점입니다. 막대 길이는 절댓값입니다.</p>'],
['세 보상 −1, −1, +10',[gamma],g=>bar('첫 보상',-1)+bar('두 번째',-g)+bar('세 번째',10*g*g)+'<p class="result">리턴 = '+fmt(-1-g+10*g*g)+'</p>'],
['위로 이동할 확률',[['위 선택',0,1,.05,.6],['이동 성공',0,1,.05,.8]],(p,q)=>bar('위 선택 × 이동 성공',p*q,1)+'<p>다른 행동으로는 위에 갈 수 없다고 가정합니다.</p>'],
['정책의 가중평균',[['위 선택',0,1,.05,.75]],p=>bar('위 Q',6,6)+bar('오른쪽 Q',2,6)+bar('상태 가치 V',6*p+2*(1-p),6)],
['한 단계 앞을 내다보기',[gamma,['다음 가치',0,10,1,8]],(g,v)=>'보상 −1 + '+g+' × '+v+' = <b>'+fmt(-1+g*v)+'</b>'],
['목표에서 가치 전파하기',[['반복 횟수',0,6,1,1],gamma],(n,g)=>{let v=[0,0,0];while(n--)v=v.map((x,i)=>Math.max(-1+g*x,i===2?10:-1+g*v[i+1]));return v.map((x,i)=>bar('ABC'[i],x)).join('')}],
['리턴 기록 2, −4, 8, 6, −2',[['표본 수',1,5,1,3]],n=>{let a=[2,-4,8,6,-2].slice(0,n);return a.map((x,i)=>bar(i+1+'회 평균',a.slice(0,i+1).reduce((a,b)=>a+b)/(i+1))).join('')}],
['예측 3에서 시작하기',[['학습률 α',0,1,.05,.25],gamma],(a,g)=>bar('목표',8*g-1)+bar('오차 δ',8*g-4)+bar('새 예측',3+a*(8*g-4))],
null,
['다음 행동 가치 비교',[['탐험률 ε',0,1,.05,.2]],e=>bar('Q-learning',8)+bar('Expected SARSA',8-10*e)+'<p>나쁜 행동을 고를 확률은 '+fmt(50*e)+'%입니다.</p>'],
['경사하강 한 번 실행하기',[['가중치 w',0,5,.1,1],['학습률',0,.6,.05,.1]],(w,a)=>{let u=w-a*4*(w-3);return bar('이전 손실',2*(w-3)**2,36)+bar('이후 손실',2*(u-3)**2,36)+'<p>기울기 '+fmt(4*(w-3))+' · 새 가중치 '+fmt(u)+'</p>'}],
['오른쪽 행동을 뽑은 경우',[['로짓 z',-4,4,.1,0],['리턴',-5,5,.5,2]],(z,r)=>bar('이전 확률',sig(z),1)+bar('학습률 0.2로 갱신한 확률',sig(z+.2*r*(1-sig(z))),1)],
['TD 오차 2, −1, 3 합치기',[['람다 λ',0,1,.05,.95],gamma],(l,g)=>'2 − '+fmt(l*g)+' + '+fmt(3*(l*g)**2)+' = <b>'+fmt(2-l*g+3*(l*g)**2)+'</b>'],
['확률비가 미치는 영향',[['확률비 ρ',0,2,.05,1.5],['이점',-4,4,.5,2]],(r,a)=>bar('원래 항',r*a,8)+bar('제한 항',Math.max(.8,Math.min(1.2,r))*a,8)+bar('최종 목적함수',Math.min(r*a,Math.max(.8,Math.min(1.2,r))*a),8)],
['두 행동의 가치가 모두 1일 때',[prob,['온도 α',0,2,.1,1]],(p,a)=>{let h=[p,1-p].reduce((s,x)=>x?s-x*Math.log(x):s,0);return bar('엔트로피',h,1)+bar('가치 + 온도 × 엔트로피',1+a*h,2.4)}],
['두 정책의 한 단계 보상',[['가중치 β',0,1,.01,.1]],b=>bar('빠른 정책',-.01-.64*b,1)+bar('느린 정책',-.16-.01*b,1)+'<p>음수 막대가 짧은 쪽이 더 높은 보상입니다.</p>'],
['미끄러운 바닥에서 100판 평가',[['미끄러짐',0,.8,.05,.2],['난수 시드',1,99,1,37]],(p,s)=>{let wins=0,sum=0;for(let i=0;i<100;i++){let n=0,k=0;while(n<12&&k<9){n++;if((s=s*16807%2147483647)/2147483647>=p)k++}wins+=k===9;sum+=k===9?11-n:-12}return bar('성공률 (%)',wins,100)+bar('평균 점수',sum/100,12)}]]
function renderLab(i){
if(!labs[i])return grid(i===9)
let [title,inputs,calc]=labs[i]
$('#exp').innerHTML='<div class="pad"><h3>'+title+'</h3>'+inputs.map(([t,a,b,d,v])=>'<label>'+t+'<input type="range" min="'+a+'" max="'+b+'" step="'+d+'" value="'+v+'"><output></output></label>').join('')+'<div id="values" aria-live="polite"></div></div>'
function update(){$('#values').innerHTML=calc(...Array.from(document.querySelectorAll('label input'),el=>{el.nextElementSibling.value=el.value;return +el.value}))}
$('#exp').oninput=update;update()
}
