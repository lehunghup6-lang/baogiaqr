/**
 * BaoGiaQR — Cryptographic PRO License Verifier & Direct Checkout (VietQR MB Bank + PayPal + Binance)
 * Key format: BGQR-PRO-<PAYLOAD8>-<SIG8>
 * Verified 100% locally via Web Crypto SHA-256 checksum matching `scripts/gen_key.py`.
 */
import { buildVietQrUrl } from './banks.js';

export const OWNER_PAYMENT = {
  bankCode: 'MB',
  bankName: 'MB Bank',
  accountNo: '0399807338',
  accountName: 'LE QUOC HUNG',
  paypalEmail: 'lehunghup@gmail.com',
  zaloUrl: 'https://zalo.me/0399807338',
  telegramUser: 'hungleDKH',
  whatsappUrl: 'https://wa.me/84399807338',
  email: 'hungledkh@gmail.com',
  proPriceVnd: 149000,
  proPriceUsd: 9.99,
  proStrikeVnd: 299000,
  proStrikeUsd: 19.99,
  b2bPriceVnd: 2490000,
  b2bPriceUsd: 199,
};

const STORAGE_LICENSE_KEY = 'baogiaqr_pro_license_v1';
const STORAGE_ORDER_KEY = 'baogiaqr_pending_order_v1';
const VERIFY_PREFIX = 'BGQR_PRO_V1_2026:';
const VERIFY_SUFFIX = ':LEHUNG_DKH_LIFETIME';

async function sha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export async function verifyLicenseKeyFormat(rawKey) {
  const clean = String(rawKey || '').trim().toUpperCase();
  const match = clean.match(/^BGQR-PRO-([A-Z0-9]{8})-([A-F0-9]{8})$/);
  if (!match) return { valid: false, reason: 'FORMAT' };
  const [, payload, sig] = match;
  const fullHash = await sha256Hex(`${VERIFY_PREFIX}${payload}${VERIFY_SUFFIX}`);
  const expected = fullHash.slice(0, 8);
  if (sig !== expected) return { valid: false, reason: 'SIGNATURE' };
  return { valid: true, key: clean, payload };
}

export function getSavedLicense() {
  try {
    const raw = localStorage.getItem(STORAGE_LICENSE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.isPro && parsed.key) return parsed;
  } catch { /* ignore */ }
  return null;
}

export async function isProActive() {
  const saved = getSavedLicense();
  if (!saved?.key) return false;
  const check = await verifyLicenseKeyFormat(saved.key);
  return check.valid;
}

export async function activateLicenseKey(rawKey) {
  const check = await verifyLicenseKeyFormat(rawKey);
  if (!check.valid) {
    return {
      ok: false,
      errorVi: 'Mã bản quyền không hợp lệ. Vui lòng kiểm tra lại đúng định dạng BGQR-PRO-XXXXXXXX-XXXXXXXX.',
      errorEn: 'Invalid license key. Please check the format BGQR-PRO-XXXXXXXX-XXXXXXXX.',
    };
  }
  const record = {
    isPro: true,
    key: check.key,
    activatedAt: Date.now(),
  };
  localStorage.setItem(STORAGE_LICENSE_KEY, JSON.stringify(record));
  return { ok: true, record };
}

export function getOrCreateOrderCode() {
  try {
    const existing = localStorage.getItem(STORAGE_ORDER_KEY);
    if (existing && /^BGQR\d{6}$/.test(existing)) return existing;
  } catch { /* ignore */ }
  const rand = new Uint32Array(1);
  crypto.getRandomValues(rand);
  const digits = String((rand[0] % 900000) + 100000);
  const code = `BGQR${digits}`;
  try { localStorage.setItem(STORAGE_ORDER_KEY, code); } catch { /* ignore */ }
  return code;
}

export function regenerateOrderCode() {
  try { localStorage.removeItem(STORAGE_ORDER_KEY); } catch { /* ignore */ }
  return getOrCreateOrderCode();
}

export function getProVietQrUrl(orderCode) {
  return buildVietQrUrl({
    bankCode: OWNER_PAYMENT.bankCode,
    accountNo: OWNER_PAYMENT.accountNo,
    accountName: OWNER_PAYMENT.accountName,
    amount: OWNER_PAYMENT.proPriceVnd,
    addInfo: orderCode,
    template: 'compact2',
  });
}

export function getPayPalCheckoutUrl(orderCode, tier = 'pro') {
  const isB2b = tier === 'b2b';
  const amount = isB2b ? OWNER_PAYMENT.b2bPriceUsd : OWNER_PAYMENT.proPriceUsd;
  const itemName = isB2b
    ? `BaoGiaQR Custom Branded Edition (${orderCode})`
    : `BaoGiaQR PRO Lifetime License (${orderCode})`;
  const params = new URLSearchParams({
    cmd: '_xclick',
    business: OWNER_PAYMENT.paypalEmail,
    item_name: itemName,
    amount: String(amount),
    currency_code: 'USD',
    no_shipping: '1',
    custom: orderCode,
  });
  return `https://www.paypal.com/cgi-bin/webscr?${params.toString()}`;
}

export function getTelegramConfirmUrl(orderCode, method = 'VietQR', lang = 'vi') {
  const text = lang === 'en'
    ? `Hi, I just paid for BaoGiaQR PRO Lifetime ($${OWNER_PAYMENT.proPriceUsd}) via ${method}. Order Code: ${orderCode}. Please send my license key!`
    : `Chào bạn, mình vừa chuyển khoản nâng cấp BaoGiaQR PRO Trọn Đời (149.000đ) qua ${method}. Mã đơn: ${orderCode}. Gửi giúp mình mã kích hoạt nhé!`;
  return `https://t.me/${OWNER_PAYMENT.telegramUser}?text=${encodeURIComponent(text)}`;
}

export function getWhatsAppConfirmUrl(orderCode, method = 'PayPal') {
  const text = `Hi, I just paid for BaoGiaQR PRO Lifetime ($${OWNER_PAYMENT.proPriceUsd}) via ${method}. Order Code: ${orderCode}. Please send my license key!`;
  return `${OWNER_PAYMENT.whatsappUrl}?text=${encodeURIComponent(text)}`;
}

export function getB2bTelegramUrl(lang = 'vi') {
  const text = lang === 'en'
    ? 'Hi, I am interested in the BaoGiaQR Custom Branded Edition ($199) for my company/agency.'
    : 'Chào bạn, mình muốn tư vấn gói Web Báo Giá & Hóa Đơn Tên Miền Riêng cho doanh nghiệp (2.490.000đ).';
  return `https://t.me/${OWNER_PAYMENT.telegramUser}?text=${encodeURIComponent(text)}`;
}
