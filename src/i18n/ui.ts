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
  'nav.journal': 'Journal',
  'home.intro': 'I write down what I learn about software and AI, and the places I go along the way.',
  'home.role': 'Fullstack engineer',
  'journal.description': 'A dated record of posts and notes, by day, month and year.',
  'journal.views': 'Journal views',
  'journal.day': 'Day',
  'journal.month': 'Month',
  'journal.year': 'Year',
  'journal.years': 'All years',
  'journal.list': 'List',
  'journal.map': 'Map',
  'map.places': 'Places ({n})',
  'map.zoomIn': 'Zoom in',
  'map.zoomOut': 'Zoom out',
  'map.all': 'Show every place',
  'map.none': 'No entry has a place yet.',
  'map.data': 'Data from',
  'journal.entry': '{n} entry',
  'journal.entries': '{n} entries',
  'journal.more': '{n} more',
  'journal.today': 'Today',
  'journal.latest': 'Latest entries',
  'journal.quietMonth': 'Nothing written this month.',
  'journal.previous': 'Previous: {name}',
  'journal.next': 'Next: {name}',
  'kind.post': 'Post',
  'kind.note': 'Note',
  'kind.series': 'Series part',
  'filter.title': 'Filter entries',
  'filter.search': 'Search titles',
  'filter.kind': 'Type',
  'filter.topic': 'Topic',
  'filter.label': 'Label',
  'filter.time': 'Reading time',
  'filter.year': 'Year',
  'filter.place': 'Place',
  'filter.short': 'Under 3 min',
  'filter.medium': '3 to 7 min',
  'filter.long': '8 min or more',
  'filter.more': 'Type, year and place',
  'filter.clear': 'Clear filters',
  'filter.result': '{n} of {total} entries',
  'filter.none': 'No entries match these filters.',
  'lang.other': 'In Vietnamese',

  'nav.work': 'Projects',
  'nav.cv': 'CV',
  'nav.about': 'About',
  'nav.skipToContent': 'Skip to content',
  'nav.primary': 'Primary',

  'theme.toggle': 'Switch theme',

  'lang.switch': 'Đọc bằng tiếng Việt',
  'lang.none': 'No Vietnamese translation of this piece',

  'work.title': 'Projects',
  'work.intro': 'Things I have built and shipped.',
  'work.projects': 'Projects',
  'work.demos': 'Demos',
  'work.viewRepo': 'Repository',
  'work.viewStore': 'Chrome Web Store',
  'work.viewLive': 'Live',

  'writing.partOf': 'Part {n} of {total}',
  'writing.previous': 'Previous',
  'writing.next': 'Next',
  'writing.allParts': 'All parts',
  'writing.partCount': '{n} parts',
  'writing.minutes': '{n} min',
  'writing.contents': 'Contents',
  'writing.backToIndex': 'Journal',
  'writing.by': 'Written by {name}',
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
  'nav.journal': 'Nhật ký',
  'home.intro': 'Tôi ghi lại những gì mình học về phần mềm và AI, cùng những nơi mình đi qua.',
  'home.role': 'Kỹ sư fullstack',
  'journal.description': 'Bài viết và ghi chú theo ngày, tháng và năm.',
  'journal.views': 'Cách xem nhật ký',
  'journal.day': 'Ngày',
  'journal.month': 'Tháng',
  'journal.year': 'Năm',
  'journal.years': 'Các năm',
  'journal.list': 'Danh sách',
  'journal.map': 'Bản đồ',
  'map.places': 'Địa điểm ({n})',
  'map.zoomIn': 'Phóng to',
  'map.zoomOut': 'Thu nhỏ',
  'map.all': 'Xem mọi địa điểm',
  'map.none': 'Chưa có bài nào gắn địa điểm.',
  'map.data': 'Dữ liệu từ',
  'journal.entry': '{n} bài',
  'journal.entries': '{n} bài',
  'journal.more': '{n} bài nữa',
  'journal.today': 'Hôm nay',
  'journal.latest': 'Bài mới nhất',
  'journal.quietMonth': 'Tháng này chưa viết gì.',
  'journal.previous': 'Trước: {name}',
  'journal.next': 'Sau: {name}',
  'kind.post': 'Bài viết',
  'kind.note': 'Ghi chú',
  'kind.series': 'Bài trong chuỗi',
  'filter.title': 'Lọc bài',
  'filter.search': 'Tìm theo tên',
  'filter.kind': 'Loại',
  'filter.topic': 'Chủ đề',
  'filter.label': 'Nhãn',
  'filter.time': 'Thời gian đọc',
  'filter.year': 'Năm',
  'filter.place': 'Địa điểm',
  'filter.short': 'Dưới 3 phút',
  'filter.medium': '3 đến 7 phút',
  'filter.long': 'Từ 8 phút',
  'filter.more': 'Loại, năm và địa điểm',
  'filter.clear': 'Bỏ bộ lọc',
  'filter.result': '{n} trên {total} bài',
  'filter.none': 'Không có bài nào khớp bộ lọc.',
  'lang.other': 'Tiếng Anh',

  'nav.work': 'Dự án',
  'nav.cv': 'Hồ sơ',
  'nav.about': 'Giới thiệu',
  'nav.skipToContent': 'Đến nội dung chính',
  'nav.primary': 'Điều hướng chính',

  'theme.toggle': 'Đổi giao diện',

  'lang.switch': 'Read in English',
  'lang.none': 'Chưa có bản tiếng Anh cho bài này',

  'work.title': 'Dự án',
  'work.intro': 'Những thứ tôi đã xây dựng và phát hành.',
  'work.projects': 'Dự án',
  'work.demos': 'Bản thử',
  'work.viewRepo': 'Mã nguồn',
  'work.viewStore': 'Chrome Web Store',
  'work.viewLive': 'Xem trực tiếp',

  'writing.partOf': 'Phần {n} trên {total}',
  'writing.previous': 'Trước',
  'writing.next': 'Tiếp',
  'writing.allParts': 'Tất cả các phần',
  'writing.partCount': '{n} phần',
  'writing.minutes': '{n} phút',
  'writing.contents': 'Nội dung',
  'writing.backToIndex': 'Nhật ký',
  'writing.by': '{name} viết',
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

/**
 * Builds a path in the given language: localePath('/projects', 'vi') -> '/vi/projects/'.
 * Pages end in a slash, because the host redirects to that form and every link
 * without it would cost a second request.
 */
export function localePath(path: string, lang: Lang): string {
  const served = /\/$|\.\w+$/.test(path) ? path : `${path}/`;
  return lang === defaultLang ? served : `/${lang}${served}`;
}

/** The language a reader would switch to from here. */
export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'vi' : 'en';
}
