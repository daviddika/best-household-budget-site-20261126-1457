// DompetKeluarga: hash router, state tersimpan di localStorage, semua kontrol berfungsi.
//
//   #/            Dashboard
//   #/transaksi   tambah/ubah/hapus + filter transaksi
//   #/anggaran    batas anggaran per kategori
//   #/tujuan      tujuan tabungan
//   #/laporan     grafik 6 bulan + unduh CSV
//   #/kalkulator  dana darurat + simulator cicilan
//
// window.__shotReady false saat merender, true setelah halaman tampil.

import { DEFAULT_BUDGETS, DEFAULT_GOALS, SEED_TRANSACTIONS, formatRp } from './data.js';
import { budgetPage, calculatorPage, dashboard, goalsPage, missing, reportPage, transactionsPage } from './views.js';
import { emergencyFund, installmentSummary } from './calc.js';

const STORE_KEY = 'dompetkeluarga-v1';
const app = document.getElementById('app');

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && parsed.transactions.length) {
        return { transactions: parsed.transactions, budgets: { ...DEFAULT_BUDGETS, ...(parsed.budgets || {}) }, goals: Array.isArray(parsed.goals) && parsed.goals.length ? parsed.goals : structuredClone(DEFAULT_GOALS), month: parsed.month || '2026-11' };
      }
    }
  } catch { /* benih dipakai bila penyimpanan rusak */ }
  return { transactions: structuredClone(SEED_TRANSACTIONS), budgets: { ...DEFAULT_BUDGETS }, goals: structuredClone(DEFAULT_GOALS), month: '2026-11' };
}

function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* abaikan bila penyimpanan penuh */ }
}

const state = loadState();
// Filter halaman transaksi (bukan bagian dari data yang disimpan).
const ui = { cat: '', month: '', q: '', sort: 'date-desc', editId: null };

function route() {
  const hash = location.hash || '#/';
  const path = hash.replace(/^#/, '') || '/';
  return path === '/' ? '/' : path.replace(/\/$/, '');
}

function setActiveNav(path) {
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.getAttribute('data-nav') === path));
}

function render() {
  window.__shotReady = false;
  const path = route();
  setActiveNav(path);
  let html = '';
  let title = 'DompetKeluarga';
  if (path === '/') { html = dashboard(state); title = 'Dashboard | DompetKeluarga'; }
  else if (path === '/transaksi') { html = transactionsPage(state, ui); title = 'Transaksi | DompetKeluarga'; }
  else if (path === '/anggaran') { html = budgetPage(state); title = 'Anggaran | DompetKeluarga'; }
  else if (path === '/tujuan') { html = goalsPage(state); title = 'Tujuan Tabungan | DompetKeluarga'; }
  else if (path === '/laporan') { html = reportPage(state); title = 'Laporan | DompetKeluarga'; }
  else if (path === '/kalkulator') { html = calculatorPage(state); title = 'Kalkulator | DompetKeluarga'; }
  else { html = missing(); title = 'Tidak ditemukan | DompetKeluarga'; }
  document.title = title;
  app.innerHTML = html;
  bindPage(path);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function bindPage(path) {
  // Pemilih bulan dipakai di Dashboard, Anggaran, dan Laporan.
  const monthSel = document.getElementById('month-select');
  if (monthSel) monthSel.addEventListener('change', (e) => { state.month = e.target.value; saveState(); render(); });

  if (path === '/transaksi') {
    const form = document.getElementById('tx-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const tx = {
        id: ui.editId || Math.max(0, ...state.transactions.map((t) => t.id)) + 1,
        date: String(fd.get('date') || '2026-11-26'),
        desc: String(fd.get('desc') || '').trim(),
        cat: String(fd.get('cat') || 'lainnya'),
        amount: Math.max(0, Math.round(Number(fd.get('amount')) || 0)),
        type: String(fd.get('type') || 'expense'),
      };
      if (!tx.desc || tx.amount <= 0) return;
      if (ui.editId) {
        const i = state.transactions.findIndex((t) => t.id === ui.editId);
        if (i >= 0) state.transactions[i] = tx;
        ui.editId = null;
      } else state.transactions.push(tx);
      saveState(); render();
    });
    document.querySelectorAll('[data-filter]').forEach((el) => {
      el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', (e) => { ui[el.getAttribute('data-filter')] = e.target.value; render(); if (el.getAttribute('data-filter') === 'q') { const n = document.querySelector('[data-filter="q"]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); } });
    });
  }

  if (path === '/anggaran') {
    document.querySelectorAll('[data-action="save-budget"]').forEach((btn) => btn.addEventListener('click', () => {
      const input = document.querySelector(`[data-budget-input="${btn.getAttribute('data-id')}"]`);
      const v = Math.max(0, Math.round(Number(input.value) || 0));
      state.budgets[btn.getAttribute('data-id')] = v;
      saveState(); render();
    }));
  }

  if (path === '/tujuan') {
    document.querySelectorAll('.add-funds').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault();
      const g = state.goals.find((x) => x.id === f.getAttribute('data-goal-id'));
      const amt = Math.max(0, Math.round(Number(new FormData(f).get('amount')) || 0));
      if (g && amt > 0) { g.saved += amt; saveState(); render(); }
    }));
    const gf = document.getElementById('goal-form');
    gf.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(gf);
      const target = Math.max(0, Math.round(Number(fd.get('target')) || 0));
      const name = String(fd.get('name') || '').trim();
      if (!name || target <= 0) return;
      state.goals.push({ id: 'g' + Date.now(), name, target, saved: Math.max(0, Math.round(Number(fd.get('saved')) || 0)), deadline: String(fd.get('deadline') || '2027-12-31'), note: String(fd.get('note') || '').trim() || 'Tujuan baru keluarga.' });
      saveState(); render();
    });
  }

  if (path === '/laporan') {
    const btn = document.querySelector('[data-action="download-csv"]');
    if (btn) btn.addEventListener('click', () => {
      const head = 'Tanggal,Deskripsi,Kategori,Jenis,Jumlah (Rp)\n';
      const lines = [...state.transactions].sort((a, b) => a.date.localeCompare(b.date)).map((t) => [t.date, '"' + t.desc.replace(/"/g, '""') + '"', t.cat, t.type, t.amount].join(','));
      const blob = new Blob([head + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'dompetkeluarga-transaksi.csv'; a.click();
      URL.revokeObjectURL(url);
    });
  }

  if (path === '/kalkulator') {
    const efExp = document.getElementById('ef-expense');
    const efMonths = document.getElementById('ef-months');
    const updateEf = () => {
      const v = emergencyFund(efExp.value, efMonths.value);
      document.getElementById('ef-value').textContent = formatRp(v);
      document.getElementById('ef-note').textContent = `${efMonths.value} bulan × ${formatRp(Number(efExp.value) || 0)} — sesuaikan dengan pengeluaran pokok keluargamu.`;
    };
    efExp.addEventListener('input', updateEf);
    efMonths.addEventListener('input', updateEf);
    const lp = document.getElementById('loan-principal');
    const lr = document.getElementById('loan-rate');
    const lt = document.getElementById('loan-tenor');
    const updateLoan = () => {
      const s = installmentSummary(lp.value, lr.value, lt.value);
      document.getElementById('loan-monthly').textContent = formatRp(s.monthly);
      document.getElementById('loan-total').textContent = formatRp(s.total);
      document.getElementById('loan-interest').textContent = formatRp(s.interest);
    };
    [lp, lr, lt].forEach((el) => el.addEventListener('input', updateLoan));
  }
}

// Aksi global (delegasi klik): ubah/hapus transaksi, batal edit.
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  const id = Number(btn.getAttribute('data-id'));
  if (action === 'edit-tx') { ui.editId = id; render(); const f = document.getElementById('tx-form'); if (f) f.scrollIntoView(); }
  else if (action === 'delete-tx') { state.transactions = state.transactions.filter((t) => t.id !== id); saveState(); render(); }
  else if (action === 'cancel-edit') { ui.editId = null; render(); }
  else if (action === 'month') { /* ditangani pemilih bulan */ }
});

window.addEventListener('hashchange', render);
render();
