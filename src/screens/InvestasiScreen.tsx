import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { AccountSelector, SubHeader } from '../components/BrimoBrand';
import { GOLD_PRICE_HISTORY } from '../data/mockData';
import { Account } from '../types/brimo';
import { formatNumber, formatRupiahSpace } from '../utils/format';

export const InvestasiScreen: React.FC = () => {
  const { user, primaryAccount, goBack, requestPinAndExecute, showToast } = useBrimo();
  const [tab, setTab] = useState<'beli' | 'jual'>('beli');
  const [rawRp, setRawRp] = useState('150000');
  const [sourceAcc, setSourceAcc] = useState<Account>(primaryAccount);

  const amountRp = Number(rawRp.replace(/\D/g, '')) || 0;
  const pricePerGram =
    tab === 'beli' ? user.goldBuyPricePerGram : user.goldSellPricePerGram;
  const gramsCalc = Number((amountRp / pricePerGram).toFixed(4));
  const portfolioValue = Math.round(user.goldGrams * user.goldSellPricePerGram);

  // SVG Chart polyline points
  const minP = Math.min(...GOLD_PRICE_HISTORY.map((g) => g.price)) - 5000;
  const maxP = Math.max(...GOLD_PRICE_HISTORY.map((g) => g.price)) + 5000;
  const points = GOLD_PRICE_HISTORY.map((g, i) => {
    const x = (i / (GOLD_PRICE_HISTORY.length - 1)) * 280 + 10;
    const y = 78 - ((g.price - minP) / (maxP - minP)) * 62;
    return `${x},${y}`;
  }).join(' ');

  const handleSubmit = () => {
    if (amountRp < 10000) {
      showToast('Minimal transaksi Tabungan Emas Rp 10.000', 'error');
      return;
    }
    if (tab === 'jual' && gramsCalc > user.goldGrams) {
      showToast('Saldo gram emas Anda tidak mencukupi', 'error');
      return;
    }

    requestPinAndExecute({
      type: tab === 'beli' ? 'emas_beli' : 'emas_jual',
      direction: tab === 'beli' ? 'debit' : 'credit',
      title: tab === 'beli' ? 'Beli Tabungan Emas' : 'Jual Tabungan Emas',
      subtitle: `Pegadaian BRI • ${gramsCalc.toFixed(4)} gram`,
      recipientName: 'TABUNGAN EMAS PEGADAIAN BRI',
      recipientBank: 'BRI Investasi',
      recipientAccount: 'EMS-034101048291',
      amount: amountRp,
      adminFee: 0,
      accountId: sourceAcc.id,
      category: tab === 'beli' ? 'Investasi' : 'Pemasukan',
      goldDeltaGrams: tab === 'beli' ? gramsCalc : -gramsCalc,
      extraFields: [
        { label: 'Berat Emas', value: `${gramsCalc.toFixed(4)} gram` },
        { label: 'Harga/Gram', value: formatRupiahSpace(pricePerGram) },
      ],
    });
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader title="Investasi Emas" subtitle="Tabungan Emas Pegadaian × BRI" onBack={goBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Portfolio Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#92400E] via-[#B45309] to-[#D97706] p-4.5 text-white shadow-lg relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/15 pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[10.5px] font-bold bg-white/20 px-2.5 py-0.5 rounded-full">
              <Sparkles className="w-3 h-3" /> Portofolio Emas Anda
            </span>
            <span className="text-[11px] font-extrabold bg-[#ECFDF5] text-[#047857] px-2 py-0.5 rounded-full inline-flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +6.4%
            </span>
          </div>
          <p className="text-[28px] font-black tabular-nums mt-2 leading-tight">
            {user.goldGrams.toFixed(4)} <span className="text-[15px] font-bold">gram</span>
          </p>
          <p className="text-[13px] text-white/90 font-semibold tabular-nums mt-0.5">
            Setara {formatRupiahSpace(portfolioValue)}
          </p>
        </div>

        {/* Live Gold Price Chart */}
        <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-[11px] font-bold text-[#667085]">Harga Beli Emas Hari Ini</p>
              <p className="text-[15px] font-extrabold text-[#101828] tabular-nums">
                {formatRupiahSpace(user.goldBuyPricePerGram)} / gr
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-bold text-[#667085]">Harga Jual</p>
              <p className="text-[13.5px] font-bold text-[#059669] tabular-nums">
                {formatRupiahSpace(user.goldSellPricePerGram)} / gr
              </p>
            </div>
          </div>

          <svg viewBox="0 0 300 90" className="w-full h-22 overflow-visible">
            <defs>
              <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={`10,85 ${points} 290,85`} fill="url(#goldFill)" />
            <polyline
              fill="none"
              stroke="#D97706"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
          </svg>
          <div className="flex justify-between text-[10px] text-[#98A2B3] font-medium px-1">
            {GOLD_PRICE_HISTORY.map((g) => (
              <span key={g.day}>{g.day}</span>
            ))}
          </div>
        </div>

        {/* Buy / Sell Box */}
        <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] space-y-3.5">
          <div className="grid grid-cols-2 gap-1.5 bg-[#F2F4F7] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('beli')}
              className={`py-2 rounded-lg text-[12.5px] font-bold transition ${
                tab === 'beli' ? 'bg-[#00529C] text-white shadow-sm' : 'text-[#667085]'
              }`}
            >
              Beli Emas
            </button>
            <button
              type="button"
              onClick={() => setTab('jual')}
              className={`py-2 rounded-lg text-[12.5px] font-bold transition ${
                tab === 'jual' ? 'bg-[#D97706] text-white shadow-sm' : 'text-[#667085]'
              }`}
            >
              Jual Emas
            </button>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#475467] mb-1">
              Nominal ({tab === 'beli' ? 'Pembelian' : 'Penjualan'})
            </label>
            <div className="flex items-baseline gap-2 border-b-2 border-[#00529C] pb-1.5">
              <span className="text-[18px] font-extrabold text-[#00529C]">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={amountRp > 0 ? formatNumber(amountRp) : ''}
                onChange={(e) => setRawRp(e.target.value.replace(/\D/g, ''))}
                className="w-full text-[22px] font-extrabold text-[#101828] tabular-nums focus:outline-none"
              />
            </div>
            <p className="text-[12px] font-bold text-[#B45309] mt-1.5 tabular-nums">
              ≈ {gramsCalc.toFixed(4)} gram emas
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[50000, 150000, 500000, 1000000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setRawRp(String(v))}
                className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold tabular-nums ${
                  amountRp === v ? 'bg-[#00529C] text-white' : 'bg-[#F2F4F7] text-[#344054]'
                }`}
              >
                {formatRupiahSpace(v)}
              </button>
            ))}
          </div>
        </div>

        <AccountSelector
          selectedId={sourceAcc.id}
          onSelect={setSourceAcc}
          label={tab === 'beli' ? 'Sumber Dana' : 'Rekening Pencairan'}
        />
      </div>

      <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleSubmit}
          className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px] shadow-md shadow-[#00529C]/25"
        >
          {tab === 'beli' ? 'Beli Emas' : 'Jual Emas'} • {formatRupiahSpace(amountRp)}
        </motion.button>
      </div>
    </div>
  );
};
