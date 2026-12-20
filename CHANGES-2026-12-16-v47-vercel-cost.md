# CHANGES 2026-12-16 v47 Vercel利用料対策(ユーザー影響なし)

表示内容・検索流入を変えずに、リクエスト数・転送量・ISR再生成・関数実行を減らす変更のみ。

- app/robots.ts: 学習専用クローラー(GPTBot / ClaudeBot / anthropic-ai / CCBot / Bytespider / Google-Extended / Applebot-Extended / cohere-ai / Diffbot / ImagesiftBot / Omgilibot)をDisallow。Googlebot / Bingbot / OAI-SearchBot / PerplexityBot等は止めていない。あわせて /api/ と /search?* /compare?* の巡回を停止(/search・/compare本体は巡回可のまま。共有リンクを開く動作には影響しない)。
- next.config.ts: /reports/* と /images/* に Cache-Control: public, max-age=2592000, stale-while-revalidate=86400。poweredByHeader: false。差し替え時はファイル名を変えること。
- ISR: 楽天ブロック付き16ページの revalidate を6時間→24時間。/api/city-gifts の s-maxage と楽天API fetchキャッシュも6時間→24時間。商品ブロックの更新が最大1日遅れるだけで、表示内容の質には影響しない。
- app/sitemap.ts: 静的ページの lastModified を「ビルド時刻」から「最新記事の公開日」に変更。デプロイのたびに全ページ再巡回されるのを防ぐ。
- public/reports/preview-*.png(6点・計約1.6MB)を同寸法のWebP(計約0.28MB)に変換し、app/reports/page.tsx の参照を差し替え。

削除ファイル(差分zipでは消えないため、原本ツリーで手動削除してください。残っていても未参照で課金影響はほぼありません):
- public/reports/preview-aogashima-cover-01.png
- public/reports/preview-tomari-analysis-12.png
- public/reports/preview-tomari-cover-01.png
- public/reports/preview-tsukuba-cover-01.png
- public/reports/preview-yokohama-cover-01.png
- public/reports/preview-yubari-summary-03.png
