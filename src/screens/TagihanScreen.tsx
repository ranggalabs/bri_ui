import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, HeartPulse, Tv, Zap } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { AccountSelector, SubHeader } from '../components/BrimoBrand';
import { Account } from '../types/brimo';
import { formatRupiahSpace } from '../utils/format';

type BillType = 'pln' | 'pdam' | 'bpjs' | 'internet';

export const TagihanScreen: React.FC = () => {
  const { primaryAccount, user, goBack, requestPinAndExecute, showToast } = useBrimo();
  const [billType, setBillType] = useState<BillType>('pln');
  const [plnMode, setPlnMode] = useState<'token' | 'tagihan'>('token');
  const [customerId, setCustomerId] = useState('538410293841');
  const [tokenNominal, setTokenNominal] = useState(100000);
  const [pdamRegion, setPdamRegion] = useState('PAM Jaya DKI Jakarta');
  const [internetProv, setInternetProv] = useState('IndiHome Fiber');
  const [bpjsMonths, setBpjsMonths] = useState(1);
  const [sourceAcc, setSourceAcc] = useState<Account>(primaryAccount);

  const handleSwitchType = (t: BillType) => {
    setBillType(t);
    if (t === 'pln') setCustomerId('538410293841');
    if (t === 'pdam') setCustomerId('100482910');
    if (t === 'bpjs') setCustomerId('8888801429104482');
    if (t === 'internet') setCustomerId('122840192831');
  };

  const billConfig = {
    pln: {
      amount: plnMode === 'token' ? tokenNominal : 342500,
      admin: 3000,
      label: plnMode === 'token' ? 'Token Listrik PLN' : 'Tagihan Listrik PLN',
      recipient: plnMode === 'token' ? `${user.name.toUpperCase()} (1300 VA)` : `PLN PASCABAYAR - ${user.name.toUpperCase()}`,
    },
    pdam: {
      amount: 118500,
      admin: 2500,
      label: `Tagihan PDAM (${pdamRegion})`,
      recipient: pdamRegion.toUpperCase(),
    },
    bpjs: {
      amount: 150000 * bpjsMonths,
      admin: 2500,
      label: `BPJS Kesehatan (${bpjsMonths} Bulan)`,
      recipient: `BPJS KESEHATAN - ${user.name.toUpperCase()}`,
    },
    internet: {
      amount: 385000,
      admin: 2500,
      label: `Internet ${internetProv}`,
      recipient: internetProv.toUpperCase(),
    },
  }[billType];

  const handlePay = () => {
    if (customerId.trim().length < 6) {
      showToast('Masukkan ID Pelanggan minimal 6 digit', 'error');
      return;
    }
    requestPinAndExecute({
      type: billType,
      direction: 'debit',
      title: billConfig.label,
      subtitle: `ID Pel ${customerId}`,
      recipientName: billConfig.recipient,
      recipientBank: billType.toUpperCase(),
      recipientAccount: customerId,
      amount: billConfig.amount,
      adminFee: billConfig.admin,
      accountId: sourceAcc.id,
      category: 'Tagihan',
      generatePlnToken: billType === 'pln' && plnMode === 'token',
      extraFields: [
        { label: 'ID Pelanggan', value: customerId },
        { label: 'Periode', value: 'Desember 2026' },
      ],
    });
  };

  const tabs: Array<{ id: BillType; label: string; icon: React.ReactNode }> = [
    { id: 'pln', label: 'Listrik', icon: <Zap className="w-4 h-4" /> },
    { id: 'pdam', label: 'PDAM', icon: <Droplets className="w-4 h-4" /> },
    { id: 'bpjs', label: 'BPJS', icon: <HeartPulse className="w-4 h-4" /> },
    { id: 'internet', label: 'Internet', icon: <Tv className="w-4 h-4" /> },
  ];

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader title="Tagihan & Pembayaran" onBack={goBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* 4 Category Pills */}
        <div className="grid grid-cols-4 gap-2">
          {tabs.map((t) => {
            const active = billType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSwitchType(t.id)}
                className={`p-2.5 rounded-2xl border flex flex-col items-center gap-1.5 transition ${
                  active
                    ? 'bg-[#00529C] text-white border-[#00529C] shadow-sm'
                    : 'bg-white text-[#475467] border-[#EAECF0]'
                }`}
              >
                {t.icon}
                <span className="text-[11px] font-bold">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Form */}
        <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft space-y-3.5">
          {billType === 'pln' && (
            <div className="grid grid-cols-2 gap-1.5 bg-[#F2F4F7] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setPlnMode('token')}
                className={`py-2 rounded-lg text-[12px] font-bold transition ${
                  plnMode === 'token' ? 'bg-white text-[#00529C] shadow-sm' : 'text-[#667085]'
                }`}
              >
                Token Listrik
              </button>
              <button
                type="button"
                onClick={() => setPlnMode('tagihan')}
                className={`py-2 rounded-lg text-[12px] font-bold transition ${
                  plnMode === 'tagihan' ? 'bg-white text-[#00529C] shadow-sm' : 'text-[#667085]'
                }`}
              >
                Tagihan Listrik
              </button>
            </div>
          )}

          {billType === 'pdam' && (
            <div>
              <label className="block text-[12px] font-semibold text-[#475467] mb-1">
                Wilayah PDAM
              </label>
              <select
                value={pdamRegion}
                onChange={(e) => setPdamRegion(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-[#D0D5DD] text-[13px] font-semibold"
              >
                <option>PAM Jaya DKI Jakarta</option>
                <option>PDAM Tirta Asasta Depok</option>
                <option>PDAM Tirtawening Bandung</option>
                <option>PDAM Surya Sembada Surabaya</option>
              </select>
            </div>
          )}

          {billType === 'internet' && (
            <div>
              <label className="block text-[12px] font-semibold text-[#475467] mb-1">
                Penyedia Layanan
              </label>
              <select
                value={internetProv}
                onChange={(e) => setInternetProv(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-[#D0D5DD] text-[13px] font-semibold"
              >
                <option>IndiHome Fiber</option>
                <option>Biznet Home</option>
                <option>MyRepublic Indonesia</option>
                <option>First Media</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-semibold text-[#475467] mb-1">
              {billType === 'pln'
                ? 'Nomor Meter / ID Pelanggan PLN'
                : billType === 'bpjs'
                ? 'Nomor Virtual Account BPJS'
                : 'Nomor Pelanggan'}
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value.replace(/\D/g, ''))}
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#D0D5DD] text-[14.5px] font-bold tabular-nums focus:outline-none focus:border-[#00529C]"
            />
          </div>

          {billType === 'pln' && plnMode === 'token' && (
            <div>
              <label className="block text-[12px] font-semibold text-[#475467] mb-2">
                Pilih Nominal Token
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[20000, 50000, 100000, 200000, 500000, 1000000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setTokenNominal(v)}
                    className={`py-2.5 rounded-xl text-[12px] font-bold tabular-nums transition ${
                      tokenNominal === v
                        ? 'bg-[#00529C] text-white'
                        : 'bg-[#F2F4F7] text-[#344054]'
                    }`}
                  >
                    {formatRupiahSpace(v)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {billType === 'bpjs' && (
            <div>
              <label className="block text-[12px] font-semibold text-[#475467] mb-1.5">
                Bayar Untuk Berapa Bulan?
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 6].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setBpjsMonths(m)}
                    className={`py-2 rounded-xl text-[12px] font-bold ${
                      bpjsMonths === m
                        ? 'bg-[#00529C] text-white'
                        : 'bg-[#F2F4F7] text-[#344054]'
                    }`}
                  >
                    {m} Bln
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Inquiry Preview Box */}
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#EAECF0] space-y-1.5 text-[12.5px]">
            <div className="flex justify-between">
              <span className="text-[#667085]">Pelanggan</span>
              <span className="font-bold text-[#101828] text-right">{billConfig.recipient}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Nominal</span>
              <span className="font-bold tabular-nums">{formatRupiahSpace(billConfig.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Biaya Admin</span>
              <span className="font-bold tabular-nums">{formatRupiahSpace(billConfig.admin)}</span>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-dashed border-[#D0D5DD]">
              <span className="font-bold text-[#101828]">Total Bayar</span>
              <span className="font-extrabold text-[#00529C] tabular-nums">
                {formatRupiahSpace(billConfig.amount + billConfig.admin)}
              </span>
            </div>
          </div>
        </div>

        <AccountSelector selectedId={sourceAcc.id} onSelect={setSourceAcc} />
      </div>

      <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handlePay}
          className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px] shadow-md shadow-[#00529C]/25"
        >
          Bayar {formatRupiahSpace(billConfig.amount + billConfig.admin)}
        </motion.button>
      </div>
    </div>
  );
};
