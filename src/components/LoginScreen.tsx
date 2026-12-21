import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  Fingerprint,
  HelpCircle,
  Lock,
  QrCode,
  Smartphone,
  Sparkles,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { BrimoLogo, StatusBar } from './BrimoBrand';
import { BottomTab, SubScreen } from '../types/brimo';
import { getGreeting } from '../utils/format';

export const LoginScreen: React.FC = () => {
  const { user, login, language, setLanguage, showToast } = useBrimo();

  const [showLoginSheet, setShowLoginSheet] = useState(false);
  const [showBiometricSheet, setShowBiometricSheet] = useState(false);
  const [biometricState, setBiometricState] = useState<'idle' | 'scanning' | 'verified'>('idle');
  const [pendingTarget, setPendingTarget] = useState<SubScreen | BottomTab | undefined>(undefined);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  const [username, setUsername] = useState(user.username);
  const [password, setPassword] = useState('brimo123');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');

  const fastMenus: Array<{
    id: string;
    label: string;
    target: SubScreen | BottomTab;
    icon: React.ReactNode;
    bg: string;
    color: string;
  }> = [
    {
      id: 'qris',
      label: 'QRIS',
      target: 'qris',
      icon: <QrCode className="w-5 h-5" />,
      bg: 'bg-[#E8F3FC]',
      color: 'text-[#00529C]',
    },
    {
      id: 'brizzi',
      label: 'BRIZZI',
      target: 'brizzi',
      icon: <CreditCard className="w-5 h-5" />,
      bg: 'bg-[#FFF2EA]',
      color: 'text-[#F37021]',
    },
    {
      id: 'transfer',
      label: 'Transfer',
      target: 'transfer',
      icon: <ArrowLeftRight className="w-5 h-5" />,
      bg: 'bg-[#E0F2FE]',
      color: 'text-[#0284C7]',
    },
    {
      id: 'briva',
      label: 'BRIVA',
      target: 'briva',
      icon: <Building2 className="w-5 h-5" />,
      bg: 'bg-[#EEF2FF]',
      color: 'text-[#4F46E5]',
    },
    {
      id: 'ewallet',
      label: 'E-Wallet',
      target: 'ewallet',
      icon: <Wallet className="w-5 h-5" />,
      bg: 'bg-[#FEF3C7]',
      color: 'text-[#D97706]',
    },
    {
      id: 'pulsa',
      label: 'Pulsa/Data',
      target: 'pulsa',
      icon: <Smartphone className="w-5 h-5" />,
      bg: 'bg-[#DCFCE7]',
      color: 'text-[#15803D]',
    },
  ];

  const triggerBiometric = (target?: SubScreen | BottomTab) => {
    setPendingTarget(target);
    setShowBiometricSheet(true);
    setBiometricState('scanning');
    setTimeout(() => {
      setBiometricState('verified');
      setTimeout(() => {
        setShowBiometricSheet(false);
        setBiometricState('idle');
        login(target);
      }, 480);
    }, 900);
  };

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setLoginError(language === 'id' ? 'Username dan Password wajib diisi' : 'Username and Password required');
      return;
    }
    setLoginError('');
    setShowLoginSheet(false);
    login(pendingTarget);
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] relative overflow-hidden">
      {/* Top Curved BRI Hero */}
      <div className="bri-header-gradient text-white relative shrink-0 pb-10 rounded-b-[34px] overflow-hidden shadow-lg">
        {/* Decorative shapes */}
        <div className="absolute -right-12 -top-10 w-52 h-52 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute right-12 top-24 w-28 h-28 rounded-full bg-[#F37021]/20 blur-xl pointer-events-none" />
        <div className="absolute -left-16 bottom-0 w-44 h-44 rounded-full bg-white/6 pointer-events-none" />

        <StatusBar tone="light" />

        {/* Header Logo + Language Toggle */}
        <div className="flex items-center justify-between px-5 pt-3 pb-4 relative z-10">
          <BrimoLogo variant="white" size="md" />
          <div className="flex items-center gap-1 bg-white/15 p-0.5 rounded-full backdrop-blur-sm border border-white/15">
            <button
              type="button"
              onClick={() => setLanguage('id')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                language === 'id' ? 'bg-white text-[#00529C] shadow-sm' : 'text-white/85'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                language === 'en' ? 'bg-white text-[#00529C] shadow-sm' : 'text-white/85'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Hero Greeting & Visual Card */}
        <div className="px-5 pt-3 pb-2 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <p className="text-[13px] font-medium text-white/80">{getGreeting(language)}</p>
            <h1 className="text-[24px] font-extrabold tracking-tight mt-0.5">
              {language === 'id' ? `Hai, ${user.shortName}!` : `Hi, ${user.shortName}!`}
            </h1>
            <p className="text-[12px] text-white/80 mt-1.5 leading-relaxed max-w-[260px]">
              {language === 'id'
                ? 'Nikmati kemudahan transaksi finansial, QRIS, hingga investasi dalam satu genggaman.'
                : 'Enjoy seamless banking, QRIS payments, and investments in one super app.'}
            </p>
          </motion.div>

          {/* Mini highlight pill */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="mt-5 bg-white/14 backdrop-blur-md border border-white/20 rounded-2xl p-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F37021] flex items-center justify-center shadow-md">
                <Sparkles className="w-4.5 h-4.5 text-white" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-white leading-tight">BRImo FSTVL 2026</p>
                <p className="text-[10.5px] text-white/80">
                  {language === 'id'
                    ? 'Transaksi terus & menangkan hadiah utama!'
                    : 'Keep transacting & win grand prizes!'}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-white text-[#00529C] shrink-0">
              BARU
            </span>
          </motion.div>
        </div>
      </div>

      {/* Middle Scrollable Fast Menu Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-5 pb-4">
        {user.fastMenuEnabled && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.4 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[13.5px] font-bold text-[#101828]">Fast Menu</h2>
              <span className="text-[11px] font-medium text-[#667085]">
                {language === 'id' ? 'Akses cepat transaksi' : 'Quick transaction shortcuts'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {fastMenus.map((item) => (
                <motion.button
                  key={item.id}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    if (user.biometricEnabled) {
                      triggerBiometric(item.target);
                    } else {
                      setPendingTarget(item.target);
                      setShowLoginSheet(true);
                    }
                  }}
                  className="bg-white rounded-2xl p-3 flex flex-col items-center justify-center gap-2 border border-[#EAECF0]/80 bri-shadow-soft hover:border-[#00529C]/30 transition"
                >
                  <div className={`w-11 h-11 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center`}>
                    {item.icon}
                  </div>
                  <span className="text-[11.5px] font-semibold text-[#344054]">{item.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Security & Help Strip */}
        <div className="mt-5 bg-white rounded-2xl p-3.5 border border-[#EAECF0] flex items-center justify-between bri-shadow-soft">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#E8F3FC] text-[#00529C] flex items-center justify-center shrink-0">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[12px] font-bold text-[#101828]">
                {language === 'id' ? 'Butuh Bantuan?' : 'Need Help?'}
              </p>
              <p className="text-[10.5px] text-[#667085]">Contact BRI 1500017 • Sabrina 24/7</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              showToast('Demo Login: ranggaprasetya / brimo123 • PIN: 123456', 'info')
            }
            className="text-[11px] font-bold text-[#00529C] px-2.5 py-1.5 rounded-lg bg-[#E8F3FC] active:scale-95 transition"
          >
            Info Demo
          </button>
        </div>
      </div>

      {/* Bottom Login Dock */}
      <div className="px-5 pt-3 pb-6 bg-white border-t border-[#EAECF0] shrink-0">
        <div className="flex items-center gap-2.5">
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => {
              setPendingTarget(undefined);
              setShowLoginSheet(true);
            }}
            className="flex-1 h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px] shadow-md shadow-[#00529C]/25 flex items-center justify-center gap-2"
          >
            Login
          </motion.button>

          {user.biometricEnabled && (
            <motion.button
              whileTap={{ scale: 0.93 }}
              type="button"
              onClick={() => triggerBiometric(undefined)}
              aria-label="Login dengan Sidik Jari"
              className="w-12 h-12 rounded-xl bg-[#E8F3FC] border border-[#00529C]/25 text-[#00529C] flex items-center justify-center hover:bg-[#D6EBFA] transition"
            >
              <Fingerprint className="w-6 h-6" strokeWidth={2.2} />
            </motion.button>
          )}
        </div>

        <div className="mt-3 flex items-center justify-center gap-1.5 text-[12px]">
          <span className="text-[#667085]">
            {language === 'id' ? 'Belum punya akun BRImo?' : "Don't have a BRImo account?"}
          </span>
          <button
            type="button"
            onClick={() => setShowRegisterModal(true)}
            className="font-bold text-[#00529C] hover:underline"
          >
            {language === 'id' ? 'Daftar Sekarang' : 'Register Now'}
          </button>
        </div>
      </div>

      {/* Manual Login Bottom Sheet */}
      <AnimatePresence>
        {showLoginSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-end"
            onClick={() => setShowLoginSheet(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-[28px] px-5 pt-3 pb-7 shadow-2xl"
            >
              <div className="w-10 h-1 bg-[#D0D5DD] rounded-full mx-auto mb-4" />
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-[18px] font-extrabold text-[#101828]">Login BRImo</h2>
                  <p className="text-[12px] text-[#667085]">
                    {language === 'id'
                      ? 'Masukkan Username & Password akun BRImo Anda'
                      : 'Enter your BRImo Username & Password'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLoginSheet(false)}
                  className="w-8 h-8 rounded-full bg-[#F2F4F7] flex items-center justify-center text-[#667085]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleManualLogin} className="space-y-3.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[#344054] mb-1">
                    Username
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4.5 h-4.5 text-[#667085] absolute left-3.5" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Masukkan Username"
                      className="w-full h-11.5 pl-10 pr-4 rounded-xl border border-[#D0D5DD] text-[14px] font-medium text-[#101828] focus:outline-none focus:border-[#00529C] focus:ring-2 focus:ring-[#00529C]/15 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#344054] mb-1">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-4.5 h-4.5 text-[#667085] absolute left-3.5" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan Password"
                      className="w-full h-11.5 pl-10 pr-11 rounded-xl border border-[#D0D5DD] text-[14px] font-medium text-[#101828] focus:outline-none focus:border-[#00529C] focus:ring-2 focus:ring-[#00529C]/15 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      className="absolute right-3 text-[#667085] p-1"
                    >
                      {showPass ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="text-[12px] font-semibold text-[#DC2626]">{loginError}</p>
                )}

                <div className="flex items-center justify-between pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setUsername(user.username);
                      setPassword('brimo123');
                      showToast('Kredensial demo terisi otomatis', 'info');
                    }}
                    className="text-[12px] font-semibold text-[#00529C]"
                  >
                    Isi Akun Demo
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      showToast('Reset password tersedia di menu Lupa Password (Demo: brimo123)', 'info')
                    }
                    className="text-[12px] font-semibold text-[#00529C]"
                  >
                    {language === 'id' ? 'Lupa Username / Password?' : 'Forgot Password?'}
                  </button>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px] shadow-md shadow-[#00529C]/25 mt-2"
                >
                  Login
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Biometric Scan Bottom Sheet */}
      <AnimatePresence>
        {showBiometricSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex items-end"
            onClick={() => {
              setShowBiometricSheet(false);
              setBiometricState('idle');
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-[28px] px-6 pt-4 pb-8 text-center shadow-2xl"
            >
              <div className="w-10 h-1 bg-[#D0D5DD] rounded-full mx-auto mb-5" />
              <h3 className="text-[16px] font-extrabold text-[#101828]">Login dengan Sidik Jari</h3>
              <p className="text-[12px] text-[#667085] mt-1">
                {biometricState === 'verified'
                  ? 'Verifikasi biometrik berhasil!'
                  : 'Memindai sidik jari untuk masuk ke akun BRImo...'}
              </p>

              <div className="my-7 relative flex items-center justify-center">
                {biometricState === 'scanning' && (
                  <>
                    <span className="absolute w-24 h-24 rounded-full bg-[#1078CA]/25 animate-pulse-ring" />
                    <span
                      className="absolute w-24 h-24 rounded-full bg-[#1078CA]/20 animate-pulse-ring"
                      style={{ animationDelay: '0.6s' }}
                    />
                  </>
                )}
                <motion.div
                  animate={
                    biometricState === 'verified'
                      ? { scale: [1, 1.12, 1], backgroundColor: '#10B981' }
                      : { scale: [1, 1.05, 1] }
                  }
                  transition={{ duration: 0.4 }}
                  className={`w-20 h-20 rounded-full flex items-center justify-center relative z-10 shadow-lg ${
                    biometricState === 'verified'
                      ? 'bg-[#10B981] text-white'
                      : 'bri-card-gradient text-white'
                  }`}
                >
                  {biometricState === 'verified' ? (
                    <CheckCircle2 className="w-10 h-10" strokeWidth={2.5} />
                  ) : (
                    <Fingerprint className="w-10 h-10" strokeWidth={2} />
                  )}
                </motion.div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowBiometricSheet(false);
                  setBiometricState('idle');
                  setShowLoginSheet(true);
                }}
                className="text-[13px] font-bold text-[#00529C]"
              >
                Gunakan Password
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Register Preview Sheet */}
      <AnimatePresence>
        {showRegisterModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setShowRegisterModal(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-[28px] p-5 pb-7"
            >
              <div className="w-10 h-1 bg-[#D0D5DD] rounded-full mx-auto mb-4" />
              <h3 className="text-[16px] font-extrabold text-[#101828]">Buka Rekening & Daftar BRImo</h3>
              <p className="text-[12px] text-[#667085] mt-1 leading-relaxed">
                Dalam mode simulasi tugas ini, akun nasabah <strong>Rangga Prasetya</strong> sudah siap digunakan dengan 3 rekening aktif.
              </p>
              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowRegisterModal(false);
                    login();
                  }}
                  className="w-full h-11.5 rounded-xl bri-card-gradient text-white font-bold text-[14px]"
                >
                  Masuk Langsung ke Akun Demo
                </button>
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="w-full h-11 rounded-xl bg-[#F2F4F7] text-[#344054] font-semibold text-[13px]"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
