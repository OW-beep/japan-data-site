# CHANGES 2026-12-17 v48 AdSense「有用性の低いコンテンツ」改善（最新差分）

5つの独立AI評価（総合5.3/10、通過可能性25〜45%）の全員一致指摘への対応。
未デプロイのv46（医師×平均寿命記事＋CTR改善）・v47（Vercel利用料対策）と
合わせた「最新差分」として、このzip1つで未デプロイ分すべてが反映できる。
週次ファクトチェック2026-12-14の判断不要な修正も取り込んだ
（v46・v47の変更を戻さないよう、重なるファイルは手作業で統合）。

## 実施した改善

1. トップページ（app/page.tsx）
   - 楽天ふるさと納税ブロックを運営者情報より下の最下部へ移動し、5件→3件に縮小。
     見出しも「寄付先を決めたら、楽天ふるさと納税で返礼品を見る」と文脈のある形に変更。
     ふるさと納税の季節案内自体は残した。
   - 「代表的な独自分析」10本のショーケース（components/ShowcaseArticles.tsx）を
     目的から探すの直後に追加。比較ツール・独自指標とあわせて主役にした。

2. 母数・順位の不整合
   - ファクトチェック修正を取り込み: 自治体ページ母数1,741・財政母数1,718への統一
     （lib/ageRates.ts、CityCompare、CityHighlights、CityNarrative、cityInsight、
     futurePopulation、FunabashiDeepDive、ReportsCTA、英語版各ページ、
     duplicate-municipality-names、ranking/natural-change・household-size・pharmacist、
     community-center-analysis、life-expectancy-income-analysis）。
   - /reports の財政健全度母数1,717→1,718団体、夕張市1,718位、横浜市514位、
     青ヶ島村1,282位（WebPプレビュー参照は維持）。
   - 人口1,000人未満は44→45自治体、3,000人未満は192→193自治体（実データで確認）。
     ranking/decrease は件数を実データから数える形に変更（単一定義）。
   - 横浜市高齢化率順位の分裂（1,578/1,579位）対策として、lib/getCityRanking.ts の
     高齢化率順位を小数第1位の丸め値ではなく65歳以上人口÷人口の実数で決めるよう変更。
   - 文字化け（U+FFFD）を lib/articles.ts から除去（府中市など）。
     Aboutの記事数は登録データからの動的表示で119本（固定値118は残っていない）。
   - scripts/checkConsistency.ts を追加（npm run check:consistency）。
     旧母数表記（1,740/1,717）と文字化けを全ページ自動チェックし、
     分析対象が本当に異なる箇所は理由付き許可リストで明示する。

3. About・プライバシー・編集方針の事実との食い違い
   - 「Google AdSenseなどの第三者配信の広告を掲載しています」→
     「現在、第三者配信の広告は掲載されていません」に修正（3ページとも）。
   - 運営者情報の強化（実名・顔写真・外部実績）は行っていない。
     よろずやIT（AdSense通過済み）と同粒度で足りるという判断による。

4. テンプレート量産感・重複整理
   - ranking/mid-cities（人口30万人以上）をnoindex,followにしsitemapから除外。
     人口ランキング・50万人以上ランキング・人口規模別記事と重なるため。
   - 薄く重複する記事2本（million-cities-population-change、
     near-million-cities）をnoindex,followにしsitemapから除外。
     ページ自体と内部リンクは残し、検索流入の入口を一覧記事側に集約する。
   - 自治体ページのindex対象（人口10万人以上）は現行方針を維持。

5. 代表記事10本のショーケースと方法説明
   - トップとAboutの両方から代表的な独自分析10本へ誘導。
   - methodologyに「重みと限界（共通）」を追加（等重みであること、
     外れ値・年次のずれ、順位は優劣ではないこと）。

6. /reports の販売表現
   - 「大手シンクタンク以上」「自動分析で原価を圧縮」等の表現を削除し、
     サンプル5件・同一計算式・算出方法と出典の明記・検証で価値を示す形に変更。
     自治体に低評価表現を使わない方針は維持。

## 見送ったものと理由（判断が要るもの）

- 分析対象1,740の記事（income-population、foreign-population-cross、
  fund-per-capitaと英語版）: 2020→2025年増減や集計済み分析で双葉町を
  含めると再集計が必要なため、対象範囲を注記で明示して残した。
  checkConsistencyの許可リストに理由を登録済み。
- natural-change記事の「全国1740自治体中、自然増加34自治体」:
  ランキング（16自治体）と年次・定義が違う別集計のため、母数だけ直すと
  かえって不整合になる。再集計してから直す判断事項。
- en/recycling-champions の「1,717 municipalities」: リサイクル率データの
  収録数1,718・記事対象1,716のどちらに合わせるか未確定のため保留。
- 薄い記事（日本語1,500字未満17本前後）の残り: 一律の加筆は量産感を
  強めるため今回は重複の強い2本のnoindexのみ。残りは検索流入を見ながら
  個別に加筆/統合/noindexを振り分ける。
- 人口系ランキングのさらなる統合（population / decrease / large-cities /
  smallest-cities）: 検索意図が分かれているため今回はmid-citiesのみ。
- ファクトチェック残りの判断事項（同点処理の統一、平均標高の母数定義、
  リサイクル率の年度など）は従来どおり判断待ち。

## 削除ファイル（差分zipでは消えないため原本ツリーで手動削除）

v47の旧レポートプレビューPNG 6点（未参照・残っていても課金影響はほぼなし）:
- public/reports/preview-aogashima-cover-01.png
- public/reports/preview-tomari-analysis-12.png
- public/reports/preview-tomari-cover-01.png
- public/reports/preview-tsukuba-cover-01.png
- public/reports/preview-yokohama-cover-01.png
- public/reports/preview-yubari-summary-03.png

今回のv48での新規削除ファイルはない。

## 検証

- npm run check:articles: OK（119本）
- npm run check:consistency: OK（旧母数の残存なし・文字化けなし）
- npx tsc --noEmit: エラーなし
- キャッシュなし（.next削除後）npm run build: 成功（exit 0）
- 生成HTMLで確認: トップにショーケース表示、Aboutに10本誘導と
  AdSense未掲載の記載、ranking/decreaseに「45自治体」、
  mid-citiesとnear-million-citiesにnoindex,follow、
  sitemap.xmlにmid-cities・near-million-citiesがなく
  doctors-life-expectancy-analysisが含まれること
- 楽天ブロックはローカルにAPIキーがないため生成HTMLには出ない
  （本番では最下部に3件表示される想定。デプロイ後に目視確認を推奨）
