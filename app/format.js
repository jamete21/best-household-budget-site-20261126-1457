// Rupiah formatting and small date helpers. Everything the site shows as
// money goes through here, so the format stays identical on every page.

const RUPIAH = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

// Full form: Rp16.287.000
export function rp(amount) {
  return RUPIAH.format(amount);
}

// Short form for chart labels and tight spaces: Rp16,3 jt / Rp462 rb
export function rpShort(amount) {
  const abs = Math.abs(amount);
  if (abs >= 1000000) {
    const jt = abs / 1000000;
    return `Rp${jt.toFixed(1).replace('.', ',')} jt`;
  }
  if (abs >= 1000) return `Rp${Math.round(abs / 1000)} rb`;
  return `Rp${abs}`;
}

// Signed form for transaction rows: -Rp325.000 / +Rp12.500.000
export function rpSigned(amount) {
  if (amount < 0) return `-${rp(-amount)}`;
  return `+${rp(amount)}`;
}

// Percent with one decimal, Indonesian comma: 27,5%
export function pct(value) {
  return `${value.toFixed(1).replace('.', ',')}%`;
}

// '2026-11-05' -> '5 Nov 2026'
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function dateId(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS_ID[m - 1]} ${y}`;
}

// '2026-11-05' -> 'Kam, 5 Nov' (weekday in Indonesian)
const DAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function dateShort(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DAYS_ID[day]}, ${d} ${MONTHS_ID[m - 1]}`;
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
