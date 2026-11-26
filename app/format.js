// Money and date helpers for Hearth & Ledger. One job: format figures the
// same way on every page, so a dollar always reads like a dollar.

export function money(n) {
  const v = Number(n) || 0;
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export function money2(n) {
  const v = Number(n) || 0;
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function pct(n, digits = 1) {
  return (Number(n) || 0).toFixed(digits) + '%';
}

export function signed(n) {
  const v = Number(n) || 0;
  return (v >= 0 ? '+' : '−') + money(Math.abs(v)).slice(0);
}

export function monthName(key) {
  return { jun: 'June', jul: 'July', aug: 'August', sep: 'September', oct: 'October', nov: 'November' }[key] || key;
}

export function shortMonth(key) {
  return { jun: 'Jun', jul: 'Jul', aug: 'Aug', sep: 'Sep', oct: 'Oct', nov: 'Nov' }[key] || key;
}

// "Nov 3" style label for a 2026-11-03 date string.
export function niceDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m - 1]} ${d}`;
}

// Projected finish: months from December 2026 at a monthly contribution.
export function finishDate(remaining, monthly) {
  if (monthly <= 0) return '—';
  const months = Math.ceil(remaining / monthly);
  const start = new Date(2026, 11, 1); // December 2026
  const end = new Date(start.getFullYear(), start.getMonth() + months - 1, 1);
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${names[end.getMonth()]} ${end.getFullYear()}`;
}
