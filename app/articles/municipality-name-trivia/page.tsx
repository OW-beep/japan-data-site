import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import { getMunicipalities } from "@/lib/municipalities";
import ArticleLayout from "@/components/ArticleLayout";
import PersonalNote from "@/components/PersonalNote";
import JsonLd from "@/components/JsonLd";

export const metadata = {
  alternates: { canonical: "/articles/municipality-name-trivia" },
  // 検索語は「動物の名前がつく市」「生き物の漢字がつく市」。見出し語と表記をそろえる
  // GSC実績(2026-11-22分析): 3,152表示・7.88位でCTR 0.63%と極端に低い。
  // タイトルに具体的な市名(答えの実例)を入れ、説明文も「一覧化」を明記して検索意図に合わせた
  title: "動物の名前がつく市は34市・61自治体｜熊本市・鹿児島市など生き物の漢字がつく市区町村一覧",
  // 2026-12-08 CTR改善: GSC6か月で3,336表示・CTR 0.66%・7.8位と順位の割にクリックが弱いため、
  // 説明文を「実数先出し」に書き換えた(61自治体・市は34・最多の漢字は鹿で13・人口最大は練馬区)。
  // 数値は本文の動的集計(下の withAnimal 等)と一致させている
  description:
    "動物の漢字が入る自治体は全国1,741のうち61(市だけでは34市)。いちばん多い漢字は「鹿」の13自治体、人口最大は「馬」の練馬区(75.3万人)です。熊本市(熊)・鹿児島市(鹿)・鳥取市(鳥)など全61自治体を一覧化。日本一長い地名は7文字で、つくばみらい市など3市が並びます。",
};

function cityName(fullName: string) {
  const parts = fullName.split(" ");
  return parts.length > 1 ? parts[1] : parts[0];
}

const ANIMAL_KANJI = new Set(
  "犬猫牛馬鹿熊猿鳥鶴亀蛇竜虎兎羊豚鶏鴨鷹鯉鮭鯖蟹貝雉狐狸猪鷲鵜燕雀鳩烏".split("")
);

export default function Page() {
  const cities = getMunicipalities();

  const withAnimal = cities
    .map((c) => {
      const name = cityName(c.name);
      const hits = [...name].filter((ch) => ANIMAL_KANJI.has(ch));
      return { c, name, hits };
    })
    .filter((x) => x.hits.length > 0)
    .sort((a, b) => b.c.population - a.c.population);

  // 検索されているのは「動物の名前がつく市」。町村を除いた「市」だけの一覧も出す
  const withAnimalShi = withAnimal.filter((x) => x.name.endsWith("市"));

  const byLength = [...cities]
    .map((c) => ({ c, name: cityName(c.name) }))
    .sort((a, b) => b.name.length - a.name.length);

  const longest = byLength.slice(0, 8);
  const shortest = [...byLength].sort((a, b) => a.name.length - b.name.length);
  const shortestNames = shortest.filter((x) => x.name.length === shortest[0].name.length);

  const top10Animal = withAnimal.slice(0, 10);

  // 要点ボックス用: 最も多い動物の漢字と、その数(実データから数える)
  const kanjiCount = new Map<string, number>();
  for (const x of withAnimal) {
    for (const ch of x.hits) kanjiCount.set(ch, (kanjiCount.get(ch) ?? 0) + 1);
  }
  const topKanji = [...kanjiCount.entries()].sort((a, b) => b[1] - a[1])[0];
  const longestNames = byLength.filter((x) => x.name.length === longest[0].name.length);

  const faq = [
    {
      q: "動物の漢字が入った自治体はいくつありますか？",
      a: `全国${cities.length.toLocaleString()}市区町村のうち、${withAnimal.length}の自治体名に動物を表す漢字が含まれていました。最も人口が多いのは${withAnimal[0].name}(${withAnimal[0].c.population.toLocaleString()}人)です。`,
    },
    {
      q: "日本一長い地名の自治体はどこですか？",
      a: `${longest[0].name}(${longest[0].name.length}文字)です。ひらがなと漢字が混ざった、市町村合併によって生まれた新しい地名に長いものが目立ちます。`,
    },
    {
      q: "日本一短い地名の自治体はどこですか？",
      a: `${shortest[0].name.length}文字の自治体が複数あり、${shortestNames
        .slice(0, 5)
        .map((x) => x.name)
        .join("・")}などが該当します。`,
    },
  ];

  return (
    <ArticleLayout
      title="動物の名前を持つ自治体、日本一長い地名の街｜地名で見る日本の自治体"
      summary={`全国${cities.length.toLocaleString()}市区町村の名前を1文字ずつ調べると、動物の漢字が入った自治体が${withAnimal.length}見つかりました。日本一長い地名は「${longest[0].name}」(${longest[0].name.length}文字)。地名という切り口から、自治体のちょっとした物語を集めました。`}
      heroLabel="動物の名前を持つ自治体"
      heroValue={`${withAnimal.length}自治体`}
      rankingLink="/ranking/area"
      path="/articles/municipality-name-trivia"
      tags={["geography"]}
      publishedAt="2026-09-26"
      updatedAt="2026-12-08"
      top3={top10Animal.slice(0, 3).map((x, i) => ({
        rank: i + 1,
        name: x.c.name,
        value: x.hits.join("・"),
      }))}
    >
      <ArticleDataNote slug="municipality-name-trivia" />
      <div style={keyBox}>
        <h2 style={{ marginTop: 0 }}>この記事で分かること（要点）</h2>
        <ul style={ul}>
          <li>
            動物・生き物の漢字が入る自治体は<strong>{withAnimal.length}自治体</strong>で、
            「市」だけに絞ると<strong>{withAnimalShi.length}市</strong>。
            いちばん多い漢字は<strong>「{topKanji[0]}」の{topKanji[1]}自治体</strong>でした
          </li>
          <li>
            人口が最も多いのは<strong>{withAnimal[0].name}（{withAnimal[0].hits.join("・")}）</strong>で
            {withAnimal[0].c.population.toLocaleString()}人。
            {withAnimalShi[0].name}（{withAnimalShi[0].c.population.toLocaleString()}人）、
            {withAnimalShi[1].name}（{withAnimalShi[1].c.population.toLocaleString()}人）が続きます
          </li>
          <li>
            日本一長い地名は<strong>{longest[0].name.length}文字</strong>で、
            {longestNames.map((x) => x.name).join("・")}の{longestNames.length}市が並びます。
            逆に{cities.length.toLocaleString()}自治体の中に、1文字だけの地名はありませんでした
          </li>
        </ul>
        <p style={{ marginBottom: 0 }}>
          名前ではなく数字で自治体を見たい方は、
          <Link prefetch={false} href="/ranking/population" style={link}>人口ランキング</Link>
          ・
          <Link prefetch={false} href="/ranking/area" style={link}>面積ランキング</Link>
          ・
          <Link prefetch={false} href="/ranking/density" style={link}>人口密度ランキング</Link>
          もあわせてどうぞ。
        </p>
      </div>

      <div style={box}>
        <p style={lead}>
          自治体のランキングというと、人口や財政力といった数字の
          話ばかりになりがちですが、たまには少し違う切り口も。
          全国{cities.length.toLocaleString()}市区町村の「名前」そのものを1文字ずつ調べて
          みたところ、いくつか面白い発見がありました。
        </p>
      </div>

      <div style={box}>
        <h2>動物の名前がつく市は{withAnimalShi.length}市</h2>
        <p>
          生き物を表す漢字が名前に入っている「市」を、人口の多い順に並べました(町村は次の項目に含まれます)。
        </p>
        <p style={{ lineHeight: 2 }}>
          {withAnimalShi.map((x) => `${x.name}(${x.hits.join("・")})`).join("、")}
        </p>
      </div>

      <div style={box}>
        <h2>動物の名前を持つ自治体は{withAnimal.length}</h2>

        <p>
          市区町村名に動物を表す漢字が含まれる自治体を探したところ、
          {withAnimal.length}見つかりました。もっとも人口が多いのは
          {withAnimal[0].name}({withAnimal[0].c.population.toLocaleString()}
          人、「{withAnimal[0].hits.join("・")}」)で、県庁所在地級の
          都市にも動物の名前は少なくありません。
        </p>

        <ul style={ul}>
          {top10Animal.map((x) => (
            <li key={x.c.code} style={li}>
              <strong>{x.name}</strong>({x.hits.join("・")}) ── 人口
              {x.c.population.toLocaleString()}人
            </li>
          ))}
        </ul>

        <p>
          小さな自治体にも味わい深い名前があります。山形県
          {" "}
          {(() => {
            const sake = withAnimal.find((x) => x.name === "鮭川村");
            return sake ? `${sake.name}(人口${sake.c.population.toLocaleString()}人)` : "鮭川村";
          })()}
          は、村内を流れる鮭川に由来する村名で、実際に秋になると
          鮭が遡上します。愛知県蟹江町、北海道猿払村、高知県
          馬路村など、その土地の自然や産業を映した名前が数多く
          見つかりました。
        </p>

        <PersonalNote>
          動物の名前を持つ自治体の中には、福島県大熊町のように、
          2011年の東京電力福島第一原発事故により長期間避難指示が
          続いた自治体も含まれています。名前の由来をたどると、
          楽しい発見だけでなく、その土地が歩んできた歴史に
          触れることもあります。
        </PersonalNote>
      </div>

      <div style={box}>
        <h2>日本一長い地名は「{longest[0].name}」</h2>

        <p>
          文字数でもっとも長い自治体名は{longest[0].name}
          ({longest[0].name.length}文字)でした。上位には、平成の
          市町村合併で新しく生まれた自治体が目立ちます。
        </p>

        <ul style={ul}>
          {longest.map((x) => (
            <li key={x.c.code} style={li}>
              <strong>{x.name}</strong>({x.name.length}文字) ── {x.c.name}
            </li>
          ))}
        </ul>

        <p>
          {longest[0].name}は2006年に茨城県伊奈町・谷和原村が
          合併して誕生した自治体で、つくばエクスプレス沿線と
          「未来」への期待を込めて名付けられました。旧町村名を
          そのまま残さず、まったく新しい名前を選んだ点が特徴的
          です。
        </p>

        <p>
          反対にもっとも短い地名は{shortest[0].name.length}文字で、
          {shortestNames
            .slice(0, 8)
            .map((x) => x.name)
            .join("・")}
          など{shortestNames.length}の自治体が該当します。短い
          地名は、古くからある地名をそのまま引き継いでいる
          ケースが多いようです。
        </p>
      </div>

      <div style={box}>
        <h2>Q&amp;A：自治体の名前についてよくある質問</h2>

        {faq.map((item) => (
          <p key={item.q}>
            <strong>Q. {item.q}</strong>
            <br />
            A. {item.a}
          </p>
        ))}
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        }}
      />

            <div style={box}>
        <h2>「鹿」13自治体、練馬区75.3万人、鮭川村——名前が映す土地の自然と産業</h2>
        <p>生き物の漢字を含む自治体は全国1,741のうち61、市だけでは34市あります。最も多い漢字は「鹿」の13自治体で、人口最大は「馬」の練馬区75.3万人です。熊本市の熊、鹿児島市の鹿、鳥取市の鳥のように、県庁所在地級の都市にも動物の名前は少なくありません。名前の由来は地形や伝承にさかのぼることが多く、現在の産業や自然環境と直接結びつくとは限らない点が、この一覧の面白さでもあります。</p>
        <p>一方で、山形県鮭川村のように村名の由来がそのまま現在の姿に残る例もあります。鮭川村は村内を流れる鮭川に由来し、実際に秋になると鮭が遡上します。愛知県蟹江町、北海道猿払村、高知県馬路村など、小さな自治体の名前には、その土地の自然や産業を映したものが数多く見つかります。日本一長い地名が7文字で3市並ぶことも含め、名前は自治体の歴史を圧縮した記録だと言えます。</p>
        <p>名前の由来をたどると、動物の漢字が入っていても実際の動物とは関係のない地名も少なくありません。漢字の当て字や、古い地名の読みに漢字を当てはめた結果として生き物の字が残った場合もあります。熊本市や鹿児島市、鳥取市のように県庁所在地級の都市に動物の名前が多いのは、古くからの地名がそのまま都市名として引き継がれてきたためです。61自治体という数は、全国1,741市区町村のうちごく一部であり、名前の切り口は自治体の個性を知る入口として楽しむのが向いています。数字で自治体を見たい場合は人口・面積・人口密度のランキングとあわせてどうぞ。名前の印象と実際の規模や財政の姿が一致しないこと自体が、この一覧の面白さです。</p>
        <ol>
          <li>気になる自治体名の由来を、自治体公式サイトの歴史紹介で確認する</li>
          <li>同じ漢字を含む自治体同士で、人口や面積の規模差を比べる</li>
          <li>名前の印象だけで地域を判断せず、人口・財政などの数字もあわせて見る</li>
          <li>同じ名前の自治体が複数ある場合は、都道府県名まで含めて区別する</li>
        </ol>
        <p>市区町村名と人口の原典は総務省統計局の国勢調査など公的統計です。地名の由来については、各自治体の公式資料で確認するのが確実です。</p>
        <p>出典の確認先：<a href="https://www.stat.go.jp/data/kokusei/index.html" target="_blank" rel="noopener noreferrer" style={link}>総務省統計局「国勢調査」</a></p>
      </div>

<div style={box}>
        <h2>生き物の漢字がつく市は61を一言で言うと</h2>

        <p>
          自治体の名前は、その土地の自然・産業・歴史、そして
          時には合併という選択の跡を映す小さな記録です。人口や
          財政力のランキングだけでは見えてこない自治体の個性が、
          名前という切り口からも垣間見えます。
        </p>

        <p>
          <Link
            prefetch={false}
            href="/articles/duplicate-municipality-names"
            style={link}
          >
            同じ名前の自治体はいくつある？を見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/area-analysis" style={link}>
            面積ランキング分析を見る
          </Link>
        </p>

        <p>
          関連ランキング：
          <Link prefetch={false} href="/ranking/population" style={link}>
            人口ランキング
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/ranking/area" style={link}>
            面積ランキング
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/ranking/density" style={link}>
            人口密度ランキング
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/ranking/smallest-cities" style={link}>
            人口が少ない市ランキング
          </Link>
        </p>

        <p
          style={{
            fontSize: 13,
            color: "var(--muted, #6b7280)",
            marginTop: 16,
          }}
        >
          出典：本サイト集計(全国市区町村名一覧)。政令指定都市の区は
          独立した自治体ではないため対象外としています。
        </p>
      </div>
    </ArticleLayout>
  );
}

const box: React.CSSProperties = {
  background: "#fff",
  padding: 16,
  borderRadius: 12,
  border: "1px solid #e5e7eb",
  marginBottom: 20,
};

const keyBox: React.CSSProperties = {
  background: "#eff6ff",
  padding: 16,
  borderRadius: 12,
  border: "1px solid #bfdbfe",
  marginBottom: 20,
  lineHeight: 1.9,
};

const lead: React.CSSProperties = {
  fontSize: 16,
  color: "#374151",
  margin: 0,
};

const ul: React.CSSProperties = {
  lineHeight: 1.9,
  paddingLeft: 20,
};

const li: React.CSSProperties = {
  marginBottom: 6,
};

const link: React.CSSProperties = {
  color: "#2563eb",
  textDecoration: "underline",
};
