import { growthPages, visibleGrowthRecords, type GrowthGraph, type GrowthRecord } from '../project-growth';

export function mountGlassAtlas(root: HTMLElement) {
  const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s);
  const qa = <T extends HTMLElement = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const graph = JSON.parse(root.dataset.growth ?? '{"branches":[]}') as GrowthGraph;
  const branches = graph.branches;
  const cards = qa<HTMLAnchorElement>('[data-atlas-card]'), quick = qa<HTMLAnchorElement>('[data-atlas-quick]');
  const tabs = qa<HTMLButtonElement>('[data-growth-project]');
  const records = q('[data-atlas-records]')!, tip = q('[data-atlas-tip]')!, stage = q('[data-atlas-stage]')!;
  const archive = q<HTMLDetailsElement>('#project-records')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const lifetime = new AbortController(), options = { signal: lifetime.signal };
  const shape = q<HTMLButtonElement>('[data-sculpture-shape]')!, pause = q<HTMLButtonElement>('[data-sculpture-pause]')!;
  const previous = q<HTMLButtonElement>('[data-growth-previous]')!, next = q<HTMLButtonElement>('[data-growth-next]')!;
  const preview = q<HTMLAnchorElement>('[data-growth-preview]')!, projectLink = q<HTMLAnchorElement>('[data-growth-project-link]')!;
  const recordTitle = q<HTMLAnchorElement>('[data-growth-title]')!, pages = q('[data-growth-pages]')!;
  const rip = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
  let branch = rip(Number(root.dataset.selected) || 0, 0, branches.length - 1), record = branches[branch].records.length - 1;
  let expanded = false, manuallyPaused = false, visible = true;
  try { manuallyPaused = ['1','true'].includes(sessionStorage.getItem('sculpture-paused') ?? ''); } catch { /* Storage can be disabled. */ }
  root.classList.add('is-rendered');
  records.hidden = false;
  q<HTMLElement>('.sculpture-controls')!.hidden = false;
  q<HTMLElement>('[data-runtime-hint]')!.hidden = false;
  q<HTMLElement>('.growth-projects')!.hidden = false;
  q<HTMLElement>('.growth-record-nav')!.hidden = false;

  const refreshMotion = () => {
    const stopped = manuallyPaused || reduce.matches || document.hidden || !visible || root.dataset.autoplay !== 'true';
    root.dataset.paused = String(stopped);
    pause.disabled = reduce.matches;
    pause.setAttribute('aria-pressed', String(stopped));
    pause.textContent = reduce.matches ? '已减弱动态' : stopped ? '恢复浮动 ▶' : '暂停转动 Ⅱ';
  };
  const show = (entry: GrowthRecord) => {
    const time = tip.querySelector('time')!;
    time.dateTime = entry.date; time.textContent = entry.date;
    tip.querySelector('strong')!.textContent = entry.title;
    tip.querySelector('p')!.textContent = entry.description;
    tip.hidden = false;
  };
  const hide = () => { tip.hidden = true; };
  const drawArchive = () => {
    const project = branches[branch], entry = project.records[record];
    projectLink.href = project.url; projectLink.textContent = project.title;
    recordTitle.href = entry.url;
    q('[data-growth-title-text]')!.textContent = entry.title;
    const date = q<HTMLTimeElement>('[data-growth-date]')!;
    date.dateTime = entry.date; date.textContent = entry.date;
    q('[data-growth-kind]')!.textContent = entry.kind;
    q('[data-growth-description]')!.textContent = entry.description;
    q('[data-growth-counter]')!.textContent = (record + 1) + ' / ' + project.total;
    previous.disabled = record === 0; next.disabled = record === project.records.length - 1;
    for (const [i, tab] of tabs.entries()) tab.setAttribute('aria-pressed', String(i === branch));
    pages.replaceChildren(...growthPages(record, project.records.length).map((n) => {
      if (n === 'gap') { const gap = document.createElement('span'); gap.textContent = '…'; gap.setAttribute('aria-hidden','true'); return gap; }
      const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = String(n + 1);
      btn.setAttribute('aria-label', '查看第 ' + (n + 1) + ' 条记录');
      if (n === record) btn.setAttribute('aria-current', 'page');
      btn.onclick = () => { setRecord(n); pages.querySelector<HTMLButtonElement>('[aria-current="page"]')?.focus(); };
      return btn;
    }));
  };
  const setRecord = (n: number) => { record = rip(n, 0, branches[branch].records.length - 1); drawArchive(); };
  const select = (index: number) => {
    branch = index; const project = branches[index]; record = project.records.length - 1;
    root.dataset.selected = String(index);
    for (const group of [cards,quick]) group.forEach((el,i) => {
      el.dataset.active = String(i === index);
      el.setAttribute('aria-pressed', String(i === index));
    });
    preview.href = project.url;
    q('[data-atlas-title]')!.textContent = project.title;
    q('[data-atlas-caption]')!.textContent = project.records[record].title + ' · ' + project.total + ' 条记录';
    records.replaceChildren(...visibleGrowthRecords(project).map(({record:entry,index:idx})=>{
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'atlas-record-button';
      btn.dataset.atlasRecord = String(idx);
      btn.setAttribute('aria-label', entry.date+' '+entry.title+'：'+entry.description);
      btn.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch') show(entry); });
      btn.addEventListener('pointerleave', () => { if (document.activeElement !== btn) hide(); });
      btn.addEventListener('focus', () => show(entry));
      btn.addEventListener('blur', hide);
      btn.addEventListener('click', () => {
        if (btn.dataset.selected === 'true') { archive.open = true; archive.scrollIntoView({block:'start'}); archive.querySelector<HTMLElement>('summary')?.focus({preventScroll:true}); }
        records.querySelector('[data-selected="true"]')?.removeAttribute('data-selected');
        btn.dataset.selected = 'true'; setRecord(idx); show(entry);
      });
      return btn;
    }));
    drawArchive();
  };
  for (const group of [cards,quick]) group.forEach((el,index) => {
    el.setAttribute('role','button');
    el.addEventListener('click',(event)=>{
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault(); hide(); select(index);
    },options);
    el.addEventListener('keydown',(event)=>{
      if (event.key === ' ') { event.preventDefault(); hide(); select(index); }
      if (['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End'].includes(event.key)) {
        event.preventDefault();
        const target = event.key === 'Home' ? 0 : event.key === 'End' ? group.length-1 : (index+group.length+(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1))%group.length;
        group[target]?.focus({preventScroll:true});
      }
    },options);
  });
  tabs.forEach((tab,i)=>tab.addEventListener('click',()=>{hide();select(i);},options));
  previous.addEventListener('click',()=>setRecord(record-1),options);
  next.addEventListener('click',()=>setRecord(record+1),options);
  shape.addEventListener('click',()=>{
    expanded = !expanded; root.dataset.shape = expanded ? 'spread' : 'stack';
    shape.setAttribute('aria-pressed',String(expanded)); shape.textContent = expanded ? '收拢轨道 ↙' : '展开轨道 ↗';
  },options);
  pause.addEventListener('click',()=>{manuallyPaused = root.dataset.paused !== 'true'; root.dataset.autoplay='true';try{sessionStorage.setItem('sculpture-paused',String(manuallyPaused));}catch{/* Ignore blocked storage. */}refreshMotion();},options);
  reduce.addEventListener('change',refreshMotion,options);
  document.addEventListener('visibilitychange',refreshMotion,options);
  root.addEventListener('keydown',e=>{if(e.key==='Escape')hide();},options);
  document.addEventListener('pointerdown',e=>{if(e.target instanceof Node&&!records.contains(e.target))hide();},options);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refreshMotion();}) : null;
  io?.observe(stage);
  select(branch);refreshMotion();
  return () => { io?.disconnect(); lifetime.abort(); };
}
