let lastClass=0,idx=0,complete=[],cleanup=()=>{}
try{complete=JSON.parse(localStorage.rlDone||'[]');idx=Number(localStorage.rlIndex)||0}catch{}
const num=i=>String(i+1).padStart(2,'0')
function menu(){
$('aside').innerHTML='<strong>강화학습 풀 코스</strong>'+lessons.map(([t],i)=>(sections[i]?'<h4>'+num(Object.keys(sections).indexOf(String(i)))+'　'+sections[i]+'</h4>':'')+'<button class="'+(idx===i?'active':'')+'" onclick="go('+i+')"></button>').join('')
document.querySelectorAll('aside button').forEach((b,i)=>b.innerHTML='<small>'+num(i)+'</small>'+lessons[i][0]+'<i class="'+(complete.includes(i)?'done':'')+'">'+(complete.includes(i)?'✓':'')+'</i>')
$('#progress').innerHTML='<span>학습 진도</span><progress max="18" value="'+complete.length+'"></progress><b class="blue">'+complete.length+' / 18</b>'
document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===(idx===9?1:0)))
}
function go(i){
cleanup();cleanup=()=>{};idx=i;if(i!==9)lastClass=i;document.body.classList.remove('open');menu()
try{localStorage.rlIndex=i}catch{}
const l=lessons[i],lab='<div id="exp" class="lab"></div>',game=!labs[i]
$('main').innerHTML='<div class="tag">LESSON '+num(i)+'<span>'+l[1]+'</span></div><h1>'+l[0]+'</h1><p>'+l[2]+'</p>'+(game?lab:'')+'<h2>'+l[3]+'</h2><p>'+l[4]+'</p><div class="eq">'+katex.renderToString(l[5],{displayMode:true})+'</div><p>'+l[6]+'</p><details open><summary>기호와 발음</summary><p>'+l[7]+'</p></details>'+l.slice(8,11).map((s,j)=>{let [title,body]=s.split('_');return '<h3><b class="blue">'+num(j)+'</b>　'+title+'</h3><p>'+body+'</p>'}).join('')+ '<details><summary>수식 한 단계 더 풀어보기</summary><div class="eq">'+katex.renderToString(extra[i][0],{displayMode:true})+'</div><p>'+extra[i][1]+'</p></details>'+(game?'':lab)+(code[i]?'<details><summary>Python으로 따라 하기</summary><pre></pre></details>':'')+'<div class="box"><b class="blue">이해도 확인</b><h3>'+l[11]+'</h3>'+[0,1,2].map(j=>'<button onclick="check('+((j+i+1)%3)+',this)">'+l[12+(j+i+1)%3]+'</button>').join('')+'<p id="feedback" aria-live="polite">'+(complete.includes(i)?'✓ 완료한 문제입니다. 다시 풀어 보세요.':'')+'</p></div><div class="split">'+(i?'<button class="outline" onclick="go('+(i-1)+')">이전 강의</button>':'<span></span>')+(i<17?'<button class="primary" onclick="go('+(i+1)+')">다음 강의　'+lessons[i+1][0]+'</button>':'<button class="primary" onclick="review()">학습 결과 확인</button>')+'</div>'
if(code[i])$('pre').textContent=code[i]
renderLab(i);window.scrollTo(0,0)
const b=$('aside .active');if(b.offsetTop>$('aside').clientHeight+$('aside').scrollTop-70||b.offsetTop<$('aside').scrollTop)$('aside').scrollTop=b.offsetTop-130
}
function check(a,b){
document.querySelectorAll('.box button').forEach(x=>x.style.background='')
b.style.background=a?'#ffe5df':'#d2f8e8'
$('#feedback').innerText=(a?'다시 생각해 보세요. ':'정답입니다! ')+lessons[idx][15]
if(!a&&!complete.includes(idx)){complete.push(idx);try{localStorage.rlDone=JSON.stringify(complete)}catch{}menu()}
}
function modal(title,html){$('dialog').innerHTML='<div class="split"><strong>'+title+'</strong><button onclick="this.closest(\'dialog\').close()">닫기</button></div>'+html;$('dialog').showModal();$('dialog').scrollTop=0}
function review(){modal('학습 완료 '+complete.length+' / 18',complete.length===18?'<h2>전 과정을 마쳤습니다!</h2><p>이제 할인율을 바꿨을 때 정책이 달라지는 이유를 직접 설명해 보세요.</p>':lessons.map((l,i)=>complete.includes(i)?'':'<div><button onclick="this.closest(\'dialog\').close();go('+i+')">'+num(i)+'　'+l[0]+'</button></div>').join(''))}
function gloss(){modal('강화학습 용어사전',lessons.map((l,i)=>'<div class="term"><button onclick="this.closest(\'dialog\').close();go('+i+')">'+l[1]+' · '+l[0]+'</button><p>'+l[7]+'</p></div>').join(''))}
const code={2:`rewards = [-1, -1, 10]
G = 0
for r in reversed(rewards):
    G = r + 0.9 * G
print(round(G, 2))  # 6.2`,6:`v = [0, 0, 0]
for _ in range(3):
    v = [max(-1 + 0.9*x,
             10 if i == 2 else -1 + 0.9*v[i+1])
         for i, x in enumerate(v)]
    print(v)`,9:`from random import Random
rng = Random(37)
Q = [[0.] * 4 for _ in range(28)]
traps = {4, 8, 17, 19, 23, 26}
def move(s, a):
    y, x = divmod(s, 7)
    dy, dx = [(-1,0),(0,-1),(1,0),(0,1)][a]
    if 0 <= y+dy < 4 and 0 <= x+dx < 7:
        return s + 7*dy + dx
    return s

def greedy(s):
    return Q[s].index(max(Q[s]))

for episode in range(100):
    s = 21
    for _ in range(80):
        a = rng.randrange(4) if rng.random() < .2 else greedy(s)
        j = move(s, a)
        r = 10 if j == 6 else -5 if j in traps else -1
        done = j == 6 or j in traps
        target = r if done else r + .9*max(Q[j])
        Q[s][a] += .4*(target - Q[s][a])
        s = j
        if done: break

s = 21
for _ in range(18):
    s = move(s, greedy(s))
    print(s)
    if s == 6 or s in traps: break`,11:`w = 1.
for _ in range(8):
    gradient = (2*w - 6)*2
    w -= .1*gradient
    print(w, (2*w - 6)**2/2)`,13:`adv = 0
for delta in reversed([2, -1, 3]):
    adv = delta + .9*.95*adv
print(adv)`,14:`def objective(ratio, advantage, eps=.2):
    clipped = min(1+eps, max(1-eps, ratio))
    return min(ratio*advantage, clipped*advantage)
print(objective(1.5, 2))`}
go(idx)
