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
 * Computes full-screen smartphone portrait height for a 1080px-wide receipt canvas.
 * Matches the current phone's exact aspect ratio when opened on mobile (eliminating
 * top/bottom black letterboxing bars in Android/iOS Gallery), and defaults to 1080x2340
 * (9:19.5 modern full-screen smartphone ratio) on desktop browsers.
 */
function getFullScreenTargetHeight(canvasWidth: number): number {
  const defaultRatio = 2340 / 1080; // 2.1667 (9:19.5 modern smartphone full-screen)
  if (typeof window === 'undefined' || !window.screen) {
    return Math.round(canvasWidth * defaultRatio);
  }
  const sw = window.screen.width;
  const sh = window.screen.height;
  // Use device portrait ratio when running on a mobile/portrait device
  if (sh > sw && sw > 0) {
    const deviceRatio = sh / sw;
    const clamped = Math.min(2.28, Math.max(1.95, deviceRatio));
    return Math.round(canvasWidth * clamped);
  }
  return Math.round(canvasWidth * defaultRatio);
}

/**
 * Generates an ultra-crisp, full-screen smartphone (1080 x 2340+ px)
 * official-style BRImo Receipt PNG with zero black bars or cropping on mobile & desktop.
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
  const CARD_X = 44;
  const CARD_W = W - CARD_X * 2; // 992px
  const PAD_X = 56;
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
    statusBadge?: boolean;
  }

  const rows: DetailRow[] = [
    {
      label: 'Status Transaksi',
      primary: tx.status,
      statusBadge: true,
    },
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

  // Measure rows with roomy mobile-screen vertical rhythm
  const LABEL_MAX_W = 300;
  const VALUE_MAX_W = CARD_W - PAD_X * 2 - LABEL_MAX_W - 28;

  const computedRows = rows.map((row) => {
    const primaryLineH = row.highlightValue ? 48 : 42;
    const secondaryLineH = 34;

    mCtx.font = row.highlightValue ? `800 38px ${FONT}` : `700 30px ${FONT}`;
    const primaryLines = wrapText(mCtx, row.primary, VALUE_MAX_W);

    mCtx.font = `500 25px ${FONT}`;
    const secondaryLines = row.secondary ? wrapText(mCtx, row.secondary, VALUE_MAX_W) : [];

    const topPad = row.dividerBefore ? 50 : 24;
    const bottomPad = row.highlightValue ? 28 : 22;
    const contentH =
      primaryLines.length * primaryLineH +
      (secondaryLines.length > 0 ? secondaryLines.length * secondaryLineH + 8 : 0);
    const height = topPad + Math.max(44, contentH) + bottomPad;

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
  mCtx.font = `500 23px ${FONT}`;
  const noticeLines = wrapText(
    mCtx,
    'Resi ini merupakan bukti transaksi sah yang diterbitkan secara elektronik oleh BRImo.',
    CARD_W - PAD_X * 2
  );

  // Full-screen modern smartphone portrait geometry (1080 x 2340+)
  const HEADER_H = 690;
  const CARD_START_Y = 548;
  const TOTAL_SECTION_H = 340;
  const TOKEN_BOX_H = tx.tokenCode ? 220 : 0;
  const DETAILS_TOP_PAD = 44;
  const DETAILS_BOTTOM_PAD = 44;
  const DETAILS_ROWS_H = computedRows.reduce((acc, r) => acc + r.height, 0);
  const DETAILS_H = DETAILS_TOP_PAD + DETAILS_ROWS_H + DETAILS_BOTTOM_PAD;
  const CARD_FOOTER_H = 74 + noticeLines.length * 34;
  const naturalCardH = TOTAL_SECTION_H + TOKEN_BOX_H + DETAILS_H + CARD_FOOTER_H;

  const BOTTOM_SAFE_AREA = 210;
  const minFullScreenH = getFullScreenTargetHeight(W);
  const H = Math.max(minFullScreenH, CARD_START_Y + naturalCardH + BOTTOM_SAFE_AREA);

  // Stretch card slightly if extra vertical space exists so the receipt fills the full phone screen gracefully
  const maxBalancedCardH = H - CARD_START_Y - BOTTOM_SAFE_AREA;
  const extraSpace = Math.max(0, maxBalancedCardH - naturalCardH);
  const CARD_H = naturalCardH + Math.min(extraSpace, 180);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Gagal membuat canvas resi');
  }

  const cx = W / 2;

  // 1. Full-screen canvas background (#F4F6FA)
  ctx.fillStyle = '#F4F6FA';
  ctx.fillRect(0, 0, W, H);

  // 2. Signature BRI Blue Gradient Header
  const headerGrad = ctx.createLinearGradient(0, 0, W, HEADER_H);
  headerGrad.addColorStop(0, '#003B73');
  headerGrad.addColorStop(0.48, '#00529C');
  headerGrad.addColorStop(1, '#1078CA');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, HEADER_H);

  // Decorative subtle circles inside header
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, HEADER_H);
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.beginPath();
  ctx.arc(W - 20, 60, 230, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
  ctx.beginPath();
  ctx.arc(40, HEADER_H - 10, 195, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Top Header Bar — BRImo Logo & Badge (comfortable full-screen top safe padding)
  const logoY = 92;
  drawRoundedRect(ctx, 56, logoY, 64, 64, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 22px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BRI', 88, logoY + 33);

  ctx.fillStyle = '#F37021';
  ctx.beginPath();
  ctx.arc(106, logoY + 14, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 44px ${FONT}`;
  ctx.fillText('BRImo', 138, logoY + 33);
  const wordW = ctx.measureText('BRImo').width;
  ctx.fillStyle = '#F37021';
  ctx.beginPath();
  ctx.arc(138 + wordW + 10, logoY + 40, 6, 0, Math.PI * 2);
  ctx.fill();

  // Right pill: BUKTI TRANSAKSI
  const pillLabel = 'BUKTI TRANSAKSI';
  ctx.font = `700 22px ${FONT}`;
  const topPillW = ctx.measureText(pillLabel).width + 44;
  drawRoundedRect(ctx, W - 56 - topPillW, logoY + 10, topPillW, 46, 23);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pillLabel, W - 56 - topPillW / 2, logoY + 33);

  // 4. Center Green Success Checkmark Badge
  const checkY = 282;
  ctx.fillStyle = 'rgba(52, 211, 153, 0.22)';
  ctx.beginPath();
  ctx.arc(cx, checkY, 76, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.arc(cx, checkY, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 7.5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 24, checkY + 2);
  ctx.lineTo(cx - 7, checkY + 20);
  ctx.lineTo(cx + 26, checkY - 17);
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // 5. Status Title & Timestamp
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 50px ${FONT}`;
  ctx.fillText('Transaksi Berhasil', cx, 382);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = `500 28px ${FONT}`;
  ctx.fillText(formatDateTimeIndo(tx.timestamp), cx, 450);

  // 6. Floating White Receipt Card
  ctx.save();
  ctx.shadowColor = 'rgba(0, 56, 117, 0.13)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 16;
  drawRoundedRect(ctx, CARD_X, CARD_START_Y, CARD_W, CARD_H, 42);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, CARD_X, CARD_START_Y, CARD_W, CARD_H, 42);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#E4E7EC';
  ctx.stroke();

  // Clip content inside rounded card
  ctx.save();
  drawRoundedRect(ctx, CARD_X, CARD_START_Y, CARD_W, CARD_H, 42);
  ctx.clip();

  // Subtle Diagonal BRImo Watermark
  ctx.save();
  ctx.translate(cx, CARD_START_Y + CARD_H / 2 + 20);
  ctx.rotate((-14 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(0, 82, 156, 0.032)';
  ctx.font = `900 200px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BRImo', 0, 0);
  ctx.restore();

  // 7. Total Amount Section
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#667085';
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText(tx.title.toUpperCase(), cx, CARD_START_Y + 60, CARD_W - 80);

  ctx.fillStyle = '#00529C';
  ctx.font = `800 74px ${FONT}`;
  ctx.fillText(formatRupiahSpace(tx.total), cx, CARD_START_Y + 112, CARD_W - 80);

  // BRIpoin Pill
  const poin = Math.max(10, Math.floor(tx.amount / 10000));
  const poinText = `+${poin} BRIpoin didapatkan`;
  ctx.font = `700 25px ${FONT}`;
  const poinPillW = ctx.measureText(poinText).width + 62;
  const poinPillY = CARD_START_Y + 224;
  drawRoundedRect(ctx, cx - poinPillW / 2, poinPillY, poinPillW, 54, 27);
  ctx.fillStyle = '#ECFDF5';
  ctx.fill();
  ctx.fillStyle = '#047857';
  ctx.textBaseline = 'middle';
  ctx.fillText(poinText, cx, poinPillY + 28);

  // Perforated Ticket Divider + Circular Notches
  const dividerY = CARD_START_Y + TOTAL_SECTION_H;
  ctx.save();
  ctx.setLineDash([13, 11]);
  ctx.beginPath();
  ctx.moveTo(CARD_X + 30, dividerY);
  ctx.lineTo(CARD_X + CARD_W - 30, dividerY);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#D0D5DD';
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#F4F6FA';
  ctx.beginPath();
  ctx.arc(CARD_X, dividerY, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(CARD_X + CARD_W, dividerY, 24, 0, Math.PI * 2);
  ctx.fill();

  let cursorY = dividerY;

  // 8. Optional PLN Token Highlight Box
  if (tx.tokenCode) {
    const boxX = CARD_X + PAD_X;
    const boxW = CARD_W - PAD_X * 2;
    const boxY = cursorY + 38;
    const boxH = 162;
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 26);
    ctx.fillStyle = '#FFF7ED';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FDBA74';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#C2410C';
    ctx.font = `800 23px ${FONT}`;
    ctx.fillText('NOMOR TOKEN / STROOM PLN', cx, boxY + 30);

    ctx.fillStyle = '#101828';
    ctx.font = `800 40px ${FONT}`;
    ctx.fillText(tx.tokenCode, cx, boxY + 78, boxW - 40);

    cursorY += TOKEN_BOX_H;
  }

  // 9. Detail Rows (evenly distributed with crisp top-baseline math)
  const extraPerRow =
    CARD_H > naturalCardH ? (CARD_H - naturalCardH) / Math.max(1, computedRows.length + 1) : 0;

  cursorY += DETAILS_TOP_PAD + extraPerRow * 0.5;
  const leftX = CARD_X + PAD_X;
  const rightX = CARD_X + CARD_W - PAD_X;

  computedRows.forEach((row) => {
    if (row.dividerBefore) {
      const lineY = cursorY + 16;
      ctx.save();
      if (row.dashedDivider) ctx.setLineDash([11, 9]);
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
    ctx.font = row.highlightValue ? `800 32px ${FONT}` : `500 28px ${FONT}`;
    ctx.fillText(row.label, leftX, rowTopY + (row.highlightValue ? 3 : 2), LABEL_MAX_W);

    if (row.statusBadge) {
      // Green verified pill for Status Transaksi
      ctx.font = `800 24px ${FONT}`;
      const badgeW = ctx.measureText(row.primary).width + 44;
      const badgeH = 44;
      drawRoundedRect(ctx, rightX - badgeW, rowTopY - 4, badgeW, badgeH, 22);
      ctx.fillStyle = '#ECFDF5';
      ctx.fill();
      ctx.fillStyle = '#047857';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.primary, rightX - badgeW / 2, rowTopY - 4 + badgeH / 2 + 1);
      ctx.textBaseline = 'top';
    } else {
      // Value(s) (right)
      ctx.textAlign = 'right';
      ctx.fillStyle = row.highlightValue ? '#00529C' : '#101828';
      ctx.font = row.highlightValue ? `800 38px ${FONT}` : `700 30px ${FONT}`;

      let valY = rowTopY;
      row.primaryLines.forEach((line, idx) => {
        ctx.fillText(line, rightX, valY + idx * row.primaryLineH, VALUE_MAX_W);
      });

      if (row.secondaryLines.length > 0) {
        valY += row.primaryLines.length * row.primaryLineH + 6;
        ctx.fillStyle = '#667085';
        ctx.font = `500 25px ${FONT}`;
        row.secondaryLines.forEach((line, idx) => {
          ctx.fillText(line, rightX, valY + idx * row.secondaryLineH, VALUE_MAX_W);
        });
      }
    }

    cursorY += row.height + extraPerRow;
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
  ctx.font = `500 23px ${FONT}`;
  noticeLines.forEach((line, idx) => {
    ctx.fillText(line, cx, footerY + 36 + idx * 34);
  });

  ctx.restore(); // end rounded card clip

  // 11. Full-Screen Bottom Brand & Regulatory Footer
  const bottomFooterY = H - 134;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#344054';
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText('PT Bank Rakyat Indonesia (Persero) Tbk • Contact BRI 1500017', cx, bottomFooterY);

  ctx.fillStyle = '#667085';
  ctx.font = `500 21px ${FONT}`;
  ctx.fillText(
    'Berizin dan diawasi oleh OJK & Bank Indonesia serta merupakan peserta penjaminan LPS.',
    cx,
    bottomFooterY + 38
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
