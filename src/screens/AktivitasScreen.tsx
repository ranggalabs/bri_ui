import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  QrCode,
  Receipt,
  Search,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { StatusBar } from '../components/BrimoBrand';
import { Transaction, TransactionCategory } from '../types/brimo';
import { formatDateTimeIndo, formatRupiahSpace } from '../utils/format';

function getTxIcon(type: Transaction['type']) {
  switch (type) {
    case 'transfer':
    case 'incoming':
      return { icon: <ArrowLeftRight className="w-4.5 h-4.5" />, bg: 'bg-[#E8F3FC]', color: 'text-[#00529C]' };
    case 'qris':
      return { icon: <QrCode className="w-4.5 h-4.5" />, bg: 'bg-[#FFF1F2]', color: 'text-[#E11D48]' };
    case 'briva':
      return { icon: <Building2 className="w-4.5 h-4.5" />, bg: 'bg-[#EEF2FF]', color: 'text-[#4F46E5]' };
    case 'ewallet':
      return { icon: <Wallet className="w-4.5 h-4.5" />, bg: 'bg-[#FFF2EA]', color: 'text-[#F37021]' };
    case 'pulsa':
    case 'data':
      return { icon: <Smartphone className="w-4.5 h-4.5" />, bg: 'bg-[#DCFCE7]', color: 'text-[#15803D]' };
    case 'pln':
    case 'pdam':
    case 'bpjs':
    case 'internet':
      return { icon: <Receipt className="w-4.5 h-4.5" />, bg: 'bg-[#FEF3C7]', color: 'text-[#D97706]' };
    case 'brizzi':
      return { icon: <CreditCard className="w-4.5 h-4.5" />, bg: 'bg-[#E0F2FE]', color: 'text-[#0284C7]' };
    case 'emas_beli':
    case 'emas_jual':
      return { icon: <TrendingUp className="w-4.5 h-4.5" />, bg: 'bg-[#ECFDF5]', color: 'text-[#059669]' };
    case 'tarik_tunai':
    case 'setor_tunai':
      return { icon: <Banknote className="w-4.5 h-4.5" />, bg: 'bg-[#DCFCE7]', color: 'text-[#15803D]' };
    default:
      return { icon: <ShoppingBag className="w-4.5 h-4.5" />, bg: 'bg-[#FCE7F3]', color: 'text-[#DB2777]' };
  }
}

export const AktivitasScreen: React.FC = () => {
  const { transactions, setActiveReceipt } = useBrimo();
  const [selectedCat, setSelectedCat] = useState<'Semua' | TransactionCategory>('Semua');
  const [query, setQuery] = useState('');

  const categories: Array<'Semua' | TransactionCategory> = [
    'Semua',
    'Transfer',
    'Belanja & QRIS',
    'Top Up',
    'Tagihan',
    'Investasi',
    'Pemasukan',
  ];

  const list = useMemo(() => {
    return transactions.filter((t) => {
      if (selectedCat !== 'Semua' && t.category !== selectedCat) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.recipientName.toLowerCase().includes(q) ||
          t.refNumber.includes(q)
        );
      }
      return true;
    });
  }, [transactions, selectedCat, query]);

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <div className="bri-header-gradient text-white pb-4 shrink-0 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-36 h-36 rounded-full bg-white/8 pointer-events-none" />
        <StatusBar tone="light" />
        <div className="px-4 pt-2.5 pb-1 relative z-10">
          <h1 className="text-[18px] font-extrabold tracking-tight">Aktivitas</h1>
          <p className="text-[11.5px] text-white/80 mt-0.5">
            Ketuk transaksi mana saja untuk melihat Struk Bukti Transaksi
          </p>
        </div>
      </div>

      {/* Search & Category Chips */}
      <div className="px-4 pt-3.5 pb-2 space-y-2.5 shrink-0">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[#667085] absolute left-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari aktivitas atau nomor referensi..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#E4E7EC] text-[12.5px] font-medium focus:outline-none focus:border-[#00529C]"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-[11.5px] font-bold transition ${
                selectedCat === cat
                  ? 'bg-[#00529C] text-white shadow-sm'
                  : 'bg-white text-[#475467] border border-[#E4E7EC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Cards */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 space-y-2.5">
        {list.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-[#EAECF0] mt-2">
            <p className="text-[13px] font-bold text-[#344054]">Tidak ada aktivitas ditemukan</p>
          </div>
        ) : (
          list.map((tx) => {
            const visual = getTxIcon(tx.type);
            return (
              <motion.button
                key={tx.id}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => setActiveReceipt(tx)}
                className="w-full bg-white rounded-2xl p-3.5 border border-[#EAECF0] bri-shadow-soft text-left hover:border-[#00529C]/35 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl ${visual.bg} ${visual.color} flex items-center justify-center shrink-0`}
                    >
                      {visual.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-[#101828] truncate">{tx.title}</p>
                      <p className="text-[11.5px] text-[#667085] truncate">{tx.recipientName}</p>
                      <p className="text-[10.5px] text-[#98A2B3] mt-1 tabular-nums">
                        {formatDateTimeIndo(tx.timestamp)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`text-[13.5px] font-extrabold tabular-nums ${
                        tx.direction === 'credit' ? 'text-[#059669]' : 'text-[#101828]'
                      }`}
                    >
                      {tx.direction === 'credit' ? '+' : '-'}
                      {formatRupiahSpace(tx.direction === 'credit' ? tx.amount : tx.total)}
                    </p>
                    <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857]">
                      <CheckCircle2 className="w-3 h-3" />
                      {tx.status}
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })
        )}
      </div>
    </div>
  );
};
