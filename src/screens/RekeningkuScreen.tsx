import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  Sliders,
  Star,
  Unlock,
  Wifi,
} from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { SubHeader } from '../components/BrimoBrand';
import { Account } from '../types/brimo';
import { formatRupiahSpace } from '../utils/format';

export const RekeningkuScreen: React.FC = () => {
  const {
    accounts,
    goBack,
    setPrimaryAccount,
    toggleFreezeCard,
    updateDailyLimit,
    setActiveTab,
    showToast,
  } = useBrimo();

  const [selectedId, setSelectedId] = useState(accounts[0].id);
  const [showCardNumber, setShowCardNumber] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);

  const selected = accounts.find((a) => a.id === selectedId) || accounts[0];
  const totalPortfolio = accounts.reduce((sum, a) => sum + a.balance, 0);
  const [draftLimit, setDraftLimit] = useState(selected.dailyLimit);

  const cardBg = (type: Account['productType']) => {
    if (type === 'Simpedes') return 'bri-card-simpedes';
    if (type === 'BritAma Rencana') return 'bri-card-rencana';
    return 'bri-card-britama';
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader title="Rekeningku" subtitle="Semua Rekening & Kartu Debit" onBack={goBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-8">
        {/* Total Portfolio Banner */}
        <div className="px-4 pt-4">
          <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-[#667085]">
                Total Saldo ({accounts.length} Rekening)
              </p>
              <p className="text-[20px] font-extrabold text-[#00529C] tabular-nums mt-0.5">
                {formatRupiahSpace(totalPortfolio)}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#E8F3FC] text-[#00529C] text-[11px] font-bold">
              Aktif
            </span>
          </div>
        </div>

        {/* Horizontal Interactive Debit Cards */}
        <div className="mt-4">
          <p className="px-4 text-[12px] font-bold text-[#475467] mb-2.5">
            Pilih Kartu & Rekening
          </p>
          <div className="flex gap-3.5 overflow-x-auto no-scrollbar px-4 pb-2 snap-x snap-mandatory">
            {accounts.map((acc) => {
              const isSel = acc.id === selected.id;
              return (
                <motion.button
                  key={acc.id}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => {
                    setSelectedId(acc.id);
                    setDraftLimit(acc.dailyLimit);
                  }}
                  className={`snap-center shrink-0 w-[300px] h-[182px] rounded-2xl p-4.5 text-white text-left relative overflow-hidden transition-all ${cardBg(
                    acc.productType
                  )} ${isSel ? 'ring-3 ring-[#F37021] shadow-xl' : 'opacity-85 shadow-md'}`}
                >
                  <div className="absolute inset-0 card-shine pointer-events-none" />
                  <div className="absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />

                  {acc.isFrozen && (
                    <div className="absolute inset-0 bg-[#101828]/70 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center gap-1.5">
                      <Lock className="w-7 h-7 text-[#FDBA74]" />
                      <span className="text-[12px] font-extrabold tracking-wide uppercase text-white">
                        Kartu Diblokir Sementara
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between relative z-10">
                    <div>
                      <p className="text-[10px] font-semibold text-white/80 uppercase tracking-wider">
                        {acc.cardTier}
                      </p>
                      <p className="text-[13.5px] font-extrabold mt-0.5">{acc.name}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {acc.isPrimary && (
                        <span className="text-[9px] font-extrabold bg-[#F37021] px-2 py-0.5 rounded-full">
                          UTAMA
                        </span>
                      )}
                      <Wifi className="w-4 h-4 rotate-90 opacity-80" />
                    </div>
                  </div>

                  {/* Gold EMV Chip + Card Number */}
                  <div className="mt-4 flex items-center gap-3 relative z-10">
                    <div className="w-9 h-7 rounded-md bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#B45309] border border-white/30 shrink-0" />
                    <p className="text-[14px] font-bold tracking-[0.14em] tabular-nums">
                      {showCardNumber
                        ? acc.cardNumber
                        : `•••• •••• •••• ${acc.cardNumber.slice(-4)}`}
                    </p>
                  </div>

                  <div className="mt-5 flex items-end justify-between relative z-10">
                    <div>
                      <p className="text-[9.5px] text-white/75 uppercase">Saldo Rekening</p>
                      <p className="text-[17px] font-extrabold tabular-nums">
                        {formatRupiahSpace(acc.balance)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-white/75">VALID THRU {acc.cardExpiry}</p>
                      <p className="text-[11px] font-extrabold tracking-wide">
                        {acc.cardNetwork}
                      </p>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Selected Account Details & Controls */}
        <div className="px-4 mt-3 space-y-3">
          <div className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-[#667085] font-medium">Nomor Rekening</p>
                <p className="text-[15px] font-extrabold text-[#101828] tabular-nums mt-0.5">
                  {selected.formattedNumber}
                </p>
                <p className="text-[11px] text-[#667085] mt-0.5">{selected.branch}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(selected.number).catch(() => {});
                  showToast('Nomor rekening berhasil disalin', 'success');
                }}
                className="px-3 py-2 rounded-xl bg-[#E8F3FC] text-[#00529C] text-[12px] font-bold inline-flex items-center gap-1.5 active:scale-95 transition"
              >
                <Copy className="w-3.5 h-3.5" /> Salin
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#F2F4F7]">
              <button
                type="button"
                onClick={() => setShowCardNumber((s) => !s)}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#EAECF0] flex items-center justify-center gap-2 text-[12px] font-bold text-[#344054] active:scale-97 transition"
              >
                {showCardNumber ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showCardNumber ? 'Tutup No. Kartu' : 'Lihat No. Kartu'}
              </button>

              <button
                type="button"
                disabled={selected.isPrimary}
                onClick={() => setPrimaryAccount(selected.id)}
                className={`p-3 rounded-xl flex items-center justify-center gap-2 text-[12px] font-bold transition ${
                  selected.isPrimary
                    ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                    : 'bg-[#E8F3FC] text-[#00529C] active:scale-97'
                }`}
              >
                {selected.isPrimary ? (
                  <>
                    <Check className="w-4 h-4" /> Rekening Utama
                  </>
                ) : (
                  <>
                    <Star className="w-4 h-4" /> Jadikan Utama
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Card Management Controls */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] divide-y divide-[#F2F4F7] overflow-hidden bri-shadow-soft">
            <button
              type="button"
              onClick={() => {
                setDraftLimit(selected.dailyLimit);
                setShowLimitModal(true);
              }}
              className="w-full p-4 flex items-center justify-between hover:bg-[#F9FAFB] transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#E8F3FC] text-[#00529C] flex items-center justify-center">
                  <Sliders className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <p className="text-[13px] font-bold text-[#101828]">Atur Limit Transaksi Harian</p>
                  <p className="text-[11px] text-[#667085] tabular-nums">
                    Saat ini: {formatRupiahSpace(selected.dailyLimit)} / hari
                  </p>
                </div>
              </div>
              <span className="text-[12px] font-bold text-[#00529C]">Ubah</span>
            </button>

            <button
              type="button"
              onClick={() => toggleFreezeCard(selected.id)}
              className="w-full p-4 flex items-center justify-between hover:bg-[#F9FAFB] transition"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    selected.isFrozen
                      ? 'bg-[#ECFDF5] text-[#059669]'
                      : 'bg-[#FEF2F2] text-[#DC2626]'
                  }`}
                >
                  {selected.isFrozen ? (
                    <Unlock className="w-4.5 h-4.5" />
                  ) : (
                    <ShieldAlert className="w-4.5 h-4.5" />
                  )}
                </div>
                <div className="text-left">
                  <p className="text-[13px] font-bold text-[#101828]">
                    {selected.isFrozen ? 'Aktifkan Kembali Kartu Debit' : 'Blokir Kartu Sementara'}
                  </p>
                  <p className="text-[11px] text-[#667085]">
                    {selected.isFrozen
                      ? 'Kartu sedang dibekukan untuk keamanan'
                      : 'Hentikan transaksi fisik kartu sementara'}
                  </p>
                </div>
              </div>
              <span
                className={`text-[11.5px] font-bold px-2.5 py-1 rounded-full ${
                  selected.isFrozen
                    ? 'bg-[#ECFDF5] text-[#059669]'
                    : 'bg-[#FEF2F2] text-[#DC2626]'
                }`}
              >
                {selected.isFrozen ? 'Buka' : 'Blokir'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                goBack();
                setActiveTab('mutasi');
              }}
              className="w-full p-4 text-center text-[13px] font-bold text-[#00529C] hover:bg-[#E8F3FC]/40 transition"
            >
              Lihat Mutasi Rekening Ini →
            </button>
          </div>
        </div>
      </div>

      {/* Limit Slider Sheet */}
      <AnimatePresence>
        {showLimitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setShowLimitModal(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-[26px] p-5 pb-7"
            >
              <div className="w-10 h-1 bg-[#D0D5DD] rounded-full mx-auto mb-4" />
              <h3 className="text-[16px] font-extrabold text-[#101828]">Atur Limit Transaksi</h3>
              <p className="text-[12px] text-[#667085] mt-0.5">{selected.name}</p>

              <div className="my-5 text-center">
                <p className="text-[24px] font-extrabold text-[#00529C] tabular-nums">
                  {formatRupiahSpace(draftLimit)}
                </p>
                <input
                  type="range"
                  min={5000000}
                  max={100000000}
                  step={5000000}
                  value={draftLimit}
                  onChange={(e) => setDraftLimit(Number(e.target.value))}
                  className="w-full mt-4 accent-[#00529C]"
                />
                <div className="flex justify-between text-[11px] text-[#667085] mt-1 tabular-nums">
                  <span>Rp 5 Juta</span>
                  <span>Rp 50 Juta</span>
                  <span>Rp 100 Juta</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  updateDailyLimit(selected.id, draftLimit);
                  setShowLimitModal(false);
                }}
                className="w-full h-11.5 rounded-xl bri-card-gradient text-white font-bold text-[14px]"
              >
                Simpan Limit Harian
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
