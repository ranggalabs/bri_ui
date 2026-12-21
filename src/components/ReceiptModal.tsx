import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Share2, Sparkles, X } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { BrimoLogo, StatusBar } from './BrimoBrand';
import { formatDateTimeIndo, formatRupiahSpace } from '../utils/format';

export const ReceiptModal: React.FC = () => {
  const { activeReceipt, setActiveReceipt, goBack, showToast } = useBrimo();
  const [showShareSheet, setShowShareSheet] = useState(false);

  if (!activeReceipt) return null;

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast(`${label} berhasil disalin`, 'success');
  };

  const buildShareSummary = () =>
    [
      `BRImo - BUKTI TRANSAKSI BERHASIL`,
      `Tanggal: ${formatDateTimeIndo(activeReceipt.timestamp)}`,
      `No. Referensi: ${activeReceipt.refNumber}`,
      `Transaksi: ${activeReceipt.title}`,
      `Tujuan: ${activeReceipt.recipientName} (${activeReceipt.recipientBank})`,
      `Nominal: ${formatRupiahSpace(activeReceipt.amount)}`,
      `Biaya Admin: ${formatRupiahSpace(activeReceipt.adminFee)}`,
      `Total: ${formatRupiahSpace(activeReceipt.total)}`,
      activeReceipt.tokenCode ? `Token PLN: ${activeReceipt.tokenCode}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const handleClose = () => {
    setActiveReceipt(null);
    goBack();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.28 }}
        className="absolute inset-0 z-[80] bg-[#F4F6FA] flex flex-col overflow-hidden"
      >
        {/* Top BRI Blue Success Banner */}
        <div className="bri-header-gradient text-white pb-16 relative shrink-0 overflow-hidden">
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute -left-12 bottom-0 w-36 h-36 rounded-full bg-white/6 pointer-events-none" />

          <StatusBar tone="light" />
          <div className="flex items-center justify-between px-4 pt-2 pb-1 relative z-10">
            <BrimoLogo variant="white" size="sm" />
            <button
              type="button"
              onClick={handleClose}
              className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Animated Green Checkmark Circle */}
          <div className="flex flex-col items-center pt-2 relative z-10">
            <div className="relative flex items-center justify-center">
              <motion.span
                initial={{ scale: 0.7, opacity: 0.8 }}
                animate={{ scale: 1.7, opacity: 0 }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
                className="absolute w-14 h-14 rounded-full bg-[#34D399]"
              />
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                className="w-14 h-14 rounded-full bg-[#10B981] border-[3px] border-white shadow-lg flex items-center justify-center relative z-10"
              >
                <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none">
                  <motion.path
                    d="M5 13l4 4L19 7"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.2, duration: 0.45, ease: 'easeOut' }}
                  />
                </svg>
              </motion.div>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="text-[18px] font-extrabold mt-2.5 tracking-tight"
            >
              Transaksi Berhasil
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ delay: 0.32 }}
              className="text-[11.5px] text-white/85 tabular-nums mt-0.5"
            >
              {formatDateTimeIndo(activeReceipt.timestamp)}
            </motion.p>
          </div>
        </div>

        {/* Scrollable Floating Receipt Ticket */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 -mt-12 pb-6 relative z-20">
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.16, type: 'spring', damping: 24, stiffness: 260 }}
            className="bg-white rounded-2xl bri-shadow-card overflow-hidden relative"
          >
            {/* Subtle BRI Watermark */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.03] select-none">
              <span className="text-[76px] font-black tracking-tighter text-[#00529C] -rotate-12">
                BRImo
              </span>
            </div>

            {/* Total Amount Highlight */}
            <div className="px-5 pt-5 pb-4 text-center border-b border-dashed border-[#D0D5DD] relative">
              <div className="w-5 h-5 rounded-full bg-[#F4F6FA] absolute -left-2.5 -bottom-2.5" />
              <div className="w-5 h-5 rounded-full bg-[#F4F6FA] absolute -right-2.5 -bottom-2.5" />
              <p className="text-[11.5px] font-semibold text-[#667085] uppercase tracking-wider">
                {activeReceipt.title}
              </p>
              <p className="text-[26px] font-extrabold text-[#00529C] tabular-nums mt-1">
                {formatRupiahSpace(activeReceipt.total)}
              </p>
              <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-[#ECFDF5] text-[#047857] text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                +{Math.max(10, Math.floor(activeReceipt.amount / 10000))} BRIpoin didapatkan
              </div>
            </div>

            {/* Special PLN Token Display */}
            {activeReceipt.tokenCode && (
              <div className="mx-5 mt-4 p-3.5 rounded-xl bg-[#FFF7ED] border border-[#FDBA74] text-center">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#C2410C]">
                  Nomor Token / Stroom PLN
                </p>
                <p className="text-[16px] font-extrabold text-[#101828] tracking-wider tabular-nums mt-1">
                  {activeReceipt.tokenCode}
                </p>
                <button
                  type="button"
                  onClick={() => copyText(activeReceipt.tokenCode!, 'Kode Token PLN')}
                  className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#00529C] bg-white px-3 py-1 rounded-full border border-[#E4E7EC]"
                >
                  <Copy className="w-3 h-3" /> Salin Token
                </button>
              </div>
            )}

            {/* Receipt Details */}
            <div className="px-5 py-4 space-y-3 text-[12.5px] relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-[#667085]">Nomor Referensi</span>
                <button
                  type="button"
                  onClick={() => copyText(activeReceipt.refNumber, 'Nomor Referensi')}
                  className="font-bold text-[#101828] tabular-nums inline-flex items-center gap-1 hover:text-[#00529C]"
                >
                  {activeReceipt.refNumber}
                  <Copy className="w-3.5 h-3.5 text-[#00529C]" />
                </button>
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="text-[#667085] shrink-0">Sumber Dana</span>
                <div className="text-right">
                  <p className="font-bold text-[#101828]">{activeReceipt.accountName}</p>
                  <p className="text-[11px] text-[#667085] tabular-nums">
                    {activeReceipt.accountNumber}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#F2F4F7] pt-3 space-y-2.5">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[#667085] shrink-0">Tujuan / Penerima</span>
                  <div className="text-right">
                    <p className="font-bold text-[#101828]">{activeReceipt.recipientName}</p>
                    <p className="text-[11px] text-[#667085]">
                      {activeReceipt.recipientBank} • {activeReceipt.recipientAccount}
                    </p>
                  </div>
                </div>

                {activeReceipt.extraFields?.map((field, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-4">
                    <span className="text-[#667085]">{field.label}</span>
                    <span className="font-semibold text-[#101828] text-right">{field.value}</span>
                  </div>
                ))}

                {activeReceipt.note && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-[#667085] shrink-0">Catatan</span>
                    <span className="font-medium text-[#101828] text-right">
                      {activeReceipt.note}
                    </span>
                  </div>
                )}
              </div>

              <div className="border-t border-[#F2F4F7] pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#667085]">Nominal</span>
                  <span className="font-semibold text-[#101828] tabular-nums">
                    {formatRupiahSpace(activeReceipt.amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#667085]">Biaya Admin</span>
                  <span className="font-semibold text-[#101828] tabular-nums">
                    {activeReceipt.adminFee === 0
                      ? 'Gratis (Rp 0)'
                      : formatRupiahSpace(activeReceipt.adminFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#E4E7EC]">
                  <span className="font-bold text-[#101828]">Total Transaksi</span>
                  <span className="font-extrabold text-[#00529C] text-[14.5px] tabular-nums">
                    {formatRupiahSpace(activeReceipt.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#F8FAFC] px-5 py-3 text-center border-t border-[#F2F4F7]">
              <p className="text-[10px] text-[#667085]">
                Resi ini merupakan bukti transaksi sah yang diterbitkan secara elektronik oleh BRImo.
              </p>
            </div>
          </motion.div>
        </div>

        {/* Fixed Bottom Action Bar */}
        <div className="px-4 py-3.5 bg-white border-t border-[#EAECF0] flex items-center gap-3 shrink-0">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => setShowShareSheet(true)}
            className="flex-1 h-11.5 rounded-xl border-2 border-[#00529C] text-[#00529C] font-bold text-[14px] flex items-center justify-center gap-2 hover:bg-[#E8F3FC] transition"
          >
            <Share2 className="w-4 h-4" />
            Bagikan
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleClose}
            className="flex-1 h-11.5 rounded-xl bri-card-gradient text-white font-bold text-[14px] shadow-md shadow-[#00529C]/25 flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" strokeWidth={2.8} />
            OK
          </motion.button>
        </div>

        {/* Share Bottom Sheet */}
        <AnimatePresence>
          {showShareSheet && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-black/50 flex items-end"
              onClick={() => setShowShareSheet(false)}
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
                <h3 className="text-[15px] font-bold text-[#101828] mb-3">Bagikan Bukti Transaksi</h3>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      copyText(buildShareSummary(), 'Struk transaksi');
                      setShowShareSheet(false);
                    }}
                    className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#EAECF0] flex flex-col items-center gap-2 active:scale-95 transition"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#E8F3FC] text-[#00529C] flex items-center justify-center">
                      <Copy className="w-4.5 h-4.5" />
                    </div>
                    <span className="text-[11px] font-semibold text-[#344054]">Salin Teks</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      showToast('Bukti transaksi disimpan ke galeri', 'success');
                      setShowShareSheet(false);
                    }}
                    className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#EAECF0] flex flex-col items-center gap-2 active:scale-95 transition"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center">
                      <Download className="w-4.5 h-4.5" />
                    </div>
                    <span className="text-[11px] font-semibold text-[#344054]">Simpan Resi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({ title: 'Bukti Transaksi BRImo', text: buildShareSummary() }).catch(() => {});
                      } else {
                        copyText(buildShareSummary(), 'Struk untuk WhatsApp');
                      }
                      setShowShareSheet(false);
                    }}
                    className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#EAECF0] flex flex-col items-center gap-2 active:scale-95 transition"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
                      <Share2 className="w-4.5 h-4.5" />
                    </div>
                    <span className="text-[11px] font-semibold text-[#344054]">WhatsApp</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
};
