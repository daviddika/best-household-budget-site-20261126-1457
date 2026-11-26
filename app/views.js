// Perender halaman DompetKeluarga: satu fungsi per halaman, HTML di-escape.
import { CATEGORIES, MONTH_NAMES, MONTHS, categoryById, categoryTotals, formatDate, formatRp, monthKey, totalsFor } from './data.js';
import { barChart, donutChart, escapeHtml, progressBar } from './charts.js';
import { emergencyFund, installmentSummary } from './calc.js';

function monthSelect(current) {
  return `<label class="month-picker">Bulan <select id="month-select" data-action="month">${MONTHS.map((m) => `<option value="${m}"${m === current ? ' selected' : ''}>${MONTH_NAMES[m]}</option>`).join('')}</select></label>`;
}

function statusOf(spent, limit) {
  if (limit <= 0) return { label: 'Tanpa batas', cls: 'st-ok' };
  const pct = (spent / limit) * 100;
  if (pct > 100) return { label: 'Lewat batas', cls: 'st-over' };
  if (pct >= 80) return { label: 'Hampir habis', cls: 'st-warn' };
  return { label: 'Aman', cls: 'st-ok' };
}

export function dashboard(state) {
  const month = state.month;
  const t = totalsFor(state.transactions, month);
  const exp = categoryTotals(state.transactions, month, 'expense');
  const parts = Object.entries(exp).map(([id, v]) => ({ label: categoryById(id).name, value: v, color: categoryById(id).color })).sort((a, b) => b.value - a.value);
  const recent = state.transactions.filter((x) => monthKey(x.date) === month).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const budgetRows = CATEGORIES.filter((c) => c.type === 'expense' && state.budgets[c.id] > 0)
    .map((c) => ({ c, spent: exp[c.id] || 0, limit: state.budgets[c.id] }))
    .sort((a, b) => b.spent / b.limit - a.spent / a.limit).slice(0, 4);
  const goalsTop = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 3);
  const tip = t.savingRate >= 20
    ? 'Tingkat tabunganmu sudah sehat (di atas 20%). Pertahankan ritme ini.'
    : t.savingRate >= 10
      ? 'Tingkat tabunganmu cukup. Coba sisihkan 5% lagi dari pos hiburan bulan depan.'
      : 'Sisa bulan ini tipis. Cek pos Belanja Harian dan Makanan & Minuman di halaman Anggaran.';
  return `<div class="page-head"><div><h1>Dashboard</h1><p class="muted">Ringkasan keuangan Keluarga Pratama — ${MONTH_NAMES[month]}</p></div>${monthSelect(month)}</div>
  <section class="cards" aria-label="Ringkasan bulan ini">
    <div class="card stat"><span class="stat-label">Total Pemasukan</span><strong class="stat-value in">${formatRp(t.income)}</strong><span class="muted">Gaji + usaha sampingan</span></div>
    <div class="card stat"><span class="stat-label">Total Pengeluaran</span><strong class="stat-value out">${formatRp(t.expense)}</strong><span class="muted">${state.transactions.filter((x) => monthKey(x.date) === month).length} transaksi bulan ini</span></div>
    <div class="card stat"><span class="stat-label">Sisa Uang</span><strong class="stat-value">${formatRp(t.balance)}</strong><span class="muted">Pemasukan dikurangi pengeluaran</span></div>
    <div class="card stat"><span class="stat-label">Tingkat Tabungan</span><strong class="stat-value">${t.savingRate.toFixed(1)}%</strong><span class="muted">dari total pemasukan</span></div>
  </section>
  <p class="tip">💡 ${tip}</p>
  <div class="grid-2">
    <section class="card"><h2>Pengeluaran per Kategori</h2>${donutChart(parts)}</section>
    <section class="card"><h2>Anggaran Berjalan</h2>${budgetRows.map(({ c, spent, limit }) => { const s = statusOf(spent, limit); const pct = (spent / limit) * 100; return `<div class="budget-row"><div class="budget-top"><span>${escapeHtml(c.name)}</span><span><strong>${formatRp(spent)}</strong> / ${formatRp(limit)}</span></div>${progressBar(pct)}<div class="budget-meta"><span class="badge ${s.cls}">${s.label}</span><span class="muted">${pct.toFixed(0)}% terpakai</span></div></div>`; }).join('')}<p><a class="btn" href="#/anggaran">Lihat semua anggaran →</a></p></section>
  </div>
  <div class="grid-2">
    <section class="card"><h2>Transaksi Terbaru</h2><ul class="tx-list">${recent.map((x) => `<li><span><strong>${escapeHtml(x.desc)}</strong><br><span class="muted">${formatDate(x.date)} · ${escapeHtml(categoryById(x.cat).name)}</span></span><strong class="${x.type === 'income' ? 'in' : 'out'}">${x.type === 'income' ? '+' : '−'} ${formatRp(x.amount)}</strong></li>`).join('')}</ul><p><a class="btn" href="#/transaksi">Semua transaksi →</a></p></section>
    <section class="card"><h2>Tujuan Tabungan</h2>${goalsTop.map((g) => { const pct = (g.saved / g.target) * 100; return `<div class="goal-mini"><div class="budget-top"><span><strong>${escapeHtml(g.name)}</strong> <span class="muted">· target ${formatDate(g.deadline)}</span></span><span>${pct.toFixed(0)}%</span></div>${progressBar(pct, '#0f766e')}<div class="muted">${formatRp(g.saved)} dari ${formatRp(g.target)} · kurang ${formatRp(g.target - g.saved)}</div></div>`; }).join('')}<p><a class="btn" href="#/tujuan">Kelola tujuan tabungan →</a></p></section>
  </div>`;
}

export function transactionsPage(state, ui) {
  const q = (ui.q || '').toLowerCase();
  let list = state.transactions.filter((t) => {
    if (ui.cat && t.cat !== ui.cat) return false;
    if (ui.month && monthKey(t.date) !== ui.month) return false;
    if (q && !t.desc.toLowerCase().includes(q) && !categoryById(t.cat).name.toLowerCase().includes(q)) return false;
    return true;
  });
  const sort = ui.sort || 'date-desc';
  list = [...list].sort((a, b) => sort === 'date-asc' ? a.date.localeCompare(b.date) : sort === 'amount-desc' ? b.amount - a.amount : sort === 'amount-asc' ? a.amount - b.amount : b.date.localeCompare(a.date));
  const inc = list.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const exp = list.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
  const editing = ui.editId ? state.transactions.find((t) => t.id === ui.editId) : null;
  const catOptions = `<option value="">Semua kategori</option>` + CATEGORIES.map((c) => `<option value="${c.id}"${ui.cat === c.id ? ' selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
  const monthOptions = `<option value="">Semua bulan</option>` + MONTHS.map((m) => `<option value="${m}"${ui.month === m ? ' selected' : ''}>${MONTH_NAMES[m]}</option>`).join('');
  const formCat = CATEGORIES.map((c) => `<option value="${c.id}"${editing && editing.cat === c.id ? ' selected' : ''}>${escapeHtml(c.name)} (${c.type === 'income' ? 'Pemasukan' : 'Pengeluaran'})</option>`).join('');
  return `<div class="page-head"><div><h1>Transaksi</h1><p class="muted">Catat, ubah, dan cari semua pemasukan dan pengeluaran keluarga.</p></div></div>
  <section class="card"><h2>${editing ? 'Ubah Transaksi' : 'Tambah Transaksi'}</h2>
  <form id="tx-form" data-edit-id="${editing ? editing.id : ''}" class="form-grid">
    <label>Tanggal<input type="date" name="date" value="${editing ? editing.date : '2026-11-26'}" required></label>
    <label>Deskripsi<input type="text" name="desc" value="${editing ? escapeHtml(editing.desc) : ''}" placeholder="cth. Belanja mingguan pasar" required maxlength="80"></label>
    <label>Kategori<select name="cat">${formCat}</select></label>
    <label>Jumlah (Rp)<input type="number" name="amount" min="1000" step="1000" value="${editing ? editing.amount : ''}" placeholder="250000" required></label>
    <label>Jenis<select name="type"><option value="expense"${editing && editing.type === 'expense' ? ' selected' : ''}>Pengeluaran</option><option value="income"${editing && editing.type === 'income' ? ' selected' : ''}>Pemasukan</option></select></label>
    <div class="form-actions"><button class="btn primary" type="submit">${editing ? 'Simpan Perubahan' : 'Tambah Transaksi'}</button>${editing ? '<button class="btn" type="button" data-action="cancel-edit">Batal</button>' : ''}</div>
  </form></section>
  <section class="card"><h2>Daftar Transaksi</h2>
  <div class="filters">
    <label>Kategori <select data-filter="cat">${catOptions}</select></label>
    <label>Bulan <select data-filter="month">${monthOptions}</select></label>
    <label>Cari <input type="search" data-filter="q" value="${escapeHtml(ui.q || '')}" placeholder="Cari deskripsi atau kategori"></label>
    <label>Urutkan <select data-filter="sort">
      <option value="date-desc"${sort === 'date-desc' ? ' selected' : ''}>Tanggal terbaru</option>
      <option value="date-asc"${sort === 'date-asc' ? ' selected' : ''}>Tanggal terlama</option>
      <option value="amount-desc"${sort === 'amount-desc' ? ' selected' : ''}>Jumlah terbesar</option>
      <option value="amount-asc"${sort === 'amount-asc' ? ' selected' : ''}>Jumlah terkecil</option>
    </select></label>
  </div>
  <p class="totals-line">Menampilkan <strong>${list.length}</strong> transaksi · Pemasukan <strong class="in">${formatRp(inc)}</strong> · Pengeluaran <strong class="out">${formatRp(exp)}</strong> · Selisih <strong>${formatRp(inc - exp)}</strong></p>
  <div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th>Jenis</th><th class="num">Jumlah</th><th>Aksi</th></tr></thead><tbody>
  ${list.length ? list.map((t) => `<tr><td>${formatDate(t.date)}</td><td>${escapeHtml(t.desc)}</td><td><span class="dot" style="background:${categoryById(t.cat).color}"></span> ${escapeHtml(categoryById(t.cat).name)}</td><td>${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</td><td class="num ${t.type === 'income' ? 'in' : 'out'}">${t.type === 'income' ? '+' : '−'} ${formatRp(t.amount)}</td><td><button class="btn small" data-action="edit-tx" data-id="${t.id}">Ubah</button> <button class="btn small danger" data-action="delete-tx" data-id="${t.id}">Hapus</button></td></tr>`).join('') : '<tr><td colspan="6" class="muted">Tidak ada transaksi yang cocok dengan filter.</td></tr>'}
  </tbody></table></div></section>`;
}

export function budgetPage(state) {
  const month = state.month;
  const exp = categoryTotals(state.transactions, month, 'expense');
  const rows = CATEGORIES.filter((c) => c.type === 'expense').map((c) => {
    const spent = exp[c.id] || 0, limit = state.budgets[c.id] || 0;
    const s = statusOf(spent, limit);
    return { c, spent, limit, pct: limit > 0 ? (spent / limit) * 100 : 0, s };
  });
  const totalLimit = rows.reduce((a, r) => a + r.limit, 0);
  const totalSpent = rows.reduce((a, r) => a + r.spent, 0);
  return `<div class="page-head"><div><h1>Anggaran</h1><p class="muted">Batas belanja bulanan per kategori — ${MONTH_NAMES[month]}. Ubah batasnya kapan saja.</p></div>${monthSelect(month)}</div>
  <section class="cards"><div class="card stat"><span class="stat-label">Total Anggaran</span><strong class="stat-value">${formatRp(totalLimit)}</strong><span class="muted">semua kategori pengeluaran</span></div>
  <div class="card stat"><span class="stat-label">Terpakai Bulan Ini</span><strong class="stat-value out">${formatRp(totalSpent)}</strong><span class="muted">${totalLimit ? Math.round(totalSpent / totalLimit * 100) : 0}% dari total anggaran</span></div>
  <div class="card stat"><span class="stat-label">Sisa Anggaran</span><strong class="stat-value">${formatRp(totalLimit - totalSpent)}</strong><span class="muted">${rows.filter((r) => r.pct > 100).length} kategori lewat batas</span></div></section>
  <section class="card"><h2>Anggaran per Kategori</h2>
  ${rows.map(({ c, spent, limit, pct, s }) => `<div class="budget-row big"><div class="budget-top"><span><span class="dot" style="background:${c.color}"></span> <strong>${escapeHtml(c.name)}</strong></span><span><strong>${formatRp(spent)}</strong> / ${formatRp(limit)}</span></div>${progressBar(pct, c.color)}<div class="budget-meta"><span class="badge ${s.cls}">${s.label} · ${pct.toFixed(0)}%</span><span class="muted">${limit - spent >= 0 ? 'Sisa ' + formatRp(limit - spent) : 'Lebih ' + formatRp(spent - limit)}</span>
  <span class="budget-edit"><label>Batas baru (Rp) <input type="number" min="0" step="50000" value="${limit}" data-budget-input="${c.id}"></label><button class="btn small" data-action="save-budget" data-id="${c.id}">Simpan Batas</button></span></div></div>`).join('')}
  <p class="muted">Tips: kategori yang sudah lewat 80% ditandai "Hampir habis". Turunkan batas di kategori yang jarang terpakai, lalu pindahkan sisanya ke Dana Darurat.</p></section>`;
}

export function goalsPage(state) {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  return `<div class="page-head"><div><h1>Tujuan Tabungan</h1><p class="muted">Lima tujuan keluarga, dari dana darurat sampai umrah.</p></div></div>
  <section class="cards"><div class="card stat"><span class="stat-label">Total Terkumpul</span><strong class="stat-value">${formatRp(totalSaved)}</strong><span class="muted">dari semua tujuan</span></div>
  <div class="card stat"><span class="stat-label">Total Target</span><strong class="stat-value">${formatRp(totalTarget)}</strong><span class="muted">${Math.round(totalSaved / totalTarget * 100)}% tercapai secara keseluruhan</span></div>
  <div class="card stat"><span class="stat-label">Masih Kurang</span><strong class="stat-value">${formatRp(totalTarget - totalSaved)}</strong><span class="muted">untuk semua tujuan</span></div></section>
  <div class="grid-2">${state.goals.map((g) => { const pct = (g.saved / g.target) * 100; return `<section class="card goal-card"><h2>${escapeHtml(g.name)}</h2><p class="muted">${escapeHtml(g.note)}</p><div class="budget-top"><span><strong>${formatRp(g.saved)}</strong> dari ${formatRp(g.target)}</span><span>${pct.toFixed(1)}%</span></div>${progressBar(pct, '#0f766e')}<p class="muted">Target tanggal: ${formatDate(g.deadline)} · Kurang ${formatRp(g.target - g.saved)}</p>
  <form class="add-funds" data-goal-id="${g.id}"><label>Tambah dana (Rp)<input type="number" name="amount" min="1000" step="1000" placeholder="100000" required></label><button class="btn primary small" type="submit">Tambah Dana</button></form></section>`; }).join('')}</div>
  <section class="card"><h2>Buat Tujuan Baru</h2><form id="goal-form" class="form-grid">
    <label>Nama tujuan<input type="text" name="name" placeholder="cth. Renovasi Dapur" required maxlength="60"></label>
    <label>Target (Rp)<input type="number" name="target" min="100000" step="10000" placeholder="10000000" required></label>
    <label>Tabungan awal (Rp)<input type="number" name="saved" min="0" step="10000" value="0"></label>
    <label>Target tanggal<input type="date" name="deadline" value="2027-12-31" required></label>
    <label>Catatan<input type="text" name="note" placeholder="Untuk apa tujuan ini?" maxlength="100"></label>
    <div class="form-actions"><button class="btn primary" type="submit">Simpan Tujuan Baru</button></div>
  </form></section>`;
}

export function reportPage(state) {
  const months = MONTHS.map((m) => ({ label: MONTH_NAMES[m].replace(' 2026', ''), ...totalsFor(state.transactions, m) }));
  const month = state.month;
  const exp = categoryTotals(state.transactions, month, 'expense');
  const rows = Object.entries(exp).map(([id, v]) => ({ c: categoryById(id), v })).sort((a, b) => b.v - a.v);
  const biggest = state.transactions.filter((t) => t.type === 'expense' && monthKey(t.date) === month).sort((a, b) => b.amount - a.amount)[0];
  const avgInc = months.reduce((a, m) => a + m.income, 0) / months.length;
  const avgExp = months.reduce((a, m) => a + m.expense, 0) / months.length;
  const best = months.reduce((a, m) => (m.income - m.expense > a.income - a.expense ? m : a), months[0]);
  return `<div class="page-head"><div><h1>Laporan</h1><p class="muted">Enam bulan terakhir: Juni–November 2026. Rincian bulan ini: ${MONTH_NAMES[month]}.</p></div>${monthSelect(month)}</div>
  <section class="cards"><div class="card stat"><span class="stat-label">Rata-rata Pemasukan / bln</span><strong class="stat-value in">${formatRp(avgInc)}</strong><span class="muted">6 bulan terakhir</span></div>
  <div class="card stat"><span class="stat-label">Rata-rata Pengeluaran / bln</span><strong class="stat-value out">${formatRp(avgExp)}</strong><span class="muted">6 bulan terakhir</span></div>
  <div class="card stat"><span class="stat-label">Bulan Paling Hemat</span><strong class="stat-value">${best.label} 2026</strong><span class="muted">sisa ${formatRp(best.income - best.expense)}</span></div></section>
  <section class="card"><h2>Pemasukan vs Pengeluaran — 6 Bulan</h2>${barChart(months)}
  <div class="table-wrap"><table><thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th></tr></thead><tbody>
  ${months.map((m) => `<tr><td>${m.label} 2026</td><td class="num in">${formatRp(m.income)}</td><td class="num out">${formatRp(m.expense)}</td><td class="num">${formatRp(m.income - m.expense)}</td></tr>`).join('')}
  </tbody></table></div></section>
  <div class="grid-2">
  <section class="card"><h2>Pengeluaran Terbesar — ${MONTH_NAMES[month]}</h2>${biggest ? `<p class="biggest"><strong>${escapeHtml(biggest.desc)}</strong><br><span class="muted">${formatDate(biggest.date)} · ${escapeHtml(categoryById(biggest.cat).name)}</span><br><strong class="out stat-value">${formatRp(biggest.amount)}</strong></p>` : '<p class="muted">Belum ada pengeluaran bulan ini.</p>'}
  <h3>Breakdown Kategori</h3><ul class="tx-list">${rows.map((r) => `<li><span><span class="dot" style="background:${r.c.color}"></span> ${escapeHtml(r.c.name)}</span><strong>${formatRp(r.v)}</strong></li>`).join('')}</ul></section>
  <section class="card"><h2>Unduh Laporan</h2><p>Unduh semua ${state.transactions.length} transaksi sebagai file CSV — bisa dibuka di spreadsheet. File dibuat langsung di perambanmu, tanpa mengirim data ke mana pun.</p>
  <p><button class="btn primary" data-action="download-csv">Unduh CSV (${state.transactions.length} transaksi)</button></p>
  <h3>Ringkasan</h3><ul class="plain"><li>Total pemasukan 6 bulan: <strong>${formatRp(months.reduce((a, m) => a + m.income, 0))}</strong></li><li>Total pengeluaran 6 bulan: <strong>${formatRp(months.reduce((a, m) => a + m.expense, 0))}</strong></li><li>Total sisa 6 bulan: <strong>${formatRp(months.reduce((a, m) => a + m.income - m.expense, 0))}</strong></li><li>Kategori pengeluaran terbesar bulan ini: <strong>${rows[0] ? escapeHtml(rows[0].c.name) + ' (' + formatRp(rows[0].v) + ')' : '—'}</strong></li></ul></section>
  </div>`;
}

export function calculatorPage(state) {
  const avgExpense = MONTHS.reduce((a, m) => a + totalsFor(state.transactions, m).expense, 0) / MONTHS.length;
  const ef = emergencyFund(avgExpense, 6);
  const sim = installmentSummary(50000000, 10, 24);
  return `<div class="page-head"><div><h1>Kalkulator</h1><p class="muted">Dua alat bantu perencanaan keuangan keluarga.</p></div></div>
  <div class="grid-2">
  <section class="card"><h2>Kalkulator Dana Darurat</h2><p class="muted">Idealnya dana darurat menutup 3–6 bulan pengeluaran. Rata-rata pengeluaranmu 6 bulan terakhir: <strong>${formatRp(avgExpense)}</strong> per bulan.</p>
  <form class="calc-form" id="ef-form"><label>Pengeluaran bulanan (Rp)<input type="number" id="ef-expense" min="0" step="100000" value="${Math.round(avgExpense)}"></label>
  <label>Jumlah bulan<input type="number" id="ef-months" min="1" max="12" value="6"></label></form>
  <div class="result" id="ef-result"><span class="stat-label">Dana darurat yang dibutuhkan</span><strong class="stat-value" id="ef-value">${formatRp(ef)}</strong><span class="muted" id="ef-note">6 bulan × ${formatRp(avgExpense)} — kamu sudah punya ${formatRp(state.goals.find((g) => g.id === 'g1').saved)} di tujuan Dana Darurat.</span></div>
  <p class="note">Catatan: dana darurat sebaiknya disimpan di tempat yang mudah dicairkan, terpisah dari rekening belanja harian.</p></section>
  <section class="card"><h2>Simulator Cicilan</h2><p class="muted">Hitung cicilan bulanan pinjaman dengan bunga menurun (anuitas).</p>
  <form class="calc-form" id="loan-form"><label>Pokok pinjaman (Rp)<input type="number" id="loan-principal" min="0" step="1000000" value="50000000"></label>
  <label>Bunga per tahun (%)<input type="number" id="loan-rate" min="0" max="30" step="0.5" value="10"></label>
  <label>Tenor (bulan)<input type="number" id="loan-tenor" min="1" max="360" value="24"></label></form>
  <div class="result" id="loan-result"><span class="stat-label">Cicilan per bulan</span><strong class="stat-value" id="loan-monthly">${formatRp(sim.monthly)}</strong>
  <span class="muted">Total dibayar <strong id="loan-total">${formatRp(sim.total)}</strong> · Total bunga <strong id="loan-interest">${formatRp(sim.interest)}</strong></span></div>
  <p class="note">Catatan: hasil ini perkiraan. Cicilan idealnya tidak melebihi 30% pemasukan bulanan — dengan pemasukan ${formatRp(totalsFor(state.transactions, '2026-11').income)}, batas amannya sekitar ${formatRp(totalsFor(state.transactions, '2026-11').income * 0.3)} per bulan.</p></section>
  </div>`;
}

export function missing() {
  return `<h1>Halaman tidak ditemukan</h1><p>Tidak ada halaman di alamat ini. <a href="#/">Kembali ke Dashboard</a>.</p>`;
}
