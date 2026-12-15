import Script from "next/script";
import { GA_MEASUREMENT_ID } from "@/lib/site";

/**
 * Google Analytics 4 (GA4) の計測タグ。
 *
 * 測定IDは Vercel の環境変数 NEXT_PUBLIC_GA_MEASUREMENT_ID で受け取る。
 * 未設定・空・形式不正 (G- で始まらない) の場合は何も出力しないため、
 * IDを設定するまではサイトの表示・速度に一切影響しない。
 *
 * 読み込みは AdSense と同じ afterInteractive (描画をブロックしない非同期)。
 * lazyOnload にすると短時間で離脱した訪問が計測から漏れるため、
 * アクセスの質を見る目的ではこちらを採用している。
 */
export default function GoogleAnalytics() {
  const measurementId = GA_MEASUREMENT_ID.trim();
  if (!/^G-[A-Z0-9]+$/i.test(measurementId)) return null;

  return (
    <>
      <Script
        id="ga4-src"
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}');
        `}
      </Script>
    </>
  );
}
