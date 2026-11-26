# Changelog

All notable changes to `jww-cad-specs-jp` are documented in this file.

## [v2026.1.0] - 2026-11-26

### Added
- Structured 2026 Japanese CAD open reference datasets (`data/jp_cad_standards_2026.json` and 3 UTF-8 CSV tables):
  - Legal `400/121 m²` tsubo and 5 Japanese tatami conversion standards (`edoma`, `kyoma`, `chukyoma`, `danchima`, `fudosan_rule`)
  - JIS A0–A4 drawing sheet dimensions and Jw_cad 8-color pen standard definitions
  - Standard Japanese plywood sheet dimensions (`saburoku`, `shihachi`, `sanhachi`, `meter`, `kompane`, `sanshichi`)
- Zero-dependency Node.js 18+ ESM calculation engine (`src/index.js`, `src/index.d.ts`) covering `convertArea`, `tsuboToSqm`, `tatamiToSqm`, `calcSanshaArea`, `calcSimaCoordinateArea`, `calcDrawingScaleSpec`, and `estimateSheetYield`.
- Full `node:test` verification suite (`test/calc.test.js`) and Node 20/22 GitHub Actions CI.
