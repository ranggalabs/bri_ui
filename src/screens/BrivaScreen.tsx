import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, ChevronRight, Loader2, Plus } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { AccountSelector, SubHeader } from '../components/BrimoBrand';
import { Account, SavedBriva } from '../types/brimo';
import { formatNumber, formatRupiahSpace } from '../utils/format';

export const BrivaScreen: React.FC = () => {
  const { primaryAccount, savedBriva, user, goBack, requestPinAndExecute, showToast } = useBrimo();
  const [step, setStep] = useState<'list' | 'input' | 'confirm'>('list');
  const [sourceAcc, setSourceAcc] = useState<Account>(primaryAccount);
  const [brivaNum, setBrivaNum] = useState('');
  const [billInfo, setBillInfo] = useState<SavedBriva | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const selectSaved = (item: SavedBriva) => {
    setBrivaNum(item.number);
    setBillInfo(item);
    setCustomAmount(String(item.amount));
    setStep('confirm');
  };

  const handleInquiry = () => {
    const clean = brivaNum.replace(/\D/g, '');
    if (clean.length < 8) {
      showToast('Masukkan minimal 8 digit nomor BRIVA', 'error');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const matched = savedBriva.find((b) => b.number === clean);
      const resolved: SavedBriva = matched || {
        id: 'custom-briva',
        number: clean,
        merchant: clean.startsWith('80777')
          ? 'Tokopedia'
          : clean.startsWith('128')
          ? 'Shopee'
          : 'Merchant Virtual Account BRI',
        customerName: user.name.toUpperCase(),
        amount: 175000,
        description: `Tagihan BRIVA #${clean.slice(-6)}`,
      };
      setBillInfo(resolved);
      setCustomAmount(String(resolved.amount));
      setLoading(false);
      setStep('confirm');
    }, 450);
  };

  const payAmount = Number(customAmount.replace(/\D/g, '')) || 0;

  const handlePay = () => {
    if (!billInfo) return;
    if (payAmount < 10000) {
      showToast('Minimal pembayaran Rp 10.000', 'error');
      return;
    }
    requestPinAndExecute({
      type: 'briva',
      direction: 'debit',
      title: 'Pembayaran BRIVA',
      subtitle: `${billInfo.merchant} • ${billInfo.number}`,
      recipientName: billInfo.merchant.toUpperCase(),
      recipientBank: 'BRIVA',
      recipientAccount: billInfo.number,
      amount: payAmount,
      adminFee: 0,
      accountId: sourceAcc.id,
      note: billInfo.description,
      category: 'Belanja & QRIS',
      extraFields: [{ label: 'Nama Pelanggan', value: billInfo.customerName }],
    });
  };

  const handleBack = () => {
    if (step === 'confirm') setStep('list');
    else if (step === 'input') setStep('list');
    else goBack();
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader title="BRIVA" subtitle="BRI Virtual Account" onBack={handleBack} />

      {step === 'list' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
            <p className="text-[12px] font-bold text-[#667085]">
              Tagihan Tersimpan & Contoh Cepat
            </p>
            <div className="bg-white rounded-2xl border border-[#EAECF0] divide-y divide-[#F2F4F7] overflow-hidden bri-shadow-soft">
              {savedBriva.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSaved(item)}
                  className="w-full p-3.5 flex items-center justify-between text-left hover:bg-[#F9FAFB] transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#E8F3FC] text-[#00529C] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[#101828] truncate">
                        {item.merchant}
                      </p>
                      <p className="text-[11px] text-[#667085] tabular-nums">{item.number}</p>
                      <p className="text-[11.5px] font-bold text-[#00529C] tabular-nums mt-0.5">
                        {formatRupiahSpace(item.amount)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#98A2B3] shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => {
                setBrivaNum('');
                setStep('input');
              }}
              className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[14.5px] flex items-center justify-center gap-2 shadow-md shadow-[#00529C]/25"
            >
              <Plus className="w-5 h-5" /> Tambah Transaksi Baru
            </motion.button>
          </div>
        </div>
      )}

      {step === 'input' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 p-4 space-y-4">
            <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft">
              <label className="block text-[12px] font-semibold text-[#475467] mb-1.5">
                Nomor BRIVA / Kode Bayar
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={brivaNum}
                onChange={(e) => setBrivaNum(e.target.value.replace(/\D/g, ''))}
                placeholder="Contoh: 80777081288409120"
                className="w-full h-12 px-4 rounded-xl bg-[#F8FAFC] border border-[#D0D5DD] text-[15px] font-bold tabular-nums focus:outline-none focus:border-[#00529C]"
              />
              <p className="text-[11px] text-[#667085] mt-2">
                Masukkan kode BRIVA 8-18 digit untuk mengecek rincian tagihan secara otomatis.
              </p>
            </div>
          </div>
          <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              disabled={loading}
              onClick={handleInquiry}
              className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[14.5px] flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4.5 h-4.5 animate-spin" /> Memeriksa Tagihan...
                </>
              ) : (
                'Lanjutkan'
              )}
            </motion.button>
          </div>
        </div>
      )}

      {step === 'confirm' && billInfo && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
            <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft space-y-3 text-[13px]">
              <div className="flex items-center gap-3 pb-3 border-b border-[#F2F4F7]">
                <div className="w-10 h-10 rounded-xl bg-[#E8F3FC] text-[#00529C] flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[14px] font-extrabold text-[#101828]">{billInfo.merchant}</p>
                  <p className="text-[11.5px] text-[#667085] tabular-nums">{billInfo.number}</p>
                </div>
              </div>

              <div className="flex justify-between">
                <span className="text-[#667085]">Nama Pelanggan</span>
                <span className="font-bold text-[#101828] text-right">{billInfo.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Keterangan</span>
                <span className="font-medium text-[#101828] text-right">
                  {billInfo.description}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Biaya Admin</span>
                <span className="font-bold text-[#059669]">Gratis (Rp 0)</span>
              </div>

              <div className="pt-2 border-t border-dashed border-[#D0D5DD]">
                <label className="block text-[11.5px] font-semibold text-[#667085] mb-1">
                  Total Pembayaran
                </label>
                <div className="flex items-baseline gap-2">
                  <span className="text-[18px] font-extrabold text-[#00529C]">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={payAmount > 0 ? formatNumber(payAmount) : ''}
                    onChange={(e) => setCustomAmount(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-[22px] font-extrabold text-[#00529C] tabular-nums focus:outline-none"
                  />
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
              Bayar {formatRupiahSpace(payAmount)}
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
};
