import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Fingerprint,
  KeyRound,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { BrimoProvider, useBrimo } from './context/BrimoContext';
import { SplashScreen } from './components/SplashScreen';
import { LoginScreen } from './components/LoginScreen';
import { BottomNav } from './components/BottomNav';
import { PinModal } from './components/PinModal';
import { ReceiptModal } from './components/ReceiptModal';
import { BrimoLogo, ToastOverlay } from './components/BrimoBrand';
import { HomeScreen } from './screens/HomeScreen';
import { MutasiScreen } from './screens/MutasiScreen';
import { QrisScreen } from './screens/QrisScreen';
import { AktivitasScreen } from './screens/AktivitasScreen';
import { AkunScreen } from './screens/AkunScreen';
import { RekeningkuScreen } from './screens/RekeningkuScreen';
import { TransferScreen } from './screens/TransferScreen';
import { BrivaScreen } from './screens/BrivaScreen';
import { EwalletScreen } from './screens/EwalletScreen';
import { PulsaScreen } from './screens/PulsaScreen';
import { TagihanScreen } from './screens/TagihanScreen';
import { TarikTunaiScreen } from './screens/TarikTunaiScreen';
import { BrizziScreen } from './screens/BrizziScreen';
import { InvestasiScreen } from './screens/InvestasiScreen';
import { LifestyleScreen } from './screens/LifestyleScreen';
import { CatatanKeuanganScreen } from './screens/CatatanKeuanganScreen';
import { BantuanScreen, LainnyaScreen, NotifikasiScreen } from './screens/ExtraScreens';
import { formatRupiahSpace } from './utils/format';

const BrimoViewport: React.FC = () => {
  const {
    showSplash,
    finishSplash,
    isAuthenticated,
    activeTab,
    subScreen,
    primaryAccount,
    user,
    resetDemoData,
    openSubScreen,
    setActiveTab,
    login,
  } = useBrimo();

  const renderSubScreen = () => {
    switch (subScreen) {
      case 'rekeningku':
        return <RekeningkuScreen />;
      case 'transfer':
        return <TransferScreen />;
      case 'briva':
        return <BrivaScreen />;
      case 'ewallet':
        return <EwalletScreen />;
      case 'pulsa':
        return <PulsaScreen />;
      case 'tagihan':
        return <TagihanScreen />;
      case 'tarik_tunai':
        return <TarikTunaiScreen />;
      case 'brizzi':
        return <BrizziScreen />;
      case 'investasi':
        return <InvestasiScreen />;
      case 'lifestyle':
        return <LifestyleScreen />;
      case 'catatan_keuangan':
        return <CatatanKeuanganScreen />;
      case 'lainnya':
        return <LainnyaScreen />;
      case 'notifikasi':
        return <NotifikasiScreen />;
      case 'bantuan':
        return <BantuanScreen />;
      default:
        return null;
    }
  };

  const renderMainTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen />;
      case 'mutasi':
        return <MutasiScreen />;
      case 'qris':
        return <QrisScreen />;
      case 'aktivitas':
        return <AktivitasScreen />;
      case 'akun':
        return <AkunScreen />;
    }
  };

  return (
    <div className="min-h-[100dvh] w-full sm:bg-[radial-gradient(ellipse_at_top_left,#0E3A6E_0%,#07182E_55%,#040D1A_100%)] flex items-center justify-center sm:p-5 lg:gap-10">
      {/* Desktop Info & Demo Panel (hidden on mobile/tablet so mobile is 100% full-bleed app) */}
      <aside className="hidden lg:flex flex-col justify-between w-[340px] max-h-[840px] text-white/90 space-y-5">
        <div className="space-y-4">
          <BrimoLogo variant="white" size="md" />
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F37021]/20 text-[#FDBA74] border border-[#F37021]/30">
              <Sparkles className="w-3.5 h-3.5" /> Interactive Web Prototype
            </span>
            <h1 className="text-[26px] font-extrabold text-white tracking-tight leading-tight mt-2.5">
              BRImo Mobile Banking UI Clone
            </h1>
            <p className="text-[13px] text-white/70 leading-relaxed mt-1.5">
              Simulasi lengkap antarmuka & alur transaksi BRI Mobile (BRImo) berbasis web dengan animasi native dan saldo interaktif.
            </p>
          </div>

          {/* Demo Credentials Card */}
          <div className="rounded-2xl bg-white/8 border border-white/12 p-4 backdrop-blur-md space-y-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#93C5FD]">
              Kredensial Akun Demo
            </p>
            <div className="grid grid-cols-2 gap-2 text-[12px]">
              <div className="bg-white/6 rounded-xl p-2.5">
                <p className="text-white/55 text-[10.5px]">Username</p>
                <p className="font-bold text-white">{user.username}</p>
              </div>
              <div className="bg-white/6 rounded-xl p-2.5">
                <p className="text-white/55 text-[10.5px]">Password</p>
                <p className="font-bold text-white">brimo123</p>
              </div>
            </div>
            <div className="bg-white/6 rounded-xl p-2.5 flex items-center justify-between text-[12px]">
              <span className="flex items-center gap-1.5 text-white/70">
                <KeyRound className="w-3.5 h-3.5 text-[#FDBA74]" /> PIN Transaksi (6 digit)
              </span>
              <span className="font-extrabold text-[#FDBA74] tracking-widest tabular-nums">
                {user.pin}
              </span>
            </div>
            <p className="text-[11px] text-white/60 flex items-center gap-1.5">
              <Fingerprint className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
              Atau klik ikon sidik jari untuk login biometrik 1-tap.
            </p>
          </div>

          {/* Live Status & Quick Shortcuts */}
          <div className="rounded-2xl bg-white/8 border border-white/12 p-4 backdrop-blur-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
                Saldo Rekening Utama
              </span>
              <span className="text-[13px] font-extrabold text-white tabular-nums">
                {formatRupiahSpace(primaryAccount.balance)}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { label: 'Transfer BI-FAST', fn: () => (isAuthenticated ? openSubScreen('transfer') : login('transfer')) },
                  { label: 'Scan QRIS', fn: () => (isAuthenticated ? setActiveTab('qris') : login('qris')) },
                  { label: 'BRIVA', fn: () => (isAuthenticated ? openSubScreen('briva') : login('briva')) },
                  { label: 'Token PLN', fn: () => (isAuthenticated ? openSubScreen('tagihan') : login('tagihan')) },
                  { label: 'Tarik Tunai', fn: () => (isAuthenticated ? openSubScreen('tarik_tunai') : login('tarik_tunai')) },
                  { label: 'Emas', fn: () => (isAuthenticated ? openSubScreen('investasi') : login('investasi')) },
                ] as const
              ).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.fn}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white transition"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={resetDemoData}
              className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/18 text-[12px] font-bold text-white flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Saldo & Data Simulasi
            </button>
          </div>
        </div>

        <div className="text-[11px] text-white/50 space-y-1">
          <p className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />
            Semua fitur transaksi berjalan end-to-end (PIN → Struk → Mutasi)
          </p>
          <p className="flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-[#38BDF8]" />
            Buka di HP untuk tampilan full-screen native app
          </p>
        </div>
      </aside>

      {/* Authentic Mobile Phone Viewport */}
      <main className="w-full h-[100dvh] sm:w-[392px] sm:h-[min(844px,94dvh)] bg-[#F4F6FA] sm:rounded-[44px] sm:ring-[10px] sm:ring-[#0F213B] sm:shadow-[0_32px_90px_rgba(0,0,0,0.65)] relative overflow-hidden flex flex-col">
        {/* Subtle Desktop Phone Speaker Pill */}
        <div className="hidden sm:block absolute top-1.5 left-1/2 -translate-x-1/2 w-24 h-4 bg-[#07111F] rounded-full z-[95] pointer-events-none opacity-85" />

        {/* Splash Screen Overlay */}
        <AnimatePresence>
          {showSplash && <SplashScreen onDone={finishSplash} />}
        </AnimatePresence>

        {/* Auth Switch: Login vs Main App */}
        <AnimatePresence mode="wait">
          {!isAuthenticated ? (
            <motion.div
              key="login-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className="h-full w-full"
            >
              <LoginScreen />
            </motion.div>
          ) : (
            <motion.div
              key="app-view"
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="h-full w-full flex flex-col relative overflow-hidden"
            >
              {/* Main Tab Content */}
              <div className="flex-1 overflow-hidden relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="h-full w-full"
                  >
                    {renderMainTab()}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Persistent 5-Tab BRImo Bottom Bar */}
              <BottomNav />

              {/* Native Slide-In Sub-Screens */}
              <AnimatePresence>
                {subScreen && (
                  <motion.div
                    key={subScreen}
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: 'spring', damping: 32, stiffness: 340 }}
                    className="absolute inset-0 z-40 bg-[#F4F6FA] shadow-2xl"
                  >
                    {renderSubScreen()}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global PIN Modal, Receipt Modal, and Toast Overlay */}
        <PinModal />
        <ReceiptModal />
        <ToastOverlay />
      </main>
    </div>
  );
};

export function App() {
  return (
    <BrimoProvider>
      <BrimoViewport />
    </BrimoProvider>
  );
}

export default App;
