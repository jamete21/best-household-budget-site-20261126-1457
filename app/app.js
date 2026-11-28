// Lumbung — the Hartono household budget. Router, store and dashboard.
//
//   #/                dashboard: month summary, trend + category charts,
//                     budgets closest to their limit, recent transactions
//   #/transactions    full list with add / edit / delete, filter, search
//   #/budgets         all 8 monthly budgets with progress and warnings
//   #/bills           recurring bills and savings goals
//
// The store keeps the household's edits in localStorage (key lumbung-v1)
// over the seed data in data.js, so every page always reads the same
// numbers. window.__shotReady is false while a page renders and true once
// it is on screen, so a screenshot script knows when to capture.

import { BILLS, BUDGETS, CATEGORIES, GOALS, HOUSEHOLD, MONTHLY, TRANSACTIONS } from './data.js';
import { drawDonut, drawTrendChart } from './charts.js';
import { pct, rp, rpShort } from './format.js';
import { renderBudgetStrip, renderBudgetsPage, spendingByCategory } from './budgets.js';
import { renderBillsPage } from './bills.js';
import { renderRecentList, renderTransactionsPage } from './transactions.js';

const STORE_KEY = 'lumbung-v1';
const app = document.getElementById('app');

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.transactions) && saved.transactions.length > 0) return saved;
    }
  } catch {
    // Corrupt or unavailable storage: fall back to the seed data.
  }
  return {
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
  };
}

let state = loadState();

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the page still works for this visit.
  }
}

function nextId(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

const store = {
  list: () => state.transactions,
  add(tx) {
    state.transactions.push({ id: nextId('u'), ...tx });
    save();
  },
  update(id, tx) {
    const i = state.transactions.findIndex((t) => t.id === id);
    if (i >= 0) {
      state.transactions[i] = { id, ...tx };
      save();
    }
  },
  remove(id) {
    state.transactions = state.transactions.filter((t) => t.id !== id);
    save();
  },
  bills: () => state.bills,
  goals: () => state.goals,
  toggleBill(id, today) {
    const bill = state.bills.find((b) => b.id === id);
    if (bill) {
      bill.paid = !bill.paid;
      bill.paidDate = bill.paid ? today : null;
      save();
    }
  },
  addToGoal(id, amount) {
    const goal = state.goals.find((g) => g.id === id);
    if (goal) {
      goal.saved = Math.min(goal.target, goal.saved + amount);
      save();
    }
  },
  reset() {
    state = {
      transactions: TRANSACTIONS.map((t) => ({ ...t })),
      bills: BILLS.map((b) => ({ ...b })),
      goals: GOALS.map((g) => ({ ...g })),
    };
    save();
  },
};

function monthTotals(transactions) {
  const income = transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const spending = transactions.filter((t) => t.amount < 0).reduce((s, t) => s + -t.amount, 0);
  return { income, spending, left: income - spending, rate: income > 0 ? ((income - spending) / income) * 100 : 0 };
}

function donutSlices(transactions) {
  const spent = spendingByCategory(transactions);
  return CATEGORIES.filter((c) => c.id !== 'income' && (spent[c.id] ?? 0) > 0)
    .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
}

function renderDashboard() {
  const { income, spending, left, rate } = monthTotals(store.list());
  const slices = donutSlices(store.list());
  const unpaid = store.bills().filter((b) => !b.paid);
  const biggest = slices[0];

  app.innerHTML = `
    <section class="page-head">
      <div>
        <h1>Dasbor — ${HOUSEHOLD.month}</h1>
        <p class="lede">${HOUSEHOLD.name} · ${HOUSEHOLD.members} · ${HOUSEHOLD.city}. Pemasukan bulan ini ${rp(income)}, pengeluaran ${rp(spending)} — tersisa ${rp(left)} untuk ditabung.</p>
      </div>
      <button type="button" class="btn-ghost" id="reset-data">Kembalikan data contoh</button>
    </section>

    <section class="stat-grid" aria-label="Ringkasan bulan ini">
      <article class="stat-card"><span class="stat-label">Pemasukan</span><strong class="stat-value in">${rp(income)}</strong><span class="stat-note">2 gaji + freelance</span></article>
      <article class="stat-card"><span class="stat-label">Pengeluaran</span><strong class="stat-value out">${rp(spending)}</strong><span class="stat-note">${store.list().filter((t) => t.amount < 0).length} transaksi</span></article>
      <article class="stat-card"><span class="stat-label">Sisa bulan ini</span><strong class="stat-value">${rp(left)}</strong><span class="stat-note">Untuk tabungan &amp; dana darurat</span></article>
      <article class="stat-card"><span class="stat-label">Tingkat tabungan</span><strong class="stat-value">${pct(rate)}</strong><span class="stat-note">Target keluarga: 25%</span></article>
    </section>

    <section class="chart-grid">
      <article class="card chart-card">
        <h2>Tren 6 bulan terakhir</h2>
        <p class="card-sub">Pemasukan vs pengeluaran, Juni – November 2026</p>
        <div class="legend"><span><i class="swatch" style="background:#0f766e"></i>Pemasukan</span><span><i class="swatch" style="background:#c2410c"></i>Pengeluaran</span></div>
        <canvas id="trend-chart" height="260" aria-label="Grafik batang pemasukan dan pengeluaran enam bulan terakhir" role="img"></canvas>
        <p class="chart-note">November: pengeluaran ${rpShort(spending)} dari pemasukan ${rpShort(income)} — lebih hemat dari September dan Oktober.</p>
      </article>
      <article class="card chart-card">
        <h2>Pengeluaran per kategori</h2>
        <p class="card-sub">Ke mana uang bulan ini pergi</p>
        <canvas id="donut-chart" height="260" aria-label="Diagram lingkaran pengeluaran per kategori" role="img"></canvas>
        <ul class="donut-legend">
          ${slices.map((s) => `<li><i class="swatch" style="background:${s.color}"></i>${s.label}<span>${rp(s.value)}</span></li>`).join('')}
        </ul>
        <p class="chart-note">Kategori terbesar: ${biggest.label} (${rp(biggest.value)}), sebagian besar cicilan KPR Rp3.500.000.</p>
      </article>
    </section>

    <section>
      <h2 class="section-title">Anggaran yang paling mepet</h2>
      <div class="budget-grid" id="budget-strip"></div>
    </section>

    <section class="duo-grid">
      <article class="card">
        <h2>Transaksi terbaru</h2>
        <div id="recent-list"></div>
      </article>
      <article class="card">
        <h2>Tagihan yang belum lunas</h2>
        ${unpaid.length === 0
          ? '<p class="empty">Semua tagihan November sudah lunas. 🎉</p>'
          : `<ul class="bill-list">${unpaid.map((b) => `<li class="bill-row"><span class="bill-main"><span class="bill-name">${b.name}</span><span class="bill-meta">${b.provider} · jatuh tempo ${b.dueDay} Nov</span></span><span class="bill-amount">${rp(b.amount)}</span></li>`).join('')}</ul>
             <p class="card-link"><a href="#/bills">Kelola tagihan &amp; target tabungan →</a></p>`}
        <h2 class="spaced">Target tabungan</h2>
        <ul class="goal-mini">
          ${store.goals().map((g) => `<li><span>${g.name}</span><span>${rp(g.saved)} / ${rp(g.target)}</span><span class="mini-bar"><i style="width:${Math.round((g.saved / g.target) * 100)}%"></i></span></li>`).join('')}
        </ul>
      </article>
    </section>`;

  renderBudgetStrip(store, document.getElementById('budget-strip'));
  renderRecentList(store, document.getElementById('recent-list'));
  drawTrendChart(document.getElementById('trend-chart'), MONTHLY);
  drawDonut(document.getElementById('donut-chart'), slices);
  document.getElementById('reset-data').addEventListener('click', () => {
    if (window.confirm('Kembalikan semua data ke contoh awal November 2026? Perubahanmu akan hilang.')) {
      store.reset();
      render();
    }
  });
}

const ROUTES = {
  '/': { title: `Lumbung — Anggaran ${HOUSEHOLD.name}`, render: renderDashboard },
  '/transactions': { title: 'Transaksi | Lumbung', render: () => renderTransactionsPage(store, app) },
  '/budgets': { title: 'Anggaran Bulanan | Lumbung', render: () => renderBudgetsPage(store, app) },
  '/bills': { title: 'Tagihan & Tabungan | Lumbung', render: () => renderBillsPage(store, app) },
};

function render() {
  window.__shotReady = false;
  const path = (location.hash.match(/^#(\/[^?]*)/) || [null, '/'])[1];
  const route = ROUTES[path] ?? ROUTES['/'];
  document.title = route.title;
  document.querySelectorAll('.nav-link').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#${path}`);
  });
  route.render();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const trend = document.getElementById('trend-chart');
    const donut = document.getElementById('donut-chart');
    if (trend) drawTrendChart(trend, MONTHLY);
    if (donut) drawDonut(donut, donutSlices(store.list()));
  }, 150);
});

render();
