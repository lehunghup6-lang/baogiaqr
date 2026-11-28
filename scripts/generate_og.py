#!/usr/bin/env python3
"""Generate crisp 1200x630 Open Graph preview card for BaoGiaQR."""
import os
from PIL import Image, ImageDraw, ImageFont

OUT_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dist", "assets", "og-cover.png")


def load_font(size: int, bold: bool = False):
    candidates = [
        r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), "#0f172a")
    draw = ImageDraw.Draw(img)

    # Smooth horizontal dark-navy to cobalt gradient
    for x in range(W):
        t = x / W
        r = int(15 + (29 - 15) * t)
        g = int(23 + (78 - 23) * t)
        b = int(42 + (216 - 42) * t)
        draw.line([(x, 0), (x, H)], fill=(r, g, b))

    # Decorative subtle glow circles
    draw.ellipse((780, -120, 1280, 380), fill=(14, 165, 233))
    # Soften overlay
    overlay = Image.new("RGBA", (W, H), (15, 23, 42, 165))
    img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
    draw = ImageDraw.Draw(img)

    # Brand badge
    draw.rounded_rectangle((70, 64, 134, 128), radius=16, fill="#2563eb")
    draw.text((84, 78), "QR", fill="#ffffff", font=load_font(30, bold=True))
    draw.text((152, 72), "BaoGiaQR", fill="#ffffff", font=load_font(38, bold=True))
    draw.rounded_rectangle((356, 78, 534, 114), radius=18, fill="#f59e0b")
    draw.text((374, 84), "MIỄN PHÍ 100%", fill="#ffffff", font=load_font(20, bold=True))

    # Main headline
    draw.text((70, 168), "Tạo Báo Giá & Hóa Đơn", fill="#ffffff", font=load_font(54, bold=True))
    draw.text((70, 238), "Kèm Mã VietQR Tự Động", fill="#38bdf8", font=load_font(54, bold=True))
    draw.text((70, 326), "Tự điền chính xác số tiền & nội dung chuyển khoản cho 45+ ngân hàng.", fill="#cbd5e1", font=load_font(23))
    draw.text((70, 362), "Xuất PDF A4 sắc nét • Ảnh PNG gửi Zalo 1 bấm • 100% bảo mật cục bộ.", fill="#cbd5e1", font=load_font(23))

    # Feature pills
    pills = ["⚡ 30 Giây Xong", "🏦 45+ Ngân Hàng VietQR", "📸 Xuất PNG Zalo", "🔒 Không Lưu Server"]
    px = 70
    for text in pills:
        f = load_font(18, bold=True)
        bbox = draw.textbbox((0, 0), text, font=f)
        pw = (bbox[2] - bbox[0]) + 34
        draw.rounded_rectangle((px, 434, px + pw, 476), radius=21, fill=(30, 58, 138), outline=(96, 165, 250), width=2)
        draw.text((px + 17, 444), text, fill="#ffffff", font=f)
        px += pw + 14

    # Mini invoice mockup on the right
    mx, my = 805, 96
    draw.rounded_rectangle((mx, my, mx + 325, my + 435), radius=18, fill="#ffffff")
    draw.rounded_rectangle((mx, my, mx + 325, my + 16), radius=6, fill="#1d4ed8")
    draw.text((mx + 22, my + 34), "BẢNG BÁO GIÁ", fill="#1d4ed8", font=load_font(22, bold=True))
    draw.text((mx + 22, my + 64), "Số: BG-2026-018", fill="#64748b", font=load_font(15))
    draw.line((mx + 22, my + 94, mx + 303, my + 94), fill="#e2e8f0", width=2)
    # Mock rows
    for idx, (label, price) in enumerate([("Thiết kế Website SEO", "8.500.000đ"), ("Landing Page Zalo", "3.600.000đ"), ("Cloudflare + Tối ưu", "1.800.000đ")]):
        ry = my + 112 + idx * 42
        draw.text((mx + 22, ry), label, fill="#0f172a", font=load_font(15, bold=True))
        draw.text((mx + 215, ry), price, fill="#334155", font=load_font(15))
        draw.line((mx + 22, ry + 28, mx + 303, ry + 28), fill="#f1f5f9", width=1)
    # Total pill
    draw.rounded_rectangle((mx + 22, my + 248, mx + 303, my + 292), radius=10, fill="#eff6ff")
    draw.text((mx + 34, my + 260), "TỔNG:", fill="#1d4ed8", font=load_font(17, bold=True))
    draw.text((mx + 165, my + 258), "13.900.000đ", fill="#1d4ed8", font=load_font(20, bold=True))
    # Mock QR block
    draw.rounded_rectangle((mx + 22, my + 308, mx + 122, my + 408), radius=10, fill="#0f172a")
    for gx in range(4):
        for gy in range(4):
            if (gx + gy) % 2 == 0:
                draw.rectangle((mx + 34 + gx * 19, my + 320 + gy * 19, mx + 49 + gx * 19, my + 335 + gy * 19), fill="#ffffff")
    draw.text((mx + 136, my + 320), "VIETQR ĐỘNG", fill="#059669", font=load_font(14, bold=True))
    draw.text((mx + 136, my + 346), "Quét là điền sẵn", fill="#334155", font=load_font(15))
    draw.text((mx + 136, my + 370), "số tiền & mã đơn", fill="#334155", font=load_font(15))

    # Footer URL
    draw.text((70, 540), "baogiaqr.pages.dev  •  Free Invoice & VietQR Quotation Studio", fill="#94a3b8", font=load_font(20, bold=True))

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    img.save(OUT_PATH, "PNG", optimize=True)
    print(f"[OK] Generated OG cover: {OUT_PATH} ({os.path.getsize(OUT_PATH)} bytes)")


if __name__ == "__main__":
    main()
