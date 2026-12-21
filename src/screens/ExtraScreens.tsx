import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Banknote,
  Bell,
  Building2,
  CheckCheck,
  CreditCard,
  Headphones,
  PieChart,
  QrCode,
  Receipt,
  Send,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { SubHeader } from '../components/BrimoBrand';
import { SubScreen } from '../types/brimo';
import { formatDateTimeIndo } from '../utils/format';

/* ======================== LAINNYA (ALL FEATURES) ======================== */
export const LainnyaScreen: React.FC = () => {
  const { openSubScreen, setActiveTab, goBack } = useBrimo();

  const sections: Array<{
    title: string;
    items: Array<{ label: string; icon: React.ReactNode; bg: string; color: string; action: () => void }>;
  }> = [
    {
      title: 'Transaksi Harian',
      items: [
        { label: 'Transfer', icon: <ArrowLeftRight className="w-5 h-5" />, bg: 'bg-[#E8F3FC]', color: 'text-[#00529C]', action: () => openSubScreen('transfer') },
        { label: 'BRIVA', icon: <Building2 className="w-5 h-5" />, bg: 'bg-[#E0F2FE]', color: 'text-[#0284C7]', action: () => openSubScreen('briva') },
        { label: 'QRIS', icon: <QrCode className="w-5 h-5" />, bg: 'bg-[#FFF1F2]', color: 'text-[#E11D48]', action: () => setActiveTab('qris') },
        { label: 'Setor & Tarik', icon: <Banknote className="w-5 h-5" />, bg: 'bg-[#DCFCE7]', color: 'text-[#15803D]', action: () => openSubScreen('tarik_tunai') },
      ],
    },
    {
      title: 'Top Up & Tagihan',
      items: [
        { label: 'Dompet Digital', icon: <Wallet className="w-5 h-5" />, bg: 'bg-[#FFF2EA]', color: 'text-[#F37021]', action: () => openSubScreen('ewallet') },
        { label: 'Pulsa & Data', icon: <Smartphone className="w-5 h-5" />, bg: 'bg-[#DCFCE7]', color: 'text-[#15803D]', action: () => openSubScreen('pulsa') },
        { label: 'Tagihan PLN', icon: <Receipt className="w-5 h-5" />, bg: 'bg-[#FEF3C7]', color: 'text-[#D97706]', action: () => openSubScreen('tagihan') },
        { label: 'BRIZZI NFC', icon: <CreditCard className="w-5 h-5" />, bg: 'bg-[#E8F3FC]', color: 'text-[#00529C]', action: () => openSubScreen('brizzi') },
      ],
    },
    {
      title: 'Investasi, Keuangan & Gaya Hidup',
      items: [
        { label: 'Tabungan Emas', icon: <TrendingUp className="w-5 h-5" />, bg: 'bg-[#ECFDF5]', color: 'text-[#059669]', action: () => openSubScreen('investasi') },
        { label: 'Catatan Keuangan', icon: <PieChart className="w-5 h-5" />, bg: 'bg-[#EEF2FF]', color: 'text-[#4F46E5]', action: () => openSubScreen('catatan_keuangan') },
        { label: 'Lifestyle', icon: <ShoppingBag className="w-5 h-5" />, bg: 'bg-[#FCE7F3]', color: 'text-[#DB2777]', action: () => openSubScreen('lifestyle') },
        { label: 'Rekeningku', icon: <CreditCard className="w-5 h-5" />, bg: 'bg-[#E0F2FE]', color: 'text-[#0284C7]', action: () => openSubScreen('rekeningku') },
      ],
    },
  ];

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader title="Semua Fitur BRImo" onBack={goBack} />
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {sections.map((sec) => (
          <div key={sec.title} className="bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft">
            <h2 className="text-[13px] font-extrabold text-[#101828] mb-3.5">{sec.title}</h2>
            <div className="grid grid-cols-4 gap-3">
              {sec.items.map((item) => (
                <motion.button
                  key={item.label}
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={item.action}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div className={`w-12 h-12 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center`}>
                    {item.icon}
                  </div>
                  <span className="text-[10.5px] font-semibold text-[#344054] text-center leading-tight">
                    {item.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ======================== NOTIFIKASI ======================== */
export const NotifikasiScreen: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, goBack } = useBrimo();
  const [filter, setFilter] = useState<'all' | 'transaksi' | 'promo'>('all');

  const items = notifications.filter((n) => (filter === 'all' ? true : n.type === filter));

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader
        title="Notifikasi"
        onBack={goBack}
        rightElement={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            title="Tandai semua dibaca"
            className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center"
          >
            <CheckCheck className="w-4.5 h-4.5" />
          </button>
        }
      />

      <div className="px-4 pt-3 pb-2 flex gap-2 shrink-0">
        {(
          [
            { id: 'all', label: 'Semua' },
            { id: 'transaksi', label: 'Transaksi' },
            { id: 'promo', label: 'Promo' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold ${
              filter === t.id
                ? 'bg-[#00529C] text-white'
                : 'bg-white text-[#475467] border border-[#EAECF0]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 space-y-2.5">
        {items.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => markNotificationRead(n.id)}
            className={`w-full p-3.5 rounded-2xl border text-left transition flex items-start gap-3 ${
              n.read
                ? 'bg-white border-[#EAECF0]'
                : 'bg-[#EFF8FF] border-[#B2DDFF] bri-shadow-soft'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                n.type === 'promo'
                  ? 'bg-[#FFF2EA] text-[#F37021]'
                  : n.type === 'keamanan'
                  ? 'bg-[#ECFDF5] text-[#059669]'
                  : 'bg-[#E8F3FC] text-[#00529C]'
              }`}
            >
              {n.type === 'promo' ? (
                <Sparkles className="w-4.5 h-4.5" />
              ) : n.type === 'keamanan' ? (
                <ShieldCheck className="w-4.5 h-4.5" />
              ) : (
                <Bell className="w-4.5 h-4.5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-bold text-[#101828] truncate">{n.title}</p>
                {!n.read && <span className="w-2 h-2 rounded-full bg-[#F37021] shrink-0" />}
              </div>
              <p className="text-[11.5px] text-[#475467] mt-0.5 leading-relaxed">{n.body}</p>
              <p className="text-[10px] text-[#98A2B3] mt-1.5 tabular-nums">
                {formatDateTimeIndo(n.timestamp)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ======================== PUSAT BANTUAN (SABRINA AI) ======================== */
export const BantuanScreen: React.FC = () => {
  const { user, goBack, openSubScreen } = useBrimo();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Array<{ id: string; from: 'bot' | 'user'; text: string; action?: { label: string; screen: SubScreen } }>>([
    {
      id: 'm1',
      from: 'bot',
      text: `Halo ${user.shortName}! Saya Sabrina, Asisten Virtual Bank BRI 24/7. Ada yang bisa Sabrina bantu terkait transaksi BRImo Anda?`,
    },
  ]);

  const sendReply = (userText: string) => {
    const clean = userText.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();

    let botReply =
      'Terima kasih telah menghubungi Pusat Bantuan BRI. Untuk kendala lebih lanjut, Anda juga dapat menghubungi Contact BRI 1500017 (Bebas Pulsa via BRImo).';
    let action: { label: string; screen: SubScreen } | undefined;

    if (lower.includes('pin')) {
      botReply = `PIN BRImo aktif untuk akun demo Anda saat ini adalah "${user.pin}". Anda dapat mengubah PIN kapan saja melalui tab Akun > Ubah PIN BRImo.`;
    } else if (lower.includes('transfer') || lower.includes('bi-fast')) {
      botReply =
        'Transfer sesama BRI gratis (Rp 0), sedangkan transfer antar bank via BI-FAST hanya Rp 2.500 secara real-time 24 jam.';
      action = { label: 'Buka Menu Transfer', screen: 'transfer' };
    } else if (lower.includes('kartu') || lower.includes('blokir')) {
      botReply =
        'Anda dapat memblokir kartu debit sementara atau mengubah limit harian langsung melalui menu Rekeningku.';
      action = { label: 'Buka Rekeningku', screen: 'rekeningku' };
    } else if (lower.includes('tarik') || lower.includes('atm')) {
      botReply =
        'Tarik tunai tanpa kartu bisa dilakukan di ATM/CRM BRI, Indomaret, atau AgenBRILink menggunakan Kode Akses 6 digit dari menu Setor & Tarik Tunai.';
      action = { label: 'Buka Tarik Tunai', screen: 'tarik_tunai' };
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, from: 'user', text: clean },
      { id: `b-${Date.now() + 1}`, from: 'bot', text: botReply, action },
    ]);
    setInput('');
  };

  const quickFaqs = [
    'Berapa PIN demo BRImo?',
    'Biaya transfer BI-FAST?',
    'Cara blokir kartu debit?',
    'Tarik tunai tanpa kartu?',
  ];

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      <SubHeader title="Pusat Bantuan" subtitle="Sabrina AI • Contact BRI 1500017" onBack={goBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                m.from === 'user'
                  ? 'bg-[#00529C] text-white rounded-br-sm'
                  : 'bg-white text-[#101828] border border-[#EAECF0] rounded-bl-sm bri-shadow-soft'
              }`}
            >
              {m.from === 'bot' && (
                <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold text-[#00529C] mb-1">
                  <Headphones className="w-3.5 h-3.5" /> Sabrina BRI
                </div>
              )}
              <p>{m.text}</p>
              {m.action && (
                <button
                  type="button"
                  onClick={() => openSubScreen(m.action!.screen)}
                  className="mt-2 px-3 py-1.5 rounded-lg bg-[#E8F3FC] text-[#00529C] text-[11.5px] font-bold"
                >
                  {m.action.label} →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick FAQ Chips + Input */}
      <div className="p-3 bg-white border-t border-[#EAECF0] space-y-2.5 shrink-0">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {quickFaqs.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendReply(q)}
              className="shrink-0 px-3 py-1.5 rounded-full bg-[#E8F3FC] text-[#00529C] text-[11px] font-bold"
            >
              {q}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendReply(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tulis pertanyaan ke Sabrina..."
            className="flex-1 h-10.5 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#D0D5DD] text-[13px] focus:outline-none focus:border-[#00529C]"
          />
          <button
            type="submit"
            className="w-10.5 h-10.5 rounded-xl bri-card-gradient text-white flex items-center justify-center shrink-0 active:scale-95 transition"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
