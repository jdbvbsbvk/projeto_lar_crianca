(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {phases,objects}=window.GAME_DATA;
  const config=window.GAME_CONFIG;
  const game=new window.BasketGame(phases);
  const dialog=$('game-dialog');
  let screen='home',selected=null,busy=false,sound=!!config.soundInitiallyEnabled,audio=null;
  let pointer=null,ghost=null,dragScroll=null,dialogKind='',lastFocus=null,feedbackTimer=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.toggle('touch-controls',navigator.maxTouchPoints>0);
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=id=>`<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const asset=path=>window.GAME_ASSETS?.[path]||path;
  const imageFor=id=>asset(`assets/objetos/${id}.png`);
  function announce(text) { $('announcer').textContent=text; }
  function showScreen(name) {
    cancelDrag(); screen=name;
    document.querySelectorAll('.screen').forEach(el=>{el.hidden=el.id!==`screen-${name}`;});
    $('home-button').hidden=name==='home';
    document.body.dataset.screen=name;
    window.scrollTo(0,0);
    const heading=$(`screen-${name}`).querySelector('h1');
    if(name!=='home') heading?.focus({preventScroll:true});
  }
  function tone(kind) {
    if(!sound) return;
    try {
      audio ||= new (window.AudioContext||window.webkitAudioContext)();
      audio.resume();
      const now=audio.currentTime;
      const notes=kind==='wrong'?[294,247]:kind==='win'?[523,659,784,1047]:[659,880];
      notes.forEach((freq,i)=>{
        const oscillator=audio.createOscillator(),gain=audio.createGain();
        oscillator.type='sine';oscillator.frequency.value=freq;
        gain.gain.setValueAtTime(0,now+i*.105);
        gain.gain.linearRampToValueAtTime(.065,now+i*.105+.015);
        gain.gain.exponentialRampToValueAtTime(.001,now+i*.105+.22);
        oscillator.connect(gain);gain.connect(audio.destination);
        oscillator.start(now+i*.105);oscillator.stop(now+i*.105+.23);
      });
    } catch (_) { /* Text feedback remains available when audio is unsupported. */ }
  }
  function soundButton() {
    $('sound-button').innerHTML=icon(sound?'sound':'muted');
    $('sound-button').setAttribute('aria-label',sound?'Silenciar sons':'Ativar sons');
    $('sound-button').setAttribute('title',sound?'Silenciar sons':'Ativar sons');
    $('sound-button').setAttribute('aria-pressed',String(sound));
  }
  function closeDialog() { dialog.close();dialogKind='';if(lastFocus?.isConnected) lastFocus.focus({preventScroll:true}); }
  function modal(kind,html,actions) {
    cancelDrag();lastFocus=document.activeElement;
    if(dialog.open) dialog.close();
    dialogKind=kind;$('dialog-content').innerHTML=html;
    for(const [id,action] of Object.entries(actions||{})) $(id).addEventListener('click',action);
    dialog.showModal();
  }
  const modalButtons=buttons=>`<div class="dialog-buttons">${buttons.map(([id,text,kind='primary'])=>`<button class="button ${kind}" id="${id}">${text}</button>`).join('')}</div>`;
  function introduction() {
    const p=game.phase;
    modal('intro',`<img class="dialog-portrait" src="${asset(`assets/personagens/${p.portrait}.png`)}" alt="${p.guide}"><h2 class="dialog-title" id="dialog-title">${p.title}</h2><p class="dialog-copy">${p.intro}</p>${modalButtons([['intro-play','Vamos lá!']])}`,{'intro-play':()=>{closeDialog();$('phase-title').focus({preventScroll:true});}});
  }
  function renderPhase() {
    const p=game.phase;selected=null;busy=false;
    document.documentElement.style.setProperty('--phase',p.color);
    $('phase-position').textContent=`Fase ${game.phaseIndex+1} de 4`;
    $('phase-title').textContent=p.title;
    $('guide-image').src=asset(`assets/personagens/${p.portrait}.png`);
    $('guide-image').alt=p.guide;$('guide-name').textContent=p.guide;
    $('guide-message').textContent=p.short;$('basket-label').textContent=p.name;
    $('phase-path').innerHTML=phases.map((phase,i)=>`<li class="${i===game.phaseIndex?'current':i<game.phaseIndex?'done':''}" ${i===game.phaseIndex?'aria-current="step"':''}><span class="path-circle">${i<game.phaseIndex?icon('check'):i+1}</span><span>${phase.name}</span></li>`).join('');
    $('object-grid').innerHTML=game.order.map(id=>`<button class="object" data-item="${id}" aria-label="Selecionar ${objects[id]}" aria-pressed="false"><img src="${imageFor(id)}" alt="" draggable="false"><span class="object-name">${objects[id]}</span><span class="drag-handle" aria-hidden="true" title="Arrastar">${icon('hand')}</span></button>`).join('');
    $('object-grid').querySelectorAll('.object').forEach(button=>{
      button.addEventListener('click',()=>{if(button.dataset.dragged==='true'){delete button.dataset.dragged;return;}choose(button.dataset.item);});
      button.addEventListener('pointerdown',event=>pointerDown(event,button));
    });
    $('basket-items').innerHTML='';$('selection-status').textContent='';
    $('basket-target').classList.remove('ready','drop-hover');$('basket-prompt').textContent='Solte os itens aqui';
    updateStats();
  }
  function updateStats() {
    $('score-value').textContent=game.score;
    $('found-value').textContent=game.found.size;
    $('progress-fill').style.width=`${game.found.size*20}%`;
    $('progress-bar').setAttribute('aria-valuenow',game.found.size);
    $('lives').setAttribute('aria-label',`${game.lives} ${game.lives===1?'vida restante':'vidas restantes'}`);
    $('lives').innerHTML=[0,1,2].map(i=>`<svg aria-hidden="true" class="${i>=game.lives?'empty':''}"><use href="#i-heart"/></svg>`).join('');
    $('basket-target').setAttribute('aria-disabled',String(game.status!=='playing'));
  }
  function choose(id) {
    if(busy||dialog.open||game.status!=='playing'||game.found.has(id)||game.rejected.has(id))return;
    selected=selected===id?null:id;
    document.querySelectorAll('.object').forEach(button=>{
      const active=button.dataset.item===selected;
      button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));
    });
    $('basket-target').classList.toggle('ready',!!selected);
    $('basket-prompt').textContent=selected?'Toque aqui para colocar':'Solte os itens aqui';
    $('selection-status').textContent=selected?`${objects[selected]} selecionado. Toque na cesta para colocar.`:'Escolha um objeto para começar.';
  }
  function put(id) {
    if(busy||dialog.open)return;
    const result=game.put(id);if(result.type==='ignored')return;
    busy=true;selected=null;
    const button=document.querySelector(`[data-item="${id}"]`);
    document.querySelectorAll('.object.selected').forEach(el=>{el.classList.remove('selected');el.setAttribute('aria-pressed','false');});
    $('basket-target').classList.remove('ready','drop-hover');$('basket-prompt').textContent='Solte os itens aqui';
    button.disabled=true;
    if(result.type==='correct') {
      button.classList.add('collected');button.setAttribute('aria-label',`${objects[id]}: colocado na cesta`);
      button.insertAdjacentHTML('beforeend',`<span class="item-state">${icon('check')}</span>`);
      const img=document.createElement('img');img.src=imageFor(id);img.alt=objects[id];$('basket-items').append(img);
      $('guide-message').textContent=`${objects[id]} é um dos itens desta cesta. ${game.found.size} de 5 encontrados!`;
      $('selection-status').textContent=`${objects[id]} entrou na cesta! +10 pontos.`;
      tone(result.won?'win':'correct');pointPop();
    } else {
      button.classList.add('rejected','shake');button.setAttribute('aria-label',`${objects[id]}: já testado, pertence a outra cesta`);
      button.insertAdjacentHTML('beforeend',`<span class="item-state">${icon('cross')}</span>`);
      $('guide-message').textContent=game.phase.error;
      $('selection-status').textContent=`${objects[id]} combina com outra cesta. ${game.lives} ${game.lives===1?'vida restante':'vidas restantes'}.`;
      tone('wrong');
    }
    updateStats();announce($('selection-status').textContent);
    // Move keyboard focus away from the now-disabled object, preserving the grid position.
    if(document.activeElement===button) {
      const next=[...$('object-grid').querySelectorAll('.object')].find(el=>!el.disabled);
      next?.focus({preventScroll:true});
    }
    clearTimeout(feedbackTimer);
    feedbackTimer=setTimeout(()=>{
      busy=false;button.classList.remove('shake');
      if(result.won||result.lost)resultDialog(result.won);
    },result.won||result.lost?650:290);
  }
  function resultDialog(won) {
    if(won) {
      celebrate();
      modal('result',`<div class="dialog-icon">${icon('check')}</div><h2 class="dialog-title" id="dialog-title">Cesta completa!</h2><p class="dialog-copy">${game.phase.success}</p><p class="dialog-score">5 itens · +50 pontos nesta fase</p>${modalButtons([['next-phase',game.phaseIndex===3?'Concluir a missão':'Próxima cesta']])}`,{'next-phase':()=>{
        closeDialog();game.next();
        if(game.status==='finished')ending();else{renderPhase();window.scrollTo(0,0);introduction();}
      }});
    } else {
      modal('result',`<img class="dialog-portrait" src="${asset(`assets/personagens/${game.phase.portrait}.png`)}" alt="${game.phase.guide}"><h2 class="dialog-title" id="dialog-title">Vamos tentar de novo?</h2><p class="dialog-copy">A gente aprende a cada escolha! Você vai ganhar 3 novos corações para montar esta cesta. As cestas que já completou continuam guardadas.</p>${modalButtons([['retry-phase','Tentar novamente']])}`,{'retry-phase':()=>{closeDialog();game.retry();renderPhase();window.scrollTo(0,0);$('phase-title').focus({preventScroll:true});}});
    }
  }
  function ending() {
    $('final-score-value').textContent=game.score;
    showScreen('ending');tone('win');celebrate();announce('Missão completa! Quatro cestas montadas, 200 pontos.');
  }
  function help() {
    if(dialog.open||busy||game.status==='won'||game.status==='lost')return;
    modal('help',`<h2 class="dialog-title" id="dialog-title">Como jogar</h2><div class="dialog-help"><p><strong>Monte a cesta da fase.</strong> Há 10 objetos misturados. Encontre os 5 que pertencem à categoria e arraste até a cesta.</p><p><strong>No celular:</strong> deslize sobre os objetos para ver a lista. Para arrastar um item, use o ícone de mão no canto dele. Ou toque no objeto e depois na cesta.</p><p><strong>Com teclado:</strong> use Tab para navegar e Enter ou espaço para selecionar e colocar. Escape cancela a seleção.</p><p><strong>Cada escolha ensina.</strong> Um acerto vale 10 pontos. Um objeto de outra categoria custa 1 dos seus 3 corações e fica marcado. Se precisar, repita a fase.</p><p>Não há cronômetro. Você pode silenciar os sons no botão do alto da tela.</p></div>${modalButtons([['close-help','Entendi']])}`,{'close-help':closeDialog});
  }
  function homeRequest(event) {
    event?.preventDefault();if(busy||dialog.open)return;
    if(screen==='game') {
      modal('home',`<h2 class="dialog-title" id="dialog-title">Voltar ao início?</h2><p class="dialog-copy">A partida atual será reiniciada. Você também pode continuar montando sua cesta.</p>${modalButtons([['keep-playing','Continuar jogando'],['confirm-home','Voltar ao início','secondary']])}`,{'keep-playing':closeDialog,'confirm-home':()=>{closeDialog();game.reset();showScreen('home');$('play-button').focus({preventScroll:true});}});
    }else{game.reset();showScreen('home');$('play-button').focus({preventScroll:true});}
  }
  function donate() {
    let url=null;
    try{const candidate=new URL(config.donationUrl);if(['https:','http:'].includes(candidate.protocol))url=candidate.href;}catch(_){}
    if(url){window.open(url,'_blank','noopener,noreferrer');return;}
    modal('donation',`<div class="dialog-icon">${icon('heart')}</div><h2 class="dialog-title" id="dialog-title">Seu carinho pode ir além!</h2><p class="dialog-copy">${escape(config.donationMessage)}</p>${modalButtons([['close-donation','Entendi']])}`,{'close-donation':closeDialog});
  }
  function pointPop() {
    if(reduced)return;
    const rect=$('basket-target').getBoundingClientRect(),el=document.createElement('span');
    el.className='point-pop';el.textContent='+10';el.style.left=`${rect.x+rect.width/2}px`;el.style.top=`${rect.y+70}px`;
    document.body.append(el);el.addEventListener('animationend',()=>el.remove(),{once:true});
  }
  function celebrate() {
    if(reduced)return;
    const holder=$('confetti');holder.innerHTML='';
    for(let i=0;i<35;i++) {
      const piece=document.createElement('i');piece.style.left=`${Math.random()*100}%`;
      piece.style.setProperty('--piece',['#ed3e8a','#ffaf1a','#7361b9','#60905a'][i%4]);
      piece.style.setProperty('--delay',`${Math.random()*.3}s`);piece.style.setProperty('--drift',`${Math.random()*220-110}px`);holder.append(piece);
    }
    setTimeout(()=>holder.replaceChildren(),2300);
  }
  function pointerDown(event,button) {
    if(event.button!==0||busy||dialog.open||button.disabled||game.status!=='playing'||pointer)return;
    // The item body scrolls naturally on touch. The hand is an explicit drag area.
    if(event.pointerType==='touch'&&!event.target.closest('.drag-handle'))return;
    pointer={id:button.dataset.item,element:button,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,x:event.clientX,y:event.clientY,dragging:false};
    button.setPointerCapture(event.pointerId);
  }
  function inBasket(x,y) {const r=$('basket-target').getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;}
  function movePointer(event) {
    if(!pointer||pointer.pointerId!==event.pointerId)return;
    pointer.x=event.clientX;pointer.y=event.clientY;
    if(!pointer.dragging&&Math.hypot(pointer.x-pointer.startX,pointer.y-pointer.startY)>8) {
      pointer.dragging=true;pointer.element.classList.add('drag-source');document.body.classList.add('is-dragging');
      ghost=document.createElement('img');ghost.className='drag-ghost';ghost.src=imageFor(pointer.id);ghost.alt='';document.body.append(ghost);
      dragScroll=requestAnimationFrame(scrollDrag);
    }
    if(pointer.dragging) {
      event.preventDefault();ghost.style.left=`${pointer.x}px`;ghost.style.top=`${pointer.y}px`;
      $('basket-target').classList.toggle('drop-hover',inBasket(pointer.x,pointer.y));
    }
  }
  function scrollDrag() {
    if(!pointer?.dragging)return;
    if(pointer.y<90)window.scrollBy(0,-12);
    else if(pointer.y>innerHeight-75)window.scrollBy(0,12);
    dragScroll=requestAnimationFrame(scrollDrag);
  }
  function pointerUp(event) {
    if(!pointer||pointer.pointerId!==event.pointerId)return;
    const {id,element,dragging}=pointer;
    const valid=dragging&&inBasket(event.clientX,event.clientY);
    if(dragging){element.dataset.dragged='true';setTimeout(()=>delete element.dataset.dragged,0);}
    cancelDrag();
    if(valid)put(id);
    else if(dragging){$('selection-status').textContent='Solte dentro da cesta. Você não perdeu nenhuma vida.';announce($('selection-status').textContent);}
  }
  function cancelDrag() {
    if(pointer){pointer.element.classList.remove('drag-source');try{pointer.element.releasePointerCapture(pointer.pointerId);}catch(_){}pointer=null;}
    ghost?.remove();ghost=null;if(dragScroll)cancelAnimationFrame(dragScroll);dragScroll=null;
    document.body.classList.remove('is-dragging');$('basket-target').classList.remove('drop-hover');
  }
  $('play-button').addEventListener('click',()=>showScreen('instructions'));
  $('begin-button').addEventListener('click',()=>{game.reset();game.start();renderPhase();showScreen('game');introduction();});
  $('basket-target').addEventListener('click',()=>{if(selected)put(selected);else if(game.status==='playing'){ $('selection-status').textContent='Primeiro escolha um objeto. Depois toque na cesta.';announce($('selection-status').textContent);}});
  $('help-button').addEventListener('click',help);
  $('home-button').addEventListener('click',homeRequest);$('brand-home').addEventListener('click',homeRequest);
  $('sound-button').addEventListener('click',()=>{sound=!sound;soundButton();if(sound)tone('correct');});
  $('donate-button').addEventListener('click',donate);
  $('again-button').addEventListener('click',()=>{game.reset();showScreen('home');$('play-button').focus({preventScroll:true});});
  $('fullscreen-button').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(_){announce('A tela cheia não está disponível neste navegador.');}});
  if(!document.documentElement.requestFullscreen)$('fullscreen-button').hidden=true;
  document.addEventListener('pointermove',movePointer,{passive:false});
  document.addEventListener('pointerup',pointerUp);
  document.addEventListener('pointercancel',cancelDrag);
  window.addEventListener('blur',cancelDrag);window.addEventListener('resize',cancelDrag);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!dialog.open){cancelDrag();if(selected)choose(selected);}});
  dialog.addEventListener('cancel',event=>{if(['intro','result'].includes(dialogKind))event.preventDefault();else{event.preventDefault();closeDialog();}});
  soundButton();showScreen('home');
})();
