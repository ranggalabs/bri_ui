import { Transaction } from '../types/brimo';
import { formatDateTimeIndo, formatRupiahSpace } from './format';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

/**
 * Generates an ultra-crisp, official-style BRImo Receipt PNG using native HTML5 Canvas.
 * Immune to Tailwind v4 oklch() / html2canvas bugs and works identically on iOS, Android, and Desktop!
 */
export async function renderReceiptToBlob(tx: Transaction): Promise<{
  blob: Blob;
  dataUrl: string;
  filename: string;
}> {
  // Ensure web font is ready if already loaded
  try {
    if (typeof document !== 'undefined' && document.fonts) {
      await document.fonts.ready;
    }
  } catch {
    // fallback to system sans-serif seamlessly
  }

  const W = 1080;
  const CARD_X = 64;
  const CARD_W = W - CARD_X * 2;
  const PAD_X = 56;
  const FONT = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  // Measure dynamic rows first so height fits every transaction perfectly without clipping
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) {
    throw new Error('Canvas 2D context tidak tersedia');
  }

  interface DetailRow {
    label: string;
    primary: string;
    secondary?: string;
    dividerBefore?: boolean;
    highlightValue?: boolean;
  }

  const rows: DetailRow[] = [
    {
      label: 'Nomor Referensi',
      primary: tx.refNumber,
    },
    {
      label: 'Sumber Dana',
      primary: tx.accountName,
      secondary: tx.accountNumber,
    },
    {
      label: 'Tujuan / Penerima',
      primary: tx.recipientName,
      secondary: `${tx.recipientBank} • ${tx.recipientAccount}`,
      dividerBefore: true,
    },
  ];

  if (tx.extraFields) {
    tx.extraFields.forEach((f) => {
      rows.push({
        label: f.label,
        primary: f.value,
      });
    });
  }

  if (tx.note) {
    rows.push({
      label: 'Catatan',
      primary: tx.note,
    });
  }

  rows.push(
    {
      label: 'Nominal',
      primary: formatRupiahSpace(tx.amount),
      dividerBefore: true,
    },
    {
      label: 'Biaya Admin',
      primary: tx.adminFee === 0 ? 'Gratis (Rp 0)' : formatRupiahSpace(tx.adminFee),
    },
    {
      label: 'Total Transaksi',
      primary: formatRupiahSpace(tx.total),
      dividerBefore: true,
      highlightValue: true,
    }
  );

  // Compute dynamic row heights
  const VALUE_MAX_W = CARD_W - PAD_X * 2 - 300;
  const computedRows = rows.map((row) => {
    mCtx.font = row.highlightValue ? `800 32px ${FONT}` : `700 28px ${FONT}`;
    const primaryLines = wrapText(mCtx, row.primary, VALUE_MAX_W);
    mCtx.font = `500 24px ${FONT}`;
    const secondaryLines = row.secondary ? wrapText(mCtx, row.secondary, VALUE_MAX_W) : [];

    const topPad = row.dividerBefore ? 36 : 16;
    const contentH =
      primaryLines.length * (row.highlightValue ? 40 : 36) +
      (secondaryLines.length > 0 ? secondaryLines.length * 30 + 6 : 0);
    const height = topPad + Math.max(36, contentH) + 14;
    return { ...row, primaryLines, secondaryLines, height, topPad };
  });

  const HEADER_H = 445;
  const CARD_START_Y = 345;
  const TOTAL_SECTION_H = 265;
  const TOKEN_BOX_H = tx.tokenCode ? 185 : 0;
  const DETAILS_H = computedRows.reduce((acc, r) => acc + r.height, 0) + 48;
  const CARD_FOOTER_H = 120;
  const CARD_H = TOTAL_SECTION_H + TOKEN_BOX_H + DETAILS_H + CARD_FOOTER_H;
  const H = CARD_START_Y + CARD_H + 88;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Gagal membuat canvas resi');
  }

  // 1. Background canvas (#F4F6FA)
  ctx.fillStyle = '#F4F6FA';
  ctx.fillRect(0, 0, W, H);

  // 2. Signature BRI Blue Gradient Header
  const headerGrad = ctx.createLinearGradient(0, 0, W, HEADER_H);
  headerGrad.addColorStop(0, '#003B73');
  headerGrad.addColorStop(0.5, '#00529C');
  headerGrad.addColorStop(1, '#1078CA');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, HEADER_H);

  // Subtle decorative circles on header
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, HEADER_H);
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.arc(W - 40, 40, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.beginPath();
  ctx.arc(60, HEADER_H - 20, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Top-left BRImo Emblem + Wordmark
  drawRoundedRect(ctx, 64, 52, 56, 56, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BRI', 92, 82);

  // Orange dot inside emblem
  ctx.fillStyle = '#F37021';
  ctx.beginPath();
  ctx.arc(108, 64, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // BRImo wordmark
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 38px ${FONT}`;
  ctx.fillText('BRImo', 136, 93);
  const wordW = ctx.measureText('BRImo').width;
  ctx.fillStyle = '#F37021';
  ctx.beginPath();
  ctx.arc(136 + wordW + 9, 86, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Top-right label
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText('BUKTI TRANSAKSI', W - 64, 88);

  // 4. Center Green Checkmark Badge
  const cx = W / 2;
  const cy = 166;
  ctx.fillStyle = 'rgba(52, 211, 153, 0.25)';
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // Crisp Checkmark stroke
  ctx.beginPath();
  ctx.moveTo(cx - 18, cy + 2);
  ctx.lineTo(cx - 5, cy + 15);
  ctx.lineTo(cx + 20, cy - 13);
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // 5. Status Title & Timestamp
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 40px ${FONT}`;
  ctx.fillText('Transaksi Berhasil', cx, 260);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = `500 24px ${FONT}`;
  ctx.fillText(formatDateTimeIndo(tx.timestamp), cx, 298);

  // 6. Floating White Receipt Card with soft elevation shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 56, 117, 0.14)';
  ctx.shadowBlur = 38;
  ctx.shadowOffsetY = 14;
  drawRoundedRect(ctx, CARD_X, CARD_START_Y, CARD_W, CARD_H, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Subtle card border
  drawRoundedRect(ctx, CARD_X, CARD_START_Y, CARD_W, CARD_H, 36);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#E4E7EC';
  ctx.stroke();

  // Clip inside card for watermark & footer strip
  ctx.save();
  drawRoundedRect(ctx, CARD_X, CARD_START_Y, CARD_W, CARD_H, 36);
  ctx.clip();

  // Diagonal BRImo Watermark
  ctx.save();
  ctx.translate(W / 2, CARD_START_Y + CARD_H / 2 + 40);
  ctx.rotate((-14 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(0, 82, 156, 0.035)';
  ctx.font = `900 180px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BRImo', 0, 0);
  ctx.restore();

  // 7. Total Amount Section inside Card
  let cursorY = CARD_START_Y + 62;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#667085';
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText(tx.title.toUpperCase(), cx, cursorY);

  cursorY += 74;
  ctx.fillStyle = '#00529C';
  ctx.font = `800 62px ${FONT}`;
  ctx.fillText(formatRupiahSpace(tx.total), cx, cursorY);

  // BRIpoin Pill
  const poin = Math.max(10, Math.floor(tx.amount / 10000));
  const poinText = `+${poin} BRIpoin didapatkan`;
  ctx.font = `700 22px ${FONT}`;
  const pillW = ctx.measureText(poinText).width + 52;
  const pillY = cursorY + 26;
  drawRoundedRect(ctx, cx - pillW / 2, pillY, pillW, 46, 23);
  ctx.fillStyle = '#ECFDF5';
  ctx.fill();
  ctx.fillStyle = '#047857';
  ctx.textBaseline = 'middle';
  ctx.fillText(poinText, cx, pillY + 24);
  ctx.textBaseline = 'alphabetic';

  // Perforated dashed ticket divider + circular cutouts
  const dividerY = CARD_START_Y + TOTAL_SECTION_H;
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(CARD_X + 28, dividerY);
  ctx.lineTo(CARD_X + CARD_W - 28, dividerY);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#D0D5DD';
  ctx.stroke();
  ctx.restore();

  // Ticket side notches
  ctx.fillStyle = '#F4F6FA';
  ctx.beginPath();
  ctx.arc(CARD_X, dividerY, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(CARD_X + CARD_W, dividerY, 20, 0, Math.PI * 2);
  ctx.fill();

  cursorY = dividerY + 26;

  // 8. Optional PLN Token Highlight Box
  if (tx.tokenCode) {
    const boxX = CARD_X + PAD_X;
    const boxW = CARD_W - PAD_X * 2;
    const boxH = 148;
    drawRoundedRect(ctx, boxX, cursorY + 12, boxW, boxH, 24);
    ctx.fillStyle = '#FFF7ED';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FDBA74';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#C2410C';
    ctx.font = `800 22px ${FONT}`;
    ctx.fillText('NOMOR TOKEN / STROOM PLN', cx, cursorY + 58);

    ctx.fillStyle = '#101828';
    ctx.font = `800 36px ${FONT}`;
    ctx.fillText(tx.tokenCode, cx, cursorY + 118);

    cursorY += TOKEN_BOX_H;
  }

  // 9. Detail Rows
  const leftX = CARD_X + PAD_X;
  const rightX = CARD_X + CARD_W - PAD_X;

  computedRows.forEach((row) => {
    if (row.dividerBefore) {
      const lineY = cursorY + 12;
      ctx.save();
      if (row.highlightValue) ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(leftX, lineY);
      ctx.lineTo(rightX, lineY);
      ctx.lineWidth = 2;
      ctx.strokeStyle = row.highlightValue ? '#D0D5DD' : '#F2F4F7';
      ctx.stroke();
      ctx.restore();
    }

    const rowY = cursorY + row.topPad + 22;

    // Label on left
    ctx.textAlign = 'left';
    ctx.fillStyle = row.highlightValue ? '#101828' : '#667085';
    ctx.font = row.highlightValue ? `800 30px ${FONT}` : `500 26px ${FONT}`;
    ctx.fillText(row.label, leftX, rowY, 275);

    // Value(s) on right
    ctx.textAlign = 'right';
    ctx.fillStyle = row.highlightValue ? '#00529C' : '#101828';
    ctx.font = row.highlightValue ? `800 34px ${FONT}` : `700 28px ${FONT}`;

    let valY = rowY;
    row.primaryLines.forEach((line, idx) => {
      ctx.fillText(line, rightX, valY + idx * (row.highlightValue ? 40 : 36), VALUE_MAX_W);
    });

    if (row.secondaryLines.length > 0) {
      valY += row.primaryLines.length * 36 + 4;
      ctx.fillStyle = '#667085';
      ctx.font = `500 23px ${FONT}`;
      row.secondaryLines.forEach((line, idx) => {
        ctx.fillText(line, rightX, valY + idx * 30, VALUE_MAX_W);
      });
    }

    cursorY += row.height;
  });

  // 10. Official Footer Strip inside Card
  const footerY = CARD_START_Y + CARD_H - CARD_FOOTER_H;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(CARD_X, footerY, CARD_W, CARD_FOOTER_H);
  ctx.beginPath();
  ctx.moveTo(CARD_X, footerY);
  ctx.lineTo(CARD_X + CARD_W, footerY);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#F2F4F7';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#667085';
  ctx.font = `500 21px ${FONT}`;
  ctx.fillText(
    'Resi ini merupakan bukti transaksi sah yang diterbitkan secara elektronik oleh BRImo.',
    cx,
    footerY + 48
  );
  ctx.fillStyle = '#98A2B3';
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText(
    'PT Bank Rakyat Indonesia (Persero) Tbk berizin dan diawasi OJK & Bank Indonesia.',
    cx,
    footerY + 82
  );

  ctx.restore(); // end card clip

  const filename = `BRImo-Bukti-Transaksi-${tx.refNumber}.png`;
  const dataUrl = canvas.toDataURL('image/png');

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Gagal membuat file gambar PNG'));
    }, 'image/png');
  });

  return { blob, dataUrl, filename };
}

export function triggerBlobDownload(blob: Blob, dataUrl: string, filename: string) {
  try {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  } catch {
    // Fallback via dataUrl if createObjectURL fails on any restricted WebView
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
