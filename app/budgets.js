// Budget pages: one card per category with a progress bar against the
// monthly limit, the amount left, and a warning when the limit is near or
// passed. The same card is reused on the dashboard and the budgets page.

import { BUDGETS, CATEGORIES } from './data.js';
import { pct, rp } from './format.js';

function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

// Total spent per category from the transaction list.
export function spendingByCategory(transactions) {
  const spent = {};
  for (const tx of transactions) {
    if (tx.amount < 0) spent[tx.category] = (spent[tx.category] ?? 0) + -tx.amount;
  }
  return spent;
}

function statusOf(ratio) {
  if (ratio > 1) return { label: 'Melewati batas', tone: 'over' };
  if (ratio >= 0.9) return { label: 'Hampir habis', tone: 'warn' };
  if (ratio >= 0.7) return { label: 'Mendekati batas', tone: 'warn' };
  return { label: 'Aman', tone: 'ok' };
}

export function budgetCardHtml(budget, spent) {
  const cat = categoryOf(budget.category);
  const ratio = spent / budget.limit;
  const shown = Math.min(ratio, 1);
  const left = budget.limit - spent;
  const status = statusOf(ratio);
  return `<article class="budget-card">
    <header class="budget-head">
      <span class="tx-icon" style="background:${cat.color}1f;color:${cat.color}" aria-hidden="true">${cat.icon}</span>
      <span class="budget-titles">
        <h3>${cat.label}</h3>
        <span class="budget-spent">${rp(spent)} dari ${rp(budget.limit)}</span>
      </span>
      <span class="badge ${status.tone}">${status.label}</span>
    </header>
    <div class="progress" role="progressbar" aria-valuenow="${Math.round(ratio * 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="Anggaran ${cat.label}">
      <div class="progress-fill ${status.tone}" style="width:${Math.round(shown * 100)}%"></div>
    </div>
    <p class="budget-foot">
      <span>${pct(ratio * 100)} terpakai</span>
      <span>${left >= 0 ? `Sisa ${rp(left)}` : `Lebih ${rp(-left)}`}</span>
    </p>
  </article>`;
}

// Full budgets page.
export function renderBudgetsPage(store, el) {
  const spent = spendingByCategory(store.list());
  const totalLimit = BUDGETS.reduce((s, b) => s + b.limit, 0);
  const totalSpent = Object.values(spent).reduce((s, v) => s + v, 0);
  const over = BUDGETS.filter((b) => (spent[b.category] ?? 0) > b.limit);
  const near = BUDGETS.filter((b) => {
    const r = (spent[b.category] ?? 0) / b.limit;
    return r >= 0.9 && r <= 1;
  });

  const advice = over.length > 0
    ? `⚠️ ${over.map((b) => categoryOf(b.category).label).join(' dan ')} sudah melewati batas bulan ini. Pangkas belanja di kategori itu sampai 30 November, atau geser sisa dari kategori yang masih longgar.`
    : near.length > 0
      ? `Hati-hati: ${near.map((b) => categoryOf(b.category).label).join(', ')} sudah di atas 90% batasnya dengan 2 hari tersisa di bulan ini.`
      : 'Semua kategori masih di dalam batas. Pertahankan sampai akhir bulan.';

  el.innerHTML = `
    <section class="page-head">
      <div>
        <h1>Anggaran Bulanan</h1>
        <p class="lede">Delapan kategori belanja keluarga, dari belanja harian sampai hiburan. Total terpakai ${rp(totalSpent)} dari ${rp(totalLimit)} (${pct((totalSpent / totalLimit) * 100)}).</p>
      </div>
    </section>
    <p class="advice">${advice}</p>
    <section class="budget-grid">
      ${BUDGETS.map((b) => budgetCardHtml(b, spent[b.category] ?? 0)).join('')}
    </section>
    <section class="card tip-card">
      <h2>Cara membaca anggaran ini</h2>
      <p>Setiap batas disusun di awal bulan dari penghasilan Rp22.450.000. Belanja di atas 90% batas diberi tanda kuning, di atas 100% diberi tanda merah. Transaksi baru yang kamu tambah di halaman Transaksi langsung mengubah angka di sini.</p>
    </section>`;
}

// Compact budget strip for the dashboard: the three categories closest to
// (or past) their limit, plus a link to the full page.
export function renderBudgetStrip(store, el) {
  const spent = spendingByCategory(store.list());
  const ranked = BUDGETS
    .map((b) => ({ budget: b, ratio: (spent[b.category] ?? 0) / b.limit, spent: spent[b.category] ?? 0 }))
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, 3);
  el.innerHTML = ranked.map(({ budget, spent: s }) => budgetCardHtml(budget, s)).join('')
    + `<p class="card-link"><a href="#/budgets">Lihat semua 8 anggaran →</a></p>`;
}
