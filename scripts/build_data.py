"""Prepare the supplied reporting text and source tables for the static page."""

import csv
import json
import os
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path


SOURCE = Path(os.environ.get("REPORT_SOURCE", str(Path(__file__).resolve().parents[3] / "全文+demo图+原始数据")))
OUTPUT = Path(__file__).resolve().parents[1] / "data.js"
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
X = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def docx_data(path):
    with zipfile.ZipFile(path) as archive:
        body = ET.fromstring(archive.read("word/document.xml")).find(W + "body")
    paragraphs = {}
    tables = {}
    for index, node in enumerate(body):
        if node.tag == W + "p":
            value = "".join(part.text or "" for part in node.iter(W + "t")).strip()
            if value:
                paragraphs[index] = value
        elif node.tag == W + "tbl":
            rows = []
            for row in node.findall(W + "tr"):
                rows.append([
                    "".join(part.text or "" for part in cell.iter(W + "t")).strip()
                    for cell in row.findall(W + "tc")
                ])
            tables[index] = rows
    return paragraphs, tables


def xlsx_data(path):
    result = {}
    with zipfile.ZipFile(path) as archive:
        shared = []
        if "xl/sharedStrings.xml" in archive.namelist():
            root = ET.fromstring(archive.read("xl/sharedStrings.xml"))
            shared = ["".join(t.text or "" for t in item.iter(X + "t")) for item in root]
        book = ET.fromstring(archive.read("xl/workbook.xml"))
        for number, sheet in enumerate(book.find(X + "sheets"), start=1):
            name = sheet.attrib["name"]
            xml_path = f"xl/worksheets/sheet{number}.xml"
            if xml_path not in archive.namelist():
                continue
            root = ET.fromstring(archive.read(xml_path))
            rows = []
            for row in root.findall(".//" + X + "sheetData/" + X + "row"):
                cells = {}
                for cell in row.findall(X + "c"):
                    value_node = cell.find(X + "v")
                    inline = cell.find(X + "is")
                    value = value_node.text if value_node is not None else ""
                    if inline is not None:
                        value = "".join(t.text or "" for t in inline.iter(X + "t"))
                    if cell.attrib.get("t") == "s" and value:
                        value = shared[int(value)]
                    if value != "":
                        cells["".join(c for c in cell.attrib["r"] if c.isalpha())] = value
                rows.append(cells)
            result[name] = rows
    return result


paragraphs, tables = docx_data(SOURCE / "新能源汽车越来越便宜，车主真的赚到了吗？.docx")
# The reporting team confirmed the correction after checking the underlying bill.
paragraphs[45] = paragraphs[45].replace("约4.6万元", "约4.7万元")
needed_sheets = {
    "图1-1": {"方格图汇总", "六车系对照"},
    "图1-2": {"同价电池容量", "同款现金降价"},
    "图1-3": {"购车路径", "分界线作图坐标"},
}
workbooks = {
    p.stem: {name: rows for name, rows in xlsx_data(p).items() if name in needed_sheets[p.stem]}
    for p in SOURCE.glob("*.xlsx") if p.stem in needed_sheets
}
with (SOURCE / "图3-1.csv").open(encoding="utf-8-sig", newline="") as stream:
    reader = csv.DictReader(stream)
    bankruptcies = [{key: row[key] for key in ("年份", "品牌或项目", "图表行", "时长对照起止", "日期或观察期")} for row in reader]

payload = {
    "story": [{"index": i, "text": text} for i, text in paragraphs.items() if i <= 75],
    "tables": {key: value for key, value in tables.items() if key in {99, 101, 107, 133, 135, 137}},
    "workbooks": workbooks,
    "bankruptcies": bankruptcies,
}
OUTPUT.write_text("window.REPORT_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print(f"Wrote {OUTPUT.name}: {OUTPUT.stat().st_size} bytes; {len(payload['story'])} story blocks")
