import Link from "next/link";

import {
  getLifeExpectancyByCode,
  getLifeExpectancyNational,
  getLifeExpectancyRank,
} from "@/lib/lifeExpectancy";
import { getPopulation2025 } from "@/lib/population2025";

/**
 * 「平均寿命」ブロック(v38で追加)。厚生労働省「令和2年市区町村別
 * 生命表」の値を、その自治体固有の順位・全国値との差つきで出す。
 * 厚労省の対象外の9町村など、値がない自治体では何も表示しない。
 * 政令指定都市の市全体のページでは市全体の値を出し、順位は付けない
 * (ランキングの母数は区を含む1,887市区町村のため)。
 */
export default function CityLifeExpectancy({ code }: { code: string }) {
  const unit = getLifeExpectancyByCode(code);
  if (!unit) return null;

  const national = getLifeExpectancyNational();
  const rankF = getLifeExpectancyRank(code, "female");
  const rankM = getLifeExpectancyRank(code, "male");
  const diffF = unit.female - national.female;
  const diffM = unit.male - national.male;
  const diffText = (d: number) =>
    Math.abs(d) < 0.05
      ? "全国の参考値とほぼ同じです"
      : `全国の参考値より${Math.abs(d).toFixed(1)}年${d > 0 ? "長く" : "短く"}なっています`;

  const short = unit.name.split(" ").slice(1).join(" ") || unit.name;
  const population2025 = getPopulation2025(code);

  return (
    <section style={card} aria-label="平均寿命">
      <h2 style={h2}>{short}の平均寿命</h2>
      <p style={p}>
        厚生労働省「令和2年市区町村別生命表」では、{unit.name}の平均寿命は
        女性{unit.female.toFixed(1)}歳・男性{unit.male.toFixed(1)}歳です。
        女性は{diffText(diffF)}。男性は{diffText(diffM)}。
        {rankF && rankM && (
          <>
            全国{rankF.total.toLocaleString()}市区町村(政令指定都市の区を
            含む)の中では、女性が{rankF.rank.toLocaleString()}位、
            男性が{rankM.rank.toLocaleString()}位です。
          </>
        )}
        {unit.isCityTotal && (
          <>
            これは市全体の値です。区ごとの値は
            平均寿命ランキングで確認できます。
          </>
        )}
      </p>
      <p style={p}>
        気になる街と平均寿命を並べて見たいときは、
        <Link href={`/compare?a=${code}`} style={linkStyle}>
          比較ツール
        </Link>
        で、平均寿命を含む18項目を横並びに比較できます。
      </p>
      {population2025 != null && population2025 < 5000 && (
        <p style={note}>
          ※人口が少ない自治体では、死亡数の年ごとの変動で平均寿命や順位が動きやすく
          なります。厚生労働省は小規模自治体の死亡率を安定させるためベイズ推定を用いて
          いますが、それでも細かな順位の差に意味を持たせすぎない読み方が必要です。
          同じ平均寿命の自治体は同順位で表示しています。
        </p>
      )}
      <p style={note}>
        平均寿命は0歳の平均余命で、令和元年〜3年の死亡状況から算出された
        統計値です。都道府県・全国の値は市区町村との比較のための参考値で、
        算出方法が都道府県別生命表とは異なります。詳しくは
        <Link href="/ranking/life-expectancy" style={linkStyle}>
          全国市区町村 平均寿命ランキング
        </Link>
        をご覧ください。
      </p>
    </section>
  );
}

const card: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: 12,
  padding: 20,
  marginTop: 24,
};

const h2: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 700,
  margin: "0 0 12px",
};

const p: React.CSSProperties = { lineHeight: 1.9, margin: 0 };

const note: React.CSSProperties = {
  lineHeight: 1.8,
  margin: "10px 0 0",
  fontSize: 13,
  color: "#6b7280",
};

const linkStyle: React.CSSProperties = { color: "#2563eb" };
