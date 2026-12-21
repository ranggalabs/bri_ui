import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Smartphone, Wifi } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { AccountSelector, SubHeader } from '../components/BrimoBrand';
import { Account } from '../types/brimo';
import { detectProvider, formatRupiahSpace } from '../utils/format';

const PULSA_OPTIONS = [
  { nominal: 10000, price: 11500 },
  { nominal: 25000, price: 26500 },
  { nominal: 50000, price: 51500 },
  { nominal: 100000, price: 101500 },
  { nominal: 150000, price: 151500 },
  { nominal: 200000, price: 201500 },
];

const DATA_OPTIONS = [
  { id: 'd1', name: 'Internet Sakti 12 GB', validity: '30 Hari • 5G Ready', price: 45000 },
  { id: 'd2', name: 'Combo Super 28 GB', validity: '30 Hari • Unlimited Chat', price: 78000 },
  { id: 'd3', name: 'Freedom Max 50 GB', validity: '30 Hari • Kuota Utama', price: 110000 },
  { id: 'd4', name: 'Kuota Harian 5 GB', validity: '3 Hari • Semua Jaringan', price: 18000 },
];

export const PulsaScreen: React.FC = () => {
  const { user, primaryAccount, goBack, requestPinAndExecute, showToast } = useBrimo();
  const [tab, setTab] = useState<'pulsa' | 'data'>('pulsa');
  const [phone, setPhone] = useState(user.phone);
  const [selectedPulsa, setSelectedPulsa] = useState<number>(50000);
  const [selectedDataId, setSelectedDataId] = useState<string>('d1');
  const [sourceAcc, setSourceAcc] = useState<Account>(primaryAccount);

  const provider = useMemo(() => detectProvider(phone), [phone]);
  const chosenPulsa = PULSA_OPTIONS.find((p) => p.nominal === selectedPulsa) || PULSA_OPTIONS[2];
  const chosenData = DATA_OPTIONS.find((d) => d.id === selectedDataId) || DATA_OPTIONS[0];

  const handleBuy = () => {
    if (phone.replace(/\D/g, '').length < 9) {
      showToast('Masukkan nomor handphone yang valid', 'error');
      return;
    }

    if (tab === 'pulsa') {
      requestPinAndExecute({
        type: 'pulsa',
        direction: 'debit',
        title: `Pulsa ${provider.name} ${chosenPulsa.nominal.toLocaleString('id-ID')}`,
        subtitle: phone,
        recipientName: `${provider.name.toUpperCase()} PRABAYAR`,
        recipientBank: provider.name,
        recipientAccount: phone,
        amount: chosenPulsa.nominal,
        adminFee: chosenPulsa.price - chosenPulsa.nominal,
        accountId: sourceAcc.id,
        category: 'Top Up',
      });
    } else {
      requestPinAndExecute({
        type: 'data',
        direction: 'debit',
        title: `Paket Data ${provider.name}`,
        subtitle: `${chosenData.name} • ${phone}`,
        recipientName: `${provider.name.toUpperCase()} DATA`,
        recipientBank: provider.name,
        recipientAccount: phone,
        amount: chosenData.price,
        adminFee: 1500,
        accountId: sourceAcc.id,
        category: 'Top Up',
        extraFields: [
          { label: 'Nama Paket', value: chosenData.name },
          { label: 'Masa Aktif', value: chosenData.validity },
        ],
      });
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader title="Pulsa & Paket Data" onBack={goBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Phone Number Card */}
        <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[12px] font-semibold text-[#475467]">Nomor Handphone</label>
            <span
              className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: provider.bg, color: provider.color }}
            >
              {provider.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              placeholder="08xxxxxxxxxx"
              className="flex-1 h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#D0D5DD] text-[15px] font-bold tabular-nums focus:outline-none focus:border-[#00529C]"
            />
            <button
              type="button"
              onClick={() => setPhone(user.phone)}
              className="h-11 px-3 rounded-xl bg-[#E8F3FC] text-[#00529C] text-[11.5px] font-bold shrink-0"
            >
              No. Saya
            </button>
          </div>
        </div>

        {/* Segmented Tab */}
        <div className="grid grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl border border-[#EAECF0]">
          <button
            type="button"
            onClick={() => setTab('pulsa')}
            className={`py-2.5 rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'pulsa' ? 'bg-[#00529C] text-white shadow-sm' : 'text-[#667085]'
            }`}
          >
            <Smartphone className="w-4 h-4" /> Pulsa
          </button>
          <button
            type="button"
            onClick={() => setTab('data')}
            className={`py-2.5 rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'data' ? 'bg-[#00529C] text-white shadow-sm' : 'text-[#667085]'
            }`}
          >
            <Wifi className="w-4 h-4" /> Paket Data
          </button>
        </div>

        {/* Options */}
        {tab === 'pulsa' ? (
          <div className="grid grid-cols-2 gap-2.5">
            {PULSA_OPTIONS.map((opt) => {
              const active = selectedPulsa === opt.nominal;
              return (
                <motion.button
                  key={opt.nominal}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => setSelectedPulsa(opt.nominal)}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    active
                      ? 'border-[#00529C] bg-[#E8F3FC]/60 ring-1 ring-[#00529C]'
                      : 'border-[#EAECF0] bg-white'
                  }`}
                >
                  <p className="text-[15px] font-extrabold text-[#101828] tabular-nums">
                    {opt.nominal.toLocaleString('id-ID')}
                  </p>
                  <p className="text-[11.5px] font-semibold text-[#00529C] tabular-nums mt-0.5">
                    Bayar {formatRupiahSpace(opt.price)}
                  </p>
                </motion.button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            {DATA_OPTIONS.map((opt) => {
              const active = selectedDataId === opt.id;
              return (
                <motion.button
                  key={opt.id}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => setSelectedDataId(opt.id)}
                  className={`w-full p-3.5 rounded-2xl border flex items-center justify-between text-left transition ${
                    active
                      ? 'border-[#00529C] bg-[#E8F3FC]/60 ring-1 ring-[#00529C]'
                      : 'border-[#EAECF0] bg-white'
                  }`}
                >
                  <div>
                    <p className="text-[13.5px] font-extrabold text-[#101828]">{opt.name}</p>
                    <p className="text-[11px] text-[#667085] mt-0.5">{opt.validity}</p>
                  </div>
                  <p className="text-[13.5px] font-extrabold text-[#00529C] tabular-nums shrink-0">
                    {formatRupiahSpace(opt.price)}
                  </p>
                </motion.button>
              );
            })}
          </div>
        )}

        <AccountSelector selectedId={sourceAcc.id} onSelect={setSourceAcc} />
      </div>

      <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleBuy}
          className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px] shadow-md shadow-[#00529C]/25"
        >
          Beli Sekarang •{' '}
          {formatRupiahSpace(tab === 'pulsa' ? chosenPulsa.price : chosenData.price + 1500)}
        </motion.button>
      </div>
    </div>
  );
};
