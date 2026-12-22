const requested = new Set<string>();

/**
 * Loads a page into the HTTP cache, where the router's own request finds it.
 * Resolves with nothing when it was asked for before, or data is scarce.
 */
export async function prefetch(href: string): Promise<string | undefined> {
  const url = href.split('#')[0];
  const { connection } = navigator as Navigator & {
    connection?: { saveData: boolean; effectiveType: string };
  };
  const scarce = connection?.saveData || /2g/.test(connection?.effectiveType ?? '');
  if (scarce || requested.has(url)) return;
  requested.add(url);

  try {
    const response = await fetch(url, { priority: 'low' });
    return await response.text();
  } catch {
    requested.delete(url);
  }
}

/** Pages are asked for on hover, focus or first touch, ahead of the click. */
export function prefetchOnIntent() {
  const warm = ({ target }: Event) => {
    const link = (target as Element).closest?.<HTMLAnchorElement>('a[data-astro-prefetch]');
    if (link) void prefetch(link.href);
  };
  for (const type of ['pointerover', 'focusin', 'touchstart']) {
    document.addEventListener(type, warm, { passive: true });
  }
}
