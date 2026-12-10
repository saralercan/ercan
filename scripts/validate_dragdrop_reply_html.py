#!/usr/bin/env python3
"""Validate Drag&Drop warm-reply HTML against the approved 24 October 680px shell."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

REQUIRED = [
    ("outer background", "background:#f5f5f3"),
    ("outer padding", "padding:32px 16px"),
    ("680px card", "max-width:680px"),
    ("white card", "background:#ffffff"),
    ("card border", "border:1px solid #e8e8e5"),
    ("header padding", "padding:42px 46px 18px"),
    ("header brand", ">Drag&amp;Drop</div>"),
    ("header descriptor", "letter-spacing:2.4px;color:#737373"),
    ("header divider", "background:#e31b23"),
    ("body padding", "padding:34px 46px 12px"),
    ("body typography", "font-size:16px;line-height:1.75;color:#191919"),
    ("left-aligned body", "text-align:left"),
    ("footer divider", "padding:18px 46px 0"),
    ("footer padding", "padding:24px 46px 30px"),
    ("footer brand", 'font-size:18px;line-height:1.4;font-weight:700;color:#191919;">Drag&amp;Drop'),
    ("footer contact", 'href="mailto:info@draganddrop.tr"'),
    ("footer website", 'href="https://www.draganddrop.tr/"'),
    ("footer service line", "Bağımsız Tasarımcılar · Tasarım Ürünleri · B2C · B2B · Kurumsal Siparişler"),
]

FORBIDDEN = [
    ("unrendered greeting slot", "{{GREETING_HTML}}"),
    ("unrendered body slot", "{{REPLY_BODY_HTML}}"),
    ("personal sender name", "Ercan Saral"),
    ("personal sign-off", "Sevgiler,<br>Ercan"),
    ("personal sign-off", "İyi çalışmalar,<br>Ercan"),
    ("personal signature paragraph", ">Ercan</p>"),
    ("personal signature label", "Ercan<br>Drag&amp;Drop"),
    ("Vinterro signature", "info@vinterro.digital"),
    ("wrong 770px shell", "max-width:770px"),
    ("wrong 760px shell", "max-width:760px"),
    ("centered body", "text-align:center"),
]

def validate(html: str) -> list[str]:
    errors: list[str] = []
    for label, token in REQUIRED:
        if token not in html:
            errors.append(f"missing {label}: {token}")
    if html.count("background:#e31b23") != 2:
        errors.append("expected exactly two #e31b23 divider rules")
    for label, token in FORBIDDEN:
        if token in html:
            errors.append(f"forbidden {label}: {token}")
    return errors

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--file", required=True, help="Rendered Drag&Drop reply HTML file")
    args = parser.parse_args()

    path = Path(args.file)
    if not path.is_file():
        print(f"BLOCKED: file not found: {path}", file=sys.stderr)
        return 2

    html = path.read_text(encoding="utf-8")
    errors = validate(html)
    if errors:
        print("BLOCKED: Drag&Drop reply HTML validation failed", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1

    print("VERIFIED: Drag&Drop 24 October 680px reply HTML tokens match")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
