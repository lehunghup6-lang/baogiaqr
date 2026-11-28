/**
 * BaoGiaQR Pro — Main Reactive Studio Controller
 * 100% Client-Side Privacy • Instant Dynamic VietQR • HD PNG for Zalo • Vector A4 PDF • Shareable Payment Link
 */
import { VN_BANKS, formatMoney, amountInWords, buildVietQrUrl } from './banks.js';
import {
  OWNER_PAYMENT,
  isProActive,
  getSavedLicense,
  activateLicenseKey,
  getOrCreateOrderCode,
  getProVietQrUrl,
  getPayPalCheckoutUrl,
  getTelegramConfirmUrl,
  getWhatsAppConfirmUrl,
  getB2bTelegramUrl,
} from './license.js';
import {
  encodeShareState,
  decodeShareState,
  computeTotals,
  exportDocumentToPng,
  exportHistoryToCsv,
} from './exporter.js';

const STORAGE_DRAFT_KEY = 'baogiaqr_draft_v1';
const STORAGE_HISTORY_KEY = 'baogiaqr_history_v1';

const THEMES = [
  { id: 'classic', labelVi: 'Xanh Chuẩn', labelEn: 'Classic Blue', color: '#1d4ed8', pro: false },
  { id: 'slate', labelVi: 'Tối Giản', labelEn: 'Minimal Slate', color: '#334155', pro: false },
  { id: 'noir', labelVi: 'Agency Noir', labelEn: 'Agency Noir', color: '#0f172a', pro: true },
  { id: 'gold', labelVi: 'Luxury Gold', labelEn: 'Luxury Gold', color: '#b45309', pro: true },
  { id: 'emerald', labelVi: 'Y Tế / Dược', labelEn: 'Emerald Pro', color: '#047857', pro: true },
  { id: 'coral', labelVi: 'Sáng Tạo', labelEn: 'Creative Coral', color: '#e11d48', pro: true },
];

function todayIso(addDays = 0) {
  const d = new Date(Date.now() + addDays * 86400000);
  return d.toISOString().slice(0, 10);
}

const PRESETS = {
  web: {
    docType: 'quote',
    docNumber: 'BG-2026-018',
    currency: 'VND',
    lang: 'vi',
    senderName: 'CÔNG TY TNHH GIẢI PHÁP SỐ MINH ANH',
    senderTax: '0316889201',
    senderPhone: '0909 123 456',
    senderEmail: 'hello@minhanhdigital.vn',
    senderAddress: '128 Nguyễn Thị Minh Khai, Quận 3, TP.HCM',
    clientName: 'Anh Trần Quốc Bảo',
    clientCompany: 'Công ty CP Nội Thất An Gia',
    clientPhone: '0918 654 321',
    clientAddress: 'KĐT Sala, TP. Thủ Đức, TP.HCM',
    items: [
      { desc: 'Thiết kế giao diện Website chuẩn SEO & Mobile Responsive', unit: 'Gói', qty: 1, price: 8500000 },
      { desc: 'Lập trình trang đích chuyển đổi cao + Form nhận báo giá Zalo', unit: 'Trang', qty: 3, price: 1200000 },
      { desc: 'Tối ưu tốc độ tải trang (PageSpeed 95+) & triển khai Cloudflare', unit: 'Gói', qty: 1, price: 1800000 },
    ],
    discountPct: 5,
    vatPct: 8,
    depositPaid: 5000000,
    bankCode: 'MB',
    bankAccount: '0399807338',
    bankOwner: 'NGUYEN MINH ANH',
    notes: '• Báo giá có hiệu lực trong vòng 15 ngày kể từ ngày lập.\n• Thanh toán đợt 1: 50% khi xác nhận triển khai; đợt 2: 50% khi nghiệm thu bàn giao.\n• Hỗ trợ bảo hành kỹ thuật miễn phí 12 tháng.',
  },
  video: {
    docType: 'payment',
    docNumber: 'DNTT-2026-042',
    currency: 'VND',
    lang: 'vi',
    senderName: 'STUDIO DỰNG VIDEO & MEDIA CREATIVE',
    senderTax: '',
    senderPhone: '0988 224 668',
    senderEmail: 'booking@creativecut.vn',
    senderAddress: 'Quận Cầu Giấy, Hà Nội',
    clientName: 'Chị Lê Thảo Vy',
    clientCompany: 'Phòng khám Nha khoa SmileCare',
    clientPhone: '0977 889 900',
    clientAddress: 'Phố Huế, Hai Bà Trưng, Hà Nội',
    items: [
      { desc: 'Dựng Video Shorts/Reels/TikTok trọn gói (Edit + Sub + Hiệu ứng)', unit: 'Video', qty: 10, price: 450000 },
      { desc: 'Thiết kế Thumbnail YouTube chuẩn High-CTR (tặng kèm file PSD)', unit: 'Ảnh', qty: 5, price: 150000 },
      { desc: 'Chỉnh màu & lọc âm thanh studio (Voice Enhance)', unit: 'Gói', qty: 1, price: 750000 },
    ],
    discountPct: 0,
    vatPct: 0,
    depositPaid: 2000000,
    bankCode: 'VCB',
    bankAccount: '1012345678',
    bankOwner: 'TRAN HOANG NAM',
    notes: '• Khách hàng vui lòng quét mã VietQR bên cạnh để chuyển khoản nhanh chính xác số tiền.\n• Đã bàn giao đủ 10 file MP4 4K qua Google Drive.',
  },
  shop: {
    docType: 'invoice',
    docNumber: 'HD-2026-109',
    currency: 'VND',
    lang: 'vi',
    senderName: 'CỬA HÀNG THIẾT BỊ & PHỤ KIỆN PROGEAR',
    senderTax: '0109223344',
    senderPhone: '0932 555 777',
    senderEmail: 'cskh@progear.vn',
    senderAddress: '45 Lý Tự Trọng, Quận 1, TP.HCM',
    clientName: 'Anh Phạm Đức Huy',
    clientCompany: 'Khách lẻ giao hỏa tốc',
    clientPhone: '0904 111 222',
    clientAddress: '210 Cộng Hòa, Tân Bình, TP.HCM',
    items: [
      { desc: 'Bàn phím cơ không dây Keychron K2 Pro (Aluminum RGB)', unit: 'Cái', qty: 1, price: 2490000 },
      { desc: 'Chuột công thái học Logitech MX Master 3S', unit: 'Cái', qty: 1, price: 2150000 },
      { desc: 'Lót chuột da PU chống nước 90x40cm', unit: 'Tấm', qty: 1, price: 220000 },
    ],
    discountPct: 0,
    vatPct: 0,
    depositPaid: 0,
    bankCode: 'TCB',
    bankAccount: '19036688990011',
    bankOwner: 'PHAM TUAN KIET',
    notes: '• Bảo hành chính hãng 12 tháng bằng số điện thoại đặt hàng.\n• Kiểm tra đúng sản phẩm và quét VietQR thanh toán trực tiếp cho cửa hàng.',
  },
  usd: {
    docType: 'invoice',
    docNumber: 'INV-2026-088',
    currency: 'USD',
    lang: 'en',
    senderName: 'APEX CREATIVE STUDIO',
    senderTax: 'US-EIN-84-29104',
    senderPhone: '+1 (415) 890-4421',
    senderEmail: 'billing@apexcreative.io',
    senderAddress: '548 Market St, San Francisco, CA 94104',
    clientName: 'Alex Morgan',
    clientCompany: 'Northstar SaaS Inc.',
    clientPhone: 'alex@northstarsaas.com',
    clientAddress: 'Austin, TX, United States',
    items: [
      { desc: 'Landing Page UI/UX Design & Responsive Front-end Build', unit: 'Project', qty: 1, price: 850 },
      { desc: 'Product Launch Explainer Video (60s Motion Graphics)', unit: 'Video', qty: 1, price: 420 },
      { desc: 'SEO Schema, Open Graph & Performance Audit', unit: 'Pack', qty: 1, price: 180 },
    ],
    discountPct: 0,
    vatPct: 0,
    depositPaid: 500,
    bankCode: '',
    bankAccount: '',
    bankOwner: '',
    paypalOrIban: 'PayPal: billing@apexcreative.io\nWise / ACH Routing: 026073150 • Account: 8310492811',
    notes: '• Payment due within 7 days of invoice date.\n• Please include Invoice #INV-2026-088 in your transfer reference. Thank you for your business!',
  },
};

const I18N = {
  vi: {
    brandSub: 'Báo Giá & Hóa Đơn VietQR',
    btnHistory: '📂 Lịch sử',
    btnShare: '🔗 Link gửi khách',
    btnPng: '📸 Tải PNG (Zalo)',
    btnPdf: '🖨️ Xuất PDF A4',
    btnUpgrade: '👑 Nâng cấp PRO (149k)',
    btnProActive: '👑 PRO Trọn Đời ✓',
    heroTitle: 'Tạo Báo Giá, Hóa Đơn & Đề Nghị Thanh Toán Có Mã VietQR Trong 30 Giây',
    heroSub: '100% miễn phí & chạy cục bộ trên trình duyệt (bảo mật tuyệt đối) • Tự điền số tiền vào VietQR • Xuất PDF Vector & ảnh PNG gửi Zalo 1 bấm.',
    secInfo: '📄 Thông tin chứng từ & Giao diện',
    secSender: '🏢 Thông tin bên bán / Freelancer',
    secClient: '👤 Thông tin khách hàng',
    secItems: '🧾 Danh sách hạng mục / sản phẩm',
    secCalc: '🧮 Chiết khấu, VAT & Đặt cọc',
    secBank: '🏦 Tài khoản nhận tiền (Tự sinh VietQR)',
    secBrand: '✍️ Logo, Chữ ký tay & Con dấu đỏ',
    secNotes: '📝 Ghi chú & Điều khoản thanh toán',
    addItem: '+ Thêm dòng mới',
    saveHist: '💾 Lưu lịch sử',
    previewLabel: 'Xem trước khổ giấy A4 trực tiếp',
    docTitles: { quote: 'BẢNG BÁO GIÁ', invoice: 'HÓA ĐƠN BÁN HÀNG', payment: 'ĐỀ NGHỊ THANH TOÁN', receipt: 'PHIẾU THU TIỀN' },
    clientKicker: 'Kính gửi khách hàng',
    colDesc: 'Hạng mục / Dịch vụ',
    colUnit: 'ĐVT',
    colQty: 'SL',
    colPrice: 'Đơn giá',
    colTotal: 'Thành tiền',
    subtotal: 'Tạm tính',
    discount: 'Chiết khấu',
    total: 'Tổng cộng',
    totalDue: 'TỔNG THANH TOÁN',
    deposit: 'Đã đặt cọc / tạm ứng',
    balance: 'CÒN PHẢI THANH TOÁN',
    inWords: 'Bằng chữ:',
    qrTitle: 'Quét mã VietQR để chuyển khoản nhanh',
    payTitleEn: 'Thông tin thanh toán',
    refLabel: 'Nội dung CK:',
    notesHeading: 'Ghi chú & Điều khoản:',
    sigTitle: 'Đại diện xác nhận',
  },
  en: {
    brandSub: 'Instant QR Invoice & Quote Studio',
    btnHistory: '📂 Saved',
    btnShare: '🔗 Client Link',
    btnPng: '📸 Download PNG',
    btnPdf: '🖨️ Export A4 PDF',
    btnUpgrade: '👑 Go PRO ($9.99)',
    btnProActive: '👑 PRO Lifetime ✓',
    heroTitle: 'Create Pro Quotes & Invoices with Instant Payment QR in 30 Seconds',
    heroSub: '100% Client-Side Privacy (Zero data uploaded) • Auto-filled QR & Totals • Crisp A4 Vector PDF, HD PNG & Shareable Payment Link.',
    secInfo: '📄 Document Info & Template',
    secSender: '🏢 From (Your Business / Freelancer)',
    secClient: '👤 Bill To (Client Details)',
    secItems: '🧾 Line Items & Services',
    secCalc: '🧮 Discount, Tax (VAT) & Deposit',
    secBank: '🏦 Payment Method & QR Details',
    secBrand: '✍️ Logo, Signature & Stamp',
    secNotes: '📝 Notes & Payment Terms',
    addItem: '+ Add Line Item',
    saveHist: '💾 Save Draft',
    previewLabel: 'Live A4 Document Preview',
    docTitles: { quote: 'QUOTATION', invoice: 'INVOICE', payment: 'PAYMENT REQUEST', receipt: 'PAYMENT RECEIPT' },
    clientKicker: 'Bill To',
    colDesc: 'Description',
    colUnit: 'Unit',
    colQty: 'Qty',
    colPrice: 'Unit Price',
    colTotal: 'Amount',
    subtotal: 'Subtotal',
    discount: 'Discount',
    total: 'Total',
    totalDue: 'TOTAL DUE',
    deposit: 'Deposit Paid',
    balance: 'BALANCE DUE',
    inWords: 'In words:',
    qrTitle: 'Scan QR to Pay Instantly',
    payTitleEn: 'Payment Instructions',
    refLabel: 'Reference:',
    notesHeading: 'Notes & Terms:',
    sigTitle: 'Authorized Signature',
  },
};

let state = null;
let proUnlocked = false;
let clientViewMode = false;
let selectedPayTab = 'vietqr';
let toastTimer = null;

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildDefaultState(presetKey = 'web') {
  const base = PRESETS[presetKey] || PRESETS.web;
  return {
    ...JSON.parse(JSON.stringify(base)),
    issueDate: todayIso(0),
    dueDate: todayIso(7),
    theme: 'classic',
    accentColor: '#1d4ed8',
    logoDataUrl: '',
    signatureDataUrl: '',
    stampCompany: '',
    paypalOrIban: base.paypalOrIban || '',
  };
}

function loadInitialState() {
  // 1. Check Shareable Client View Mode (#view=...)
  const hash = window.location.hash || '';
  if (hash.startsWith('#view=')) {
    const decoded = decodeShareState(hash.slice(6));
    if (decoded) {
      clientViewMode = true;
      return decoded;
    }
  }
  // 2. Check URL query overrides (?lang=en, ?type=invoice, ?preset=usd)
  const qs = new URLSearchParams(window.location.search);
  const presetParam = qs.get('preset');
  const langParam = qs.get('lang') || document.documentElement.dataset.defaultLang;
  const typeParam = qs.get('type') || document.documentElement.dataset.defaultType;

  if (presetParam && PRESETS[presetParam]) {
    const s = buildDefaultState(presetParam);
    if (typeParam) s.docType = typeParam;
    return s;
  }

  // 3. Saved local draft
  try {
    const raw = localStorage.getItem(STORAGE_DRAFT_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.items)) {
        if (langParam === 'en' && !qs.get('keep')) {
          // Only override if explicitly visiting /en/
          if (document.documentElement.dataset.forceLang === 'en') {
            saved.lang = 'en';
          }
        }
        if (typeParam && document.documentElement.dataset.forceType) {
          saved.docType = typeParam;
        }
        return saved;
      }
    }
  } catch { /* ignore */ }

  const isEnDefault = langParam === 'en';
  const fresh = buildDefaultState(isEnDefault ? 'usd' : 'web');
  if (typeParam) fresh.docType = typeParam;
  return fresh;
}

function saveDraft() {
  if (clientViewMode) return;
  try {
    localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(state));
  } catch { /* storage quota */ }
}

function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    const list = JSON.parse(raw || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveToHistory() {
  const list = getHistory();
  const limit = proUnlocked ? 200 : 3;
  const snapshot = { ...JSON.parse(JSON.stringify(state)), savedAt: Date.now() };
  // Avoid exact dupes on same docNumber
  const idx = list.findIndex((x) => x.docNumber === snapshot.docNumber);
  if (idx >= 0) list.splice(idx, 1);
  if (!proUnlocked && list.length >= limit) {
    openProModal(state.lang === 'en'
      ? 'Free plan stores up to 3 documents. Upgrade PRO ($9.99 lifetime) for unlimited client history & Excel/CSV revenue export!'
      : 'Bản miễn phí lưu tối đa 3 chứng từ gần nhất. Nâng cấp PRO (149k trọn đời) để lưu không giới hạn & xuất Excel doanh thu!');
    return;
  }
  list.unshift(snapshot);
  localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(list.slice(0, limit)));
  showToast(state.lang === 'en' ? '✓ Saved to history!' : '✓ Đã lưu vào lịch sử!');
}

// --- Populate Bank Dropdown ---
function populateBanks() {
  const sel = $('inpBankCode');
  if (!sel) return;
  sel.innerHTML = `<option value="">-- ${state.lang === 'en' ? 'No VietQR / Custom' : 'Không dùng VietQR'} --</option>` +
    VN_BANKS.map((b) => `<option value="${b.code}">${b.code} — ${b.name}</option>`).join('');
  sel.value = state.bankCode || '';
}

// --- Render Theme Selector ---
function renderThemeButtons() {
  const wrap = $('themeGrid');
  if (!wrap) return;
  const isEn = state.lang === 'en';
  wrap.innerHTML = THEMES.map((t) => {
    const locked = t.pro && !proUnlocked;
    const active = state.theme === t.id;
    return `<button type="button" class="theme-btn ${active ? 'active' : ''}" data-theme="${t.id}">
      <span style="display:flex;align-items:center;gap:6px;">
        <span class="theme-dot" style="background:${t.color}"></span>
        <span>${isEn ? t.labelEn : t.labelVi}</span>
      </span>
      ${locked ? '<span class="theme-lock">👑</span>' : ''}
    </button>`;
  }).join('');

  wrap.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.dataset.theme;
      const spec = THEMES.find((x) => x.id === tid);
      if (spec?.pro && !proUnlocked) {
        openProModal(isEn
          ? `Unlock "${spec.labelEn}" + 5 Pro themes, remove watermark & add your Logo/Stamp for $9.99 once!`
          : `Mở khóa mẫu "${spec.labelVi}" + 6 mẫu Cao cấp, xóa watermark & gắn Logo/Con dấu đỏ chỉ 149.000đ trọn đời!`);
        return;
      }
      state.theme = tid;
      if (spec) {
        state.accentColor = spec.color;
        if ($('inpAccentColor')) $('inpAccentColor').value = spec.color;
      }
      saveDraft();
      renderThemeButtons();
      renderSheet();
    });
  });
}

// --- Render Line Items Editor ---
function renderItemsEditor() {
  const wrap = $('itemsEditorList');
  if (!wrap) return;
  const isEn = state.lang === 'en';
  wrap.innerHTML = '';
  state.items.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'item-row-edit';
    row.innerHTML = `
      <input type="text" class="it-desc" placeholder="${isEn ? 'Item / service description' : 'Tên hạng mục / sản phẩm'}" value="${escapeHtml(item.desc)}">
      <input type="text" class="it-unit" placeholder="${isEn ? 'Unit' : 'ĐVT'}" value="${escapeHtml(item.unit)}">
      <input type="number" class="it-qty" min="0" step="any" placeholder="${isEn ? 'Qty' : 'SL'}" value="${item.qty}">
      <input type="number" class="it-price" min="0" step="any" placeholder="${isEn ? 'Price' : 'Đơn giá'}" value="${item.price}">
      <button type="button" class="item-del-btn" title="${isEn ? 'Delete' : 'Xóa'}">×</button>
    `;
    row.querySelector('.it-desc').addEventListener('input', (e) => { state.items[idx].desc = e.target.value; saveDraft(); renderSheet(); });
    row.querySelector('.it-unit').addEventListener('input', (e) => { state.items[idx].unit = e.target.value; saveDraft(); renderSheet(); });
    row.querySelector('.it-qty').addEventListener('input', (e) => { state.items[idx].qty = Number(e.target.value) || 0; saveDraft(); renderSheet(); });
    row.querySelector('.it-price').addEventListener('input', (e) => { state.items[idx].price = Number(e.target.value) || 0; saveDraft(); renderSheet(); });
    row.querySelector('.item-del-btn').addEventListener('click', () => {
      if (state.items.length <= 1) return;
      state.items.splice(idx, 1);
      saveDraft();
      renderItemsEditor();
      renderSheet();
    });
    wrap.appendChild(row);
  });
}

// --- Sync Form Inputs From State ---
function syncFormFromState() {
  const map = {
    inpDocType: 'docType',
    inpDocNumber: 'docNumber',
    inpIssueDate: 'issueDate',
    inpDueDate: 'dueDate',
    inpCurrency: 'currency',
    inpAccentColor: 'accentColor',
    inpSenderName: 'senderName',
    inpSenderTax: 'senderTax',
    inpSenderPhone: 'senderPhone',
    inpSenderEmail: 'senderEmail',
    inpSenderAddress: 'senderAddress',
    inpClientName: 'clientName',
    inpClientCompany: 'clientCompany',
    inpClientPhone: 'clientPhone',
    inpClientAddress: 'clientAddress',
    inpDiscountPct: 'discountPct',
    inpVatPct: 'vatPct',
    inpDepositPaid: 'depositPaid',
    inpBankCode: 'bankCode',
    inpBankAccount: 'bankAccount',
    inpBankOwner: 'bankOwner',
    inpPaypalIban: 'paypalOrIban',
    inpNotes: 'notes',
    inpStampCompany: 'stampCompany',
  };
  for (const [id, key] of Object.entries(map)) {
    const el = $(id);
    if (el) el.value = state[key] ?? '';
  }
  populateBanks();
  renderItemsEditor();
  renderThemeButtons();
}

// --- Generate Red Vector Company Stamp SVG ---
function buildRedStampSvg(companyName, taxId) {
  const title = escapeHtml(String(companyName || '').toUpperCase().slice(0, 26));
  const mst = taxId ? `MST: ${escapeHtml(taxId)}` : 'VERIFIED';
  return `<svg class="red-stamp-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-label="Company Stamp">
    <circle cx="60" cy="60" r="55" fill="none" stroke="#dc2626" stroke-width="3.2"/>
    <circle cx="60" cy="60" r="48" fill="none" stroke="#dc2626" stroke-width="1.2"/>
    <circle cx="60" cy="60" r="33" fill="none" stroke="#dc2626" stroke-width="1"/>
    <path id="stampArcTop" d="M 19,60 A 41,41 0 1,1 101,60" fill="none"/>
    <text fill="#dc2626" font-size="8.2" font-weight="800" letter-spacing="0.6">
      <textPath href="#stampArcTop" startOffset="50%" text-anchor="middle">${title}</textPath>
    </text>
    <text x="60" y="57" text-anchor="middle" fill="#dc2626" font-size="8.5" font-weight="800">${mst}</text>
    <text x="60" y="70" text-anchor="middle" fill="#dc2626" font-size="7.5" font-weight="700">★ ĐÃ XÁC NHẬN ★</text>
  </svg>`;
}

// --- Render Live A4 Document Sheet ---
function renderSheet() {
  const sheet = $('a4Sheet');
  if (!sheet) return;
  const t = I18N[state.lang] || I18N.vi;
  const totals = computeTotals(state);
  const showProFeatures = proUnlocked || (clientViewMode && state.hideWatermark);

  // Apply theme & accent
  sheet.className = `a4-sheet theme-${state.theme || 'classic'}`;
  sheet.style.setProperty('--doc-accent', state.accentColor || '#1d4ed8');

  const docTitle = t.docTitles[state.docType] || t.docTitles.quote;
  const hasBank = Boolean(state.bankCode && state.bankAccount);
  const bankObj = VN_BANKS.find((b) => b.code === state.bankCode);
  const payableAmount = totals.deposit > 0 ? totals.balanceDue : totals.grandTotal;
  const qrUrl = (hasBank && state.currency === 'VND')
    ? buildVietQrUrl({
        bankCode: state.bankCode,
        accountNo: state.bankAccount,
        accountName: state.bankOwner,
        amount: payableAmount,
        addInfo: state.docNumber || 'THANH TOAN',
      })
    : '';

  const rowsHtml = (state.items || []).map((it, idx) => {
    const lineTotal = (Number(it.qty) || 0) * (Number(it.price) || 0);
    return `<tr>
      <td>${idx + 1}</td>
      <td><strong>${escapeHtml(it.desc || '—')}</strong></td>
      <td>${escapeHtml(it.unit || '')}</td>
      <td class="num">${Number(it.qty) || 0}</td>
      <td class="num">${formatMoney(it.price, state.currency)}</td>
      <td class="num"><strong>${formatMoney(lineTotal, state.currency)}</strong></td>
    </tr>`;
  }).join('');

  const logoHtml = (proUnlocked && state.logoDataUrl)
    ? `<img src="${state.logoDataUrl}" alt="Logo" class="sender-logo-img">`
    : '';

  let paymentBlockHtml = '';
  if (qrUrl) {
    paymentBlockHtml = `<div class="qr-payment-card">
      <div class="qr-img-box">
        <img src="${qrUrl}" alt="VietQR Thanh Toán" loading="eager">
      </div>
      <div>
        <div class="qr-meta-title">${t.qrTitle}</div>
        <div class="qr-bank-name">${escapeHtml(bankObj ? bankObj.name : state.bankCode)}</div>
        <div class="qr-bank-acc">${escapeHtml(state.bankAccount)}</div>
        ${state.bankOwner ? `<div class="qr-bank-owner">${escapeHtml(state.bankOwner)}</div>` : ''}
        <span class="qr-ref-pill">${t.refLabel} ${escapeHtml(state.docNumber)}</span>
      </div>
    </div>`;
  } else if (hasBank || state.paypalOrIban) {
    paymentBlockHtml = `<div class="qr-payment-card">
      <div>
        <div class="qr-meta-title">${t.payTitleEn}</div>
        ${hasBank ? `<div class="qr-bank-name">${escapeHtml(bankObj ? bankObj.name : state.bankCode)}</div>
        <div class="qr-bank-acc">${escapeHtml(state.bankAccount)}</div>
        <div class="qr-bank-owner">${escapeHtml(state.bankOwner)}</div>` : ''}
        ${state.paypalOrIban ? `<div style="font-size:12.5px;color:#334155;white-space:pre-line;margin-top:4px;">${escapeHtml(state.paypalOrIban)}</div>` : ''}
        <span class="qr-ref-pill">${t.refLabel} ${escapeHtml(state.docNumber)}</span>
      </div>
    </div>`;
  } else {
    paymentBlockHtml = '<div></div>';
  }

  const sigVisualHtml = (proUnlocked && (state.signatureDataUrl || state.stampCompany))
    ? `<div class="sig-stamp-block">
        <div class="sig-stamp-title">${t.sigTitle}</div>
        <div class="sig-stamp-visual">
          ${state.signatureDataUrl ? `<img src="${state.signatureDataUrl}" alt="Signature" class="sig-preview-img">` : ''}
          ${state.stampCompany ? buildRedStampSvg(state.stampCompany, state.senderTax) : ''}
        </div>
      </div>`
    : '';

  const watermarkHtml = showProFeatures
    ? ''
    : `<div class="sheet-watermark">
        ${state.lang === 'en'
          ? 'Created free with <a href="https://baogiaqr.pages.dev/en/" target="_blank">BaoGiaQR.pages.dev</a> — Free Invoice & Payment QR Generator'
          : 'Tạo miễn phí bằng <a href="https://baogiaqr.pages.dev/" target="_blank">BaoGiaQR.pages.dev</a> — Tạo Báo Giá & Hóa Đơn VietQR Tự Động'}
      </div>`;

  sheet.innerHTML = `
    <div class="sheet-accent-bar"></div>
    <div class="sheet-inner">
      <div class="sheet-header-band">
        <div class="sender-block">
          ${logoHtml}
          <div>
            <h2 class="sender-name">${escapeHtml(state.senderName || (state.lang === 'en' ? 'YOUR BUSINESS' : 'TÊN CÔNG TY / CỬA HÀNG'))}</h2>
            <div class="sender-meta">
              ${state.senderTax ? `<div>${state.lang === 'en' ? 'Tax ID' : 'MST'}: <strong>${escapeHtml(state.senderTax)}</strong></div>` : ''}
              ${(state.senderPhone || state.senderEmail) ? `<div>${escapeHtml([state.senderPhone, state.senderEmail].filter(Boolean).join(' • '))}</div>` : ''}
              ${state.senderAddress ? `<div>${escapeHtml(state.senderAddress)}</div>` : ''}
            </div>
          </div>
        </div>
        <div class="doc-title-block">
          <div class="doc-type-title">${docTitle}</div>
          <div class="doc-meta-line">
            <div>${state.lang === 'en' ? 'No:' : 'Số:'} <strong>${escapeHtml(state.docNumber || 'BG-001')}</strong></div>
            ${state.issueDate ? `<div>${state.lang === 'en' ? 'Issue Date:' : 'Ngày lập:'} ${escapeHtml(state.issueDate)}</div>` : ''}
            ${state.dueDate ? `<div>${state.lang === 'en' ? 'Valid / Due:' : 'Hạn thanh toán:'} ${escapeHtml(state.dueDate)}</div>` : ''}
          </div>
        </div>
      </div>

      <div class="client-box">
        <div class="client-kicker">${t.clientKicker}</div>
        <div class="client-main">${escapeHtml([state.clientName, state.clientCompany].filter(Boolean).join(' — ') || (state.lang === 'en' ? 'Valued Client' : 'Quý Khách Hàng'))}</div>
        ${(state.clientPhone || state.clientAddress) ? `<div class="client-sub">${escapeHtml([state.clientPhone, state.clientAddress].filter(Boolean).join(' • '))}</div>` : ''}
      </div>

      <table class="inv-table">
        <thead>
          <tr>
            <th>#</th>
            <th>${t.colDesc}</th>
            <th>${t.colUnit}</th>
            <th class="num">${t.colQty}</th>
            <th class="num">${t.colPrice}</th>
            <th class="num">${t.colTotal}</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>

      <div class="sheet-bottom-grid">
        ${paymentBlockHtml}
        <div class="totals-box">
          <div class="total-line"><span>${t.subtotal}</span><strong>${formatMoney(totals.subtotal, state.currency)}</strong></div>
          ${totals.discountAmt > 0 ? `<div class="total-line" style="color:#dc2626;"><span>${t.discount} (${state.discountPct}%)</span><strong>-${formatMoney(totals.discountAmt, state.currency)}</strong></div>` : ''}
          ${totals.vatAmt > 0 ? `<div class="total-line"><span>VAT (${state.vatPct}%)</span><strong>+${formatMoney(totals.vatAmt, state.currency)}</strong></div>` : ''}
          <div class="total-line grand">
            <span>${totals.deposit > 0 ? t.total : t.totalDue}</span>
            <span>${formatMoney(totals.grandTotal, state.currency)}</span>
          </div>
          ${totals.deposit > 0 ? `
            <div class="total-line" style="color:#16a34a;"><span>${t.deposit}</span><strong>-${formatMoney(totals.deposit, state.currency)}</strong></div>
            <div class="total-line due"><span>${t.balance}</span><span>${formatMoney(totals.balanceDue, state.currency)}</span></div>
          ` : ''}
          <div class="words-line">${t.inWords} ${escapeHtml(amountInWords(payableAmount, state.currency, state.lang))}</div>
        </div>
      </div>

      <div class="notes-sig-row">
        <div class="notes-block">
          ${state.notes ? `<strong>${t.notesHeading}</strong>${escapeHtml(state.notes)}` : ''}
        </div>
        ${sigVisualHtml}
      </div>
    </div>
    ${watermarkHtml}
  `;
}

// --- Apply UI Language ---
function applyLanguageUI() {
  const t = I18N[state.lang] || I18N.vi;
  document.documentElement.lang = state.lang;
  const setText = (id, val) => { const el = $(id); if (el) el.textContent = val; };
  setText('brandSubText', t.brandSub);
  setText('btnOpenHistory', t.btnHistory);
  setText('btnShareLink', t.btnShare);
  setText('btnExportPng', t.btnPng);
  setText('btnExportPdf', t.btnPdf);
  setText('btnOpenPro', proUnlocked ? t.btnProActive : t.btnUpgrade);
  setText('heroTitle', t.heroTitle);
  setText('heroSub', t.heroSub);
  setText('secInfoTitle', t.secInfo);
  setText('secSenderTitle', t.secSender);
  setText('secClientTitle', t.secClient);
  setText('secItemsTitle', t.secItems);
  setText('secCalcTitle', t.secCalc);
  setText('secBankTitle', t.secBank);
  setText('secBrandTitle', t.secBrand);
  setText('secNotesTitle', t.secNotes);
  setText('btnAddItem', t.addItem);
  setText('btnSaveHistory', t.saveHist);
  setText('previewLabel', t.previewLabel);
  if ($('btnLangSwitch')) $('btnLangSwitch').textContent = state.lang === 'vi' ? '🌐 EN' : '🌐 VN';
  if ($('proBadgeTop')) $('proBadgeTop').hidden = !proUnlocked;
  if ($('btnB2bContact')) $('btnB2bContact').href = getB2bTelegramUrl(state.lang);

  // Sync Pro Modal language
  renderProModalContent();
}

// --- PRO Upgrade Modal & Cryptographic License Activation ---
function openProModal(customHint = '') {
  selectedPayTab = state.lang === 'en' ? 'paypal' : 'vietqr';
  renderProModalContent(customHint);
  $('proModal').hidden = false;
}

function closeProModal() {
  $('proModal').hidden = true;
}

function renderProModalContent(customHint = '') {
  const isEn = state.lang === 'en';
  const orderCode = getOrCreateOrderCode();
  const hintEl = $('proModalHint');
  if (hintEl) {
    hintEl.textContent = customHint || (isEn
      ? 'Pay once, unlock forever on this browser — zero monthly subscriptions!'
      : 'Thanh toán 1 lần duy nhất, dùng trọn đời — không thu phí hàng tháng!');
  }

  $('proPriceOld').textContent = isEn ? `$${OWNER_PAYMENT.proStrikeUsd}` : `${OWNER_PAYMENT.proStrikeVnd.toLocaleString('vi-VN')}đ`;
  $('proPriceNow').textContent = isEn ? `$${OWNER_PAYMENT.proPriceUsd} Lifetime` : `${OWNER_PAYMENT.proPriceVnd.toLocaleString('vi-VN')}đ Trọn Đời`;

  $('tabPayVietQr').classList.toggle('active', selectedPayTab === 'vietqr');
  $('tabPayPayPal').classList.toggle('active', selectedPayTab === 'paypal');
  $('tabPayBinance').classList.toggle('active', selectedPayTab === 'binance');

  const panel = $('proPayPanel');
  if (!panel) return;

  if (selectedPayTab === 'vietqr') {
    const qr = getProVietQrUrl(orderCode);
    panel.innerHTML = `
      <img src="${qr}" alt="VietQR MB Bank" class="pay-qr-preview">
      <div style="flex:1;">
        <div style="font-size:12px;font-weight:700;color:#1d4ed8;text-transform:uppercase;">Quét VietQR — Tự điền 149.000đ</div>
        <div style="font-size:16px;font-weight:800;margin:4px 0;">${OWNER_PAYMENT.bankName} • ${OWNER_PAYMENT.accountNo}</div>
        <div style="font-size:13px;color:#475569;">Chủ TK: <strong>${OWNER_PAYMENT.accountName}</strong></div>
        <div style="margin:8px 0;padding:6px 10px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;font-size:13px;">
          Nội dung CK: <strong style="color:#047857;font-size:15px;">${orderCode}</strong>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="btnCopyProBank">📋 Chép STK & Mã</button>
          <a href="${getTelegramConfirmUrl(orderCode, 'VietQR MB Bank', 'vi')}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">✈️ Gửi xác nhận Telegram</a>
          <a href="${OWNER_PAYMENT.zaloUrl}" target="_blank" rel="noopener" class="btn btn-success btn-sm">💬 Nhắn Zalo (0399807338)</a>
        </div>
      </div>`;
    $('btnCopyProBank')?.addEventListener('click', async () => {
      await navigator.clipboard.writeText(`MB Bank | ${OWNER_PAYMENT.accountNo} | ${OWNER_PAYMENT.accountName} | 149000 | ND: ${orderCode}`);
      showToast('✓ Đã sao chép thông tin chuyển khoản!');
    });
  } else if (selectedPayTab === 'paypal') {
    const ppUrl = getPayPalCheckoutUrl(orderCode, 'pro');
    panel.innerHTML = `
      <div style="flex:1;text-align:left;">
        <div style="font-size:13px;font-weight:700;color:#1d4ed8;text-transform:uppercase;">${isEn ? 'Instant PayPal Checkout ($9.99 One-Time)' : 'Thanh toán quốc tế qua PayPal ($9.99)'}</div>
        <p style="font-size:13px;color:#475569;margin:6px 0 10px;">
          ${isEn
            ? `Click below to pay <strong>$9.99 USD</strong> via PayPal (Visa/Mastercard supported). Reference code: <strong>${orderCode}</strong>.`
            : `Bấm nút bên dưới để thanh toán <strong>$9.99 USD</strong> trực tiếp qua PayPal (<strong>${OWNER_PAYMENT.paypalEmail}</strong>). Mã đơn: <strong>${orderCode}</strong>.`}
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="${ppUrl}" target="_blank" rel="noopener" class="btn btn-primary">💳 ${isEn ? 'Pay $9.99 with PayPal ↗' : 'Thanh toán $9.99 qua PayPal ↗'}</a>
          <a href="${getTelegramConfirmUrl(orderCode, 'PayPal', state.lang)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">✈️ ${isEn ? 'Claim Key on Telegram' : 'Nhận Key qua Telegram'}</a>
          <a href="${getWhatsAppConfirmUrl(orderCode, 'PayPal')}" target="_blank" rel="noopener" class="btn btn-success btn-sm">💬 WhatsApp</a>
        </div>
      </div>`;
  } else {
    panel.innerHTML = `
      <div style="flex:1;text-align:left;">
        <div style="font-size:13px;font-weight:700;color:#b45309;text-transform:uppercase;">Binance Pay / USDT (10 USDT Lifetime)</div>
        <p style="font-size:13px;color:#475569;margin:6px 0 10px;">
          ${isEn
            ? `Message us on Telegram (<strong>@${OWNER_PAYMENT.telegramUser}</strong>) or WhatsApp with Order Code <strong>${orderCode}</strong> to receive our Binance Pay ID / USDT TRC20 address and instant license key.`
            : `Nhắn Telegram (<strong>@${OWNER_PAYMENT.telegramUser}</strong>) hoặc Zalo kèm mã đơn <strong>${orderCode}</strong> để nhận Binance Pay ID / ví USDT và kích hoạt mã PRO trong 2 phút.`}
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="${getTelegramConfirmUrl(orderCode, 'Binance Pay / USDT', state.lang)}" target="_blank" rel="noopener" class="btn btn-pro btn-sm">🟡 ${isEn ? 'Pay via Binance (Telegram)' : 'Nhận địa chỉ Binance qua Telegram'}</a>
          <a href="mailto:${OWNER_PAYMENT.email}?subject=BaoGiaQR%20PRO%20${orderCode}" class="btn btn-outline btn-sm">✉️ Email: ${OWNER_PAYMENT.email}</a>
        </div>
      </div>`;
  }

  const saved = getSavedLicense();
  if (proUnlocked && saved) {
    $('licenseStatusMsg').className = 'status-msg ok';
    $('licenseStatusMsg').textContent = isEn
      ? `✅ PRO Lifetime Active (${saved.key})`
      : `✅ Đã kích hoạt PRO Trọn Đời (${saved.key})`;
  }
}

// --- History Modal ---
function openHistoryModal() {
  const list = getHistory();
  const wrap = $('historyListBody');
  const isEn = state.lang === 'en';
  if (!list.length) {
    wrap.innerHTML = `<p style="color:#64748b;text-align:center;padding:24px 0;">${isEn ? 'No saved documents yet. Click "Save Draft" to store your quotes & invoices locally.' : 'Chưa có báo giá/hóa đơn nào được lưu. Bấm "Lưu lịch sử" để lưu lại trên máy bạn.'}</p>`;
  } else {
    wrap.innerHTML = list.map((rec, idx) => {
      const tot = computeTotals(rec);
      return `<div class="history-item">
        <div>
          <div style="font-weight:700;font-size:14px;">${escapeHtml(rec.docNumber)} — ${escapeHtml(rec.clientName || rec.clientCompany || 'Khách hàng')}</div>
          <div style="font-size:12px;color:#64748b;">${escapeHtml(rec.issueDate)} • <strong>${formatMoney(tot.grandTotal, rec.currency)}</strong></div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-primary btn-sm hist-load" data-idx="${idx}">${isEn ? 'Open' : 'Mở lại'}</button>
          <button type="button" class="btn btn-danger-soft btn-sm hist-del" data-idx="${idx}">×</button>
        </div>
      </div>`;
    }).join('');

    wrap.querySelectorAll('.hist-load').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rec = list[Number(btn.dataset.idx)];
        if (rec) {
          state = JSON.parse(JSON.stringify(rec));
          saveDraft();
          syncFormFromState();
          applyLanguageUI();
          renderSheet();
          $('historyModal').hidden = true;
          showToast(isEn ? '✓ Document loaded!' : '✓ Đã mở lại chứng từ!');
        }
      });
    });
    wrap.querySelectorAll('.hist-del').forEach((btn) => {
      btn.addEventListener('click', () => {
        list.splice(Number(btn.dataset.idx), 1);
        localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(list));
        openHistoryModal();
      });
    });
  }
  $('historyModal').hidden = false;
}

// --- Signature Pad Setup ---
function setupSignaturePad() {
  const canvas = $('signatureCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let drawing = false;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0) {
      canvas.width = Math.round(rect.width * 2);
      canvas.height = 220;
      ctx.scale(2, 2);
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0f172a';
    }
  };
  resize();

  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const start = (e) => {
    if (!proUnlocked) {
      openProModal(state.lang === 'en'
        ? 'Hand-drawn digital signature & Red Company Stamp are PRO features ($9.99 lifetime)!'
        : 'Ký tay điện tử & Con dấu tròn đỏ doanh nghiệp thuộc gói PRO (149.000đ trọn đời)!');
      return;
    }
    drawing = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };
  const move = (e) => {
    if (!drawing) return;
    e.preventDefault();
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };
  const end = () => {
    if (!drawing) return;
    drawing = false;
    state.signatureDataUrl = canvas.toDataURL('image/png');
    saveDraft();
    renderSheet();
  };

  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', end);

  $('btnClearSig')?.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    state.signatureDataUrl = '';
    saveDraft();
    renderSheet();
  });
}

// --- Client Payment View Mode (#view=...) ---
function mountClientViewMode() {
  document.querySelectorAll('.editor-panel, .hero-strip, .preview-toolbar, .b2b-section').forEach((el) => { el.hidden = true; });
  const studio = document.querySelector('.studio-wrap');
  if (studio) {
    studio.style.gridTemplateColumns = '1fr';
    studio.style.maxWidth = '880px';
  }
  const totals = computeTotals(state);
  const payable = totals.deposit > 0 ? totals.balanceDue : totals.grandTotal;
  const isEn = state.lang === 'en';

  const banner = document.createElement('div');
  banner.className = 'client-view-banner';
  banner.innerHTML = `
    <div>
      <div style="font-size:12px;color:#94a3b8;">${isEn ? 'Secure Payment Document' : 'Cổng xem Báo giá & Thanh toán nhanh'}</div>
      <div style="font-size:16px;font-weight:800;">${escapeHtml(state.docNumber)} • ${formatMoney(payable, state.currency)}</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button type="button" class="btn btn-primary btn-sm" id="cvPrintBtn">🖨️ ${isEn ? 'Download PDF' : 'Tải PDF A4'}</button>
      <a href="${window.location.pathname}" class="btn btn-pro btn-sm">✨ ${isEn ? 'Create Your Own Free' : 'Tạo báo giá miễn phí'}</a>
    </div>
  `;

  const copyBar = document.createElement('div');
  copyBar.className = 'client-copy-bar';
  if (state.bankAccount) {
    copyBar.innerHTML = `
      <button type="button" class="btn btn-outline btn-sm" id="cvCopyAcc">📋 ${isEn ? 'Copy Account:' : 'Chép STK:'} ${escapeHtml(state.bankAccount)}</button>
      <button type="button" class="btn btn-outline btn-sm" id="cvCopyAmt">📋 ${isEn ? 'Copy Amount:' : 'Chép số tiền:'} ${Math.round(payable).toLocaleString('vi-VN')}</button>
      <button type="button" class="btn btn-outline btn-sm" id="cvCopyRef">📋 ${isEn ? 'Copy Ref:' : 'Chép nội dung:'} ${escapeHtml(state.docNumber)}</button>
    `;
  }

  studio.parentNode.insertBefore(banner, studio);
  studio.parentNode.insertBefore(copyBar, studio);

  $('cvPrintBtn')?.addEventListener('click', () => window.print());
  $('cvCopyAcc')?.addEventListener('click', async () => { await navigator.clipboard.writeText(state.bankAccount); showToast('✓ Đã sao chép STK!'); });
  $('cvCopyAmt')?.addEventListener('click', async () => { await navigator.clipboard.writeText(String(Math.round(payable))); showToast('✓ Đã sao chép số tiền!'); });
  $('cvCopyRef')?.addEventListener('click', async () => { await navigator.clipboard.writeText(state.docNumber); showToast('✓ Đã sao chép nội dung CK!'); });
}

// --- Bind All Form & Action Events ---
function bindEvents() {
  const bindInput = (id, key, isNum = false) => {
    const el = $(id);
    if (!el) return;
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, (e) => {
      state[key] = isNum ? (Number(e.target.value) || 0) : e.target.value;
      saveDraft();
      renderSheet();
    });
  };

  bindInput('inpDocType', 'docType');
  bindInput('inpDocNumber', 'docNumber');
  bindInput('inpIssueDate', 'issueDate');
  bindInput('inpDueDate', 'dueDate');
  bindInput('inpCurrency', 'currency');
  bindInput('inpSenderName', 'senderName');
  bindInput('inpSenderTax', 'senderTax');
  bindInput('inpSenderPhone', 'senderPhone');
  bindInput('inpSenderEmail', 'senderEmail');
  bindInput('inpSenderAddress', 'senderAddress');
  bindInput('inpClientName', 'clientName');
  bindInput('inpClientCompany', 'clientCompany');
  bindInput('inpClientPhone', 'clientPhone');
  bindInput('inpClientAddress', 'clientAddress');
  bindInput('inpDiscountPct', 'discountPct', true);
  bindInput('inpVatPct', 'vatPct', true);
  bindInput('inpDepositPaid', 'depositPaid', true);
  bindInput('inpBankCode', 'bankCode');
  bindInput('inpBankAccount', 'bankAccount');
  bindInput('inpBankOwner', 'bankOwner');
  bindInput('inpPaypalIban', 'paypalOrIban');
  bindInput('inpNotes', 'notes');

  $('inpAccentColor')?.addEventListener('input', (e) => {
    state.accentColor = e.target.value;
    saveDraft();
    renderSheet();
  });

  // PRO gated Stamp input
  $('inpStampCompany')?.addEventListener('input', (e) => {
    if (!proUnlocked && e.target.value.trim()) {
      e.target.value = '';
      openProModal(state.lang === 'en'
        ? 'Automatic Red Company Stamp generator is a PRO feature ($9.99 lifetime)!'
        : 'Tạo Con Dấu Tròn Đỏ doanh nghiệp tự động thuộc gói PRO (149.000đ trọn đời)!');
      return;
    }
    state.stampCompany = e.target.value;
    saveDraft();
    renderSheet();
  });

  // PRO gated Logo upload
  $('inpLogoFile')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!proUnlocked) {
      e.target.value = '';
      openProModal(state.lang === 'en'
        ? 'Upload your own custom brand logo on every quote & invoice with PRO ($9.99 lifetime)!'
        : 'Gắn Logo thương hiệu riêng lên báo giá & hóa đơn thuộc gói PRO (149.000đ trọn đời)!');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      state.logoDataUrl = String(reader.result || '');
      saveDraft();
      renderSheet();
      showToast('✓ Đã gắn Logo thương hiệu!');
    };
    reader.readAsDataURL(file);
  });

  $('btnClearLogo')?.addEventListener('click', () => {
    state.logoDataUrl = '';
    if ($('inpLogoFile')) $('inpLogoFile').value = '';
    saveDraft();
    renderSheet();
  });

  // Presets
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pKey = btn.dataset.preset;
      const keepLogo = state.logoDataUrl;
      const keepSig = state.signatureDataUrl;
      state = buildDefaultState(pKey);
      state.logoDataUrl = keepLogo;
      state.signatureDataUrl = keepSig;
      saveDraft();
      syncFormFromState();
      applyLanguageUI();
      renderSheet();
      showToast(state.lang === 'en' ? '✓ Sample template loaded!' : '✓ Đã nạp mẫu thử chuyên nghiệp!');
    });
  });

  // Add Item
  $('btnAddItem')?.addEventListener('click', () => {
    state.items.push({ desc: '', unit: state.lang === 'en' ? 'Unit' : 'Cái', qty: 1, price: 0 });
    saveDraft();
    renderItemsEditor();
    renderSheet();
  });

  // Language switch
  $('btnLangSwitch')?.addEventListener('click', () => {
    state.lang = state.lang === 'vi' ? 'en' : 'vi';
    saveDraft();
    populateBanks();
    renderItemsEditor();
    renderThemeButtons();
    applyLanguageUI();
    renderSheet();
  });

  // Export PDF (Native Crisp Vector A4 Print)
  const triggerPdf = () => {
    document.title = `${state.docNumber || 'BaoGiaQR'} - ${state.senderName || 'BaoGiaQR'}`;
    window.print();
  };
  $('btnExportPdf')?.addEventListener('click', triggerPdf);
  $('btnExportPdf2')?.addEventListener('click', triggerPdf);

  // Export HD PNG for Zalo / Messenger
  const triggerPng = async () => {
    try {
      showToast(state.lang === 'en' ? '⏳ Rendering HD PNG...' : '⏳ Đang xuất ảnh PNG sắc nét gửi Zalo...');
      const res = await exportDocumentToPng(state, { isPro: proUnlocked });
      showToast(state.lang === 'en' ? `✓ Downloaded ${res.filename}` : `✓ Đã tải ${res.filename} — Gửi thẳng qua Zalo ngay!`);
    } catch {
      showToast(state.lang === 'en' ? 'Please use Export PDF A4 for best quality.' : 'Không xuất được PNG do ảnh QR bị chặn CORS — hãy bấm Xuất PDF A4 nhé!');
    }
  };
  $('btnExportPng')?.addEventListener('click', triggerPng);
  $('btnExportPng2')?.addEventListener('click', triggerPng);

  // Shareable Client Payment Link
  const triggerShare = async () => {
    const encoded = encodeShareState({ ...state, hideWatermark: proUnlocked });
    const shareUrl = `${window.location.origin}${window.location.pathname}#view=${encoded}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(state.lang === 'en' ? '✓ Payment link copied! Send directly to your client.' : '✓ Đã chép Link gửi khách (có nút sao chép STK & VietQR)!');
    } catch {
      window.prompt('Sao chép đường link gửi khách hàng:', shareUrl);
    }
  };
  $('btnShareLink')?.addEventListener('click', triggerShare);
  $('btnShareLink2')?.addEventListener('click', triggerShare);

  // Save & History
  $('btnSaveHistory')?.addEventListener('click', saveToHistory);
  $('btnOpenHistory')?.addEventListener('click', openHistoryModal);
  $('btnCloseHistory')?.addEventListener('click', () => { $('historyModal').hidden = true; });
  $('btnExportCsv')?.addEventListener('click', () => {
    if (!proUnlocked) {
      $('historyModal').hidden = true;
      openProModal(state.lang === 'en'
        ? 'Exporting revenue ledger to Excel/CSV is a PRO feature ($9.99 lifetime)!'
        : 'Xuất bảng tổng hợp doanh thu ra Excel (.CSV) thuộc gói PRO (149.000đ trọn đời)!');
      return;
    }
    const list = getHistory();
    if (!list.length) return showToast('Chưa có dữ liệu lịch sử để xuất!');
    exportHistoryToCsv(list);
    showToast('✓ Đã xuất file báo cáo doanh thu (.CSV)!');
  });

  // PRO Modal
  $('btnOpenPro')?.addEventListener('click', () => openProModal());
  $('btnClosePro')?.addEventListener('click', closeProModal);
  $('proModal')?.addEventListener('click', (e) => { if (e.target === $('proModal')) closeProModal(); });
  $('historyModal')?.addEventListener('click', (e) => { if (e.target === $('historyModal')) $('historyModal').hidden = true; });

  $('tabPayVietQr')?.addEventListener('click', () => { selectedPayTab = 'vietqr'; renderProModalContent(); });
  $('tabPayPayPal')?.addEventListener('click', () => { selectedPayTab = 'paypal'; renderProModalContent(); });
  $('tabPayBinance')?.addEventListener('click', () => { selectedPayTab = 'binance'; renderProModalContent(); });

  $('btnActivateLicense')?.addEventListener('click', async () => {
    const raw = $('inpLicenseKey').value;
    const msgEl = $('licenseStatusMsg');
    const res = await activateLicenseKey(raw);
    if (res.ok) {
      proUnlocked = true;
      msgEl.className = 'status-msg ok';
      msgEl.textContent = state.lang === 'en'
        ? `🎉 Unlocked PRO Lifetime (${res.record.key})! All features & watermark removal active.`
        : `🎉 Kích hoạt thành công PRO Trọn Đời (${res.record.key})! Đã gỡ toàn bộ watermark & mở khóa mọi tính năng.`;
      applyLanguageUI();
      renderThemeButtons();
      renderSheet();
      showToast('👑 BaoGiaQR PRO Trọn Đời đã kích hoạt!');
    } else {
      msgEl.className = 'status-msg err';
      msgEl.textContent = state.lang === 'en' ? res.errorEn : res.errorVi;
    }
  });
}

// --- Boot ---
async function init() {
  proUnlocked = await isProActive();
  state = loadInitialState();
  syncFormFromState();
  applyLanguageUI();
  renderSheet();

  if (clientViewMode) {
    mountClientViewMode();
  } else {
    bindEvents();
    setupSignaturePad();
  }
}

document.addEventListener('DOMContentLoaded', init);
