# CHANGES 2026-12-17 v50 AdSense改善第3弾（最新差分）

10個の独立AI評価（平均7.22/10、通過可能性55〜70%）の減点理由への対応。
未デプロイのv46〜v49と合わせた「最新差分」として、このzip1つで
未デプロイ分すべてが反映できる。

## 目的別ガイド3本→10本

- 追加7本: 移住費用（relocation-costs）、医療アクセス（medical-access）、
  空き家・地価（vacant-houses-land-prices）、出店・自治体営業
  （business-location-sales）、災害リスク（disaster-risk-check）、
  教育・子育て制度（education-childcare-systems）、交通・車依存度
  （transport-car-dependence）。既存3本も増厚。
- 全10本が「目的→条件の決め方→実データ絞り込み例→ランキングは途中道具
  →最終確認→判断してよい/いけないこと」の意思決定手順。絞り込み例は
  すべてlib/実データから計算（例: 移住費用647→390→190自治体）。
- トップページでガイド10本をショーケースより前に置き主役化。sitemapに追加。

## 代表記事20本の深化と全記事の統一表示

- ショーケース10本＋次点10本に、例外自治体の個別事情・反例・公式資料
  参照（出典URL付き）・判断してよい/いけないこと・次の行動を追加。
  見出し構成は記事ごとに変えた。
- 全119本の冒頭近くに「出典・対象年・母数・欠測/除外・限界・次に確認
  すること」の統一表示（lib/ArticleDataNote.tsx＋lib/articleDataNotes.ts、
  母数は記事ごとの実数）。データ更新時はarticleDataNotesの母数も見直すこと。
- 基金分析の対象外1団体は人口1,000人未満の団体まで特定したが、原表が
  残っておらず団体名は特定できなかったため、母数説明を正確に書き直した。

## 自治体ページ

- 人口上位100自治体（令和7年国勢調査、横浜市〜青森市）に外部文脈の
  固有段落（交通・産業・災害・医療教育拠点・近隣との役割分担、出典名
  付き、lib/cityExternalContext.ts）を追加。index基準は変更なし。
- アフィリエイト限定（lib/cityAffiliatePolicy.ts）: 楽天返礼品は
  ふるさと納税受入額全国200位以内、農業ブロックは品目別産出額全国
  30位以内の品目がある自治体のみ（表示は約1,741→約680自治体）。
  引っ越し広告は自治体ページから外し、移住ガイド内のみに限定。

## 重複整理（判断理由）

- 新規noindex,follow: /ranking/aging-gap（高齢化率と上位100中92重複）、
  /ranking/bedroom-town-finance（昼夜間人口比率の下位と97/100重複）、
  記事5本 population-top50 / aging-top50 / child-top50 /
  youngest-municipalities / designated-cities-comparison（対応ランキング・
  既存記事と対象と結論が重複）。sitemapからも除外。
- 密度系・世帯系ランキングは分母・検索意図が異なるためnoindexせず、
  使い分け案内（app/ranking/ClusterNav.tsx）を7ページに設置。
- 農業24品目は品目ごとに検索意図が異なり固有ノートがあるため維持し、
  親ページに品目横断の集中度表を追加して役割分担を明記。
- area-analysis / density-analysis / birth-rate は単一指標の焼き直しに
  近いが検索意図が独立しているため今回は維持し、流入を見て判断する。

## 説明誤り・矛盾の修正

- 歯科医師・病院・大型小売店ランキングの「0人は割合が計算できないため
  対象外」を、「0と計算できるが上位100表示に入らないため一覧から外し
  件数を別掲。0＝届かない、ではない」に修正。
- プライバシーポリシーは「現在の状況（第三者配信広告は未掲載）」と
  「将来掲載する場合のCookie説明」を分けて統一。

## /reports・英語・独自スコア検証

- /reports: 対象読者表、サンプルのデータ年次表、購入から納品までの
  6ステップ、利用範囲を追加。法人高額プランの露出を後段に下げた。
  実績は捏造せず「掲載していない」と明記。支払い方法等の具体名は
  「見積りの際にご案内」としたため、デプロイ前に運営者確認が必要。
- 英語ページはindex対象を10本に絞り（akiya、furusato-hometown-tax、
  tokyo-wards、shrinking-towns、foreign-residents、
  income-and-population、birth-rate-future-population、
  life-expectancy-income、healthcare-access、water-bills）、各本に
  海外読者向け文脈（自治体制度の説明・海外比較軸）を追加。残り5本
  （emptiest-places、growing-towns、municipal-savings、
  recycling-champions、life-expectancy-future-population）は
  noindex,followでsitemapから除外。
- 独自スコア事後検証をmethodologyに公開（scripts/backtest_scores.py、
  lib/backtestData.ts）。財政健全度・子育て吸引力は2020→2025年人口
  実績と単調な関係がある一方、単独指標より予測精度は高くないこと、
  生活基盤充実度は人口成長の指標ではないことを実測値と限界つきで明記。

## 見送ったものと理由

- 運営者情報の強化と独自ドメイン: 通過済み姉妹サイトと同粒度でよいと
  いう判断、ドメインはユーザーの判断事項のため実施していない。
- 自治体ページindex基準の引き上げ: 検索資産への影響が大きいため維持。
- 外部文脈100件の各公式サイト実地裏取り: 出典名付きで事実確認できる
  範囲に留めた。気になる自治体はスポット確認を推奨。

## 削除ファイル（差分zipでは消えないため原本ツリーで手動削除）

v47の旧レポートプレビューPNG 6点（未参照・残っていても課金影響はほぼなし）:
- public/reports/preview-aogashima-cover-01.png
- public/reports/preview-tomari-analysis-12.png
- public/reports/preview-tomari-cover-01.png
- public/reports/preview-tsukuba-cover-01.png
- public/reports/preview-yokohama-cover-01.png
- public/reports/preview-yubari-summary-03.png

v50での新規削除ファイルはない（noindex化したページもファイルは残す）。

## 検証

- npm run check:articles: OK（119本）
- npm run check:consistency: OK（旧母数の残存なし・文字化けなし）
- npx tsc --noEmit: エラーなし
- キャッシュなし（.next削除後）npm run build: 成功（exit 0、全ページ生成）
- 生成HTMLで確認: トップのガイド10本、/guides一覧、記事の統一表示、
  methodology事後検証、privacy、reports、横浜市ページの固有段落、
  noindexページ（ranking/aging-gap、en/emptiest-places、
  articles/population-top50）のrobots、sitemap.xml 508URLにガイド10本と
  英語代表10本が含まれ、noindexページが含まれないこと
