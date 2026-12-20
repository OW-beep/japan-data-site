import type { Metadata } from "next";
import Link from "next/link";
import { wrap, h1, h2, p, link, card, GUIDES, GUIDE_CATEGORIES } from "./shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides" },
  title: "目的別ガイド全10本｜移住・医療・教育・災害・出店をデータで比べる手順",
  description:
    "子育て世帯の移住、移住費用、空き家・地価、交通、災害リスク、医療アクセス、老後の医療、教育・子育て制度、財政の安定、出店・自治体営業。目的ごとに、条件の決め方、実データの絞り込み例、ランキングの使い方、最終確認チェックリストまでをまとめた全10本のガイドです。",
};

export default function Page() {
  return (
    <main style={wrap}>
      <h1 style={h1}>目的別ガイド</h1>
      <p style={p}>
        当サイトのランキングは、候補を絞るための「途中の道具」です。
        順位の上位をそのまま答えにせず、自分の条件に合わせて母集団を絞り、
        複数の指標を重ね、最後は現地と公式情報で確認する。
        その一連の手順を、目的ごとに全{GUIDES.length}本まとめました。
        構成は目的ごとに変えています。費用は見積もりの積み上げから、災害は住所単位の
        確認から、老後は誤解の解体から入る、というように、意思決定の進み方に合わせて
        見出しと順序を組み替えています。一次情報の引用や編集部の絞り込み記録を
        置いたガイドもあります。
      </p>
      <p style={p}>
        迷ったら、まず自分の目的に一番近い分類から1本読んでください。
        移住を考えている場合は「移住・住まい選び」の5本が入口で、
        子育て世帯なら子育て移住と教育・子育て制度の2本を対で読むと、
        候補の絞り込みと制度比較が分かれます。医療は、通院全般なら
        医療アクセス、介護まで含むなら老後の医療体制が担当です。
      </p>

      {GUIDE_CATEGORIES.map((cat) => (
        <section key={cat}>
          <h2 style={h2}>{cat}</h2>
          {GUIDES.filter((g) => g.category === cat).map((g) => (
            <section key={g.href} style={card}>
              <h3
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  margin: "0 0 8px",
                  lineHeight: 1.5,
                }}
              >
                <Link prefetch={false} href={g.href} style={link}>
                  {g.title}
                </Link>
              </h3>
              <p style={{ ...p, marginBottom: 0 }}>{g.body}</p>
            </section>
          ))}
        </section>
      ))}

      <h2 style={h2}>あわせて使える道具</h2>
      <ul style={{ color: "#374151", paddingLeft: 22, lineHeight: 1.9 }}>
        <li>
          <Link prefetch={false} href="/compare" style={link}>
            自治体比較ツール
          </Link>
          : 候補が2つに絞れたら、人口・財政・医療などを並べて見比べられます。
        </li>
        <li>
          <Link prefetch={false} href="/tools/match" style={link}>
            街えらびマッチング
          </Link>
          : 重視する条件から街を探す簡易ツールです。
        </li>
        <li>
          <Link prefetch={false} href="/data" style={link}>
            CSVダウンロード
          </Link>
          : 全1,741市区町村のデータを自分の条件で絞り込めます。
          ガイドの絞り込み例は、条件を変えて再現できます。
        </li>
        <li>
          <Link prefetch={false} href="/guides/corrections" style={link}>
            訂正・活用報告と反映履歴
          </Link>
          : ガイドの誤り指摘と、実際に絞ってみた報告の受け付け窓口です。
        </li>
        <li>
          <Link prefetch={false} href="/data/indicators" style={link}>
            指標の定義一覧
          </Link>
          : 各指標の計算式・出典・読み方の注意点を確認できます。
        </li>
      </ul>
      <p style={p}>
        どのガイドでも、順位は自治体の評価ではありません。
        数値が低い分野はその街の伸びしろであり、条件に合うかどうかは
        読者ご自身の暮らし方や事業の前提で決まります。
      </p>
    </main>
  );
}
