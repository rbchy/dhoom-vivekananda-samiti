#!/usr/bin/env python3
"""
Supabase Storage-এর সব bucket-এর সব ফাইল একটা ফোল্ডারে ডাউনলোড করে।
শুধু Python-এর built-in লাইব্রেরি ব্যবহার করে, আলাদা কিছু ইনস্টল লাগে না।

প্রয়োজনীয় environment variable:
  SUPABASE_URL          https://xxxx.supabase.co
  SUPABASE_SERVICE_KEY  service_role বা secret key (private bucket পড়ার জন্য)
ঐচ্ছিক:
  STORAGE_BUCKETS       কমা দিয়ে আলাদা bucket-এর নাম; খালি থাকলে সব bucket
  OUTPUT_DIR            কোথায় রাখবে (ডিফল্ট: storage_backup)
"""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = os.environ["SUPABASE_URL"].rstrip("/")
KEY = os.environ["SUPABASE_SERVICE_KEY"]
OUT = os.environ.get("OUTPUT_DIR", "storage_backup")
ONLY = [b.strip() for b in os.environ.get("STORAGE_BUCKETS", "").split(",") if b.strip()]
PAGE = 1000


def headers(extra=None):
    h = {"apikey": KEY}
    # পুরনো service_role key (JWT) হলে Authorization header-ও লাগে
    if KEY.startswith("eyJ"):
        h["Authorization"] = f"Bearer {KEY}"
    if extra:
        h.update(extra)
    return h


def request(method, path, body=None, retries=3):
    data = json.dumps(body).encode() if body is not None else None
    extra = {"Content-Type": "application/json"} if body is not None else None
    for attempt in range(1, retries + 1):
        req = urllib.request.Request(BASE + path, data=data, method=method, headers=headers(extra))
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]
            if e.code < 500 or attempt == retries:
                raise RuntimeError(f"{method} {path} → HTTP {e.code}: {msg}") from None
        except urllib.error.URLError as e:
            if attempt == retries:
                raise RuntimeError(f"{method} {path} → {e}") from None
        time.sleep(2 * attempt)


def quote_path(p):
    return "/".join(urllib.parse.quote(seg, safe="") for seg in p.split("/"))


def list_files(bucket, prefix=""):
    """একটা ফোল্ডারের ভেতরের সব ফাইল (সাব-ফোল্ডারসহ) খুঁজে বের করে।"""
    offset = 0
    while True:
        items = json.loads(request(
            "POST", f"/storage/v1/object/list/{urllib.parse.quote(bucket, safe='')}",
            {"prefix": prefix, "limit": PAGE, "offset": offset,
             "sortBy": {"column": "name", "order": "asc"}},
        ))
        for it in items:
            name = it["name"]
            if name == ".emptyFolderPlaceholder":
                continue
            full = f"{prefix}/{name}" if prefix else name
            if it.get("id") is None:          # id নেই মানে এটা ফোল্ডার
                yield from list_files(bucket, full)
            else:
                yield full
        if len(items) < PAGE:
            break
        offset += PAGE


def main():
    buckets = [b["id"] for b in json.loads(request("GET", "/storage/v1/bucket"))]
    if ONLY:
        missing = set(ONLY) - set(buckets)
        if missing:
            sys.exit(f"এই bucket পাওয়া যায়নি: {', '.join(sorted(missing))}")
        buckets = ONLY
    print(f"Bucket: {', '.join(buckets) or '(কোনোটি নেই)'}")

    total_files = total_bytes = 0
    for bucket in buckets:
        count = 0
        for path in list_files(bucket):
            dest = os.path.join(OUT, bucket, *path.split("/"))
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            content = request("GET", f"/storage/v1/object/{urllib.parse.quote(bucket, safe='')}/{quote_path(path)}")
            with open(dest, "wb") as f:
                f.write(content)
            count += 1
            total_bytes += len(content)
        print(f"  {bucket}: {count}টি ফাইল")
        total_files += count

    print(f"মোট {total_files}টি ফাইল, {total_bytes / 1024 / 1024:.1f} MB")
    with open(os.path.join(OUT, "_summary.json"), "w") as f:
        json.dump({"buckets": buckets, "files": total_files, "bytes": total_bytes,
                   "taken_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}, f, indent=2)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    main()
