import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

/** ガイド・データページ共通の見た目(methodology/about と同じトーン) */
export const wrap: CSSProperties = {
  maxWidth: 820,
  margin: "0 auto",
  padding: "28px 24px 64px",
  lineHeight: 1.9,
};
export const h1: CSSProperties = { fontSize: 30, fontWeight: 800, marginBottom: 16, lineHeight: 1.4 };
export const h2: CSSProperties = { fontSize: 21, fontWeight: 800, marginTop: 40, marginBottom: 10, lineHeight: 1.5 };
export const h3: CSSProperties = { fontSize: 17, fontWeight: 700, marginTop: 24, marginBottom: 6 };
export const p: CSSProperties = { color: "#374151", marginBottom: 12 };
export const ul: CSSProperties = { color: "#374151", paddingLeft: 22, marginBottom: 12 };
export const ol: CSSProperties = { color: "#374151", paddingLeft: 24, marginBottom: 12 };
export const link: CSSProperties = { color: "#2563eb", textDecoration: "underline" };
export const card: CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 12,
  padding: "16px 20px",
  marginBottom: 14,
};
export const noteBox: CSSProperties = {
  background: "#fffbeb",
  border: "1px solid #fde68a",
  borderRadius: 12,
  padding: "14px 18px",
  margin: "16px 0",
  color: "#374151",
};
export const tableWrap: CSSProperties = { overflowX: "auto", margin: "12px 0 20px" };
export const table: CSSProperties = {
  borderCollapse: "collapse",
  width: "100%",
  fontSize: 14,
  background: "#fff",
};
export const th: CSSProperties = {
  border: "1px solid #e5e7eb",
  background: "#f8fafc",
  padding: "8px 10px",
  textAlign: "left",
  whiteSpace: "nowrap",
};
export const td: CSSProperties = {
  border: "1px solid #e5e7eb",
  padding: "8px 10px",
  color: "#374151",
  whiteSpace: "nowrap",
};

export type GuideInfo = {
  href: string;
  /** ナビ用の短いラベル */
  label: string;
  /** 一覧ページ用のタイトル */
  title: string;
  category: string;
  body: string;
};

/** ガイド全10本の単一の情報源(一覧ページと各ガイドのナビで共有) */
export const GUIDES: GuideInfo[] = [
  {
    href: "/guides/child-rearing-migration",
    label: "子育て世帯の移住先を絞る",
    title: "子育て世帯の移住先をデータで絞る手順",
    category: "移住・住まい選び",
    body: "「子育てしやすい街ランキング」の上位をそのまま候補にすると、家賃も通勤も合わないことがあります。条件を決めて母集団を絞り、保育・若い世代の流入・将来人口の3つのふるいを通す手順を、実データの絞り込み例つきで示します。",
  },
  {
    href: "/guides/relocation-costs",
    label: "移住費用で比べる",
    title: "移住費用で比べる手順｜引っ越し・住居費・自治体支援金",
    category: "移住・住まい選び",
    body: "移住の費用は引っ越し代だけではありません。初期費用・毎月の住居費と固定費・自治体の支援制度を分けて見積もる手順と、地価の実データで住居費の水準を比べる絞り込み例を示します。支援金は金額の大きさより条件の確認が先です。",
  },
  {
    href: "/guides/vacant-houses-land-prices",
    label: "空き家・地価で安く住める街を見極める",
    title: "空き家・地価で安く住める街を見極める手順",
    category: "移住・住まい選び",
    body: "空き家率が高い街が、安く住める街とは限りません。空き家の内訳(別荘・賃貸用・その他)と取引価格の読み方を分け、人口規模・空き家率・地価を重ねて候補を絞る実データ例と、物件単位の最終確認を示します。",
  },
  {
    href: "/guides/transport-car-dependence",
    label: "交通・車依存度で比べる",
    title: "交通で比べる手順｜鉄道・バス・車依存度の見極め方",
    category: "移住・住まい選び",
    body: "当サイトには鉄道・バスの本数データがありません。軽自動車の保有水準・昼夜間人口比率・人口密度という代理指標で車依存度の当たりを付け、最後は時刻表と実際の移動で確かめる手順を示します。代理指標で判断してよい範囲も分けます。",
  },
  {
    href: "/guides/disaster-risk-check",
    label: "災害リスクの確認手順",
    title: "災害リスクの確認手順｜水害・地震・避難を住所単位で確かめる",
    category: "移住・住まい選び",
    body: "自治体単位の統計では、住む住所の災害リスクは決まりません。標高データは確認の入口として使い、水害・地震・避難の確認をハザードマップと現地でどう進めるか、判断してよいこと・いけないことを分けて示します。",
  },
  {
    href: "/guides/medical-access",
    label: "医療アクセスで比べる(通院全般)",
    title: "医療アクセスで比べる手順｜病院・医師・救急を通院全般で見る",
    category: "医療・老後",
    body: "老後だけでなく、子どもの発熱、持病の通院、歯科、救急まで含めた日常の医療アクセスの比べ方です。診療所の密度・病院の有無・医師数を重ねる絞り込み例と、診療科・夜間体制の最終確認を示します。",
  },
  {
    href: "/guides/elderly-healthcare",
    label: "老後の医療体制で比べる",
    title: "老後の医療体制で比べる手順",
    category: "医療・老後",
    body: "「医師が多い街=安心」とは限りません。勤務地ベースの医師数の読み方、病院と診療所の役割の違い、老人ホーム数と定員の違いなど、誤解しやすいポイントを解体しながら、親の住まい・自分の老後の候補を比べる手順をまとめます。",
  },
  {
    href: "/guides/education-childcare-systems",
    label: "教育・子育て制度で比べる",
    title: "教育・子育て制度で比べる手順｜保育・学校・支援制度の確認順",
    category: "子育て・教育",
    body: "移住先の絞り込みではなく、制度そのものの比べ方です。保育施設の密度・学校数・教育費といった統計の入口と、医療費助成・保育料・学童など自治体ごとに違う制度を公式資料で比べる確認順を示します。",
  },
  {
    href: "/guides/stable-finance-towns",
    label: "財政が安定した街を探す",
    title: "財政が安定した街を探す手順",
    category: "お金・仕事・事業",
    body: "財政力指数が高い街が、暮らしやすい街とは限りません。財政力指数・経常収支比率・実質公債費比率・地方税割合の4つの信号の読み方と組み合わせパターンから、「安定」の意味を分けて候補を探す手順を示します。",
  },
  {
    href: "/guides/business-location-sales",
    label: "出店・自治体営業の候補を絞る",
    title: "出店・自治体営業の候補を絞る手順｜商圏・財政・人口動態",
    category: "お金・仕事・事業",
    body: "出店先や自治体向け営業の対象を、昼間人口・法人純増・将来推計人口・財政の4つのふるいで絞る手順です。商圏は自治体境界と一致しないこと、統計で絞った後に現地と公式資料で何を確かめるかまで示します。",
  },
];

export const GUIDE_CATEGORIES = [
  "移住・住まい選び",
  "医療・老後",
  "子育て・教育",
  "お金・仕事・事業",
] as const;

export function GuideNav({ current }: { current: string }) {
  const cur = GUIDES.find((g) => g.href === current);
  const siblings = cur ? GUIDES.filter((g) => g.category === cur.category) : GUIDES;
  return (
    <nav style={{ ...card, background: "#f8fafc" }} aria-label="目的別ガイド">
      <div style={{ fontWeight: 800, marginBottom: 6 }}>
        {cur ? `同じ目的（${cur.category}）のガイド` : "目的別ガイド"}
      </div>
      <ul style={{ ...ul, marginBottom: 8 }}>
        {siblings.map((g) => (
          <li key={g.href}>
            {g.href === current ? (
              <strong>{g.label}(このページ)</strong>
            ) : (
              <Link prefetch={false} href={g.href} style={link}>
                {g.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
      <p style={{ ...p, marginBottom: 0 }}>
        <Link prefetch={false} href="/guides" style={link}>
          ガイド一覧
        </Link>
        ・
        <Link prefetch={false} href="/data" style={link}>
          データダウンロード(CSV)
        </Link>
        ・
        <Link prefetch={false} href="/data/indicators" style={link}>
          指標の定義一覧
        </Link>
        ・
        <Link prefetch={false} href="/compare" style={link}>
          自治体比較ツール
        </Link>
        ・
        <Link prefetch={false} href="/guides/corrections" style={link}>
          訂正・活用報告と反映履歴
        </Link>
      </p>
    </nav>
  );
}

/** 「判断してよいこと / いけないこと」の2列テーブル */
export function DecisionTable({
  ok,
  ng,
}: {
  ok: ReactNode[];
  ng: ReactNode[];
}) {
  const rows = Math.max(ok.length, ng.length);
  return (
    <div style={tableWrap}>
      <table style={table}>
        <thead>
          <tr>
            <th style={th}>このデータで判断してよいこと</th>
            <th style={th}>判断してはいけないこと</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, i) => (
            <tr key={i}>
              <td style={{ ...td, whiteSpace: "normal", verticalAlign: "top" }}>
                {ok[i] ?? ""}
              </td>
              <td style={{ ...td, whiteSpace: "normal", verticalAlign: "top" }}>
                {ng[i] ?? ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 出典・対象年の明記ボックス */
export function SourceNote({ children }: { children: ReactNode }) {
  return (
    <div style={{ ...card, background: "#f8fafc", fontSize: 14 }}>
      <strong>このガイドの数値の出典:</strong>
      {children}
      <div>
        指標ごとの定義・計算式・注意点は
        <Link prefetch={false} href="/data/indicators" style={link}>
          指標の定義一覧
        </Link>
        にまとめています。
      </div>
    </div>
  );
}

export function Checklist({ items }: { items: ReactNode[] }) {
  return (
    <div style={card}>
      <ul style={{ ...ul, marginBottom: 0, listStyle: "none", paddingLeft: 0 }}>
        {items.map((item, i) => (
          <li key={i} style={{ marginBottom: 6 }}>
            ☐ {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export const fmtInt = (v: number) => Math.round(v).toLocaleString("ja-JP");
export const fmt1 = (v: number) =>
  v.toLocaleString("ja-JP", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 一次情報(自治体公式計画)の該当箇所引用と、その読み方。引用は短く、解釈と分けて示す */
export function PrimarySourceQuote({
  source, quote, href, reading,
}: { source: string; quote: string; href: string; reading: ReactNode }) {
  return (
    <figure style={{ ...card, borderLeft: "4px solid #2563eb", background: "#eff6ff" }}>
      <div style={{ fontWeight: 800, marginBottom: 6 }}>一次情報で確かめる: {source}</div>
      <blockquote style={{ margin: "0 0 8px", paddingLeft: 14, borderLeft: "3px solid #93c5fd", color: "#1e3a5f" }}>
        「{quote}」
      </blockquote>
      <p style={{ ...p, marginBottom: 6 }}><strong>この一文の読み方:</strong>{reading}</p>
      <figcaption style={{ fontSize: 14 }}>
        出典: <a href={href} style={link} rel="noopener noreferrer">{href}</a>
        (自治体公式サイト掲載の計画資料。引用箇所の前後もあわせて確認してください)
      </figcaption>
    </figure>
  );
}

/**
 * 編集部が実際に絞り込んだ記録。サイトの実データ計算をそのまま表示するため、
 * 数値はデータ更新に追随し、読者はCSVと比較ツールで同じ条件を再現できる。
 * 利用者の声や実績ではなく、編集部の作業ログであることを明記する。
 */
export function EditorialLog({
  title, premise, steps, finalCandidates, checks,
}: {
  title: string; premise: string; steps: string[];
  finalCandidates: string; checks: string[];
}) {
  return (
    <section style={{ ...card, borderLeft: "4px solid #059669", background: "#ecfdf5" }}>
      <div style={{ fontWeight: 800, marginBottom: 6 }}>編集部が実際に絞り込んだ記録: {title}</div>
      <p style={{ ...p, marginBottom: 8 }}>{premise}</p>
      <ol style={{ ...ol, marginBottom: 8 }}>
        {steps.map((step, i) => <li key={i}>{step}</li>)}
      </ol>
      <p style={{ ...p, marginBottom: 8 }}><strong>最終候補(この条件での上位):</strong>{finalCandidates}</p>
      <p style={{ ...p, marginBottom: 0 }}>
        <strong>ここから先に確認すること:</strong>{checks.join(" / ")}。
        この記録は編集部の作業ログで、読者の活用実績ではありません。条件を変えれば候補は変わります。
        同じ絞り込みは<Link prefetch={false} href="/data" style={link}>CSVデータ</Link>と
        <Link prefetch={false} href="/compare" style={link}>自治体比較ツール</Link>で再現できます。
      </p>
    </section>
  );
}

/** 読者からの訂正・活用報告の受け付け導線。反映先は /guides/corrections に集約する */
export function CorrectionBox({ guideTitle }: { guideTitle: string }) {
  return (
    <aside style={{ ...card, background: "#fdf4ff", borderColor: "#f0abfc" }}>
      <div style={{ fontWeight: 800, marginBottom: 6 }}>このガイドの訂正・活用報告を受け付けています</div>
      <p style={{ ...p, marginBottom: 8 }}>
        「{guideTitle}」の数値・出典・手順に誤りや古さを見つけた場合、また実際に候補を絞って
        役立った・合わなかった条件があれば、対象ページのURL、該当箇所、根拠となる公式情報の
        URLを添えて<Link prefetch={false} href="/contact" style={link}>お問い合わせページ</Link>から
        お知らせください。確認できた訂正は本文へ反映し、反映内容と日付を
        <Link prefetch={false} href="/guides/corrections" style={link}>訂正・活用報告と反映履歴</Link>
        に残します。活用報告は、個人が特定される情報を除き、条件設定の改善材料として使います。
      </p>
    </aside>
  );
}
