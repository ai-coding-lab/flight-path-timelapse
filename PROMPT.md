# 要求仕様: 航空機フライトパス・タイムラプス

## 概要

1日分の航空機の飛行軌跡をタイムラプスアニメーションで可視化するWebアプリを作成

## 目的

- 世界中を飛び交う航空機の軌跡が織りなすパターンを視覚化
- 主要航路（太平洋横断、大西洋横断など）の浮かび上がりを表現
- 時間帯による航空交通の密度変化を体感

## 機能要件

### 必須機能

1. 世界地図表示
   - ダークテーマの地図（軌跡が映える）
   - ズーム・パン操作

2. タイムラプスアニメーション
   - 航空機アイコンが地図上を移動
   - 移動に伴い軌跡（残像）を描画
   - 軌跡は徐々にフェードアウト（または蓄積）
   - 時間経過で主要航路が浮かび上がる

3. 再生コントロール
   - 再生 / 一時停止
   - 速度調整（1x, 2x, 5x, 10x）
   - 時間スライダーで任意の時刻にジャンプ
   - 現在時刻の表示（UTC）

4. 統計表示
   - 現在の飛行機数
   - 累計フライト数
   - 総飛行距離（概算）

### あれば嬉しい機能

1. 地域フィルター
   - 日本周辺 / ヨーロッパ / 北米 / 全世界
   - 地域切り替えでカメラがパン＆ズーム

2. 航空会社別の色分け
   - 主要キャリアを色で識別

3. 軌跡スタイル切り替え
   - フェードアウト（残像）
   - 蓄積（全軌跡を残す）
   - ヒートマップ（通過頻度で色付け）

4. ホバー/クリックで詳細表示
   - コールサイン
   - 出発地 / 目的地
   - 機種

## 非機能要件

- 対応ブラウザ: Chrome最新版
- レスポンシブ対応（縦長画面 9:16 を考慮）
- ホスト側の8888番ポートで接続

## 技術指定

### フロントエンド

- HTML / CSS / JavaScript
- 地図ライブラリ: Leaflet または Mapbox GL JS
- アニメーション: requestAnimationFrame

### データソース

- Kaggle Flight Trajectory Dataset
  - https://www.kaggle.com/datasets/minhnguyen181121351/flight-trajectory-dataset
- または OpenSky Network のサンプルデータ
  - https://opensky-network.org/datasets/

### データ形式

事前にダウンロードしたCSV/JSONをアプリに同梱

```json
[
  {
    "callsign": "JAL123",
    "timestamp": "2024-01-15T00:00:00Z",
    "latitude": 35.6762,
    "longitude": 139.6503,
    "altitude": 10000,
    "velocity": 450
  }
]
```

### パフォーマンス

- 数百〜数千機の同時アニメーションに対応
- Canvas描画で軌跡をレンダリング
- 低スペック環境ではフレームスキップ

## UI/UXガイドライン

- ダークテーマ（黒背景に明るい軌跡）
- 軌跡の色: シアン / マゼンタ系のグロー効果
- 航空機アイコンは小さく、軌跡がメイン
- 時間表示は画面隅に大きく
- 主要航路が「光の帯」のように見える演出

## 参考

- Kaggle Flight Data: https://www.kaggle.com/datasets/minhnguyen181121351/flight-trajectory-dataset
- OpenSky Network: https://opensky-network.org/
- Flight Path Visualization Examples: https://observablehq.com/
