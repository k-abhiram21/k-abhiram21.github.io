(() => {
  'use strict';

  // The account's /count endpoint. Set to an empty string to disable analytics.
  // This is a public site identifier, never an API key or account password.
  const endpoint = 'https://k-abhiram21.goatcounter.com/count';
  const productionHost = 'k-abhiram21.github.io';
  const pages = new Map([
    ['/', 'home'], ['/index.html', 'home'], ['/projects.html', 'projects'],
    ['/research.html', 'research'], ['/helivision.html', 'helivision'],
    ['/streamwatch.html', 'streamwatch']
  ]);
  const page = pages.get(location.pathname);

  // Preview copies, embedded pages, and common automation never send requests.
  if (!endpoint || location.hostname !== productionHost || location.protocol !== 'https:' ||
      !page || window.top !== window.self || navigator.webdriver) return;
  try {
    const url = new URL(endpoint);
    if (url.protocol !== 'https:' || !url.hostname.endsWith('.goatcounter.com') ||
        url.pathname !== '/count' || url.search || url.hash || url.username || url.password) return;
  } catch { return; }
  // GoatCounter's owner opt-out; analytics never writes browser storage.
  try { if (localStorage.getItem('skipgc') === 't') return; }
  catch { /* Counting still works when browser storage is unavailable. */ }

  const path = page === 'home' ? '/' : location.pathname;
  const pageNames = {
    home: 'Home', projects: 'Projects', research: 'Research',
    helivision: 'HeliVision', streamwatch: 'StreamWatch'
  };
  // Authored identifiers only: event names never come from visitor-supplied text.
  const catalog = {
    home: {
      sections: { top: 'Introduction', story: 'Approach', work: 'Selected work', about: 'About', contact: 'Contact' },
      notes: [['#notebook', 'behind-the-work', 'Behind the work']],
      views: [
        ['#skills-title', 'section', 'skills', 'Tools and skills'],
        ['#recognition-title', 'section', 'recognition', 'Recognition'],
        ['#internship-role', 'section', 'experience', 'Internship experience'],
        ...['helivision', 'streamwatch', 'research'].map(id =>
          [`[data-hero-note="${id}"]`, 'project', id, pageNames[id] || 'LLM research']),
        ['.work-tile[href="./helivision.html"] .tile-visual', 'visual', 'helivision-card', 'HeliVision project card'],
        ['.work-tile[href="./streamwatch.html"] .tile-visual', 'visual', 'streamwatch-card', 'StreamWatch project card'],
        ['.work-tile[href="./research.html#detection"] .tile-visual', 'visual', 'detection-card', 'Detection research card'],
        ['.work-tile[href="./research.html#routing"] .tile-visual', 'visual', 'routing-card', 'Adapter routing card']
      ]
    },
    projects: {
      sections: { top: 'Project overview', streamwatch: 'StreamWatch preview', helivision: 'HeliVision preview' },
      views: [
        ['#streamwatch .case-figure', 'visual', 'streamwatch-diagram', 'StreamWatch architecture diagram'],
        ['#helivision .case-figure', 'visual', 'helmet-diagram', 'HeliVision helmet diagram']
      ]
    },
    research: {
      sections: { top: 'Research overview', detection: 'Detection limits', routing: 'Adapter routing', next: 'Next research question' },
      notes: [
        ['#detection details', 'detection-method', 'Detection investigation'],
        ['#routing-policy', 'routing-policy', 'Routing implementation'],
        ['#routing-verifier', 'routing-verifier', 'Debugging the decision layer'],
        ['#routing-benchmark', 'routing-evaluation', 'Routing evaluation']
      ],
      views: [
        ['.paper-record', 'section', 'manuscript', 'Manuscript and submission status'],
        ['#detection .case-figure', 'visual', 'detection-diagram', 'Agreement and correctness diagram'],
        ['#routing .case-figure', 'visual', 'routing-diagram', 'Routing reasoning diagram']
      ]
    },
    helivision: {
      sections: { top: 'HeliVision overview', origin: 'Project origin', mechanism: 'Camera to visor mechanism', building: 'Building and debugging' },
      notes: [['#building details', 'implementation', 'HeliVision implementation notes']],
      media: [
        ['.media-image:not(.visor-view)', 'prototype', 'Helmet prototype'],
        ['.visor-view', 'visor', 'View through the visor']
      ],
      views: [
        ['#recognition', 'section', 'patent', 'Published patent application'],
        ['#mechanism .case-figure', 'visual', 'helmet-diagram', 'Camera and visor diagram']
      ]
    },
    streamwatch: {
      sections: { top: 'StreamWatch overview', problem: 'Why database monitoring matters', architecture: 'Application and monitoring architecture', integration: 'Metrics integration' },
      notes: [['#integration details', 'integration', 'StreamWatch integration notes']],
      media: [
        ['.app-capture', 'ai-analyst', 'AI Analyst workspace'],
        ['.dashboard-capture', 'grafana', 'Grafana monitoring dashboard']
      ],
      views: [['#architecture .case-figure', 'visual', 'architecture-diagram', 'Application and telemetry diagram']]
    }
  };
  const config = catalog[page];
  const sent = new Set();
  const pendingImages = new Set();
  let pageCounted = false;
  let referrer = '';
  try {
    const from = new URL(document.referrer);
    if (from.hostname !== productionHost) referrer = from.origin;
  } catch { /* Direct visit or no referrer. */ }

  // GoatCounter's documented /count protocol is isolated here for replacement.
  // Only fixed page/event names, title, and referring origin leave this module.
  function send(name, title, event = false) {
    if (document.visibilityState !== 'visible' || sent.has(name)) return;
    sent.add(name);
    const params = new URLSearchParams({
      p: name, t: title, r: event ? '' : referrer,
      e: String(event), rnd: Math.random().toString(36).slice(2, 9)
    });
    const url = `${endpoint}?${params}`;
    try {
      if (navigator.sendBeacon?.(url)) return;
    } catch { /* A blocked beacon may still allow the image transport. */ }
    // Detached image fallback: no elements, badges, or counters enter the page.
    try {
      const image = new Image();
      pendingImages.add(image);
      image.onload = image.onerror = () => pendingImages.delete(image);
      image.referrerPolicy = 'origin';
      image.src = url;
    } catch { /* Analytics must never interrupt navigation or other controls. */ }
  }

  function countPage() {
    if (pageCounted || document.visibilityState !== 'visible') return;
    pageCounted = true;
    send(path, document.title);
  }
  countPage();
  document.addEventListener('visibilitychange', countPage);

  function engage(action, label) {
    countPage();
    send(`engagement/${page}/${action}`, `${pageNames[page]} · ${label}`, true);
  }

  const notes = new Map((config.notes || []).map(([selector, id, label]) =>
    [document.querySelector(selector), { id, label }]).filter(([element]) => element));
  const media = new Map((config.media || []).map(([selector, id, label]) =>
    [document.querySelector(selector), { id, label }]).filter(([element]) => element));
  let activeMedia;

  function placement(element) {
    if (element.closest('.site-header')) return 'header';
    if (element.closest('#contact')) return 'contact';
    if (element.closest('.intro-actions')) return 'intro';
    if (element.closest('.page-index')) return 'section-index';
    if (element.closest('.chapter-links')) return 'chapter-links';
    if (element.closest('.hero-note')) return 'notebook';
    if (element.closest('.work-grid')) return 'work-grid';
    if (element.closest('.next-page')) return 'next-project';
    if (element.id === 'story-link') return 'story';
    return 'body';
  }

  function destination(url) {
    const targetPage = pages.get(url.pathname);
    if (!targetPage) return;
    const id = url.hash.slice(1);
    const section = catalog[targetPage].sections[id];
    const note = (catalog[targetPage].notes || []).find(([selector]) => selector === `#${id}`);
    const extra = { 'skills-title': 'Tools and skills', 'prototype-evidence': 'Prototype images',
      'workspace-evidence': 'Workspace screenshots', recognition: 'Patent and recognition' };
    if (id && !section && !note && !extra[id]) return;
    return { id: `${targetPage}${id ? `-${id}` : ''}`,
      label: `${pageNames[targetPage]}${id ? `: ${section || note?.[2] || extra[id]}` : ''}` };
  }

  function onClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const control = event.target.closest?.('a, button, summary');
    if (!control || control.closest('[data-chrome-copy], [inert]')) return;
    const source = placement(control);
    if (control.matches('[data-copy-email]')) {
      engage('button/copy-email', 'Clicked: Copy email');
      return;
    }
    if (control.matches('summary')) {
      const detail = control.closest('details');
      const note = notes.get(detail);
      if (note && !detail.open) engage(`note-open/${note.id}`, `Opened notes: ${note.label}`);
      return;
    }
    if (control.matches('[data-image-viewer]')) {
      activeMedia = media.get(control);
      if (activeMedia) engage(`image-open/${activeMedia.id}`, `Opened image: ${activeMedia.label}`);
      return;
    }
    if (control.matches('[data-zoom]')) {
      if (activeMedia && control.getAttribute('aria-pressed') !== 'true') {
        engage(`image-zoom/${activeMedia.id}`, `Zoomed image: ${activeMedia.label}`);
      }
      return;
    }
    if (control.matches('.theme-toggle')) {
      engage('button/theme-toggle', 'Clicked: Theme toggle');
      return;
    }
    if (control.matches('[data-hero-project]')) {
      const id = control.dataset.heroProject;
      if (['helivision', 'streamwatch', 'research'].includes(id)) {
        engage(`project-select/${id}`, `Selected project note: ${pageNames[id] || 'LLM research'}`);
      }
      return;
    }
    if (!control.matches('a[href]')) return;
    const url = new URL(control.href, location.href);
    if (url.origin === location.origin && control.hasAttribute('download')) {
      engage(`button/resume-${source}`, `Clicked: Résumé (${source})`);
    } else if (url.protocol === 'mailto:') {
      engage(`button/email-${source}`, `Clicked: Email (${source})`);
    } else if (url.hostname === 'www.linkedin.com') {
      engage(`button/linkedin-${source}`, `Clicked: LinkedIn (${source})`);
    } else if (url.hostname === 'github.com') {
      const target = { '/k-abhiram21': 'profile', '/k-abhiram21/helivision': 'helivision',
        '/k-abhiram21/streamwatch': 'streamwatch' }[url.pathname.replace(/\/$/, '')];
      if (target) engage(`button/github-${target}-${source}`, `Clicked: GitHub ${target} (${source})`);
    } else if (url.origin === location.origin && !control.matches('.skip-link, .fixed-top, .wordmark, .identity-rail')) {
      const target = destination(url);
      if (target) engage(`navigate/${source}/${target.id}`, `Followed link: ${target.label} (${source})`);
    }
  }
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);

  // Qualified views use an observer and one short timer per visible target.
  // A heading/image must be at least half visible continuously for 1.5 seconds.
  // Large visuals use a viewport-sized threshold so phone layouts can qualify.
  if ('IntersectionObserver' in window) {
    const targets = new Map();
    function addView(element, kind, id, label) {
      if (element) targets.set(element, { kind, id, label, visible: false, timer: null });
    }
    Object.entries(config.sections).forEach(([id, label]) => {
      addView(document.querySelector(`#${id} h1, #${id} h2`), 'section', id, label);
    });
    (config.views || []).forEach(([selector, kind, id, label]) => {
      addView(document.querySelector(selector), kind, id, label);
    });
    media.forEach(({ id, label }, link) => addView(link.querySelector('img'), 'image', id, label));

    function cancel(record) {
      if (record.timer !== null) clearTimeout(record.timer);
      record.timer = null;
    }
    function schedule(element, record) {
      if (!record.visible || record.timer !== null || document.visibilityState !== 'visible') return;
      if (record.kind === 'image' && (!element.complete || !element.naturalWidth)) return;
      record.timer = setTimeout(() => {
        record.timer = null;
        if (!record.visible || document.visibilityState !== 'visible') return;
        if (document.querySelector('.media-viewer[open]')) return;
        engage(`${record.kind}-view/${record.id}`, `Viewed ${record.kind}: ${record.label}`);
        observer.unobserve(element);
        targets.delete(element);
      }, 1500);
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const record = targets.get(entry.target);
        if (!record) return;
        const rect = entry.boundingClientRect;
        const visible = entry.intersectionRect;
        record.visible = entry.isIntersecting &&
          visible.height >= Math.min(rect.height, window.innerHeight) * 0.5 &&
          visible.width >= Math.min(rect.width, window.innerWidth) * 0.5;
        if (record.visible) schedule(entry.target, record);
        else cancel(record);
      });
    }, { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
    targets.forEach((record, element) => {
      observer.observe(element);
      if (record.kind === 'image') {
        element.addEventListener('load', () => { cancel(record); schedule(element, record); });
        element.addEventListener('error', () => cancel(record));
      }
    });
    document.addEventListener('visibilitychange', () => {
      targets.forEach((record, element) => {
        cancel(record);
        if (document.visibilityState === 'visible') schedule(element, record);
      });
    });
    // Closing a modal resumes qualification for content behind the image viewer.
    document.addEventListener('close', () => targets.forEach((record, element) => schedule(element, record)), true);

    // The story changes on hover, keyboard focus, or tap. Measure a settled panel,
    // not every pointer crossing, and label the field with a stable authored name.
    const story = document.querySelector('.story-copy');
    const steps = document.querySelector('.story-steps');
    if (story && steps && 'MutationObserver' in window) {
      let timer;
      let storyVisible = false;
      const names = ['routing', 'data', 'research', 'hardware'];
      const selected = () => names[Number(steps.querySelector('[aria-pressed="true"]')?.dataset.step)];
      const storyObserver = new IntersectionObserver(entries => {
        storyVisible = entries[0].isIntersecting && entries[0].intersectionRatio >= 0.5;
        if (storyVisible) settle();
        else clearTimeout(timer);
      }, { threshold: 0.5 });
      function settle() {
        clearTimeout(timer);
        if (!storyVisible || document.visibilityState !== 'visible') return;
        const id = selected();
        timer = setTimeout(() => {
          const rect = story.getBoundingClientRect();
          if (storyVisible && id && id === selected() && document.visibilityState === 'visible' &&
              rect.top < window.innerHeight && rect.bottom > 0) {
            engage(`story-view/${id}`, `Viewed story panel: ${id}`);
          }
        }, 1500);
      }
      new MutationObserver(settle).observe(steps, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
      document.addEventListener('visibilitychange', () => {
        clearTimeout(timer);
        if (document.visibilityState === 'visible') settle();
      });
      storyObserver.observe(story);
    }
  }

  // Scroll milestones describe reach, not proof of reading or time spent.
  const milestones = new Set([25, 50, 75, 100]);
  function onScroll() {
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    if (distance <= 0 || document.visibilityState !== 'visible') return;
    const percent = Math.min(100, (window.scrollY + 2) / distance * 100);
    milestones.forEach(milestone => {
      if (percent < milestone) return;
      engage(`scroll-${milestone}`, `Reached ${milestone}% scroll depth`);
      milestones.delete(milestone);
    });
    if (!milestones.size) window.removeEventListener('scroll', onScroll);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
})();
