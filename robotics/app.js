const $=id=>document.getElementById(id),num=n=>String(n).padStart(2,'0'),{PI,cos,sin,abs,hypot,atan2,acos}=Math,D=PI/180,F=(x,n=2)=>(abs(x)<.5*10**-n?0:x).toFixed(n),arm=[['어깨 관절 θ₁',0,120,55,'°'],['팔꿈치 관절 θ₂',-120,90,-78,'°']],frame=[['회전 θ',-180,180,45,'°'],['기준점 x',-1,1,.5,' m',.1]],configs={
arm,frame,multi:arm,final:[['어깨 관절 θ₁',0,120,30,'°'],['팔꿈치 관절 θ₂',-120,60,-20,'°']],vec:[['각도 θ',0,180,40,'°'],['길이 L',.2,2,1.5,' m',.1]],ik:[['목표 x',0,2,1.2,' m',.05],['목표 y',0,2,1,' m',.05]],jac:[['팔꿈치 θ₂',-90,40,-45,'°'],['각속도',-2,2,1,' rad/s',.1]],sing:[arm[0],['팔꿈치 θ₂',-150,180,-55,'°']],torque:[['기울기 θ',0,120,35,'°'],['질량 m',1,5,2,' kg',.1]],energy:[['기울기 q',-60,120,40,'°'],['각속도',0,5,2,' rad/s',.1]],diff:[['시간 t',0,3,1.5,' s',.05],['가속도 a',.5,3,2,' m/s²',.1]],inertia:[['반지름 r',.25,1,.5,' m',.05],['순토크 τ',.5,3,1,' N·m',.1]],traj:[['이동 시간 T',1,5,2,' s',.1],['목표 각도',30,150,90,'°']],pd:[['비례 이득 Kₚ',1,36,16,''],['미분 이득 Kd',0,20,3,'',.5]],pid:[['적분 이득 Kᵢ',0,24,0,'',.5],['사전 보상',0,3,0,' N·m',.1]],sample:[['제어 주기',5,80,20,' ms'],['속도 이득 K',5,40,30,' /s']],filter:[['측정 가중치 β',.02,1,.16,'',.01],['잡음 크기',0,1,.5,' rad',.05]],com:[['위 질량 위치',-.9,.9,.4,' m',.05],['위 질량',1,6,2,' kg',.5]]}
let i=0,done=[],answers={},tab=0,k,c,v,timer,branch=-1
try{({i,done,answers}=JSON.parse(localStorage.motion20))}catch{}
function save(){try{localStorage.motion20=JSON.stringify({i,done,answers})}catch{}}
function drawer(){document.body.classList.toggle('open')}
function progress(){
$('count').innerHTML='<b class="blue">'+done.length+'</b> / 20강';$('bar').style.width=done.length*5+'%'
$('nav').innerHTML='<strong>강의 목차</strong>'+groups.map((g,j)=>'<details open><summary>'+num(j+1)+'　'+g+'</summary>'+lessons.map((a,n)=>n>=starts[j]&&n<(starts[j+1]||20)?'<button class="'+(i===n?'active':'')+'" onclick="go('+n+')"><span>'+(done.includes(n)?'✓':num(n+1))+'</span>'+a[0]+'</button>':'').join('')+'</details>').join('')
let el=document.querySelector('.active');if(el.offsetTop>$('nav').clientHeight-70)$('nav').scrollTop=el.offsetTop-180
}
function go(n){i=n;document.body.classList.remove('open');let a=lessons[i];k=a[3];c=configs[k];$('intro').innerHTML='<div class="meta"><b>LESSON '+num(i+1)+'</b> /　'+groups[starts.filter(x=>x<=i).length-1]+'</div><h1>'+a[1]+'</h1><p>'+a[2]+'</p>'
$('control').textContent=['arm','multi','sing','final'].includes(k)?'관절 각도':k==='ik'?'목표 좌표':'실험 설정'
$('live').textContent=({arm:'2관절 로봇 팔',final:'목표 추적',multi:'중력 보상',ik:'역운동학',jac:'순간 속도',sing:'두 열벡터',vec:'벡터 투영',frame:'좌표 변환',com:'정적 평형',energy:'에너지',torque:'중력 토크'})[k]||'실시간 그래프'
$('prev').disabled=!i;$('next').textContent=i===19?'학습 결과 보기':'완료 후 다음 강의'
resetLab();show(0);progress();save();window.scrollTo(0,0)}
function finish(){if(!done.includes(i))done.push(i);if(i<19)return go(i+1);save();progress();let next=lessons.findIndex((a,j)=>answers[j]!=a[15]);$('article').innerHTML='<h2>학습 결과</h2><p>완료한 강의 '+done.length+' / 20　·　퀴즈 정답 '+lessons.filter((a,j)=>answers[j]==a[15]).length+' / 20</p><button class="primary" onclick="go('+(next<0?0:next)+');show('+(next<0?0:3)+')">'+(next<0?'첫 강의 복습':'남은 퀴즈 풀기')+'</button>';$('article').scrollIntoView({block:'center'})}
function show(n){tab=n;let a=lessons[i];$('tabs').innerHTML=['핵심 이론','수식 풀이','실습 미션','확인 퀴즈'].map((s,j)=>'<button class="'+(j===n?'on':'')+'" onclick="show('+j+')">'+s+'</button>').join('')
let eq='<div class="eq">'+(i===5?'Tᵂₛ = Tᵂᵦ Tᴮₛ　 T = <span style="display:inline-grid;vertical-align:middle;border-inline:2px solid;padding:0 12px;line-height:1.3"><span>R　t</span><span>0　1</span></span>':a[5].replace('~','<br>'))+'</div>',ans=answers[i],ok=ans==a[15]
$('article').innerHTML=[ '<h2>'+a[4]+'</h2><p>'+a[7]+'</p>'+eq+'<p>'+a[6]+'</p><div class="note">'+a[8]+'</div>', '<h2>'+a[4]+'</h2>'+eq+'<h3>기호 읽기</h3><p>'+a[6]+'</p><h3>첫 단계 · 원리</h3><p>'+a[8]+'</p><h3>다음 단계 · 식의 해석</h3><p>'+a[9]+'</p><h3>숫자로 확인하기</h3><div class="note">'+a[10]+'</div>', '<h2>직접 확인해 보세요</h2><p>'+a[11]+'</p><button class="border" onclick="window.scrollTo(0,0)">실험 화면 보기</button><details><summary class="blue">결과와 해설 보기</summary><div class="note">'+a[12]+'</div></details>', '<h2>'+a[13]+'</h2>'+a[14].split('/').map((x,j)=>'<button class="answer border '+(ans===j?(ok?'good':'bad'):'')+'" onclick="answers[i]='+j+';save();show(3)">'+String.fromCharCode(65+j)+'.　'+x+'</button>').join('')+(ans===undefined?'':'<div role="status" class="note">'+(ok?'정답입니다. ':'다시 생각해 보세요. ')+a[16]+'</div>')][n]+(n<3?'<button class="blue" onclick="show('+(n+1)+');document.querySelector(\'.tabs\').scrollIntoView({block:\'center\'})">'+['수식 풀이 읽기','실습 미션 시작','확인 퀴즈 풀기'][n]+'</button>':'')}
function terms(q){let en=['Joint · Link · Degree of Freedom','Vector · Trigonometry','Matrix · Coordinate Frame','Derivative · Integral','Forward Kinematics','Homogeneous Transformation','Inverse Kinematics','Jacobian','Singularity · Workspace','Force · Torque','Newton–Euler · Inertia','Lagrangian · Energy','Multi-body Dynamics','Trajectory Planning','Proportional · Derivative','PID · Feedforward','Sampling · Stability','Encoder · IMU · Kalman Filter','Center of Mass','Tracking Error'];$('words').innerHTML=lessons.map((a,j)=>(en[j]+a[0]+a[7]+a[6]+a[9]).toLowerCase().includes(q.toLowerCase())?'<h3>'+a[0]+'</h3><b class="blue">'+en[j]+'</b><p>'+a[7]+'</p><p>'+a[6]+'</p><p>'+a[9]+'</p><button class="blue" onclick="dict.close();go('+j+')">'+num(j+1)+'강 열기</button>':'').join('')||'검색 결과가 없습니다.'}
function gloss(){terms('');$('dict').querySelector('input').value='';$('dict').showModal()}
function pauseLab(){cancelAnimationFrame(timer);timer=0;$('play').textContent=k==='ik'?'팔꿈치 자세 전환':k==='final'?'▶　자동 이동':'▶　자동 재생'}
function resetLab(){pauseLab();branch=-1;v=c.map(a=>a[3]);$('sliders').innerHTML=c.map(([name,l,r,d,u,s],j)=>'<label><div class="between">'+name+'<span class="val" id="v'+j+'"></span></div><input type="range" id="r'+j+'" min="'+l+'" max="'+r+'" step="'+(s||1)+'" oninput="pauseLab();v['+j+']=+this.value;draw()"><small class="between"><span>'+l+u+'</span><span>'+r+u+'</span></small></label>').join('');draw()}
function toggle(){if(k==='ik'){branch*=-1;return draw()}if(timer)return pauseLab();let t=performance.now(),old=v.slice();$('play').textContent='Ⅱ　일시 정지'
function tick(now){let s=(now-t)/1000;if(k==='final'){let u=Math.min(1,s/2);v=old.map((z,j)=>z+([atan2(.8,1.2)+acos(.04)/2,-acos(.04)][j]/D-z)*u*u*(3-2*u));draw();if(u>=1)return pauseLab()}else{let j=['jac','sing','pd','pid','com','frame'].includes(k)?1:0,[,l,r,,,step=1]=c[j],phase=Math.asin(2*(old[j]-l)/(r-l)-1);v[j]=+(l+Math.round((r-l)*(.5+.5*sin(s+phase))/step)*step).toFixed(3);draw()}timer=requestAnimationFrame(tick)}timer=requestAnimationFrame(tick)}
const blue='#2167ef',grey='#7086a3',orange='#e97322',ink='#253b5d'
function line(x,y,X,Y,color=grey,w=1.5,d=''){return '<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+d+'" stroke-linecap="round"/>'}
function dot(x,y,r,f,st='none',w=1){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+st+'" stroke-width="'+w+'"/>'}
function txt(x,y,s,f=ink,size=17){return '<text x="'+x+'" y="'+y+'" fill="'+f+'" font-size="'+size+'" font-weight="600" text-anchor="middle">'+s+'</text>'}
function arrow(x,y,X,Y,f){return line(x,y,X,Y,f,3)+'<path transform="translate('+X+' '+Y+') rotate('+atan2(Y-y,X-x)/D+')" d="M0 0L-12 -6V6Z" fill="'+f+'"/>'}
function draw(){c.forEach((a,j)=>{let el=$('r'+j);el.value=v[j];el.style.setProperty('--f',100*(v[j]-a[1])/(a[2]-a[1])+'%');$('v'+j).textContent=(Number.isInteger(v[j])?v[j]:+v[j].toFixed(2))+a[4]})
let [a,b]=v;if(['diff','traj','pd','pid','inertia','sample','filter'].includes(k))return graph(a,b)
let h='',o='',X=180,Y=276,S=105,A=a*D,B=b*D,single=['frame','vec','torque','energy'].includes(k),L=k==='vec'?b:1
if(k==='ik'){X=170;Y=226;S=92;let r=hypot(a,b);B=branch*acos(Math.min(1,r*r/2-1));A=atan2(b,a)-B/2;if(r>2.000001)o='도달 불가 · 거리 '+F(r)+' m';else o='θ₁ '+(r?F(A/D,1)+'°':'임의')+'   θ₂ '+F(B/D,1)+'°'}
if(k==='jac'){A=45*D;B=a*D}
if(k==='com'){let x=300+220*a,m=300+220*a*b/(2+b);h=line(65,285,535,285)+line(234,285,366,285,blue,12)+line(300,280,300,211,ink,14)+line(300,211,x,100,grey,10)+dot(300,211,26,ink)+txt(300,217,'2 kg','white',15)+dot(x,100,22+b*3,blue)+txt(x,106,b+' kg','white',15)+line(m,90,m,285,orange,2,'6 5')+dot(m,285,7,orange)+txt(m,317,'CoM',orange);o='x = '+F((m-300)/220)+' m · '+(abs(m-300)>66.001?'범위 밖':abs(m-300)>65.999?'경계':'범위 안');return render(h,o)}
if(single){X=300;Y=k==='energy'?191:248;S=k==='vec'?100:119;if(k==='frame')Y=193}
let dx=cos(A)+cos(A+B),dy=sin(A)+sin(A+B)
if(!single&&k!=='ik'){S=Math.min(114,225/Math.max(1,dy),250/Math.max(1,abs(dx)));X=238;Y=268+Math.min(0,42+Math.min(0,dy)*S)}
if(k==='final'){S=105;X=180;Y=254+Math.min(0,56+Math.min(0,dy)*S)}
h+='<defs>'+[['metal','#fff','#d1def0','#8ea4c3'],['dark','#60799c','#233750','#0e203e'],['azure','#84bcff','#2271fa','#1248c4']].map(([id,a,b,c])=>'<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset=".68" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>').join('')+'</defs>'
h+=arrow(50,Y,566,Y,'#94aaca')+arrow(X,326,X,32,'#94aaca')+txt(578,Y+5,'x',grey)+txt(X+16,34,'y',grey)
if(k==='frame'){X+=b*S;h+=arrow(X,Y,X-70*sin(A),Y-70*cos(A),orange)+dot(X,Y,6,ink)}
let u=X+S*L*cos(A),w=Y-S*L*sin(A),x=single?u:X+S*dx,y=single?w:Y-S*dy
h+=line(x,y,x,Y,'#759ee5',1.7,'5 5')+line(x,y,X,y,'#759ee5',1.7,'5 5')
function link(x,y,t,len,last){return '<g transform="translate('+x+' '+y+') rotate('+(-t/D)+') scale('+len/114+')"><path d="M0 -21L91 -15Q104 -14 104 0T91 15L0 21Z" fill="url(#metal)" stroke="#8099bd" stroke-width="1.4"/><path d="M22 -15L79 -11L70 -6L25 -7Z" fill="white"/><path d="M27 9L75 6" stroke="#98aeca" stroke-width="3"/>'+(last?'<rect x="78" y="-16" width="16" height="32" rx="3" fill="url(#dark)"/><path d="M95 -10L107 -10L114 -5M95 10L107 10L114 5" stroke="#253c60" stroke-width="5" fill="none"/>':'')+'</g>'}
function joint(x,y,r){return dot(x,y,r,'url(#dark)','#152b49',1.5)+dot(x,y,r*.77,'url(#azure)','#adcfff',1.5)+dot(x,y,r*.5,'url(#metal)',ink,1.5)+dot(x,y,r*.21,ink)}
function arc(x,y,a,b,r,name){let t=(a+b)/2;return '<path d="M'+(x+r*cos(a))+' '+(y-r*sin(a))+' A'+r+' '+r+' 0 0 '+(b<a?1:0)+' '+(x+r*cos(b))+' '+(y-r*sin(b))+'" stroke="'+blue+'" stroke-width="2.5" fill="none"/>'+txt(x+(r+18)*cos(t),y-(r+18)*sin(t)+5,name,blue,19)}
if(single){h+=arrow(X,Y,x,y,blue)+dot(x,y,7,blue)+arc(X,Y,0,A,38,'θ');o='x '+F(L*cos(A)+(k==='frame'?b:0))+' m　 y '+F(L*sin(A))+' m'
if(k==='torque'||k==='energy'){h+=dot(x,y,14,ink)+arrow(x,y+13,x,y+64,orange)+txt(x+26,y+52,'mg',orange);o=k==='torque'?'τ = '+F(9.81*b*cos(A))+' N·m':'T '+F(b*b/2)+' J　 V '+F(9.81*sin(A))+' J'}}
else{
h+='<g transform="translate('+X+' '+Y+')"><ellipse cy="36" rx="71" ry="9" fill="#cddbf0"/><path d="M-32 29L-19 -6H19L32 29Z" fill="url(#metal)" stroke="#829abb"/><rect x="-46" y="24" width="92" height="13" rx="4" fill="url(#dark)"/><rect x="-42" y="22" width="84" height="6" rx="3" fill="url(#metal)"/></g>'
h+=line(u,w,u+75*cos(A),w-75*sin(A),grey,1.6,'5 5')+link(X,Y,A,S)+link(u,w,A+B,S,true)+joint(X,Y,26)+joint(u,w,22)+arc(X,Y,0,A,51,'θ₁')+arc(u,w,A,A+B,46,'θ₂')+dot(x,y,11,'#ff853333')+dot(x,y,6,orange,'white',2)
if(!o)o='x '+F(dx)+' m　 y '+F(dy)+' m'
if(k==='arm')h+=txt(x+24,y-17,'손끝',orange,16)
if(k==='multi'||k==='final'){o='τ₁ '+F(9.81*dx)+'　τ₂ '+F(9.81*cos(A+B))+' N·m';if(k==='multi')h+=arrow(x,y,x,y+53,orange)}
if(k==='jac'){let p=-b*sin(A+B),q=b*cos(A+B);h+=arrow(x,y,x+p*44,y-q*44,orange);o='v = ('+F(p)+', '+F(q)+') m/s'}
if(k==='sing'){h+=arrow(x,y,x-45*dy,y-45*dx,blue)+arrow(x,y,x-45*sin(A+B),y-45*cos(A+B),orange);o='det J = '+F(sin(B))}
if(k==='ik'||k==='final'){let tx=k==='ik'?a:1.2,ty=k==='ik'?b:.8;h+=dot(X+tx*S,Y-ty*S,13,'none',orange,2)+dot(X+tx*S,Y-ty*S,3,orange);if(k==='final'){let e=hypot(dx-tx,dy-ty);o=(e<=.02?'성공 · ':'')+F(e*100,1)+' cm　'+o}}
}render(h,o)}
function render(h,o){$('plot').innerHTML=h;$('out').textContent=o}
function graph(a,b){
let n=k==='sample'?12:500,T=({diff:3,inertia:2,traj:a,pd:6,pid:10,sample:12,filter:5})[k],dt=T/n,q=0,w=0,sum=0,P=[],R=[],Z=[],o='',unit='각도 (rad)',note=''
for(let j=0;j<=n;j++){
let t=j*dt,s=j/n
if(k==='diff'){P.push(b*t*t/2);unit='위치 (m)';o='x '+F(b*a*a/2)+' m　 v '+F(b*a)+' m/s'}
if(k==='traj'){P.push(b*s*s*(3-2*s));R.push(b*s);unit='각도 (°)';o='최대 속도 '+F(1.5*b/a)+' °/s';note='주황 · 일정 속도'}
if(k==='inertia'){P.push(t*b/a**2);unit='각속도 (rad/s)';o='I '+F(a*a,3)+' kg·m²　α '+F(b/a**2)+' rad/s²'}
if(k==='filter'){let z=sin(t*2)+b*(.6*sin(58*t)+.4*cos(137*t));q+=a*(z-q);Z.push(z);R.push(sin(t*2));P.push(q);note='회색 · 측정　주황 · 참값';o='추정값 '+F(q)+' rad'}
if(k==='sample'){P.push(q);R.push(1);q+=a*b/1000*(1-q);o='KΔt '+F(a*b/1000,3)+' · '+(a*b<2000?'수렴':a*b===2000?'진동 유지':'발산')}
if(k==='pd'||k==='pid'){P.push(q);R.push(1);let e=1-q;sum+=dt*e;w+=dt*(k==='pd'?a*e-b*w:16*e-8*w+a*sum+b-2);q+=dt*w;o='최대 '+F(j===n?Math.max(...P):0)+' rad　끝 오차 '+F(e,3)+' rad'}
}
let lo=Math.min(0,...P,...Z),hi=Math.max(...P,...R,...Z,1),x=t=>90+t*470/T,y=z=>283-205*(z-lo)/(hi-lo),h=txt(480,34,unit,ink)+txt(313,58,note,grey,15)
for(let j=0;j<=4;j++){let z=lo+(hi-lo)*j/4,t=T*j/4;h+=line(90,y(z),560,y(z),'#c5d4eb',1)+txt(47,y(z)+5,abs(z)>999?z.toExponential(1):F(z,2),grey,15)+txt(x(t),309,+F(t),grey,15)}
h+=line(90,68,90,283)+line(90,y(0),560,y(0))+txt(506,337,k==='sample'?'주기 (k)':'시간 (s)',grey,15)
for(let [arr,f] of [[Z,'#a4b3ca'],[R,orange],[P,blue]])if(arr.length)h+='<polyline fill="none" stroke="'+f+'" stroke-width="'+(f===blue?3.5:2)+'" points="'+arr.map((v,j)=>x(j*dt)+','+y(v)).join(' ')+'"/>'
if(k==='sample')P.forEach((v,j)=>h+=dot(x(j),y(v),4,blue))
if(k==='diff'){let l=Math.max(0,a-.55),r=Math.min(3,a+.55);h+=line(x(l),y(b*a*(l-a/2)),x(r),y(b*a*(r-a/2)),orange,3)+dot(x(a),y(b*a*a/2),6,orange)}
render(h,o)}
go(i)
