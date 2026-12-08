/**
 * @file excel-steel-table-exporter.ts
 * @description Zero-dependency OOXML (.xlsx) workbook exporter for SNI 1729:2020
 * steel optimization candidates, formatted identically to the "TABEL BAJA" sheet
 * (17 columns A–Q with 3-row merged headers) plus an optimization ranking summary sheet.
 */

import type { SteelOptimizationResult } from "@/core/steel/steel-section-optimizer";
import type { SteelOptimizationCandidate } from "@/types/steel-sni1729-types";

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]!) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipStore(entries: ReadonlyArray<{ name: string; data: Uint8Array }>): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLength = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLength);
  let cursor = 0;
  for (const part of localParts) {
    out.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    out.set(part, cursor);
    cursor += part.length;
  }
  out.set(eocd, cursor);
  return out;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colLetter(indexZeroBased: number): string {
  let n = indexZeroBased;
  let s = "";
  while (n >= 0) {
    s = String.fromCharCode((n % 26) + 65) + s;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function strCell(ref: string, value: string, style: number): string {
  return `<c r="${ref}" t="inlineStr" s="${style}"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
}

function numCell(ref: string, value: number, style: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `<c r="${ref}" s="${style}"><v>${safe}</v></c>`;
}

function buildStylesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="10"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color auto="1"/></left>
      <right style="thin"><color auto="1"/></right>
      <top style="thin"><color auto="1"/></top>
      <bottom style="thin"><color auto="1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="5">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
  </cellXfs>
</styleSheet>`;
}

function buildTabelBajaSheetXml(candidates: ReadonlyArray<SteelOptimizationCandidate>): string {
  const colWidths = [22, 20, 8, 8, 8, 8, 8, 13, 12, 11, 11, 10, 10, 11, 11, 11, 11];
  const colsXml = colWidths
    .map((w, idx) => `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`)
    .join("");

  const headerRow1 = [
    strCell("A1", "Profil", 1),
    strCell("B1", "Standard Sectional Dimension", 1),
    ...["C1", "D1", "E1", "F1", "G1"].map((ref) => strCell(ref, "", 1)),
    strCell("H1", "Section Area\nA (cm²)", 1),
    strCell("I1", "Unit Weight\n(kg/m)", 1),
    strCell("J1", "Informative Reference", 1),
    ...["K1", "L1", "M1", "N1", "O1", "P1", "Q1"].map((ref) => strCell(ref, "", 1)),
  ].join("");

  const headerRow2 = [
    ...["A2", "B2", "C2", "D2", "E2", "F2", "G2", "H2", "I2"].map((ref) => strCell(ref, "", 1)),
    strCell("J2", "Geometrical\nMoment of Inertia", 1),
    strCell("K2", "", 1),
    strCell("L2", "Radius of Gyration\nof Area", 1),
    strCell("M2", "", 1),
    strCell("N2", "Modulus of\nSection", 1),
    strCell("O2", "", 1),
    strCell("P2", "Modulus Plastis", 1),
    strCell("Q2", "", 1),
  ].join("");

  const row3Titles = [
    "",
    "Nominal Dimensional (mm)",
    "H (mm)",
    "B (mm)",
    "t1 (mm)",
    "t2 (mm)",
    "r (mm)",
    "",
    "",
    "Ix (cm⁴)",
    "Iy (cm⁴)",
    "rx (cm)",
    "ry (cm)",
    "Sx (cm³)",
    "Sy (cm³)",
    "Zx (cm³)",
    "Zy (cm³)",
  ];
  const headerRow3 = row3Titles
    .map((title, idx) => strCell(`${colLetter(idx)}3`, title, 1))
    .join("");

  const dataRows = candidates
    .map((candidate, idx) => {
      const r = idx + 4;
      const p = candidate.properties;
      const h = Number(p.H);
      const b = Number(p.B);
      const t1 = Number(p.tw);
      const t2 = Number(p.tf);
      const radius = Number(p.r ?? 0);
      const areaCm2 = roundTo(Number(p.area) / 100, 2);
      const unitWeight = roundTo(Number(p.unitWeightKgPerM), 2);
      const ixCm4 = roundTo(Number(p.Ix) / 1e4, 1);
      const iyCm4 = roundTo(Number(p.Iy) / 1e4, 1);
      const rxCm = roundTo(Number(p.rx) / 10, 2);
      const ryCm = roundTo(Number(p.ry) / 10, 2);
      const sxCm3 = roundTo(Number(p.Sx) / 1e3, 2);
      const syCm3 = roundTo(Number(p.Sy) / 1e3, 2);
      const zxCm3 = roundTo(Number(p.Zx) / 1e3, 2);
      const zyCm3 = roundTo(Number(p.Zy) / 1e3, 2);
      const nominalDim = `${Math.round(h)}x${Math.round(b)}`;

      return `<row r="${r}" ht="18" customHeight="1">${[
        strCell(`A${r}`, p.name, 2),
        strCell(`B${r}`, nominalDim, 3),
        numCell(`C${r}`, roundTo(h, 2), 3),
        numCell(`D${r}`, roundTo(b, 2), 3),
        numCell(`E${r}`, roundTo(t1, 2), 3),
        numCell(`F${r}`, roundTo(t2, 2), 3),
        numCell(`G${r}`, roundTo(radius, 2), 3),
        numCell(`H${r}`, areaCm2, 3),
        numCell(`I${r}`, unitWeight, 3),
        numCell(`J${r}`, ixCm4, 3),
        numCell(`K${r}`, iyCm4, 3),
        numCell(`L${r}`, rxCm, 3),
        numCell(`M${r}`, ryCm, 3),
        numCell(`N${r}`, sxCm3, 3),
        numCell(`O${r}`, syCm3, 3),
        numCell(`P${r}`, zxCm3, 3),
        numCell(`Q${r}`, zyCm3, 3),
      ].join("")}</row>`;
    })
    .join("");

  const merges = ["A1:A3", "B1:G2", "H1:H3", "I1:I3", "J1:Q1", "J2:K2", "L2:M2", "N2:O2", "P2:Q2"];
  const mergeXml = merges.map((m) => `<mergeCell ref="${m}"/>`).join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <cols>${colsXml}</cols>
  <sheetData>
    <row r="1" ht="20" customHeight="1">${headerRow1}</row>
    <row r="2" ht="28" customHeight="1">${headerRow2}</row>
    <row r="3" ht="28" customHeight="1">${headerRow3}</row>
    ${dataRows}
  </sheetData>
  <mergeCells count="${merges.length}">${mergeXml}</mergeCells>
</worksheet>`;
}

function buildRankingSheetXml(candidates: ReadonlyArray<SteelOptimizationCandidate>): string {
  const headers = [
    "Peringkat",
    "Profil",
    "Mutu Baja",
    "fy (MPa)",
    "DCR (%)",
    "Berat (kg/m)",
    "phi*Mnx (kNm)",
    "Klasifikasi",
    "Zona LTB",
    "Status",
  ];
  const colWidths = [11, 22, 12, 10, 10, 13, 14, 15, 22, 13];
  const colsXml = colWidths
    .map((w, idx) => `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`)
    .join("");

  const headerRow = `<row r="1" ht="22" customHeight="1">${headers
    .map((h, idx) => strCell(`${colLetter(idx)}1`, h, 1))
    .join("")}</row>`;

  const dataRows = candidates
    .map((c, idx) => {
      const r = idx + 2;
      return `<row r="${r}" ht="18" customHeight="1">${[
        numCell(`A${r}`, idx + 1, 3),
        strCell(`B${r}`, c.properties.name, 2),
        strCell(`C${r}`, c.grade.grade.replace("_", " "), 3),
        numCell(`D${r}`, Number(c.grade.fy), 3),
        numCell(`E${r}`, roundTo(Number(c.governingDcr) * 100, 1), 4),
        numCell(`F${r}`, roundTo(Number(c.properties.unitWeightKgPerM), 2), 4),
        numCell(`G${r}`, roundTo(Number(c.ltb.designFlexuralPhiMn), 2), 4),
        strCell(`H${r}`, c.compactness.governingClassification, 3),
        strCell(`I${r}`, c.ltb.governingZone, 3),
        strCell(`J${r}`, c.status, 3),
      ].join("")}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <cols>${colsXml}</cols>
  <sheetData>
    ${headerRow}
    ${dataRows}
  </sheetData>
</worksheet>`;
}

/**
 * Generates an OOXML (.xlsx) workbook binary containing all compliant ranked steel
 * profiles formatted as "TABEL BAJA" (columns A–Q with 3-row merged headers) plus
 * a "Peringkat Optimasi" summary sheet.
 */
export function buildSteelTabelBajaXlsx(result: SteelOptimizationResult): Uint8Array {
  const candidates =
    result.compliantCandidates.length > 0
      ? result.compliantCandidates
      : result.bestCandidate
        ? [result.bestCandidate]
        : [];

  const encoder = new TextEncoder();
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="TABEL BAJA" sheetId="1" r:id="rId1"/>
    <sheet name="Peringkat Optimasi" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  return buildZipStore([
    { name: "[Content_Types].xml", data: encoder.encode(contentTypes) },
    { name: "_rels/.rels", data: encoder.encode(rootRels) },
    { name: "xl/workbook.xml", data: encoder.encode(workbookXml) },
    { name: "xl/_rels/workbook.xml.rels", data: encoder.encode(workbookRels) },
    { name: "xl/styles.xml", data: encoder.encode(buildStylesXml()) },
    { name: "xl/worksheets/sheet1.xml", data: encoder.encode(buildTabelBajaSheetXml(candidates)) },
    { name: "xl/worksheets/sheet2.xml", data: encoder.encode(buildRankingSheetXml(candidates)) },
  ]);
}
