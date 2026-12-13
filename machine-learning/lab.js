const titles='회귀선 맞추기|특성별 기여도|평균선과 관측값|경보 구성 비교|손실의 최솟값|포물선과 접선|반복별 손실|규제 강도와 손실|시그모이드 곡선|정답에 따른 손실|분류 임계값|이웃 찾기|최적 분할 찾기|군집 중심 이동|투영축 회전|뉴런 출력|가중치와 손실|클래스별 확률|5겹 교차검증|회귀 모델 훈련'.split('|')
const specs=[
[['기울기 w',0,16,.5,7],['절편 b',0,60,1,35]],[['가중치 w₂',-6,6,1,5]],[['세 번째 값',0,14,1,6]],[['고장률 (%)',1,99,1,10]],[['상수 c',0,8,.1,2]],[['위치 x',-4,4,.1,2]],[['학습률 η',0,1.1,.05,.1],['반복 횟수',1,12,1,8]],[['규제 강도 λ',0,5,.1,.5]],[['로짓 z',-6,6,.1,1]],[['예측 확률 p',.01,.99,.01,.7]],[['임계값',0,1,.05,.5]],[['이웃 수 k',1,9,2,3]],[['분할 위치',1.5,9.5,1,4.5]],[['반복 횟수',0,5,1,0]],[['각도 θ (°)',0,180,1,70]],[['편향 b',-4,4,.1,1]],[['가중치 w',-1,2,.01,1]],[['A 로짓',-5,5,.1,1]],[['검증 폴드',1,5,1,1]],[['학습률 η',.001,.04,.001,.01],['훈련 횟수',0,1200,10,100]]]
let tested
function resetLab(){tested=false;$('#inputs').innerHTML=specs[n].map(([label,min,max,step,v])=>`<label><span class=flex>${label}<output>${v}</output></span><input type=range min="${min}" max="${max}" step="${step}" value="${v}" oninput="draw()"></label>`).join('');$('#actions').innerHTML=n===19?'<button class=primary onclick="tested=true;this.disabled=true;draw()">테스트 평가</button>':'';draw()}
const T='#008577',B='#4677de',O='#e77b3c',P='#865ac4',M='#657987',mean=a=>a.reduce((s,x)=>s+x,0)/a.length,fmt=x=>Math.abs(x)>99999?x.toExponential(2):+x.toFixed(3),pct=x=>isFinite(x)?fmt(100*x)+'%':'정의되지 않음',sq=x=>x*x
function draw(){
let [a,b]=Array.from(document.querySelectorAll('#inputs input'),(el,i)=>{el.disabled=tested;document.querySelectorAll('output')[i].value=el.value;return +el.value})
let grid='',ink='',legend='',info='',X,Y,lo,hi
function txt(x,y,s,anchor='middle'){grid+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="#526876" font-size="14">'+s+'</text>'}
function axes(l,r,u,v,xlabel,ylabel,nx=5,ny=5){
lo=l;hi=r;X=x=>55+440*(x-l)/(r-l);Y=y=>276-241*(y-u)/(v-u)
for(let i=0;i<=nx;i++){let x=l+(r-l)*i/nx;grid+='<path d="M'+X(x)+' 35V276" stroke="#e6ecef"/>';txt(X(x),298,fmt(x))}
for(let i=0;i<=ny;i++){let y=u+(v-u)*i/ny;grid+='<path d="M55 '+Y(y)+'H495" stroke="#e1e8ed"/>';txt(45,Y(y)+5,fmt(y),'end')}
txt(55,20,ylabel,'start');txt(275,325,xlabel)
}
function line(x,y,z,w,c=T,dash='',width=2){ink+='<path d="M'+X(x)+' '+Y(y)+'L'+X(z)+' '+Y(w)+'" stroke="'+c+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'}
function dot(x,y,c=B,r=6){ink+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="1.6"/>'}
function curve(f,c=T){let p='';for(let i=0;i<=240;i++){let x=lo+(hi-lo)*i/240;p+=(i?'L':'M')+X(x)+' '+Y(f(x))}ink+='<path d="'+p+'" fill="none" stroke="'+c+'" stroke-width="3.5"/>'}
function bars(arr,top,bottom=0,label='값'){axes(0,arr.length+1,bottom,top,'항목 번호',label,arr.length+1,4);arr.forEach((x,i)=>line(i+1,0,i+1,x,[B,O,T,P,T][i],'',40))}
function show(name,val,extra=''){info=name+'<b>'+val+'</b>'+extra}
let data=[[.5,34],[1,44],[1.5,41],[2,52],[2.5,51],[3,65],[3.5,62],[4,72],[4.5,70],[5,84],[5.5,82],[6,94],[6.5,93],[7,99]]
let f,g,h,m,w,r,q
switch(n){
case 0:case 19:{
let train=data.filter((_,i)=>![1,2,5,8,10,11].includes(i)),valid=[data[2],data[5],data[10]],test=[data[1],data[8],data[11]],loss=ds=>mean(ds.map(([x,y])=>sq(w*x+r-y)))
w=a;r=b
if(n===19){
w=r=0
for(let k=0;k<b;k++){let errors=train.map(([x,y])=>w*x+r-y);w-=2*a*mean(errors.map((e,i)=>e*train[i][0]));r-=2*a*mean(errors)}
show('검증 MSE',fmt(loss(valid)),'훈련 MSE　'+fmt(loss(train))+'<br>w = '+fmt(w)+' · b = '+fmt(r))
if(tested)info+='<br>테스트 RMSE <b>'+fmt(Math.sqrt(loss(test)))+'점</b>평균 기준선 RMSE　'+fmt(Math.sqrt(mean(test.map(([x,y])=>sq(mean(train.map(t=>t[1]))-y)))))+'점'
}else show('평균제곱오차 (MSE)',loss(data).toFixed(2),'ŷ = '+w+'x + '+r)
axes(0,8,0,120,'공부 시간 (시간)','시험 점수 (점)',8,6)
f=x=>w*x+r
if(!n)data.forEach(([x,y])=>line(x,y,x,f(x),O,'4 3',1.8))
curve(f);(n?train:data).forEach(([x,y])=>dot(x,y))
if(n){valid.forEach(([x,y])=>dot(x,y,O));if(tested)test.forEach(([x,y])=>dot(x,y,P))}
legend=n?'🔵 훈련　🟠 검증'+(tested?'　🟣 테스트':''):'<span style="color:'+B+'">●</span> 실제 점수　　 <span style="color:'+T+'">━</span> 예측선　　 <span style="color:'+O+'">┊</span> 잔차'
break}
case 1:bars([12,2*a,2],16,-16);show('예측값',14+2*a,'12 + ('+2*a+') + 2');legend='1 사용 시간　 2 기기 대수　 3 기본 요금';break
case 2:q=[2,4,a];m=mean(q);axes(0,4,0,16,'표본 번호','관측값',4,4);line(0,m,4,m);q.forEach((v,i)=>dot(i+1,v));show('평균 μ',fmt(m),'분산 σ² = '+fmt(mean(q.map(x=>sq(x-m)))));break
case 3:r=9*a;w=100-a;bars([r,w],Math.ceil(Math.max(r,w)/100)*100,0,'경보 수');show('경보 후 고장 확률',pct(r/(r+w)),r+' / '+(r+w)+'건');legend='1 실제 고장 경보　 2 오경보 · 전체 1,000대';break
case 4:f=x=>mean([2,4,6].map(y=>sq(x-y)));axes(0,8,0,20,'상수 c','MSE',8);curve(f);dot(a,f(a));show('MSE',fmt(f(a)),'관측값 2, 4, 6');break
case 5:axes(-5,5,-5,25,'x','f(x)');curve(sq);curve(x=>2*a*x-a*a,O);dot(a,sq(a));show('접선 기울기 f′(x)',fmt(2*a),'f(x) = '+fmt(sq(a)));break
case 6:q=[9];w=0;for(let i=0;i<b;i++){w-=2*a*(w-3);q.push(sq(w-3))}axes(0,12,0,Math.ceil(Math.max(...q)/10)*10,'반복 횟수','손실',6);q.forEach((y,i)=>{if(i)line(i-1,q[i-1],i,y);dot(i,y)});show('마지막 손실',q[b].toPrecision(4),'w = '+fmt(w));break
case 7:f=x=>4/(1+x);g=x=>sq(f(x)-4);h=x=>sq(f(x)-2);axes(0,5,0,12,'λ','MSE',5,4);curve(g,B);curve(h,O);dot(a,g(a));dot(a,h(a),O);show('검증 손실',fmt(h(a)),'훈련 손실 '+fmt(g(a))+'<br>w = '+fmt(f(a)));legend='파랑 · 훈련　 주황 · 검증';break
case 8:axes(-6,6,0,1,'z','확률',6);f=x=>1/(1+Math.exp(-x));curve(f);line(a,0,a,f(a),O,'5 4');dot(a,f(a));show('양성 확률',pct(f(a)));break
case 9:axes(0,1,0,5,'예측 확률 p','손실');f=x=>-Math.log(Math.max(.0001,x));curve(f,B);curve(x=>f(1-x),O);dot(a,f(a));dot(a,f(1-a),O);show('정답 1 · 파랑',fmt(f(a)),'정답 0 · 주황　'+fmt(f(1-a)));break
case 10:case 12:{
let cl=[0,0,1,0,0,1,1,0,1,1],t=n===10?a*10+.5:a
if(n===10){axes(0,1,-1,2,"예측 확률","실제 클래스",5,3);let base=X;X=x=>base((x-.5)/10)}else axes(.5,10.5,-1,2,"특성값","실제 클래스",5,3)
line(t,-.5,t,1.5,T,'5 4');cl.forEach((v,i)=>dot(i+1,v,v?O:B,8))
let l=cl.filter((v,i)=>i+1<t),z=cl.slice(l.length),tp=z.filter(Boolean).length,fp=z.length-tp
f=arr=>2*mean(arr)*(1-mean(arr))
if(n===10)show('정밀도',pct(tp/z.length),'재현율 '+pct(tp/5)+'<br>TP '+tp+'　 FP '+fp+'<br>FN '+(5-tp)+'　 TN '+(5-fp))
else show('가중 불순도',fmt((l.length*f(l)+z.length*f(z))/10),'왼쪽 '+fmt(f(l))+' · 오른쪽 '+fmt(f(z)))
break}
case 11:q=[[4.7,4.8],[4.4,5.5],[5.9,5.4],[3,5],[7,6],[2,3],[8,8.5],[1,2],[9,1]];axes(0,10,0,10,'특성 1','특성 2');m=0;q.forEach(([x,y],i)=>{let c=[0,3,4,6,8].includes(i);if(i<a){line(5,5,x,y,M,'4 3');if(c)m++}dot(x,y,c?B:O,8)});dot(5,5,P,8);show('다수결 결과',m>a/2?'A':'B','파랑 A '+m+'표 · 주황 B '+(a-m)+'표');break
case 13:q=[1,2,3,4,5,9,10,11];w=1;r=2;for(let i=0;i<a;i++){m=(w+r)/2;w=mean(q.filter(x=>x<=m));r=mean(q.filter(x=>x>m))}axes(0,12,0,3,'위치','1 표본 · 2 중심',6,3);q.forEach(x=>{let c=x<=(w+r)/2;line(x,1,c?w:r,2,M,'3 5');dot(x,1,c?B:O)});dot(w,2,B,10);dot(r,2,O,10);show('거리 제곱합',fmt(q.reduce((s,x)=>s+Math.min(sq(x-w),sq(x-r)),0)),'중심 '+fmt(w)+' · '+fmt(r));break
case 14:q=[[-3,-2],[-2,-2],[-2,0],[-1,-1],[1,1],[2,0],[2,2],[3,2]];axes(-5,5,-2.74,2.74,'x','y',10,4);w=Math.cos(a*Math.PI/180);r=Math.sin(a*Math.PI/180);line(-7*w,-7*r,7*w,7*r);show('투영 분산',fmt(mean(q.map(([x,y])=>{let p=x*w+y*r;line(x,y,p*w,p*r,M,'3 3');dot(x,y);dot(p*w,p*r,O,4);return p*p}))));break
case 15:axes(-5,5,-2,10,'x','h',5,4);curve(x=>x+a,O);curve(x=>Math.max(0,x+a));dot(-a,0);show('꺾이는 위치',-a,'w = 1');legend='주황 · 가중합　 초록 · ReLU';break
case 16:axes(-1,2,0,35,'w','손실',6);f=x=>sq(3*Math.max(0,2*x)-4)/2;curve(f);dot(a,f(a));show('∂L/∂w',a<=0?0:fmt(6*(6*a-4)),'손실 '+fmt(f(a))+' · 예측 '+fmt(6*Math.max(0,a)));break
case 17:w=Math.exp(a);bars([w,1,1].map(x=>x/(w+2)),1,0,'확률');show('A 확률',pct(w/(w+2)),'B, C 각각 '+pct(1/(w+2)));legend='1 A　 2 B　 3 C · B와 C의 로짓은 0';break
case 18:axes(0,6,0,20,'폴드 번호','표본 수',6,4);for(let i=1;i<=5;i++)line(i,0,i,20,i===a?O:B,'',52);show('이번 검증 손실',[2,3,4,3,3][a-1],'훈련 80개 · 검증 20개<br>전체 CV 평균 3');legend='주황 · 검증　 파랑 · 훈련';break
}
$('#graph').innerHTML='<svg role="img" aria-label="'+titles[n]+'" viewBox="0 0 520 340"><defs><clipPath id="plot"><rect x="54" y="30" width="443" height="249"/></clipPath></defs>'+grid+'<g clip-path="url(#plot)">'+ink+'</g></svg>'+legend
$('#read').innerHTML=info
}
