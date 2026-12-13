const comparisons={
2:['테스트 top-5 오류율 (%) ↓', 'SIFT + FVs|CNN × 5|CNN × 7*',26.2,16.4,15.3],
3:['OpenVLA-OFT 성공률 (%) ↑','원래 조건|카메라|초기 자세|배경|물체 배치',97.1,59.7,37.2,92.4,77.1],
7:['MNIST 훈련 손실 근삿값 ↓','Adam|Nesterov SGD|AdaGrad',0.3,0.3,0.4],
11:['ImageNet top-1 오류율 (%) ↓','Plain 18|Plain 34|ResNet 18|ResNet 34',27.94,28.54,27.88,25.03],
13:['영어 → 독일어 (BLEU) ↑','Base|Big',27.3,28.4],
14:['ViT-L/16 정확도 평균 (%) ↑','JFT|ImageNet-21k',87.76,85.30],
15:['ImageNet 제로샷 정확도 (%) ↑','Visual N-Grams|CLIP',11.5,76.2],
16:['PaLM-SayCan 성공률 (%) ↑','계획|실행',84,74],
20:['방해 물체가 있을 때 평균 위치 오차 (cm) ↓','전체|카메라 고정|방해물 학습 제외',1.8,2.4,7.2],
22:['Cube Transfer 성공률 (%) ↑','스크립트 시범|사람 시범',86,50],
23:['Transport · mh 성공률 (%) ↑','LSTM 최고|LSTM 최근 평균|DP-C 최고|DP-C 최근 평균',44,24,89,69],
24:['ImageNet 32 × 32 · FID ↓','확산 경로|OT 경로',6.37,5.02],
25:['RT-1 성공률 (%) ↑','학습 과제|새 조합|방해물|새 배경',97,76,83,59],
26:['미관측 조건 평균 성공률 (%) ↑','RT-1|RT-2 PaLI-X 55B',32,62],
27:['Google Robot 기술 전이 성공률 (%) ↑','Table II · 1행|2행|3행',27.3,75.8,42.8],
28:['추론 시간 구성 (ms)','영상 인코딩|관측 처리|행동부 10회|네트워크',14,32,27,13],
29:['GR-1 시뮬레이션 성공률 (%) ↑','BC Transformer|Diffusion Policy|GR00T-N1-2B',16.1,32.7,50],
30:['휴머노이드 정규화 누적 보상 ↑','걷기|뒤 공중돌기',0.985,0.729],
31:['Swallow Balance 수렴까지 학습 반복 수 ↓','적응 샘플링 끔|적응 샘플링 켬',2800,1800],
33:['LIBERO-plus Total (%) ↑','1 step|4 steps|8 steps',34,40,43.4],
34:['미관측 과제 평균 진행도 (%) ↑','DreamZero|사람 영상 전이|로봇 영상 전이',38.3,54.3,55.4],
35:['WBD · 각 단계까지 성공한 횟수 (총 10회)','집기|고정|운반|꺼내기|놓기',10,9,9,9,7],
36:['진행도 비교 (901쌍)','에이전트 우세|VLA 우세|동률',394,265,242]
}
function chart(n){
 if(!comparisons[n])return ''
 let [title,names,...v]=comparisons[n],max=title.includes('(%)')?100:Math.max(...v)
 return '<div class="bars"><small>논문 수치로 다시 그린 차트</small><br><b>'+title+'</b>'+names.split('|').map((s,j)=>'<div class="barline"><span>'+s+'</span><div><i style="width:'+100*v[j]/max+'%"></i></div><strong>'+v[j]+'</strong></div>').join('')+'</div>'
}
function openPDF(el){
 if(!el.open||el.querySelector('iframe'))return
 let frame=document.createElement('iframe');frame.title='원문 해당 페이지';frame.src=el.dataset.src;frame.referrerPolicy='no-referrer';el.append(frame)
}
function jumpTo(id){document.getElementById(id).scrollIntoView({block:'start'})}
function readAlong(i){
 let d=readings[i],n=i+1,pg=d[0],src=pdfs[i]+'#page='+pg,im=figs[n]?'https://arxiv.org/html/'+figs[n]:'',theory=[1,8,17].includes(n)
 let eq=k=>'<div tabindex="0" class="eq">'+katex.renderToString(d[k],{displayMode:true,strict:'error'})+'</div>'
 let link=(href,title)=>'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>'
 return '<div class="readnav">'+['핵심 식','유도 과정','원문 대조','결과 해석','수치 실습','노트'].map((x,j)=>'<button onclick="jumpTo(\''+['target','derive','source','evidence','lab','memo'][j]+'\')">'+x+'</button>').join('')+'</div>'+
 '<section class="study"><div class="box formula" id="target"><small>01 &nbsp; / &nbsp; 핵심 수식과 출처</small>'+eq(4)+'<p>'+esc(d[3])+'</p><div class="symbols">'+esc(d[5])+'</div></div>'+
 '<h3 id="derive">어디서 나온 식일까요?</h3><p>'+esc(d[6])+'</p><div class="steps">'+[7,9,11].map((k,j)=>'<div><small>STEP &nbsp;0'+(j+1)+'</small>'+eq(k)+'<p>'+esc(d[k+1])+'</p></div>').join('')+'</div>'+
 '<div id="source" class="spread wrap"><h3>'+(n===1||n===17?'원문 문단 따라 읽기':'원문 그림 따라 읽기')+'</h3>'+link(src,[24,32,35,36].includes(n)?'원문 PDF':'PDF '+pg+'쪽')+'</div>'+
 (im?'<figure><a target="_blank" rel="noreferrer" href="'+im+'"><img referrerpolicy="no-referrer" loading="lazy" src="'+im+'" alt="'+esc(d[1].slice(0,80))+'" onerror="this.closest(\'figure\').hidden=true"></a><figcaption>원문 그림 · '+(n===25?'Fig. 3 구조도, 아래 해설은 Fig. 1':n===29?'Fig. 2 · arXiv v2, 수식은 v1':n===13?'Fig. 2 왼쪽':d[1].match(/Fig(?:ure|\.)\s*\d+/)?.[0]||'arXiv')+' · 클릭하여 확대</figcaption></figure>':'')+
 '<p>'+esc(d[1])+'</p><details data-src="'+src+'" ontoggle="openPDF(this)"><summary>이곳에서 논문 펼치기</summary><p>브라우저에서 PDF가 보이지 않으면 '+link(src,'새 탭에서 열기')+'를 이용하세요. 판본에 따라 쪽수가 다르면 위의 번호를 찾으세요.</p></details>'+
 '<h3 id="evidence">'+(theory?'원문이 제시한 근거':'실험에서 확인한 것과 한계')+'</h3>'+chart(n)+'<p>'+esc(d[2])+'</p>'+
 '<div class="box checkread"><small>직접 설명해 보기</small><p><b>'+esc(d[13])+'</b></p><details><summary>풀이와 대조하기</summary><p>'+esc(d[14])+'</p></details></div></section><h3>개념 복습과 수치 실습</h3>'
}
