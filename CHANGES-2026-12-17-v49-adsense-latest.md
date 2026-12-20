# CHANGES 2026-12-17 v49 AdSense改善第2弾（最新差分）

10個の独立AI評価（平均6.17/10、通過可能性45〜60%）の全員一致の減点理由への対応。
未デプロイのv46（医師×平均寿命記事＋CTR改善）・v47（Vercel利用料対策）・
v48（AdSense改善第1弾）と合わせた「最新差分」として、このzip1つで
未デプロイ分すべてが反映できる。

## P0: 残存不整合ゼロ

- natural-change記事とランキングの食い違い（自然増加34 vs 16自治体）は
  定義差ではなく年次差だった。記事をランキングと同じ新集計
  （2024年人口動態調査÷令和7年国勢調査人口、母数1,741、自然増16）に
  切り替え、叙述の数値を全て再計算値に書き換えた。
- en/recycling-champions の母数を1,716に確定（全1,741中、値あり1,718、
  東京23区は個別値なし・集計行は自治体でないため除外、0.0%の2団体は
  日本語版と同じく対象外）。リサイクル率の年度表記は取得スクリプトと
  出典定義（lib/dataSources.ts）に合わせ2024年度（令和6年度）に統一し、
  対象範囲も1,716市区町村に統一した。
- 分析対象1,740の記事群（income/foreign/fundと英語版）は、タイトル・
  description・方法欄で「全1,741のうち双葉町を除く対象1,740」と
  理由まで分かる形にした。
- sitemapからnoindexページを除外: /prefecture・/search・/compare
  （/searchと/prefecture一覧にはnoindexも付与し実態と一致させた）、
  /ranking/smallest-cities、英語17ページ（下記）。
  逆に /guides・ガイド3本・/data・/data/indicators を追加した。
- check:consistencyの許可リストは、除外理由を本文に明記済みのものだけに
  絞り、放置検出（許可があるのに旧表記が無い場合もエラー）を追加した。

## P0: 薄い記事ゼロ

- index対象で日本語1,500字未満だった記事15本すべてに、例外自治体の
  個別事情・反例・読者の判断材料を実データから加筆し、1,500字超にした
  （noindex化はなし。共通部品・一般論チェックリストは使っていない）。
- 楽天ブロック削除で1,500字を割った3本（daycare-birthrate、
  real-estate-single-household、traffic-accident）にも判断材料を加筆し、
  index対象で1,500字未満はゼロになった。

## P0: ランキングの固有読み解きと重複整理

- 主要20ランキングに固有の読み解きを追加し、ページ固有テキスト
  （共通部品を除く）を全て1,200字以上にした（1位と中央値の差の意味、
  上位の共通構造、誤解ポイント、読者の使い方、出典・母数・欠測）。
- 残り42ランキングにも指標固有の誤解ポイント＋使い方＋出典・母数を
  追加し、重複ペアは本文中で役割分担を明示した。一律noindexはしていない。
- 人口系は冒頭で役割分担を明示し、decreaseと重複が最も強い
  /ranking/smallest-cities をnoindex,followにした（decreaseは維持）。
- 農業24品目すべてに品目固有の読み解き（産地の地理・気候・上位の
  共通点）と実データ生成の集中度段落を追加した。

## P0: アフィリエイト限定

- 題材と無関係な記事17本（事故・リサイクル・図書館・財政・基金等）から
  楽天ふるさと納税ブロックを削除。残るのはふるさと納税・農業・移住
  ガイド系のみ。
- ランキング finance / fiscal-health-composite / icy-road-accident の
  楽天ブロックを削除。agri品目ページは最下部・3点に制限。
- AffiliateRecommendの「ふるさと納税需要期（10〜12月）は全記事末尾に
  ふるさと納税枠を出す」フォールバックを削除。
  affiliateMapで結びつきの弱い5記事をEXCLUDEに追加。
- 自治体ページの楽天返礼品ブロックを最下部（RelatedArticlesより後）へ
  移動し3点までに制限。引っ越し広告の一律表示を廃止し、
  2020→2025年で人口が増えている自治体のみに文脈文とセットで表示する。

## P0: 自治体ページの固有化

- index対象（人口10万人以上277件）に、既存表示と重複しない第2層の
  指標15種から同規模自治体の中での外れ値を選び、県内位置づけ・
  人口の近い自治体との差・強み×伸びしろの総括を実データから生成する
  ブロックを追加（lib/cityUniqueInsight.ts）。277件すべてで
  リード文・見出しの組み合わせが一意であることを検証済み。
  低評価表現は使わず、控えめな分野は「苦手分野・伸びしろ」とした。
- 重複削減として、index対象ではCityNarrativeの順位繰り返し段落を省略。
- index基準（人口10万人以上）は変更していない。

## P1: 道具性

- CSVダウンロード（/data）: 人口・年齢・世帯／財政・所得／医療・福祉・
  平均寿命／独自スコアの4ファイルをpublic/data/に静的生成
  （各1,741行、UTF-8 BOM付き、欠測は空欄）。出典・対象年・欠測件数・
  利用条件を明記。生成スクリプトはscripts/build_public_data.py。
- 指標定義一覧（/data/indicators）: 6分類・30指標の定義・計算式・
  出典・対象年・注意点。methodologyの既存誤記2件も実計算に合わせて修正。
- 独自指標の感度分析をmethodologyに公開: 独自スコア4種を実データで
  再計算し、各構成指標の重みだけ2倍にした順位変動（上位10の重なり、
  順位相関、変動中央値、最大変動自治体）を実測値で掲載。
  結果はlib/sensitivityData.tsに生成。

## P1: 目的別旗艦ガイド3本

- /guides/child-rearing-migration（子育て世帯の移住先をデータで絞る手順）
- /guides/elderly-healthcare（老後の医療体制で比べる手順）
- /guides/stable-finance-towns（財政が安定した街を探す手順）
- 一覧 /guides とあわせ、トップ・About・methodologyから誘導。
  実データの絞り込み例つきで、ランキングは途中道具として位置づけた。

## P1: 英語ページ整理

- 独自文脈の弱い17ページをnoindex,follow化しsitemapから除外:
  biggest-cities, cheapest-land, company-towns, daytime-population,
  farming-towns, fiscal-health, future-2050, hidden-gems, highest-towns,
  island-villages, life-expectancy, most-expensive-land, names-trivia,
  oldest-towns, richest-towns, safest-towns, youngest-towns。
- healthcare-accessの数値不整合（病院なし472→473、高齢者割合の
  年次ずれ）を2025年基準で再計算して修正。

## 見送ったものと理由

- 運営者情報の強化（実名・顔写真・外部実績）と独自ドメイン取得:
  通過済み姉妹サイトと同粒度でよいという判断、ドメインはユーザーの
  判断事項のため実施していない。
- 自治体ページのindex基準引き上げ: 検索資産への影響が大きいため
  今回は固有化で対応し、基準は維持した。
- 薄いランキングの一律noindex: 検索流入を壊すため、固有テキスト追加と
  重複の強いもの（smallest-cities）のみのnoindexに留めた。
- fund分析の対象外1団体の特定: リポジトリ内に原データが無く
  特定できないため、理由表記に留めた。

## 削除ファイル（差分zipでは消えないため原本ツリーで手動削除）

v47の旧レポートプレビューPNG 6点（未参照・残っていても課金影響はほぼなし）:
- public/reports/preview-aogashima-cover-01.png
- public/reports/preview-tomari-analysis-12.png
- public/reports/preview-tomari-cover-01.png
- public/reports/preview-tsukuba-cover-01.png
- public/reports/preview-yokohama-cover-01.png
- public/reports/preview-yubari-summary-03.png

v49での新規削除ファイルはない（noindex化したページもファイルは残す）。

## 検証

- npm run check:articles: OK（119本）
- npm run check:consistency: OK（旧母数の残存なし・文字化けなし・不要な許可なし）
- npx tsc --noEmit: エラーなし
- キャッシュなし（.next削除後）npm run build: 成功（exit 0）
- 生成HTMLで確認: ガイド・/data・/data/indicators・methodology感度分析の
  表示、natural-changeの新集計、en/recycling-championsの1,716、
  smallest-citiesと英語noindexページのrobots、横浜市ページの固有ブロック、
  sitemap.xmlにguides/dataが含まれnoindexページが含まれないこと
  （sitemap掲載513URL、英語は代表15ページのみ）
- index対象記事で日本語1,500字未満ゼロを再計測で確認
