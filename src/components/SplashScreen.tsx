import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { BrimoLogo } from './BrimoBrand';

export const SplashScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  useEffect(() => {
    const timer = setTimeout(onDone, 1750);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <motion.div
      onClick={onDone}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.42, ease: 'easeInOut' }}
      className="absolute inset-0 z-[100] bri-header-gradient flex flex-col items-center justify-between py-12 px-8 text-white cursor-pointer overflow-hidden select-none"
    >
      {/* Decorative BRI Concentric Waves */}
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1.15, opacity: 0.14 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full border-[32px] border-white pointer-events-none"
      />
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1.05, opacity: 0.08 }}
        transition={{ duration: 1.6, ease: 'easeOut', delay: 0.15 }}
        className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full border-[40px] border-white pointer-events-none"
      />

      <div className="h-6" />

      {/* Center Animated Logo */}
      <div className="flex flex-col items-center relative z-10">
        <motion.div
          initial={{ scale: 0.72, opacity: 0, y: 18 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="relative overflow-hidden rounded-3xl px-5 py-3"
        >
          <BrimoLogo variant="white" size="lg" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12 animate-shimmer pointer-events-none" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.9, y: 0 }}
          transition={{ delay: 0.35, duration: 0.45 }}
          className="text-[13px] font-medium text-white/90 mt-3 tracking-wide text-center"
        >
          Satu Aplikasi Untuk Semua Transaksi
        </motion.p>

        {/* Animated loading bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="mt-7 w-28 h-1 rounded-full bg-white/20 overflow-hidden"
        >
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
            className="h-full w-full bg-gradient-to-r from-[#F37021] via-[#FDBA74] to-white rounded-full"
          />
        </motion.div>
      </div>

      {/* Footer OJK / LPS Regulatory text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.85 }}
        transition={{ delay: 0.45 }}
        className="text-center relative z-10 space-y-1"
      >
        <p className="text-[10px] font-bold tracking-wider uppercase text-white/90">
          PT Bank Rakyat Indonesia (Persero) Tbk
        </p>
        <p className="text-[9.5px] leading-relaxed text-white/70 max-w-[260px] mx-auto">
          Berizin dan diawasi oleh Otoritas Jasa Keuangan (OJK) & Bank Indonesia serta merupakan peserta penjaminan LPS.
        </p>
      </motion.div>
    </motion.div>
  );
};
