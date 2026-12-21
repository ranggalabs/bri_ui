import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, Delete, ShieldCheck } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { StatusBar } from './BrimoBrand';
import { formatRupiahSpace } from '../utils/format';

export const PinModal: React.FC = () => {
  const { pendingTx, cancelPin, confirmPinAndCommit, isProcessingTx, user, showToast } = useBrimo();
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [attemptsLeft, setAttemptsLeft] = useState(3);

  useEffect(() => {
    if (pendingTx) {
      setPin('');
      setErrorMsg('');
      setAttemptsLeft(3);
    }
  }, [pendingTx]);

  useEffect(() => {
    if (!pendingTx || isProcessingTx) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Escape') {
        cancelPin();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleDigit = (digit: string) => {
    if (isProcessingTx || pin.length >= 6) return;
    const next = pin + digit;
    setPin(next);
    setErrorMsg('');

    if (next.length === 6) {
      setTimeout(() => {
        const res = confirmPinAndCommit(next);
        if (!res.ok) {
          setShakeKey((k) => k + 1);
          setAttemptsLeft((a) => Math.max(1, a - 1));
          setErrorMsg(res.error || 'PIN Salah');
          setTimeout(() => setPin(''), 320);
        }
      }, 140);
    }
  };

  const handleDelete = () => {
    if (isProcessingTx) return;
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg('');
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'BACK'];

  return (
    <AnimatePresence>
      {pendingTx && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 320 }}
          className="absolute inset-0 z-[70] bri-header-gradient text-white flex flex-col justify-between overflow-hidden select-none"
        >
          {/* Subtle decorative rings */}
          <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-white/8 pointer-events-none" />
          <div className="absolute -left-24 bottom-16 w-60 h-60 rounded-full bg-white/5 pointer-events-none" />

          <div>
            <StatusBar tone="light" />
            <div className="flex items-center justify-between px-3 py-2.5 relative z-10">
              <button
                type="button"
                disabled={isProcessingTx}
                onClick={cancelPin}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-90 transition"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <span className="text-[16px] font-bold">PIN</span>
              <button
                type="button"
                onClick={() => showToast(`PIN BRImo aktif Anda saat ini: ${user.pin}`, 'info')}
                className="text-[11px] font-semibold text-white/85 px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/20"
              >
                Lupa PIN?
              </button>
            </div>
          </div>

          {/* Center PIN Prompt & 6 Dots */}
          <div className="flex flex-col items-center px-6 text-center relative z-10">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center mb-3">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-[19px] font-extrabold tracking-tight">Masukkan PIN BRImo</h2>
            <p className="text-[12px] text-white/80 mt-1">
              Konfirmasi {pendingTx.title} •{' '}
              <strong className="text-white tabular-nums">
                {formatRupiahSpace(pendingTx.amount + pendingTx.adminFee)}
              </strong>
            </p>

            {/* 6 Animated Dots */}
            <motion.div
              key={shakeKey}
              animate={shakeKey > 0 ? { x: [0, -10, 10, -8, 8, -4, 0] } : {}}
              transition={{ duration: 0.42 }}
              className="flex items-center justify-center gap-4 mt-7 mb-3"
            >
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const filled = i < pin.length;
                return (
                  <motion.div
                    key={i}
                    animate={{
                      scale: filled ? [1, 1.32, 1] : 1,
                      backgroundColor: filled ? '#FFFFFF' : 'rgba(255,255,255,0.18)',
                    }}
                    transition={{ duration: 0.22 }}
                    className={`w-4 h-4 rounded-full border-2 ${
                      filled
                        ? 'border-white shadow-[0_0_12px_rgba(255,255,255,0.75)]'
                        : 'border-white/55'
                    }`}
                  />
                );
              })}
            </motion.div>

            <div className="h-6 flex items-center justify-center">
              {errorMsg ? (
                <p className="text-[12px] font-semibold text-[#FCA5A5] bg-red-950/35 px-3 py-0.5 rounded-full">
                  {errorMsg} (Sisa {attemptsLeft}x)
                </p>
              ) : (
                <p className="text-[11px] text-white/65">
                  Demo PIN default: <span className="font-bold text-white/90 tracking-widest">{user.pin}</span>
                </p>
              )}
            </div>
          </div>

          {/* Signature BRImo Circular Blue Keypad */}
          <div className="px-7 pb-8 pt-2 relative z-10">
            <div className="grid grid-cols-3 gap-y-3.5 gap-x-6 max-w-[290px] mx-auto">
              {keys.map((k) => {
                if (k === 'CLEAR') {
                  return (
                    <motion.button
                      key={k}
                      whileTap={{ scale: 0.88 }}
                      type="button"
                      disabled={isProcessingTx}
                      onClick={() => setPin('')}
                      className="h-15 w-15 mx-auto rounded-full flex items-center justify-center text-[13px] font-bold text-white/80 hover:bg-white/12 transition"
                    >
                      Hapus
                    </motion.button>
                  );
                }
                if (k === 'BACK') {
                  return (
                    <motion.button
                      key={k}
                      whileTap={{ scale: 0.88 }}
                      type="button"
                      disabled={isProcessingTx}
                      onClick={handleDelete}
                      aria-label="Hapus digit"
                      className="h-15 w-15 mx-auto rounded-full flex items-center justify-center text-white hover:bg-white/12 transition"
                    >
                      <Delete className="w-6 h-6" />
                    </motion.button>
                  );
                }
                return (
                  <motion.button
                    key={k}
                    whileTap={{ scale: 0.88, backgroundColor: 'rgba(255,255,255,0.34)' }}
                    type="button"
                    disabled={isProcessingTx}
                    onClick={() => handleDigit(k)}
                    className="h-15 w-15 mx-auto rounded-full bg-white/14 border border-white/22 backdrop-blur-sm flex items-center justify-center text-[24px] font-bold text-white tabular-nums shadow-sm hover:bg-white/22 transition"
                  >
                    {k}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Processing Overlay */}
          <AnimatePresence>
            {isProcessingTx && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-30 bg-[#00356B]/85 backdrop-blur-sm flex flex-col items-center justify-center gap-4"
              >
                <div className="relative w-16 h-16">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                    className="w-16 h-16 rounded-full border-4 border-white/20 border-t-[#F37021] border-r-white"
                  />
                  <div className="absolute inset-0 flex items-center justify-center font-extrabold text-[11px] tracking-tight">
                    BRI
                  </div>
                </div>
                <p className="text-[14px] font-bold text-white tracking-wide">
                  Memproses Transaksi...
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
