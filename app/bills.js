// Bills & goals page: recurring bills with a working "mark as paid" toggle
// and savings goals with a working "add savings" form. Paid state and goal
// balances are kept in the store (localStorage) so they survive a reload.

import { BILLS, GOALS } from './data.js';
import { dateId, pct, rp } from './format.js';

const TODAY = '2026-11-28';

function billRow(bill) {
  const due = `Jatuh tempo ${bill.dueDay} Nov 2026`;
  const state = bill.paid
    ? `<span class="badge ok">Lunas · ${bill.paidDate ? dateId(bill.paidDate) : ''}</span>`
    : (bill.dueDay === 28
      ? '<span class="badge over">Jatuh tempo hari ini</span>'
      : (bill.dueDay < 28
        ? '<span class="badge over">Terlambat</span>'
        : '<span class="badge warn">Belum lunas</span>'));
  return `<li class="bill-row">
    <span class="bill-main">
      <span class="bill-name">${bill.name}</span>
      <span class="bill-meta">${bill.provider} · ${due}${bill.autopay ? ' · Autodebet' : ''}</span>
    </span>
    <span class="bill-amount">${rp(bill.amount)}</span>
    ${state}
    <button type="button" class="btn-small" data-bill="${bill.id}">${bill.paid ? 'Batalkan lunas' : 'Tandai lunas'}</button>
  </li>`;
}

function goalCard(goal) {
  const ratio = goal.saved / goal.target;
  return `<article class="goal-card">
    <header class="goal-head">
      <h3>${goal.name}</h3>
      <span class="goal-pct">${pct(ratio * 100)}</span>
    </header>
    <p class="goal-detail">${goal.detail}</p>
    <div class="progress" role="progressbar" aria-valuenow="${Math.round(ratio * 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="Target ${goal.name}">
      <div class="progress-fill ok" style="width:${Math.round(ratio * 100)}%"></div>
    </div>
    <p class="budget-foot"><span>${rp(goal.saved)} terkumpul</span><span>Target ${rp(goal.target)}</span></p>
    <p class="budget-foot"><span>Sisa ${rp(goal.target - goal.saved)}</span></p>
    <form class="goal-form" data-goal="${goal.id}">
      <label>Tambah tabungan (Rp)
        <input type="number" name="amount" required min="1000" step="1000" placeholder="100000">
      </label>
      <button type="submit" class="btn-small">+ Tambah</button>
    </form>
  </article>`;
}

export function renderBillsPage(store, el) {
  const bills = store.bills();
  const goals = store.goals();
  const unpaid = bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);

  el.innerHTML = `
    <section class="page-head">
      <div>
        <h1>Tagihan &amp; Target Tabungan</h1>
        <p class="lede">Tagihan rutin yang jatuh tempo di November dan target tabungan keluarga. ${unpaid.length} tagihan belum lunas (${rp(unpaidTotal)}), ${bills.length - unpaid.length} sudah lunas (${rp(paidTotal)}).</p>
      </div>
    </section>

    <section class="card">
      <h2>Tagihan rutin — November 2026</h2>
      <ul class="bill-list">${bills.map(billRow).join('')}</ul>
      <p class="hint">Menandai tagihan sebagai lunas hanya mengubah status di halaman ini — tagihan yang sudah tercatat sebagai transaksi tetap ada di halaman Transaksi.</p>
    </section>

    <section>
      <h2 class="section-title">Target tabungan</h2>
      <div class="goal-grid">${goals.map(goalCard).join('')}</div>
    </section>`;

  el.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.toggleBill(btn.dataset.bill, TODAY);
      renderBillsPage(store, el);
    });
  });
  el.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (amount > 0) {
        store.addToGoal(form.dataset.goal, amount);
        renderBillsPage(store, el);
      }
    });
  });
}
