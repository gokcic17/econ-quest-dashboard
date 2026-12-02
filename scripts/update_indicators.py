import json
from datetime import datetime, timezone, timedelta
from pathlib import Path
import urllib.request

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "indicators.json"
JST = timezone(timedelta(hours=9))


def fetch_usdjpy_stooq() -> str | None:
    """無料で取得可能なStooqの日足CSVから最新ドル円レートを取得するサンプル"""
    url = "https://stooq.com/q/l/?s=usdjpy&f=sd2t2ohlcv&h&e=csv"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=10) as res:
            lines = res.read().decode("utf-8").strip().splitlines()
            if len(lines) >= 2:
                cols = lines[1].split(",")
                close_val = float(cols[6])
                return f"{close_val:.2f}円"
    except Exception as e:
        print(f"USDJPY fetch skipped: {e}")
    return None


def main():
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    now_str = datetime.now(JST).strftime("%Y-%m-%d %H:%M JST")
    data["updated_at"] = f"{now_str} (GitHub Actions 自動同期)"

    usdjpy_val = fetch_usdjpy_stooq()
    if usdjpy_val:
        for item in data["indicators"]:
            if item["id"] == "usdjpy":
                item["latest_value"] = usdjpy_val
                try:
                    num = float(usdjpy_val.replace("円", ""))
                    # 100円〜165円を0〜100%ゲージにマッピング
                    pct = max(5, min(100, int((num - 100) / 65 * 100)))
                    item["gauge_percent"] = pct
                except ValueError:
                    pass

    with open(DATA_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print("Updated indicators.json successfully.")


if __name__ == "__main__":
    main()
