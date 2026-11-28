/**
 * BaoGiaQR — Export Engine:
 * 1) Crisp Vector A4 PDF (native @media print with zero UI chrome)
 * 2) Direct HD PNG Image Renderer (Pure HTML5 Canvas — ready to drop into Zalo / Messenger / WhatsApp!)
 * 3) Shareable Client Payment Link (#view=...) 100% serverless via URL hash!
 */
import { formatMoney, amountInWords, buildVietQrUrl, VN_BANKS } from './banks.js';

// --- Compact Shareable URL Encoding (UTF-8 safe base64url) ---
export function encodeShareState(doc) {
  // Strip heavy base64 images if >45KB so URL stays clean & shareable on Zalo/Messenger
  const slim = {
    v: 1,
    t: doc.docType,
    n: doc.docNumber,
    d: doc.issueDate,
    du: doc.dueDate,
    c: doc.currency,
    l: doc.lang,
    th: doc.theme,
    ac: doc.accentColor,
    sn: doc.senderName,
    st: doc.senderTax,
    sp: doc.senderPhone,
    se: doc.senderEmail,
    sa: doc.senderAddress,
    cn: doc.clientName,
    cc: doc.clientCompany,
    cp: doc.clientPhone,
    ca: doc.clientAddress,
    it: (doc.items || []).map((x) => [x.desc, x.unit, x.qty, x.price]),
    dp: doc.discountPct,
    vp: doc.vatPct,
    dep: doc.depositPaid,
    bk: doc.bankCode,
    ba: doc.bankAccount,
    bo: doc.bankOwner,
    pp: doc.paypalOrIban,
    nt: doc.notes,
    pro: doc.hideWatermark ? 1 : 0,
  };
  const json = JSON.stringify(slim);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeShareState(encoded) {
  try {
    let b64 = String(encoded || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const s = JSON.parse(new TextDecoder().decode(bytes));
    if (!s || s.v !== 1) return null;
    return {
      docType: s.t || 'quote',
      docNumber: s.n || 'BG-2026-001',
      issueDate: s.d || '',
      dueDate: s.du || '',
      currency: s.c || 'VND',
      lang: s.l || 'vi',
      theme: s.th || 'classic',
      accentColor: s.ac || '#1d4ed8',
      senderName: s.sn || '',
      senderTax: s.st || '',
      senderPhone: s.sp || '',
      senderEmail: s.se || '',
      senderAddress: s.sa || '',
      clientName: s.cn || '',
      clientCompany: s.cc || '',
      clientPhone: s.cp || '',
      clientAddress: s.ca || '',
      items: Array.isArray(s.it)
        ? s.it.map((row) => ({ desc: row[0] || '', unit: row[1] || '', qty: Number(row[2]) || 1, price: Number(row[3]) || 0 }))
        : [],
      discountPct: Number(s.dp) || 0,
      vatPct: Number(s.vp) || 0,
      depositPaid: Number(s.dep) || 0,
      bankCode: s.bk || 'MB',
      bankAccount: s.ba || '',
      bankOwner: s.bo || '',
      paypalOrIban: s.pp || '',
      notes: s.nt || '',
      hideWatermark: Boolean(s.pro),
    };
  } catch {
    return null;
  }
}

export function computeTotals(doc) {
  const subtotal = (doc.items || []).reduce((acc, it) => acc + (Number(it.qty) || 0) * (Number(it.price) || 0), 0);
  const discountAmt = subtotal * ((Number(doc.discountPct) || 0) / 100);
  const afterDiscount = Math.max(0, subtotal - discountAmt);
  const vatAmt = afterDiscount * ((Number(doc.vatPct) || 0) / 100);
  const grandTotal = afterDiscount + vatAmt;
  const deposit = Math.max(0, Number(doc.depositPaid) || 0);
  const balanceDue = Math.max(0, grandTotal - deposit);
  return { subtotal, discountAmt, afterDiscount, vatAmt, grandTotal, deposit, balanceDue };
}

// --- Pure HTML5 Canvas HD PNG Renderer (1240px wide, crisp Zalo/Messenger ready!) ---
function loadImageSafe(src, crossOrigin = false) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    if (crossOrigin) img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 5000);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = src;
  });
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

export async function exportDocumentToPng(doc, opts = {}) {
  const isPro = Boolean(opts.isPro);
  const isEn = doc.lang === 'en';
  const totals = computeTotals(doc);
  const accent = doc.accentColor || '#1d4ed8';

  const W = 1240;
  const PAD = 72;
  const items = doc.items || [];
  const estHeight = Math.max(1520, 960 + items.length * 64 + (doc.notes ? 140 : 0));

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = estHeight;
  const ctx = canvas.getContext('2d');

  // Crisp White Paper Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, estHeight);

  // Top Accent Bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, 14);

  let y = 66;

  // Logo (Pro)
  let logoOffset = 0;
  if (isPro && doc.logoDataUrl) {
    const logoImg = await loadImageSafe(doc.logoDataUrl, false);
    if (logoImg) {
      const maxH = 74;
      const ratio = Math.min(180 / logoImg.width, maxH / logoImg.height);
      ctx.drawImage(logoImg, PAD, y, logoImg.width * ratio, logoImg.height * ratio);
      logoOffset = logoImg.width * ratio + 24;
    }
  }

  // Sender Info (Left)
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 30px "Segoe UI", Arial, sans-serif';
  ctx.fillText(doc.senderName || (isEn ? 'YOUR COMPANY' : 'CÔNG TY / FREELANCER'), PAD + logoOffset, y + 28);

  ctx.fillStyle = '#475569';
  ctx.font = '400 18px "Segoe UI", Arial, sans-serif';
  let sy = y + 58;
  const senderLines = [
    doc.senderTax ? `${isEn ? 'Tax ID' : 'MST'}: ${doc.senderTax}` : '',
    [doc.senderPhone, doc.senderEmail].filter(Boolean).join('  •  '),
    doc.senderAddress,
  ].filter(Boolean);
  for (const line of senderLines) {
    ctx.fillText(line, PAD + logoOffset, sy);
    sy += 26;
  }

  // Doc Title (Right)
  const titleMapVi = { quote: 'BẢNG BÁO GIÁ', invoice: 'HÓA ĐƠN BÁN HÀNG', payment: 'ĐỀ NGHỊ THANH TOÁN', receipt: 'PHIẾU THU TIỀN' };
  const titleMapEn = { quote: 'QUOTATION', invoice: 'INVOICE', payment: 'PAYMENT REQUEST', receipt: 'PAYMENT RECEIPT' };
  const docTitle = (isEn ? titleMapEn : titleMapVi)[doc.docType] || (isEn ? 'INVOICE' : 'BẢNG BÁO GIÁ');

  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = '800 36px "Segoe UI", Arial, sans-serif';
  ctx.fillText(docTitle, W - PAD, y + 32);

  ctx.fillStyle = '#334155';
  ctx.font = '600 19px "Segoe UI", Arial, sans-serif';
  ctx.fillText(`${isEn ? 'No:' : 'Số:'} ${doc.docNumber || 'BG-001'}`, W - PAD, y + 64);
  ctx.font = '400 17px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#64748b';
  if (doc.issueDate) ctx.fillText(`${isEn ? 'Date:' : 'Ngày lập:'} ${doc.issueDate}`, W - PAD, y + 90);
  if (doc.dueDate) ctx.fillText(`${isEn ? 'Valid / Due:' : 'Hạn thanh toán:'} ${doc.dueDate}`, W - PAD, y + 114);
  ctx.textAlign = 'left';

  y = Math.max(sy, y + 132) + 22;

  // Divider
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(PAD, y, W - PAD * 2, 2);
  y += 28;

  // Client Card
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(PAD, y, W - PAD * 2, 118, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '700 14px "Segoe UI", Arial, sans-serif';
  ctx.fillText(isEn ? 'BILL TO / CLIENT' : 'KÍNH GỬI KHÁCH HÀNG', PAD + 22, y + 28);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText([doc.clientName, doc.clientCompany].filter(Boolean).join(' — ') || (isEn ? 'Valued Client' : 'Quý Khách Hàng'), PAD + 22, y + 60);

  ctx.fillStyle = '#475569';
  ctx.font = '400 17px "Segoe UI", Arial, sans-serif';
  ctx.fillText([doc.clientPhone, doc.clientAddress].filter(Boolean).join('  •  '), PAD + 22, y + 92);

  y += 146;

  // Table Header
  const colX = [PAD + 14, PAD + 68, W - PAD - 430, W - PAD - 320, W - PAD - 190, W - PAD - 14];
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(PAD, y, W - PAD * 2, 46, 8);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 16px "Segoe UI", Arial, sans-serif';
  ctx.fillText('#', colX[0], y + 29);
  ctx.fillText(isEn ? 'Description' : 'Hạng mục / Dịch vụ', colX[1], y + 29);
  ctx.fillText(isEn ? 'Unit' : 'ĐVT', colX[2], y + 29);
  ctx.textAlign = 'right';
  ctx.fillText(isEn ? 'Qty' : 'SL', colX[3], y + 29);
  ctx.fillText(isEn ? 'Unit Price' : 'Đơn giá', colX[4], y + 29);
  ctx.fillText(isEn ? 'Amount' : 'Thành tiền', colX[5], y + 29);
  ctx.textAlign = 'left';

  y += 52;

  // Table Rows
  ctx.font = '400 17px "Segoe UI", Arial, sans-serif';
  items.forEach((item, idx) => {
    const descLines = wrapText(ctx, item.desc || '-', (W - PAD * 2) - 520);
    const rowH = Math.max(46, descLines.length * 24 + 18);
    if (idx % 2 === 1) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(PAD, y, W - PAD * 2, rowH);
    }
    ctx.fillStyle = '#64748b';
    ctx.fillText(String(idx + 1), colX[0], y + 29);
    ctx.fillStyle = '#0f172a';
    descLines.forEach((ln, li) => {
      ctx.fillText(ln, colX[1], y + 29 + li * 23);
    });
    ctx.fillStyle = '#475569';
    ctx.fillText(item.unit || '', colX[2], y + 29);
    ctx.textAlign = 'right';
    ctx.fillText(String(item.qty || 0), colX[3], y + 29);
    ctx.fillText(formatMoney(item.price, doc.currency), colX[4], y + 29);
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 17px "Segoe UI", Arial, sans-serif';
    ctx.fillText(formatMoney((Number(item.qty) || 0) * (Number(item.price) || 0), doc.currency), colX[5], y + 29);
    ctx.font = '400 17px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(PAD, y + rowH - 1, W - PAD * 2, 1);
    y += rowH;
  });

  y += 24;

  // Bottom 2-column section: Left = VietQR / Payment Info, Right = Summary Totals
  const summaryW = 460;
  const summaryX = W - PAD - summaryW;
  const leftW = W - PAD * 2 - summaryW - 36;
  const bottomStartY = y;

  // Draw Summary Box (Right)
  let ry = bottomStartY;
  const drawSummaryRow = (label, val, bold = false, color = '#0f172a', big = false) => {
    ctx.fillStyle = bold ? color : '#475569';
    ctx.font = `${bold ? '700' : '400'} ${big ? 21 : 17}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText(label, summaryX + 16, ry + 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = color;
    ctx.font = `${bold ? '800' : '600'} ${big ? 24 : 18}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText(val, W - PAD - 16, ry + 24);
    ctx.textAlign = 'left';
    ry += big ? 42 : 32;
  };

  drawSummaryRow(isEn ? 'Subtotal' : 'Tạm tính', formatMoney(totals.subtotal, doc.currency));
  if (totals.discountAmt > 0) {
    drawSummaryRow(`${isEn ? 'Discount' : 'Chiết khấu'} (${doc.discountPct}%)`, `-${formatMoney(totals.discountAmt, doc.currency)}`, false, '#dc2626');
  }
  if (totals.vatAmt > 0) {
    drawSummaryRow(`VAT (${doc.vatPct}%)`, `+${formatMoney(totals.vatAmt, doc.currency)}`);
  }

  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.roundRect(summaryX, ry + 4, summaryW, 54, 10);
  ctx.fill();
  ry += 12;
  drawSummaryRow(
    totals.deposit > 0 ? (isEn ? 'Total' : 'Tổng cộng') : (isEn ? 'TOTAL DUE' : 'TỔNG THANH TOÁN'),
    formatMoney(totals.grandTotal, doc.currency),
    true,
    accent,
    true
  );

  if (totals.deposit > 0) {
    ry += 6;
    drawSummaryRow(isEn ? 'Deposit Paid' : 'Đã đặt cọc', `-${formatMoney(totals.deposit, doc.currency)}`, false, '#16a34a');
    drawSummaryRow(isEn ? 'BALANCE DUE' : 'CÒN PHẢI THANH TOÁN', formatMoney(totals.balanceDue, doc.currency), true, '#dc2626', true);
  }

  // Amount in words
  ry += 8;
  ctx.fillStyle = '#64748b';
  ctx.font = 'italic 15px "Segoe UI", Arial, sans-serif';
  const wordsText = `${isEn ? 'In words:' : 'Bằng chữ:'} ${amountInWords(totals.balanceDue || totals.grandTotal, doc.currency, doc.lang)}`;
  for (const wl of wrapText(ctx, wordsText, summaryW - 16)) {
    ctx.fillText(wl, summaryX + 12, ry + 16);
    ry += 22;
  }

  // Payment & Dynamic VietQR Box (Left)
  let ly = bottomStartY;
  const hasBank = Boolean(doc.bankCode && doc.bankAccount);
  if (hasBank || doc.paypalOrIban) {
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(PAD, ly, leftW, 210, 14);
    ctx.fill();
    ctx.stroke();

    let textX = PAD + 20;
    if (hasBank && doc.currency === 'VND') {
      const qrUrl = buildVietQrUrl({
        bankCode: doc.bankCode,
        accountNo: doc.bankAccount,
        accountName: doc.bankOwner,
        amount: totals.balanceDue || totals.grandTotal,
        addInfo: doc.docNumber || 'THANH TOAN',
      });
      const qrImg = await loadImageSafe(qrUrl, true);
      if (qrImg) {
        ctx.drawImage(qrImg, PAD + 14, ly + 14, 152, 182);
        textX = PAD + 182;
      }
    }

    const bankObj = VN_BANKS.find((b) => b.code === doc.bankCode);
    ctx.fillStyle = accent;
    ctx.font = '700 15px "Segoe UI", Arial, sans-serif';
    ctx.fillText(isEn ? 'PAYMENT DETAILS' : 'QUÉT MÃ VIETQR THANH TOÁN', textX, ly + 36);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 18px "Segoe UI", Arial, sans-serif';
    let py = ly + 68;
    if (hasBank) {
      ctx.fillText(bankObj ? bankObj.name : doc.bankCode, textX, py);
      py += 28;
      ctx.font = '700 21px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.fillText(`STK: ${doc.bankAccount}`, textX, py);
      py += 28;
      if (doc.bankOwner) {
        ctx.font = '600 16px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#475569';
        ctx.fillText(doc.bankOwner.toUpperCase(), textX, py);
        py += 26;
      }
      ctx.font = '500 15px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.fillText(`${isEn ? 'Ref:' : 'Nội dung CK:'} ${doc.docNumber}`, textX, py);
    } else if (doc.paypalOrIban) {
      for (const ln of wrapText(ctx, doc.paypalOrIban, leftW - 36)) {
        ctx.fillText(ln, textX, py);
        py += 26;
      }
    }
    ly += 224;
  }

  y = Math.max(ly, ry) + 28;

  // Notes
  if (doc.notes) {
    ctx.fillStyle = '#334155';
    ctx.font = '700 16px "Segoe UI", Arial, sans-serif';
    ctx.fillText(isEn ? 'Notes & Terms:' : 'Ghi chú & Điều khoản:', PAD, y);
    y += 24;
    ctx.fillStyle = '#475569';
    ctx.font = '400 15px "Segoe UI", Arial, sans-serif';
    for (const rawLine of String(doc.notes).split('\n')) {
      for (const ln of wrapText(ctx, rawLine, W - PAD * 2)) {
        ctx.fillText(ln, PAD, y);
        y += 22;
      }
    }
    y += 14;
  }

  // Signature / Stamp (PRO)
  if (isPro && (doc.signatureDataUrl || doc.stampCompany)) {
    const sigX = W - PAD - 280;
    ctx.fillStyle = '#334155';
    ctx.font = '700 16px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isEn ? 'Authorized Signature' : 'Đại diện xác nhận', sigX + 120, y + 18);
    ctx.textAlign = 'left';

    if (doc.signatureDataUrl) {
      const sigImg = await loadImageSafe(doc.signatureDataUrl, false);
      if (sigImg) ctx.drawImage(sigImg, sigX + 20, y + 26, 200, 82);
    }
    if (doc.stampCompany) {
      // Draw authentic circular red stamp directly on canvas!
      const cx = sigX + 120;
      const cy = y + 72;
      ctx.save();
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.78)';
      ctx.fillStyle = 'rgba(220, 38, 38, 0.82)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.font = '700 11px "Segoe UI", Arial, sans-serif';
      const stName = String(doc.stampCompany).toUpperCase().slice(0, 22);
      ctx.fillText(stName, cx, cy - 4);
      if (doc.senderTax) {
        ctx.font = '700 10px "Segoe UI", Arial, sans-serif';
        ctx.fillText(`MST: ${doc.senderTax}`, cx, cy + 12);
      }
      ctx.restore();
    }
    y += 130;
  }

  // Watermark (Free tier only — removed 100% for PRO!)
  if (!isPro) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 14px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      isEn
        ? 'Created free with BaoGiaQR — baogiaqr.pages.dev (Free Invoice & QR Generator)'
        : 'Tạo miễn phí bằng BaoGiaQR — baogiaqr.pages.dev (Báo giá & Hóa đơn VietQR tự động)',
      W / 2,
      y + 34
    );
    ctx.textAlign = 'left';
    y += 56;
  } else {
    y += 30;
  }

  // Crop canvas tightly to exact content height
  const finalH = Math.min(estHeight, Math.max(900, y + 24));
  const out = document.createElement('canvas');
  out.width = W;
  out.height = finalH;
  out.getContext('2d').drawImage(canvas, 0, 0);

  return new Promise((resolve, reject) => {
    try {
      const dataUrl = out.toDataURL('image/png', 1.0);
      const a = document.createElement('a');
      const safeName = (doc.docNumber || 'BaoGiaQR').replace(/[^a-zA-Z0-9_-]/g, '_');
      a.download = `${safeName}.png`;
      a.href = dataUrl;
      a.click();
      resolve({ ok: true, filename: `${safeName}.png` });
    } catch (err) {
      reject(err);
    }
  });
}

export function exportHistoryToCsv(records) {
  const headers = ['Ma_Chung_Tu', 'Loai', 'Ngay_Lap', 'Khach_Hang', 'Cong_Ty', 'Tien_Te', 'Tong_Tien', 'Da_Coc', 'Con_Lai'];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [headers.join(',')];
  for (const r of records) {
    const t = computeTotals(r);
    rows.push([
      r.docNumber,
      r.docType,
      r.issueDate,
      r.clientName,
      r.clientCompany,
      r.currency,
      Math.round(t.grandTotal),
      Math.round(t.deposit),
      Math.round(t.balanceDue),
    ].map(esc).join(','));
  }
  const blob = new Blob(['\ufeff' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `BaoGiaQR_DoanhThu_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
