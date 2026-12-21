import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Banknote,
  Bell,
  Building2,
  ChevronRight,
  Coins,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Grid2x2,
  Headphones,
  Receipt,
  RefreshCw,
  Search,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { BrimoLogo, StatusBar } from '../components/BrimoBrand';
import { PROMO_BANNERS } from '../data/mockData';
import { formatRupiahSpace, getGreeting } from '../utils/format';
import { SubScreen } from '../types/brimo';

const SEARCHABLE_FEATURES: Array<{
  name: string;
  keywords: string;
  screen: SubScreen;
  category: string;
}> = [
  { name: 'Transfer Bank & BI-FAST', keywords: 'transfer kirim uang bca mandiri bni bri bifast', screen: 'transfer', category: 'Transaksi' },
  { name: 'BRIVA (Virtual Account)', keywords: 'briva virtual account tokopedia shopee ukt', screen: 'briva', category: 'Pembayaran' },
  { name: 'Dompet Digital (E-Wallet)', keywords: 'ewallet dompet digital dana gopay ovo shopeepay linkaja', screen: 'ewallet', category: 'Top Up' },
  { name: 'Pulsa & Paket Data', keywords: 'pulsa data kuota internet telkomsel indosat xl tri', screen: 'pulsa', category: 'Top Up' },
  { name: 'Listrik PLN, PDAM & BPJS', keywords: 'tagihan listrik pln token stroom pdam air bpjs internet indihome', screen: 'tagihan', category: 'Tagihan' },
  { name: 'Setor & Tarik Tunai Tanpa Kartu', keywords: 'tarik tunai setor tunai atm crm indomaret kode akses cardless', screen: 'tarik_tunai', category: 'Tunai' },
  { name: 'BRIZZI (NFC & Top Up)', keywords: 'brizzi tol flazz emoney nfc kartu', screen: 'brizzi', category: 'Uang Elektronik' },
  { name: 'Investasi Tabungan Emas', keywords: 'emas investasi pegadaian reksadana sbn saham', screen: 'investasi', category: 'Investasi' },
  { name: 'Lifestyle, Tiket & Voucher Game', keywords: 'lifestyle tiket pesawat kereta kai voucher game mobile legends donasi', screen: 'lifestyle', category: 'Gaya Hidup' },
  { name: 'Catatan Keuangan', keywords: 'catatan keuangan pfm pemasukan pengeluaran cashflow', screen: 'catatan_keuangan', category: 'Keuangan' },
  { name: 'Semua Rekeningmu & Kartu Debit', keywords: 'rekening britama simpedes kartu debit limit blokir', screen: 'rekeningku', category: 'Rekening' },
  { name: 'Pusat Bantuan Sabrina BRI', keywords: 'bantuan cs sabrina komplain call center 1500017', screen: 'bantuan', category: 'Bantuan' },
];

export const HomeScreen: React.FC = () => {
  const {
    user,
    primaryAccount,
    balanceHidden,
    toggleBalanceHidden,
    openSubScreen,
    unreadCount,
    transactions,
    language,
    showToast,
  } = useBrimo();

  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [activePromo, setActivePromo] = useState<(typeof PROMO_BANNERS)[number] | null>(null);

  const cashflow = useMemo(() => {
    let income = 0;
    let expense = 0;
    transactions.forEach((tx) => {
      if (tx.direction === 'credit') income += tx.amount;
      else expense += tx.total;
    });
    return { income, expense, diff: income - expense };
  }, [transactions]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return SEARCHABLE_FEATURES.filter(
      (f) => f.name.toLowerCase().includes(q) || f.keywords.includes(q)
    );
  }, [searchQuery]);

  const handleRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      showToast(language === 'id' ? 'Saldo & mutasi diperbarui' : 'Balance & history updated', 'info');
    }, 650);
  };

  const quickActions: Array<{
    id: string;
    label: string;
    screen: SubScreen;
    icon: React.ReactNode;
    bg: string;
    color: string;
  }> = [
    {
      id: 'transfer',
      label: 'Transfer',
      screen: 'transfer',
      icon: <ArrowLeftRight className="w-5 h-5" strokeWidth={2.2} />,
      bg: 'bg-[#E8F3FC]',
      color: 'text-[#00529C]',
    },
    {
      id: 'briva',
      label: 'BRIVA',
      screen: 'briva',
      icon: <Building2 className="w-5 h-5" strokeWidth={2.2} />,
      bg: 'bg-[#E0F2FE]',
      color: 'text-[#0284C7]',
    },
    {
      id: 'ewallet',
      label: 'E-Wallet',
      screen: 'ewallet',
      icon: <Wallet className="w-5 h-5" strokeWidth={2.2} />,
      bg: 'bg-[#FFF2EA]',
      color: 'text-[#F37021]',
    },
    {
      id: 'pulsa',
      label: 'Pulsa/Data',
      screen: 'pulsa',
      icon: <Smartphone className="w-5 h-5" strokeWidth={2.2} />,
      bg: 'bg-[#DCFCE7]',
      color: 'text-[#15803D]',
    },
  ];

  const menuGrid: Array<{
    id: string;
    label: string;
    screen: SubScreen;
    icon: React.ReactNode;
    bg: string;
    color: string;
    badge?: string;
  }> = [
    {
      id: 'topup',
      label: 'Top Up',
      screen: 'pulsa',
      icon: <Zap className="w-5 h-5" />,
      bg: 'bg-[#E0F2FE]',
      color: 'text-[#0284C7]',
    },
    {
      id: 'tagihan',
      label: language === 'id' ? 'Tagihan' : 'Bills',
      screen: 'tagihan',
      icon: <Receipt className="w-5 h-5" />,
      bg: 'bg-[#FEF3C7]',
      color: 'text-[#D97706]',
    },
    {
      id: 'tariktunai',
      label: 'Setor & Tarik',
      screen: 'tarik_tunai',
      icon: <Banknote className="w-5 h-5" />,
      bg: 'bg-[#DCFCE7]',
      color: 'text-[#15803D]',
    },
    {
      id: 'lifestyle',
      label: 'Lifestyle',
      screen: 'lifestyle',
      icon: <ShoppingBag className="w-5 h-5" />,
      bg: 'bg-[#FCE7F3]',
      color: 'text-[#DB2777]',
    },
    {
      id: 'dompet',
      label: 'Dompet Digital',
      screen: 'ewallet',
      icon: <Wallet className="w-5 h-5" />,
      bg: 'bg-[#FFF2EA]',
      color: 'text-[#F37021]',
    },
    {
      id: 'brizzi',
      label: 'BRIZZI',
      screen: 'brizzi',
      icon: <CreditCard className="w-5 h-5" />,
      bg: 'bg-[#E8F3FC]',
      color: 'text-[#00529C]',
      badge: 'NFC',
    },
    {
      id: 'investasi',
      label: language === 'id' ? 'Investasi' : 'Invest',
      screen: 'investasi',
      icon: <TrendingUp className="w-5 h-5" />,
      bg: 'bg-[#ECFDF5]',
      color: 'text-[#059669]',
    },
    {
      id: 'lainnya',
      label: language === 'id' ? 'Lainnya' : 'More',
      screen: 'lainnya',
      icon: <Grid2x2 className="w-5 h-5" />,
      bg: 'bg-[#F2F4F7]',
      color: 'text-[#00529C]',
    },
  ];

  const totalFlow = cashflow.income + cashflow.expense || 1;
  const incomePct = Math.round((cashflow.income / totalFlow) * 100);

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* Top Curved Blue Header + Balance Section */}
        <div className="bri-header-gradient text-white pb-14 rounded-b-[28px] relative overflow-hidden">
          <div className="absolute -right-14 -top-12 w-52 h-52 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute -left-16 bottom-4 w-40 h-40 rounded-full bg-white/6 pointer-events-none" />

          <StatusBar tone="light" />

          {/* Greeting Top Bar */}
          <div className="flex items-center justify-between px-4 pt-2.5 pb-3 relative z-10">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrimoLogo variant="white" size="sm" />
              <div className="h-5 w-[1px] bg-white/25" />
              <div className="min-w-0">
                <p className="text-[10.5px] text-white/80 leading-none">{getGreeting(language)}</p>
                <p className="text-[13px] font-bold text-white truncate mt-0.5">
                  {user.shortName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                aria-label="Refresh saldo"
                className="w-8.5 h-8.5 rounded-full bg-white/12 hover:bg-white/20 flex items-center justify-center active:scale-90 transition"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => openSubScreen('notifikasi')}
                aria-label="Notifikasi"
                className="w-8.5 h-8.5 rounded-full bg-white/12 hover:bg-white/20 flex items-center justify-center relative active:scale-90 transition"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F37021] text-white text-[9.5px] font-extrabold flex items-center justify-center border border-[#00529C]">
                    {unreadCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => openSubScreen('bantuan')}
                className="h-8.5 px-2.5 rounded-full bg-white/15 hover:bg-white/22 flex items-center gap-1 text-[11px] font-bold active:scale-95 transition"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>{language === 'id' ? 'Bantuan' : 'Help'}</span>
              </button>
            </div>
          </div>

          {/* Signature BRImo Balance Card */}
          <div className="px-4 pt-1 relative z-10">
            <div className="rounded-2xl bg-white/13 backdrop-blur-md border border-white/20 p-4 relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 w-32 card-shine pointer-events-none" />

              <div className="flex items-center justify-between">
                <span className="text-[11.5px] font-medium text-white/85">
                  {language === 'id' ? 'Saldo Rekening Utama' : 'Primary Account Balance'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(primaryAccount.number).catch(() => {});
                    showToast(`No. Rekening ${primaryAccount.formattedNumber} disalin`, 'success');
                  }}
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold bg-white/15 hover:bg-white/22 px-2 py-0.5 rounded-full text-white/95 active:scale-95 transition"
                >
                  <span className="tabular-nums">{primaryAccount.formattedNumber.slice(-7)}</span>
                  <Copy className="w-2.5 h-2.5" />
                </button>
              </div>

              <div className="flex items-center justify-between mt-1.5">
                <div className="flex items-center gap-2.5">
                  <AnimatePresence mode="wait">
                    {balanceHidden ? (
                      <motion.p
                        key="hidden"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="text-[22px] font-extrabold tracking-widest leading-tight"
                      >
                        Rp ••••••••
                      </motion.p>
                    ) : (
                      <motion.p
                        key="visible"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="text-[22px] font-extrabold tracking-tight tabular-nums leading-tight"
                      >
                        {formatRupiahSpace(primaryAccount.balance, true)}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    type="button"
                    onClick={toggleBalanceHidden}
                    aria-label="Sembunyikan atau tampilkan saldo"
                    className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 transition"
                  >
                    {balanceHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </motion.button>
                </div>
              </div>

              <div className="h-[1px] bg-white/18 my-3" />

              <button
                type="button"
                onClick={() => openSubScreen('rekeningku')}
                className="w-full flex items-center justify-between text-[12px] font-bold text-white group"
              >
                <span className="flex items-center gap-2">
                  <span>{language === 'id' ? 'Semua Rekeningmu' : 'All Your Accounts'}</span>
                  <span className="text-[10px] font-semibold bg-[#F37021] text-white px-2 py-0.5 rounded-full">
                    {primaryAccount.productType}
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* Floating 4 Quick Actions Card */}
        <div className="px-4 -mt-9 relative z-20">
          <div className="bg-white rounded-2xl p-3.5 bri-shadow-card grid grid-cols-4 gap-2">
            {quickActions.map((act) => (
              <motion.button
                key={act.id}
                whileTap={{ scale: 0.91 }}
                type="button"
                onClick={() => openSubScreen(act.screen)}
                className="flex flex-col items-center gap-1.5 py-1 rounded-xl hover:bg-[#F8FAFC] transition"
              >
                <div className={`w-11 h-11 rounded-2xl ${act.bg} ${act.color} flex items-center justify-center`}>
                  {act.icon}
                </div>
                <span className="text-[11px] font-bold text-[#1D2939] leading-tight">
                  {act.label}
                </span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-4 mt-3.5 relative z-20">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#667085] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'id'
                  ? 'Cari fitur (Transfer, PLN, Emas, BRIZZI...)'
                  : 'Search features (Transfer, Bills, Gold...)'
              }
              className="w-full h-10.5 pl-10 pr-9 rounded-xl bg-white border border-[#E4E7EC] text-[12.5px] font-medium text-[#101828] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#00529C] bri-shadow-soft transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 w-6 h-6 rounded-full bg-[#F2F4F7] flex items-center justify-center text-[#667085]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <AnimatePresence>
            {searchQuery.trim() && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-1.5 bg-white rounded-2xl border border-[#EAECF0] bri-shadow-card overflow-hidden"
              >
                {searchResults.length === 0 ? (
                  <p className="p-4 text-center text-[12px] text-[#667085]">
                    Fitur "{searchQuery}" tidak ditemukan
                  </p>
                ) : (
                  searchResults.map((res) => (
                    <button
                      key={res.name}
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        openSubScreen(res.screen);
                      }}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#F8FAFC] border-b border-[#F2F4F7] last:border-0"
                    >
                      <div>
                        <p className="text-[12.5px] font-bold text-[#101828]">{res.name}</p>
                        <p className="text-[10.5px] text-[#667085]">{res.category}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#98A2B3]" />
                    </button>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 8-Icon BRImo Feature Grid */}
        <div className="px-4 mt-4">
          <div className="bg-white rounded-2xl p-4 bri-shadow-soft border border-[#EAECF0]/70">
            <div className="grid grid-cols-4 gap-y-4 gap-x-2">
              {menuGrid.map((item) => (
                <motion.button
                  key={item.id}
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={() => openSubScreen(item.screen)}
                  className="flex flex-col items-center gap-1.5 relative group"
                >
                  <div
                    className={`w-11.5 h-11.5 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center relative transition-transform group-hover:scale-[1.03]`}
                  >
                    {item.icon}
                    {item.badge && (
                      <span className="absolute -top-1.5 -right-1.5 text-[8.5px] font-extrabold px-1.5 py-0.5 rounded-full bg-[#F37021] text-white shadow-sm">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10.5px] font-semibold text-[#344054] text-center leading-tight line-clamp-2">
                    {item.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Catatan Keuangan Widget */}
        <div className="px-4 mt-4">
          <div className="bg-white rounded-2xl p-4 bri-shadow-soft border border-[#EAECF0]/70">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-[14px] font-extrabold text-[#101828]">
                  {language === 'id' ? 'Catatan Keuangan' : 'Financial Notes'}
                </h2>
                <p className="text-[11px] text-[#667085]">Desember 2026</p>
              </div>
              <button
                type="button"
                onClick={() => openSubScreen('catatan_keuangan')}
                className="text-[12px] font-bold text-[#00529C] inline-flex items-center gap-0.5 active:scale-95 transition"
              >
                <span>{language === 'id' ? 'Lihat Detail' : 'Details'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-[#ECFDF5] p-3 border border-[#A7F3D0]/60">
                <div className="flex items-center gap-1.5 text-[#047857]">
                  <ArrowDownLeft className="w-3.5 h-3.5" strokeWidth={2.6} />
                  <span className="text-[11px] font-semibold">Pemasukan</span>
                </div>
                <p className="text-[13.5px] font-extrabold text-[#065F46] tabular-nums mt-1 truncate">
                  {balanceHidden ? 'Rp ••••••' : formatRupiahSpace(cashflow.income)}
                </p>
              </div>

              <div className="rounded-xl bg-[#FEF2F2] p-3 border border-[#FECACA]/60">
                <div className="flex items-center gap-1.5 text-[#B91C1C]">
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.6} />
                  <span className="text-[11px] font-semibold">Pengeluaran</span>
                </div>
                <p className="text-[13.5px] font-extrabold text-[#991B1B] tabular-nums mt-1 truncate">
                  {balanceHidden ? 'Rp ••••••' : formatRupiahSpace(cashflow.expense)}
                </p>
              </div>
            </div>

            {/* Cashflow Ratio Bar */}
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-[#667085] font-medium">Selisih Arus Kas</span>
                <span
                  className={`font-bold tabular-nums ${
                    cashflow.diff >= 0 ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {balanceHidden
                    ? 'Rp ••••••'
                    : `${cashflow.diff >= 0 ? '+' : ''}${formatRupiahSpace(cashflow.diff)}`}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#FEE2E2] overflow-hidden flex">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${incomePct}%` }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-[#10B981] to-[#34D399] rounded-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* BRIpoin Loyalty Strip */}
        <div className="px-4 mt-3.5">
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => openSubScreen('lifestyle')}
            className="w-full bg-gradient-to-r from-[#004A8D] to-[#0E74C6] rounded-2xl p-3.5 text-white flex items-center justify-between shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F37021] flex items-center justify-center shadow">
                <Coins className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="text-[11px] text-white/80 font-medium">BRIpoin FSTVL Anda</p>
                <p className="text-[15px] font-extrabold tabular-nums">
                  {user.briPoin.toLocaleString('id-ID')} Poin
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold bg-white text-[#00529C] px-3 py-1.5 rounded-full">
              Tukar Poin
            </span>
          </motion.button>
        </div>

        {/* Promo & Info Spesial Carousel */}
        <div className="mt-4">
          <div className="flex items-center justify-between px-4 mb-2.5">
            <h2 className="text-[14px] font-extrabold text-[#101828]">
              {language === 'id' ? 'Spesial Untukmu' : 'Special For You'}
            </h2>
            <span className="text-[11px] font-semibold text-[#00529C]">Promo BRI</span>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-1 snap-x snap-mandatory">
            {PROMO_BANNERS.map((promo) => (
              <motion.button
                key={promo.id}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setActivePromo(promo)}
                className={`snap-start shrink-0 w-[278px] rounded-2xl bg-gradient-to-br ${promo.gradient} p-4 text-left text-white relative overflow-hidden shadow-md`}
              >
                <div className="absolute -right-8 -bottom-8 w-28 h-28 rounded-full bg-white/12 pointer-events-none" />
                <span className="inline-flex items-center gap-1 text-[9.5px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm">
                  <Sparkles className="w-3 h-3" />
                  {promo.badge}
                </span>
                <h3 className="text-[14px] font-extrabold leading-snug mt-2 pr-4">
                  {promo.title}
                </h3>
                <p className="text-[11px] text-white/85 mt-1 leading-relaxed line-clamp-2">
                  {promo.subtitle}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Promo Detail Bottom Sheet */}
      <AnimatePresence>
        {activePromo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setActivePromo(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-[28px] overflow-hidden shadow-2xl"
            >
              <div className={`bg-gradient-to-br ${activePromo.gradient} p-5 text-white`}>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-white/20">
                  {activePromo.badge}
                </span>
                <h3 className="text-[18px] font-extrabold mt-2.5 leading-snug">
                  {activePromo.title}
                </h3>
              </div>
              <div className="p-5 pb-7 space-y-3">
                <p className="text-[13px] text-[#344054] leading-relaxed">{activePromo.subtitle}</p>
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#EAECF0] text-[11.5px] text-[#475467]">
                  <strong>Syarat & Ketentuan:</strong> {activePromo.terms}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActivePromo(null);
                    showToast('Promo berhasil diklaim ke akun BRImo Anda!', 'success');
                  }}
                  className="w-full h-11.5 rounded-xl bri-card-gradient text-white font-bold text-[14px]"
                >
                  Klaim & Gunakan Promo
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
