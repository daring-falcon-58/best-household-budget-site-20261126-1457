// Rumah Tangga — views: one render function per section. Each returns an HTML
// string; main.js puts it in #view and wires the events. No view fetches
// anything: every number comes from data.js.

import {
  fmtRp, monthName, totalsFor, spentByCategory, historyRows,
  billsSummary, isOverdue, monthsToFinish, MONTH_NOW,
} from './data.js';
import { PALETTE as CHART_COLORS } from './charts.js';

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function head(title, intro) {
  return `<div class="page-head"><h2>${esc(title)}</h2><p>${intro}</p></div>`;
}

function catName(state, id) {
  if (id === 'income') return 'Pemasukan';
  const c = state.categories.find((x) => x.id === id);
  return c ? c.name : id;
}

// --- Dashboard ---

export function renderDashboard(state) {
  const t = totalsFor(state);
  const byCat = spentByCategory(state);
  const hot = byCat.filter((c) => c.pct >= 80);
  const bills = billsSummary(state);
  const unpaidBills = state.bills.filter((b) => !b.paid);
  const rows = historyRows(state);
  const donutSlices = byCat.filter((c) => c.spent > 0);

  const alertHtml = hot.length === 0
    ? `<div class="alert ok"><strong>Semua kategori aman.</strong> Tidak ada kategori yang melewati 80% anggaran bulan ini.</div>`
    : `<div class="alert" role="alert"><strong>Perhatian:</strong> ${hot.length} kategori sudah melewati 80% anggaran — ${hot.map((c) => `${esc(c.name)} ${c.pct}%`).join(', ')}. ${byCat.find((c) => c.id === 'housing')?.pct === 100 ? 'Perumahan sudah tepat di batasnya.' : ''}</div>`;

  const billLines = unpaidBills.length === 0
    ? '<li>Semua tagihan bulan ini sudah lunas.</li>'
    : unpaidBills.map((b) => `<li><span>${esc(b.name)} <span class="muted small">· jatuh tempo tgl ${b.day}</span></span><strong class="num">${fmtRp(b.amount)}</strong></li>`).join('');

  const goalLines = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return `<li><span>${esc(g.name)}</span><strong class="num">${pct}%</strong></li>`;
  }).join('');

  return `
${head('Dasbor', `Ringkasan keuangan keluarga — ${monthName(MONTH_NOW)}.`)}
${alertHtml}
<section class="cards" aria-label="Ringkasan bulan ini">
  <div class="card good"><p class="label">Pemasukan</p><p class="value">${fmtRp(t.income)}</p><p class="sub">3 sumber: gaji, lepas, penjualan</p></div>
  <div class="card warn"><p class="label">Pengeluaran</p><p class="value">${fmtRp(t.spent)}</p><p class="sub">18 pengeluaran, 7 kategori</p></div>
  <div class="card good"><p class="label">Sisa untuk ditabung</p><p class="value">${fmtRp(t.saved)}</p><p class="sub">dari pemasukan bulan ini</p></div>
  <div class="card"><p class="label">Tingkat tabungan</p><p class="value">${t.rate}%</p><p class="sub">target keluarga: 30%</p></div>
</section>
<div class="grid-2">
  <section class="card" aria-label="Pemasukan vs pengeluaran 6 bulan">
    <h3>Pemasukan vs pengeluaran — 6 bulan</h3>
    <canvas class="chart" id="chartBars" width="640" height="220" role="img" aria-label="Diagram batang pemasukan dan pengeluaran Juni sampai November 2026"></canvas>
    <p class="legend"><span><i class="swatch" style="background:#0e7a4d"></i>Pemasukan</span><span><i class="swatch" style="background:#d97706"></i>Pengeluaran</span></p>
  </section>
  <section class="card" aria-label="Pengeluaran per kategori">
    <h3>Ke mana uang pergi</h3>
    <canvas class="chart" id="chartDonut" width="360" height="220" role="img" aria-label="Diagram donat pengeluaran per kategori"></canvas>
    <p class="legend">${donutSlices.slice(0, 4).map((s, i) => `<span><i class="swatch" style="background:${CHART_COLORS[i % CHART_COLORS.length]}"></i>${esc(s.name)}</span>`).join('')}</p>
  </section>
</div>
<div class="grid-2">
  <section class="card" aria-label="Tagihan yang belum dibayar">
    <h3>Tagihan belum dibayar — ${fmtRp(bills.unpaid)}</h3>
    <ul class="plain">${billLines}</ul>
    <p class="small muted">Total tagihan bulan ini ${fmtRp(bills.due)} · sudah dibayar ${fmtRp(bills.paid)}.</p>
    <p><a href="#/bills">Lihat semua tagihan →</a></p>
  </section>
  <section class="card" aria-label="Kemajuan target tabungan">
    <h3>Target tabungan</h3>
    <ul class="plain">${goalLines}</ul>
    <p><a href="#/goals">Lihat semua target →</a></p>
  </section>
</div>`;
}

// --- Transactions ---

export function renderTransactions(state, ui) {
  const q = (ui.query || '').toLowerCase();
  const list = state.transactions
    .filter((t) => {
      if (ui.catFilter && ui.catFilter !== 'all' && t.cat !== ui.catFilter) return false;
      if (ui.typeFilter && ui.typeFilter !== 'all' && t.kind !== ui.typeFilter) return false;
      if (q && !t.desc.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const t = totalsFor(state);
  const editing = ui.editingId ? state.transactions.find((x) => x.id === ui.editingId) : null;

  const catOptions = ['<option value="all">Semua kategori</option>']
    .concat(state.categories.map((c) => `<option value="${c.id}"${ui.catFilter === c.id ? ' selected' : ''}>${esc(c.name)}</option>`))
    .join('');
  const formCatOptions = state.categories
    .map((c) => `<option value="${c.id}"${editing && editing.cat === c.id ? ' selected' : ''}>${esc(c.name)}</option>`)
    .join('');

  const rowsHtml = list.length === 0
    ? '<tr><td colspan="6" class="muted">Tidak ada transaksi yang cocok. Ubah pencarian atau filter.</td></tr>'
    : list.map((tr) => `
      <tr class="${tr.kind}">
        <td>${esc(tr.date.slice(5))}</td>
        <td>${esc(tr.desc)}</td>
        <td>${esc(catName(state, tr.cat))}</td>
        <td>${tr.kind === 'in' ? 'Masuk' : 'Keluar'}</td>
        <td class="num">${fmtRp(tr.amount)}</td>
        <td>
          <button type="button" class="btn ghost small" data-action="edit-tx" data-id="${tr.id}">Ubah</button>
          <button type="button" class="btn danger small" data-action="delete-tx" data-id="${tr.id}">Hapus</button>
        </td>
      </tr>`).join('');

  return `
${head('Transaksi', `Semua pemasukan dan pengeluaran — ${monthName(MONTH_NOW)}. Total ${state.transactions.length} catatan.`)}
<section class="panel" aria-label="Tambah transaksi">
  <h3>${editing ? 'Ubah transaksi' : 'Catat transaksi baru'}</h3>
  <form class="inline" id="txForm" data-editing="${editing ? editing.id : ''}">
    <div class="field"><label for="txDate">Tanggal</label><input id="txDate" name="date" type="date" value="${editing ? editing.date : '2026-11-27'}" required></div>
    <div class="field"><label for="txDesc">Keterangan</label><input id="txDesc" name="desc" type="text" maxlength="80" placeholder="cth. Belanja pasar" value="${editing ? esc(editing.desc) : ''}" required></div>
    <div class="field"><label for="txCat">Kategori</label><select id="txCat" name="cat">${formCatOptions}</select></div>
    <div class="field"><label for="txKind">Jenis</label><select id="txKind" name="kind"><option value="out"${editing && editing.kind === 'out' ? ' selected' : ''}>Pengeluaran</option><option value="in"${editing && editing.kind === 'in' ? ' selected' : ''}>Pemasukan</option></select></div>
    <div class="field"><label for="txAmount">Jumlah (Rp)</label><input id="txAmount" name="amount" type="number" min="1000" step="500" placeholder="100000" value="${editing ? editing.amount : ''}" required></div>
    <button class="btn" type="submit">${editing ? 'Simpan perubahan' : 'Tambah'}</button>
    ${editing ? '<button class="btn ghost" type="button" data-action="cancel-edit">Batal</button>' : ''}
  </form>
  <p class="notice" id="txNotice" aria-live="polite"></p>
</section>
<div class="toolbar" role="search">
  <div class="field"><label for="q">Cari keterangan</label><input id="q" type="search" placeholder="cth. pasar" value="${esc(ui.query || '')}"></div>
  <div class="field"><label for="catFilter">Kategori</label><select id="catFilter">${catOptions}</select></div>
  <div class="field"><label for="typeFilter">Jenis</label><select id="typeFilter"><option value="all">Semua</option><option value="in"${ui.typeFilter === 'in' ? ' selected' : ''}>Masuk</option><option value="out"${ui.typeFilter === 'out' ? ' selected' : ''}>Keluar</option></select></div>
  <button class="btn ghost" type="button" data-action="export-month">Unduh CSV bulan ini</button>
</div>
<div class="table-wrap">
<table aria-label="Daftar transaksi">
  <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jenis</th><th class="num">Jumlah</th><th>Aksi</th></tr></thead>
  <tbody>${rowsHtml}</tbody>
</table>
</div>
<p class="totals"><span class="in">Masuk: ${fmtRp(t.income)}</span><span class="out">Keluar: ${fmtRp(t.spent)}</span><span>Sisa: ${fmtRp(t.saved)}</span></p>`;
}

// --- Categories ---

export function renderCategories(state) {
  const byCat = spentByCategory(state);
  const over = byCat.filter((c) => c.pct > 100).length;
  const near = byCat.filter((c) => c.pct >= 80 && c.pct <= 100).length;
  const totalBudget = byCat.reduce((a, c) => a + c.budget, 0);
  const totalSpent = byCat.reduce((a, c) => a + c.spent, 0);

  const rowsHtml = byCat.map((c) => {
    const cls = c.pct > 100 ? 'red' : c.pct >= 80 ? 'amber' : '';
    const tagCls = c.pct > 100 ? 'over' : c.pct >= 80 ? 'watch' : 'safe';
    return `
    <div class="bar-row">
      <div><strong>${esc(c.name)}</strong><br><span class="muted small">${fmtRp(c.spent)} dari ${fmtRp(c.budget)}</span></div>
      <div class="bar" role="img" aria-label="${esc(c.name)} ${c.pct}% dari anggaran"><i class="${cls}" style="width:${Math.min(100, c.pct)}%"></i></div>
      <div class="pct"><span class="tag ${tagCls}">${c.verdict} · ${c.pct}%</span></div>
    </div>`;
  }).join('');

  const editRows = byCat.map((c) => `
    <div class="field">
      <label for="budget-${c.id}">${esc(c.name)} (Rp/bulan)</label>
      <input id="budget-${c.id}" type="number" min="0" step="50000" value="${c.budget}" data-budget-for="${c.id}">
    </div>`).join('');

  return `
${head('Kategori', `Anggaran tiap kategori — ${monthName(MONTH_NOW)}. Total anggaran ${fmtRp(totalBudget)}, terpakai ${fmtRp(totalSpent)}.`)}
<div class="alert${over === 0 && near === 0 ? ' ok' : ''}"><strong>${over} kategori lewat batas, ${near} hampir habis.</strong> ${over === 0 ? 'Tidak ada kategori yang melewati anggarannya bulan ini.' : 'Kurangi pengeluaran di kategori yang lewat batas sebelum akhir bulan.'}</div>
<section class="panel" aria-label="Pengeluaran per kategori">
  ${rowsHtml}
</section>
<section class="panel" aria-label="Ubah anggaran">
  <h3>Ubah batas anggaran</h3>
  <p class="muted small">Ketik angka baru lalu tekan Enter atau klik di luar kolom — perubahan langsung tersimpan.</p>
  <form class="inline" id="budgetForm">${editRows}</form>
  <p class="notice" id="budgetNotice" aria-live="polite"></p>
</section>`;
}

// --- Bills ---

export function renderBills(state) {
  const b = billsSummary(state);
  const today = new Date();
  const items = state.bills.map((bill) => {
    const overdue = isOverdue(bill, today);
    const tag = bill.paid
      ? '<span class="tag paid">Lunas</span>'
      : overdue
        ? '<span class="tag overdue">Terlambat</span>'
        : '<span class="tag unpaid">Belum dibayar</span>';
    return `
    <div class="bill">
      <div><strong>${esc(bill.name)}</strong> <span class="muted small">· jatuh tempo tgl ${bill.day} tiap bulan</span><br><span class="num">${fmtRp(bill.amount)}</span> ${tag}</div>
      <div class="actions">
        <button type="button" class="btn ghost small" data-action="toggle-bill" data-id="${bill.id}">${bill.paid ? 'Batalkan lunas' : 'Tandai lunas'}</button>
        <button type="button" class="btn danger small" data-action="delete-bill" data-id="${bill.id}">Hapus</button>
      </div>
    </div>`;
  }).join('');

  return `
${head('Tagihan', 'Tagihan rutin bulanan. Tandai lunas begitu dibayar — yang terlambat langsung kelihatan.')}
<section class="cards" aria-label="Ringkasan tagihan">
  <div class="card"><p class="label">Total tagihan</p><p class="value">${fmtRp(b.due)}</p><p class="sub">${b.count} tagihan rutin</p></div>
  <div class="card good"><p class="label">Sudah dibayar</p><p class="value">${fmtRp(b.paid)}</p></div>
  <div class="card warn"><p class="label">Belum dibayar</p><p class="value">${fmtRp(b.unpaid)}</p><p class="sub">jatuh tempo sebelum akhir bulan</p></div>
</section>
<section class="panel" aria-label="Daftar tagihan">${items}</section>
<section class="panel" aria-label="Tambah tagihan">
  <h3>Tambah tagihan rutin</h3>
  <form class="inline" id="billForm">
    <div class="field"><label for="billName">Nama tagihan</label><input id="billName" name="name" type="text" maxlength="60" placeholder="cth. Langganan air" required></div>
    <div class="field"><label for="billAmount">Jumlah (Rp)</label><input id="billAmount" name="amount" type="number" min="1000" step="1000" placeholder="150000" required></div>
    <div class="field"><label for="billDay">Jatuh tempo (tanggal)</label><input id="billDay" name="day" type="number" min="1" max="28" value="15" required></div>
    <button class="btn" type="submit">Tambah tagihan</button>
  </form>
  <p class="notice" id="billNotice" aria-live="polite"></p>
</section>`;
}

// --- Goals ---

export function renderGoals(state) {
  const t = totalsFor(state);
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const left = Math.max(0, g.target - g.saved);
    const months = monthsToFinish(g, t.saved);
    const eta = months === 0
      ? 'Tercapai!'
      : months === null
        ? 'Belum bisa dihitung — bulan ini tidak ada sisa.'
        : `sekitar ${months} bulan lagi dengan sisa ${fmtRp(t.saved)}/bulan`;
    return `
    <div class="goal">
      <div class="goal-head"><strong>${esc(g.name)}</strong><span class="num">${fmtRp(g.saved)} dari ${fmtRp(g.target)} · ${pct}%</span></div>
      <div class="bar" role="img" aria-label="${esc(g.name)} ${pct}% tercapai"><i style="width:${pct}%"></i></div>
      <p class="muted small">Kurang ${fmtRp(left)} — ${eta}</p>
      <div class="fund">
        <label class="small" for="fund-${g.id}">Tambah dana (Rp)</label>
        <input id="fund-${g.id}" type="number" min="1000" step="1000" placeholder="100000" data-fund-for="${g.id}">
        <button type="button" class="btn small" data-action="fund-goal" data-id="${g.id}">Tambah</button>
        <button type="button" class="btn danger small" data-action="delete-goal" data-id="${g.id}">Hapus target</button>
      </div>
    </div>`;
  }).join('');

  return `
${head('Target', `Target tabungan keluarga. Sisa bulan ini ${fmtRp(t.saved)} — itu laju menabungnya.`)}
<section class="panel" aria-label="Daftar target">${cards || '<p class="muted">Belum ada target. Tambah satu di bawah.</p>'}</section>
<section class="panel" aria-label="Tambah target">
  <h3>Buat target baru</h3>
  <form class="inline" id="goalForm">
    <div class="field"><label for="goalName">Nama target</label><input id="goalName" name="name" type="text" maxlength="60" placeholder="cth. DP rumah" required></div>
    <div class="field"><label for="goalTarget">Target (Rp)</label><input id="goalTarget" name="target" type="number" min="10000" step="10000" placeholder="5000000" required></div>
    <div class="field"><label for="goalSaved">Sudah terkumpul (Rp)</label><input id="goalSaved" name="saved" type="number" min="0" step="10000" value="0"></div>
    <button class="btn" type="submit">Tambah target</button>
  </form>
  <p class="notice" id="goalNotice" aria-live="polite"></p>
</section>`;
}

// --- Reports ---

export function renderReports(state) {
  const rows = historyRows(state);
  const tableRows = rows.map((r) => `
    <tr>
      <td>${monthName(r.month)}</td>
      <td class="num">${fmtRp(r.income)}</td>
      <td class="num">${fmtRp(r.spent)}</td>
      <td class="num">${fmtRp(r.saved)}</td>
      <td class="num">${r.rate}%</td>
    </tr>`).join('');

  const byCat = spentByCategory(state);
  const catRows = byCat.map((c) => `
    <tr>
      <td>${esc(c.name)}</td>
      <td class="num">${fmtRp(c.spent)}</td>
      <td class="num">${fmtRp(c.budget)}</td>
      <td><span class="tag ${c.pct > 100 ? 'over' : c.pct >= 80 ? 'watch' : 'safe'}">${c.verdict}</span></td>
    </tr>`).join('');

  return `
${head('Laporan', 'Enam bulan terakhir: pemasukan, pengeluaran, sisa, dan tingkat tabungan — plus penilaian tiap kategori bulan ini.')}
<section class="panel" aria-label="Laporan 6 bulan">
  <h3>Enam bulan terakhir</h3>
  <div class="table-wrap">
  <table>
    <thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th><th class="num">Tabungan</th></tr></thead>
    <tbody>${tableRows}</tbody>
  </table>
  </div>
  <p class="small muted">Juni–Oktober 2026 adalah bulan tertutup (ringkasan saja); November 2026 dihitung dari transaksi yang tercatat.</p>
</section>
<section class="panel" aria-label="Penilaian kategori">
  <h3>Penilaian kategori — ${monthName(MONTH_NOW)}</h3>
  <div class="table-wrap">
  <table>
    <thead><tr><th>Kategori</th><th class="num">Terpakai</th><th class="num">Anggaran</th><th>Penilaian</th></tr></thead>
    <tbody>${catRows}</tbody>
  </table>
  </div>
  <p class="small muted">Aman: di bawah 80% · Hampir habis: 80–100% · Lewat batas: di atas 100%.</p>
</section>
<section class="panel" aria-label="Ekspor dan atur ulang">
  <h3>Ekspor dan atur ulang</h3>
  <p>
    <button class="btn ghost" type="button" data-action="export-all">Unduh semua transaksi (CSV)</button>
    <button class="btn danger" type="button" data-action="reset-data">Kembalikan contoh keluarga</button>
  </p>
  <p class="small muted">Mengembalikan contoh akan menghapus semua perubahan Anda dan memuat ulang keluarga contoh November 2026.</p>
  <p class="notice" id="reportNotice" aria-live="polite"></p>
</section>`;
}

// --- Dispatcher ---

const TITLES = {
  dashboard: 'Dasbor',
  transactions: 'Transaksi',
  categories: 'Kategori',
  bills: 'Tagihan',
  goals: 'Target',
  reports: 'Laporan',
};

export function render(route, state, ui) {
  switch (route) {
    case 'transactions': return renderTransactions(state, ui);
    case 'categories': return renderCategories(state);
    case 'bills': return renderBills(state);
    case 'goals': return renderGoals(state);
    case 'reports': return renderReports(state);
    case 'dashboard':
    default: return renderDashboard(state);
  }
}

export function routeTitle(route) {
  return TITLES[route] || TITLES.dashboard;
}
