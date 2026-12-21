import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronDown, Check, Wifi, BatteryCharging, Signal } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBrimo } from '../context/BrimoContext';
import { Account } from '../types/brimo';
import { formatRupiahSpace } from '../utils/format';

export const BrimoLogo: React.FC<{ variant?: 'white' | 'blue'; size?: 'sm' | 'md' | 'lg' }> = ({
  variant = 'white',
  size = 'md',
}) => {
  const isWhite = variant === 'white';
  const dim = size === 'sm' ? 'h-6' : size === 'lg' ? 'h-12' : 'h-8';
  const textSize = size === 'sm' ? 'text-[17px]' : size === 'lg' ? 'text-[34px]' : 'text-[21px]';

  return (
    <div className="inline-flex items-center gap-2 select-none">
      <div
        className={`${dim} aspect-square rounded-[24%] flex items-center justify-center relative overflow-hidden ${
          isWhite ? 'bg-white/15 border-[1.8px] border-white' : 'bg-[#00529C] border-[1.5px] border-[#00529C]'
        }`}
      >
        <span
          className={`font-extrabold tracking-tighter leading-none ${
            size === 'lg' ? 'text-[15px]' : size === 'sm' ? 'text-[8px]' : 'text-[10px]'
          } text-white`}
        >
          BRI
        </span>
        <span
          className={`absolute top-0.5 right-0.5 rounded-full bg-[#F37021] ${
            size === 'lg' ? 'w-2.5 h-2.5' : 'w-1.5 h-1.5'
          }`}
        />
      </div>
      <div className={`font-extrabold tracking-tight leading-none flex items-baseline ${textSize}`}>
        <span className={isWhite ? 'text-white' : 'text-[#00529C]'}>BRI</span>
        <span className={isWhite ? 'text-white/95 font-bold' : 'text-[#1078CA] font-bold'}>mo</span>
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#F37021] ml-0.5 mb-0.5" />
      </div>
    </div>
  );
};

export const QrisWordmark: React.FC<{ light?: boolean; className?: string }> = ({
  light = false,
  className = '',
}) => (
  <span
    className={`inline-flex items-center font-black tracking-tight select-none ${
      light ? 'text-white' : 'text-[#101828]'
    } ${className}`}
  >
    <span>QR</span>
    <span className={light ? 'text-[#FDBA74]' : 'text-[#E11D48]'}>IS</span>
  </span>
);

export const StatusBar: React.FC<{ tone?: 'light' | 'dark' }> = ({ tone = 'light' }) => {
  const [timeStr, setTimeStr] = useState(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });

  useEffect(() => {
    const iv = setInterval(() => {
      const d = new Date();
      setTimeStr(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
    }, 15000);
    return () => clearInterval(iv);
  }, []);

  const color = tone === 'light' ? 'text-white' : 'text-[#101828]';

  return (
    <div
      className={`hidden sm:flex items-center justify-between px-6 pt-2.5 pb-1.5 text-[12px] font-semibold tracking-tight select-none shrink-0 z-30 ${color}`}
    >
      <span className="tabular-nums">{timeStr}</span>
      <div className="flex items-center gap-1.5 opacity-95">
        <Signal className="w-3.5 h-3.5" strokeWidth={2.5} />
        <span className="text-[10px] font-bold">5G</span>
        <Wifi className="w-3.5 h-3.5" strokeWidth={2.4} />
        <div className="flex items-center gap-0.5">
          <span className="text-[10px] tabular-nums">92%</span>
          <BatteryCharging className="w-4 h-4" strokeWidth={2.2} />
        </div>
      </div>
    </div>
  );
};

export const SubHeader: React.FC<{
  title: string;
  onBack: () => void;
  rightElement?: React.ReactNode;
  subtitle?: string;
}> = ({ title, onBack, rightElement, subtitle }) => {
  return (
    <div className="bri-header-gradient text-white shrink-0 relative overflow-hidden">
      <div className="absolute -right-8 -top-10 w-36 h-36 rounded-full bg-white/8 pointer-events-none" />
      <StatusBar tone="light" />
      <div className="flex items-center justify-between px-3 py-3 sm:py-2.5 relative z-10">
        <button
          onClick={onBack}
          aria-label="Kembali"
          className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-90 transition"
        >
          <ChevronLeft className="w-6 h-6" strokeWidth={2.4} />
        </button>
        <div className="text-center flex-1 px-2">
          <h1 className="text-[16px] font-bold tracking-tight leading-tight">{title}</h1>
          {subtitle && <p className="text-[11px] text-white/80 font-medium mt-0.5">{subtitle}</p>}
        </div>
        <div className="w-9 flex items-center justify-end">{rightElement}</div>
      </div>
    </div>
  );
};

export const AccountSelector: React.FC<{
  selectedId: string;
  onSelect: (account: Account) => void;
  label?: string;
}> = ({ selectedId, onSelect, label = 'Sumber Dana' }) => {
  const { accounts } = useBrimo();
  const [open, setOpen] = useState(false);
  const selected = accounts.find((a) => a.id === selectedId) || accounts[0];

  return (
    <div>
      <label className="block text-[12px] font-semibold text-[#475467] mb-1.5">{label}</label>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full bg-white border border-[#E4E7EC] rounded-2xl p-3.5 flex items-center justify-between text-left hover:border-[#00529C]/40 active:scale-[0.99] transition bri-shadow-soft"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bri-card-gradient flex items-center justify-center text-white font-extrabold text-[11px] shrink-0">
            BRI
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-[#101828] truncate">{selected.name}</p>
            <p className="text-[11px] text-[#667085] tabular-nums">{selected.formattedNumber}</p>
            <p className="text-[12px] font-bold text-[#00529C] tabular-nums mt-0.5">
              {formatRupiahSpace(selected.balance)}
            </p>
          </div>
        </div>
        <ChevronDown className="w-5 h-5 text-[#667085] shrink-0" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end justify-center"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-3xl p-5 pb-7 max-h-[70%] overflow-y-auto"
            >
              <div className="w-10 h-1 bg-[#D0D5DD] rounded-full mx-auto mb-4" />
              <h3 className="text-[15px] font-bold text-[#101828] mb-3">Pilih Sumber Rekening</h3>
              <div className="space-y-2.5">
                {accounts.map((acc) => {
                  const isSel = acc.id === selected.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        onSelect(acc);
                        setOpen(false);
                      }}
                      className={`w-full p-3.5 rounded-2xl border flex items-center justify-between text-left transition active:scale-[0.99] ${
                        isSel
                          ? 'border-[#00529C] bg-[#E8F3FC]/60'
                          : 'border-[#EAECF0] bg-white hover:bg-[#F9FAFB]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-bold text-[#101828]">{acc.name}</p>
                          {acc.isPrimary && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00529C] text-white">
                              Utama
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#667085] tabular-nums mt-0.5">
                          {acc.formattedNumber}
                        </p>
                        <p className="text-[13px] font-bold text-[#00529C] tabular-nums mt-1">
                          {formatRupiahSpace(acc.balance)}
                        </p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          isSel ? 'bg-[#00529C] text-white' : 'border border-[#D0D5DD]'
                        }`}
                      >
                        {isSel && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ToastOverlay: React.FC = () => {
  const { toasts } = useBrimo();
  return (
    <div className="pointer-events-none absolute top-12 left-0 right-0 z-[90] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className={`px-4 py-2.5 rounded-full text-[12px] font-semibold shadow-lg backdrop-blur-md flex items-center gap-2 max-w-[92%] ${
              t.variant === 'success'
                ? 'bg-[#065F46]/95 text-white'
                : t.variant === 'error'
                ? 'bg-[#B91C1C]/95 text-white'
                : 'bg-[#101828]/92 text-white'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                t.variant === 'success'
                  ? 'bg-[#34D399]'
                  : t.variant === 'error'
                  ? 'bg-[#FCA5A5]'
                  : 'bg-[#38BDF8]'
              }`}
            />
            <span className="truncate">{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
