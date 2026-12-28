const CONTACT_EMAIL = 'hoa@hoabestrong.com';

export function buildChecklistSummary({
  articleTitle = '',
  items = [],
  checkedIndices = [],
  lang = 'vi',
} = {}) {
  const safeItems = Array.isArray(items) ? items : [];
  const total = safeItems.length;
  const checkedSet = new Set(
    (Array.isArray(checkedIndices) ? checkedIndices : []).filter(
      (idx) => Number.isInteger(idx) && idx >= 0 && idx < total
    )
  );
  const checkedCount = checkedSet.size;
  const missingItems = safeItems.filter((_, idx) => !checkedSet.has(idx));
  const isEn = lang === 'en';
  const titleLabel = articleTitle || (isEn ? 'Legal checklist' : 'Checklist hồ sơ');

  let message;
  if (total === 0) {
    message = isEn
      ? `Hello Vo Van Hoa, I would like legal review regarding "${titleLabel}".`
      : `Chào anh Võ Văn Hoà, tôi muốn trao đổi thêm về "${titleLabel}".`;
  } else if (missingItems.length === 0) {
    message = isEn
      ? `Hello Vo Van Hoa, I have prepared all ${total}/${total} items in "${titleLabel}". I would like a legal review before filing.`
      : `Chào anh Võ Văn Hoà, tôi đã chuẩn bị đủ ${total}/${total} mục trong "${titleLabel}". Nhờ anh xem giúp hồ sơ trước khi nộp.`;
  } else {
    const missingList = missingItems.map((item, idx) => `${idx + 1}. ${item}`).join('\n');
    message = isEn
      ? `Hello Vo Van Hoa, I am preparing "${titleLabel}" (${checkedCount}/${total} ready). I still need guidance on:\n${missingList}`
      : `Chào anh Võ Văn Hoà, tôi đang chuẩn bị "${titleLabel}" (${checkedCount}/${total} mục đã sẵn sàng). Tôi còn thiếu hoặc cần tư vấn thêm:\n${missingList}`;
  }

  const subject = isEn
    ? `Checklist Review: ${titleLabel}`
    : `Trao đổi checklist: ${titleLabel}`;
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  return {
    checkedCount,
    total,
    missingItems,
    message,
    mailtoHref,
  };
}
