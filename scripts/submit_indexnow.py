#!/usr/bin/env python3
"""Submit all BaoGiaQR URLs to IndexNow (Bing, Yandex, ChatGPT/Perplexity Search)."""
import json
import urllib.request

HOST = "baogiaqr.pages.dev"
KEY = "9b4e7c2a1d8f5036a7e4b2c1d9f0e8a3"
URLS = [
    f"https://{HOST}/",
    f"https://{HOST}/en/",
    f"https://{HOST}/tao-bao-gia/",
    f"https://{HOST}/tao-hoa-don-vietqr/",
    f"https://{HOST}/de-nghi-thanh-toan/",
]


def main():
    payload = {
        "host": HOST,
        "key": KEY,
        "keyLocation": f"https://{HOST}/{KEY}.txt",
        "urlList": URLS,
    }
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        "https://api.indexnow.org/indexnow",
        data=data,
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            print(f"[IndexNow] HTTP {resp.status} — Submitted {len(URLS)} URLs successfully!")
    except Exception as e:
        print(f"[IndexNow] Notice: {e}")


if __name__ == "__main__":
    main()
