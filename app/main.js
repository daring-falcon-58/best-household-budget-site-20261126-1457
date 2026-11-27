// Rumah Tangga — main: routing (hash), event delegation, persistence glue.
// Views return HTML; this file owns the state and every user action.

import {
  loadState, saveState, seedState, totalsFor, historyRows, spentByCategory,
  billsSummary, fmtRp, monthName, MONTH_NOW, uid, toCSV,
} from './data.js';
import { drawMonthBars, drawCategoryDonut } from './charts.js';
import { render, routeTitle } from './views.js';

const ROUTES = ['dashboard', 'transactions', 'categories', 'bills', 'goals', 'reports'];

let state = loadState();
const ui = { query: '', catFilter: 'all', typeFilter: 'all', editingId: '' };

const viewEl = document.getElementById('view');
const ratePill = document.getElementById('ratePill');

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '').split('/')[0];
  return ROUTES.includes(hash) ? hash : 'dashboard';
}

function drawCharts(route) {
  if (route !== 'dashboard') return;
  const bars = document.getElementById('chartBars');
  const donut = document.getElementById('chartDonut');
  if (bars) drawMonthBars(bars, historyRows(state));
  if (donut) {
    const slices = spentByCategory(state).filter((c) => c.spent > 0);
    drawCategoryDonut(donut, slices, totalsFor(state).spent);
  }
}

function renderAll() {
  const route = currentRoute();
  viewEl.innerHTML = render(route, state, ui);
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  document.title = `Rumah Tangga — ${routeTitle(route)}`;
  const t = totalsFor(state);
  ratePill.textContent = `Tabungan ${t.rate}%`;
  drawCharts(route);
}

function notice(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function downloadCSV(filename, rows) {
  const blob = new Blob([toCSV(rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function monthCSVRows() {
  const rows = [['Tanggal', 'Keterangan', 'Kategori', 'Jenis', 'Jumlah (Rp)']];
  const sorted = [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const t of sorted) {
    const cat = t.cat === 'income' ? 'Pemasukan' : (state.categories.find((c) => c.id === t.cat)?.name || t.cat);
    rows.push([t.date, t.desc, cat, t.kind === 'in' ? 'Masuk' : 'Keluar', String(t.amount)]);
  }
  return rows;
}

function readNumber(input, min) {
  const v = Number(input.value);
  return Number.isFinite(v) && v >= min ? Math.round(v) : null;
}

function saveAndRender() {
  saveState(state);
  renderAll();
}

// --- Forms ---

viewEl.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const form = ev.target;
  if (form.id === 'txForm') {
    const date = form.date.value;
    const desc = form.desc.value.trim();
    const cat = form.cat.value;
    const kind = form.kind.value;
    const amount = readNumber(form.amount, 1000);
    if (!date || !desc || !amount) {
      notice('txNotice', 'Lengkapi tanggal, keterangan, dan jumlah minimal Rp 1.000.');
      return;
    }
    let msg;
    if (form.dataset.editing) {
      const tr = state.transactions.find((x) => x.id === form.dataset.editing);
      if (tr) Object.assign(tr, { date, desc, cat, kind, amount });
      ui.editingId = '';
      msg = `Transaksi "${desc}" diperbarui.`;
    } else {
      state.transactions.push({ id: uid('t'), date, desc, cat, kind, amount });
      msg = `Ditambahkan: ${desc} — ${fmtRp(amount)}.`;
    }
    saveAndRender();
    // Re-render wipes the notice node, so set the message on the fresh one.
    const n = document.getElementById('txNotice');
    if (n) n.textContent = msg;
    return;
  }
  if (form.id === 'billForm') {
    const name = form.name.value.trim();
    const amount = readNumber(form.amount, 1000);
    const day = readNumber(form.day, 1);
    if (!name || !amount || !day || day > 28) {
      notice('billNotice', 'Lengkapi nama, jumlah minimal Rp 1.000, dan tanggal 1–28.');
      return;
    }
    state.bills.push({ id: uid('b'), name, amount, day, paid: false });
    saveAndRender();
    const n = document.getElementById('billNotice');
    if (n) n.textContent = `Tagihan "${name}" ditambahkan.`;
    return;
  }
  if (form.id === 'goalForm') {
    const name = form.name.value.trim();
    const target = readNumber(form.target, 10000);
    const saved = readNumber(form.saved, 0) ?? 0;
    if (!name || !target) {
      notice('goalNotice', 'Lengkapi nama target dan jumlah minimal Rp 10.000.');
      return;
    }
    state.goals.push({ id: uid('g'), name, target, saved: Math.min(saved, target) });
    saveAndRender();
    const n = document.getElementById('goalNotice');
    if (n) n.textContent = `Target "${name}" dibuat.`;
    return;
  }
  if (form.id === 'budgetForm') {
    ev.preventDefault();
  }
});

// --- Clicks (delegated) ---

viewEl.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === 'delete-tx') {
    const tr = state.transactions.find((x) => x.id === id);
    state.transactions = state.transactions.filter((x) => x.id !== id);
    if (ui.editingId === id) ui.editingId = '';
    saveAndRender();
    const n = document.getElementById('txNotice');
    if (n && tr) n.textContent = `Dihapus: ${tr.desc}.`;
    return;
  }
  if (action === 'edit-tx') {
    ui.editingId = id;
    renderAll();
    document.getElementById('txDesc')?.focus();
    return;
  }
  if (action === 'cancel-edit') {
    ui.editingId = '';
    renderAll();
    return;
  }
  if (action === 'export-month') {
    downloadCSV(`rumah-tangga-${MONTH_NOW}.csv`, monthCSVRows());
    return;
  }
  if (action === 'export-all') {
    downloadCSV(`rumah-tangga-semua-${MONTH_NOW}.csv`, monthCSVRows());
    const n = document.getElementById('reportNotice');
    if (n) n.textContent = 'CSV semua transaksi diunduh.';
    return;
  }
  if (action === 'toggle-bill') {
    const b = state.bills.find((x) => x.id === id);
    if (b) b.paid = !b.paid;
    saveAndRender();
    return;
  }
  if (action === 'delete-bill') {
    state.bills = state.bills.filter((x) => x.id !== id);
    saveAndRender();
    return;
  }
  if (action === 'fund-goal') {
    const input = document.querySelector(`[data-fund-for="${id}"]`);
    const amount = input ? readNumber(input, 1000) : null;
    const g = state.goals.find((x) => x.id === id);
    if (!g || !amount) {
      if (input) input.focus();
      return;
    }
    g.saved = Math.min(g.target, g.saved + amount);
    saveAndRender();
    return;
  }
  if (action === 'delete-goal') {
    state.goals = state.goals.filter((x) => x.id !== id);
    saveAndRender();
    return;
  }
  if (action === 'reset-data') {
    state = seedState();
    ui.editingId = '';
    saveAndRender();
    const n = document.getElementById('reportNotice');
    if (n) n.textContent = 'Contoh keluarga dimuat ulang.';
    return;
  }
});

// --- Inputs (delegated): filters + budget edits ---

viewEl.addEventListener('input', (ev) => {
  const el = ev.target;
  if (el.id === 'q') {
    ui.query = el.value;
    // Re-render only the table body would be nicer; a full re-render loses
    // focus, so update the list in place by re-rendering and restoring focus.
    const pos = el.selectionStart;
    renderAll();
    const q = document.getElementById('q');
    if (q) {
      q.focus();
      q.setSelectionRange(pos, pos);
    }
    return;
  }
  if (el.id === 'catFilter') {
    ui.catFilter = el.value;
    renderAll();
    return;
  }
  if (el.id === 'typeFilter') {
    ui.typeFilter = el.value;
    renderAll();
    return;
  }
});

viewEl.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.dataset && el.dataset.budgetFor) {
    const amount = readNumber(el, 0);
    if (amount === null) {
      notice('budgetNotice', 'Anggaran harus angka 0 atau lebih.');
      renderAll();
      return;
    }
    const cat = state.categories.find((c) => c.id === el.dataset.budgetFor);
    if (cat) {
      cat.budget = amount;
      saveAndRender();
      const n = document.getElementById('budgetNotice');
      if (n) n.textContent = `Anggaran ${cat.name} diubah menjadi ${fmtRp(amount)}.`;
    }
    return;
  }
  if (el.id === 'q' || el.id === 'catFilter' || el.id === 'typeFilter') {
    renderAll();
  }
});

window.addEventListener('hashchange', renderAll);
window.addEventListener('resize', () => drawCharts(currentRoute()));

renderAll();
