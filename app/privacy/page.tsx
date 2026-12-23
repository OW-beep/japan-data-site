import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "プライバシーポリシー",
  description:
    "全国自治体データランキングのプライバシーポリシーです。お問い合わせで受け取る個人情報、広告配信、Cookie、アクセス解析、掲載データについて説明しています。",
};

export default function Page() {
  return (
    <main style={wrap}>
      <h1 style={h1}>プライバシーポリシー</h1>

      <p style={p}>
        「全国自治体データランキング」(以下「当サイト」)は、利用者のプライバシーを尊重し、
        個人情報の保護に努めます。当サイトの利用にあたっては、本ポリシーに同意いただいたものとみなします。
      </p>

      <h2 style={h2}>お問い合わせで受け取る個人情報について</h2>
      <p style={p}>
        当サイトは個人が運営しています。お問い合わせページのフォームや
        メールで受け取るお名前(ハンドルネームを含みます)、
        メールアドレス、お問い合わせ内容は、お問い合わせへの回答と
        対応のためにのみ使用します。法令に基づく場合を除き、本人の
        同意なく第三者に提供することはありません。
      </p>
      <p style={p}>
        フォームから送信された内容は、送信代行サービス(Formspree)を
        経由して運営者に届く場合があります。その場合も、受け取った
        情報の利用目的は上記の回答・対応に限ります。
        受け取った情報は、対応の記録として必要な期間保管し、
        不要になったものは削除します。ご自身の情報の開示・訂正・
        削除をご希望の場合は、お問い合わせページからご連絡ください。
      </p>

      <h2 style={h2}>広告の配信について</h2>
      <p style={p}>
        当サイトはGoogle AdSenseの審査・配信に備えて広告タグとads.txtを設置しています。広告が表示される場合、その配信にはCookieが使われることがあります。
        第三者配信事業者がCookieを使って当サイトや他のサイトへの
        過去のアクセス情報に基づく広告を配信することがあります。
      </p>
      <p style={p}>
        第三者配信の広告を掲載する場合、Googleが広告配信にCookieを
        使用することにより、当サイトや他のサイトにアクセスした際の情報に基づいて、
        Googleおよびそのパートナーが適切な広告を表示できます。ユーザーは
        <a
          href="https://adssettings.google.com/"
          target="_blank"
          rel="noopener noreferrer"
          style={link}
        >
          広告設定
        </a>
        にアクセスすることで、パーソナライズ広告を無効にできます。また
        <a
          href="https://optout.aboutads.info/"
          target="_blank"
          rel="noopener noreferrer"
          style={link}
        >
          www.aboutads.info
        </a>
        にアクセスすることで、パーソナライズ広告に使われるCookieを無効にすることもできます。
      </p>

      <h2 style={h2}>アフィリエイトプログラムについて</h2>
      <p style={p}>
        当サイトは、Amazonアソシエイト・プログラム、楽天アフィリエイト、A8.netなどのASPが提供する
        アフィリエイトプログラムに参加しています。商品・サービスのリンクをクリックすると、
        それぞれの事業者がCookieなどを用いて、購入・申し込みの成果を計測します。
        詳しくは、各事業者のプライバシーポリシーをご確認ください。
      </p>

      <h2 style={h2}>アクセス解析ツールについて</h2>
      <p style={p}>
        当サイトでは、サイトの利用状況を把握するためにGoogle Analytics（GA4）を利用しています。
        Google AnalyticsはCookieを使用してデータを収集しますが、氏名・住所・電話番号など、
        個人を特定できる情報は含まれません。収集を希望しない場合は、ブラウザのCookie設定を
        無効にするか、Googleが提供する
        <a href="https://tools.google.com/dlpage/gaoptout?hl=ja" target="_blank" rel="noopener noreferrer" style={link}>
          オプトアウトアドオン
        </a>
        をご利用ください。
      </p>

      <h2 style={h2}>Cookieの無効化について</h2>
      <p style={p}>
        ユーザーはブラウザの設定により、Cookieを無効にすることができます。
        Cookieを無効にした場合、当サイトの一部機能が正しく動作しない場合があります。
      </p>

      <h2 style={h2}>掲載データについて</h2>
      <p style={p}>
        当サイトが掲載する自治体データは、総務省統計局(e-Stat)などの政府統計・公的機関が公表する
        オープンデータを基に、当サイトが独自に加工・集計・可視化したものです。出典は各ページに明記しています。
      </p>
      <p style={p}>
        統計の性質上、データには反映のタイムラグがあり、最新の実態と異なる場合があります。
        当サイトの情報を利用したことにより生じたいかなる損害についても、当サイトは責任を負いかねます。
        重要な意思決定には、必ず一次情報(各省庁・自治体の公式発表)をご確認ください。
      </p>

      <h2 style={h2}>免責事項</h2>
      <p style={p}>
        当サイトからリンクやバナーなどによって他のサイトに移動した場合、
        移動先サイトで提供される情報・サービス等について当サイトは一切の責任を負いません。
      </p>

      <h2 style={h2}>プライバシーポリシーの変更について</h2>
      <p style={p}>
        当サイトは、法令の変更や運営方針の見直しに応じて、本ポリシーを予告なく変更することがあります。
        変更後のプライバシーポリシーは、本ページに掲載した時点から効力を生じるものとします。
      </p>

      <h2 style={h2}>お問い合わせ</h2>
      <p style={p}>
        本ポリシーに関するお問い合わせは、
        <a href="/contact" style={link}>
          お問い合わせページ
        </a>
        よりご連絡ください。
      </p>

      <p style={{ ...p, color: "#9ca3af", fontSize: 13 }}>
        最終更新日：2026年12月23日
      </p>
    </main>
  );
}

const wrap: React.CSSProperties = {
  maxWidth: 800,
  margin: "0 auto",
  padding: "28px 24px",
  lineHeight: 1.9,
};

const h1: React.CSSProperties = {
  fontSize: 30,
  fontWeight: 800,
  marginBottom: 24,
};

const h2: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 700,
  marginTop: 32,
  marginBottom: 8,
};

const p: React.CSSProperties = {
  color: "#374151",
};

const link: React.CSSProperties = {
  color: "#2563eb",
  textDecoration: "underline",
};
