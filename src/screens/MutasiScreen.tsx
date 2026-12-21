import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  Download,
  FileSpreadsheet,
  Search,
} from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { StatusBar } from '../components/BrimoBrand';
import {
  formatFullDateGroup,
  formatRupiahSpace,
  formatTimeOnly,
} from '../utils/format';

export const MutasiScreen: React.FC = () => {
  const { accounts, primaryAccount, transactions, setActiveReceipt, showToast } = useBrimo();
  const [selectedAccId, setSelectedAccId] = useState(primaryAccount.id);
  const [directionFilter, setDirectionFilter] = useState<'all' | 'credit' | 'debit'>('all');
  const [search, setSearch] = useState('');
  const [showAccSheet, setShowAccSheet] = useState(false);
  const [showStatementSheet, setShowStatementSheet] = useState(false);

  const selectedAcc = accounts.find((a) => a.id === selectedAccId) || primaryAccount;

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (tx.accountId !== selectedAcc.id) return false;
      if (directionFilter !== 'all' && tx.direction !== directionFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          tx.title.toLowerCase().includes(q) ||
          tx.subtitle.toLowerCase().includes(q) ||
          tx.recipientName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, selectedAcc.id, directionFilter, search]);

  const totals = useMemo(() => {
    let credit = 0;
    let debit = 0;
    filtered.forEach((t) => {
      if (t.direction === 'credit') credit += t.amount;
      else debit += t.total;
    });
    return { credit, debit };
  }, [filtered]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    filtered.forEach((tx) => {
      const key = formatFullDateGroup(tx.timestamp);
      const list = map.get(key) || [];
      list.push(tx);
      map.set(key, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F6FA] overflow-hidden">
      {/* Header */}
      <div className="bri-header-gradient text-white pb-5 shrink-0 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/8 pointer-events-none" />
        <StatusBar tone="light" />
        <div className="px-4 pt-2.5 pb-3 flex items-center justify-between relative z-10">
          <h1 className="text-[18px] font-extrabold tracking-tight">Mutasi Rekening</h1>
          <button
            type="button"
            onClick={() => setShowStatementSheet(true)}
            className="inline-flex items-center gap-1.5 text-[11.5px] font-bold bg-white/16 hover:bg-white/25 px-3 py-1.5 rounded-full active:scale-95 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            e-Statement
          </button>
        </div>

        {/* Account Selector Pill */}
        <div className="px-4 relative z-10">
          <button
            type="button"
            onClick={() => setShowAccSheet(true)}
            className="w-full bg-white/14 backdrop-blur-md border border-white/20 rounded-2xl p-3 flex items-center justify-between text-left active:scale-[0.99] transition"
          >
            <div>
              <p className="text-[11px] text-white/80 font-medium">{selectedAcc.name}</p>
              <p className="text-[13px] font-bold tabular-nums">{selectedAcc.formattedNumber}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-[10px] text-white/75">Saldo</p>
                <p className="text-[13px] font-extrabold tabular-nums">
                  {formatRupiahSpace(selectedAcc.balance)}
                </p>
              </div>
              <ChevronDown className="w-4.5 h-4.5 text-white/90" />
            </div>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="px-4 pt-3.5 pb-2 space-y-2.5 shrink-0">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[#667085] absolute left-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari mutasi transaksi..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#E4E7EC] text-[12.5px] font-medium focus:outline-none focus:border-[#00529C]"
          />
        </div>

        <div className="flex items-center gap-2">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'credit', label: 'Uang Masuk' },
              { id: 'debit', label: 'Uang Keluar' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setDirectionFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold transition ${
                directionFilter === f.id
                  ? 'bg-[#00529C] text-white shadow-sm'
                  : 'bg-white text-[#475467] border border-[#E4E7EC]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Summary Pill */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-white rounded-xl px-3 py-2 border border-[#EAECF0] flex items-center justify-between">
            <span className="text-[10.5px] text-[#667085] font-semibold">Masuk</span>
            <span className="text-[12px] font-extrabold text-[#059669] tabular-nums">
              +{formatRupiahSpace(totals.credit)}
            </span>
          </div>
          <div className="bg-white rounded-xl px-3 py-2 border border-[#EAECF0] flex items-center justify-between">
            <span className="text-[10.5px] text-[#667085] font-semibold">Keluar</span>
            <span className="text-[12px] font-extrabold text-[#DC2626] tabular-nums">
              -{formatRupiahSpace(totals.debit)}
            </span>
          </div>
        </div>
      </div>

      {/* Grouped Transaction List */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 space-y-4">
        {grouped.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-[#EAECF0] mt-2">
            <p className="text-[13.5px] font-bold text-[#344054]">Belum ada mutasi transaksi</p>
            <p className="text-[11.5px] text-[#667085] mt-1">
              Lakukan transaksi di rekening ini untuk melihat riwayat mutasi secara real-time.
            </p>
          </div>
        ) : (
          grouped.map(([dateLabel, items]) => (
            <div key={dateLabel}>
              <p className="text-[11.5px] font-bold text-[#667085] mb-2 px-1">{dateLabel}</p>
              <div className="bg-white rounded-2xl border border-[#EAECF0] divide-y divide-[#F2F4F7] overflow-hidden bri-shadow-soft">
                {items.map((tx) => {
                  const isCredit = tx.direction === 'credit';
                  return (
                    <motion.button
                      key={tx.id}
                      whileTap={{ scale: 0.99 }}
                      type="button"
                      onClick={() => setActiveReceipt(tx)}
                      className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F9FAFB] transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9.5 h-9.5 rounded-xl flex items-center justify-center shrink-0 ${
                            isCredit
                              ? 'bg-[#ECFDF5] text-[#059669]'
                              : 'bg-[#E8F3FC] text-[#00529C]'
                          }`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="w-4.5 h-4.5" strokeWidth={2.5} />
                          ) : (
                            <ArrowUpRight className="w-4.5 h-4.5" strokeWidth={2.5} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-[#101828] truncate">
                            {tx.title}
                          </p>
                          <p className="text-[11px] text-[#667085] truncate">{tx.subtitle}</p>
                          <p className="text-[10px] text-[#98A2B3] mt-0.5 tabular-nums">
                            {formatTimeOnly(tx.timestamp)} • Ref {tx.refNumber.slice(-6)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={`text-[13px] font-extrabold tabular-nums ${
                            isCredit ? 'text-[#059669]' : 'text-[#101828]'
                          }`}
                        >
                          {isCredit ? '+' : '-'}
                          {formatRupiahSpace(isCredit ? tx.amount : tx.total)}
                        </p>
                        <span className="text-[10px] font-semibold text-[#00529C]">Resi ›</span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Account Switcher Sheet */}
      <AnimatePresence>
        {showAccSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setShowAccSheet(false)}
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
              <h3 className="text-[15px] font-extrabold text-[#101828] mb-3">Pilih Rekening</h3>
              <div className="space-y-2.5">
                {accounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      setSelectedAccId(acc.id);
                      setShowAccSheet(false);
                    }}
                    className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between ${
                      acc.id === selectedAcc.id
                        ? 'border-[#00529C] bg-[#E8F3FC]/60'
                        : 'border-[#EAECF0]'
                    }`}
                  >
                    <div>
                      <p className="text-[13px] font-bold text-[#101828]">{acc.name}</p>
                      <p className="text-[11px] text-[#667085] tabular-nums">
                        {acc.formattedNumber}
                      </p>
                    </div>
                    <p className="text-[13px] font-extrabold text-[#00529C] tabular-nums">
                      {formatRupiahSpace(acc.balance)}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* e-Statement Modal */}
      <AnimatePresence>
        {showStatementSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setShowStatementSheet(false)}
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
              <h3 className="text-[16px] font-extrabold text-[#101828]">Download e-Statement</h3>
              <p className="text-[12px] text-[#667085] mt-1">
                Pilih periode rekening koran PDF untuk {selectedAcc.name}
              </p>
              <div className="mt-4 space-y-2">
                {['Desember 2026', 'November 2026', 'Oktober 2026'].map((bulan) => (
                  <button
                    key={bulan}
                    type="button"
                    onClick={() => {
                      setShowStatementSheet(false);
                      showToast(`e-Statement ${bulan} (.PDF) berhasil diunduh`, 'success');
                    }}
                    className="w-full p-3.5 rounded-xl border border-[#EAECF0] flex items-center justify-between hover:bg-[#F8FAFC] active:scale-[0.99] transition"
                  >
                    <span className="text-[13px] font-bold text-[#101828]">{bulan}</span>
                    <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#00529C]">
                      <Download className="w-4 h-4" /> PDF
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
