/**
 * BaoGiaQR — Danh sách ngân hàng chuẩn NAPAS VietQR (45+ ngân hàng phổ biến tại Việt Nam)
 * & tiện ích đọc số tiền bằng chữ (Tiếng Việt + Tiếng Anh).
 */
export const VN_BANKS = [
  { code: 'MB', name: 'MB Bank (Quân Đội)' },
  { code: 'VCB', name: 'Vietcombank' },
  { code: 'TCB', name: 'Techcombank' },
  { code: 'BIDV', name: 'BIDV' },
  { code: 'ICB', name: 'VietinBank' },
  { code: 'ACB', name: 'ACB (Á Châu)' },
  { code: 'VPB', name: 'VPBank' },
  { code: 'TPB', name: 'TPBank' },
  { code: 'VBA', name: 'Agribank' },
  { code: 'STB', name: 'Sacombank' },
  { code: 'VIB', name: 'VIB (Quốc Tế)' },
  { code: 'HDB', name: 'HDBank' },
  { code: 'MSB', name: 'MSB (Hàng Hải)' },
  { code: 'SHB', name: 'SHB (Sài Gòn - Hà Nội)' },
  { code: 'OCB', name: 'OCB (Phương Đông)' },
  { code: 'EIB', name: 'Eximbank' },
  { code: 'LPB', name: 'LPBank (Lộc Phát)' },
  { code: 'SEAB', name: 'SeABank' },
  { code: 'SCB', name: 'SCB' },
  { code: 'NAB', name: 'Nam A Bank' },
  { code: 'ABB', name: 'ABBank' },
  { code: 'BAB', name: 'Bac A Bank' },
  { code: 'PVCB', name: 'PVcomBank' },
  { code: 'NCB', name: 'NCB (Quốc Dân)' },
  { code: 'SHBVN', name: 'Shinhan Bank' },
  { code: 'WOORI', name: 'Woori Bank' },
  { code: 'HSBC', name: 'HSBC Việt Nam' },
  { code: 'CAKE', name: 'CAKE by VPBank' },
  { code: 'UBANK', name: 'Ubank by VPBank' },
  { code: 'TIMO', name: 'Timo Digital Bank' },
  { code: 'VIETBANK', name: 'VietBank' },
  { code: 'KLB', name: 'KienlongBank' },
  { code: 'BVB', name: 'BaoViet Bank' },
  { code: 'PGB', name: 'PGBank' },
  { code: 'VCCB', name: 'BVBank (Bản Việt)' },
  { code: 'SGICB', name: 'SaigonBank' },
  { code: 'COOPBANK', name: 'Co-opBank' },
  { code: 'CIMB', name: 'CIMB Bank' },
  { code: 'UOB', name: 'UOB Việt Nam' },
  { code: 'SCVN', name: 'Standard Chartered' },
  { code: 'PBVN', name: 'Public Bank' },
  { code: 'IVB', name: 'Indovina Bank' },
  { code: 'VRB', name: 'VRB (Việt - Nga)' },
  { code: 'CBB', name: 'CBBank' },
  { code: 'GPB', name: 'GPBank' },
];

export const CURRENCIES = {
  VND: { symbol: 'đ', locale: 'vi-VN', decimals: 0, position: 'suffix' },
  USD: { symbol: '$', locale: 'en-US', decimals: 2, position: 'prefix' },
  EUR: { symbol: '€', locale: 'en-US', decimals: 2, position: 'prefix' },
};

export function formatMoney(amount, currency = 'VND') {
  const num = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const spec = CURRENCIES[currency] || CURRENCIES.VND;
  if (currency === 'VND') {
    return `${Math.round(num).toLocaleString('vi-VN')}đ`;
  }
  const formatted = num.toLocaleString('en-US', {
    minimumFractionDigits: spec.decimals,
    maximumFractionDigits: spec.decimals,
  });
  return `${spec.symbol}${formatted}`;
}

export function buildVietQrUrl({ bankCode, accountNo, accountName, amount, addInfo, template = 'compact2' }) {
  const cleanBank = String(bankCode || '').trim().toUpperCase();
  const cleanAcc = String(accountNo || '').replace(/\s+/g, '');
  if (!cleanBank || !cleanAcc) return '';
  const params = new URLSearchParams();
  const amt = Math.max(0, Math.round(Number(amount) || 0));
  if (amt > 0) params.set('amount', String(amt));
  if (addInfo) params.set('addInfo', String(addInfo).trim().slice(0, 60));
  if (accountName) params.set('accountName', String(accountName).trim().slice(0, 60));
  return `https://img.vietqr.io/image/${encodeURIComponent(cleanBank)}-${encodeURIComponent(cleanAcc)}-${template}.png?${params.toString()}`;
}

// Đọc số tiền bằng chữ tiếng Việt chuẩn kế toán
const VN_DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const VN_UNITS = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];

function readThreeDigitsVN(n, showZeroHundred) {
  const tr = Math.floor(n / 100);
  const ch = Math.floor((n % 100) / 10);
  const dv = n % 10;
  const parts = [];
  if (tr > 0 || showZeroHundred) {
    parts.push(`${VN_DIGITS[tr]} trăm`);
  }
  if (ch > 1) {
    parts.push(`${VN_DIGITS[ch]} mươi`);
    if (dv === 1) parts.push('mốt');
    else if (dv === 4) parts.push('tư');
    else if (dv === 5) parts.push('lăm');
    else if (dv > 0) parts.push(VN_DIGITS[dv]);
  } else if (ch === 1) {
    parts.push('mười');
    if (dv === 5) parts.push('lăm');
    else if (dv > 0) parts.push(VN_DIGITS[dv]);
  } else if (dv > 0) {
    if (tr > 0 || showZeroHundred) parts.push('lẻ');
    parts.push(VN_DIGITS[dv]);
  }
  return parts.join(' ');
}

export function numberToVietnameseWords(amount) {
  const n = Math.round(Math.abs(Number(amount) || 0));
  if (n === 0) return 'Không đồng';
  const groups = [];
  let temp = n;
  while (temp > 0) {
    groups.push(temp % 1000);
    temp = Math.floor(temp / 1000);
  }
  const parts = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (g > 0) {
      const showZero = i < groups.length - 1;
      parts.push(`${readThreeDigitsVN(g, showZero)} ${VN_UNITS[i]}`.trim());
    }
  }
  const sentence = parts.join(' ').replace(/\s+/g, ' ').trim();
  return `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)} đồng chẵn`;
}

// English currency words for USD / EUR invoices
const EN_ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const EN_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const EN_SCALES = ['', 'Thousand', 'Million', 'Billion'];

function readThreeDigitsEN(n) {
  const parts = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h > 0) parts.push(`${EN_ONES[h]} Hundred`);
  if (rem >= 20) {
    parts.push(EN_TENS[Math.floor(rem / 10)] + (rem % 10 ? `-${EN_ONES[rem % 10]}` : ''));
  } else if (rem > 0) {
    parts.push(EN_ONES[rem]);
  }
  return parts.join(' ');
}

export function numberToEnglishWords(amount, currency = 'USD') {
  const val = Math.abs(Number(amount) || 0);
  const dollars = Math.floor(val);
  const cents = Math.round((val - dollars) * 100);
  const unitName = currency === 'EUR' ? 'Euros' : 'US Dollars';
  if (dollars === 0 && cents === 0) return `Zero ${unitName}`;
  const groups = [];
  let temp = dollars;
  while (temp > 0) {
    groups.push(temp % 1000);
    temp = Math.floor(temp / 1000);
  }
  const parts = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] > 0) parts.push(`${readThreeDigitsEN(groups[i])} ${EN_SCALES[i]}`.trim());
  }
  const mainText = parts.length ? `${parts.join(' ')} ${unitName}` : `Zero ${unitName}`;
  return cents > 0 ? `${mainText} and ${cents}/100` : `${mainText} Only`;
}

export function amountInWords(amount, currency = 'VND', lang = 'vi') {
  if (currency === 'VND' && lang === 'vi') return numberToVietnameseWords(amount);
  if (currency === 'VND' && lang === 'en') return `${Math.round(amount).toLocaleString('en-US')} Vietnamese Dong`;
  return numberToEnglishWords(amount, currency);
}
