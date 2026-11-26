# jww-cad-specs-jp｜日本建築・土木 CAD 基準オープンデータ＆求積・縮尺・板取り計算エンジン（2026）

**Jww.Pro（`jww.pro`）** が公開・保守する、日本建築・土木実務（Jw_cad / SXF / SIMA）向けの構造化オープンデータセット（JSON / CSV）および Node.js 18+ ゼロ依存 ESM 計算モジュールです。図面本体をサーバーへ送信せずブラウザ内ローカル処理で完結する無料 CAD ワークベンチ [Jww.Pro](https://jww.pro/) と同一チームが保守しており、法定坪・4 種畳換算（[/menseki-sansha/](https://jww.pro/menseki-sansha/)）、公共測量 SIMA 座標法求積（[/sima-to-jww/](https://jww.pro/sima-to-jww/)）、日本規格合板の板取り計算（[/itadori/](https://jww.pro/itadori/)）、および JWW⇄PDF/SXF 変換（[/jww-to-pdf/](https://jww.pro/jww-to-pdf/)・[/jww-sxf-convert/](https://jww.pro/jww-sxf-convert/)）の算定基準を完全透明化しています。

> **English Summary:** Open Japanese CAD reference datasets (JSON/CSV, CC BY 4.0) and a zero-dependency ESM calculation engine (MIT) maintained by **Jww.Pro (`jww.pro`)**. Covers Japan Measurement Act legal *tsubo* (`400/121 m²`), regional *tatami* conversions, *Sansha-ho* triangulation area, public survey *SIMA* coordinate area (double-area Shoelace method), JIS paper/scale poster tiling, Jw_cad 8-color pen standards, and standard Japanese plywood (*Saburoku* / *Shihachi*) yield estimation.

---

## 業務シナリオ別 速査マトリクス（Scenario & Lookup Matrix）

| 現場・設計の疑問（Query） | 収録データ / 計算関数 | ブラウザで即計算・図面確認（登録不要・無料） |
| :--- | :--- | :--- |
| ㎡ を法定坪（400/121㎡）や江戸間・京間・中京間・団地間畳に換算したい | `data/jp_area_units_tatami.csv` / `convertArea()` | [面積計算・坪畳換算・三斜求積](https://jww.pro/menseki-sansha/) |
| 建築確認申請向けの三斜法求積（倍面積・小数第2位切捨て）を検算したい | `calcSanshaArea()` | [三斜求積表・Excel 出力](https://jww.pro/menseki-sansha/) |
| 測量 SIMA 座標（X=北, Y=東）から倍面積法で敷地面積・辺長を出したい | `calcSimaCoordinateArea()` | [SIMA(.sim)→JWW 敷地図・座標求積](https://jww.pro/sima-to-jww/) |
| サブロク（910×1820）・シハチ（1220×2440）のノコ刃厚込み取数・歩留まりを知りたい | `data/jp_plywood_sheet_sizes.csv` / `estimateSheetYield()` | [日本規格 合板・パネル板取り最適化](https://jww.pro/itadori/) |
| JIS A1〜A4 用紙と縮尺（1/100 等）の実寸範囲・A4 分割ポスター枚数を出したい | `data/jis_paper_jww_ctb.csv` / `calcDrawingScaleSpec()` | [A4/A3 原寸分割ポスター印刷](https://jww.pro/jww-poster-print/) |
| Jw_cad 標準 8 線色の基本役割と電子納品 SXF（SFC/P21）変換基準を確認したい | `data/jis_paper_jww_ctb.csv` | [JWW⇄SXF(SFC/P21) 相互変換](https://jww.pro/jww-sxf-convert/) |

---

## 基準データ速査表（2026 年時点）

### 1. 法定 1 坪・畳 5 規格 換算係数（`data/jp_area_units_tatami.csv`）

| 区分 | 規格名 | 基準寸法（mm） | 1 単位面積（㎡） | 根拠・主な適用地域 |
| :--- | :--- | :---: | :---: | :--- |
| `tsubo` | 法定 1 坪（400÷121㎡） | 1,818.18 × 1,818.18 | **3.305785** | 計量法施行法（1間＝6尺＝60/33m の平方） |
| `edoma` | 江戸間（関東間） | 880 × 1,760 | **1.548** | 東日本・関東中心 |
| `kyoma` | 京間（本間） | 955 × 1,910 | **1.824** | 関西・中国・四国・九州 |
| `chukyoma` | 中京間（三六間） | 910 × 1,820 | **1.656** | 愛知・岐阜・三重・東北一部 |
| `danchima` | 団地間（五六間） | 850 × 1,700 | **1.445** | 公団・集合住宅・マンション |
| `fudosan_rule` | 不動産公正競争規約基準 | 900 × 1,800 | **1.620** | 全国不動産広告の最低基準 |

- **検算例（100.00 ㎡）**：`100 × 121 ÷ 400 = 30.2500 坪` ／ 江戸間 `64.5995 畳` ／ 京間 `54.8246 畳` ／ 不動産規約 `61.7284 畳`。

### 2. 日本建築 合板・パネル定尺サイズ（`data/jp_plywood_sheet_sizes.csv`）

| コード | 通称 | 原板寸法（mm） | 面積（㎡） | 主な用途 |
| :--- | :--- | :---: | :---: | :--- |
| `saburoku` | サブロク（3×6尺） | 910 × 1,820 | 1.6562 | 在来木造・構造用合板・石膏ボード標準 |
| `shihachi` | シハチ（4×8尺） | 1,220 × 2,440 | 2.9768 | 造作家具・メラミン化粧板・ランバーコア |
| `sanhachi` | サンハチ（3×8尺） | 910 × 2,420 | 2.2022 | 天井高 2,400mm 対応壁面ボード |
| `meter` | メーターモジュール（1×2m） | 1,000 × 2,000 | 2.0000 | メーターモジュール住宅用合板 |
| `kompane` | コンパネ（型枠用合板） | 900 × 1,800 | 1.6200 | RC 型枠・現場養生 |
| `sanshichi` | サンシチ（3×7尺） | 910 × 2,120 | 1.9292 | 内装ドア・建具パネル |

---

## クイックスタート（Node.js 18+ ESM・依存パッケージゼロ）

```js
import {
  convertArea,
  calcSanshaArea,
  calcSimaCoordinateArea,
  calcDrawingScaleSpec,
  estimateSheetYield,
} from './src/index.js';

// 1. 100㎡ を法定坪・5種畳に換算
console.log(convertArea(100));
// => { sqm: 100, tsubo: 30.25, tatami: { edoma: 64.5995, kyoma: 54.8246, ... } }

// 2. 建築確認向け 三斜求積（小数第2位切捨て）
console.log(
  calcSanshaArea([
    { id: '1', baseM: 12.34, heightM: 8.56 },
    { id: '2', baseM: 12.34, heightM: 4.21 },
  ])
);
// => { totalDoubleAreaSqm: 157.5818, exactTotalSqm: 78.7909, officialTotalSqm: 78.79, ... }

// 3. SIMA 座標法求積（X=北, Y=東）
console.log(
  calcSimaCoordinateArea([
    { id: 'T1', x: 0, y: 0 },
    { id: 'T2', x: 10, y: 0 },
    { id: 'T3', x: 10, y: 20 },
    { id: 'T4', x: 0, y: 20 },
  ])
);
// => { doubleAreaSqm: 400, officialAreaSqm: 200, officialAreaTsubo: 60.5, perimeterM: 60 }

// 4. サブロク合板（910x1820）から 450x600 部材を刃厚 3mm で取る場合の最大取数
console.log(estimateSheetYield('saburoku', 450, 600, 3, true));
// => { maxPartsPerSheet: 6, cols: 2, rows: 3, rotated: false, yieldPct: 97.81, wastePct: 2.19 }
```

### ユニットテストの実行

```bash
npm test
```

---

## よくある質問（FAQ）

### 法定 1 坪はなぜ 3.305785㎡（400÷121）なのですか？
日本の計量法施行法において、1 尺＝`10/33 m`、1 間＝6 尺＝`60/33 m` と定められているため、1 坪（1 間四方）は `(60/33)² = 3600/1089 = 400/121 ㎡`（約 `3.305785124 ㎡`）となります。概算係数 `3.3` や `3.31` を使うと大面積で誤差が生じるため、本モジュールおよび [Jww.Pro](https://jww.pro/menseki-sansha/) では正確な有理数 `400/121` を採用しています。

### 三斜求積と SIMA 座標法求積はどちらを使えばよいですか？
建築確認申請の敷地面積・建築面積では、図面上で底辺と高さを目視検算できる**三斜法**が長く使われてきました。一方、公共測量や地積測量図（`.sim`）が支給される案件では、頂点座標 `(X, Y)` から倍面積 `Σ Xn (Yn+1 − Yn-1)` を算出する**座標法（SIMA）**が標準です。

### SIMA 座標の X 軸と Y 軸は数学座標と逆ですか？
はい。日本の公共測量平面直角座標系では **X 軸が北方向（縦）、Y 軸が東方向（横）** となります。本モジュールの `calcSimaCoordinateArea()` は測量座標系 `(X=北, Y=東)` のまま入力して正確に倍面積と各辺長を算出できます。

### サブロク板取り計算でノコ刃厚（カーフ）を考慮する理由は？
丸ノコやパネルソーの刃厚（通常 2.5〜3.2mm）を無視すると、910mm 幅から 455mm 部材を 2 枚取るような境界条件で実寸が数ミリ不足します。`estimateSheetYield()` では `kerfMm`（デフォルト 3mm）を加味して実務上の最大取数と歩留まり率を算出します。

### 実際の JWW / DXF / SXF / SIMA 図面ファイルを開くツールはありますか？
本リポジトリは算定基準データと純計算式のみを公開しています。実際の `.jww / .jwc / .jws / .dxf / 2D .dwg / .sfc / .p21 / .sim / PDF` 図面の閲覧・面積自動拾い・紅藍差分チェック・PDF 変換は、同一チームが保守する無料・完全ローカル処理のブラウザワークベンチ [Jww.Pro（https://jww.pro/）](https://jww.pro/) でご利用いただけます。

---

## Online Calculator & Official Sources

- **オンライン無料 CAD ワークベンチ（同一チーム保守・登録不要・完全ローカル処理）**：
  - トップページ：[https://jww.pro/](https://jww.pro/)
  - 面積計算・坪畳換算・三斜求積：[https://jww.pro/menseki-sansha/](https://jww.pro/menseki-sansha/)
  - SIMA（.sim）座標求積・JWW 敷地図変換：[https://jww.pro/sima-to-jww/](https://jww.pro/sima-to-jww/)
  - 合板・パネル板取り最適化：[https://jww.pro/itadori/](https://jww.pro/itadori/)
  - JWW → ベクター PDF 変換：[https://jww.pro/jww-to-pdf/](https://jww.pro/jww-to-pdf/)
  - JWW ⇄ 国交省 SXF（SFC/P21）変換：[https://jww.pro/jww-sxf-convert/](https://jww.pro/jww-sxf-convert/)
  - A4/A3 原寸分割ポスター印刷：[https://jww.pro/jww-poster-print/](https://jww.pro/jww-poster-print/)
- **公的参照規格・出典**：
  - 国土交通省 電子納品要領・CAD 製図基準（SXF）：https://www.mlit.go.jp/tec/it/denshi/index.html
  - e-Gov 法令検索 計量法施行法（坪・尺の法定換算）：https://laws.e-gov.go.jp/law/326AC0000000208
  - 日本産業標準調査会（JISC / JIS Z 8311 製図用紙サイズ）：https://www.jisc.go.jp/

## License

- Source code (`src/`, `test/`): **MIT License** ([LICENSE](./LICENSE))
- Open datasets (`data/*.json`, `data/*.csv`): **CC BY 4.0** ([data/LICENSE-DATA.md](./data/LICENSE-DATA.md))
