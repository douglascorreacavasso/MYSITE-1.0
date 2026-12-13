(() => {
  'use strict';
  if (window.__cisEnhancements || new URLSearchParams(location.search).has('portal-preview')) return;
  window.__cisEnhancements = true;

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
