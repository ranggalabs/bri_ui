import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronRight,
  Coins,
  EyeOff,
  Fingerprint,
  Globe,
  Headphones,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { StatusBar } from '../components/BrimoBrand';

const TogglePill: React.FC<{ active: boolean; onToggle: () => void }> = ({ active, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
      active ? 'bg-[#00529C] justify-end' : 'bg-[#D0D5DD] justify-start'
    }`}
  >
    <motion.div layout className="w-5 h-5 rounded-full bg-white shadow-sm" />
  </button>
);

export const AkunScreen: React.FC = () => {
  const {
    user,
    language,
    setLanguage,
    toggleBiometric,
    toggleFastMenu,
    toggleAutoHideBalance,
    changePin,
    openSubScreen,
    resetDemoData,
    logout,
    showToast,
  } = useBrimo();

  const [showPinSheet, setShowPinSheet] = useState(false);
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinErr, setPinErr] = useState('');
  const [showAtmSheet, setShowAtmSheet] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handlePinSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (oldPin !== user.pin) {
      setPinErr('PIN lama tidak sesuai');
      return;
    }
    if (!/^\d{6}$/.test(newPin)) {
      setPinErr('PIN baru harus 6 digit angka');
      return;
    }
    changePin(newPin);
    setShowPinSheet(false);
    setOldPin('');
    setNewPin('');
    setPinErr('');
  };

  const initials = user.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar pb-8">
        {/* Top Profile Blue Header */}
        <div className="bri-header-gradient text-white pb-7 rounded-b-[28px] relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-white/10 pointer-events-none" />
          <StatusBar tone="light" />
          <div className="px-4 pt-3 flex items-center gap-3.5 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-white text-[#00529C] font-extrabold text-[20px] flex items-center justify-center shadow-md shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-[17px] font-extrabold truncate">{user.name}</h1>
              <p className="text-[12px] text-white/80 truncate">{user.email}</p>
              <div className="inline-flex items-center gap-1.5 mt-1.5 px-2.5 py-0.5 rounded-full bg-white/16 text-[10.5px] font-bold">
                <Coins className="w-3 h-3 text-[#FDBA74]" />
                {user.briPoin.toLocaleString('id-ID')} BRIpoin
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 -mt-3.5 space-y-3.5 relative z-10">
          {/* Keamanan */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] bri-shadow-soft overflow-hidden">
            <p className="px-4 pt-3.5 pb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#667085]">
              Keamanan
            </p>
            <div className="divide-y divide-[#F2F4F7]">
              <div className="px-4 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8.5 h-8.5 rounded-xl bg-[#E8F3FC] text-[#00529C] flex items-center justify-center">
                    <Fingerprint className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-[#101828]">Login Sidik Jari</p>
                    <p className="text-[11px] text-[#667085]">Akses cepat biometrik</p>
                  </div>
                </div>
                <TogglePill
                  active={user.biometricEnabled}
                  onToggle={() => {
                    toggleBiometric();
                    showToast('Pengaturan biometrik diperbarui', 'info');
                  }}
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setOldPin('');
                  setNewPin('');
                  setPinErr('');
                  setShowPinSheet(true);
                }}
                className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8.5 h-8.5 rounded-xl bg-[#FFF2EA] text-[#F37021] flex items-center justify-center">
                    <KeyRound className="w-4.5 h-4.5" />
                  </div>
                  <div className="text-left">
                    <p className="text-[13px] font-bold text-[#101828]">Ubah PIN BRImo</p>
                    <p className="text-[11px] text-[#667085]">PIN aktif: {user.pin}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#98A2B3]" />
              </button>

              <button
                type="button"
                onClick={() => showToast('Password BRImo Anda dilindungi enkripsi 256-bit', 'info')}
                className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8.5 h-8.5 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
                    <Lock className="w-4.5 h-4.5" />
                  </div>
                  <div className="text-left">
                    <p className="text-[13px] font-bold text-[#101828]">Ubah Password</p>
                    <p className="text-[11px] text-[#667085]">Terakhir diubah 14 hari lalu</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#98A2B3]" />
              </button>
            </div>
          </div>

          {/* Pengaturan */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] bri-shadow-soft overflow-hidden">
            <p className="px-4 pt-3.5 pb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#667085]">
              Pengaturan Aplikasi
            </p>
            <div className="divide-y divide-[#F2F4F7]">
              <div className="px-4 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8.5 h-8.5 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
                    <Zap className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-[#101828]">Fast Menu Login</p>
                    <p className="text-[11px] text-[#667085]">Pintasan cepat di layar depan</p>
                  </div>
                </div>
                <TogglePill active={user.fastMenuEnabled} onToggle={toggleFastMenu} />
              </div>

              <div className="px-4 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8.5 h-8.5 rounded-xl bg-[#F2F4F7] text-[#475467] flex items-center justify-center">
                    <EyeOff className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-[#101828]">Sembunyikan Saldo</p>
                    <p className="text-[11px] text-[#667085]">Otomatis tersembunyi saat login</p>
                  </div>
                </div>
                <TogglePill active={user.autoHideBalance} onToggle={toggleAutoHideBalance} />
              </div>

              <div className="px-4 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8.5 h-8.5 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center">
                    <Globe className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-[#101828]">Bahasa / Language</p>
                    <p className="text-[11px] text-[#667085]">
                      {language === 'id' ? 'Bahasa Indonesia' : 'English'}
                    </p>
                  </div>
                </div>
                <div className="flex bg-[#F2F4F7] p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setLanguage('id')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                      language === 'id' ? 'bg-[#00529C] text-white' : 'text-[#667085]'
                    }`}
                  >
                    ID
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                      language === 'en' ? 'bg-[#00529C] text-white' : 'text-[#667085]'
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bantuan & Demo Controls */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] bri-shadow-soft overflow-hidden divide-y divide-[#F2F4F7]">
            <button
              type="button"
              onClick={() => openSubScreen('bantuan')}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB]"
            >
              <div className="flex items-center gap-3">
                <div className="w-8.5 h-8.5 rounded-xl bg-[#E8F3FC] text-[#00529C] flex items-center justify-center">
                  <Headphones className="w-4.5 h-4.5" />
                </div>
                <p className="text-[13px] font-bold text-[#101828]">Pusat Bantuan (Sabrina)</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#98A2B3]" />
            </button>

            <button
              type="button"
              onClick={() => setShowAtmSheet(true)}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB]"
            >
              <div className="flex items-center gap-3">
                <div className="w-8.5 h-8.5 rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center">
                  <MapPin className="w-4.5 h-4.5" />
                </div>
                <p className="text-[13px] font-bold text-[#101828]">Lokasi ATM & Kantor BRI</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#98A2B3]" />
            </button>

            <button
              type="button"
              onClick={resetDemoData}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB]"
            >
              <div className="flex items-center gap-3">
                <div className="w-8.5 h-8.5 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center">
                  <RotateCcw className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <p className="text-[13px] font-bold text-[#101828]">Reset Data Simulasi</p>
                  <p className="text-[11px] text-[#667085]">Kembalikan saldo & riwayat ke awal</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#98A2B3]" />
            </button>
          </div>

          {/* Logout Button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full h-12 rounded-2xl bg-white border-2 border-[#FEE2E2] text-[#DC2626] font-bold text-[14px] flex items-center justify-center gap-2 hover:bg-[#FEF2F2] transition"
          >
            <LogOut className="w-4.5 h-4.5" />
            Keluar dari BRImo
          </motion.button>

          <p className="text-center text-[10.5px] text-[#98A2B3] flex items-center justify-center gap-1 pt-1">
            <ShieldCheck className="w-3.5 h-3.5" /> BRImo Web Clone v2.74.0 • Tugas Kuliah UI/UX
          </p>
        </div>
      </div>

      {/* Change PIN Sheet */}
      <AnimatePresence>
        {showPinSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setShowPinSheet(false)}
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
              <h3 className="text-[16px] font-extrabold text-[#101828] mb-3">Ubah PIN BRImo</h3>
              <form onSubmit={handlePinSave} className="space-y-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#475467] mb-1">
                    PIN Lama (6 digit)
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    inputMode="numeric"
                    value={oldPin}
                    onChange={(e) => setOldPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="Contoh: 123456"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D0D5DD] text-[14px] tracking-widest tabular-nums focus:outline-none focus:border-[#00529C]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#475467] mb-1">
                    PIN Baru (6 digit)
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    inputMode="numeric"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="Masukkan 6 digit PIN baru"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D0D5DD] text-[14px] tracking-widest tabular-nums focus:outline-none focus:border-[#00529C]"
                  />
                </div>
                {pinErr && <p className="text-[12px] font-semibold text-[#DC2626]">{pinErr}</p>}
                <button
                  type="submit"
                  className="w-full h-11.5 rounded-xl bri-card-gradient text-white font-bold text-[14px]"
                >
                  Simpan PIN Baru
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ATM Locations Sheet */}
      <AnimatePresence>
        {showAtmSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setShowAtmSheet(false)}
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
              <h3 className="text-[16px] font-extrabold text-[#101828] mb-3">
                ATM & Kantor BRI Terdekat
              </h3>
              <div className="space-y-2.5">
                {[
                  { name: 'CRM BRI Margonda Raya', dist: '350 m', tag: 'Setor & Tarik 24 Jam' },
                  { name: 'BRI KCP Depok Margonda', dist: '650 m', tag: 'Buka 08:00 - 15:00' },
                  { name: 'ATM BRI Kampus Center', dist: '900 m', tag: 'Tarik Tunai Tanpa Kartu' },
                ].map((loc) => (
                  <div
                    key={loc.name}
                    className="p-3 rounded-xl border border-[#EAECF0] flex items-center justify-between"
                  >
                    <div>
                      <p className="text-[13px] font-bold text-[#101828]">{loc.name}</p>
                      <p className="text-[11px] text-[#00529C] font-semibold">{loc.tag}</p>
                    </div>
                    <span className="text-[11.5px] font-bold text-[#475467] bg-[#F2F4F7] px-2.5 py-1 rounded-full">
                      {loc.dist}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Logout Confirm Sheet */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setShowLogoutConfirm(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-[26px] p-5 pb-7 text-center"
            >
              <div className="w-10 h-1 bg-[#D0D5DD] rounded-full mx-auto mb-4" />
              <h3 className="text-[16px] font-extrabold text-[#101828]">Keluar dari BRImo?</h3>
              <p className="text-[12px] text-[#667085] mt-1">
                Anda perlu login kembali menggunakan Password atau Sidik Jari untuk mengakses akun.
              </p>
              <div className="grid grid-cols-2 gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(false)}
                  className="h-11 rounded-xl bg-[#F2F4F7] text-[#344054] font-bold text-[13.5px]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLogoutConfirm(false);
                    logout();
                  }}
                  className="h-11 rounded-xl bg-[#DC2626] text-white font-bold text-[13.5px]"
                >
                  Ya, Keluar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
