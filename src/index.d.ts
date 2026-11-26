export declare const LEGAL_TSUBO_SQM: number;
export declare const LEGAL_SHAKU_M: number;
export declare const LEGAL_KEN_M: number;

export type TatamiStyle = 'edoma' | 'kyoma' | 'chukyoma' | 'danchima' | 'fudosan_rule';
export type JisPaperSize = 'A0' | 'A1' | 'A2' | 'A3' | 'A4';
export type JpPlywoodSheetKey = 'saburoku' | 'shihachi' | 'sanhachi' | 'meter' | 'kompane' | 'sanshichi';

export declare const TATAMI_AREA_SQM: Readonly<Record<TatamiStyle, number>>;
export declare const JIS_PAPER_MM: Readonly<Record<JisPaperSize, Readonly<{ widthMm: number; heightMm: number }>>>;
export declare const JP_PLYWOOD_SHEETS_MM: Readonly<Record<JpPlywoodSheetKey, Readonly<{ widthMm: number; heightMm: number }>>>;

export interface AreaConversionResult {
  sqm: number;
  tsubo: number;
  tatami: Record<TatamiStyle, number>;
}

export interface SanshaTriangleInput {
  id?: string;
  baseM: number;
  heightM: number;
}

export interface SanshaRow {
  id: string;
  baseM: number;
  heightM: number;
  doubleAreaSqm: number;
  areaSqm: number;
}

export interface SanshaAreaResult {
  rows: SanshaRow[];
  totalDoubleAreaSqm: number;
  exactTotalSqm: number;
  officialTotalSqm: number;
  officialTotalTsubo: number;
  rounding: 'truncate' | 'round';
  decimals: number;
}

export interface SimaPointInput {
  id?: string;
  x: number;
  y: number;
}

export interface SimaRow {
  id: string;
  x: number;
  y: number;
  deltaY: number;
  xTimesDeltaY: number;
  edgeLengthToNextM: number;
}

export interface SimaCoordinateAreaResult {
  rows: SimaRow[];
  doubleAreaSqm: number;
  exactAreaSqm: number;
  officialAreaSqm: number;
  officialAreaTsubo: number;
  perimeterM: number;
  rounding: 'truncate' | 'round';
  decimals: number;
}

export interface DrawingScaleSpecResult {
  paperSize: JisPaperSize;
  paperWidthMm: number;
  paperHeightMm: number;
  scaleDenominator: number;
  realWidthM: number;
  realHeightM: number;
  posterTiling: {
    tilePaper: JisPaperSize;
    overlapMm: number;
    cols: number;
    rows: number;
    totalPages: number;
  };
}

export interface SheetYieldResult {
  sheetWidthMm: number;
  sheetHeightMm: number;
  kerfMm: number;
  maxPartsPerSheet: number;
  cols: number;
  rows: number;
  rotated: boolean;
  yieldPct: number;
  wastePct: number;
}

export declare function convertArea(sqm: number, decimals?: number): AreaConversionResult;
export declare function tsuboToSqm(tsubo: number, decimals?: number): number;
export declare function tatamiToSqm(count: number, style?: TatamiStyle, decimals?: number): number;
export declare function calcSanshaArea(
  triangles: SanshaTriangleInput[],
  options?: { decimals?: number; rounding?: 'truncate' | 'round' }
): SanshaAreaResult;
export declare function calcSimaCoordinateArea(
  points: SimaPointInput[],
  options?: { decimals?: number; rounding?: 'truncate' | 'round' }
): SimaCoordinateAreaResult;
export declare function calcDrawingScaleSpec(
  paperSize: JisPaperSize,
  scaleDenominator: number,
  tilePaper?: JisPaperSize,
  overlapMm?: number
): DrawingScaleSpecResult;
export declare function estimateSheetYield(
  sheetKeyOrSpec: JpPlywoodSheetKey | { widthMm: number; heightMm: number },
  partWidthMm: number,
  partHeightMm: number,
  kerfMm?: number,
  allowRotate?: boolean
): SheetYieldResult;
