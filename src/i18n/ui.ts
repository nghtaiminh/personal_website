/*
  UI strings for the chrome: nav labels, buttons, section headings. Page prose
  is not here — it lives in content collections or the page bodies.

  `as const` on the English table makes every key required in Vietnamese, so a
  missing translation is a type error.
*/

export const languages = {
  en: 'English',
  vi: 'Tiếng Việt',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'en';

const en = {
  'nav.work': 'Projects',
  'nav.writing': 'Writing',
  'nav.cv': 'CV',
  'nav.about': 'About',
  'nav.skipToContent': 'Skip to content',
  'nav.primary': 'Primary',

  'theme.toggle': 'Switch theme',
  'theme.light': 'Light',
  'theme.dark': 'Dark',

  'lang.switch': 'Đọc bằng tiếng Việt',
  'lang.none': 'No Vietnamese translation of this piece',

  'work.title': 'Projects',
  'work.intro': 'Things I have built and shipped.',
  'work.projects': 'Projects',
  'work.demos': 'Demos',
  'work.viewRepo': 'Repository',
  'work.viewStore': 'Chrome Web Store',
  'work.viewLive': 'Live',

  'writing.title': 'Writing',
  'writing.intro': 'Notes on the things above.',
  'writing.series': 'Series',
  'writing.partOf': 'Part {n} of {total}',
  'writing.previous': 'Previous',
  'writing.next': 'Next',
  'writing.allParts': 'All parts',
  'writing.partCount': '{n} parts',
  'writing.none': 'Nothing published yet.',
  'writing.minutes': '{n} min',
  'writing.contents': 'Contents',
  'writing.backToIndex': 'All writing',
  'writing.tags': 'Filed under',
  'writing.related': 'Related',
  'writing.feed': 'New pieces are on the feed',

  'cv.title': 'CV',
  'cv.print': 'Print or save as PDF',
  'cv.experience': 'Experience',
  'cv.projects': 'Projects',
  'cv.education': 'Education',
  'cv.skills': 'Skills',
  'cv.present': 'Present',

  'about.title': 'About',

  'contact.title': 'Contact',
  'contact.intro': 'Working on something related, or just want to say hi? Email is best.',
  'contact.email': 'Email',

  'home.featured': 'Selected work',
  'home.recent': 'Recent writing',
  'home.allWork': 'All work',
  'home.allWriting': 'All writing',

  'status.shipped': 'Shipped',
  'status.refactoring': 'Refactoring',
  'status.maintained': 'Maintained',
  'status.archived': 'Archived',
  'status.wip': 'In progress',

  'error.404.title': 'Blocked',
  'error.404.back': 'Back to safety',

  'footer.rights': 'All rights reserved.',
  'footer.feed': 'RSS feed',
} as const;

export type UIKey = keyof typeof en;

const vi: Record<UIKey, string> = {
  'nav.work': 'Dự án',
  'nav.writing': 'Bài viết',
  'nav.cv': 'Hồ sơ',
  'nav.about': 'Giới thiệu',
  'nav.skipToContent': 'Đến nội dung chính',
  'nav.primary': 'Điều hướng chính',

  'theme.toggle': 'Đổi giao diện',
  'theme.light': 'Sáng',
  'theme.dark': 'Tối',

  'lang.switch': 'Read in English',
  'lang.none': 'Chưa có bản tiếng Anh cho bài này',

  'work.title': 'Dự án',
  'work.intro': 'Những thứ tôi đã xây dựng và phát hành.',
  'work.projects': 'Dự án',
  'work.demos': 'Bản thử',
  'work.viewRepo': 'Mã nguồn',
  'work.viewStore': 'Chrome Web Store',
  'work.viewLive': 'Xem trực tiếp',

  'writing.title': 'Bài viết',
  'writing.intro': 'Ghi chép về những dự án ở trên.',
  'writing.series': 'Chuỗi bài',
  'writing.partOf': 'Phần {n} trên {total}',
  'writing.previous': 'Trước',
  'writing.next': 'Tiếp',
  'writing.allParts': 'Tất cả các phần',
  'writing.partCount': '{n} phần',
  'writing.none': 'Chưa có bài nào.',
  'writing.minutes': '{n} phút',
  'writing.contents': 'Nội dung',
  'writing.backToIndex': 'Tất cả bài viết',
  'writing.tags': 'Thuộc chủ đề',
  'writing.related': 'Liên quan',
  'writing.feed': 'Bài mới có trên nguồn cấp',

  'cv.title': 'Hồ sơ',
  'cv.print': 'In hoặc lưu thành PDF',
  'cv.experience': 'Kinh nghiệm',
  'cv.projects': 'Dự án',
  'cv.education': 'Học vấn',
  'cv.skills': 'Kỹ năng',
  'cv.present': 'Hiện tại',

  'about.title': 'Giới thiệu',

  'contact.title': 'Liên hệ',
  'contact.intro': 'Bạn đang làm điều gì liên quan, hay chỉ muốn chào một tiếng? Email là cách tốt nhất.',
  'contact.email': 'Email',

  'home.featured': 'Dự án tiêu biểu',
  'home.recent': 'Bài viết gần đây',
  'home.allWork': 'Tất cả dự án',
  'home.allWriting': 'Tất cả bài viết',

  'status.shipped': 'Đã phát hành',
  'status.refactoring': 'Đang tái cấu trúc',
  'status.maintained': 'Đang bảo trì',
  'status.archived': 'Đã lưu trữ',
  'status.wip': 'Đang thực hiện',

  'error.404.title': 'Đã chặn',
  'error.404.back': 'Quay lại nơi an toàn',

  'footer.rights': 'Bảo lưu mọi quyền.',
  'footer.feed': 'Nguồn cấp RSS',
};

export const ui = { en, vi } as const;

/** Narrows Astro.currentLocale, which is a plain string, to a known language. */
export function toLang(value: string | undefined): Lang {
  return value === 'vi' ? 'vi' : defaultLang;
}

/**
 * A translate function for one language.
 *
 *   t('writing.partOf', { n: 2, total: 5 })  ->  'Part 2 of 5'
 */
export function useTranslations(lang: Lang) {
  return function t(key: UIKey, vars?: Record<string, string | number>): string {
    const text = ui[lang][key] ?? ui[defaultLang][key];
    if (!vars) return text;

    return Object.entries(vars).reduce(
      (result, [name, value]) => result.replaceAll(`{${name}}`, String(value)),
      text
    );
  };
}

/** Builds a path in the given language: localePath('/projects', 'vi') -> '/vi/projects'. */
export function localePath(path: string, lang: Lang): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === defaultLang) return clean;
  return clean === '/' ? '/vi/' : `/vi${clean}`;
}

/** The language a reader would switch to from here. */
export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'vi' : 'en';
}
