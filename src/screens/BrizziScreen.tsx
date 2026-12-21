import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Nfc, Wifi } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { AccountSelector, SubHeader } from '../components/BrimoBrand';
import { Account } from '../types/brimo';
import { formatRupiahSpace } from '../utils/format';

export const BrizziScreen: React.FC = () => {
  const { user, primaryAccount, goBack, requestPinAndExecute, showToast } = useBrimo();
  const [nfcState, setNfcState] = useState<'idle' | 'scanning' | 'ready'>('ready');
  const [topUpAmount, setTopUpAmount] = useState(50000);
  const [sourceAcc, setSourceAcc] = useState<Account>(primaryAccount);

  const handleScanNfc = () => {
    setNfcState('scanning');
    setTimeout(() => {
      setNfcState('ready');
      showToast(`Kartu BRIZZI terdeteksi! Saldo: ${formatRupiahSpace(user.brizziBalance)}`, 'success');
    }, 1050);
  };

  const handleTopUp = () => {
    requestPinAndExecute({
      type: 'brizzi',
      direction: 'debit',
      title: 'Top Up Saldo BRIZZI',
      subtitle: `Kartu ${user.brizziNumber}`,
      recipientName: 'KARTU BRIZZI BRI',
      recipientBank: 'BRIZZI NFC',
      recipientAccount: user.brizziNumber,
      amount: topUpAmount,
      adminFee: 0,
      accountId: sourceAcc.id,
      category: 'Top Up',
      brizziTopUpAmount: topUpAmount,
      extraFields: [{ label: 'Status Update NFC', value: 'Saldo Berhasil Ditambahkan' }],
    });
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader title="BRIZZI" subtitle="Uang Elektronik Berbasis Kartu & NFC" onBack={goBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Visual BRIZZI Card */}
        <div className="rounded-2xl bri-card-brizzi p-5 text-white relative overflow-hidden shadow-lg">
          <div className="absolute inset-0 card-shine pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full">
                Uang Elektronik BRI
              </span>
              <h2 className="text-[22px] font-black tracking-tight mt-1">BRIZZI</h2>
            </div>
            <Wifi className="w-6 h-6 rotate-90 opacity-90" />
          </div>

          <p className="text-[14px] font-bold tracking-[0.16em] tabular-nums mt-5 relative z-10">
            {user.brizziNumber}
          </p>

          <div className="mt-4 flex items-end justify-between relative z-10">
            <div>
              <p className="text-[10px] text-white/80">Saldo Kartu BRIZZI</p>
              <p className="text-[22px] font-extrabold tabular-nums">
                {formatRupiahSpace(user.brizziBalance)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleScanNfc}
              className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-sm text-[11.5px] font-bold inline-flex items-center gap-1.5 active:scale-95 transition"
            >
              <Nfc className="w-4 h-4" />
              {nfcState === 'scanning' ? 'Memindai...' : 'Cek NFC'}
            </button>
          </div>
        </div>

        {/* NFC Status Indicator */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#EAECF0] flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 shrink-0">
            {nfcState === 'scanning' && (
              <span className="absolute inset-0 rounded-full bg-[#1078CA]/30 animate-pulse-ring" />
            )}
            <div className="w-10 h-10 rounded-full bg-[#E8F3FC] text-[#00529C] flex items-center justify-center relative z-10">
              {nfcState === 'scanning' ? (
                <Nfc className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-[#059669]" />
              )}
            </div>
          </div>
          <div>
            <p className="text-[12.5px] font-bold text-[#101828]">
              {nfcState === 'scanning'
                ? 'Tempelkan kartu BRIZZI di belakang HP...'
                : 'NFC Aktif & Kartu Terhubung'}
            </p>
            <p className="text-[11px] text-[#667085]">
              Saldo otomatis terupdate langsung ke kartu setelah Top Up berhasil.
            </p>
          </div>
        </div>

        {/* Top Up Nominals */}
        <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] space-y-3">
          <label className="block text-[12px] font-bold text-[#475467]">
            Pilih Nominal Top Up BRIZZI
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[20000, 50000, 100000, 200000, 300000, 500000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setTopUpAmount(v)}
                className={`py-2.5 rounded-xl text-[12px] font-bold tabular-nums transition ${
                  topUpAmount === v
                    ? 'bg-[#00529C] text-white shadow-sm'
                    : 'bg-[#F2F4F7] text-[#344054]'
                }`}
              >
                {formatRupiahSpace(v)}
              </button>
            ))}
          </div>
        </div>

        <AccountSelector selectedId={sourceAcc.id} onSelect={setSourceAcc} />
      </div>

      <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleTopUp}
          className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px] shadow-md shadow-[#00529C]/25"
        >
          Top Up BRIZZI {formatRupiahSpace(topUpAmount)}
        </motion.button>
      </div>
    </div>
  );
};
