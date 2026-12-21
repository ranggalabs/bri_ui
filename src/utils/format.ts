import { Language } from '../types/brimo';

export function formatRupiah(amount: number, withDecimals = false): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: withDecimals ? 2 : 0,
    maximumFractionDigits: withDecimals ? 2 : 0,
  }).format(abs);
  return `${amount < 0 ? '-' : ''}Rp${formatted}`;
}

export function formatRupiahSpace(amount: number, withDecimals = false): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: withDecimals ? 2 : 0,
    maximumFractionDigits: withDecimals ? 2 : 0,
  }).format(abs);
  return `${amount < 0 ? '-' : ''}Rp ${formatted}`;
}

export function formatNumber(amount: number): string {
  return new Intl.NumberFormat('id-ID').format(Math.round(amount));
}

const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const MONTHS_FULL_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatDateTimeIndo(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, '0');
  const mon = MONTHS_ID[d.getMonth()];
  const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${day} ${mon} ${year}, ${hh}:${mm}:${ss} WIB`;
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, '0');
  const mon = MONTHS_ID[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${mon} ${year}`;
}

export function formatFullDateGroup(iso: string): string {
  const d = new Date(iso);
  const day = d.getDate();
  const mon = MONTHS_FULL_ID[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${mon} ${year}`;
}

export function formatTimeOnly(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} WIB`;
}

export function generateRefNumber(): string {
  let out = '9';
  for (let i = 0; i < 11; i++) {
    out += Math.floor(Math.random() * 10).toString();
  }
  return out;
}

export function generatePlnToken(): string {
  const groups: string[] = [];
  for (let g = 0; g < 5; g++) {
    let chunk = '';
    for (let i = 0; i < 4; i++) {
      chunk += Math.floor(Math.random() * 10).toString();
    }
    groups.push(chunk);
  }
  return groups.join('-');
}

export function generateAccessCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += Math.floor(Math.random() * 10).toString();
  }
  return code;
}

export function getGreeting(lang: Language = 'id'): string {
  const hour = new Date().getHours();
  if (lang === 'en') {
    if (hour < 12) return 'Good Morning,';
    if (hour < 17) return 'Good Afternoon,';
    return 'Good Evening,';
  }
  if (hour < 11) return 'Selamat Pagi,';
  if (hour < 15) return 'Selamat Siang,';
  if (hour < 18) return 'Selamat Sore,';
  return 'Selamat Malam,';
}

export function detectProvider(phone: string): {
  name: string;
  color: string;
  bg: string;
} {
  const clean = phone.replace(/\D/g, '');
  const prefix = clean.startsWith('62') ? '0' + clean.slice(2, 5) : clean.slice(0, 4);
  if (['0811', '0812', '0813', '0821', '0822', '0823', '0852', '0853'].includes(prefix)) {
    return { name: 'Telkomsel', color: '#E11D48', bg: '#FFF1F2' };
  }
  if (prefix === '0851') {
    return { name: 'by.U', color: '#0284C7', bg: '#E0F2FE' };
  }
  if (['0814', '0815', '0816', '0855', '0856', '0857', '0858'].includes(prefix)) {
    return { name: 'Indosat IM3', color: '#D97706', bg: '#FEF3C7' };
  }
  if (['0817', '0818', '0819', '0859', '0877', '0878'].includes(prefix)) {
    return { name: 'XL Axiata', color: '#1D4ED8', bg: '#DBEAFE' };
  }
  if (['0831', '0832', '0833', '0838'].includes(prefix)) {
    return { name: 'AXIS', color: '#7C3AED', bg: '#EDE9FE' };
  }
  if (['0895', '0896', '0897', '0898', '0899'].includes(prefix)) {
    return { name: 'Tri (3)', color: '#DB2777', bg: '#FCE7F3' };
  }
  if (['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889'].includes(prefix)) {
    return { name: 'Smartfren', color: '#BE123C', bg: '#FFE4E6' };
  }
  return { name: 'Telkomsel', color: '#00529C', bg: '#E8F3FC' };
}

const DUMMY_NAMES = [
  'AHMAD FAUZAN HAKIM',
  'SITI RAHMAWATI PUTRI',
  'BUDI SANTOSO WIJAYA',
  'DEWI ANGGRAINI LESTARI',
  'MUHAMMAD RIZKY PRATAMA',
  'NADIA KUSUMA WARDANI',
  'HENDRA GUNAWAN SAPUTRA',
  'PUTRI AULIA RAMADHANI',
  'DIMAS ARYO NUGROHO',
  'CLARA MELISSA TANUWIDJAJA',
  'FAJAR KURNIAWAN',
  'INTAN PERMATASARI',
];

export function lookupDummyRecipientName(accountNumber: string): string {
  const digits = accountNumber.replace(/\D/g, '');
  if (!digits) return 'NASABAH BRI';
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    sum += digits.charCodeAt(i) * (i + 3);
  }
  return DUMMY_NAMES[sum % DUMMY_NAMES.length];
}

export function maskAccountNumber(num: string): string {
  const clean = num.replace(/\D/g, '');
  if (clean.length <= 4) return num;
  return '•••• •••• ' + clean.slice(-4);
}
