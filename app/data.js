// Seed data for the Hartono household, November 2026. All figures are in
// Indonesian rupiah. The dashboard, budgets and transaction pages all read
// from this one source, so the numbers always agree with each other.
// Transactions the household adds, edits or deletes are kept in
// localStorage and merged over this seed by app.js.

export const HOUSEHOLD = {
  name: 'Keluarga Hartono',
  members: 'Budi, Sari & Beyinn',
  city: 'Jakarta Selatan',
  month: 'November 2026',
  currency: 'IDR',
};

export const CATEGORIES = [
  { id: 'groceries', label: 'Belanja Harian', color: '#2e7d4f', icon: '🛒' },
  { id: 'dining', label: 'Makan di Luar', color: '#d97706', icon: '🍜' },
  { id: 'transport', label: 'Transportasi', color: '#2563eb', icon: '🚗' },
  { id: 'housing', label: 'Rumah & Utilitas', color: '#7c3aed', icon: '🏠' },
  { id: 'health', label: 'Kesehatan', color: '#db2777', icon: '💊' },
  { id: 'education', label: 'Pendidikan', color: '#0891b2', icon: '📚' },
  { id: 'fun', label: 'Hiburan', color: '#65a30d', icon: '🎬' },
  { id: 'shopping', label: 'Belanja', color: '#ea580c', icon: '🛍️' },
  { id: 'income', label: 'Pemasukan', color: '#0f766e', icon: '💰' },
];

export const BUDGETS = [
  { category: 'groceries', limit: 4000000 },
  { category: 'dining', limit: 1500000 },
  { category: 'transport', limit: 1800000 },
  { category: 'housing', limit: 5000000 },
  { category: 'health', limit: 800000 },
  { category: 'education', limit: 1500000 },
  { category: 'fun', limit: 1000000 },
  { category: 'shopping', limit: 1500000 },
];

// Monthly history for the trend chart (June – November 2026).
export const MONTHLY = [
  { month: 'Jun', income: 21800000, spending: 15420000 },
  { month: 'Jul', income: 22100000, spending: 16050000 },
  { month: 'Aug', income: 22450000, spending: 15880000 },
  { month: 'Sep', income: 22450000, spending: 16540000 },
  { month: 'Oct', income: 23650000, spending: 17210000 },
  { month: 'Nov', income: 22450000, spending: 16287000 },
];

export const TRANSACTIONS = [
  // Income
  { id: 't01', date: '2026-11-01', description: 'Gaji Budi — PT Nusantara Digital', category: 'income', amount: 12500000 },
  { id: 't02', date: '2026-11-01', description: 'Gaji Sari — RS Sehat Selalu', category: 'income', amount: 8750000 },
  { id: 't03', date: '2026-11-15', description: 'Freelance desain — logo kafe', category: 'income', amount: 1200000 },
  // Groceries
  { id: 't04', date: '2026-11-01', description: 'Indomaret — kebutuhan dapur', category: 'groceries', amount: -325000 },
  { id: 't05', date: '2026-11-03', description: 'Pasar Minggu — sayur & buah', category: 'groceries', amount: -410000 },
  { id: 't06', date: '2026-11-05', description: 'Super Indo — belanja mingguan', category: 'groceries', amount: -685000 },
  { id: 't07', date: '2026-11-08', description: 'Indomaret — susu & roti', category: 'groceries', amount: -240000 },
  { id: 't08', date: '2026-11-11', description: 'Pasar Minggu — daging & ikan', category: 'groceries', amount: -385000 },
  { id: 't09', date: '2026-11-14', description: 'Super Indo — belanja mingguan', category: 'groceries', amount: -720000 },
  { id: 't10', date: '2026-11-17', description: 'Indomaret — kebutuhan dapur', category: 'groceries', amount: -295000 },
  { id: 't11', date: '2026-11-20', description: 'Pasar Minggu — sayur & buah', category: 'groceries', amount: -430000 },
  { id: 't12', date: '2026-11-23', description: 'Super Indo — belanja mingguan', category: 'groceries', amount: -655000 },
  { id: 't13', date: '2026-11-26', description: 'Indomaret — susu & roti', category: 'groceries', amount: -210000 },
  // Dining
  { id: 't14', date: '2026-11-02', description: 'GoFood — ayam geprek', category: 'dining', amount: -86000 },
  { id: 't15', date: '2026-11-04', description: 'Warteg Bahari — makan siang', category: 'dining', amount: -45000 },
  { id: 't16', date: '2026-11-07', description: 'GoFood — nasi padang', category: 'dining', amount: -132000 },
  { id: 't17', date: '2026-11-09', description: 'Restoran Sederhana — makan keluarga', category: 'dining', amount: -285000 },
  { id: 't18', date: '2026-11-12', description: 'Kopi Kenangan — kopi & roti', category: 'dining', amount: -96000 },
  { id: 't19', date: '2026-11-15', description: 'Pizza Hut — makan malam', category: 'dining', amount: -348000 },
  { id: 't20', date: '2026-11-19', description: 'Bakso Pak Kumis', category: 'dining', amount: -58000 },
  { id: 't21', date: '2026-11-22', description: 'Sushi Tei — makan siang', category: 'dining', amount: -420000 },
  // Transport
  { id: 't22', date: '2026-11-03', description: 'Bensin Pertamina — mobil', category: 'transport', amount: -250000 },
  { id: 't23', date: '2026-11-06', description: 'Tol JORR — perjalanan kantor', category: 'transport', amount: -85000 },
  { id: 't24', date: '2026-11-08', description: 'Grab — ke stasiun', category: 'transport', amount: -64000 },
  { id: 't25', date: '2026-11-13', description: 'Bensin Pertamina — mobil', category: 'transport', amount: -250000 },
  { id: 't26', date: '2026-11-16', description: 'KRL Commuterline — pulang-pergi', category: 'transport', amount: -120000 },
  { id: 't27', date: '2026-11-21', description: 'Parkir mal — akhir pekan', category: 'transport', amount: -45000 },
  { id: 't28', date: '2026-11-24', description: 'Grab — hujan deras', category: 'transport', amount: -78000 },
  { id: 't29', date: '2026-11-25', description: 'Servis motor — ganti oli', category: 'transport', amount: -350000 },
  // Housing & utilities
  { id: 't30', date: '2026-11-05', description: 'Cicilan KPR — Bank Mandiri', category: 'housing', amount: -3500000 },
  { id: 't31', date: '2026-11-10', description: 'Listrik PLN — token & tagihan', category: 'housing', amount: -462000 },
  { id: 't32', date: '2026-11-15', description: 'Internet IndiHome 100 Mbps', category: 'housing', amount: -389000 },
  { id: 't33', date: '2026-11-20', description: 'Air PDAM — tagihan bulanan', category: 'housing', amount: -186000 },
  { id: 't34', date: '2026-11-03', description: 'Iuran RT & keamanan', category: 'housing', amount: -75000 },
  { id: 't35', date: '2026-11-18', description: 'Gas LPG 12 kg', category: 'housing', amount: -105000 },
  // Health
  { id: 't37', date: '2026-11-06', description: 'Apotek Kimia Farma — vitamin', category: 'health', amount: -128000 },
  { id: 't38', date: '2026-11-11', description: 'Dokter gigi — kontrol Beyinn', category: 'health', amount: -350000 },
  { id: 't39', date: '2026-11-10', description: 'BPJS Kesehatan — iuran keluarga', category: 'health', amount: -210000 },
  // Education
  { id: 't40', date: '2026-11-10', description: 'SPP Sekolah Beyinn', category: 'education', amount: -1250000 },
  { id: 't41', date: '2026-11-16', description: 'Buku & alat tulis — Gramedia', category: 'education', amount: -185000 },
  // Fun
  { id: 't42', date: '2026-11-02', description: 'Netflix — langganan bulanan', category: 'fun', amount: -186000 },
  { id: 't43', date: '2026-11-05', description: 'Spotify — langganan keluarga', category: 'fun', amount: -65000 },
  { id: 't44', date: '2026-11-14', description: 'Bioskop XXI — film keluarga', category: 'fun', amount: -240000 },
  { id: 't45', date: '2026-11-21', description: 'PlayStation Store — game baru', category: 'fun', amount: -450000 },
  // Shopping
  { id: 't46', date: '2026-11-07', description: 'Uniqlo — baju musim hujan', category: 'shopping', amount: -549000 },
  { id: 't47', date: '2026-11-12', description: 'Tokopedia — sepatu sekolah', category: 'shopping', amount: -425000 },
  { id: 't48', date: '2026-11-19', description: 'Shopee — perlengkapan rumah', category: 'shopping', amount: -320000 },
  { id: 't49', date: '2026-11-26', description: 'Gramedia — buku cerita', category: 'shopping', amount: -145000 },
];

// Recurring bills: status follows the matching November transaction.
export const BILLS = [
  { id: 'b1', name: 'Cicilan KPR', provider: 'Bank Mandiri', amount: 3500000, dueDay: 5, paid: true, paidDate: '2026-11-05', autopay: true },
  { id: 'b2', name: 'Listrik PLN', provider: 'PLN', amount: 462000, dueDay: 20, paid: true, paidDate: '2026-11-10', autopay: true },
  { id: 'b3', name: 'Internet IndiHome', provider: 'Telkom', amount: 389000, dueDay: 15, paid: true, paidDate: '2026-11-15', autopay: true },
  { id: 'b4', name: 'Air PDAM', provider: 'PAM Jaya', amount: 186000, dueDay: 25, paid: true, paidDate: '2026-11-20', autopay: false },
  { id: 'b5', name: 'BPJS Kesehatan', provider: 'BPJS', amount: 210000, dueDay: 10, paid: true, paidDate: '2026-11-10', autopay: true },
  { id: 'b6', name: 'SPP Sekolah Beyinn', provider: 'Sekolah Pelita', amount: 1250000, dueDay: 10, paid: true, paidDate: '2026-11-10', autopay: false },
  { id: 'b7', name: 'Netflix', provider: 'Netflix', amount: 186000, dueDay: 28, paid: false, paidDate: null, autopay: false },
  { id: 'b8', name: 'Spotify Keluarga', provider: 'Spotify', amount: 65000, dueDay: 30, paid: false, paidDate: null, autopay: true },
];

// Savings goals.
export const GOALS = [
  { id: 'g1', name: 'Dana Darurat', detail: '6 bulan biaya hidup, di deposito BCA', target: 30000000, saved: 18400000 },
  { id: 'g2', name: 'Liburan ke Bali', detail: 'Tiket, hotel & makan 4 hari untuk bertiga', target: 8000000, saved: 5250000 },
  { id: 'g3', name: 'Laptop Baru Sari', detail: 'Laptop kerja, ganti yang lama dari 2019', target: 12000000, saved: 3600000 },
  { id: 'g4', name: 'Dana Pendidikan Beyinn', detail: 'Tabungan pendidikan jangka panjang', target: 50000000, saved: 21000000 },
];
