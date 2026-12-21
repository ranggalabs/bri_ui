export interface ParsedQrMerchant {
  id: string;
  name: string;
  city: string;
  nmid: string;
  amount: number | null;
  rawPayload: string;
  isEmvQris: boolean;
  source: 'camera' | 'gallery' | 'demo';
}

function parseTlv(payload: string): Record<string, string> {
  const result: Record<string, string> = {};
  let idx = 0;
  while (idx + 4 <= payload.length) {
    const tag = payload.slice(idx, idx + 2);
    const lenStr = payload.slice(idx + 2, idx + 4);
    const len = parseInt(lenStr, 10);
    if (Number.isNaN(len) || len < 0 || idx + 4 + len > payload.length) {
      break;
    }
    const val = payload.slice(idx + 4, idx + 4 + len);
    result[tag] = val;
    idx += 4 + len;
  }
  return result;
}

/**
 * Parses real Indonesian EMVCo QRIS payloads (starts with "000201")
 * AND gracefully handles any regular QR code (URL, text, JSON, payment string)
 * so any QR scanned in a demo/classroom works end-to-end!
 */
export function parseScannedQr(
  rawData: string,
  source: 'camera' | 'gallery' = 'camera'
): ParsedQrMerchant {
  const trimmed = rawData.trim();

  // Check if standard EMVCo / QRIS payload (Payload Format Indicator 000201)
  if (trimmed.startsWith('000201')) {
    const tags = parseTlv(trimmed);
    const merchantName = tags['59']?.trim() || 'MERCHANT QRIS';
    const merchantCity = tags['60']?.trim() || 'INDONESIA';

    // Extract NMID from Tag 51 (National Merchant Account) or Tag 26..45
    let nmid = 'ID102500881920';
    const subTag51 = tags['51'] ? parseTlv(tags['51']) : null;
    if (subTag51?.['02']) {
      nmid = subTag51['02'];
    } else {
      for (let t = 26; t <= 45; t++) {
        const key = String(t);
        if (tags[key]) {
          const sub = parseTlv(tags[key]);
          if (sub['02']) {
            nmid = sub['02'];
            break;
          }
          if (sub['01']) {
            nmid = sub['01'];
          }
        }
      }
    }

    // Dynamic amount from Tag 54 (Transaction Amount)
    let amount: number | null = null;
    if (tags['54']) {
      const parsedAmt = Math.round(parseFloat(tags['54']));
      if (!Number.isNaN(parsedAmt) && parsedAmt > 0) {
        amount = parsedAmt;
      }
    }

    return {
      id: `qr-${Date.now()}`,
      name: merchantName.toUpperCase(),
      city: merchantCity.toUpperCase(),
      nmid,
      amount,
      rawPayload: trimmed,
      isEmvQris: true,
      source,
    };
  }

  // Fallback for any non-EMVCo QR code (URLs, plain text, student demo QRs)
  let displayName = trimmed;
  let city = 'QR TERVERIFIKASI';

  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const u = new URL(trimmed);
      displayName = u.hostname.replace(/^www\./, '').toUpperCase();
      city = 'QR WEB / MERCHANT';
    } else if (trimmed.length > 32) {
      displayName = trimmed.slice(0, 32).toUpperCase() + '…';
    } else {
      displayName = trimmed.toUpperCase();
    }
  } catch {
    displayName = trimmed.slice(0, 32).toUpperCase() || 'MERCHANT QR';
  }

  return {
    id: `qr-${Date.now()}`,
    name: displayName,
    city,
    nmid: `QR-${Math.abs(hashString(trimmed)).toString().slice(0, 10)}`,
    amount: null,
    rawPayload: trimmed,
    isEmvQris: false,
    source,
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h;
}

function tlv(tag: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${tag}${len}${value}`;
}

function crc16Ccitt(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Generates a genuinely valid Indonesian EMVCo QRIS string with CRC-16 checksum
 * so another phone or BRImo web instance can scan it live!
 */
export function buildPersonalQrisPayload(opts: {
  name: string;
  city?: string;
  nmid?: string;
  amount?: number | null;
}): string {
  const cleanName = opts.name.toUpperCase().slice(0, 25);
  const cleanCity = (opts.city || 'JAKARTA SELATAN').toUpperCase().slice(0, 15);
  const nmid = opts.nmid || 'ID1026048291504';

  const merchantAccount26 =
    tlv('00', 'ID.CO.BRI.WWW') + tlv('01', '9360000201048291504') + tlv('02', nmid) + tlv('03', 'UMI');
  const nationalId51 = tlv('00', 'ID.CO.QRIS.WWW') + tlv('02', nmid) + tlv('03', 'UMI');

  let body =
    tlv('00', '01') +
    tlv('01', opts.amount && opts.amount > 0 ? '12' : '11') +
    tlv('26', merchantAccount26) +
    tlv('51', nationalId51) +
    tlv('52', '5411') +
    tlv('53', '360');

  if (opts.amount && opts.amount > 0) {
    body += tlv('54', String(Math.round(opts.amount)));
  }

  body += tlv('58', 'ID') + tlv('59', cleanName) + tlv('60', cleanCity) + tlv('61', '12190') + '6304';

  return body + crc16Ccitt(body);
}
