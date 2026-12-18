/**
 * 统一的日期时间展示：空值返回空串，非法日期也返回空串，避免 Invalid Date
 */
export function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

export default formatDateTime;
