/** Reflect the homepage section without changing the real routes in the main nav. */
export function mountHomeIndex(root: HTMLElement) {
  const sections = [...root.querySelectorAll<HTMLElement>('[data-home-section]')];
  const header = document.querySelector('.site-header');
  const links = [...(header?.querySelectorAll<HTMLAnchorElement>('nav a[href]') ?? [])];
  const initial = links.map((link) => ({ link, current: link.getAttribute('aria-current'), active: link.classList.contains('active') }));
  let raf = 0, visible = '';
  const paint = () => {
    raf = 0;
    const line = Math.min(innerHeight * .42, Math.max(110, (header?.getBoundingClientRect().height ?? 0) + 52));
    let here = sections[0]?.dataset.homeSection;
    for (const section of sections) if (section.getBoundingClientRect().top <= line) here = section.dataset.homeSection;
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 3) here = sections.at(-1)?.dataset.homeSection;
    if (!here || here === visible) return;
    visible = here;
    for (const { link } of initial) {
      const active = link.getAttribute('href') === here;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', here === '/' ? 'page' : 'location');
      else link.removeAttribute('aria-current');
    }
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('hashchange', schedule);
  paint();
  const copy = root.querySelector<HTMLButtonElement>('[data-copy-contact]');
  const status = root.querySelector<HTMLElement>('[data-copy-feedback]');
  let reset = 0;
  const onCopy = async () => {
    if (!copy?.dataset.copyContact || !status) return;
    try { await navigator.clipboard.writeText(copy.dataset.copyContact); status.textContent = '已复制'; }
    catch { status.textContent = '复制未成功，请手动选择邮箱地址。'; }
    clearTimeout(reset);
    reset = window.setTimeout(() => { status.textContent = ''; }, 3600);
  };
  copy?.addEventListener('click', onCopy);
  return () => {
    removeEventListener('scroll', schedule); removeEventListener('resize', schedule); removeEventListener('hashchange', schedule);
    copy?.removeEventListener('click', onCopy); clearTimeout(reset); cancelAnimationFrame(raf);
    for (const { link, active, current } of initial) {
      link.classList.toggle('active', active);
      if (current) link.setAttribute('aria-current', current); else link.removeAttribute('aria-current');
    }
  };
}
