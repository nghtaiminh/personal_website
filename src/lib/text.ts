export const pad = (value: number) => String(value).padStart(2, '0');

export const localeOf = (lang: string) => (lang === 'vi' ? 'vi-VN' : 'en-GB');

/** Lower case without tone marks, so "nhat ky" matches "Nhật ký". */
export const fold = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
