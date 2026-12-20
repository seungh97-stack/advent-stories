const $=id=>document.getElementById(id);const API='https://script.google.com/macros/s/AKfycby2xUWDciIjZ35-OxHnZfId4mkNOMgvchl3Fc4Yc4BoOR4PGOE1gw6cr5lNCWFuKPll/exec';const programId='ADVENT2026';let ticket='',token='',earned=new Set(),day=1;const today=new Date(Date.now()+9*3600000).toISOString().slice(0,10);const open=i=>today>='2026-12-'+String(i).padStart(2,'0');async function api(action,args={}){const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action,...args})});const j=await r.json();if(!j.ok){const e=Error(j.message||'요청 실패');e.server=true;throw e;}return j}function render(){ $('grid').replaceChildren();const im=document.createElement('img'),base=String(day).padStart(2,'0');im.src=earned.has(day)?base+'.webp':base+' ('+(day===25?1:day+1)+').webp';im.onerror=()=>{im.onerror=null;im.src=base+'.webp';im.style.filter=earned.has(day)?'none':'grayscale(1)'};im.alt=day+'일차 스탬프';im.style.cssText='width:85px;height:85px;object-fit:contain';$('grid').append(im);$('count').textContent=earned.has(day)?day+'일차 스탬프 획득!':day+'일차 스탬프 미획득';$('progress').style.width=earned.size*4+'%'}function board(n='손님'){ $('login').hidden=true;$('board').hidden=false;$('welcome').textContent=n+'의 스탬프판';$('exit').textContent=token?'로그아웃 / 사용자 전환':'스탬프 모으기';render()}function login(){ $('board').hidden=true;$('login').hidden=false;$('form').hidden=false;$('choose').hidden=true;$('error').textContent='';$('form').reset();ticket=''}function options(el,items,placeholder){el.replaceChildren(new Option(placeholder,''));for(const [v,l] of items)el.add(new Option(l,v))}async function task(fn){try{$('error').textContent='불러오는 중…';await fn();$('error').textContent=''}catch(e){$('error').textContent=e.message||'연결 실패'}}$('form').onsubmit=e=>{e.preventDefault();task(async()=>{const r=await api('entry',{code:$('code').value});ticket=r.ticket;$('code').value='';const g=await api('groups',{ticket});options($('group'),g.groups.map(x=>[x,x]),'학년 선택');options($('name'),[],'이름 선택');$('sign').disabled=true;$('form').hidden=true;$('choose').hidden=false})};$('group').onchange=()=>{options($('name'),[],'이름 선택');$('sign').disabled=true;if(!$('group').value)return;task(async()=>{const g=$('group').value;const r=await api('names',{ticket,group:g});if(g===$('group').value)options($('name'),r.students.map(x=>[x.id,x.label]),'이름 선택')})};$('name').onchange=()=>$('sign').disabled=!$('name').value;async function status(){const r=await api('status',{token,programId});earned=new Set((r.stamps||[]).map(x=>Number(typeof x==='object'?x.day:x)));board(r.name)}$('sign').onclick=()=>task(async()=>{const r=await api('login',{ticket,studentId:$('name').value});token=r.token;localStorage.setItem('adventSession',token);await status();if(pending){$('detail').hidden=false;$('sample').textContent='스탬프 받기';$('sample').click();}});$('guest').onclick=()=>{board();if(pending)$('detail').hidden=false;};$('exit').onclick=async()=>{if(token){try{await api('logout',{token})}catch(e){}token='';localStorage.removeItem('adventSession');earned.clear()}login()};let pending=false,finished=new Set();
const MISSIONS=window.DAY_MISSIONS;
function buildGames(){
  const root=$('games'); let n=0,p,f,locked=false;
  const el=(tag,parent,t='',cls='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cls;parent.append(e);return e};
  const btn=(parent,t,fn)=>{const b=el('button',parent,t);b.type='button';b.onclick=()=>{if(!locked)fn(b)};return b};
  const shuffle=x=>{x=[...x];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
  const names={quiz:'퀴즈',route:'길 찾기',picture:'그림 퍼즐',echo:'신호 기억',sort:'분류',find:'나팔 찾기',pattern:'리듬 퍼즐',match:'짝 맞추기',order:'순서',clock:'시계 여행',card:'초대장',word:'글자 퍼즐'};
  const steps=el('div',root,'','steps');
  MISSIONS.forEach((m,i)=>el('span',steps,(i+1)+' · '+names[m.type]));
  const say=t=>f.textContent=t;
  function done(t){
    if(locked)return;locked=true;finished.add(n);say('✓ '+t);steps.children[n].className='complete';p.querySelectorAll('button').forEach(b=>b.disabled=true);
    $('msg').textContent='미션 '+(n+1)+' / 3 완료';
    if(n<2){const next=el('button',p,'다음 미션 →','next');next.type='button';next.onclick=()=>{next.disabled=true;p.remove();n++;start()}}
    else{el('div',p,day===25?'🎄 기쁜 성탄 되세요! 오늘의 마지막 미션까지 성공했어요!':'🎉 세 미션 모두 성공!','finish');pending=true;$('sample').hidden=false;$('sample').textContent=token?'스탬프 받기':'로그인하고 스탬프 받기'}
  }
  function start(){
    locked=false; const m=MISSIONS[n];steps.children[n].className='active';
    p=el('div',root,'','game newgame final-mission');el('h3',p,(n+1)+'. '+m.title);el('p',p,m.prompt,'mission-prompt');
    const area=el('div',p,'','mission-area');f=el('p',p,'','feedback');f.setAttribute('aria-live','polite');
    const choices=(items,fn,cls='mission-options')=>{const wrap=el('div',area,'',cls);return items.map((x,i)=>btn(wrap,x,b=>fn(i,b)))};
    if(m.type==='quiz'){
      const im=document.createElement('img');im.src=m.image||String(day).padStart(2,'0')+'.webp';im.alt=m.imageAlt||window.DAY_STORY.title;im.className=m.credit?'mission-symbol mission-photo':'mission-symbol';if(m.credit)im.referrerPolicy='no-referrer';area.append(im);
      if(m.credit){const cap=el('div',area,'','mission-photo-credit');const source=el('a',cap,'사진: 국립국어원');source.href=m.sourceUrl;source.target='_blank';source.rel='noopener noreferrer';cap.append(' · ');const license=el('a',cap,'CC BY-SA 2.0 KR');license.href=m.licenseUrl;license.target='_blank';license.rel='noopener noreferrer';im.addEventListener('error',()=>{im.hidden=true;source.textContent='구유 사진 보기 (국립국어원)';},{once:true});}
      const cards=choices(m.choices,i=>i===m.answer?done(m.success):say('다시 골라 보세요!'),'mission-options picture-choices');
      cards.forEach((b,i)=>{b.textContent='';const icon=el('span',b,m.icons?.[i]||'','choice-icon');icon.setAttribute('aria-hidden','true');el('span',b,m.choices[i],'choice-label');b.setAttribute('aria-label',m.choices[i])});
    }else if(m.type==='route'){
      const walls=new Set([1,5,11,13]),target=15,board=el('div',area,'','route-board'),trail=[0];let pos=0;
      const tiles=Array.from({length:16},(_,i)=>btn(board,'',()=>{
        if(walls.has(i)||Math.abs(i%4-pos%4)+Math.abs(Math.floor(i/4)-Math.floor(pos/4))!==1)return say('바로 옆 길로 이동해요.');
        pos=i;trail.push(i);draw();if(pos===target)done('베들레헴에 무사히 도착했어요!');else say('한 걸음씩 함께 가요.')
      }));
      function draw(){tiles.forEach((b,i)=>{b.className=i===pos?'traveller':walls.has(i)?'stone':trail.includes(i)?'visited':'';b.textContent=i===pos?'👣':walls.has(i)?'🪨':i===target?'🏠':i===0?'출발':trail.includes(i)?'✦':'·';b.disabled=walls.has(i)||i===pos;b.setAttribute('aria-label',i===pos?'현재 위치':walls.has(i)?'돌':i===target?'베들레헴':'길 '+(i+1))})}
      el('p',area,'👣 현재 위치 · 🏠 베들레헴','mission-note');btn(area,'처음부터',()=>{pos=0;trail.splice(1);draw();say('')});draw();
    }else if(m.type==='picture'){
      const im=document.createElement('img');im.src=m.image;im.alt='완성 그림';im.className='puzzle-ref';area.append(im);
      const layout=el('div',area,'','puzzle-layout'),left=el('div',layout,'','puzzle-side'),right=el('div',layout,'','puzzle-side');
      el('p',left,'놓을 자리','puzzle-label');el('p',right,'그림 조각','puzzle-label');
      const grid=el('div',left,'','puzzle-grid'),tray=el('div',right,'','puzzle-grid');let selected=-1,count=0;const pieces=[];
      const paint=(b,i)=>{b.style.backgroundImage='url('+m.image+')';b.style.backgroundSize='300% 300%';b.style.backgroundPosition=(i%3*50)+'% '+Math.floor(i/3)*50+'%';b.textContent=''};
      Array.from({length:9},(_,i)=>{const b=btn(grid,'?',z=>{if(selected!==i)return say('조각과 맞는 자리를 찾아요.');paint(z,i);z.disabled=true;pieces[i].disabled=true;pieces[i].style.visibility='hidden';selected=-1;if(++count===9)done('구유 그림을 완성했어요!');else say(count+' / 9')});b.dataset.slot=i;b.setAttribute('aria-label','그림 자리 '+(i+1))});
      shuffle([0,1,2,3,4,5,6,7,8]).forEach(i=>{const b=btn(tray,'',z=>{selected=i;pieces.forEach(x=>x.classList.remove('chosen'));z.classList.add('chosen');say('알맞은 자리를 골라요.')});pieces[i]=b;paint(b,i);b.dataset.piece=i;b.setAttribute('aria-label','그림 조각 '+(i+1))});
    }else if(m.type==='echo'){
      let round=0,k=0,ready=false;const score=el('p',area,'','mission-note'),signal=el('div',area,'','signal-strip'),control=btn(area,'기억했어요!',()=>{ready=true;control.hidden=true;signal.textContent='?';keys.forEach(b=>b.disabled=false);say('신호를 순서대로 눌러요.')});
      const keys=choices(m.symbols,i=>{if(!ready)return;if(i!==m.rounds[round][k]){say('다시 보고 기억해요!');load();return}k++;signal.textContent=m.rounds[round].slice(0,k).map(x=>m.symbols[x]).join(' ');if(k===m.rounds[round].length){if(++round===m.rounds.length)done('천사의 신호를 모두 기억했어요!');else{say('좋아요! 다음 신호예요.');load()}}else say(k+' / '+m.rounds[round].length)},'mission-icons');
      function load(){k=0;ready=false;score.textContent='신호 '+(round+1)+' / '+m.rounds.length;signal.textContent=m.rounds[round].map(i=>m.symbols[i]).join(' ');control.hidden=false;keys.forEach(b=>b.disabled=true)}load();
    }else if(m.type==='find'){
      let count=0;const total=m.items.filter(x=>x===m.target).length;
      const score=el('p',area,'','find-count');score.setAttribute('aria-live','polite');
      const board=el('div',area,'','find-grid');
      const labels={'🎺':'나팔','🔔':'종','🥁':'북','🎸':'기타','🎹':'건반','🪇':'마라카스','🎻':'바이올린'};
      const draw=()=>{score.textContent='🎺 '+count+' / '+total};draw();
      shuffle(m.items).forEach(x=>{const b=btn(board,x,z=>{if(x!==m.target){say('나팔을 찾아 보세요!');return}z.textContent='⭐';z.className='found';z.disabled=true;z.setAttribute('aria-label','찾은 나팔');count++;draw();if(count===total)done(m.success);else say('잘했어요!');});b.setAttribute('aria-label',labels[x]||x);});
    }else if(m.type==='sort'){
      let k=0;const cards=shuffle(m.cards),score=el('p',area,'','mission-note'),card=el('div',area,'','signal-strip text-card');
      choices(m.labels,i=>{if(i!==cards[k][1])return say('다시 골라 보세요!');if(++k===cards.length)done('모든 카드를 바르게 분류했어요!');else{draw();say('좋아요! 다음 카드예요.')}},'mission-options sort-options');
      function draw(){score.textContent='카드 '+(k+1)+' / '+cards.length;card.textContent=cards[k][0]}draw();
    }else if(m.type==='pattern'){
      let k=0;const score=el('p',area,'','mission-note'),line=el('div',area,'','signal-strip');
      choices(m.symbols,i=>{if(i!==m.rounds[k].answer)return say('반복되는 순서를 잘 살펴봐요.');if(++k===m.rounds.length)done('성탄 음악대의 리듬을 모두 완성했어요!');else{draw();say('좋아요! 다음 리듬이에요.')}},'mission-icons');
      function draw(){score.textContent='리듬 '+(k+1)+' / '+m.rounds.length;line.replaceChildren();m.rounds[k].seq.forEach(i=>el('span',line,i<0?'?':m.symbols[i],i<0?'missing':''))}draw();
    }else if(m.type==='match'){
      const board=el('div',area,'','matchboard'),left=el('div',board,'','matchcol'),right=el('div',board,'','matchcol');const colors=['#b85e58','#43856a','#a78039'];
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','matchlines');board.prepend(svg);let sel=-1;const a=[],b=[],found=new Set();
      function draw(){svg.replaceChildren();const r=board.getBoundingClientRect();svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height);found.forEach(i=>{const x=a[i].getBoundingClientRect(),y=b[i].getBoundingClientRect(),line=document.createElementNS(svg.namespaceURI,'line');for(const [key,v] of Object.entries({x1:x.right-r.left,y1:x.top+x.height/2-r.top,x2:y.left-r.left,y2:y.top+y.height/2-r.top,stroke:colors[i],'stroke-width':4}))line.setAttribute(key,v);svg.append(line)})}
      m.pairs.forEach((x,i)=>a[i]=btn(left,x[0],z=>{sel=i;a.forEach(y=>y.classList.remove('chosen'));z.classList.add('chosen')}));
      shuffle(m.pairs.map((_,i)=>i)).forEach(i=>b[i]=btn(right,m.pairs[i][1],z=>{if(sel!==i)return say('왼쪽 카드와 맞는 뜻을 찾아요.');found.add(i);a[i].disabled=z.disabled=true;a[i].className=z.className='done';a[i].style.setProperty('--pair',colors[i]);z.style.setProperty('--pair',colors[i]);sel=-1;draw();if(found.size===m.pairs.length)done('모두 연결했어요!');else say('짝을 찾았어요!')}));
      if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>{if(!board.isConnected){ro.disconnect();return}draw()});ro.observe(board)}
    }else if(m.type==='clock'){
      let angle=0,raw=0,last=null,dragging=false,highest=-1;
      const date=el('p',area,'','clock-date'),dial=el('div',area,'','mass-clock');
      dial.setAttribute('role','img');dial.setAttribute('aria-label','24시간 하루 시계');
      const polar=(z,a,r)=>{const rad=a*Math.PI/180;z.style.left=(50+r*Math.sin(rad))+'%';z.style.top=(50-r*Math.cos(rad))+'%';};
      for(let i=0;i<24;i++){const tick=el('span',dial,'','clock-tick');polar(tick,i*15,46);tick.style.transform='translate(-50%,-50%) rotate('+(i*15)+'deg)'}
      [[0,'12시'],[90,'18시'],[180,'0시'],[270,'6시']].forEach(([a,t])=>{const z=el('span',dial,t,'clock-label');polar(z,a,37)});
      const markers=m.checkpoints.map((cp,i)=>{const z=el('span',dial,String(i+1),'clock-marker');polar(z,cp.hour*15,30);return z});
      const hand=el('div',dial,'','clock-hand');el('div',dial,'','clock-center');
      const scene=el('div',area,'','clock-scene');scene.setAttribute('aria-live','polite');
      const icon=el('span',scene,'⏳','scene-icon'),message=el('span',scene,'성탄을 기다려요!');
      const stages=el('div',area,'','clock-stages'),badges=m.checkpoints.map((cp,i)=>el('div',stages,(i+1)+' · '+cp.name,'clock-stage'));
      const controls=el('div',area,'','clock-controls');btn(controls,'시계 조금씩 돌리기',()=>{raw=Math.min(360,angle+45);advance(raw)});
      el('p',area,'시계는 하루의 흐름을 보여주는 예시예요. 미사 시간은 성당마다 달라요.','clock-note');
      function advance(a){
        if(locked)return;angle=Math.max(angle,Math.min(360,a));if(angle>=358)angle=360;
        hand.style.transform='rotate('+angle+'deg)';
        const elapsed=Math.min(24,Math.floor(angle/15)),h=(12+elapsed)%24,dayLabel=elapsed<12?'24일':'25일';
        date.textContent=dayLabel+' '+(h<12?'오전 ':'오후 ')+(h%12||12)+'시';
        let reached=-1;m.checkpoints.forEach((cp,i)=>{if(angle>=cp.hour*15){reached=i;markers[i].className='clock-marker hit';markers[i].textContent='✓';badges[i].className='clock-stage hit';badges[i].textContent='✓ '+cp.name;}});
        if(reached>highest){highest=reached;const cp=m.checkpoints[reached];icon.textContent=cp.icon;message.textContent=cp.name+' · '+cp.message;}
        if(angle===360){done(m.success);}
      }
      function bearing(e){const r=dial.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.hypot(x,y)<10)return null;return (Math.atan2(x,-y)*180/Math.PI+360)%360}
      dial.addEventListener('pointerdown',e=>{if(locked||e.isPrimary===false)return;const a=bearing(e);if(a===null)return;dragging=true;last=a;raw=angle;if(dial.setPointerCapture)try{dial.setPointerCapture(e.pointerId)}catch{}});
      dial.addEventListener('pointermove',e=>{if(!dragging||locked||e.isPrimary===false)return;const a=bearing(e);if(a===null)return;const delta=(a-last+540)%360-180;last=a;raw=Math.max(0,Math.min(360,raw+delta));advance(raw)});
      const stop=()=>{dragging=false;last=null;raw=angle};dial.addEventListener('pointerup',stop);dial.addEventListener('pointercancel',stop);dial.addEventListener('lostpointercapture',stop);
      advance(0);
    }else if(m.type==='order'&&m.guided){
      let k=0;const strip=el('div',area,'','guided-timeline');
      const slots=m.items.map((x,i)=>{const z=el('div',strip,'','guided-time');el('span',z,m.icons[i],'sky');el('span',z,m.times[i],'time-label');return z});
      if(m.clockExample)el('p',area,'시각은 예시예요. 성당마다 미사 시간이 달라요.','mission-note');
      const wrap=el('div',area,'','mission-options guided-choices');
      const draw=()=>slots.forEach((z,i)=>{z.className='guided-time'+(i<k?' filled':i===k?' current':'');z.setAttribute('aria-current',i===k?'step':'false')});draw();
      shuffle(m.items.map((_,i)=>i)).forEach(i=>{const z=btn(wrap,'',b=>{if(i!==k)return say('노란 칸과 같은 시계를 찾아요!');b.disabled=true;b.className='picked';slots[k].querySelector('.time-label').textContent=m.times[k]+' ✓';k++;draw();if(k===m.items.length)done('전야 미사부터 낮 미사까지 완성했어요!');else say('잘했어요! 다음 시계를 찾아요.');});el('span',z,m.icons[i],'sky');el('span',z,m.items[i].slice(m.icons[i].length).trim(),'time-label');z.setAttribute('aria-label',m.items[i]);});
    }else if(m.type==='order'){
      let k=0;const strip=el('div',area,'','timeline-strip');const slots=m.items.map((_,i)=>el('div',strip,(i+1)+' · ?','timeline-slot'));
      const wrap=el('div',area,'','mission-options');shuffle(m.items).forEach(x=>btn(wrap,x,z=>{if(x!==m.items[k])return say('앞에 오는 미사부터 생각해요.');slots[k].textContent=x;slots[k].classList.add('filled');z.disabled=true;if(++k===m.items.length)done('전야, 밤, 새벽, 낮 미사 순서로 완성했어요!');else say('다음 시간의 미사는 무엇일까요?')}));
    }else if(m.type==='card'){
      let k=0;const invitation=el('div',area,'','invitation');el('h4',invitation,'✦ 성탄 초대장 ✦');const fields=m.fields.map(x=>el('p',invitation,x.prefix+'…'));const list=el('div',area,'','mission-options');
      function draw(){list.replaceChildren();const field=m.fields[k];field.choices.forEach((x,i)=>btn(list,x,()=>{if(i!==field.answer)return say('초대장에 어울리는 말을 골라요.');fields[k].textContent=field.prefix+x;fields[k].className='filled';if(++k===m.fields.length)done('성탄의 기쁨을 함께 나누어요!');else{draw();say('다음 빈칸을 채워요.')}}))}draw();
    }else if(m.type==='word'){
      let k=0;const line=el('div',area,'','letter-slots'),slots=m.letters.map(()=>el('span',line,'?'));
      const wrap=el('div',area,'','mission-icons');shuffle(m.letters.concat(m.extras)).forEach(x=>btn(wrap,x,z=>{if(x!==m.letters[k])return say('다른 글자를 골라 보세요.');slots[k].textContent=x;slots[k].className='filled';z.disabled=true;if(++k===m.letters.length)done(m.success);else say(k+' / '+m.letters.length)}));
    }
  }
  start();
}
$('sample').onclick=async()=>{if(!pending||finished.size!==3)return;if(!token){$('detail').hidden=true;login();return;}const b=$('sample');b.disabled=true;try{const r=await api('stamp',{token,programId,day,completedGames:3});earned=new Set((r.stamps||[]).map(x=>Number(typeof x==='object'?x.day:x)));render();$('msg').textContent=r.alreadyEarned?'이미 모은 스탬프예요!':'🎉 스탬프 획득!';pending=false;b.hidden=true;if(day===25&&Array.from({length:25},(_,i)=>i+1).every(i=>earned.has(i))&&!$('all-complete')){const congrats=document.createElement('div');congrats.id='all-complete';congrats.className='finish';congrats.textContent='🌟 25일 스탬프 모두 완주! 예수님의 탄생을 함께 기뻐해요. 메리 크리스마스!';$('games').append(congrats);}}catch(e){$('msg').textContent='저장 실패: '+e.message;}finally{b.disabled=false;}};$('close').onclick=()=>location.href='index.html';day=window.DAY_STORY.day;board();try{token=localStorage.getItem('adventSession')||''}catch(e){}if(token){$('welcome').textContent='로그인 확인 중…';status().catch(e=>{if(e.server && /만료|유효하지|다시 로그인|로그인이 필요|로그인해/.test(e.message)){token='';localStorage.removeItem('adventSession');board();}else{$('welcome').textContent='로그인 확인 실패: '+e.message;const b=document.createElement('button');b.textContent='다시 연결';b.onclick=()=>location.reload();$('welcome').after(b);}});}
$('dt').textContent='12월 '+day+'일 · '+window.DAY_STORY.title;$('startmission').onclick=()=>{const audio=document.querySelector('#app audio');if(audio){audio.pause();audio.removeAttribute('src');audio.load()}$('app').replaceChildren();$('app').hidden=true;$('startmission').hidden=true;$('games').hidden=false;buildGames();};
(()=>{const day=Number(document.body.dataset.day),d=window.DAY_STORY;const app=document.querySelector('#app');const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));app.className='story';app.innerHTML=`<div class="eyebrow">성탄을 기다리는 25가지 이야기 · 12월 ${day}일</div><h1 class="heading">${esc(d.title)}</h1><section class="stage" aria-label="이야기 장면"><div class="slide card active" id="opening"><div class="symbol">✦</div><h2>${esc(d.question)}</h2></div>${d.images.map((src,i)=>`<div class="slide photo" data-image="${i}"><img data-src="${src}" alt="${day}일 이야기 그림 ${i+1}" decoding="async"></div>`).join('')}<div class="slide card" id="ending"><div class="symbol">❦</div><h2>오늘의 이야기</h2><p>${esc(d.ending)}</p></div><div class="subtitle" id="subtitle" hidden><div class="who" id="who"></div><div class="spoken" id="spoken"></div></div></section><div class="controls"><button id="play">▶ 이야기 시작하기</button><input id="seek" aria-label="재생 위치" type="range" min="0" max="1000" value="0"><span class="time" id="time">0:00</span></div><div class="hint">음성이 자동 재생되지 않으면 화면을 한 번 터치하거나 시작 버튼을 눌러주세요.</div><audio id="audio" preload="metadata" src="${d.audio}"></audio>`;const a=document.querySelector('#audio'),play=document.querySelector('#play'),seek=document.querySelector('#seek'),sub=document.querySelector('#subtitle'),slides=[...document.querySelectorAll('.slide')],who=document.querySelector('#who'),spoken=document.querySelector('#spoken'),time=document.querySelector('#time');let started=false;const intro=3.5,outro=5,available=Math.max(10,d.duration-intro-outro),weights=d.dialogues.map(x=>Math.max(8,x.text.length)),sum=weights.reduce((x,y)=>x+y,0);let cursor=intro;const segments=d.dialogues.map((x,i)=>{let start=cursor;cursor+=available*weights[i]/sum;const t=d.timings?.[i];return {...x,start:t?t.start:start,end:t?t.end:cursor}});function frame(){let t=a.currentTime||0;seek.value=Math.round(1000*t/(a.duration||d.duration));time.textContent=`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;let idx=0,dialog=null;if(started&&t>=intro&&t<d.duration-outro){idx=1+Math.min(d.images.length-1,Math.floor((t-intro)/available*d.images.length));dialog=segments.find(s=>t>=s.start&&t<s.end)}else if(started&&t>=d.duration-outro){idx=slides.length-1}slides.forEach((s,i)=>{s.classList.toggle('active',i===idx);const im=s.querySelector('img');if(!im)return;if(i===idx||i===idx+1){if(!im.hasAttribute('src'))im.src=im.dataset.src}else if(im.hasAttribute('src'))im.removeAttribute('src')});sub.hidden=!dialog;if(dialog){who.textContent=dialog.speaker;spoken.textContent=dialog.text}play.textContent=a.paused?'▶ 이야기 시작하기':'Ⅱ 일시정지'}play.onclick=async()=>{if(!a.paused){a.pause();frame();return}started=true;try{await a.play()}catch(e){play.textContent='▶ 다시 눌러 재생';}frame()};seek.oninput=()=>{started=true;a.currentTime=(Number(seek.value)/1000)*(a.duration||d.duration);frame()};a.addEventListener('timeupdate',frame);a.addEventListener('play',frame);a.addEventListener('pause',frame);a.addEventListener('ended',()=>{started=true;frame()});frame();let autoBlocked=false;function startOnInteraction(e){if(!a.isConnected||!autoBlocked||!a.paused)return;if(e.target.closest&&e.target.closest('#play, #seek'))return;started=true;a.play().then(()=>{autoBlocked=false;frame()}).catch(()=>{});}document.addEventListener('pointerdown',startOnInteraction);document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){startOnInteraction(e)}});a.play().then(()=>{started=true;frame()}).catch(()=>{autoBlocked=true;frame()});})();