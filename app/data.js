// Data benih DompetKeluarga: keluarga fiktif "Keluarga Pratama" di Jakarta.
// Semua angka konsisten: total dashboard = jumlah transaksi pada bulan terpilih.
export const CATEGORIES = [
  { id: 'gaji', name: 'Gaji', type: 'income', color: '#0f766e' },
  { id: 'usaha', name: 'Usaha Sampingan', type: 'income', color: '#15803d' },
  { id: 'belanja', name: 'Belanja Harian', type: 'expense', color: '#b45309' },
  { id: 'makanan', name: 'Makanan & Minuman', type: 'expense', color: '#dc2626' },
  { id: 'listrik', name: 'Listrik & Air', type: 'expense', color: '#ca8a04' },
  { id: 'internet', name: 'Internet & Pulsa', type: 'expense', color: '#2563eb' },
  { id: 'transport', name: 'Transportasi', type: 'expense', color: '#7c3aed' },
  { id: 'pendidikan', name: 'Pendidikan Anak', type: 'expense', color: '#0891b2' },
  { id: 'kesehatan', name: 'Kesehatan', type: 'expense', color: '#db2777' },
  { id: 'hiburan', name: 'Hiburan', type: 'expense', color: '#ea580c' },
  { id: 'cicilan', name: 'Cicilan', type: 'expense', color: '#475569' },
  { id: 'tabungan', name: 'Tabungan', type: 'expense', color: '#0d9488' },
  { id: 'lainnya', name: 'Lainnya', type: 'expense', color: '#64748b' },
];

export const MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

export const MONTH_NAMES = {
  '2026-06': 'Juni 2026', '2026-07': 'Juli 2026', '2026-08': 'Agustus 2026',
  '2026-09': 'September 2026', '2026-10': 'Oktober 2026', '2026-11': 'November 2026',
};

// Batas anggaran bulanan per kategori (Rp).
export const DEFAULT_BUDGETS = {
  belanja: 2000000, makanan: 1500000, listrik: 600000, internet: 350000,
  transport: 800000, pendidikan: 1200000, kesehatan: 500000, hiburan: 400000,
  cicilan: 1500000, tabungan: 1000000, lainnya: 300000,
};

export const DEFAULT_GOALS = [
  { id: 'g1', name: 'Dana Darurat', target: 30000000, saved: 18500000, deadline: '2027-06-30', note: 'Cadangan 6 bulan pengeluaran pokok.' },
  { id: 'g2', name: 'DP Rumah', target: 150000000, saved: 42000000, deadline: '2028-12-31', note: 'Uang muka rumah pertama keluarga.' },
  { id: 'g3', name: 'Pendidikan Anak', target: 60000000, saved: 12500000, deadline: '2030-01-31', note: 'Biaya masuk sekolah dasar dan cadangan.' },
  { id: 'g4', name: 'Liburan Keluarga', target: 12000000, saved: 7800000, deadline: '2027-07-15', note: 'Liburan ke Yogyakarta sekeluarga.' },
  { id: 'g5', name: 'Umrah', target: 45000000, saved: 9200000, deadline: '2028-06-30', note: 'Tabungan umrah berdua.' },
];

// id, tanggal, deskripsi, kategori, jenis, jumlah (Rp)
const T = (id, date, desc, cat, type, amount) => ({ id, date, desc, cat, type, amount });

export const SEED_TRANSACTIONS = [
  T(1, '2026-06-01', 'Gaji bulanan Ayah', 'gaji', 'income', 8500000),
  T(2, '2026-06-02', 'Belanja mingguan pasar', 'belanja', 'expense', 420000),
  T(3, '2026-06-05', 'Listrik PLN', 'listrik', 'expense', 385000),
  T(4, '2026-06-07', 'Makan di luar keluarga', 'makanan', 'expense', 265000),
  T(5, '2026-06-10', 'Bensin motor', 'transport', 'expense', 150000),
  T(6, '2026-06-12', 'SPP sekolah anak', 'pendidikan', 'expense', 850000),
  T(7, '2026-06-15', 'Cicilan motor', 'cicilan', 'expense', 1250000),
  T(8, '2026-06-20', 'Jualan kue tetangga', 'usaha', 'income', 750000),
  T(9, '2026-06-25', 'Paket internet rumah', 'internet', 'expense', 320000),
  T(10, '2026-07-01', 'Gaji bulanan Ayah', 'gaji', 'income', 8500000),
  T(11, '2026-07-03', 'Belanja mingguan pasar', 'belanja', 'expense', 480000),
  T(12, '2026-07-06', 'Air PDAM', 'listrik', 'expense', 210000),
  T(13, '2026-07-08', 'Buku dan alat tulis anak', 'pendidikan', 'expense', 640000),
  T(14, '2026-07-11', 'Makan di luar keluarga', 'makanan', 'expense', 310000),
  T(15, '2026-07-14', 'Cicilan motor', 'cicilan', 'expense', 1250000),
  T(16, '2026-07-18', 'Periksa gigi anak', 'kesehatan', 'expense', 450000),
  T(17, '2026-07-22', 'Pulsa dan kuota', 'internet', 'expense', 150000),
  T(18, '2026-07-27', 'Jualan kue tetangga', 'usaha', 'income', 900000),
  T(19, '2026-07-30', 'Nonton bioskop keluarga', 'hiburan', 'expense', 280000),
  T(20, '2026-08-01', 'Gaji bulanan Ayah', 'gaji', 'income', 8500000),
  T(21, '2026-08-04', 'Belanja bulanan supermarket', 'belanja', 'expense', 950000),
  T(22, '2026-08-07', 'Listrik PLN', 'listrik', 'expense', 410000),
  T(23, '2026-08-09', 'Bensin motor', 'transport', 'expense', 180000),
  T(24, '2026-08-12', 'SPP sekolah anak', 'pendidikan', 'expense', 850000),
  T(25, '2026-08-15', 'Cicilan motor', 'cicilan', 'expense', 1250000),
  T(26, '2026-08-19', 'Makan di luar keluarga', 'makanan', 'expense', 340000),
  T(27, '2026-08-23', 'Jualan kue tetangga', 'usaha', 'income', 680000),
  T(28, '2026-08-26', 'Paket internet rumah', 'internet', 'expense', 320000),
  T(29, '2026-08-29', 'Obat dan vitamin', 'kesehatan', 'expense', 185000),
  T(30, '2026-09-01', 'Gaji bulanan Ayah', 'gaji', 'income', 8500000),
  T(31, '2026-09-02', 'Belanja mingguan pasar', 'belanja', 'expense', 520000),
  T(32, '2026-09-05', 'Listrik PLN', 'listrik', 'expense', 395000),
  T(33, '2026-09-08', 'Les bahasa Inggris anak', 'pendidikan', 'expense', 500000),
  T(34, '2026-09-11', 'Makan di luar keluarga', 'makanan', 'expense', 295000),
  T(35, '2026-09-14', 'Cicilan motor', 'cicilan', 'expense', 1250000),
  T(36, '2026-09-17', 'Bensin motor', 'transport', 'expense', 165000),
  T(37, '2026-09-20', 'Jualan kue tetangga', 'usaha', 'income', 820000),
  T(38, '2026-09-23', 'Paket internet rumah', 'internet', 'expense', 320000),
  T(39, '2026-09-27', 'Langganan streaming keluarga', 'hiburan', 'expense', 149000),
  T(40, '2026-09-30', 'Tabungan bulanan', 'tabungan', 'expense', 1000000),
  T(41, '2026-10-01', 'Gaji bulanan Ayah', 'gaji', 'income', 8500000),
  T(42, '2026-10-03', 'Belanja bulanan supermarket', 'belanja', 'expense', 1100000),
  T(43, '2026-10-06', 'Listrik PLN', 'listrik', 'expense', 430000),
  T(44, '2026-10-09', 'SPP sekolah anak', 'pendidikan', 'expense', 850000),
  T(45, '2026-10-12', 'Makan di luar keluarga', 'makanan', 'expense', 360000),
  T(46, '2026-10-15', 'Cicilan motor', 'cicilan', 'expense', 1250000),
  T(47, '2026-10-18', 'Bensin dan servis motor', 'transport', 'expense', 420000),
  T(48, '2026-10-21', 'Jualan kue tetangga', 'usaha', 'income', 950000),
  T(49, '2026-10-24', 'Paket internet rumah', 'internet', 'expense', 320000),
  T(50, '2026-10-27', 'Periksa kesehatan rutin', 'kesehatan', 'expense', 320000),
  T(51, '2026-10-30', 'Tabungan bulanan', 'tabungan', 'expense', 1000000),
  T(52, '2026-11-01', 'Gaji bulanan Ayah', 'gaji', 'income', 8500000),
  T(53, '2026-11-02', 'Belanja mingguan pasar', 'belanja', 'expense', 485000),
  T(54, '2026-11-03', 'Jualan kue tetangga', 'usaha', 'income', 1100000),
  T(55, '2026-11-05', 'Listrik PLN', 'listrik', 'expense', 402000),
  T(56, '2026-11-06', 'Air PDAM', 'listrik', 'expense', 185000),
  T(57, '2026-11-08', 'Makan di luar keluarga', 'makanan', 'expense', 325000),
  T(58, '2026-11-10', 'SPP sekolah anak', 'pendidikan', 'expense', 850000),
  T(59, '2026-11-12', 'Bensin motor', 'transport', 'expense', 175000),
  T(60, '2026-11-14', 'Cicilan motor', 'cicilan', 'expense', 1250000),
  T(61, '2026-11-16', 'Paket internet rumah', 'internet', 'expense', 320000),
  T(62, '2026-11-18', 'Belanja bulanan supermarket', 'belanja', 'expense', 720000),
  T(63, '2026-11-20', 'Periksa gigi anak', 'kesehatan', 'expense', 380000),
  T(64, '2026-11-22', 'Nonton bioskop keluarga', 'hiburan', 'expense', 265000),
  T(65, '2026-11-24', 'Tabungan bulanan', 'tabungan', 'expense', 1000000),
  T(66, '2026-11-25', 'Jajan dan bekal anak', 'makanan', 'expense', 210000),
];

export function monthKey(dateStr) { return dateStr.slice(0, 7); }

export function formatRp(n) {
  const v = Math.round(Number(n) || 0);
  return 'Rp ' + v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return d + ' ' + names[m - 1] + ' ' + y;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: 'Lainnya', type: 'expense', color: '#64748b' };
}

export function totalsFor(transactions, month) {
  const list = transactions.filter((t) => monthKey(t.date) === month);
  let income = 0, expense = 0;
  for (const t of list) { if (t.type === 'income') income += t.amount; else expense += t.amount; }
  return { income, expense, balance: income - expense, savingRate: income > 0 ? Math.max(0, (income - expense) / income) * 100 : 0 };
}

export function categoryTotals(transactions, month, type) {
  const out = {};
  for (const t of transactions) {
    if (monthKey(t.date) !== month || t.type !== type) continue;
    out[t.cat] = (out[t.cat] || 0) + t.amount;
  }
  return out;
}
