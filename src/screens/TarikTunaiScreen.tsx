import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Banknote, CheckCircle2, Clock, Copy, Store } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { AccountSelector, SubHeader } from '../components/BrimoBrand';
import { Account, Transaction } from '../types/brimo';
import { formatRupiahSpace, generateAccessCode } from '../utils/format';

export const TarikTunaiScreen: React.FC = () => {
  const { primaryAccount, goBack, requestPinAndExecute, setActiveReceipt, showToast } = useBrimo();
  const [mode, setMode] = useState<'tarik' | 'setor'>('tarik');
  const [channel, setChannel] = useState<'ATM BRI' | 'CRM BRI' | 'Indomaret' | 'AgenBRILink'>('ATM BRI');
  const [nominal, setNominal] = useState(200000);
  const [sourceAcc, setSourceAcc] = useState<Account>(primaryAccount);

  // Active Access Code State
  const [accessCode, setAccessCode] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [lastTx, setLastTx] = useState<Transaction | null>(null);

  useEffect(() => {
    if (!accessCode) return;
    const iv = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(iv);
  }, [accessCode]);

  const handleRequestCode = () => {
    const code = generateAccessCode();
    requestPinAndExecute({
      type: mode === 'tarik' ? 'tarik_tunai' : 'setor_tunai',
      direction: mode === 'tarik' ? 'debit' : 'credit',
      title: mode === 'tarik' ? `Tarik Tunai (${channel})` : `Setor Tunai (${channel})`,
      subtitle: `Tanpa Kartu • Kode Akses ${code}`,
      recipientName: channel.toUpperCase(),
      recipientBank: 'Cardless BRI',
      recipientAccount: `KODE-${code}`,
      amount: nominal,
      adminFee: channel === 'Indomaret' ? 4000 : 0,
      accountId: sourceAcc.id,
      category: mode === 'tarik' ? 'Tarik Tunai' : 'Pemasukan',
      extraFields: [
        { label: 'Jalur Transaksi', value: channel },
        { label: 'Kode Akses', value: code },
      ],
      onSuccessCustom: (tx) => {
        setLastTx(tx);
        setAccessCode(code);
        setSecondsLeft(300);
      },
    });
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader title="Setor & Tarik Tunai" subtitle="Transaksi Tanpa Kartu" onBack={goBack} />

      {accessCode ? (
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 flex flex-col justify-between">
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-5 border border-[#EAECF0] bri-shadow-card text-center space-y-4 mt-2"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#E8F3FC] text-[#00529C] flex items-center justify-center mx-auto">
              <Banknote className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#047857]">
                Kode Akses Siap Digunakan
              </span>
              <h2 className="text-[16px] font-extrabold text-[#101828] mt-2">
                {mode === 'tarik' ? 'Tarik Tunai' : 'Setor Tunai'} di {channel}
              </h2>
              <p className="text-[13px] font-bold text-[#00529C] tabular-nums mt-0.5">
                {formatRupiahSpace(nominal)}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F0F7FF] border-2 border-dashed border-[#00529C]/40">
              <p className="text-[11px] font-semibold text-[#667085]">Kode Akses 6 Digit</p>
              <p className="text-[34px] font-black tracking-[0.22em] text-[#00529C] tabular-nums mt-1">
                {accessCode}
              </p>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(accessCode).catch(() => {});
                  showToast('Kode akses disalin', 'success');
                }}
                className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#00529C] bg-white px-3 py-1 rounded-full border border-[#D0D5DD]"
              >
                <Copy className="w-3.5 h-3.5" /> Salin Kode
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#B45309] bg-[#FEF3C7] px-3.5 py-1.5 rounded-full tabular-nums">
              <Clock className="w-4 h-4" /> Berlaku selama {mm}:{ss}
            </div>

            <div className="text-left bg-[#F8FAFC] rounded-xl p-3.5 text-[11.5px] text-[#475467] space-y-1">
              <p className="font-bold text-[#101828]">Cara Menggunakan di {channel}:</p>
              <p>1. Pilih menu "Transaksi Tanpa Kartu" pada layar mesin ATM/CRM BRI.</p>
              <p>2. Masukkan Kode Akses 6 digit di atas dan nomor HP BRImo Anda.</p>
              <p>3. Ambil/masukkan uang tunai sesuai nominal transaksi.</p>
            </div>
          </motion.div>

          <div className="space-y-2.5 pt-4">
            <button
              type="button"
              onClick={() => {
                if (lastTx) {
                  setAccessCode(null);
                  setActiveReceipt(lastTx);
                }
              }}
              className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[14.5px] flex items-center justify-center gap-2 shadow-md"
            >
              <CheckCircle2 className="w-5 h-5" /> Lihat Bukti Transaksi
            </button>
            <button
              type="button"
              onClick={() => setAccessCode(null)}
              className="w-full h-11 rounded-xl bg-white border border-[#D0D5DD] text-[#344054] font-bold text-[13px]"
            >
              Buat Kode Baru
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
            {/* Tarik / Setor Toggle */}
            <div className="grid grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl border border-[#EAECF0]">
              <button
                type="button"
                onClick={() => setMode('tarik')}
                className={`py-2.5 rounded-xl text-[13px] font-bold transition ${
                  mode === 'tarik' ? 'bg-[#00529C] text-white shadow-sm' : 'text-[#667085]'
                }`}
              >
                Tarik Tunai
              </button>
              <button
                type="button"
                onClick={() => setMode('setor')}
                className={`py-2.5 rounded-xl text-[13px] font-bold transition ${
                  mode === 'setor' ? 'bg-[#00529C] text-white shadow-sm' : 'text-[#667085]'
                }`}
              >
                Setor Tunai
              </button>
            </div>

            <AccountSelector
              selectedId={sourceAcc.id}
              onSelect={setSourceAcc}
              label={mode === 'tarik' ? 'Sumber Dana' : 'Rekening Tujuan Setor'}
            />

            {/* Jalur */}
            <div>
              <label className="block text-[12px] font-semibold text-[#475467] mb-2">
                Jalur Transaksi
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(['ATM BRI', 'CRM BRI', 'Indomaret', 'AgenBRILink'] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannel(ch)}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition ${
                      channel === ch
                        ? 'border-[#00529C] bg-[#E8F3FC]/60 ring-1 ring-[#00529C]'
                        : 'border-[#EAECF0] bg-white'
                    }`}
                  >
                    <Store className="w-4.5 h-4.5 text-[#00529C] shrink-0" />
                    <div>
                      <p className="text-[12.5px] font-bold text-[#101828]">{ch}</p>
                      <p className="text-[10px] text-[#667085]">
                        {ch === 'Indomaret' ? 'Admin Rp 4.000' : 'Gratis Admin'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Nominal */}
            <div>
              <label className="block text-[12px] font-semibold text-[#475467] mb-2">
                Pilih Nominal
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[100000, 200000, 300000, 500000, 750000, 1000000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setNominal(v)}
                    className={`py-3 rounded-xl text-[12px] font-bold tabular-nums transition ${
                      nominal === v
                        ? 'bg-[#00529C] text-white shadow-sm'
                        : 'bg-white border border-[#EAECF0] text-[#344054]'
                    }`}
                  >
                    {formatRupiahSpace(v)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={handleRequestCode}
              className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px] shadow-md shadow-[#00529C]/25"
            >
              Lanjutkan • {formatRupiahSpace(nominal)}
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
};
