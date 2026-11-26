/**
 * jww-cad-specs-jp — Pure zero-dependency ESM calculation engine
 * Published by Jww.Pro (https://jww.pro/)
 */

export const LEGAL_TSUBO_SQM = 400 / 121; // 3.3057851239669422 m^2 (Japan Measurement Act)
export const LEGAL_SHAKU_M = 10 / 33;
export const LEGAL_KEN_M = 60 / 33;

export const TATAMI_AREA_SQM = Object.freeze({
  edoma: 1.548,
  kyoma: 1.824,
  chukyoma: 1.656,
  danchima: 1.445,
  fudosan_rule: 1.62,
});

export const JIS_PAPER_MM = Object.freeze({
  A0: Object.freeze({ widthMm: 1189, heightMm: 841 }),
  A1: Object.freeze({ widthMm: 841, heightMm: 594 }),
  A2: Object.freeze({ widthMm: 594, heightMm: 420 }),
  A3: Object.freeze({ widthMm: 420, heightMm: 297 }),
  A4: Object.freeze({ widthMm: 297, heightMm: 210 }),
});

export const JP_PLYWOOD_SHEETS_MM = Object.freeze({
  saburoku: Object.freeze({ widthMm: 910, heightMm: 1820 }),
  shihachi: Object.freeze({ widthMm: 1220, heightMm: 2440 }),
  sanhachi: Object.freeze({ widthMm: 910, heightMm: 2420 }),
  meter: Object.freeze({ widthMm: 1000, heightMm: 2000 }),
  kompane: Object.freeze({ widthMm: 900, heightMm: 1800 }),
  sanshichi: Object.freeze({ widthMm: 910, heightMm: 2120 }),
});

function assertFiniteNonNegative(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite non-negative number`);
  }
}

function roundTo(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function truncateTo(value, decimals) {
  const factor = 10 ** decimals;
  return Math.floor(value * factor + 1e-12) / factor;
}

/**
 * Convert square meters (m^2) into legal Japanese Tsubo (400/121 m^2)
 * and 5 Japanese Tatami standards (Edoma, Kyoma, Chukyoma, Danchima, Fudosan Rule).
 */
export function convertArea(sqm, decimals = 4) {
  assertFiniteNonNegative(sqm, 'sqm');
  return {
    sqm: roundTo(sqm, decimals),
    tsubo: roundTo((sqm * 121) / 400, decimals),
    tatami: {
      edoma: roundTo(sqm / TATAMI_AREA_SQM.edoma, decimals),
      kyoma: roundTo(sqm / TATAMI_AREA_SQM.kyoma, decimals),
      chukyoma: roundTo(sqm / TATAMI_AREA_SQM.chukyoma, decimals),
      danchima: roundTo(sqm / TATAMI_AREA_SQM.danchima, decimals),
      fudosan_rule: roundTo(sqm / TATAMI_AREA_SQM.fudosan_rule, decimals),
    },
  };
}

export function tsuboToSqm(tsubo, decimals = 4) {
  assertFiniteNonNegative(tsubo, 'tsubo');
  return roundTo((tsubo * 400) / 121, decimals);
}

export function tatamiToSqm(count, style = 'edoma', decimals = 4) {
  assertFiniteNonNegative(count, 'count');
  const unit = TATAMI_AREA_SQM[style];
  if (!unit) {
    throw new RangeError(`Unknown tatami style: ${style}`);
  }
  return roundTo(count * unit, decimals);
}

/**
 * Japanese Building Confirmation Sansha-ho (Triangulation Area Calculation / 三斜求積).
 * Each triangle uses { id?: string, baseM: number, heightM: number }.
 */
export function calcSanshaArea(triangles, options = {}) {
  if (!Array.isArray(triangles) || triangles.length === 0) {
    throw new RangeError('triangles must be a non-empty array');
  }
  const decimals = options.decimals ?? 2;
  const mode = options.rounding ?? 'truncate'; // 'truncate' (建築確認で一般的) | 'round'
  const fmt = mode === 'round' ? roundTo : truncateTo;

  let totalDoubleArea = 0;
  const rows = triangles.map((tri, idx) => {
    assertFiniteNonNegative(tri.baseM, `triangles[${idx}].baseM`);
    assertFiniteNonNegative(tri.heightM, `triangles[${idx}].heightM`);
    const doubleArea = tri.baseM * tri.heightM;
    const rawArea = doubleArea / 2;
    totalDoubleArea += doubleArea;
    return {
      id: tri.id ?? `T${idx + 1}`,
      baseM: tri.baseM,
      heightM: tri.heightM,
      doubleAreaSqm: roundTo(doubleArea, 6),
      areaSqm: roundTo(rawArea, 6),
    };
  });

  const exactTotalSqm = totalDoubleArea / 2;
  const officialTotalSqm = fmt(exactTotalSqm, decimals);
  return {
    rows,
    totalDoubleAreaSqm: roundTo(totalDoubleArea, 6),
    exactTotalSqm: roundTo(exactTotalSqm, 6),
    officialTotalSqm,
    officialTotalTsubo: roundTo((officialTotalSqm * 121) / 400, 4),
    rounding: mode,
    decimals,
  };
}

/**
 * Japanese Public Survey SIMA Coordinate Area Method (座標法求積・倍面積法).
 * Follows Japanese surveying convention: x = North (m), y = East (m).
 * Supports open or closed polygon vertex lists (>= 3 distinct vertices).
 */
export function calcSimaCoordinateArea(points, options = {}) {
  if (!Array.isArray(points) || points.length < 3) {
    throw new RangeError('points must contain at least 3 vertices');
  }
  const clean = points.map((p, i) => {
    if (typeof p?.x !== 'number' || !Number.isFinite(p.x) || typeof p?.y !== 'number' || !Number.isFinite(p.y)) {
      throw new RangeError(`points[${i}] must have finite numeric x and y`);
    }
    return { id: p.id ?? `P${i + 1}`, x: p.x, y: p.y };
  });

  // Drop duplicated closing vertex if last === first
  if (
    clean.length > 3 &&
    Math.abs(clean[0].x - clean[clean.length - 1].x) < 1e-12 &&
    Math.abs(clean[0].y - clean[clean.length - 1].y) < 1e-12
  ) {
    clean.pop();
  }
  if (clean.length < 3) {
    throw new RangeError('polygon requires at least 3 distinct vertices');
  }

  const n = clean.length;
  let signedDoubleArea = 0;
  let perimeterM = 0;
  const rows = [];

  for (let i = 0; i < n; i++) {
    const prev = clean[(i - 1 + n) % n];
    const curr = clean[i];
    const next = clean[(i + 1) % n];
    const deltaY = next.y - prev.y;
    const term = curr.x * deltaY;
    signedDoubleArea += term;
    const edgeLengthM = Math.hypot(next.x - curr.x, next.y - curr.y);
    perimeterM += edgeLengthM;
    rows.push({
      id: curr.id,
      x: curr.x,
      y: curr.y,
      deltaY: roundTo(deltaY, 6),
      xTimesDeltaY: roundTo(term, 6),
      edgeLengthToNextM: roundTo(edgeLengthM, 4),
    });
  }

  const absDoubleArea = Math.abs(signedDoubleArea);
  const exactAreaSqm = absDoubleArea / 2;
  const decimals = options.decimals ?? 2;
  const mode = options.rounding ?? 'truncate';
  const fmt = mode === 'round' ? roundTo : truncateTo;
  const officialAreaSqm = fmt(exactAreaSqm, decimals);

  return {
    rows,
    doubleAreaSqm: roundTo(absDoubleArea, 6),
    exactAreaSqm: roundTo(exactAreaSqm, 6),
    officialAreaSqm,
    officialAreaTsubo: roundTo((officialAreaSqm * 121) / 400, 4),
    perimeterM: roundTo(perimeterM, 4),
    rounding: mode,
    decimals,
  };
}

/**
 * Compute real-world coverage for a JIS drawing sheet at a given scale denominator
 * (e.g., A3 at 1/100 => 42.0 m x 29.7 m) and poster-tiling sheet count on A4/A3 printers.
 */
export function calcDrawingScaleSpec(paperSize, scaleDenominator, tilePaper = 'A4', overlapMm = 10) {
  const sheet = JIS_PAPER_MM[paperSize];
  const tile = JIS_PAPER_MM[tilePaper];
  if (!sheet) throw new RangeError(`Unsupported JIS paper size: ${paperSize}`);
  if (!tile) throw new RangeError(`Unsupported tile paper size: ${tilePaper}`);
  if (typeof scaleDenominator !== 'number' || !Number.isFinite(scaleDenominator) || scaleDenominator <= 0) {
    throw new RangeError('scaleDenominator must be a positive number');
  }
  assertFiniteNonNegative(overlapMm, 'overlapMm');

  const printableMarginMm = 10; // 5mm each side default
  const effectiveTileW = tile.widthMm - printableMarginMm - overlapMm;
  const effectiveTileH = tile.heightMm - printableMarginMm - overlapMm;
  if (effectiveTileW <= 0 || effectiveTileH <= 0) {
    throw new RangeError('overlapMm is too large for the selected tilePaper');
  }

  const cols = Math.max(1, Math.ceil((sheet.widthMm - overlapMm) / effectiveTileW));
  const rows = Math.max(1, Math.ceil((sheet.heightMm - overlapMm) / effectiveTileH));

  return {
    paperSize,
    paperWidthMm: sheet.widthMm,
    paperHeightMm: sheet.heightMm,
    scaleDenominator,
    realWidthM: roundTo((sheet.widthMm * scaleDenominator) / 1000, 3),
    realHeightM: roundTo((sheet.heightMm * scaleDenominator) / 1000, 3),
    posterTiling: {
      tilePaper,
      overlapMm,
      cols,
      rows,
      totalPages: cols * rows,
    },
  };
}

/**
 * Estimate grid cut yield (取数・歩留まり) for identical rectangular parts on standard Japanese plywood sheets
 * (サブロク 910x1820, シハチ 1220x2440, etc.) accounting for saw blade kerf.
 */
export function estimateSheetYield(sheetKeyOrSpec, partWidthMm, partHeightMm, kerfMm = 3, allowRotate = true) {
  const sheet =
    typeof sheetKeyOrSpec === 'string'
      ? JP_PLYWOOD_SHEETS_MM[sheetKeyOrSpec]
      : sheetKeyOrSpec;
  if (!sheet || typeof sheet.widthMm !== 'number' || typeof sheet.heightMm !== 'number') {
    throw new RangeError('Invalid sheetKeyOrSpec');
  }
  assertFiniteNonNegative(partWidthMm, 'partWidthMm');
  assertFiniteNonNegative(partHeightMm, 'partHeightMm');
  assertFiniteNonNegative(kerfMm, 'kerfMm');
  if (partWidthMm === 0 || partHeightMm === 0) {
    throw new RangeError('part dimensions must be > 0');
  }

  const fit = (pw, ph) => {
    const nx = Math.floor((sheet.widthMm + kerfMm) / (pw + kerfMm));
    const ny = Math.floor((sheet.heightMm + kerfMm) / (ph + kerfMm));
    return { count: nx * ny, cols: nx, rows: ny, rotated: false };
  };

  const normal = fit(partWidthMm, partHeightMm);
  let best = normal;
  if (allowRotate) {
    const rot = fit(partHeightMm, partWidthMm);
    rot.rotated = true;
    if (rot.count > best.count) {
      best = rot;
    }
  }

  const sheetAreaMm2 = sheet.widthMm * sheet.heightMm;
  const usedAreaMm2 = best.count * partWidthMm * partHeightMm;
  const yieldPct = sheetAreaMm2 > 0 ? roundTo((usedAreaMm2 / sheetAreaMm2) * 100, 2) : 0;

  return {
    sheetWidthMm: sheet.widthMm,
    sheetHeightMm: sheet.heightMm,
    kerfMm,
    maxPartsPerSheet: best.count,
    cols: best.cols,
    rows: best.rows,
    rotated: best.rotated,
    yieldPct,
    wastePct: roundTo(100 - yieldPct, 2),
  };
}
