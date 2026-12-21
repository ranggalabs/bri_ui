import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Loader2,
  Plus,
  Search,
  Star,
  Zap,
} from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { AccountSelector, SubHeader } from '../components/BrimoBrand';
import { BANK_LIST } from '../data/mockData';
import { Account, SavedRecipient } from '../types/brimo';
import { formatNumber, formatRupiahSpace, lookupDummyRecipientName } from '../utils/format';

type Step = 'list' | 'new' | 'amount' | 'confirm';

export const TransferScreen: React.FC = () => {
  const {
    primaryAccount,
    savedRecipients,
    goBack,
    requestPinAndExecute,
    showToast,
  } = useBrimo();

  const [step, setStep] = useState<Step>('list');
  const [searchList, setSearchList] = useState('');

  // Form states
  const [sourceAcc, setSourceAcc] = useState<Account>(primaryAccount);
  const [selectedBank, setSelectedBank] = useState(BANK_LIST[0]);
  const [showBankSheet, setShowBankSheet] = useState(false);
  const [bankSearch, setBankSearch] = useState('');
  const [method, setMethod] = useState<'SESAMA' | 'BIFAST' | 'ONLINE'>('SESAMA');
  const [accountInput, setAccountInput] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [checkingAccount, setCheckingAccount] = useState(false);

  const [rawAmount, setRawAmount] = useState('');
  const [note, setNote] = useState('');
  const [saveToFavorites, setSaveToFavorites] = useState(true);

  const filteredRecipients = useMemo(() => {
    const q = searchList.trim().toLowerCase();
    if (!q) return savedRecipients;
    return savedRecipients.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.bankName.toLowerCase().includes(q) ||
        r.accountNumber.includes(q)
    );
  }, [savedRecipients, searchList]);

  const filteredBanks = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    if (!q) return BANK_LIST;
    return BANK_LIST.filter(
      (b) => b.name.toLowerCase().includes(q) || b.code.toLowerCase().includes(q)
    );
  }, [bankSearch]);

  const amountNum = Number(rawAmount.replace(/\D/g, '')) || 0;
  const adminFee =
    selectedBank.code === 'BRI' ? 0 : method === 'BIFAST' ? 2500 : 6500;
  const totalAmount = amountNum + adminFee;

  const selectSaved = (rec: SavedRecipient) => {
    const bank = BANK_LIST.find((b) => b.code === rec.bankCode) || BANK_LIST[0];
    setSelectedBank(bank);
    setMethod(bank.code === 'BRI' ? 'SESAMA' : 'BIFAST');
    setAccountInput(rec.accountNumber);
    setRecipientName(rec.name);
    setSaveToFavorites(false);
    setStep('amount');
  };

  const handleBankChange = (bank: (typeof BANK_LIST)[number]) => {
    setSelectedBank(bank);
    setMethod(bank.code === 'BRI' ? 'SESAMA' : 'BIFAST');
    setShowBankSheet(false);
  };

  const handleCheckRecipient = () => {
    const clean = accountInput.replace(/\D/g, '');
    if (clean.length < 6) {
      showToast('Masukkan minimal 6 digit nomor rekening tujuan', 'error');
      return;
    }
    setCheckingAccount(true);
    setTimeout(() => {
      const existing = savedRecipients.find(
        (r) => r.accountNumber === clean && r.bankCode === selectedBank.code
      );
      setRecipientName(existing ? existing.name : lookupDummyRecipientName(clean));
      setCheckingAccount(false);
      setStep('amount');
    }, 420);
  };

  const handleProceedConfirm = () => {
    if (amountNum < 10000) {
      showToast('Minimal nominal transfer Rp 10.000', 'error');
      return;
    }
    if (totalAmount > sourceAcc.balance) {
      showToast('Saldo rekening sumber dana tidak mencukupi', 'error');
      return;
    }
    setStep('confirm');
  };

  const handleConfirmPay = () => {
    requestPinAndExecute({
      type: 'transfer',
      direction: 'debit',
      title:
        selectedBank.code === 'BRI'
          ? 'Transfer Sesama BRI'
          : method === 'BIFAST'
          ? 'Transfer BI-FAST'
          : 'Transfer Antar Bank',
      subtitle: `${recipientName} • ${selectedBank.short}`,
      recipientName,
      recipientBank: selectedBank.name,
      recipientAccount: accountInput,
      amount: amountNum,
      adminFee,
      accountId: sourceAcc.id,
      note: note.trim() || undefined,
      category: 'Transfer',
      extraFields: [
        {
          label: 'Metode Transfer',
          value:
            selectedBank.code === 'BRI'
              ? 'Sesama BRI (Real-time)'
              : method === 'BIFAST'
              ? 'BI-FAST'
              : 'Transfer Online',
        },
      ],
      saveRecipient: saveToFavorites
        ? {
            name: recipientName,
            bankCode: selectedBank.code,
            bankName: selectedBank.name,
            accountNumber: accountInput,
          }
        : undefined,
    });
  };

  const handleBack = () => {
    if (step === 'confirm') setStep('amount');
    else if (step === 'amount') setStep('list');
    else if (step === 'new') setStep('list');
    else goBack();
  };

  const quickNominals = [50000, 100000, 250000, 500000, 1000000];

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden relative">
      <SubHeader
        title={
          step === 'confirm'
            ? 'Konfirmasi Transfer'
            : step === 'new'
            ? 'Tambah Penerima Baru'
            : 'Transfer'
        }
        onBack={handleBack}
      />

      <AnimatePresence mode="wait">
        {/* STEP 1: SAVED LIST */}
        {step === 'list' && (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="p-4 pb-2 space-y-3 shrink-0">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-[#667085] absolute left-3.5" />
                <input
                  type="text"
                  value={searchList}
                  onChange={(e) => setSearchList(e.target.value)}
                  placeholder="Cari nama atau nomor rekening..."
                  className="w-full h-10.5 pl-10 pr-4 rounded-xl bg-white border border-[#E4E7EC] text-[13px] font-medium focus:outline-none focus:border-[#00529C]"
                />
              </div>

              {/* Favorites Horizontal Strip */}
              <div>
                <p className="text-[11.5px] font-bold text-[#667085] mb-2">Favorit</p>
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {savedRecipients.slice(0, 4).map((rec) => {
                    const bank = BANK_LIST.find((b) => b.code === rec.bankCode);
                    return (
                      <motion.button
                        key={rec.id}
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        onClick={() => selectSaved(rec)}
                        className="shrink-0 bg-white border border-[#EAECF0] rounded-2xl px-3 py-2.5 flex items-center gap-2.5 bri-shadow-soft"
                      >
                        <div
                          className="w-8 h-8 rounded-full text-white font-extrabold text-[11px] flex items-center justify-center shrink-0"
                          style={{ backgroundColor: bank?.color || '#00529C' }}
                        >
                          {rec.name.slice(0, 2)}
                        </div>
                        <div className="text-left">
                          <p className="text-[11.5px] font-bold text-[#101828] max-w-[100px] truncate">
                            {rec.name.split(' ')[0]}
                          </p>
                          <p className="text-[10px] text-[#667085]">{bank?.short}</p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Daftar Tersimpan */}
            <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-4">
              <p className="text-[11.5px] font-bold text-[#667085] mb-2">Daftar Tersimpan</p>
              <div className="bg-white rounded-2xl border border-[#EAECF0] divide-y divide-[#F2F4F7] overflow-hidden bri-shadow-soft">
                {filteredRecipients.map((rec) => {
                  const bank = BANK_LIST.find((b) => b.code === rec.bankCode);
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => selectSaved(rec)}
                      className="w-full px-3.5 py-3 flex items-center justify-between hover:bg-[#F9FAFB] active:bg-[#F2F4F7] transition text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-xl text-white font-extrabold text-[11px] flex items-center justify-center shrink-0"
                          style={{ backgroundColor: bank?.color || '#00529C' }}
                        >
                          {bank?.short || 'BRI'}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-[13px] font-bold text-[#101828] truncate">
                              {rec.name}
                            </p>
                            {rec.isFavorite && (
                              <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B] shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-[#667085] tabular-nums">
                            {rec.bankName} • {rec.accountNumber}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#98A2B3] shrink-0" />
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
                  setAccountInput('');
                  setRawAmount('');
                  setNote('');
                  setStep('new');
                }}
                className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[14.5px] shadow-md shadow-[#00529C]/25 flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" strokeWidth={2.5} />
                Tambah Penerima Baru
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: NEW RECIPIENT */}
        {step === 'new' && (
          <motion.div
            key="new"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
              {/* Bank Tujuan */}
              <div>
                <label className="block text-[12px] font-semibold text-[#475467] mb-1.5">
                  Bank Tujuan
                </label>
                <button
                  type="button"
                  onClick={() => setShowBankSheet(true)}
                  className="w-full bg-white border border-[#D0D5DD] rounded-xl p-3.5 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg text-white font-extrabold text-[11px] flex items-center justify-center"
                      style={{ backgroundColor: selectedBank.color }}
                    >
                      {selectedBank.short}
                    </div>
                    <span className="text-[13.5px] font-bold text-[#101828]">
                      {selectedBank.name}
                    </span>
                  </div>
                  <ChevronDown className="w-5 h-5 text-[#667085]" />
                </button>
              </div>

              {/* Metode Transfer (for non-BRI banks) */}
              {selectedBank.code !== 'BRI' && (
                <div>
                  <label className="block text-[12px] font-semibold text-[#475467] mb-1.5">
                    Metode Transfer
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMethod('BIFAST')}
                      className={`p-3 rounded-xl border text-left transition relative ${
                        method === 'BIFAST'
                          ? 'border-[#00529C] bg-[#E8F3FC]/65'
                          : 'border-[#E4E7EC] bg-white'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1 text-[9.5px] font-extrabold bg-[#F37021] text-white px-2 py-0.5 rounded-full mb-1">
                        <Zap className="w-2.5 h-2.5" /> HEMAT
                      </span>
                      <p className="text-[13px] font-extrabold text-[#101828]">BI-FAST</p>
                      <p className="text-[11px] text-[#00529C] font-bold">Biaya Rp 2.500</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMethod('ONLINE')}
                      className={`p-3 rounded-xl border text-left transition ${
                        method === 'ONLINE'
                          ? 'border-[#00529C] bg-[#E8F3FC]/65'
                          : 'border-[#E4E7EC] bg-white'
                      }`}
                    >
                      <span className="inline-block text-[9.5px] font-bold bg-[#F2F4F7] text-[#475467] px-2 py-0.5 rounded-full mb-1">
                        REGULER
                      </span>
                      <p className="text-[13px] font-extrabold text-[#101828]">Transfer Online</p>
                      <p className="text-[11px] text-[#667085] font-semibold">Biaya Rp 6.500</p>
                    </button>
                  </div>
                </div>
              )}

              {/* Nomor Rekening */}
              <div>
                <label className="block text-[12px] font-semibold text-[#475467] mb-1.5">
                  Nomor Rekening / Alias BI-FAST
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={accountInput}
                  onChange={(e) => setAccountInput(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="Contoh: 034101055210501"
                  className="w-full h-12 px-4 rounded-xl bg-white border border-[#D0D5DD] text-[15px] font-bold tabular-nums tracking-wide focus:outline-none focus:border-[#00529C]"
                />
                <p className="text-[11px] text-[#667085] mt-1.5">
                  Masukkan nomor rekening apa saja (minimal 6 digit) — sistem simulasi akan otomatis menampilkan nama pemilik rekening.
                </p>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                disabled={checkingAccount}
                onClick={handleCheckRecipient}
                className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[14.5px] flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {checkingAccount ? (
                  <>
                    <Loader2 className="w-4.5 h-4.5 animate-spin" /> Memeriksa Rekening...
                  </>
                ) : (
                  'Lanjutkan'
                )}
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: INPUT NOMINAL */}
        {step === 'amount' && (
          <motion.div
            key="amount"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
              {/* Recipient Card */}
              <div className="bg-white rounded-2xl p-3.5 border border-[#EAECF0] bri-shadow-soft flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-xl text-white font-extrabold text-[12px] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: selectedBank.color }}
                >
                  {selectedBank.short}
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-extrabold text-[#101828] truncate">
                    {recipientName}
                  </p>
                  <p className="text-[11.5px] text-[#667085] tabular-nums">
                    {selectedBank.name} • {accountInput}
                  </p>
                </div>
              </div>

              {/* Nominal Card */}
              <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft">
                <label className="block text-[12px] font-semibold text-[#475467] mb-2">
                  Nominal Transfer
                </label>
                <div className="flex items-baseline gap-2 border-b-2 border-[#00529C] pb-2">
                  <span className="text-[20px] font-extrabold text-[#00529C]">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={amountNum > 0 ? formatNumber(amountNum) : ''}
                    onChange={(e) => setRawAmount(e.target.value.replace(/\D/g, ''))}
                    placeholder="0"
                    className="w-full text-[26px] font-extrabold text-[#101828] tabular-nums focus:outline-none bg-transparent"
                  />
                </div>

                {/* Quick Chips */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {quickNominals.map((nom) => (
                    <button
                      key={nom}
                      type="button"
                      onClick={() => setRawAmount(String(nom))}
                      className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold tabular-nums transition ${
                        amountNum === nom
                          ? 'bg-[#00529C] text-white'
                          : 'bg-[#F2F4F7] text-[#344054] hover:bg-[#E8F3FC] hover:text-[#00529C]'
                      }`}
                    >
                      {formatRupiahSpace(nom)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sumber Dana */}
              <AccountSelector selectedId={sourceAcc.id} onSelect={setSourceAcc} />

              {/* Catatan & Save toggle */}
              <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] space-y-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#475467] mb-1">
                    Catatan (Opsional)
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Contoh: Bayar makan siang"
                    className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E4E7EC] text-[13px] focus:outline-none focus:border-[#00529C]"
                  />
                </div>

                <label className="flex items-center justify-between pt-1 cursor-pointer">
                  <span className="text-[12.5px] font-semibold text-[#344054]">
                    Simpan ke Daftar Tersimpan
                  </span>
                  <input
                    type="checkbox"
                    checked={saveToFavorites}
                    onChange={(e) => setSaveToFavorites(e.target.checked)}
                    className="w-4.5 h-4.5 accent-[#00529C] rounded"
                  />
                </label>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handleProceedConfirm}
                className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[14.5px] shadow-md shadow-[#00529C]/25"
              >
                Lanjutkan
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* STEP 4: CONFIRMATION */}
        {step === 'confirm' && (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
              <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft space-y-3 text-[13px]">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#667085]">
                  Detail Transaksi
                </p>
                <div className="flex justify-between gap-3">
                  <span className="text-[#667085]">Sumber Dana</span>
                  <div className="text-right">
                    <p className="font-bold text-[#101828]">{sourceAcc.name}</p>
                    <p className="text-[11px] text-[#667085] tabular-nums">
                      {sourceAcc.formattedNumber}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between gap-3 pt-2 border-t border-[#F2F4F7]">
                  <span className="text-[#667085]">Penerima</span>
                  <div className="text-right">
                    <p className="font-bold text-[#101828]">{recipientName}</p>
                    <p className="text-[11px] text-[#667085] tabular-nums">
                      {selectedBank.name} • {accountInput}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between gap-3 pt-2 border-t border-[#F2F4F7]">
                  <span className="text-[#667085]">Metode</span>
                  <span className="font-bold text-[#00529C]">
                    {selectedBank.code === 'BRI'
                      ? 'Sesama BRI'
                      : method === 'BIFAST'
                      ? 'BI-FAST'
                      : 'Transfer Online'}
                  </span>
                </div>

                {note && (
                  <div className="flex justify-between gap-3">
                    <span className="text-[#667085]">Catatan</span>
                    <span className="font-medium text-[#101828]">{note}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-dashed border-[#D0D5DD] space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#667085]">Nominal</span>
                    <span className="font-bold tabular-nums">{formatRupiahSpace(amountNum)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#667085]">Biaya Admin</span>
                    <span className="font-bold tabular-nums">
                      {adminFee === 0 ? 'Gratis (Rp 0)' : formatRupiahSpace(adminFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#F2F4F7] text-[15px]">
                    <span className="font-extrabold text-[#101828]">Total</span>
                    <span className="font-extrabold text-[#00529C] tabular-nums">
                      {formatRupiahSpace(totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-[#EAECF0] shrink-0">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handleConfirmPay}
                className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px] shadow-md shadow-[#00529C]/25"
              >
                Transfer Sekarang
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bank Picker Bottom Sheet */}
      <AnimatePresence>
        {showBankSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setShowBankSheet(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-[28px] p-5 pb-7 max-h-[75%] flex flex-col"
            >
              <div className="w-10 h-1 bg-[#D0D5DD] rounded-full mx-auto mb-3" />
              <h3 className="text-[16px] font-extrabold text-[#101828] mb-3">Pilih Bank Tujuan</h3>
              <div className="relative flex items-center mb-3">
                <Search className="w-4 h-4 text-[#667085] absolute left-3" />
                <input
                  type="text"
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                  placeholder="Cari nama bank..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F8FAFC] border border-[#E4E7EC] text-[13px] focus:outline-none focus:border-[#00529C]"
                />
              </div>
              <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-[#F2F4F7]">
                {filteredBanks.map((b) => (
                  <button
                    key={b.code}
                    type="button"
                    onClick={() => handleBankChange(b)}
                    className="w-full py-3 flex items-center justify-between text-left hover:bg-[#F9FAFB]"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg text-white font-extrabold text-[10px] flex items-center justify-center"
                        style={{ backgroundColor: b.color }}
                      >
                        {b.short}
                      </div>
                      <span className="text-[13px] font-bold text-[#101828]">{b.name}</span>
                    </div>
                    {selectedBank.code === b.code && <Check className="w-4.5 h-4.5 text-[#00529C]" />}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
