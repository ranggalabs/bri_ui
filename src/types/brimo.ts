export type Language = 'id' | 'en';

export type BottomTab = 'home' | 'mutasi' | 'qris' | 'aktivitas' | 'akun';

export type SubScreen =
  | null
  | 'rekeningku'
  | 'transfer'
  | 'briva'
  | 'ewallet'
  | 'pulsa'
  | 'tagihan'
  | 'tarik_tunai'
  | 'brizzi'
  | 'investasi'
  | 'lifestyle'
  | 'catatan_keuangan'
  | 'lainnya'
  | 'notifikasi'
  | 'bantuan';

export interface Account {
  id: string;
  name: string;
  productType: 'BritAma' | 'Simpedes' | 'BritAma Rencana';
  number: string;
  formattedNumber: string;
  balance: number;
  cardNumber: string;
  cardHolder: string;
  cardTier: string;
  cardNetwork: 'Mastercard' | 'GPN';
  cardExpiry: string;
  isPrimary: boolean;
  isFrozen: boolean;
  dailyLimit: number;
  branch: string;
}

export type TransactionType =
  | 'transfer'
  | 'briva'
  | 'ewallet'
  | 'pulsa'
  | 'data'
  | 'qris'
  | 'pln'
  | 'pdam'
  | 'bpjs'
  | 'internet'
  | 'tarik_tunai'
  | 'setor_tunai'
  | 'brizzi'
  | 'emas_beli'
  | 'emas_jual'
  | 'lifestyle'
  | 'incoming';

export type TransactionCategory =
  | 'Transfer'
  | 'Belanja & QRIS'
  | 'Tagihan'
  | 'Top Up'
  | 'Investasi'
  | 'Tarik Tunai'
  | 'Lifestyle'
  | 'Pemasukan';

export interface Transaction {
  id: string;
  refNumber: string;
  type: TransactionType;
  direction: 'debit' | 'credit';
  title: string;
  subtitle: string;
  recipientName: string;
  recipientBank: string;
  recipientAccount: string;
  amount: number;
  adminFee: number;
  total: number;
  accountId: string;
  accountName: string;
  accountNumber: string;
  note?: string;
  timestamp: string;
  status: 'Berhasil' | 'Diproses' | 'Gagal';
  category: TransactionCategory;
  tokenCode?: string;
  extraFields?: Array<{ label: string; value: string }>;
}

export interface PendingTransaction {
  type: TransactionType;
  direction: 'debit' | 'credit';
  title: string;
  subtitle: string;
  recipientName: string;
  recipientBank: string;
  recipientAccount: string;
  amount: number;
  adminFee: number;
  accountId: string;
  note?: string;
  category: TransactionCategory;
  extraFields?: Array<{ label: string; value: string }>;
  saveRecipient?: {
    name: string;
    bankCode: string;
    bankName: string;
    accountNumber: string;
  };
  brizziTopUpAmount?: number;
  goldDeltaGrams?: number;
  generatePlnToken?: boolean;
  onSuccessCustom?: (tx: Transaction) => void;
}

export interface SavedRecipient {
  id: string;
  name: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  isFavorite?: boolean;
}

export interface SavedEwallet {
  id: string;
  provider: 'DANA' | 'GoPay' | 'OVO' | 'ShopeePay' | 'LinkAja';
  phone: string;
  name: string;
}

export interface SavedBriva {
  id: string;
  number: string;
  merchant: string;
  customerName: string;
  amount: number;
  description: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: 'transaksi' | 'promo' | 'keamanan';
  read: boolean;
}

export interface UserProfile {
  name: string;
  shortName: string;
  username: string;
  email: string;
  phone: string;
  briPoin: number;
  pin: string;
  biometricEnabled: boolean;
  fastMenuEnabled: boolean;
  autoHideBalance: boolean;
  brizziNumber: string;
  brizziBalance: number;
  goldGrams: number;
  goldBuyPricePerGram: number;
  goldSellPricePerGram: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  variant?: 'info' | 'success' | 'error';
}
