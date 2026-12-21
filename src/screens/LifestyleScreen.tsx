import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gamepad2, HeartHandshake, Ticket, TrainFront } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { AccountSelector, SubHeader } from '../components/BrimoBrand';
import { Account } from '../types/brimo';
import { formatRupiahSpace } from '../utils/format';

interface LifestyleProduct {
  id: string;
  cat: 'kereta' | 'game' | 'tiket' | 'donasi';
  title: string;
  subtitle: string;
  price: number;
  badge: string;
}

const PRODUCTS: LifestyleProduct[] = [
  {
    id: 'l-kai-1',
    cat: 'kereta',
    title: 'KA Argo Parahyangan (Eksekutif)',
    subtitle: 'Gambir (GMR) → Bandung (BD) • 08:10 WIB',
    price: 200000,
    badge: 'KAI Official',
  },
  {
    id: 'l-kai-2',
    cat: 'kereta',
    title: 'Kereta Cepat Whoosh (Premium)',
    subtitle: 'Halim → Padalarang • 30 Menit',
    price: 250000,
    badge: 'Populer',
  },
  {
    id: 'l-game-1',
    cat: 'game',
    title: 'Mobile Legends: 514 Diamonds',
    subtitle: 'Pengiriman instan via User ID',
    price: 138000,
    badge: 'Cashback 5%',
  },
  {
    id: 'l-game-2',
    cat: 'game',
    title: 'Valorant Points 1.125 VP',
    subtitle: 'Kode Voucher Resmi Riot Games',
    price: 112000,
    badge: 'Instan',
  },
  {
    id: 'l-tix-1',
    cat: 'tiket',
    title: 'Tiket BRI Liga 1 — Tribun Barat',
    subtitle: 'Stadion Utama Gelora Bung Karno',
    price: 150000,
    badge: 'BRI Liga 1',
  },
  {
    id: 'l-don-1',
    cat: 'donasi',
    title: 'Donasi Pendidikan Anak Nusantara',
    subtitle: 'Yayasan BRI Peduli • BAZNAS',
    price: 50000,
    badge: 'BRI Peduli',
  },
];

export const LifestyleScreen: React.FC = () => {
  const { primaryAccount, goBack, requestPinAndExecute } = useBrimo();
  const [cat, setCat] = useState<'all' | LifestyleProduct['cat']>('all');
  const [selected, setSelected] = useState<LifestyleProduct | null>(null);
  const [sourceAcc, setSourceAcc] = useState<Account>(primaryAccount);

  const visible = cat === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.cat === cat);

  const handleCheckout = () => {
    if (!selected) return;
    requestPinAndExecute({
      type: 'lifestyle',
      direction: 'debit',
      title: selected.title,
      subtitle: selected.subtitle,
      recipientName: selected.badge.toUpperCase(),
      recipientBank: 'BRImo Lifestyle',
      recipientAccount: `LS-${selected.id.toUpperCase()}`,
      amount: selected.price,
      adminFee: 0,
      accountId: sourceAcc.id,
      category: 'Lifestyle',
      extraFields: [{ label: 'Produk', value: selected.subtitle }],
    });
    setSelected(null);
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden relative">
      <SubHeader title="Lifestyle & Hiburan" subtitle="Tiket, Game, Transportasi & Donasi" onBack={goBack} />

      <div className="px-4 pt-3.5 pb-2 flex gap-2 overflow-x-auto no-scrollbar shrink-0">
        {(
          [
            { id: 'all', label: 'Semua', icon: null },
            { id: 'kereta', label: 'Kereta', icon: <TrainFront className="w-3.5 h-3.5" /> },
            { id: 'game', label: 'Voucher Game', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
            { id: 'tiket', label: 'BRI Liga 1', icon: <Ticket className="w-3.5 h-3.5" /> },
            { id: 'donasi', label: 'Donasi', icon: <HeartHandshake className="w-3.5 h-3.5" /> },
          ] as const
        ).map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-[11.5px] font-bold inline-flex items-center gap-1.5 transition ${
              cat === c.id
                ? 'bg-[#00529C] text-white shadow-sm'
                : 'bg-white text-[#475467] border border-[#EAECF0]'
            }`}
          >
            {c.icon}
            {c.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 pt-2 space-y-3">
        {visible.map((item) => (
          <motion.button
            key={item.id}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => setSelected(item)}
            className="w-full bg-white rounded-2xl p-4 border border-[#EAECF0] bri-shadow-soft text-left flex items-center justify-between gap-3 hover:border-[#00529C]/40 transition"
          >
            <div className="min-w-0">
              <span className="inline-block text-[9.5px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#FFF2EA] text-[#F37021] mb-1">
                {item.badge}
              </span>
              <p className="text-[13.5px] font-extrabold text-[#101828]">{item.title}</p>
              <p className="text-[11.5px] text-[#667085] mt-0.5">{item.subtitle}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[14px] font-extrabold text-[#00529C] tabular-nums">
                {formatRupiahSpace(item.price)}
              </p>
              <span className="text-[11px] font-bold text-[#F37021]">Pesan ›</span>
            </div>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-[28px] p-5 pb-7 space-y-4"
            >
              <div className="w-10 h-1 bg-[#D0D5DD] rounded-full mx-auto" />
              <div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#E8F3FC] text-[#00529C]">
                  {selected.badge}
                </span>
                <h3 className="text-[16px] font-extrabold text-[#101828] mt-1">{selected.title}</h3>
                <p className="text-[12px] text-[#667085]">{selected.subtitle}</p>
              </div>

              <AccountSelector selectedId={sourceAcc.id} onSelect={setSourceAcc} />

              <div className="flex items-center justify-between pt-2 border-t border-[#F2F4F7]">
                <span className="text-[13px] font-semibold text-[#667085]">Total Pembayaran</span>
                <span className="text-[18px] font-extrabold text-[#00529C] tabular-nums">
                  {formatRupiahSpace(selected.price)}
                </span>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handleCheckout}
                className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px]"
              >
                Bayar Sekarang
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
