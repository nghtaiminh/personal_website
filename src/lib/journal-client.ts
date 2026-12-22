import { prefetch } from './prefetch';
import { localeOf, pad } from './text';

const JOURNAL = /^(\/vi)?(\/journal(\/.*)?|\/?)$/;
const language = (url: URL) => (/^\/vi(\/|$)/.test(url.pathname) ? 'vi' : 'en');

/** The pages are static, so only the visitor's browser knows what today is. */
function markToday() {
  const link = document.querySelector<HTMLAnchorElement>('[data-today-link]');
  if (!link) return;

  const now = new Date();
  const month = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;

  link.querySelector('time')!.textContent = new Intl.DateTimeFormat(
    localeOf(document.documentElement.lang),
    { day: 'numeric', month: 'short' }
  ).format(now);
  /* A site not rebuilt since New Year has no page for this month yet. */
  if (now.getFullYear() <= Number(link.dataset.last)) {
    link.href = `${link.dataset.base}${month.replace('-', '/')}/`;
  }
  link.style.visibility = 'visible';

  const cell = document.querySelector<HTMLElement>(`[data-date="${month}-${pad(now.getDate())}"]`);
  if (cell) {
    cell.dataset.today = link.dataset.label;
    cell.setAttribute('aria-current', 'date');
  }
}

/** Starts loading the painting of a page that is not on show yet. */
function loadPainting(page: Document, priority: 'high' | 'low') {
  const source = page.querySelector<HTMLImageElement>('.scene-art');
  if (!source) return;
  const image = new Image();
  image.fetchPriority = priority;
  image.sizes = source.sizes;
  image.srcset = source.srcset;
  return image;
}

/** Fetches the pages behind the two arrows, so stepping through months is instant. */
function warmSteps() {
  const idle = window.requestIdleCallback ?? setTimeout;
  idle(() => {
    for (const { href } of document.querySelectorAll<HTMLAnchorElement>('a[data-step]')) {
      void prefetch(href).then((html) => {
        if (html) loadPainting(new DOMParser().parseFromString(html, 'text/html'), 'low');
      });
    }
  });
}

/** Longest a page change waits for its painting, in ms, before going ahead. */
const PATIENCE = 250;

/**
 * Between two journal pages, marks <html> with `data-journal-nav` for the
 * transition CSS and keeps the scroll position.
 */
export function bindJournal() {
  let within = false;
  let keepScroll = false;
  let scroll = 0;

  document.addEventListener('astro:before-preparation', (event) => {
    within =
      JOURNAL.test(event.from.pathname) &&
      JOURNAL.test(event.to.pathname) &&
      language(event.from) === language(event.to);
    keepScroll = Boolean(event.sourceElement?.closest('[data-keep-scroll]'));
    document.documentElement.toggleAttribute('data-journal-nav', within);
    if (!within) return;

    const load = event.loader;
    event.loader = async () => {
      await load();
      await Promise.race([
        loadPainting(event.newDocument, 'high')?.decode().catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, PATIENCE)),
      ]);
    };
  });

  document.addEventListener('astro:before-swap', (event) => {
    event.newDocument.documentElement.toggleAttribute('data-journal-nav', within);
    scroll = window.scrollY;
    if (event.navigationType === 'traverse' || event.to.hash) within = false;
  });

  document.addEventListener('astro:after-swap', () => {
    markToday();
    if (!within) return;
    const sheet = document.querySelector('.sheet')?.getBoundingClientRect().top ?? 0;
    const top = keepScroll ? scroll : Math.min(scroll, sheet + window.scrollY);
    window.scrollTo({ top, behavior: 'instant' });
  });

  document.addEventListener('astro:page-load', warmSteps);

  markToday();
}
