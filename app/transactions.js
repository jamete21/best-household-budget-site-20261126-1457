// The transactions page: the full list with a working add / edit / delete
// form, a category filter and a text search. Every change goes through the
// store, which saves to localStorage and re-renders the page it is on.

import { CATEGORIES } from './data.js';
import { dateShort, escapeHtml, rp, rpSigned } from './format.js';

const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'income');

function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

function rowHtml(tx, readOnly = false) {
  const cat = categoryOf(tx.category);
  const expense = tx.amount < 0;
  return `<li class="tx-row" data-id="${tx.id}">
    <span class="tx-icon" style="background:${cat.color}1f;color:${cat.color}" aria-hidden="true">${cat.icon}</span>
    <span class="tx-main">
      <span class="tx-desc">${escapeHtml(tx.description)}</span>
      <span class="tx-meta">${dateShort(tx.date)} · ${cat.label}</span>
    </span>
    <span class="tx-amount ${expense ? 'out' : 'in'}">${rpSigned(tx.amount)}</span>
    ${readOnly ? '' : `<span class="tx-actions">
      <button type="button" class="btn-small" data-edit="${tx.id}">Ubah</button>
      <button type="button" class="btn-small danger" data-delete="${tx.id}">Hapus</button>
    </span>`}
  </li>`;
}

function filterList(list, category, query) {
  const q = query.trim().toLowerCase();
  return list
    .filter((tx) => (category === 'all' ? true : tx.category === category))
    .filter((tx) => (q === '' ? true : tx.description.toLowerCase().includes(q)))
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function summaryHtml(list) {
  const income = list.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const spending = list.filter((t) => t.amount < 0).reduce((s, t) => s + -t.amount, 0);
  return `<p class="tx-summary"><strong>${list.length} transaksi</strong> · masuk ${rp(income)} · keluar ${rp(spending)}</p>`;
}

// Full transactions page. `store` is { list, add, update, remove }.
export function renderTransactionsPage(store, el) {
  let category = 'all';
  let query = '';
  let editingId = null;

  function draw() {
    const list = filterList(store.list(), category, query);
    const editing = editingId ? store.list().find((t) => t.id === editingId) : null;
    el.innerHTML = `
      <section class="page-head">
        <div>
          <h1>Transaksi</h1>
          <p class="lede">Semua pemasukan dan pengeluaran keluarga di November 2026. Tambah, ubah, atau hapus — tersimpan otomatis di peramban ini.</p>
        </div>
        <button type="button" class="btn-primary" id="new-tx-btn">+ Tambah transaksi</button>
      </section>

      <section class="card form-card" id="tx-form-card" ${editing || editingId === 'new' ? '' : 'hidden'}>
        <h2>${editing ? 'Ubah transaksi' : 'Transaksi baru'}</h2>
        <form id="tx-form">
          <label>Deskripsi
            <input type="text" name="description" required maxlength="80" placeholder="cth. Super Indo — belanja mingguan" value="${editing ? escapeHtml(editing.description) : ''}">
          </label>
          <label>Tanggal
            <input type="date" name="date" required value="${editing ? editing.date : '2026-11-28'}" min="2026-11-01" max="2026-11-30">
          </label>
          <label>Kategori
            <select name="category">
              ${EXPENSE_CATEGORIES.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
              <option value="income" ${editing && editing.category === 'income' ? 'selected' : ''}>Pemasukan</option>
            </select>
          </label>
          <label>Jenis
            <select name="kind">
              <option value="expense" ${editing && editing.amount > 0 ? '' : 'selected'}>Pengeluaran</option>
              <option value="income" ${editing && editing.amount > 0 ? 'selected' : ''}>Pemasukan</option>
            </select>
          </label>
          <label>Jumlah (Rp)
            <input type="number" name="amount" required min="1000" step="500" placeholder="250000" value="${editing ? Math.abs(editing.amount) : ''}">
          </label>
          <div class="form-actions">
            <button type="submit" class="btn-primary">${editing ? 'Simpan perubahan' : 'Simpan transaksi'}</button>
            <button type="button" class="btn-ghost" id="cancel-tx">Batal</button>
          </div>
        </form>
      </section>

      <section class="card">
        <div class="tx-tools">
          <label> Kategori
            <select id="tx-filter">
              <option value="all">Semua kategori</option>
              ${CATEGORIES.map((c) => `<option value="${c.id}" ${category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
            </select>
          </label>
          <label class="tx-search">Cari
            <input type="search" id="tx-search" placeholder="cth. indomaret, PLN, gaji…" value="${escapeHtml(query)}">
          </label>
        </div>
        ${summaryHtml(list)}
        ${list.length === 0
          ? '<p class="empty">Tidak ada transaksi yang cocok. Coba ubah filter atau kata kunci.</p>'
          : `<ul class="tx-list">${list.map(rowHtml).join('')}</ul>`}
      </section>`;

    el.querySelector('#tx-filter').addEventListener('change', (e) => {
      category = e.target.value;
      draw();
    });
    el.querySelector('#tx-search').addEventListener('input', (e) => {
      query = e.target.value;
      draw();
      const input = el.querySelector('#tx-search');
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
    el.querySelector('#new-tx-btn').addEventListener('click', () => {
      editingId = 'new';
      draw();
      el.querySelector('#tx-form-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    const form = el.querySelector('#tx-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const amount = Math.abs(Number(data.get('amount')));
        const signed = data.get('kind') === 'income' ? amount : -amount;
        const tx = {
          date: String(data.get('date')),
          description: String(data.get('description')).trim(),
          category: String(data.get('category')),
          amount: signed,
        };
        if (editingId === 'new') store.add(tx);
        else store.update(editingId, tx);
        editingId = null;
        draw();
      });
      el.querySelector('#cancel-tx').addEventListener('click', () => {
        editingId = null;
        draw();
      });
    }
    el.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingId = btn.dataset.edit;
        draw();
        el.querySelector('#tx-form-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    el.querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tx = store.list().find((t) => t.id === btn.dataset.delete);
        if (tx && window.confirm(`Hapus "${tx.description}" (${rpSigned(tx.amount)})?`)) {
          store.remove(tx.id);
          draw();
        }
      });
    });
  }

  draw();
}

// Compact recent-transactions list for the dashboard (latest 6, read-only
// except for a link to the full page).
export function renderRecentList(store, el, count = 6) {
  const list = store.list().slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, count);
  el.innerHTML = `<ul class="tx-list">${list.map((tx) => rowHtml(tx, true)).join('')}</ul>
    <p class="card-link"><a href="#/transactions">Lihat semua ${store.list().length} transaksi →</a></p>`;
}
