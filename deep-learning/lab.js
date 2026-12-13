const labs=[
['신경망 시뮬레이터','거리 점수 x₁|0|1|0.01|0.8','마찰 점수 x₂|0|1|0.01|0.6'],
['회귀 직선','기울기 w|-3|3|0.1|1','절편 b|-2|3|0.1|1'],
['성분별 기여도','첫 가중치|-4|4|0.1|4','둘째 가중치|-4|4|0.1|-1'],
['행렬 곱의 차원','배치 B|1|8|1|5','출력 m|1|8|1|4'],
['할선과 접선','기준점 x|-2|2|0.1|1','간격 h|0.01|2|0.01|1.5'],
['정보량 곡선','정답 확률|0.01|1|0.01|0.5'],
['잔차의 제곱','공통 예측값|0|6|0.1|2'],
['경사하강법','시작 w|0|6|0.1|0','학습률 η|0|1.1|0.01|0.2'],
['ReLU와 Sigmoid','입력 z|-6|6|0.1|-1'],
['XOR 회로','입력 x₁|0|1|1|1','입력 x₂|0|1|1|0'],
['기울기의 전달','입력 x|0|3|0.1|2','가중치 w|-1|2|0.1|1'],
['정답에 따른 손실','로짓 z|-5|5|0.1|2','정답 y|0|1|1|0'],
['세 종류의 물체','컵 점수|-4|4|0.1|0.7','병 점수|-4|4|0.1|0'],
['기울기의 이동평균','새 기울기 g|-3|3|0.1|2','기억 비율 β₁|0|0.99|0.01|0.9'],
['훈련과 검증 오차','규제 강도 λ|0|3|0.01|0.5'],
['LayerNorm 출력','배율 γ|0|3|0.1|1','이동 β|-2|2|0.1|0'],
['경계 필터','창의 열|1|3|1|2','창의 행|1|3|1|2'],
['기억의 변화','순환 가중치|-1.5|1.5|0.05|0.7','첫 입력|0|2|0.1|1'],
['벡터의 방향','끼인각 °|0|180|1|45','길이|0.5|2|0.1|1.5'],
['토큰별 가중치','컵 점수|-3|3|0.01|0.69','빨간 점수|-3|3|0.1|0'],
['다음 토큰 분포','온도 τ|0.1|4|0.1|1'],
['분류 기준 바꾸기','임계값|0|1|0.01|0.5'],
['행동 묶음의 길이','스텝 수 H|10|120|1|80','제어 주파수 Hz|10|100|5|50'],
['결정 경계와 손실','학습률 η|0.01|2|0.01|0.5']]
let net,steps,historyL
function setup(){
$('#controls').innerHTML=labs[n].slice(1).map(t=>{let [name,min,max,step,v]=t.split('|');return '<label><span class="row">'+name+'<output></output></span><input aria-label="'+name+'" oninput="draw()" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>'}).join('')
$('#runner').innerHTML=n===23?[1,50,500].map(k=>'<button onclick="train('+k+')">'+k+'회 학습</button>').join(''):''
if(n===23){steps=0;net=Array.from({length:25},(_,i)=>Math.sin(i*i*2.7+0.5)*0.8);historyL=[batch(0)]}
draw()}
const sig=x=>1/(1+Math.exp(-x)),relu=x=>Math.max(0,x),f=(x,d=2)=>Number(x).toFixed(d),sum=a=>a.reduce((u,v)=>u+v,0),probs=a=>a.map(x=>Math.exp(x)/sum(a.map(Math.exp))),points=[[0,0,0],[0,1,1],[1,0,1],[1,1,0]]
function predict(x,y){let h=net.slice(0,6).map((_,j)=>Math.tanh(x*net[j]+y*net[j+6]+net[j+12]));return [sig(sum(h.map((z,i)=>z*net[i+18]))+net[24]),h]}
function batch(rate){let g=net.map(()=>0),L=0;for(let [x,y,t] of points){let [p,h]=predict(x,y),e=p-t;L-=Math.log(Math.max(1e-15,t?p:1-p));g[24]+=e;h.forEach((a,j)=>{let r=e*net[18+j]*(1-a*a);g[j]+=r*x;g[6+j]+=r*y;g[12+j]+=r;g[18+j]+=a*e})}net=net.map((v,j)=>v-rate*g[j]/4);return L/4}
function train(k){let rate=+$('#controls input').value;while(k--){batch(rate);steps++;historyL.push(batch(0))}draw()}
function draw(){
let [a,b]=Array.from(document.querySelectorAll('#controls input')).map(e=>{e.previousElementSibling.querySelector('output').textContent=e.step==='1'?e.value:f(e.value);return Number(e.value)})
let S='',note='',P='#ad95ff',T='#5de6d4',W='#ffffff',G='#bfc4e5',O='#ffb889',width=740,H=284
const line=(x,y,u,v,c=G,w=2,opacity=1)=>S+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+opacity+'"/>',
txt=(x,y,t,c=W,size=18)=>S+='<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" dominant-baseline="central" font-size="'+size+'" font-weight="550">'+t+'</text>',
dot=(x,y,r,c,fill=c,w=2)=>S+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'"/>',
rect=(x,y,w,h,c,r=4)=>S+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>',
bars=(labels,values,scale=1)=>{let m=Math.max(scale,...values.map(Math.abs)),neg=values.some(v=>v<0),x=neg?380:190;values.forEach((v,i)=>{let y=32+(i+.5)*210/values.length,l=v/m*(neg?200:400);txt(100,y,labels[i],G,21);rect(neg?180:190,y-12,400,24,'#38395b');rect(x+Math.min(0,l),y-12,Math.abs(l),24,[P,T,O,G][i%4]);txt(655,y,f(v,3),W,22)})},
plot=(xmin,xmax,ymin,ymax,curves,dots=[],extra=[])=>{let X=v=>72+(v-xmin)/(xmax-xmin)*610,Y=v=>230-(v-ymin)/(ymax-ymin)*194;for(let j=0;j<=4;j++){let x=xmin+(xmax-xmin)*j/4,y=ymin+(ymax-ymin)*j/4;line(X(x),36,X(x),230,G,1,.2);line(72,Y(y),682,Y(y),G,1,.2);txt(X(x),252,+f(x),G);txt(39,Y(y),+f(y),G)}if(ymin<=0&&ymax>=0)line(72,Y(0),682,Y(0),G,1);if(xmin<=0&&xmax>=0)line(X(0),36,X(0),230,G,1);S+='<clipPath id="box"><rect x="72" y="35" width="610" height="196"/></clipPath><g clip-path="url(#box)">';curves.forEach((fn,i)=>{let d='';for(let j=0;j<=320;j++){let x=xmin+(xmax-xmin)*j/320;d+=X(x)+','+Y(fn(x))+' '}S+='<polyline points="'+d+'" stroke="'+[P,T,O][i]+'" fill="none" stroke-width="4"/>'});S+='</g>';extra.forEach(([x,y,u,v])=>line(X(x),Y(y),X(u),Y(v),O,2));dots.forEach(([x,y,c=T])=>dot(X(x),Y(y),6,W,c))}
switch(n){
case 0:{
let mobile=innerWidth<620;width=mobile?470:820;H=mobile?340:310
let mid=width/2,dx=mobile?164:265,h=[relu(a+.5*b-.3),relu(-a+1.5*b+.1),relu(.6*a+.8*b-.6),relu(.5*a-b+.4)],p=sig(h[0]*1.5-h[1]+h[2]*1.2+h[3]*.6-.7),cy=H/2+12
let ys=h.map((v,i)=>cy+(i-1.5)*62)
function node(x,y,r,c,v){dot(x,y,r+9,c,c+'16',0);dot(x,y,r,c,c===T?'#154450':'#39306a',2.5);txt(x,y,v,W,r>30?23:16)}
ys.forEach((y,i)=>{for(let j of [-1,1]){let x=mid-dx,k=cy+j*59;line(x,k,mid,y,P,2,.62);dot(x+dx*(.25+.12*i),k+(y-k)*(.25+.12*i),3,P)}line(mid,y,mid+dx,cy,T,2,.67);dot(mid+dx*.57,y+(cy-y)*.57,3,T)})
;['입력층','은닉층','출력층'].forEach((t,i)=>txt(mid+dx*(i-1),22,t,i===2?T:G,mobile?18:16))
node(mid-dx,cy-59,29,P,f(a));node(mid-dx,cy+59,29,P,f(b));ys.forEach((y,i)=>node(mid,y,24,P,f(h[i])));node(mid+dx,cy,47,T,f(p*100,1)+'%');txt(mid+dx,cy+77,'성공 예측',T,16)
note='<details><summary style="cursor:pointer;color:#6244d8;font-weight:600">현재 입력값으로 계산 과정 보기</summary><div style="padding:10px 0;line-height:2">h₁ = ReLU('+f(a)+' + 0.5 × '+f(b)+' − 0.3) = '+f(h[0],3)+'<br>h₂ = ReLU(−'+f(a)+' + 1.5 × '+f(b)+' + 0.1) = '+f(h[1],3)+'<br>h₃ = ReLU(0.6 × '+f(a)+' + 0.8 × '+f(b)+' − 0.6) = '+f(h[2],3)+'<br>h₄ = ReLU(0.5 × '+f(a)+' − '+f(b)+' + 0.4) = '+f(h[3],3)+'<br>σ(1.5h₁ − h₂ + 1.2h₃ + 0.6h₄ − 0.7) = '+f(p,4)+'</div></details>'
break}
case 1:plot(0,4,-4,12,[x=>a*x+b],[[1,3],[2,5],[3,7]]);note='가로축 입력 · 세로축 예측　|　세 점의 MSE = '+f(sum([1,2,3].map(x=>(a*x+b-2*x-1)**2))/3);break
case 2:bars(['2 × w₁','3 × w₂','내적'],[2*a,3*b,2*a+3*b]);note='입력 (2, 3) 고정 · 두 막대의 부호까지 더해 보세요.';break
case 3:[[a,3],[3,b],[a,b]].forEach(([r,c],i)=>{let x=125+245*i;txt(x,32,['X','Wᵀ','Y'][i]);for(let u=0;u<r;u++)for(let v=0;v<c;v++)rect(x+(v-c/2)*22,140+(u-r/2)*22,19,19,[P,O,T][i]);txt(x,252,r+' × '+c);if(i<2)txt(x+122,140,i?'=':'×',G,28)});note='편향을 더하기 전의 행렬 곱 · 편향 포함 파라미터 '+4*b+'개';break
case 4:plot(-2,4,-4,16,[x=>x*x,x=>2*a*(x-a)+a*a,x=>(2*a+b)*(x-a)+a*a],[[a,a*a],[a+b,(a+b)**2,O]]);note='보라 x² · 민트 접선 '+f(2*a)+' · 주황 할선 '+f(2*a+b);break
case 5:plot(0,1,0,5,[x=>-Math.log(Math.max(x,.001))],[[a,-Math.log(a)]]);note='가로축 확률 · 세로축 정보량 '+f(-Math.log(a),3);break
case 6:bars(['첫 잔차²','둘째 잔차²','MSE'],[(a-2)**2,(a-4)**2,(a-3)**2+1],16);note='정답 2와 4 · 두 예측을 같게 놓을 때 최솟값을 찾아보세요.';break
case 7:{let w=a-2*b*(a-3),L=x=>(x-3)**2;plot(-1,7,0,16,[L],[[a,L(a),O],[w,L(w)]],[[a,L(a),w,L(w)]]);note='주황 시작 손실 '+f(L(a))+' · 민트 갱신 후 w = '+f(w)+' / 손실 '+f(L(w));break}
case 8:plot(-6,6,-1,7,[relu,sig],[[a,relu(a),P],[a,sig(a)]]);note='보라 ReLU '+f(relu(a))+' · 민트 Sigmoid '+f(sig(a),3);break
case 9:bars(['h₁','h₂','출력'],[relu(a-b),relu(b-a),Math.abs(a-b)]);note='두 입력을 각각 켜고 끄며 네 조합을 확인하세요.';break
case 10:{let z=a*b,d=z>0?2*(z-1):0;bars(['z','활성값','∂L/∂a','∂L/∂w'],[z,relu(z),2*(relu(z)-1),a*d]);note='손실 '+f((relu(z)-1)**2)+' · z = 0에서는 ReLU 미분값을 0으로 처리합니다.';break}
case 11:{let L=x=>-Math.log(b?sig(x):1-sig(x));plot(-5,5,0,6,[L],[[a,L(a)]]);note='양성 확률 '+f(sig(a),3)+' · 손실 '+f(L(a),3)+' · 기울기 '+f(sig(a)-b,3);break}
case 12:{let p=probs([a,b,0]);bars(['컵','병','상자'],p);note='상자 점수 0 고정 · 컵이 정답일 때 손실 '+f(-Math.log(p[0]),3);break}
case 13:bars(['이전 m','새 g','갱신 m'],[-1,a,-b+(1-b)*a],3);note='보정 전 1차 모멘트 · 이전 m = −1 · β₁이 클수록 과거의 영향이 큽니다.';break
case 14:{let L=x=>(3/(1+x)-3)**2,V=x=>(3/(1+x)-2)**2;plot(0,3,0,6,[L,V],[[a,L(a),P],[a,V(a)]]);note='w = '+f(3/(1+a))+' · 보라 훈련 MSE '+f(L(a))+' · 민트 검증 MSE '+f(V(a));break}
case 15:bars(['입력 2','입력 4','입력 6'],[-1,0,1].map(t=>t*a*Math.sqrt(1.5)+b),6);note='ε ≈ 0 · 출력 평균 '+f(b)+' · 출력 표준편차 '+f(a);break
case 16:{let X=[[0,0,1,1],[0,0,1,1],[0,1,1,1],[1,1,1,0]],v=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++){let m=X[j][i],hit=[a-1,a].includes(i)&&[b-1,b].includes(j);rect(85+i*52,38+j*52,48,48,hit?P:m?'#eeeefa':'#404567');txt(109+i*52,62+j*52,m,hit||m?'#171532':W,22);if(hit)v+=m*(i===a?1:-1)}txt(350,140,'∗',G,32);[-1,1,-1,1].forEach((t,i)=>{rect(400+i%2*50,92+Math.floor(i/2)*50,46,46,'#42496d');txt(423+i%2*50,115+Math.floor(i/2)*50,t)});txt(550,140,'=');txt(630,140,v,T,40);note='보라색 영역의 오른쪽 열 합에서 왼쪽 열 합을 뺍니다.';break}
case 17:{let h=0,d=Array.from({length:9},(_,i)=>[i+1,h=Math.tanh(a*h+(i?0:b))]);plot(1,9,-1,1,[],d,d.slice(1).map((q,i)=>[...d[i],...q]));note='가로축 시간 · 세로축 은닉 상태 · 마지막 값 '+f(h,4);break}
case 18:{let t=a*Math.PI/180;line(110,210,630,210,G,1);line(370,25,370,245,G,1);line(370,210,460,210,P,6);line(370,210,370+90*b*Math.cos(t),210-90*b*Math.sin(t),T,5);dot(460,210,6,P);dot(370+90*b*Math.cos(t),210-90*b*Math.sin(t),6,T);note='보라 기준 벡터 (1,0) · 내적 '+f(b*Math.cos(t))+' · 코사인 유사도 '+f(Math.cos(t));break}
case 19:{let p=probs([b,a,0]);bars(['빨간','컵','잡아'],p);note='스케일 조정 후 점수 · V = (1, 4, 2) · 출력 '+f(p[0]+4*p[1]+2*p[2]);break}
case 20:bars(['잡아','옮겨','놓아'],probs([2/a,1/a,0]));note='“컵을” 다음 토큰의 예시 로짓 (2, 1, 0) · 막대는 생성 확률입니다.';break
case 21:{let tp=0,fp=0;[.95,.83,.55,.42,.1,.79,.39,.2,.14,.04].forEach((v,i)=>{let positive=v>=a;if(positive)i<5?tp++:fp++;let x=82+i*64;rect(x-24,61,48,99,positive?'#6251bd':'#393958');txt(x,86,i<5?'불량':'정상',W,16);txt(x,132,f(v),W,16)});txt(370,214,'TP  '+tp+'      FP  '+fp+'      FN  '+(5-tp)+'      TN  '+(5-fp),T,23);note='보라색은 경고 · 정밀도 '+(tp+fp?f(tp/(tp+fp)):'—')+' · 재현율 '+f(tp/5)+' · F1 '+(tp?f(2*tp/(5+tp+fp)):'—');break}
case 22:{let d=a/b,k=580/(1+d);[0,1].forEach(i=>{let x=80+i*k;rect(x,65+80*i,d*k,50,i?T:P);txt(x,42+80*i,i+'초 시작',G)});txt(370,244,'30 × '+a+' = '+30*a+'개 출력',W,23);note='1초마다 요청 · '+f(d)+'초 분량 · '+(d>=1?'겹침 ':'공백 ')+f(Math.abs(d-1))+'초 (지연 제외)';break}
case 23:{for(let i=0;i<32;i++)for(let j=0;j<32;j++){let p=predict(i/31,1-j/31)[0];rect(70+i*6,46+j*6,6.1,6.1,'rgb('+[154-100*p,106+119*p,253-42*p].join(',')+')',0)}let ok=0;points.forEach(([x,y,t])=>{let p=predict(x,y)[0];if(+(p>=.5)===t)ok++;txt(70+192*x,27+230*(1-y),f(p),W,18)});txt(510,36,'평균 손실',G);line(340,230,680,230);let max=Math.max(1,...historyL);for(let i=1;i<=320;i++)line(340+i-1,230-historyL[Math.floor((i-1)*steps/320)]/max*165,340+i,230-historyL[Math.floor(i*steps/320)]/max*165,T,3);txt(510,255,steps+'회 학습',G);note='보라 0 · 민트 1　|　정답 '+ok+'/4 · 손실 '+f(historyL.at(-1),4)+(ok===4&&historyL.at(-1)<.1?'　✓ 목표 달성':'');break}
}
$('#viz').innerHTML='<svg role="img" aria-label="'+labs[n][0]+'" viewBox="0 0 '+width+' '+H+'">'+S+'</svg>';let expanded=$('#read details')?.open;$('#read').innerHTML=note;if(!n&&expanded)$('#read details').open=true}
route();onresize=()=>{if(n===0)draw()}
