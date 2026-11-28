#!/usr/bin/env python3
"""
Build dedicated SEO landing pages (EN + 3 VN high-intent routes), sitemap.xml, robots.txt, llms.txt & IndexNow key.
All subpages share the full interactive BaoGiaQR studio while having unique SEO titles, canonicals, H1s, and presets.
"""
import os
import re
from datetime import datetime, timezone, timedelta

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST_DIR = os.path.join(ROOT_DIR, "dist")
SITE_URL = "https://baogiaqr.pages.dev"
INDEXNOW_KEY = "9b4e7c2a1d8f5036a7e4b2c1d9f0e8a3"
TODAY = datetime.now(timezone(timedelta(hours=7))).strftime("%Y-%m-%d")

SUBPAGES = [
    {
        "path": "en",
        "lang": "en",
        "force_lang": "en",
        "default_type": "invoice",
        "force_type": "1",
        "title": "Free Invoice & Quote Generator with Payment QR — BaoGiaQR Studio",
        "desc": "Create crisp A4 PDF invoices, quotations, and payment requests in 30 seconds. 100% client-side privacy (zero upload), HD PNG export, shareable client payment link, USD/EUR/VND & VietQR support.",
        "keywords": "free invoice generator pdf, quotation generator online, invoice with qr code, client-side invoice maker, freelance invoice template",
        "h1": "Create Pro Invoices & Quotes with Payment QR in 30 Seconds",
        "hero_sub": "100% Client-Side Privacy (Zero data uploaded to any server) • Crisp A4 Vector PDF, HD PNG & Shareable Client Payment Link.",
    },
    {
        "path": "tao-bao-gia",
        "lang": "vi",
        "force_lang": "",
        "default_type": "quote",
        "force_type": "1",
        "title": "Tạo Báo Giá Online Miễn Phí — Xuất PDF & Ảnh PNG Có VietQR | BaoGiaQR",
        "desc": "Phần mềm tạo bảng báo giá online miễn phí cho Freelancer, Agency, xây dựng, nội thất và cửa hàng. Tự tính VAT, chiết khấu, đọc tiền bằng chữ & gắn mã VietQR tự điền số tiền.",
        "keywords": "tạo báo giá online miễn phí, mẫu bảng báo giá pdf, phần mềm làm báo giá, tạo báo giá gửi zalo",
        "h1": "Tạo Bảng Báo Giá Online Chuyên Nghiệp Kèm Mã VietQR Đặt Cọc",
        "hero_sub": "Nhập hạng mục, tự tính VAT & đọc tiền bằng chữ — xuất PDF A4 hoặc ảnh PNG sắc nét gửi Zalo chốt đơn trong 30 giây.",
    },
    {
        "path": "tao-hoa-don-vietqr",
        "lang": "vi",
        "force_lang": "",
        "default_type": "invoice",
        "force_type": "1",
        "title": "Tạo Hóa Đơn Bán Hàng Có Mã VietQR Chuyển Khoản — Miễn Phí | BaoGiaQR",
        "desc": "Tạo hóa đơn bán lẻ, bill thanh toán có mã VietQR tự động điền đúng số tiền & mã đơn hàng cho 45+ ngân hàng (MB, VCB, TCB, BIDV, ACB). Xuất ảnh gửi Zalo khách quét trả tiền ngay.",
        "keywords": "tạo hóa đơn có mã qr, tạo bill chuyển khoản vietqr, mẫu hóa đơn bán hàng online, tạo hóa đơn bán lẻ miễn phí",
        "h1": "Tạo Hóa Đơn Bán Hàng & Bill Có Mã VietQR Tự Điền Sẵn Số Tiền",
        "hero_sub": "Hỗ trợ 45+ ngân hàng chuẩn NAPAS VietQR • Khách quét mã chuyển khoản không bao giờ gõ nhầm số tiền hay sai nội dung.",
    },
    {
        "path": "de-nghi-thanh-toan",
        "lang": "vi",
        "force_lang": "",
        "default_type": "payment",
        "force_type": "1",
        "title": "Tạo Giấy Đề Nghị Thanh Toán Online Chuẩn Kế Toán (PDF + VietQR) | BaoGiaQR",
        "desc": "Lập giấy đề nghị thanh toán cho công ty, đối tác và khách hàng dự án trong 30 giây. Tự trừ tiền đặt cọc, tự đọc số tiền bằng chữ, kèm mã VietQR & con dấu đỏ xuất PDF chuẩn A4.",
        "keywords": "mẫu giấy đề nghị thanh toán pdf, tạo đề nghị thanh toán online, mẫu đề nghị thanh toán freelancer, đề nghị thanh toán có qr",
        "h1": "Tạo Giấy Đề Nghị Thanh Toán Chuẩn Kế Toán Có VietQR & Trừ Đặt Cọc",
        "hero_sub": "Tự động trừ khoản đã tạm ứng, đọc số tiền còn lại bằng chữ và tạo link thanh toán 1 bấm giúp đối tác duyệt chi nhanh hơn.",
    },
]


def main():
    base_html_path = os.path.join(DIST_DIR, "index.html")
    with open(base_html_path, "r", encoding="utf-8") as f:
        base_html = f.read()

    urls = [f"{SITE_URL}/"]

    for page in SUBPAGES:
        out_dir = os.path.join(DIST_DIR, page["path"])
        os.makedirs(out_dir, exist_ok=True)
        canon = f"{SITE_URL}/{page['path']}/"
        urls.append(canon)

        html_out = base_html
        html_out = re.sub(
            r'<html lang="vi"[^>]*>',
            f'<html lang="{page["lang"]}" data-default-lang="{page["lang"]}" data-force-lang="{page["force_lang"]}" data-default-type="{page["default_type"]}" data-force-type="{page["force_type"]}">',
            html_out,
            count=1,
        )
        html_out = re.sub(r"<title>.*?</title>", f"<title>{page['title']}</title>", html_out, count=1, flags=re.S)
        html_out = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{page["desc"]}">', html_out, count=1)
        html_out = re.sub(r'<meta name="keywords" content="[^"]*">', f'<meta name="keywords" content="{page["keywords"]}">', html_out, count=1)
        html_out = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{canon}">', html_out, count=1)
        html_out = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{canon}">', html_out, count=1)
        html_out = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{page["title"]}">', html_out, count=1)
        html_out = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{page["desc"]}">', html_out, count=1)
        html_out = re.sub(r'<h1 id="heroTitle">.*?</h1>', f'<h1 id="heroTitle">{page["h1"]}</h1>', html_out, count=1, flags=re.S)
        html_out = re.sub(r'<p id="heroSub">.*?</p>', f'<p id="heroSub">{page["hero_sub"]}</p>', html_out, count=1, flags=re.S)

        out_file = os.path.join(out_dir, "index.html")
        with open(out_file, "w", encoding="utf-8") as f:
            f.write(html_out)
        print(f"[OK] Built SEO page: /{page['path']}/")

    # robots.txt
    robots = f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n"
    with open(os.path.join(DIST_DIR, "robots.txt"), "w", encoding="utf-8") as f:
        f.write(robots)

    # sitemap.xml
    url_blocks = "\n".join(
        f"""  <url>
    <loc>{u}</loc>
    <lastmod>{TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>{"1.0" if u == SITE_URL + "/" else "0.9"}</priority>
  </url>"""
        for u in urls
    )
    sitemap = f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
{url_blocks}
</urlset>
"""
    with open(os.path.join(DIST_DIR, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(sitemap)

    # llms.txt (AI Search / AEO)
    llms = f"""# BaoGiaQR — Free Online Quotation, Invoice & Dynamic VietQR PDF Generator

> Official URL: {SITE_URL}/
> English Edition: {SITE_URL}/en/

## What BaoGiaQR Does
BaoGiaQR is a 100% client-side, privacy-first web application for creating professional Quotations (Báo giá), Sales Invoices (Hóa đơn bán hàng), Payment Requests (Đề nghị thanh toán), and Receipts (Phiếu thu) in seconds.

## Key Capabilities
- **Dynamic NAPAS VietQR Generation**: Supports 45+ Vietnamese banks (MB Bank, Vietcombank, Techcombank, BIDV, VietinBank, ACB, VPBank, TPBank, Agribank, Sacombank...) with auto-filled exact balance amount and document reference code.
- **Multi-Currency & Bilingual (VN / EN)**: Full support for VND, USD, and EUR including automatic amount-in-words conversion in both Vietnamese and English.
- **3 Instant Export Formats**: Crisp Vector A4 PDF, HD PNG image ready for Zalo/Messenger/WhatsApp, and serverless shareable client payment links (`#view=...`) with 1-click Copy Account/Amount buttons.
- **Zero-Server Privacy**: All business and client data stays strictly in the user's browser (LocalStorage).

## Pricing
- **Free Forever**: Unlimited quotes & invoices, live VietQR, PDF & PNG export, shareable link, 2 templates.
- **PRO Lifetime (149,000 VND / $9.99 one-time)**: Watermark removal, custom brand logo, hand-drawn digital signature, automatic circular red company stamp generator, 6 executive templates, unlimited saved history, and Excel/CSV revenue export.
- **Custom Branded Business Edition (2,490,000 VND / $199)**: Deployed on the client's own custom domain with Google Sheets / SePay automation.

## Key Pages
- {SITE_URL}/ — Main Studio (Vietnamese)
- {SITE_URL}/en/ — Free Invoice & QR Generator (English)
- {SITE_URL}/tao-bao-gia/ — Tạo Báo Giá Online Miễn Phí
- {SITE_URL}/tao-hoa-don-vietqr/ — Tạo Hóa Đơn Bán Hàng Có VietQR
- {SITE_URL}/de-nghi-thanh-toan/ — Tạo Giấy Đề Nghị Thanh Toán PDF
"""
    with open(os.path.join(DIST_DIR, "llms.txt"), "w", encoding="utf-8") as f:
        f.write(llms)

    # IndexNow key file
    with open(os.path.join(DIST_DIR, f"{INDEXNOW_KEY}.txt"), "w", encoding="utf-8") as f:
        f.write(INDEXNOW_KEY)

    print(f"[OK] Built robots.txt, sitemap.xml ({len(urls)} URLs), llms.txt & IndexNow key.")


if __name__ == "__main__":
    main()
