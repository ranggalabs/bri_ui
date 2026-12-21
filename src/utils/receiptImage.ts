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
 * Generates an ultra-crisp, full-screen portrait (1080px wide, min 1920px tall)
 * official-style BRImo Receipt PNG that mirrors ReceiptModal 1:1 with zero top/bottom cropping.
 */
export async function renderReceiptToBlob(tx: Transaction): Promise<{
  blob: Blob;
  dataUrl: string;
  filename: string;
}> {
  try {
    if (typeof document !== 'undefined' && document.fonts) {
      await document.fonts.ready;
    }
  } catch {
    // fallback gracefully
  }

  const W = 1080;
  const CARD_X = 48;
  const CARD_W = W - CARD_X * 2; // 984px
  const PAD_X = 54;
  const FONT =
    '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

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
    dashedDivider?: boolean;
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
      dashedDivider: true,
      highlightValue: true,
    }
  );

  // Measure every row using exact top-aligned heights so nothing ever overlaps or clips
  const LABEL_MAX_W = 290;
  const VALUE_MAX_W = CARD_W - PAD_X * 2 - LABEL_MAX_W - 28;

  const computedRows = rows.map((row) => {
    const primaryLineH = row.highlightValue ? 44 : 38;
    const secondaryLineH = 32;

    mCtx.font = row.highlightValue ? `800 34px ${FONT}` : `700 28px ${FONT}`;
    const primaryLines = wrapText(mCtx, row.primary, VALUE_MAX_W);

    mCtx.font = `500 24px ${FONT}`;
    const secondaryLines = row.secondary ? wrapText(mCtx, row.secondary, VALUE_MAX_W) : [];

    const topPad = row.dividerBefore ? 44 : 18;
    const bottomPad = row.highlightValue ? 24 : 18;
    const contentH =
      primaryLines.length * primaryLineH +
      (secondaryLines.length > 0 ? secondaryLines.length * secondaryLineH + 6 : 0);
    const height = topPad + Math.max(38, contentH) + bottomPad;

    return {
      ...row,
      primaryLines,
      secondaryLines,
      primaryLineH,
      secondaryLineH,
      topPad,
      height,
    };
  });

  // Wrap card footer notice cleanly
  mCtx.font = `500 22px ${FONT}`;
  const noticeLines = wrapText(
    mCtx,
    'Resi ini merupakan bukti transaksi sah yang diterbitkan secara elektronik oleh BRImo.',
    CARD_W - PAD_X * 2
  );

  // Exact full-screen portrait geometry (mirrors website ReceiptModal 1:1)
  const HEADER_H = 590;
  const CARD_START_Y = 474;
  const TOTAL_SECTION_H = 304;
  const TOKEN_BOX_H = tx.tokenCode ? 208 : 0;
  const DETAILS_TOP_PAD = 36;
  const DETAILS_BOTTOM_PAD = 36;
  const DETAILS_ROWS_H = computedRows.reduce((acc, r) => acc + r.height, 0);
  const DETAILS_H = DETAILS_TOP_PAD + DETAILS_ROWS_H + DETAILS_BOTTOM_PAD;
  const CARD_FOOTER_H = 64 + noticeLines.length * 32;
  const CARD_H = TOTAL_SECTION_H + TOKEN_BOX_H + DETAILS_H + CARD_FOOTER_H;

  // Full-screen smartphone proportion (at least 1080x1920 9:16, expands naturally if taller)
  const BOTTOM_SAFE_AREA = 160;
  const H = Math.max(1920, CARD_START_Y + CARD_H + BOTTOM_SAFE_AREA);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Gagal membuat canvas resi');
  }

  const cx = W / 2;

  // 1. Full canvas background (#F4F6FA)
  ctx.fillStyle = '#F4F6FA';
  ctx.fillRect(0, 0, W, H);

  // 2. Signature BRI Blue Gradient Header (with generous top & bottom breathing room)
  const headerGrad = ctx.createLinearGradient(0, 0, W, HEADER_H);
  headerGrad.addColorStop(0, '#003B73');
  headerGrad.addColorStop(0.48, '#00529C');
  headerGrad.addColorStop(1, '#1078CA');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, HEADER_H);

  // Decorative concentric rings inside header
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, HEADER_H);
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.beginPath();
  ctx.arc(W - 30, 50, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
  ctx.beginPath();
  ctx.arc(55, HEADER_H - 10, 175, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Top Header Bar — BRImo Logo & Badge (generous top margin y=76)
  const logoY = 76;
  drawRoundedRect(ctx, 56, logoY, 60, 60, 15);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 21px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BRI', 86, logoY + 31);

  ctx.fillStyle = '#F37021';
  ctx.beginPath();
  ctx.arc(103, logoY + 13, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 40px ${FONT}`;
  ctx.fillText('BRImo', 132, logoY + 31);
  const wordW = ctx.measureText('BRImo').width;
  ctx.fillStyle = '#F37021';
  ctx.beginPath();
  ctx.arc(132 + wordW + 10, logoY + 37, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Right pill: BUKTI TRANSAKSI
  const pillLabel = 'BUKTI TRANSAKSI';
  ctx.font = `700 21px ${FONT}`;
  const topPillW = ctx.measureText(pillLabel).width + 40;
  drawRoundedRect(ctx, W - 56 - topPillW, logoY + 10, topPillW, 42, 21);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pillLabel, W - 56 - topPillW / 2, logoY + 31);

  // 4. Center Green Success Checkmark Badge
  const checkY = 238;
  ctx.fillStyle = 'rgba(52, 211, 153, 0.22)';
  ctx.beginPath();
  ctx.arc(cx, checkY, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.arc(cx, checkY, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 21, checkY + 2);
  ctx.lineTo(cx - 6, checkY + 18);
  ctx.lineTo(cx + 24, checkY - 15);
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // 5. Status Title & Timestamp
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 46px ${FONT}`;
  ctx.fillText('Transaksi Berhasil', cx, 326);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = `500 26px ${FONT}`;
  ctx.fillText(formatDateTimeIndo(tx.timestamp), cx, 388);

  // 6. Floating White Receipt Card
  ctx.save();
  ctx.shadowColor = 'rgba(0, 56, 117, 0.13)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 14;
  drawRoundedRect(ctx, CARD_X, CARD_START_Y, CARD_W, CARD_H, 40);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, CARD_X, CARD_START_Y, CARD_W, CARD_H, 40);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#E4E7EC';
  ctx.stroke();

  // Clip content inside rounded card
  ctx.save();
  drawRoundedRect(ctx, CARD_X, CARD_START_Y, CARD_W, CARD_H, 40);
  ctx.clip();

  // Subtle Diagonal BRImo Watermark
  ctx.save();
  ctx.translate(cx, CARD_START_Y + CARD_H / 2 + 20);
  ctx.rotate((-14 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(0, 82, 156, 0.032)';
  ctx.font = `900 190px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BRImo', 0, 0);
  ctx.restore();

  // 7. Total Amount Section
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#667085';
  ctx.font = `700 25px ${FONT}`;
  ctx.fillText(tx.title.toUpperCase(), cx, CARD_START_Y + 54, CARD_W - 80);

  ctx.fillStyle = '#00529C';
  ctx.font = `800 66px ${FONT}`;
  ctx.fillText(formatRupiahSpace(tx.total), cx, CARD_START_Y + 104, CARD_W - 80);

  // BRIpoin Pill
  const poin = Math.max(10, Math.floor(tx.amount / 10000));
  const poinText = `+${poin} BRIpoin didapatkan`;
  ctx.font = `700 24px ${FONT}`;
  const poinPillW = ctx.measureText(poinText).width + 58;
  const poinPillY = CARD_START_Y + 202;
  drawRoundedRect(ctx, cx - poinPillW / 2, poinPillY, poinPillW, 50, 25);
  ctx.fillStyle = '#ECFDF5';
  ctx.fill();
  ctx.fillStyle = '#047857';
  ctx.textBaseline = 'middle';
  ctx.fillText(poinText, cx, poinPillY + 26);

  // Perforated Ticket Divider + Circular Notches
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

  ctx.fillStyle = '#F4F6FA';
  ctx.beginPath();
  ctx.arc(CARD_X, dividerY, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(CARD_X + CARD_W, dividerY, 22, 0, Math.PI * 2);
  ctx.fill();

  let cursorY = dividerY;

  // 8. Optional PLN Token Highlight Box
  if (tx.tokenCode) {
    const boxX = CARD_X + PAD_X;
    const boxW = CARD_W - PAD_X * 2;
    const boxY = cursorY + 34;
    const boxH = 154;
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 24);
    ctx.fillStyle = '#FFF7ED';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FDBA74';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#C2410C';
    ctx.font = `800 22px ${FONT}`;
    ctx.fillText('NOMOR TOKEN / STROOM PLN', cx, boxY + 28);

    ctx.fillStyle = '#101828';
    ctx.font = `800 38px ${FONT}`;
    ctx.fillText(tx.tokenCode, cx, boxY + 74, boxW - 40);

    cursorY += TOKEN_BOX_H;
  }

  // 9. Detail Rows (exact top-baseline layout)
  cursorY += DETAILS_TOP_PAD;
  const leftX = CARD_X + PAD_X;
  const rightX = CARD_X + CARD_W - PAD_X;

  computedRows.forEach((row) => {
    if (row.dividerBefore) {
      const lineY = cursorY + 14;
      ctx.save();
      if (row.dashedDivider) ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(leftX, lineY);
      ctx.lineTo(rightX, lineY);
      ctx.lineWidth = 2;
      ctx.strokeStyle = row.dashedDivider ? '#D0D5DD' : '#F2F4F7';
      ctx.stroke();
      ctx.restore();
    }

    const rowTopY = cursorY + row.topPad;

    // Label (left)
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = row.highlightValue ? '#101828' : '#667085';
    ctx.font = row.highlightValue ? `800 30px ${FONT}` : `500 26px ${FONT}`;
    ctx.fillText(row.label, leftX, rowTopY + (row.highlightValue ? 2 : 3), LABEL_MAX_W);

    // Value(s) (right)
    ctx.textAlign = 'right';
    ctx.fillStyle = row.highlightValue ? '#00529C' : '#101828';
    ctx.font = row.highlightValue ? `800 34px ${FONT}` : `700 28px ${FONT}`;

    let valY = rowTopY;
    row.primaryLines.forEach((line, idx) => {
      ctx.fillText(line, rightX, valY + idx * row.primaryLineH, VALUE_MAX_W);
    });

    if (row.secondaryLines.length > 0) {
      valY += row.primaryLines.length * row.primaryLineH + 6;
      ctx.fillStyle = '#667085';
      ctx.font = `500 24px ${FONT}`;
      row.secondaryLines.forEach((line, idx) => {
        ctx.fillText(line, rightX, valY + idx * row.secondaryLineH, VALUE_MAX_W);
      });
    }

    cursorY += row.height;
  });

  // 10. Official Card Footer Strip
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
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#667085';
  ctx.font = `500 22px ${FONT}`;
  noticeLines.forEach((line, idx) => {
    ctx.fillText(line, cx, footerY + 30 + idx * 32);
  });

  ctx.restore(); // end rounded card clip

  // 11. Bottom Full-Screen Regulatory Footer (cleanly anchored near bottom of full-screen canvas)
  const bottomFooterY = H - 102;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#475467';
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText('PT Bank Rakyat Indonesia (Persero) Tbk • Contact BRI 1500017', cx, bottomFooterY);

  ctx.fillStyle = '#98A2B3';
  ctx.font = `500 20px ${FONT}`;
  ctx.fillText(
    'Berizin dan diawasi oleh OJK & Bank Indonesia serta merupakan peserta penjaminan LPS.',
    cx,
    bottomFooterY + 34
  );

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
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
