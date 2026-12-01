/**
 * Normalize Vietnamese/English search text by removing diacritics and normalizing whitespace.
 */
export function normalizeSearchText(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Format fee text with VNĐ/VND currency and optional billing unit, leaving agreement quotes untouched.
 */
export function formatDisplayFee(feeText, locale, unit = '') {
  if (!feeText) return '';
  const lower = String(feeText).toLowerCase();
  if (lower.includes('thỏa thuận') || lower.includes('agreement')) {
    return feeText;
  }
  const currency = locale === 'vi' ? 'VNĐ' : 'VND';
  return `${feeText} ${currency}${unit || ''}`;
}

/**
 * Filter fee schedule rows by category and diacritic-insensitive / digit-friendly search query.
 */
export function filterFeeItems(items, { category = 'all', query = '', locale = 'vi' } = {}) {
  const normQ = normalizeSearchText(query);
  const digitsQ = /^\d{3,}$/.test(normQ.replace(/[.,\s]/g, '')) ? normQ.replace(/[.,\s]/g, '') : '';

  return (items || []).filter((item) => {
    if (category !== 'all' && item.category !== category) {
      return false;
    }
    if (!normQ) return true;

    const serviceText = normalizeSearchText(item.service?.[locale]);
    const feeText = normalizeSearchText(item.fee?.[locale]);
    const unitText = normalizeSearchText(item.unit?.[locale]);
    const noteText = normalizeSearchText(item.note?.[locale]);
    const sttRaw = String(item.stt ?? '');
    const sttPadded = sttRaw.padStart(2, '0');

    if (
      serviceText.includes(normQ) ||
      feeText.includes(normQ) ||
      unitText.includes(normQ) ||
      noteText.includes(normQ) ||
      sttRaw.includes(normQ) ||
      sttPadded.includes(normQ)
    ) {
      return true;
    }

    if (digitsQ && feeText.replace(/[.,]/g, '').includes(digitsQ)) {
      return true;
    }

    return false;
  });
}
