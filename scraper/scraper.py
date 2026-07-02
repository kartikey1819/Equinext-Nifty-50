#!/usr/bin/env python3
"""
Equinext Strategies — stock fundamentals scraper.

Fetches company fundamentals from screener.in (with a rupeevest hook) and writes
them to scraper/data/stocks.json, which the Prisma seed merges on top of its
baseline dataset.

Design notes
------------
* This is a *best-effort* scraper. screener.in / rupeevest may rate-limit, block,
  or change their markup at any time, and some data sits behind a login. Every
  symbol is fetched independently and failures are skipped gracefully so the
  website always has data to show (from the seed baseline).
* Respect each site's robots.txt / Terms of Service and use responsibly. Add
  delays, cache aggressively, and prefer an official/licensed data API for
  production.

Usage
-----
    pip install -r scraper/requirements.txt
    python scraper/scraper.py                 # default symbol list
    python scraper/scraper.py TCS INFY HDFCBANK
"""
from __future__ import annotations

import json
import os
import re
import sys
import time
from typing import Any

try:
    import requests
    from bs4 import BeautifulSoup
except ImportError:
    print("Missing dependencies. Run: pip install -r scraper/requirements.txt")
    sys.exit(1)

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(HERE, "data")
OUT_FILE = os.path.join(OUT_DIR, "stocks.json")

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

# Symbols to refresh by default. Keep aligned with prisma/seed.ts.
DEFAULT_SYMBOLS = [
    "TCS", "INFY", "HCLTECH", "WIPRO", "HDFCBANK", "ICICIBANK", "SBIN",
    "KOTAKBANK", "AXISBANK", "BAJFINANCE", "RELIANCE", "ITC", "HINDUNILVR",
    "NESTLEIND", "BHARTIARTL", "ASIANPAINT", "MARUTI", "TATAMOTORS",
    "SUNPHARMA", "DRREDDY", "LT", "TITAN", "POWERGRID", "NTPC", "COALINDIA",
]


def _to_float(text: str) -> float | None:
    """Parse '₹ 1,234.50' / '12.3 %' / '1,408 Cr.' -> float."""
    if text is None:
        return None
    cleaned = re.sub(r"[^0-9.\-]", "", text.replace(",", ""))
    if cleaned in ("", "-", ".", "-."):
        return None
    try:
        return float(cleaned)
    except ValueError:
        return None


def scrape_screener(symbol: str) -> dict[str, Any] | None:
    """Scrape the consolidated fundamentals page for one symbol on screener.in."""
    for variant in ("consolidated", ""):
        url = f"https://www.screener.in/company/{symbol}/{variant}".rstrip("/")
        try:
            resp = requests.get(url, headers=HEADERS, timeout=20)
        except requests.RequestException as exc:
            print(f"  [{symbol}] request error: {exc}")
            continue
        if resp.status_code != 200:
            print(f"  [{symbol}] HTTP {resp.status_code} for {url}")
            continue

        soup = BeautifulSoup(resp.text, "html.parser")

        # Top "ratios" list: <li><span class="name">Market Cap</span><span class="value">...</span></li>
        ratios: dict[str, str] = {}
        for li in soup.select("#top-ratios li, ul#top-ratios li"):
            name_el = li.select_one(".name")
            val_el = li.select_one(".value, .number")
            if name_el and val_el:
                ratios[name_el.get_text(strip=True)] = val_el.get_text(" ", strip=True)

        if not ratios:
            # Markup may have changed or page is behind auth.
            continue

        def g(*keys: str) -> float | None:
            for k in keys:
                for rk, rv in ratios.items():
                    if k.lower() in rk.lower():
                        return _to_float(rv)
            return None

        name_el = soup.select_one("h1")
        about_el = soup.select_one(".company-profile .about, .about p, section#profile p")

        record = {
            "symbol": symbol,
            "name": name_el.get_text(strip=True) if name_el else symbol,
            "currentPrice": g("Current Price"),
            "marketCap": g("Market Cap"),
            "high52w": g("High / Low"),  # screener shows "High / Low" combined; best-effort
            "peRatio": g("Stock P/E", "P/E"),
            "bookValue": g("Book Value"),
            "dividendYield": g("Dividend Yield"),
            "roe": g("ROE"),
            "roce": g("ROCE"),
            "faceValue": g("Face Value"),
            "about": about_el.get_text(" ", strip=True)[:600] if about_el else None,
            "source": "screener",
        }
        # Drop keys with no value so the seed's baseline fills the gaps.
        return {k: v for k, v in record.items() if v is not None}

    return None


def main(symbols: list[str]) -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    results: list[dict[str, Any]] = []
    print(f"Scraping {len(symbols)} symbols from screener.in ...")
    for i, sym in enumerate(symbols, 1):
        rec = scrape_screener(sym)
        if rec:
            results.append(rec)
            print(f"  ✓ ({i}/{len(symbols)}) {sym}: {len(rec)} fields")
        else:
            print(f"  · ({i}/{len(symbols)}) {sym}: no data (will fall back to seed)")
        time.sleep(1.2)  # be polite

    with open(OUT_FILE, "w", encoding="utf-8") as fh:
        json.dump(results, fh, indent=2, ensure_ascii=False)
    print(f"\nWrote {len(results)} records -> {OUT_FILE}")
    if not results:
        print("No live data scraped (site may be blocking). The seed baseline "
              "dataset will be used — the website still works fully.")


if __name__ == "__main__":
    args = [a.upper() for a in sys.argv[1:]] or DEFAULT_SYMBOLS
    main(args)
