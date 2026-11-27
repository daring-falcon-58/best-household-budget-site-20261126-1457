/* Rumah Tangga — household budget app.
 * Vanilla JS, no libraries, no network requests. All state lives in
 * localStorage under "hbudget-v1"; the example household below is the seed.
 * Money is integer rupiah. Months are "YYYY-MM" strings.
 */
'use strict';

/* ---------- example household (seed data, stated in the README) ---------- */
const SEED = {
  version: 1,
  categories: [
    { name: 'Housing',       budget: 2500000 },
    { name: 'Groceries',     budget: 1800000 },
    { name: 'Utilities',     budget: 1200000 },
    { name: 'Transport',     budget: 900000 },
    { name: 'Dining',        budget: 800000 },
    { name: 'Entertainment', budget: 500000 },
    { name: 'Health',        budget: 500000 },
    { name: 'Education',     budget: 600000 },
    { name: 'Shopping',      budget: 500000 },
    { name: 'Other',         budget: 300000 },
  ],
  // November 2026, the example month. Income Rp 10,050,000; spending Rp 6,820,000.
  transactions: [
    { id: 't01', date: '2026-11-01', desc: 'Monthly salary — PT Nusantara Digital', cat: 'Income', type: 'income', amount: 8500000 },
    { id: 't02', date: '2026-11-01', desc: 'Rent — apartment', cat: 'Housing', type: 'expense', amount: 2500000 },
    { id: 't03', date: '2026-11-02', desc: 'Internet — IndiHome', cat: 'Utilities', type: 'expense', amount: 350000 },
    { id: 't04', date: '2026-11-03', desc: 'Groceries — pasar & supermarket', cat: 'Groceries', type: 'expense', amount: 420000 },
    { id: 't05', date: '2026-11-05', desc: 'Freelance design work', cat: 'Income', type: 'income', amount: 1200000 },
    { id: 't06', date: '2026-11-05', desc: 'GoFood lunch', cat: 'Dining', type: 'expense', amount: 85000 },
    { id: 't07', date: '2026-11-07', desc: 'Fuel — Pertamax', cat: 'Transport', type: 'expense', amount: 150000 },
    { id: 't08', date: '2026-11-08', desc: 'Electricity — PLN', cat: 'Utilities', type: 'expense', amount: 450000 },
    { id: 't09', date: '2026-11-10', desc: 'Weekly groceries', cat: 'Groceries', type: 'expense', amount: 385000 },
    { id: 't10', date: '2026-11-12', desc: 'Dinner with family', cat: 'Dining', type: 'expense', amount: 240000 },
    { id: 't11', date: '2026-11-14', desc: 'BPJS Kesehatan', cat: 'Health', type: 'expense', amount: 150000 },
    { id: 't12', date: '2026-11-15', desc: 'Tokopedia sale — old phone', cat: 'Income', type: 'income', amount: 350000 },
    { id: 't13', date: '2026-11-15', desc: 'Netflix + Spotify', cat: 'Entertainment', type: 'expense', amount: 210000 },
    { id: 't14', date: '2026-11-17', desc: 'Groceries — weekly shop', cat: 'Groceries', type: 'expense', amount: 310000 },
    { id: 't15', date: '2026-11-18', desc: 'Ride-hailing', cat: 'Transport', type: 'expense', amount: 120000 },
    { id: 't16', date: '2026-11-20', desc: 'School supplies', cat: 'Education', type: 'expense', amount: 275000 },
    { id: 't17', date: '2026-11-21', desc: 'Pharmacy', cat: 'Health', type: 'expense', amount: 180000 },
    { id: 't18', date: '2026-11-22', desc: 'Weekend groceries', cat: 'Groceries', type: 'expense', amount: 395000 },
    { id: 't19', date: '2026-11-24', desc: 'Restaurant — anniversary dinner', cat: 'Dining', type: 'expense', amount: 320000 },
    { id: 't20', date: '2026-11-25', desc: 'Water — PDAM', cat: 'Utilities', type: 'expense', amount: 180000 },
    { id: 't21', date: '2026-11-26', desc: 'Phone credit & data', cat: 'Utilities', type: 'expense', amount: 100000 },
  ],
  bills: [
    { id: 'b1', name: 'Rent — apartment', amount: 2500000, day: 1, paid: true },
    { id: 'b2', name: 'Internet — IndiHome', amount: 350000, day: 2, paid: true },
    { id: 'b3', name: 'Electricity — PLN', amount: 450000, day: 10, paid: true },
    { id: 'b4', name: 'BPJS Kesehatan', amount: 150000, day: 10, paid: true },
    { id: 'b5', name: 'Water — PDAM', amount: 180000, day: 15, paid: true },
    { id: 'b6', name: 'Credit card', amount: 750000, day: 28, paid: false },
    { id: 'b7', name: 'School fee', amount: 500000, day: 30, paid: false },
  ],
  goals: [
    { id: 'g1', name: 'Emergency fund', target: 20000000, saved: 12400000 },
    { id: 'g2', name: 'Family holiday — Bali', target: 6000000, saved: 2750000 },
    { id: 'g3', name: 'New laptop', target: 9000000, saved: 3200000 },
  ],
  // Closed months, for the 6-month trend and reports. November is computed live.
  history: [
    { month: '2026-06', income: 9700000, spent: 7900000 },
    { month: '2026-07', income: 9850000, spent: 8150000 },
    { month: '2026-08', income: 10100000, spent: 8400000 },
    { month: '2026-09', income: 9900000, spent: 7750000 },
    { month: '2026-10', income: 10050000, spent: 8050000 },
  ],
};

const STORE_KEY = 'hbudget-v1';
const MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
const MONTH_LABEL = {
  '2026-06': 'June 2026', '2026-07': 'July 2026', '2026-08': 'August 2026',
  '2026-09': 'September 2026', '2026-10': 'October 2026', '2026-11': 'November 2026',
};
const CAT_COLORS = {
  Housing: '#1d7a4f', Groceries: '#b45309', Utilities: '#1d4ed8', Transport: '#7c3aed',
  Dining: '#c2703d', Entertainment: '#db2777', Health: '#0891b2', Education: '#65a30d',
  Shopping: '#9333ea', Other: '#6b7280', Income: '#145c3b',
};

/* ---------- state ---------- */
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.version === 1 && Array.isArray(s.transactions)) return s;
    }
  } catch (e) { /* corrupted storage: fall through to the seed */ }
  return structuredClone(SEED);
}
function saveState() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

let state = loadState();
let currentMonth = '2026-11';
let txnSearch = '', txnFilterCat = '', txnFilterType = '';
let nextId = 100;

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
const fmt = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const monthOf = (dateStr) => dateStr.slice(0, 7);
const monthTxns = (m) => state.transactions.filter((t) => monthOf(t.date) === m);
const sumType = (list, type) => list.reduce((a, t) => a + (t.type === type ? t.amount : 0), 0);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function monthTotals(m) {
  if (m === '2026-11') {
    const list = monthTxns(m);
    return { income: sumType(list, 'income'), spent: sumType(list, 'expense') };
  }
  const h = state.history.find((x) => x.month === m);
  return h ? { income: h.income, spent: h.spent } : { income: 0, spent: 0 };
}
function spentByCategory(m) {
  const out = {};
  for (const t of monthTxns(m)) {
    if (t.type === 'expense') out[t.cat] = (out[t.cat] || 0) + t.amount;
  }
  return out;
}
/* "Today" for bill status. The example month is November 2026, so the 26th —
   the day the example data runs to — is the reference day for due/overdue. */
const TODAY_DAY = 26;

/* ---------- routing ---------- */
const VIEWS = ['dashboard', 'transactions', 'categories', 'bills', 'goals', 'reports'];
function route() {
  const name = (location.hash || '#dashboard').slice(1);
  const view = VIEWS.includes(name) ? name : 'dashboard';
  for (const v of VIEWS) {
    $('view-' + v).hidden = v !== view;
    const link = document.querySelector('[data-nav="' + v + '"]');
    if (link) link.classList.toggle('active', v === view);
  }
  if (view === 'dashboard') renderDashboard();
  if (view === 'transactions') renderTransactions();
  if (view === 'categories') renderCategories();
  if (view === 'bills') renderBills();
  if (view === 'goals') renderGoals();
  if (view === 'reports') renderReports();
}
window.addEventListener('hashchange', route);

/* ---------- dashboard ---------- */
function renderDashboard() {
  const t = monthTotals(currentMonth);
  const left = t.income - t.spent;
  const rate = t.income > 0 ? Math.round((left / t.income) * 100) : 0;
  $('statIncome').textContent = fmt(t.income);
  $('statIncomeSub').textContent = monthTxns(currentMonth).filter((x) => x.type === 'income').length + ' income entries this month';
  $('statSpent').textContent = fmt(t.spent);
  $('statSpentSub').textContent = monthTxns(currentMonth).filter((x) => x.type === 'expense').length + ' expenses this month';
  $('statLeft').textContent = fmt(left);
  $('statLeftSub').textContent = left >= 0 ? 'Available to save or carry over' : 'Over income — spending exceeds earnings';
  $('statRate').textContent = rate + '%';
  $('statRateSub').textContent = rate >= 20 ? 'Healthy — above 20%' : 'Below the 20% target';

  // Budget alert: categories at/over their limit.
  const spent = spentByCategory(currentMonth);
  const over = state.categories.filter((c) => (spent[c.name] || 0) > c.budget);
  const near = state.categories.filter((c) => {
    const s = spent[c.name] || 0;
    return s <= c.budget && s > 0.8 * c.budget;
  });
  const alert = $('budgetAlert');
  if (over.length) {
    alert.className = 'alert bad';
    alert.textContent = 'Over budget: ' + over.map((c) => c.name + ' (' + fmt(spent[c.name]) + ' of ' + fmt(c.budget) + ')').join(', ') + '. Move money from a category with room, or raise the limit on the Categories page.';
  } else if (near.length) {
    alert.className = 'alert';
    alert.textContent = 'Heads up: ' + near.map((c) => c.name).join(', ') + ' are past 80% of their monthly budgets with days still left in the month.';
  } else {
    alert.className = 'alert ok';
    alert.textContent = 'All categories are within budget this month. Nice work — ' + fmt(left) + ' is left to save.';
  }

  drawTrend();
  drawDonut();

  // Upcoming bills (unpaid, soonest due first).
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.day - b.day);
  $('upcomingBills').innerHTML = unpaid.length
    ? unpaid.map((b) => '<li><span class="bname">' + esc(b.name) + '</span><span>due day ' + b.day + '</span><span class="bamt">' + fmt(b.amount) + '</span></li>').join('')
    : '<li>All bills are paid for this month.</li>';

  // Goals mini list.
  $('goalMini').innerHTML = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return '<div class="catrow"><div class="cathead"><span class="name">' + esc(g.name) + '</span>' +
      '<span class="nums">' + fmt(g.saved) + ' of ' + fmt(g.target) + ' · ' + pct + '%</span></div>' +
      '<div class="bar"><span style="width:' + pct + '%"></span></div></div>';
  }).join('');
}

/* ---------- charts (canvas, no libraries) ---------- */
function drawTrend() {
  const cv = $('trendChart');
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height, padL = 58, padB = 30, padT = 12;
  ctx.clearRect(0, 0, W, H);
  const data = MONTHS.map((m) => ({ label: MONTH_LABEL[m].slice(0, 3), ...monthTotals(m) }));
  const max = Math.max(...data.map((d) => Math.max(d.income, d.spent))) * 1.1;
  const plotW = W - padL - 10, plotH = H - padT - padB;
  const bw = plotW / data.length;
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#6b7280';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i;
    const y = padT + plotH - (v / max) * plotH;
    ctx.fillText('Rp ' + (v / 1e6).toFixed(0) + ' jt', padL - 6, y + 4);
    ctx.strokeStyle = '#e5e7eb';
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - 10, y); ctx.stroke();
  }
  data.forEach((d, i) => {
    const x0 = padL + i * bw + bw * 0.18;
    const w = bw * 0.26;
    const hI = (d.income / max) * plotH, hS = (d.spent / max) * plotH;
    ctx.fillStyle = '#1d7a4f';
    ctx.fillRect(x0, padT + plotH - hI, w, hI);
    ctx.fillStyle = '#c2703d';
    ctx.fillRect(x0 + w + 3, padT + plotH - hS, w, hS);
    ctx.fillStyle = '#1f2937';
    ctx.textAlign = 'center';
    ctx.fillText(d.label, padL + i * bw + bw / 2, H - 8);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1d7a4f'; ctx.fillRect(W - 150, 2, 10, 10);
  ctx.fillStyle = '#1f2937'; ctx.fillText('Income', W - 136, 11);
  ctx.fillStyle = '#c2703d'; ctx.fillRect(W - 78, 2, 10, 10);
  ctx.fillStyle = '#1f2937'; ctx.fillText('Spending', W - 64, 11);
  const t = monthTotals(currentMonth);
  $('trendCaption').textContent = 'November so far: income ' + fmt(t.income) + ', spending ' + fmt(t.spent) +
    ' — saved ' + fmt(t.income - t.spent) + ' (' + (t.income ? Math.round(((t.income - t.spent) / t.income) * 100) : 0) + '%). June–October are closed months.';
}

function drawDonut() {
  const cv = $('donutChart');
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  ctx.clearRect(0, 0, W, H);
  const spent = spentByCategory(currentMonth);
  const entries = Object.entries(spent).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((a, e) => a + e[1], 0);
  const cx = 110, cy = H / 2, r = 95, rIn = 58;
  if (!total) {
    ctx.fillStyle = '#6b7280'; ctx.textAlign = 'center';
    ctx.fillText('No spending yet this month', cx, cy);
    $('donutLegend').innerHTML = '<li>No expenses recorded for ' + MONTH_LABEL[currentMonth] + '.</li>';
    return;
  }
  let a0 = -Math.PI / 2;
  for (const [cat, val] of entries) {
    const a1 = a0 + (val / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0, a1);
    ctx.closePath();
    ctx.fillStyle = CAT_COLORS[cat] || '#6b7280';
    ctx.fill();
    a0 = a1;
  }
  ctx.beginPath(); ctx.arc(cx, cy, rIn, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.fillStyle = '#1f2937'; ctx.textAlign = 'center'; ctx.font = 'bold 15px sans-serif';
  ctx.fillText(fmt(total), cx, cy - 2);
  ctx.fillStyle = '#6b7280'; ctx.font = '12px sans-serif';
  ctx.fillText('spent in ' + MONTH_LABEL[currentMonth].split(' ')[0], cx, cy + 16);
  $('donutLegend').innerHTML = entries.map(([cat, val]) =>
    '<li><span class="swatch" style="background:' + (CAT_COLORS[cat] || '#6b7280') + '"></span>' +
    esc(cat) + '<span class="amt">' + fmt(val) + ' · ' + Math.round((val / total) * 100) + '%</span></li>'
  ).join('');
}

/* ---------- transactions ---------- */
function fillCategoryOptions(select, includeIncome) {
  const cats = includeIncome ? ['Income', ...state.categories.map((c) => c.name)] : state.categories.map((c) => c.name);
  select.innerHTML = cats.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
}

function renderTransactions() {
  fillCategoryOptions($('txnCategory'), false);
  const filter = $('txnFilterCat');
  const cur = filter.value;
  filter.innerHTML = '<option value="">All categories</option>' +
    state.categories.map((c) => '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>').join('') +
    '<option value="Income">Income</option>';
  if ([...filter.options].some((o) => o.value === cur)) filter.value = cur;

  const list = monthTxns(currentMonth)
    .filter((t) => (!txnFilterCat || t.cat === txnFilterCat))
    .filter((t) => (!txnFilterType || t.type === txnFilterType))
    .filter((t) => (!txnSearch || t.desc.toLowerCase().includes(txnSearch.toLowerCase())))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  $('txnBody').innerHTML = list.length ? list.map((t) =>
    '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.desc) + '</td><td>' + esc(t.cat) + '</td>' +
    '<td>' + (t.type === 'income' ? '<span class="pos">Income</span>' : '<span class="neg">Expense</span>') + '</td>' +
    '<td class="num ' + (t.type === 'income' ? 'pos' : 'neg') + '">' + (t.type === 'income' ? '+' : '−') + fmt(t.amount) + '</td>' +
    '<td><button type="button" class="btn small" data-edit="' + t.id + '">Edit</button> ' +
    '<button type="button" class="btn small danger" data-del="' + t.id + '">Delete</button></td></tr>'
  ).join('') : '<tr><td colspan="6">No transactions match. Try clearing the search or filters.</td></tr>';
  const net = list.reduce((a, t) => a + (t.type === 'income' ? t.amount : -t.amount), 0);
  $('txnTotal').textContent = (net >= 0 ? '+' : '−') + fmt(Math.abs(net));
  $('txnCount').textContent = list.length + ' transaction' + (list.length === 1 ? '' : 's') +
    ' in ' + MONTH_LABEL[currentMonth] + (txnSearch || txnFilterCat || txnFilterType ? ' matching the filters' : '') + '.';
}

function resetTxnForm() {
  $('txnId').value = '';
  $('txnFormTitle').textContent = 'Add a transaction';
  $('txnSubmit').textContent = 'Add transaction';
  $('txnCancel').hidden = true;
  $('txnForm').reset();
  $('txnDate').value = '2026-11-26';
  $('txnMsg').textContent = '';
}

$('txnForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const type = $('txnType').value;
  const date = $('txnDate').value;
  const desc = $('txnDesc').value.trim();
  const cat = type === 'income' ? 'Income' : $('txnCategory').value;
  const amount = Math.round(Number($('txnAmount').value));
  if (!date || !desc || !amount || amount <= 0) { $('txnMsg').textContent = 'Fill in a date, a description and an amount above Rp 0.'; return; }
  const id = $('txnId').value;
  let note;
  if (id) {
    const t = state.transactions.find((x) => x.id === id);
    if (t) Object.assign(t, { type, date, desc, cat, amount });
    note = 'Transaction updated.';
  } else {
    state.transactions.push({ id: 'u' + (nextId++), type, date, desc, cat, amount });
    note = 'Transaction added.';
  }
  saveState();
  resetTxnForm();
  $('txnMsg').textContent = note;
  renderTransactions();
  renderDashboard();
});
$('txnCancel').addEventListener('click', resetTxnForm);
$('txnType').addEventListener('change', () => {
  $('txnCategory').disabled = $('txnType').value === 'income';
});
$('txnBody').addEventListener('click', (e) => {
  const editId = e.target.getAttribute('data-edit');
  const delId = e.target.getAttribute('data-del');
  if (editId) {
    const t = state.transactions.find((x) => x.id === editId);
    if (!t) return;
    $('txnId').value = t.id;
    $('txnType').value = t.type;
    $('txnDate').value = t.date;
    $('txnDesc').value = t.desc;
    $('txnCategory').value = t.cat;
    $('txnCategory').disabled = t.type === 'income';
    $('txnAmount').value = t.amount;
    $('txnFormTitle').textContent = 'Edit transaction';
    $('txnSubmit').textContent = 'Save changes';
    $('txnCancel').hidden = false;
    $('txnForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  if (delId) {
    const t = state.transactions.find((x) => x.id === delId);
    if (t && window.confirm('Delete "' + t.desc + '" (' + fmt(t.amount) + ')?')) {
      state.transactions = state.transactions.filter((x) => x.id !== delId);
      saveState();
      renderTransactions();
      renderDashboard();
    }
  }
});
$('txnSearch').addEventListener('input', (e) => { txnSearch = e.target.value; renderTransactions(); });
$('txnFilterCat').addEventListener('change', (e) => { txnFilterCat = e.target.value; renderTransactions(); });
$('txnFilterType').addEventListener('change', (e) => { txnFilterType = e.target.value; renderTransactions(); });

/* ---------- CSV export ---------- */
function downloadCsv(filename, rows) {
  const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
$('exportCsv').addEventListener('click', () => {
  const rows = [['Date', 'Description', 'Category', 'Type', 'Amount (Rp)']];
  monthTxns(currentMonth).sort((a, b) => (a.date < b.date ? -1 : 1))
    .forEach((t) => rows.push([t.date, t.desc, t.cat, t.type, t.amount]));
  downloadCsv('transactions-' + currentMonth + '.csv', rows);
});
$('exportAllCsv').addEventListener('click', () => {
  const rows = [['Date', 'Description', 'Category', 'Type', 'Amount (Rp)']];
  [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : 1))
    .forEach((t) => rows.push([t.date, t.desc, t.cat, t.type, t.amount]));
  downloadCsv('transactions-all.csv', rows);
  $('dataMsg').textContent = 'Downloaded ' + state.transactions.length + ' transactions as CSV.';
});

/* ---------- categories ---------- */
function renderCategories() {
  const spent = spentByCategory(currentMonth);
  const totalBudget = state.categories.reduce((a, c) => a + c.budget, 0);
  const totalSpent = Object.values(spent).reduce((a, v) => a + v, 0);
  const over = state.categories.filter((c) => (spent[c.name] || 0) > c.budget).length;
  $('catBudgetTotal').textContent = fmt(totalBudget);
  $('catSpentTotal').textContent = fmt(totalSpent);
  $('catSpentSub').textContent = Math.round((totalSpent / totalBudget) * 100) + '% of the total budget used';
  $('catOverCount').textContent = String(over);
  $('catOverSub').textContent = over ? over + ' categor' + (over === 1 ? 'y' : 'ies') + ' over the monthly limit' : 'Every category is inside its limit';
  $('catList').innerHTML = state.categories.map((c) => {
    const s = spent[c.name] || 0;
    const pct = c.budget > 0 ? Math.round((s / c.budget) * 100) : 0;
    const cls = s > c.budget ? 'over' : pct > 80 ? 'warn' : '';
    const verdict = s > c.budget ? '<span class="tag over">Over by ' + fmt(s - c.budget) + '</span>'
      : pct >= 100 ? '<span class="tag warn">At the limit — ' + pct + '% used</span>'
      : pct > 80 ? '<span class="tag warn">' + pct + '% used — nearly there</span>'
      : '<span class="tag">' + pct + '% used</span>';
    return '<div class="catrow"><div class="cathead"><span class="name">' + esc(c.name) + '</span>' +
      '<span class="nums">' + fmt(s) + ' of ' + fmt(c.budget) + '</span></div>' +
      '<div class="bar ' + cls + '"><span style="width:' + Math.min(100, pct) + '%"></span></div>' +
      '<div class="catmeta">' + verdict +
      '<span class="editbudget">Monthly limit Rp <input type="number" min="0" step="50000" value="' + c.budget + '" data-budget="' + esc(c.name) + '" aria-label="Monthly budget for ' + esc(c.name) + '"> ' +
      '<button type="button" class="btn small" data-save-budget="' + esc(c.name) + '">Save limit</button></span></div></div>';
  }).join('');
}
$('catList').addEventListener('click', (e) => {
  const name = e.target.getAttribute('data-save-budget');
  if (!name) return;
  const input = document.querySelector('[data-budget="' + name + '"]');
  const v = Math.round(Number(input.value));
  if (!v || v <= 0) { input.focus(); return; }
  const c = state.categories.find((x) => x.name === name);
  if (c) { c.budget = v; saveState(); renderCategories(); renderDashboard(); }
});

/* ---------- bills ---------- */
function renderBills() {
  const due = state.bills.reduce((a, b) => a + b.amount, 0);
  const paid = state.bills.filter((b) => b.paid).reduce((a, b) => a + b.amount, 0);
  $('billDueTotal').textContent = fmt(due);
  $('billDueSub').textContent = state.bills.length + ' recurring bills in ' + MONTH_LABEL[currentMonth];
  $('billPaidTotal').textContent = fmt(paid);
  $('billPaidSub').textContent = state.bills.filter((b) => b.paid).length + ' of ' + state.bills.length + ' bills paid';
  $('billUnpaidTotal').textContent = fmt(due - paid);
  $('billUnpaidSub').textContent = state.bills.filter((b) => !b.paid).length + ' bills still to pay';
  $('billList').innerHTML = [...state.bills].sort((a, b) => a.day - b.day).map((b) => {
    let status;
    if (b.paid) status = '<span class="tag paid">Paid</span>';
    else if (b.day < TODAY_DAY) status = '<span class="tag overdue">Overdue — due day ' + b.day + '</span>';
    else if (b.day === TODAY_DAY) status = '<span class="tag unpaid">Due today</span>';
    else status = '<span class="tag unpaid">Due day ' + b.day + '</span>';
    return '<li><span class="bname">' + esc(b.name) + '</span>' + status +
      '<span class="bamt">' + fmt(b.amount) + '</span>' +
      '<button type="button" class="btn small" data-bill="' + b.id + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button> ' +
      '<button type="button" class="btn small danger" data-bill-del="' + b.id + '">Remove</button></li>';
  }).join('');
}
$('billList').addEventListener('click', (e) => {
  const id = e.target.getAttribute('data-bill');
  const delId = e.target.getAttribute('data-bill-del');
  if (id) {
    const b = state.bills.find((x) => x.id === id);
    if (b) { b.paid = !b.paid; saveState(); renderBills(); renderDashboard(); }
  }
  if (delId) {
    const b = state.bills.find((x) => x.id === delId);
    if (b && window.confirm('Remove the bill "' + b.name + '"?')) {
      state.bills = state.bills.filter((x) => x.id !== delId);
      saveState(); renderBills(); renderDashboard();
    }
  }
});
$('billForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('billName').value.trim();
  const amount = Math.round(Number($('billAmount').value));
  const day = Math.round(Number($('billDay').value));
  if (!name || !amount || amount <= 0 || !day || day < 1 || day > 28) {
    $('billMsg').textContent = 'Give the bill a name, an amount above Rp 0 and a due day from 1 to 28.';
    return;
  }
  state.bills.push({ id: 'ub' + (nextId++), name, amount, day, paid: false });
  saveState();
  $('billForm').reset();
  $('billDay').value = 10;
  $('billMsg').textContent = 'Bill added.';
  renderBills();
  renderDashboard();
});

/* ---------- goals ---------- */
function monthsToFinish(goal) {
  const t = monthTotals(currentMonth);
  const monthlySave = Math.max(0, t.income - t.spent);
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return 'Reached';
  if (monthlySave <= 0) return 'No monthly surplus right now';
  return 'About ' + Math.ceil(remaining / monthlySave) + ' month' + (Math.ceil(remaining / monthlySave) === 1 ? '' : 's') + ' at the current savings pace';
}
function renderGoals() {
  const saved = state.goals.reduce((a, g) => a + g.saved, 0);
  const target = state.goals.reduce((a, g) => a + g.target, 0);
  $('goalSavedTotal').textContent = fmt(saved);
  $('goalSavedSub').textContent = Math.round((saved / target) * 100) + '% of all targets reached';
  $('goalTargetTotal').textContent = fmt(target);
  $('goalList').innerHTML = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const done = g.saved >= g.target;
    return '<article class="goalcard"><div class="goalhead"><h3>' + esc(g.name) + '</h3>' +
      '<span class="pct">' + pct + '%</span></div>' +
      '<div class="goalbar"><span style="width:' + pct + '%"></span></div>' +
      '<p>' + fmt(g.saved) + ' saved of ' + fmt(g.target) + (done ? ' — <strong>goal reached!</strong>' : ' — ' + fmt(g.target - g.saved) + ' to go · ' + monthsToFinish(g)) + '</p>' +
      '<div class="goaladd"><label>Add savings (Rp) <input type="number" min="1" step="1000" placeholder="100000" data-goal-add="' + g.id + '"></label>' +
      '<button type="button" class="btn" data-goal-fund="' + g.id + '">Add to goal</button>' +
      '<button type="button" class="btn danger" data-goal-del="' + g.id + '">Delete goal</button></div></article>';
  }).join('');
}
$('goalList').addEventListener('click', (e) => {
  const fundId = e.target.getAttribute('data-goal-fund');
  const delId = e.target.getAttribute('data-goal-del');
  if (fundId) {
    const input = document.querySelector('[data-goal-add="' + fundId + '"]');
    const v = Math.round(Number(input.value));
    if (!v || v <= 0) { input.focus(); return; }
    const g = state.goals.find((x) => x.id === fundId);
    if (g) { g.saved += v; saveState(); renderGoals(); renderDashboard(); }
  }
  if (delId) {
    const g = state.goals.find((x) => x.id === delId);
    if (g && window.confirm('Delete the goal "' + g.name + '"?')) {
      state.goals = state.goals.filter((x) => x.id !== delId);
      saveState(); renderGoals(); renderDashboard();
    }
  }
});
$('goalForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('goalName').value.trim();
  const target = Math.round(Number($('goalTarget').value));
  const saved = Math.round(Number($('goalSaved').value)) || 0;
  if (!name || !target || target <= 0 || saved < 0) {
    $('goalMsg').textContent = 'Give the goal a name and a target above Rp 0.';
    return;
  }
  state.goals.push({ id: 'ug' + (nextId++), name, target, saved: Math.min(saved, target) });
  saveState();
  $('goalForm').reset();
  $('goalSaved').value = 0;
  $('goalMsg').textContent = 'Goal added.';
  renderGoals();
  renderDashboard();
});

/* ---------- reports ---------- */
function renderReports() {
  const rows = MONTHS.map((m) => {
    const t = monthTotals(m);
    const saved = t.income - t.spent;
    const rate = t.income > 0 ? Math.round((saved / t.income) * 100) : 0;
    return '<tr><td>' + MONTH_LABEL[m] + '</td><td class="num pos">' + fmt(t.income) + '</td>' +
      '<td class="num neg">' + fmt(t.spent) + '</td><td class="num">' + fmt(saved) + '</td>' +
      '<td class="num">' + rate + '%</td></tr>';
  }).join('');
  $('reportBody').innerHTML = rows;
  const totals = MONTHS.reduce((a, m) => {
    const t = monthTotals(m);
    a.income += t.income; a.spent += t.spent;
    return a;
  }, { income: 0, spent: 0 });
  $('reportCaption').textContent = 'Six months: income ' + fmt(totals.income) + ', spending ' + fmt(totals.spent) +
    ', saved ' + fmt(totals.income - totals.spent) + ' (' + Math.round(((totals.income - totals.spent) / totals.income) * 100) + '%). ' +
    'Best saving month: September 2026 at 22%. November is still open — figures move as transactions are added.';
  $('reportMonthLabel').textContent = MONTH_LABEL[currentMonth];
  const spent = spentByCategory(currentMonth);
  const total = Object.values(spent).reduce((a, v) => a + v, 0);
  $('reportCatBody').innerHTML = state.categories.map((c) => {
    const s = spent[c.name] || 0;
    const verdict = s > c.budget ? '<span class="tag over">Over budget</span>'
      : s > 0.8 * c.budget ? '<span class="tag warn">Near limit</span>'
      : s > 0 ? '<span class="tag">On track</span>' : '<span class="tag">No spending</span>';
    return '<tr><td>' + esc(c.name) + '</td><td class="num">' + fmt(s) + '</td>' +
      '<td class="num">' + (total ? Math.round((s / total) * 100) : 0) + '%</td>' +
      '<td class="num">' + fmt(c.budget) + '</td><td>' + verdict + '</td></tr>';
  }).join('');
}

/* ---------- data controls ---------- */
$('resetData').addEventListener('click', () => {
  if (window.confirm('Reset everything to the example household? Your edits will be lost.')) {
    state = structuredClone(SEED);
    saveState();
    $('dataMsg').textContent = 'Reset to the example household.';
    route();
  }
});

/* ---------- month selector ---------- */
(function initMonthSelect() {
  const sel = $('monthSelect');
  sel.innerHTML = MONTHS.map((m) => '<option value="' + m + '">' + MONTH_LABEL[m] + '</option>').join('');
  sel.value = currentMonth;
  sel.addEventListener('change', () => {
    currentMonth = sel.value;
    route();
  });
})();

route();
