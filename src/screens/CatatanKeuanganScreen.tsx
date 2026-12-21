import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { SubHeader } from '../components/BrimoBrand';
import { formatRupiahSpace } from '../utils/format';

const CAT_COLORS: Record<string, string> = {
  Transfer: '#00529C',
  'Belanja & QRIS': '#F37021',
  Tagihan: '#D97706',
  'Top Up': '#0284C7',
  Investasi: '#059669',
  'Tarik Tunai': '#7C3AED',
  Lifestyle: '#DB2777',
};

export const CatatanKeuanganScreen: React.FC = () => {
  const { transactions, goBack } = useBrimo();

  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCategory: Record<string, number> = {};

    transactions.forEach((tx) => {
      if (tx.direction === 'credit') {
        income += tx.amount;
      } else {
        expense += tx.total;
        byCategory[tx.category] = (byCategory[tx.category] || 0) + tx.total;
      }
    });

    const categories = Object.entries(byCategory)
      .map(([name, value]) => ({
        name,
        value,
        pct: expense > 0 ? Math.round((value / expense) * 100) : 0,
        color: CAT_COLORS[name] || '#64748B',
      }))
      .sort((a, b) => b.value - a.value);

    return { income, expense, diff: income - expense, categories };
  }, [transactions]);

  // SVG Donut segments
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader title="Catatan Keuangan" subtitle="Periode Desember 2026" onBack={goBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Income & Expense Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-3.5 border border-[#EAECF0] bri-shadow-soft">
            <div className="flex items-center gap-1.5 text-[#059669]">
              <ArrowDownLeft className="w-4 h-4" strokeWidth={2.5} />
              <span className="text-[11.5px] font-bold">Pemasukan</span>
            </div>
            <p className="text-[15px] font-extrabold text-[#101828] tabular-nums mt-1">
              {formatRupiahSpace(stats.income)}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-3.5 border border-[#EAECF0] bri-shadow-soft">
            <div className="flex items-center gap-1.5 text-[#DC2626]">
              <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
              <span className="text-[11.5px] font-bold">Pengeluaran</span>
            </div>
            <p className="text-[15px] font-extrabold text-[#101828] tabular-nums mt-1">
              {formatRupiahSpace(stats.expense)}
            </p>
          </div>
        </div>

        {/* Selisih Card */}
        <div className="rounded-2xl bri-card-gradient p-4 text-white flex items-center justify-between shadow-md">
          <div>
            <p className="text-[11.5px] text-white/80 font-medium">Selisih Arus Kas Bulan Ini</p>
            <p className="text-[20px] font-extrabold tabular-nums mt-0.5">
              {stats.diff >= 0 ? '+' : ''}
              {formatRupiahSpace(stats.diff)}
            </p>
          </div>
          <span className="text-[11px] font-extrabold bg-white/20 px-3 py-1 rounded-full">
            {stats.diff >= 0 ? 'Surplus Sehat' : 'Defisit'}
          </span>
        </div>

        {/* Donut Chart + Category Breakdown */}
        <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft">
          <h3 className="text-[14px] font-extrabold text-[#101828] mb-3">
            Rincian Pengeluaran per Kategori
          </h3>

          <div className="flex items-center justify-center my-3 relative">
            <svg width="144" height="144" viewBox="0 0 144 144" className="-rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                fill="none"
                stroke="#F2F4F7"
                strokeWidth="18"
              />
              {stats.categories.map((cat) => {
                const dash = (cat.value / (stats.expense || 1)) * circumference;
                const offset = -cumulative;
                cumulative += dash;
                return (
                  <motion.circle
                    key={cat.name}
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke={cat.color}
                    strokeWidth="18"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeDashoffset={offset}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                  />
                );
              })}
            </svg>
            <div className="absolute text-center">
              <p className="text-[10px] font-semibold text-[#667085]">Total Keluar</p>
              <p className="text-[12.5px] font-extrabold text-[#101828] tabular-nums">
                {formatRupiahSpace(stats.expense)}
              </p>
            </div>
          </div>

          <div className="space-y-3 mt-4">
            {stats.categories.map((cat) => (
              <div key={cat.name} className="space-y-1">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="flex items-center gap-2 font-bold text-[#344054]">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.name}
                  </span>
                  <span className="font-extrabold text-[#101828] tabular-nums">
                    {formatRupiahSpace(cat.value)}{' '}
                    <span className="text-[11px] font-semibold text-[#667085]">({cat.pct}%)</span>
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#F2F4F7] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${cat.pct}%` }}
                    transition={{ duration: 0.6 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
