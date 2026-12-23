const faToEn = s => String(s).replace(/[۰-۹٠-٩]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d) >= 0 ? String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)) : '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const WEEKDAYS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];

const formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric', month: 'numeric', day: 'numeric',
});

export function persianParts(date) {
  const parts = formatter.formatToParts(date);
  const get = t => Number(faToEn(parts.find(p => p.type === t)?.value || '0')) || 0;
  return { jy: get('year'), jm: get('month'), jd: get('day') };
}

export function jalaliMonthName(jm) {
  return MONTHS[(jm - 1 + 12) % 12] || '';
}

export function todayJalali() {
  const now = new Date();
  return { ...persianParts(now), weekdayName: WEEKDAYS[now.getDay()] };
}

export function toJalaliDateString(date) {
  const { jy, jm, jd } = persianParts(date);
  return `${jd} ${jalaliMonthName(jm)} ${jy}`;
}

export function toJalaliInputString(date) {
  const { jy, jm, jd } = persianParts(date);
  return `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;
}

export function isoToPersianInput(iso) {
  if (!iso) return '';
  return toJalaliInputString(new Date(iso));
}

// Builds a Persian month grid using Intl for accuracy.
export function jalaliMonthGrid(jy, jm) {
  const days = [];
  // Persian new year falls around March 20/21 of (jy + 621).
  const base = new Date(Date.UTC(jy + 621, 2, 18));
  let cur = new Date(base);
  // Find the first Gregorian day belonging to requested Persian year/month.
  for (let i = 0; i < 60; i++) {
    const p = persianParts(cur);
    if (p.jy === jy && p.jm === jm) break;
    cur = new Date(cur.getTime() + 86400000);
  }
  while (true) {
    const p = persianParts(cur);
    if (p.jy !== jy || p.jm !== jm) break;
    days.push({
      jy, jm, jd: p.jd,
      iso: `${cur.getUTCFullYear()}-${String(cur.getUTCMonth() + 1).padStart(2, '0')}-${String(cur.getUTCDate()).padStart(2, '0')}`,
      weekday: (cur.getUTCDay() + 1) % 7, // 0 = Saturday
    });
    cur = new Date(cur.getTime() + 86400000);
  }
  const leading = days.length ? days[0].weekday : 0;
  return { days, leading };
}

export { MONTHS as JALALI_MONTHS };
