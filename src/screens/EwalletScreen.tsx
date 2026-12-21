import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Plus, Wallet } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { AccountSelector, SubHeader } from '../components/BrimoBrand';
import { Account, SavedEwallet } from '../types/brimo';
import { formatNumber, formatRupiahSpace } from '../utils/format';

const PROVIDERS: Array<{
  id: SavedEwallet['provider'];
  color: string;
  bg: string;
  fee: number;
}> = [
  { id: 'DANA', color: '#008CEB', bg: '#E0F2FE', fee: 0 },
  { id: 'GoPay', color: '#00AA13', bg: '#DCFCE7', fee: 1000 },
  { id: 'OVO', color: '#4C3494', bg: '#EDE9FE', fee: 1000 },
  { id: 'ShopeePay', color: '#EE4D2D', bg: '#FFEDD5', fee: 0 },
  { id: 'LinkAja', color: '#E11D48', bg: '#FFE4E6', fee: 0 },
];

export const EwalletScreen: React.FC = () => {
  const { primaryAccount, savedEwallets, user, goBack, requestPinAndExecute, showToast } = useBrimo();
  const [step, setStep] = useState<'list' | 'form'>('list');
  const [provider, setProvider] = useState<SavedEwallet['provider']>('DANA');
  const [phone, setPhone] = useState(user.phone);
  const [customerName, setCustomerName] = useState(user.name);
  const [rawAmount, setRawAmount] = useState('100000');
  const [sourceAcc, setSourceAcc] = useState<Account>(primaryAccount);

  const selectedProv = PROVIDERS.find((p) => p.id === provider) || PROVIDERS[0];
  const amountNum = Number(rawAmount.replace(/\D/g, '')) || 0;

  const openFromSaved = (item: SavedEwallet) => {
    setProvider(item.provider);
    setPhone(item.phone);
    setCustomerName(item.name);
    setRawAmount('100000');
    setStep('form');
  };

  const handleSubmit = () => {
    if (phone.replace(/\D/g, '').length < 9) {
      showToast('Masukkan nomor handphone tujuan yang valid', 'error');
      return;
    }
    if (amountNum < 10000) {
      showToast('Minimal Top Up Dompet Digital Rp 10.000', 'error');
      return;
    }
    requestPinAndExecute({
      type: 'ewallet',
      direction: 'debit',
      title: `Top Up ${provider}`,
      subtitle: `${phone} • ${customerName}`,
      recipientName: `${provider.toUpperCase()} - ${customerName.toUpperCase()}`,
      recipientBank: provider,
      recipientAccount: phone,
      amount: amountNum,
      adminFee: selectedProv.fee,
      accountId: sourceAcc.id,
      category: 'Top Up',
    });
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader
        title="Dompet Digital"
        subtitle="Top Up DANA, GoPay, OVO, ShopeePay"
        onBack={() => (step === 'form' ? setStep('list') : goBack())}
      />

      {step === 'list' ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
            <p className="text-[12px] font-bold text-[#667085]">Daftar Tersimpan</p>
            <div className="bg-white rounded-2xl border border-[#EAECF0] divide-y divide-[#F2F4F7] overflow-hidden bri-shadow-soft">
              {savedEwallets.map((item) => {
                const p = PROVIDERS.find((x) => x.id === item.provider) || PROVIDERS[0];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openFromSaved(item)}
                    className="w-full p-3.5 flex items-center justify-between text-left hover:bg-[#F9FAFB]"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-[11px]"
                        style={{ backgroundColor: p.bg, color: p.color }}
                      >
                        {item.provider.slice(0, 4)}
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-[#101828]">{item.name}</p>
                        <p className="text-[11px] text-[#667085] tabular-nums">
                          {item.provider} • {item.phone}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#98A2B3]" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => {
                setPhone(user.phone);
                setCustomerName(user.name);
                setStep('form');
              }}
              className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[14.5px] flex items-center justify-center gap-2 shadow-md shadow-[#00529C]/25"
            >
              <Plus className="w-5 h-5" /> Top Up Baru
            </motion.button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
            {/* Provider Pills */}
            <div>
              <label className="block text-[12px] font-semibold text-[#475467] mb-2">
                Pilih Dompet Digital
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PROVIDERS.map((p) => {
                  const active = provider === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setProvider(p.id)}
                      className={`p-2.5 rounded-xl border text-center transition ${
                        active
                          ? 'border-[#00529C] bg-[#E8F3FC]/60 ring-1 ring-[#00529C]'
                          : 'border-[#EAECF0] bg-white'
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-lg mx-auto mb-1 flex items-center justify-center"
                        style={{ backgroundColor: p.bg, color: p.color }}
                      >
                        <Wallet className="w-4 h-4" />
                      </div>
                      <p className="text-[11.5px] font-bold text-[#101828]">{p.id}</p>
                      <p className="text-[9.5px] text-[#667085]">
                        {p.fee === 0 ? 'Gratis Admin' : `Admin Rp${p.fee}`}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Phone Number */}
            <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#475467] mb-1">
                  Nomor Handphone Tujuan
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="08xxxxxxxxxx"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#D0D5DD] text-[14.5px] font-bold tabular-nums focus:outline-none focus:border-[#00529C]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#475467] mb-1.5">
                  Nominal Top Up
                </label>
                <div className="flex items-baseline gap-2 border-b-2 border-[#00529C] pb-1.5 mb-3">
                  <span className="text-[18px] font-extrabold text-[#00529C]">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={amountNum > 0 ? formatNumber(amountNum) : ''}
                    onChange={(e) => setRawAmount(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-[22px] font-extrabold text-[#101828] tabular-nums focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[20000, 50000, 100000, 200000, 500000, 1000000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setRawAmount(String(val))}
                      className={`py-2 rounded-xl text-[11.5px] font-bold tabular-nums transition ${
                        amountNum === val
                          ? 'bg-[#00529C] text-white'
                          : 'bg-[#F2F4F7] text-[#344054]'
                      }`}
                    >
                      {formatRupiahSpace(val)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <AccountSelector selectedId={sourceAcc.id} onSelect={setSourceAcc} />
          </div>

          <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={handleSubmit}
              className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px] shadow-md shadow-[#00529C]/25"
            >
              Top Up {formatRupiahSpace(amountNum + selectedProv.fee)}
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
};
