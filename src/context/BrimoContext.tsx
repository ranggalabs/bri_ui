import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  Account,
  BottomTab,
  Language,
  NotificationItem,
  PendingTransaction,
  SavedBriva,
  SavedEwallet,
  SavedRecipient,
  SubScreen,
  ToastMessage,
  Transaction,
  UserProfile,
} from '../types/brimo';
import {
  INITIAL_ACCOUNTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SAVED_BRIVA,
  INITIAL_SAVED_EWALLETS,
  INITIAL_SAVED_RECIPIENTS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER,
} from '../data/mockData';
import { generatePlnToken, generateRefNumber, formatRupiah } from '../utils/format';

const STORAGE_KEY = 'brimo_web_clone_state_v1';

interface PersistedState {
  user: UserProfile;
  accounts: Account[];
  transactions: Transaction[];
  savedRecipients: SavedRecipient[];
  savedEwallets: SavedEwallet[];
  savedBriva: SavedBriva[];
  notifications: NotificationItem[];
  language: Language;
  balanceHidden: boolean;
}

interface BrimoContextValue extends PersistedState {
  isAuthenticated: boolean;
  showSplash: boolean;
  finishSplash: () => void;
  activeTab: BottomTab;
  setActiveTab: (tab: BottomTab) => void;
  subScreen: SubScreen;
  openSubScreen: (screen: SubScreen) => void;
  goBack: () => void;
  pendingTx: PendingTransaction | null;
  requestPinAndExecute: (tx: PendingTransaction) => void;
  cancelPin: () => void;
  confirmPinAndCommit: (enteredPin: string) => { ok: boolean; error?: string; transaction?: Transaction };
  activeReceipt: Transaction | null;
  setActiveReceipt: (tx: Transaction | null) => void;
  login: (targetScreen?: SubScreen | BottomTab) => void;
  logout: () => void;
  primaryAccount: Account;
  toggleBalanceHidden: () => void;
  setPrimaryAccount: (accountId: string) => void;
  toggleFreezeCard: (accountId: string) => void;
  updateDailyLimit: (accountId: string, limit: number) => void;
  changePin: (newPin: string) => void;
  toggleBiometric: () => void;
  toggleFastMenu: () => void;
  toggleAutoHideBalance: () => void;
  setLanguage: (lang: Language) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  unreadCount: number;
  creditIncomingFunds: (amount: number, senderName: string, note?: string) => Transaction;
  resetDemoData: () => void;
  toasts: ToastMessage[];
  showToast: (text: string, variant?: ToastMessage['variant']) => void;
  isProcessingTx: boolean;
}

const defaultState: PersistedState = {
  user: INITIAL_USER,
  accounts: INITIAL_ACCOUNTS,
  transactions: INITIAL_TRANSACTIONS,
  savedRecipients: INITIAL_SAVED_RECIPIENTS,
  savedEwallets: INITIAL_SAVED_EWALLETS,
  savedBriva: INITIAL_SAVED_BRIVA,
  notifications: INITIAL_NOTIFICATIONS,
  language: 'id',
  balanceHidden: false,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      user: { ...INITIAL_USER, ...(parsed.user || {}) },
      accounts: parsed.accounts && parsed.accounts.length > 0 ? parsed.accounts : INITIAL_ACCOUNTS,
      transactions: parsed.transactions || INITIAL_TRANSACTIONS,
      savedRecipients: parsed.savedRecipients || INITIAL_SAVED_RECIPIENTS,
      savedEwallets: parsed.savedEwallets || INITIAL_SAVED_EWALLETS,
      savedBriva: parsed.savedBriva || INITIAL_SAVED_BRIVA,
      notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
      language: parsed.language || 'id',
      balanceHidden: parsed.balanceHidden ?? false,
    };
  } catch {
    return defaultState;
  }
}

const BrimoContext = createContext<BrimoContextValue | null>(null);

export const BrimoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTabState] = useState<BottomTab>('home');
  const [subScreen, setSubScreen] = useState<SubScreen>(null);
  const [pendingTx, setPendingTx] = useState<PendingTransaction | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);
  const [isProcessingTx, setIsProcessingTx] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const showToast = useCallback((text: string, variant: ToastMessage['variant'] = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const finishSplash = useCallback(() => setShowSplash(false), []);

  const setActiveTab = useCallback((tab: BottomTab) => {
    setSubScreen(null);
    setActiveTabState(tab);
  }, []);

  const openSubScreen = useCallback((screen: SubScreen) => {
    setSubScreen(screen);
  }, []);

  const goBack = useCallback(() => {
    setSubScreen(null);
  }, []);

  const login = useCallback(
    (target?: SubScreen | BottomTab) => {
      setIsAuthenticated(true);
      if (state.user.autoHideBalance) {
        setState((prev) => ({ ...prev, balanceHidden: true }));
      }
      if (target) {
        if (['home', 'mutasi', 'qris', 'aktivitas', 'akun'].includes(target)) {
          setActiveTabState(target as BottomTab);
          setSubScreen(null);
        } else {
          setActiveTabState('home');
          setSubScreen(target as SubScreen);
        }
      } else {
        setActiveTabState('home');
        setSubScreen(null);
      }
    },
    [state.user.autoHideBalance]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setSubScreen(null);
    setPendingTx(null);
    setActiveReceipt(null);
    setActiveTabState('home');
    showToast('Anda telah keluar dari BRImo', 'info');
  }, [showToast]);

  const primaryAccount = useMemo(
    () => state.accounts.find((a) => a.isPrimary) || state.accounts[0],
    [state.accounts]
  );

  const toggleBalanceHidden = useCallback(() => {
    setState((prev) => ({ ...prev, balanceHidden: !prev.balanceHidden }));
  }, []);

  const setPrimaryAccount = useCallback(
    (accountId: string) => {
      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) => ({ ...a, isPrimary: a.id === accountId })),
      }));
      showToast('Rekening utama berhasil diperbarui', 'success');
    },
    [showToast]
  );

  const toggleFreezeCard = useCallback(
    (accountId: string) => {
      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === accountId ? { ...a, isFrozen: !a.isFrozen } : a
        ),
      }));
      showToast('Status kartu debit diperbarui', 'info');
    },
    [showToast]
  );

  const updateDailyLimit = useCallback(
    (accountId: string, limit: number) => {
      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === accountId ? { ...a, dailyLimit: limit } : a
        ),
      }));
      showToast(`Limit harian diatur ke ${formatRupiah(limit)}`, 'success');
    },
    [showToast]
  );

  const requestPinAndExecute = useCallback((tx: PendingTransaction) => {
    setPendingTx(tx);
  }, []);

  const cancelPin = useCallback(() => {
    setPendingTx(null);
    setIsProcessingTx(false);
  }, []);

  const confirmPinAndCommit = useCallback(
    (enteredPin: string): { ok: boolean; error?: string; transaction?: Transaction } => {
      if (!pendingTx) return { ok: false, error: 'Tidak ada transaksi aktif' };
      if (enteredPin !== state.user.pin) {
        return { ok: false, error: 'PIN BRImo yang Anda masukkan salah' };
      }

      const acc = state.accounts.find((a) => a.id === pendingTx.accountId) || primaryAccount;
      const totalAmount = pendingTx.amount + pendingTx.adminFee;

      if (pendingTx.direction === 'debit' && acc.balance < totalAmount) {
        return { ok: false, error: 'Saldo rekening tidak mencukupi' };
      }

      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        refNumber: generateRefNumber(),
        type: pendingTx.type,
        direction: pendingTx.direction,
        title: pendingTx.title,
        subtitle: pendingTx.subtitle,
        recipientName: pendingTx.recipientName,
        recipientBank: pendingTx.recipientBank,
        recipientAccount: pendingTx.recipientAccount,
        amount: pendingTx.amount,
        adminFee: pendingTx.adminFee,
        total: totalAmount,
        accountId: acc.id,
        accountName: acc.name,
        accountNumber: acc.formattedNumber,
        note: pendingTx.note,
        timestamp: new Date().toISOString(),
        status: 'Berhasil',
        category: pendingTx.category,
        tokenCode: pendingTx.generatePlnToken ? generatePlnToken() : undefined,
        extraFields: pendingTx.extraFields,
      };

      setIsProcessingTx(true);

      const currentPending = pendingTx;
      setTimeout(() => {
        setState((prev) => {
          const updatedAccounts = prev.accounts.map((a) => {
            if (a.id !== acc.id) return a;
            const delta = currentPending.direction === 'debit' ? -totalAmount : currentPending.amount;
            return { ...a, balance: Math.max(0, a.balance + delta) };
          });

          let updatedRecipients = prev.savedRecipients;
          if (currentPending.saveRecipient) {
            const sr = currentPending.saveRecipient;
            const exists = prev.savedRecipients.some(
              (r) => r.accountNumber === sr.accountNumber && r.bankCode === sr.bankCode
            );
            if (!exists) {
              updatedRecipients = [
                {
                  id: `rec-${Date.now()}`,
                  name: sr.name,
                  bankCode: sr.bankCode,
                  bankName: sr.bankName,
                  accountNumber: sr.accountNumber,
                  isFavorite: false,
                },
                ...prev.savedRecipients,
              ];
            }
          }

          const updatedUser: UserProfile = {
            ...prev.user,
            briPoin: prev.user.briPoin + Math.max(10, Math.floor(currentPending.amount / 10000)),
            brizziBalance:
              prev.user.brizziBalance + (currentPending.brizziTopUpAmount || 0),
            goldGrams: Math.max(
              0,
              Number((prev.user.goldGrams + (currentPending.goldDeltaGrams || 0)).toFixed(4))
            ),
          };

          const newNotif: NotificationItem = {
            id: `notif-${Date.now()}`,
            title: `${newTx.title} Berhasil`,
            body: `${newTx.title} sebesar ${formatRupiah(newTx.total)} ke ${newTx.recipientName} telah diproses. Ref: ${newTx.refNumber}.`,
            timestamp: newTx.timestamp,
            type: 'transaksi',
            read: false,
          };

          return {
            ...prev,
            user: updatedUser,
            accounts: updatedAccounts,
            transactions: [newTx, ...prev.transactions],
            savedRecipients: updatedRecipients,
            notifications: [newNotif, ...prev.notifications],
          };
        });

        setIsProcessingTx(false);
        setPendingTx(null);
        if (currentPending.onSuccessCustom) {
          currentPending.onSuccessCustom(newTx);
        } else {
          setActiveReceipt(newTx);
        }
      }, 950);

      return { ok: true, transaction: newTx };
    },
    [pendingTx, primaryAccount, state.accounts, state.user.pin]
  );

  const creditIncomingFunds = useCallback(
    (amount: number, senderName: string, note = 'Transfer QRIS Masuk'): Transaction => {
      const acc = primaryAccount;
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        refNumber: generateRefNumber(),
        type: 'incoming',
        direction: 'credit',
        title: 'Dana Masuk QRIS',
        subtitle: senderName,
        recipientName: state.user.name.toUpperCase(),
        recipientBank: 'BRI',
        recipientAccount: acc.formattedNumber,
        amount,
        adminFee: 0,
        total: amount,
        accountId: acc.id,
        accountName: acc.name,
        accountNumber: acc.formattedNumber,
        note,
        timestamp: new Date().toISOString(),
        status: 'Berhasil',
        category: 'Pemasukan',
      };

      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === acc.id ? { ...a, balance: a.balance + amount } : a
        ),
        transactions: [newTx, ...prev.transactions],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: `Dana Masuk ${formatRupiah(amount)}`,
            body: `Anda menerima dana sebesar ${formatRupiah(amount)} dari ${senderName} melalui QRIS Transfer.`,
            timestamp: newTx.timestamp,
            type: 'transaksi',
            read: false,
          },
          ...prev.notifications,
        ],
      }));

      showToast(`Dana masuk ${formatRupiah(amount)} diterima!`, 'success');
      return newTx;
    },
    [primaryAccount, showToast, state.user.name]
  );

  const changePin = useCallback(
    (newPin: string) => {
      setState((prev) => ({ ...prev, user: { ...prev.user, pin: newPin } }));
      showToast('PIN BRImo berhasil diubah', 'success');
    },
    [showToast]
  );

  const toggleBiometric = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, biometricEnabled: !prev.user.biometricEnabled },
    }));
  }, []);

  const toggleFastMenu = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, fastMenuEnabled: !prev.user.fastMenuEnabled },
    }));
  }, []);

  const toggleAutoHideBalance = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, autoHideBalance: !prev.user.autoHideBalance },
    }));
  }, []);

  const setLanguage = useCallback(
    (language: Language) => {
      setState((prev) => ({ ...prev, language }));
      showToast(language === 'id' ? 'Bahasa diubah ke Indonesia' : 'Language changed to English', 'info');
    },
    [showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('Semua notifikasi ditandai dibaca', 'info');
  }, [showToast]);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(defaultState);
    setActiveReceipt(null);
    setPendingTx(null);
    showToast('Data simulasi BRImo berhasil di-reset ke awal', 'success');
  }, [showToast]);

  const value: BrimoContextValue = {
    ...state,
    isAuthenticated,
    showSplash,
    finishSplash,
    activeTab,
    setActiveTab,
    subScreen,
    openSubScreen,
    goBack,
    pendingTx,
    requestPinAndExecute,
    cancelPin,
    confirmPinAndCommit,
    activeReceipt,
    setActiveReceipt,
    login,
    logout,
    primaryAccount,
    toggleBalanceHidden,
    setPrimaryAccount,
    toggleFreezeCard,
    updateDailyLimit,
    changePin,
    toggleBiometric,
    toggleFastMenu,
    toggleAutoHideBalance,
    setLanguage,
    markNotificationRead,
    markAllNotificationsRead,
    unreadCount,
    creditIncomingFunds,
    resetDemoData,
    toasts,
    showToast,
    isProcessingTx,
  };

  return <BrimoContext.Provider value={value}>{children}</BrimoContext.Provider>;
};

export function useBrimo() {
  const ctx = useContext(BrimoContext);
  if (!ctx) throw new Error('useBrimo must be used within BrimoProvider');
  return ctx;
}
