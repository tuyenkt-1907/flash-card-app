"""Convert the Mimikara N3 vocabulary Excel file into vocab.js for the flash card app.

Usage:  python convert-excel-to-vocab.py [path-to-excel]
If no path is given, the first .xlsx file in this folder is used.

Excel layout expected:
  - Row 2: lesson labels ("Bài 1", "Bài 2"...) above each lesson's columns.
  - Row 3: header blocks "STT | Kanji | Hiragana | Meaning" (Hiragana may be missing).
  - Row 4+: one word per row inside each block.
Uses only the Python standard library (an .xlsx file is a zip of XML files).
"""
import glob
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
import zipfile

NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
HERE = os.path.dirname(os.path.abspath(__file__))


def column_index(cell_ref):
    """'B4' -> 2, 'AZ4' -> 52."""
    letters = re.match(r"[A-Z]+", cell_ref).group()
    index = 0
    for ch in letters:
        index = index * 26 + (ord(ch) - 64)
    return index


def read_rows(xlsx_path):
    """Return {row_number: {column_index: text}} for the first sheet."""
    with zipfile.ZipFile(xlsx_path) as z:
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            for si in ET.fromstring(z.read("xl/sharedStrings.xml")).iter(NS + "si"):
                shared.append("".join(t.text or "" for t in si.iter(NS + "t")))
        sheet = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))

    rows = {}
    for row in sheet.iter(NS + "row"):
        cells = {}
        for c in row.iter(NS + "c"):
            v = c.find(NS + "v")
            if c.get("t") == "s" and v is not None:
                text = shared[int(v.text)]
            elif v is not None:
                text = v.text or ""
            else:  # inline string
                text = "".join(t.text or "" for t in c.iter(NS + "t"))
            text = text.strip()
            if text:
                cells[column_index(c.get("r"))] = text
        rows[int(row.get("r"))] = cells
    return rows


def find_lessons(label_row):
    """Lesson start columns -> (lesson number, title) from row 2."""
    lessons = []
    cols = sorted(label_row)
    for col in cols:
        m = re.match(r"Bài\s*(\d+)\s*:?\s*(.*)", label_row[col])
        if not m:
            continue
        title = m.group(2)
        if not title:  # title like 名詞 sits in a later cell of the same row
            for other in cols:
                if other > col and not label_row[other].isdigit():
                    if not label_row[other].startswith("Bài"):
                        title = label_row[other]
                    break
        lessons.append((col, int(m.group(1)), title))
    return lessons


def find_blocks(header_row, lessons):
    """Each 'STT' header starts a block; map its columns and its lesson."""
    blocks = []
    for col in sorted(c for c, t in header_row.items() if t == "STT"):
        fields = {}
        nxt = col + 1
        while header_row.get(nxt) in ("Kanji", "Hiragana", "Meaning"):
            fields[header_row[nxt]] = nxt
            nxt += 1
        owner = [l for l in lessons if l[0] <= col][-1]
        blocks.append({"stt": col, "fields": fields, "lesson": owner[1], "title": owner[2]})
    return blocks


def convert(xlsx_path):
    rows = read_rows(xlsx_path)
    lessons = find_lessons(rows.get(2, {}))
    blocks = find_blocks(rows.get(3, {}), lessons)
    if not lessons or not blocks:
        raise ValueError("Không tìm thấy dòng 'Bài ...' (dòng 2) hoặc tiêu đề 'STT' (dòng 3).")

    words = []
    for row_number in sorted(r for r in rows if r > 3):
        cells = rows[row_number]
        for b in blocks:
            f = b["fields"]
            kanji = cells.get(f.get("Kanji"), "")
            meaning = cells.get(f.get("Meaning"), "")
            if not kanji or not meaning:
                continue
            kana = cells.get(f.get("Hiragana"), "")
            stt = cells.get(b["stt"], "")
            words.append({
                "id": int(float(stt)) if stt.replace(".", "").isdigit() else len(words) + 1,
                "lesson": b["lesson"],
                "lessonTitle": b["title"],
                "word": kanji,
                "reading": kana if kana != kanji else "",
                "meaning": meaning,
            })
    words.sort(key=lambda w: (w["lesson"], w["id"]))
    return words


def main():
    if len(sys.argv) > 1:
        xlsx_path = sys.argv[1]
    else:
        found = sorted(glob.glob(os.path.join(HERE, "*.xlsx")))
        if not found:
            sys.exit("Không thấy file .xlsx nào trong thư mục.")
        xlsx_path = found[0]

    try:
        words = convert(xlsx_path)
    except (OSError, KeyError, ValueError, zipfile.BadZipFile) as err:
        sys.exit(f"Lỗi khi đọc file Excel: {err}")

    out_path = os.path.join(HERE, "vocab.js")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("// File này được tạo tự động bởi convert-excel-to-vocab.py. Đừng sửa tay.\n")
        f.write("window.VOCAB = ")
        json.dump(words, f, ensure_ascii=False, indent=1)
        f.write(";\n")

    per_lesson = {}
    for w in words:
        per_lesson[w["lesson"]] = per_lesson.get(w["lesson"], 0) + 1
    print(f"Đã chuyển {len(words)} từ -> {out_path}")
    for lesson, count in sorted(per_lesson.items()):
        print(f"  Bài {lesson}: {count} từ")


if __name__ == "__main__":
    main()
