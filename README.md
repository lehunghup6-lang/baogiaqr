# BaoGiaQR — Free Online Invoice, Quotation & Dynamic VietQR Generator

> **Live App (Vietnamese):** https://baogiaqr.pages.dev/  
> **Live App (English):** https://baogiaqr.pages.dev/en/

[![Cloudflare Pages](https://img.shields.io/badge/Hosted%20on-Cloudflare%20Pages-F38020?logo=cloudflare&logoColor=white)](https://baogiaqr.pages.dev/)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Client--Side-16a34a)](https://baogiaqr.pages.dev/)

**BaoGiaQR** is a fast, 100% client-side web studio for freelancers, agencies, shops, and SMEs to generate boardroom-ready **Quotations (Báo giá)**, **Invoices (Hóa đơn)**, **Payment Requests (Đề nghị thanh toán)**, and **Receipts (Phiếu thu)** with **auto-filled dynamic NAPAS VietQR codes** (45+ Vietnamese banks) and **international USD/EUR payment details**.

![BaoGiaQR Preview](dist/assets/og-cover.png)

## ✨ Key Features

- **⚡ Dynamic VietQR (45+ Vietnamese Banks):** Automatically encodes exact payable balance & document reference (`BG-2026-001`) so clients scan and pay in 3 seconds with zero typos.
- **📸 1-Click HD PNG Export for Zalo/Messenger:** Renders a crisp `1240px` PNG directly on HTML5 Canvas — drop straight into Zalo, WhatsApp, or Messenger chats.
- **🖨️ Crisp Vector A4 PDF:** Native `@media print` A4 stylesheet with razor-sharp typography.
- **🔗 Serverless Shareable Client Payment Links (`#view=...`):** Encodes the document directly in the URL hash — clients open a clean payment portal with 1-click Copy Account / Copy Amount / Copy Reference buttons.
- **🔢 Auto Amount-in-Words (Vietnamese & English):** Converts any VND, USD, or EUR total into proper accounting words automatically.
- **🔒 100% Local-First Privacy:** Zero data is sent to any backend server. Everything stays in your browser.
- **👑 PRO Lifetime Features:** Watermark removal, custom brand logo, hand-drawn digital signature pad, automatic circular red company stamp generator, 6 executive themes, unlimited saved client history, and Excel (`.csv`) revenue ledger export.

## 🌐 Dedicated Routes

- `/` — Main Vietnamese Studio (Tạo Báo Giá & Hóa Đơn VietQR)
- `/en/` — International English Invoice & Quote Generator (USD / EUR / VND)
- `/tao-bao-gia/` — Tạo Bảng Báo Giá Online Miễn Phí
- `/tao-hoa-don-vietqr/` — Tạo Hóa Đơn Bán Hàng Có Mã VietQR
- `/de-nghi-thanh-toan/` — Tạo Giấy Đề Nghị Thanh Toán PDF

## 🚀 Run Locally

```bash
cd dist
python -m http.server 8080
```
Open `http://localhost:8080`.
