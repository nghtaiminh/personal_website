import type { CollectionEntry } from 'astro:content';
import type { useTranslations } from '../i18n/ui';

/** A project's outbound links, in display order, skipping the ones it lacks. */
export function projectLinks(
  links: CollectionEntry<'projects'>['data']['links'],
  t: ReturnType<typeof useTranslations>
) {
  return [
    { url: links.repo, icon: 'simple-icons:github', label: t('work.viewRepo') },
    { url: links.store, icon: 'simple-icons:googlechrome', label: t('work.viewStore') },
    { url: links.live, icon: 'lucide:external-link', label: t('work.viewLive') },
  ].filter((link): link is { url: string; icon: string; label: string } => Boolean(link.url));
}
