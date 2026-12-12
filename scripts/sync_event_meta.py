#!/usr/bin/env python3
"""
sync_event_meta.py - keep the link-preview (Open Graph / Twitter) date in step with the saved event date.

WHY THIS EXISTS
  Facebook, Messenger, WhatsApp, X/Twitter etc. read the <meta> tags of the HTML file as it is SERVED. They do not
  run JavaScript, so the in-page script cannot change what they show. This script writes the saved event date
  (Edit Mode -> "Petsa at oras ng ceremony", Firestore siteContent/main -> data.cd) into the served index.html
  and regenerates og-image.jpg, so the next deploy serves a correct preview.

WHAT IT CHANGES (nothing else is touched)
  * index.html : the date + time inside every <meta ... data-kz-event-meta="text"> tag,
                 and the ?v=... cache-busting suffix on every <meta ... data-kz-event-meta="image"> tag.
  * og-image.jpg : redrawn from og-base.jpg (the same picture without a date) + the current date. (needs Pillow)

WHERE THE DATE COMES FROM (first match wins)
  1. --date 2026-12-20T15:30        (Manila time; for testing / manual override)
  2. Firestore (public read, same rules the website already uses): siteContent/main -> data.cd
  3. no saved date yet (document does not exist) -> DEFAULT_EVENT from index.html
  If Firestore cannot be reached the script STOPS with an error and changes nothing - it never guesses the default,
  because that could publish a wrong date.

USAGE
  python3 scripts/sync_event_meta.py                 # update files in the current folder
  python3 scripts/sync_event_meta.py --check         # only report; exit 1 if the files are out of date (CI)
  python3 scripts/sync_event_meta.py --date 2026-12-20T15:30 --dry-run
  python3 scripts/sync_event_meta.py --site-dir path/to/site --no-image

Requires Python 3.8+. The image step needs Pillow (pip install pillow); without it the text tags are still updated.
"""
import argparse, json, os, re, sys, urllib.request, urllib.error

MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
RE_ISO = re.compile(r'^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$')
RE_TZ = re.compile(r'([zZ]|[+-]\d\d:?\d\d)$')
DATE_PHRASE = re.compile(r'[A-Z][a-z]+ \d{1,2}, \d{4}(, | \u00b7 )\d{1,2}:\d{2} [AP]M')
OFFSET_H = 8  # Asia/Manila, no DST


# ---- the same date rules as window.KZEvent in index.html -------------------------------------------------------
def compose(y, mo, d, h, mi):
    import datetime
    if not (1 <= mo <= 12 and d >= 1 and 0 <= h <= 23 and 0 <= mi <= 59 and 1970 <= y <= 2200):
        return None
    try:
        datetime.date(y, mo, d)
    except ValueError:
        return None
    return '%04d-%02d-%02dT%02d:%02d' % (y, mo, d, h, mi)


def normalize(v):
    """Any accepted value -> 'YYYY-MM-DDTHH:mm' in Manila wall-clock time, or None."""
    import datetime
    if not isinstance(v, str):
        return None
    v = v.strip()
    m = RE_ISO.match(v)
    if m:
        return compose(*[int(x) for x in m.groups()])
    if RE_TZ.search(v):
        try:
            dt = datetime.datetime.fromisoformat(v.replace('Z', '+00:00').replace('z', '+00:00'))
        except ValueError:
            return None
        if dt.tzinfo is None:
            return None
        dt = (dt.astimezone(datetime.timezone.utc) + datetime.timedelta(hours=OFFSET_H))
        return compose(dt.year, dt.month, dt.day, dt.hour, dt.minute)
    return None


def from_legacy_text(date_text, time_text, default_iso):
    m = re.match(r'^\s*([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})\s*$', str(date_text or ''))
    if not m:
        return None
    mon = next((i for i, n in enumerate(MONTHS) if n.lower().startswith(m.group(1).lower()[:3])), -1)
    if mon < 0:
        return None
    hh, mm = int(default_iso[11:13]), int(default_iso[14:16])
    tm = re.search(r'(\d{1,2}):(\d{2})\s*([AaPp])\.?[Mm]', str(time_text or ''))
    if tm:
        hh, mm = int(tm.group(1)) % 12 + (12 if tm.group(3) in 'pP' else 0), int(tm.group(2))
    return compose(int(m.group(3)), mon + 1, int(m.group(2)), hh, mm)


def texts(iso):
    y, mo, d, h, mi = [int(x) for x in RE_ISO.match(iso).groups()]
    return '%s %d, %d' % (MONTHS[mo - 1], d, y), '%d:%02d %s' % (h % 12 or 12, mi, 'AM' if h < 12 else 'PM')


# ---- reading the saved date ------------------------------------------------------------------------------------
def firestore_value(v):
    """Firestore REST value -> python (only the shapes we need)."""
    if 'stringValue' in v:
        return v['stringValue']
    if 'mapValue' in v:
        return {k: firestore_value(x) for k, x in (v['mapValue'].get('fields') or {}).items()}
    return None


def fetch_saved(project, api_key, base):
    url = '%s/v1/projects/%s/databases/(default)/documents/siteContent/main?key=%s' % (base.rstrip('/'), project, api_key)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'Accept': 'application/json'}), timeout=20) as r:
            doc = json.loads(r.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None  # nothing saved yet -> default
        raise
    fields = doc.get('fields') or {}
    return firestore_value(fields['data']) or {} if 'data' in fields else {}


def read(path):
    with open(path, 'r', encoding='utf-8') as f:
        return f.read()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--site-dir', default='.', help='folder that contains index.html (default: current folder)')
    ap.add_argument('--date', help='override: event date as YYYY-MM-DDTHH:mm (Manila time)')
    ap.add_argument('--check', action='store_true', help='do not write; exit 1 if anything is out of date')
    ap.add_argument('--dry-run', action='store_true', help='show what would change, write nothing')
    ap.add_argument('--no-image', action='store_true', help='do not regenerate og-image.jpg')
    ap.add_argument('--force-image', action='store_true', help='regenerate og-image.jpg even if the date did not change')
    ap.add_argument('--firestore-base', default='https://firestore.googleapis.com', help=argparse.SUPPRESS)
    a = ap.parse_args()

    index_path = os.path.join(a.site_dir, 'index.html')
    html = read(index_path)

    m = re.search(r"DEFAULT_EVENT\s*=\s*'([^']+)'", html)
    default_iso = normalize(m.group(1)) if m else None
    if not default_iso:
        sys.exit('ERROR: could not find DEFAULT_EVENT in index.html (kz-event-core script).')

    # ---- which date? ----
    if a.date:
        iso = normalize(a.date)
        if not iso:
            sys.exit('ERROR: --date must look like 2026-12-20T15:30')
        source = '--date'
    else:
        pid = re.search(r'projectId:\s*"([^"]+)"', html)
        key = re.search(r'apiKey:\s*"([^"]+)"', html)
        if not (pid and key):
            sys.exit('ERROR: Firebase projectId/apiKey not found in index.html.')
        try:
            saved = fetch_saved(pid.group(1), key.group(1), a.firestore_base)
        except Exception as e:  # network, HTTP 403 (rules), bad JSON ...
            sys.exit('ERROR: could not read the saved event date from Firestore (%s).\n'
                     '       Nothing was changed. Fix the connection and run again, or pass --date YYYY-MM-DDTHH:mm.' % e)
        if saved is None:
            iso, source = default_iso, 'default (nothing saved in Firestore yet)'
        else:
            t = saved.get('t') or {}
            iso = normalize(saved.get('cd')) or from_legacy_text(t.get('dateText'), t.get('ceremonyTime'), default_iso)
            source = 'Firestore siteContent/main' if iso else 'default (no valid date saved)'
            iso = iso or default_iso

    date_text, time_text = texts(iso)
    stamp = re.sub(r'\D', '', iso)  # 202612201530 -> cache-buster for the preview image
    print('Event date: %s, %s  (Asia/Manila)   source: %s' % (date_text, time_text, source))

    # ---- text tags ----
    changed_tags = 0

    def fix_tag(mt):
        nonlocal changed_tags
        tag = mt.group(0)
        if 'data-kz-event-meta="text"' in tag:
            new = DATE_PHRASE.sub(lambda mm: date_text + mm.group(1) + time_text, tag)
        elif 'data-kz-event-meta="image"' in tag:
            new = re.sub(r'(og-image(?:-v\d+)?\.jpg)(\?v=[0-9A-Za-z]+)?', r'\1?v=' + stamp, tag)
        else:
            return tag
        if new != tag:
            changed_tags += 1
        return new

    new_html = re.sub(r'<meta\b[^>]*data-kz-event-meta="(?:text|image)"[^>]*>', fix_tag, html)
    n_text = len(re.findall(r'data-kz-event-meta="text"', html))
    if n_text == 0:
        sys.exit('ERROR: no <meta data-kz-event-meta="text"> tags found in index.html.')

    # ---- image ----
    mi = re.search(r'<meta property="og:image"[^>]*content="[^"]*/(og-image(?:-v\d+)?\.jpg)', html)
    img_name = mi.group(1) if mi else 'og-image.jpg'   # the file the og:image tag really points to (e.g. og-image-v2.jpg)
    img_base, img_out = os.path.join(a.site_dir, 'og-base.jpg'), os.path.join(a.site_dir, img_name)
    old = DATE_PHRASE.search(html[html.find('data-kz-event-meta="text"'):] if 'data-kz-event-meta="text"' in html else '')
    new_phrase = date_text + (old.group(1) if old else ', ') + time_text
    want_image = (not a.no_image) and os.path.exists(img_base) and (
        a.force_image or not os.path.exists(img_out) or not old or old.group(0) != new_phrase)
    if want_image:
        try:
            from PIL import Image, ImageDraw, ImageFont  # noqa
        except ImportError:
            print('NOTE: Pillow is not installed, so og-image.jpg was NOT regenerated (pip install pillow).')
            want_image = False

    if a.check:
        stale = changed_tags or want_image
        print('OUT OF DATE' if stale else 'up to date')
        sys.exit(1 if stale else 0)

    print('Meta tags to update: %d' % changed_tags)
    if a.dry_run:
        print('Dry run: nothing written.' + ('  (og-image.jpg would be regenerated)' if want_image else ''))
        return
    if new_html != html:
        with open(index_path, 'w', encoding='utf-8', newline='') as f:
            f.write(new_html)
    if want_image:
        from PIL import Image, ImageDraw, ImageFont
        im = Image.open(img_base).convert('RGB')
        font_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts', 'LiberationSerif-BoldItalic.ttf')
        try:
            font = ImageFont.truetype(font_path, 34)
        except OSError:
            print('NOTE: scripts/fonts/LiberationSerif-BoldItalic.ttf missing; using a fallback font.')
            font = ImageFont.load_default()
        ImageDraw.Draw(im).text((600, 392), '%s  \u00b7  %s' % (date_text, time_text), font=font, fill=(135, 106, 56), anchor='mm')
        im.save(img_out, quality=92, subsampling=0)
        print('%s regenerated.' % img_name)
    print('Done. Deploy the updated files, then refresh the link preview cache (see EVENT-DATE.md).')


if __name__ == '__main__':
    main()
