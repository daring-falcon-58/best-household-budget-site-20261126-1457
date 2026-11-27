// Rumah Tangga — data: seed household, state, persistence, and the arithmetic.
// All figures are the example family of three for November 2026. Nothing here
// touches the network; state lives in localStorage under KEY.

export const KEY = 'rumah-tangga-v1';
export const MONTH_NOW = '2026-11';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function monthName(iso) {
  const [y, m] = iso.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function fmtRp(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function uid(prefix) {
  return prefix + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36);
}

function tx(id, date, desc, cat, kind, amount) {
  return { id, date, desc, cat, kind, amount };
}

// The example household, built fresh on every call so a reset is exact.
export function seedState() {
  return {
    version: 1,
    categories: [
      { id: 'housing', name: 'Perumahan', budget: 2500000 },
      { id: 'utilities', name: 'Utilitas', budget: 1200000 },
      { id: 'groceries', name: 'Belanja', budget: 1500000 },
      { id: 'dining', name: 'Makan di luar', budget: 800000 },
      { id: 'transport', name: 'Transportasi', budget: 900000 },
      { id: 'education', name: 'Pendidikan', budget: 700000 },
      { id: 'health', name: 'Kesehatan', budget: 500000 },
      { id: 'fun', name: 'Hiburan', budget: 500000 },
    ],
    transactions: [
      tx('t01', '2026-11-01', 'Gaji bulanan', 'income', 'in', 8500000),
      tx('t02', '2026-11-01', 'Sewa rumah', 'housing', 'out', 2500000),
      tx('t03', '2026-11-02', 'Listrik PLN', 'utilities', 'out', 450000),
      tx('t04', '2026-11-03', 'Belanja pasar minggu 1', 'groceries', 'out', 420000),
      tx('t05', '2026-11-05', 'Bensin motor', 'transport', 'out', 240000),
      tx('t06', '2026-11-06', 'Makan siang keluarga', 'dining', 'out', 250000),
      tx('t07', '2026-11-08', 'Internet dan air', 'utilities', 'out', 380000),
      tx('t08', '2026-11-09', 'Supermarket', 'groceries', 'out', 380000),
      tx('t09', '2026-11-10', 'Proyek lepas', 'income', 'in', 1200000),
      tx('t10', '2026-11-11', 'Les matematika anak', 'education', 'out', 300000),
      tx('t11', '2026-11-12', 'Bensin mobil', 'transport', 'out', 200000),
      tx('t12', '2026-11-14', 'Pulsa dan paket data', 'utilities', 'out', 250000),
      tx('t13', '2026-11-15', 'Belanja pasar minggu 2', 'groceries', 'out', 260000),
      tx('t14', '2026-11-16', 'Makan malam di luar', 'dining', 'out', 220000),
      tx('t15', '2026-11-18', 'Ojek online', 'transport', 'out', 180000),
      tx('t16', '2026-11-19', 'Apotek', 'health', 'out', 130000),
      tx('t17', '2026-11-20', 'Belanja supermarket', 'groceries', 'out', 200000),
      tx('t18', '2026-11-21', 'Jual sepeda bekas', 'income', 'in', 350000),
      tx('t19', '2026-11-22', 'Buku sekolah', 'education', 'out', 200000),
      tx('t20', '2026-11-24', 'Dokter gigi', 'health', 'out', 80000),
      tx('t21', '2026-11-25', 'Traktir makan teman', 'dining', 'out', 180000),
    ],
    bills: [
      { id: 'b1', name: 'Sewa rumah', amount: 2500000, day: 1, paid: true },
      { id: 'b2', name: 'Listrik PLN', amount: 450000, day: 10, paid: true },
      { id: 'b3', name: 'Internet', amount: 380000, day: 15, paid: true },
      { id: 'b4', name: 'Air PDAM', amount: 200000, day: 12, paid: true },
      { id: 'b5', name: 'Iuran RT', amount: 50000, day: 5, paid: true },
      { id: 'b6', name: 'Kartu kredit', amount: 750000, day: 28, paid: false },
      { id: 'b7', name: 'SPP sekolah', amount: 500000, day: 30, paid: false },
    ],
    goals: [
      { id: 'g1', name: 'Dana darurat', target: 20000000, saved: 12400000 },
      { id: 'g2', name: 'Liburan keluarga', target: 6000000, saved: 2750000 },
      { id: 'g3', name: 'Laptop baru', target: 9000000, saved: 3200000 },
    ],
    // Closed months: income and spending only, no per-transaction detail.
    history: [
      { month: '2026-06', income: 9700000, spent: 7750000 },
      { month: '2026-07', income: 9850000, spent: 8100000 },
      { month: '2026-08', income: 10100000, spent: 8400000 },
      { month: '2026-09', income: 9900000, spent: 7900000 },
      { month: '2026-10', income: 10050000, spent: 8050000 },
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.transactions)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

// --- Arithmetic (pure: same input, same output) ---

export function totalsFor(state) {
  let income = 0;
  let spent = 0;
  for (const t of state.transactions) {
    if (t.kind === 'in') income += t.amount;
    else spent += t.amount;
  }
  const saved = income - spent;
  const rate = income > 0 ? Math.round((saved / income) * 100) : 0;
  return { income, spent, saved, rate };
}

export function spentByCategory(state) {
  const map = new Map(state.categories.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (t.kind === 'out' && map.has(t.cat)) map.set(t.cat, map.get(t.cat) + t.amount);
  }
  return state.categories.map((c) => {
    const spent = map.get(c.id) || 0;
    const pct = c.budget > 0 ? Math.round((spent / c.budget) * 100) : 0;
    const verdict = pct > 100 ? 'Lewat batas' : pct >= 80 ? 'Hampir habis' : 'Aman';
    return { ...c, spent, pct, verdict };
  });
}

export function historyRows(state) {
  const t = totalsFor(state);
  const rows = state.history.map((h) => ({
    month: h.month,
    income: h.income,
    spent: h.spent,
    saved: h.income - h.spent,
    rate: Math.round(((h.income - h.spent) / h.income) * 100),
  }));
  rows.push({ month: MONTH_NOW, income: t.income, spent: t.spent, saved: t.saved, rate: t.rate });
  return rows;
}

export function billsSummary(state) {
  let due = 0;
  let paid = 0;
  let unpaid = 0;
  for (const b of state.bills) {
    due += b.amount;
    if (b.paid) paid += b.amount;
    else unpaid += b.amount;
  }
  return { due, paid, unpaid, count: state.bills.length };
}

// A bill is overdue when it is unpaid and its due day has passed in the
// current month. `today` is injectable so the rule is testable.
export function isOverdue(bill, today = new Date()) {
  return !bill.paid && bill.day < today.getDate();
}

export function monthsToFinish(goal, monthlySurplus) {
  if (goal.saved >= goal.target) return 0;
  if (monthlySurplus <= 0) return null;
  return Math.ceil((goal.target - goal.saved) / monthlySurplus);
}

export function toCSV(rows) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  return rows.map((r) => r.map(esc).join(',')).join('\n');
}
