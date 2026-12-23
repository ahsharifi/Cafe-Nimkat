export const faDigits = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
const enMap = {'۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9','٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9'};

export function toFaNum(input) {
  if (input === null || input === undefined) return '';
  return String(input).replace(/\d/g, d => faDigits[d]);
}
export function toEnNum(input) {
  if (input === null || input === undefined) return '';
  return String(input).replace(/[۰-۹٠-٩]/g, d => enMap[d] ?? d).replace(/,/g, '');
}
export function formatMoney(num) {
  const n = Number(num) || 0;
  return toFaNum(n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','));
}
export function parseMoney(str) {
  const clean = toEnNum(str).replace(/[^\d]/g, '');
  return clean ? parseInt(clean, 10) : 0;
}
export function formatMoneyInputValue(str) {
  const n = parseMoney(str);
  if (!n) return '';
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',').replace(/\d/g, d => faDigits[d]);
}
export function isoToJalaliStr(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
export function isoToJalaliLong(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' }).format(d);
}
export function persianDateLabel(date) {
  const d = new Date(date);
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(d);
}
export function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '؟';
  if (parts.length === 1) return parts[0].slice(0, 1);
  return parts[0].slice(0, 1) + ' ' + parts[1].slice(0, 1);
}
export function roleLabel(role) {
  return role === 'owner' ? 'مدیر اصلی' : 'مدیر';
}
export function statusLabel(status) {
  const map = { preparing: 'در حال آماده‌سازی', progress: 'در حال آماده‌سازی', delivered: 'تحویل شده', pending: 'در انتظار پرداخت', cancelled: 'لغو شده' };
  return map[status] || status;
}
export function statusBadgeClass(status) {
  const map = { preparing: 'badge-info', progress: 'badge-info', delivered: 'badge-success', pending: 'badge-warning', cancelled: 'badge-danger' };
  return map[status] || 'badge-neutral';
}
export function paymentStatusLabel(status) {
  const map = { paid: 'پرداخت شده', pending: 'در انتظار پرداخت', failed: 'ناموفق', cancelled: 'لغو شده' };
  return map[status] || status;
}
export function orderTypeLabel(type) {
  return type === 'dine_in' ? 'حضوری' : 'بیرون‌بر';
}
export function paymentMethodLabel(method) {
  return method === 'online' ? 'آنلاین' : 'نقدی';
}
