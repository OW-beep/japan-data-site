"use client";

import { useEffect, useRef, useState } from "react";

import RakutenGiftsView from "@/components/RakutenGiftsView";
import type { RakutenItem } from "@/lib/rakuten";

/**
 * 自治体ページ用の楽天ブロック。ブロックの近くまでスクロールされたときに初めて
 * /api/city-gifts/[code] を呼んで表示する。
 *  ・ビルドで楽天APIを呼ばない(ビルド時間の短縮)
 *  ・ページを開いただけでは、画像や通信が増えない(表示の軽量化)
 * 取得に失敗した場合や商品がない場合は、何も表示しない。
 * 表示は3点までに制限する(v49。API側は最大5点返すが、自治体ページでは
 * 分析コンテンツが主役で、返礼品ブロックは最下部の補助導線にとどめる)。
 */
export default function LazyGifts({ code, heading }: { code: string; heading: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<RakutenItem[] | null>(null);
  const [title, setTitle] = useState(heading);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let done = false;
    const load = () => {
      if (done) return;
      done = true;
      fetch(`/api/city-gifts/${code}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j: { items?: RakutenItem[]; heading?: string } | null) => {
          if (j?.items && j.items.length > 0) {
            if (j.heading) setTitle(j.heading); // 都道府県単位で見つかったときは、見出しもそれに合わせて返ってくる
            setItems(j.items.slice(0, 3));
          }
        })
        .catch(() => {});
    };
    if (typeof IntersectionObserver === "undefined") {
      load();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [code]);

  return <div ref={ref}>{items && <RakutenGiftsView items={items} heading={title} />}</div>;
}
