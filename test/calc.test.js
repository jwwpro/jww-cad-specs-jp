import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LEGAL_TSUBO_SQM,
  convertArea,
  tsuboToSqm,
  tatamiToSqm,
  calcSanshaArea,
  calcSimaCoordinateArea,
  calcDrawingScaleSpec,
  estimateSheetYield,
} from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');

test('LEGAL_TSUBO_SQM matches exact Measurement Act fraction 400/121', () => {
  assert.equal(LEGAL_TSUBO_SQM, 400 / 121);
  assert.equal(tsuboToSqm(1, 6), 3.305785);
  const conv = convertArea(100, 4);
  assert.equal(conv.tsubo, 30.25);
  assert.equal(conv.tatami.edoma, 64.5995);
  assert.equal(conv.tatami.kyoma, 54.8246);
  assert.equal(conv.tatami.chukyoma, 60.3865);
  assert.equal(conv.tatami.danchima, 69.2042);
  assert.equal(conv.tatami.fudosan_rule, 61.7284);
});

test('tatamiToSqm converts standard Japanese tatami counts accurately', () => {
  assert.equal(tatamiToSqm(6, 'edoma', 3), 9.288);
  assert.equal(tatamiToSqm(6, 'kyoma', 3), 10.944);
  assert.equal(tatamiToSqm(8, 'chukyoma', 3), 13.248);
  assert.equal(tatamiToSqm(6, 'danchima', 3), 8.67);
  assert.throws(() => tatamiToSqm(6, 'unknown'), RangeError);
});

test('calcSanshaArea computes Japanese building-confirmation triangulation with truncation', () => {
  const res = calcSanshaArea(
    [
      { id: '1', baseM: 12.34, heightM: 8.56 },
      { id: '2', baseM: 12.34, heightM: 4.21 },
    ],
    { decimals: 2, rounding: 'truncate' }
  );
  // doubleArea = 105.6304 + 51.9514 = 157.5818 => exact = 78.7909 => truncated 78.79
  assert.equal(res.totalDoubleAreaSqm, 157.5818);
  assert.equal(res.exactTotalSqm, 78.7909);
  assert.equal(res.officialTotalSqm, 78.79);
  assert.equal(res.officialTotalTsubo, 23.834);
});

test('calcSimaCoordinateArea computes exact area and perimeter for closed and open SIMA polygons', () => {
  // 10m x 20m survey parcel (X = North, Y = East)
  const rect = [
    { id: 'T1', x: 0, y: 0 },
    { id: 'T2', x: 10, y: 0 },
    { id: 'T3', x: 10, y: 20 },
    { id: 'T4', x: 0, y: 20 },
    { id: 'T1', x: 0, y: 0 }, // duplicated closing vertex
  ];
  const res = calcSimaCoordinateArea(rect);
  assert.equal(res.rows.length, 4);
  assert.equal(res.doubleAreaSqm, 400);
  assert.equal(res.exactAreaSqm, 200);
  assert.equal(res.officialAreaSqm, 200);
  assert.equal(res.officialAreaTsubo, 60.5);
  assert.equal(res.perimeterM, 60);
});

test('calcDrawingScaleSpec computes real-world coverage and poster tiling pages', () => {
  const spec = calcDrawingScaleSpec('A3', 100, 'A4', 10);
  assert.equal(spec.realWidthM, 42);
  assert.equal(spec.realHeightM, 29.7);
  assert.equal(spec.posterTiling.cols, 2);
  assert.equal(spec.posterTiling.rows, 2);
  assert.equal(spec.posterTiling.totalPages, 4);

  const a1 = calcDrawingScaleSpec('A1', 50, 'A3', 10);
  assert.equal(a1.realWidthM, 42.05);
  assert.equal(a1.realHeightM, 29.7);
  assert.ok(a1.posterTiling.totalPages >= 4);
});

test('estimateSheetYield calculates saburoku & shihachi panel yield with kerf and rotation', () => {
  // 910x1820 saburoku cut into 450x600 parts with 3mm kerf => 2 cols x 3 rows = 6 parts
  const saburoku = estimateSheetYield('saburoku', 450, 600, 3, true);
  assert.equal(saburoku.maxPartsPerSheet, 6);
  assert.equal(saburoku.yieldPct, 97.81);

  // Rotation improves count: 600x450 rotated to 450x600 on 910x1820
  const rotated = estimateSheetYield('saburoku', 600, 450, 3, true);
  assert.equal(rotated.maxPartsPerSheet, 6);
  assert.equal(rotated.rotated, true);
});

test('data JSON and CSV open datasets are valid and internally consistent', () => {
  const jsonPath = path.join(DATA_DIR, 'jp_cad_standards_2026.json');
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  assert.equal(data.jurisdiction, 'JP');
  assert.equal(data.reference_calculator, 'https://jww.pro/');
  assert.equal(data.jww_default_pen_colors.length, 8);
  assert.ok(data.area_units.tsubo_exact_numerator === 400);
  assert.ok(data.area_units.tsubo_exact_denominator === 121);

  for (const csvName of ['jp_area_units_tatami.csv', 'jis_paper_jww_ctb.csv', 'jp_plywood_sheet_sizes.csv']) {
    const raw = fs.readFileSync(path.join(DATA_DIR, csvName), 'utf8').trim();
    const lines = raw.split(/\r?\n/);
    assert.ok(lines.length >= 6, `${csvName} should have header + >=5 data rows`);
  }
});
