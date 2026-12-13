(() => {
  'use strict';
  if (window.__cisEnhancements || new URLSearchParams(location.search).has('portal-preview')) return;
  window.__cisEnhancements = true;

  const path521 = decodeURIComponent(location.pathname).toLowerCase();
  const protected521 = /(?:^|\/)(?:textos(?:-original)?|galeria[^/]*|loja[^/]*)\.html$/.test(path521);
  const root = document.documentElement;
  const reduceSystem = matchMedia('(prefers-reduced-motion: reduce)');
  const readPref = k => {try{return localStorage.getItem(k)}catch{return null}};
  const writePref = (k,v) => {try{localStorage.setItem(k,v)}catch{}};
  let motionOff = reduceSystem.matches || readPref('mysite-motion') === 'off';
  let contrast = readPref('mysite-contrast') === 'on';
  let frame = 0;

  root.classList.add('cis-enhanced');
  const applyPrefs = () => {
    root.classList.toggle('cis-motion-off', motionOff);
    root.classList.toggle('cis-contrast', contrast);
  };
  applyPrefs();

  const main = document.querySelector('main, canvas, #scene, #gallery, .market') || document.body;
  if (!main.id) main.id = 'cis-main';
  const skip = document.createElement('a');
  skip.className = 'cis-skip';
  skip.href = `#${main.id}`;
  skip.textContent = 'Pular para o conteúdo';
  document.body.prepend(skip);

  const progress = document.createElement('div');
  progress.id = 'cis-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);

  const shell = document.createElement('aside');
  shell.id = 'cis-access';
  shell.innerHTML = `
    <section id="cis-access-panel" hidden aria-label="Controles do ambiente">
      <strong>CONTROLES DO AMBIENTE</strong>
      <div class="cis-actions">
        <button type="button" data-cis-action="motion">Movimento</button>
        <button type="button" data-cis-action="contrast">Contraste</button>
        <button type="button" data-cis-action="fullscreen">Tela cheia</button>
        <button type="button" data-cis-action="close">Fechar</button>
      </div>
      <p>Atalhos: Alt+M movimento · Alt+C contraste · Esc fecha janelas.</p>
    </section>
    <button type="button" aria-expanded="false" aria-controls="cis-access-panel" aria-label="Abrir controles do ambiente">◎</button>`;
  document.body.append(shell);

  const panel = shell.querySelector('#cis-access-panel');
  const trigger = shell.lastElementChild;
  const setPanel = open => {
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('button').focus({preventScroll: true});else if(panel.contains(document.activeElement))trigger.focus({preventScroll:true});
  };
  trigger.addEventListener('click', () => setPanel(panel.hidden));
  panel.addEventListener('click', async event => {
    const action = event.target.closest('button')?.dataset.cisAction;
    if (!action) return;
    if (action === 'motion') {
      motionOff = !motionOff;
      writePref('mysite-motion', motionOff ? 'off' : 'on');
      applyPrefs();
    } else if (action === 'contrast') {
      contrast = !contrast;
      writePref('mysite-contrast', contrast ? 'on' : 'off');
      applyPrefs();
    } else if (action === 'fullscreen') {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch (_) {}
    } else if (action === 'close') setPanel(false);
  });

  // V5.16: cartografia temática por ambiente, sem alterar seus motores.
  const route=decodeURIComponent(location.pathname).toLowerCase(), legacy=route.includes('/legado-v21/');
  const file=route.split('/').pop()||'index.html';
  const themes={
    'alquimia.html':['Alquimia','Retorta lunar','♆','113,216,174','Combine essências e observe a mudança de cor.'],
    'automatos.html':['Autômatos','Engrenagem viva','⚙','230,179,98','Investigue as peças e os mecanismos móveis.'],
    'bestiario.html':['Bestiário','Selo da criatura','◈','222,112,131','Folheie as criaturas e examine seus símbolos.'],
    'biblioteca.html':['Biblioteca','Índice arcano','✧','216,184,137','Explore os volumes e suas inscrições.'],
    'catacumbas.html':['Catacumbas','Vigília dos ecos','☾','149,168,216','Percorra as passagens e observe os sinais.'],
    'galeria de fotos.html':['Galeria de fotos','Prisma de memória','◇','194,152,237','Explore a composição e as imagens da coleção.'],
    'galeria-classica.html':['Galeria geométrica','Poliedro astral','△','131,205,225','Examine as faces, formas e planos da galeria.'],
    'galeria-prismas.html':['Galeria prismas','Refração espectral','✦','181,138,246','Interaja com as peças e suas mudanças de perspectiva.'],
    'grimorio.html':['Grimório','Marca das páginas','☽','193,152,235','Abra as folhas e procure as marcas do livro.'],
    'herbario.html':['Herbário','Raiz luminosa','✿','147,204,151','Examine as espécies, detalhes e folhas.'],
    'jardim.html':['Jardim','Semente do crepúsculo','❋','164,212,117','Explore os caminhos e os sinais naturais.'],
    'jogo.html':['O Caçador','Ascensão arcana','↟','222,140,218','Suba, recolha corações e cristais; ondas arcanas aos 70 m.'],
    'loja de produtos.html':['Loja','Vitrine de relíquias','✷','237,183,111','Examine os produtos e suas informações antes de escolher.'],
    'loja-legado.html':['Loja histórica','Arquivo de relíquias','◉','207,155,105','Explore a vitrine histórica preservada.'],
    'relogio.html':['Relógio','Círculo das horas','◷','232,187,120','Observe os ciclos, ponteiros e engrenagens.'],
    'teatro.html':['Teatro','Máscara do palco','❖','230,129,165','Explore as cenas e seus mecanismos de palco.'],
    'index.html':['Portal','Limiar do olho','◉','222,178,125','Iniciar desperta o portal; som e vibração são opcionais.']
  };
  const theme=themes[file];
  if(theme){
    const [name,seal,glyph,rgb,hint]=theme;
    root.style.setProperty('--cis-realm-rgb',rgb);
    root.dataset.cisRealm=file.replace(/[^a-z0-9]/g,'-');
    if(legacy)root.classList.add('cis-historical');
    const art=document.createElement('div');art.className='cis-realm-art';art.setAttribute('aria-hidden','true');
    art.innerHTML='<i></i><i></i><i></i><i></i>';document.body.append(art);
    const label=document.createElement('div');label.className='cis-realm-label';
    const icon=document.createElement('span');icon.textContent=glyph;icon.setAttribute('aria-hidden','true');
    const title=document.createElement('span');title.textContent=seal+(legacy?' · Arquivo histórico':'');
    label.append(icon,title);label.setAttribute('aria-hidden','true');document.body.append(label);
    const lore=document.createElement('div');lore.className='cis-lore';
    const caption=document.createElement('strong');caption.textContent=name+(legacy?' — legado':'');
    const desc=document.createElement('p');desc.textContent=hint;
    const mark=document.createElement('button');mark.type='button';
    const key='mysite-explorado:'+ (legacy?'legado:':'')+file;
    const updateMark=()=>{const active=readPref(key)==='sim';mark.textContent=active?'✦ Selo registrado':'Registrar selo';mark.setAttribute('aria-pressed',String(active));};
    mark.addEventListener('click',()=>{writePref(key,readPref(key)==='sim'?'nao':'sim');updateMark()});updateMark();
    lore.append(caption,desc,mark);panel.insertBefore(lore,panel.firstChild);
  }

  // V5.21: improve the existing environmental controls without replacing room engines.
  if (!protected521) {
    const updateControls = () => {
      panel.querySelector('[data-cis-action="motion"]').setAttribute('aria-pressed', String(motionOff));
      panel.querySelector('[data-cis-action="contrast"]').setAttribute('aria-pressed', String(contrast));
      const full = panel.querySelector('[data-cis-action="fullscreen"]');
      if (!document.fullscreenEnabled) {full.disabled=true;full.title='Tela cheia indisponível neste navegador';}
      else full.setAttribute('aria-pressed',String(!!document.fullscreenElement));
    };
    panel.addEventListener('click',()=>queueMicrotask(updateControls));
    document.addEventListener('fullscreenchange',updateControls);
    reduceSystem.addEventListener?.('change', e=>{motionOff=e.matches||readPref('mysite-motion')==='off';applyPrefs();updateControls()});
    document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!shell.contains(e.target))setPanel(false)}, {passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;document.querySelectorAll('.cis-hover').forEach(e=>e.classList.remove('cis-hover'));}});
    window.addEventListener('storage',e=>{if(e.key==='mysite-motion'||e.key==='mysite-contrast'){motionOff=reduceSystem.matches||readPref('mysite-motion')==='off';contrast=readPref('mysite-contrast')==='on';applyPrefs();updateControls()}});
    updateControls();
  }

  const depthSelector = '.artifact,.prism,.frame,.ware,.product,.card,.room-frame,.photo-frame';
  document.querySelectorAll(depthSelector).forEach((element, index) => {
    if (index > 80) return;
    element.dataset.cisDepth = '';
    element.addEventListener('pointermove', event => {
      if (motionOff || event.pointerType !== 'mouse' || document.hidden) return;
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left) / Math.max(1, box.width) - .5;
      const y = (event.clientY - box.top) / Math.max(1, box.height) - .5;
      element.style.setProperty('--cis-rx', `${(-y * 7).toFixed(2)}deg`);
      element.style.setProperty('--cis-ry', `${(x * 9).toFixed(2)}deg`);
      element.classList.add('cis-hover');
    }, {passive: true});
    element.addEventListener('pointerleave', () => element.classList.remove('cis-hover'), {passive: true});
  });

  const reveal = [...document.querySelectorAll('article, section, .engraving, .whisper, .inscription')].filter(e=>!e.closest('#cis-access,dialog,#intro')).slice(0,40);
  if ('IntersectionObserver' in window && !motionOff) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('cis-in-view');
        observer.unobserve(entry.target);
      }
    }), {rootMargin: '40px 0px', threshold: .08});
    reveal.forEach(element => { element.classList.add('cis-reveal'); observer.observe(element); });
  }

  const paint = (x, y) => {
    frame = 0;
    root.style.setProperty('--cis-x', ((x / innerWidth) - .5).toFixed(3));
    root.style.setProperty('--cis-y', ((y / innerHeight) - .5).toFixed(3));
    root.style.setProperty('--cis-light-x', `${(x / innerWidth * 100).toFixed(2)}%`);
    root.style.setProperty('--cis-light-y', `${(y / innerHeight * 100).toFixed(2)}%`);
  };
  addEventListener('pointermove', event => {
    if (!motionOff && !frame && event.pointerType === 'mouse' && !document.hidden) frame = requestAnimationFrame(() => paint(event.clientX, event.clientY));
  }, {passive: true});

  const updateProgress = () => {
    const length = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--cis-progress', length > 1 ? Math.min(1, scrollY / length).toFixed(4) : '0');
  };
  addEventListener('scroll', updateProgress, {passive: true});
  addEventListener('resize', updateProgress, {passive: true});
  updateProgress();

  addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setPanel(false);
      document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    }
    if (event.altKey && event.key.toLowerCase() === 'm') {
      event.preventDefault();
      motionOff = !motionOff;
      writePref('mysite-motion', motionOff ? 'off' : 'on');
      applyPrefs();
    }
    if (event.altKey && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      contrast = !contrast;
      writePref('mysite-contrast', contrast ? 'on' : 'off');
      applyPrefs();
    }
  });
})();
