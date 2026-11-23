import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CAYMAN_LAW_DETAILS, getCaymanLawDetail } from "@/data/cayman-law-details";
import CaymanLawDetailView from "@/components/cayman/CaymanLawDetailView";
import { getRadarByLaw, RADAR_LEVELS } from "@/data/regulatory-radar";

type Params = Promise<{ id: string }>;

export function generateStaticParams() {
  return CAYMAN_LAW_DETAILS.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const detail = getCaymanLawDetail(id);
  if (!detail) return { title: "法规不存在" };
  return {
    title: `${detail.nameZh} · 中英对照`,
    description: `${detail.nameEn} 条款级中英对照与术语标注（Fund Admin 学习用）`,
  };
}

/** 开曼核心法规 · 条款级中英对照详情页（SSG） */
export default async function CaymanLawDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const detail = getCaymanLawDetail(id);
  if (!detail) notFound();

  const relatedRadar = getRadarByLaw(id);

  return (
    <div className="space-y-4">
      <nav aria-label="面包屑" className="flex items-center gap-1.5 text-xs text-slate-400">
        <Link
          href="/search"
          className="rounded-md bg-white px-2 py-1 font-medium text-slate-500 ring-1 ring-slate-200 transition hover:text-[#0e2a5e] hover:ring-[#0e2a5e]/30"
        >
          知识检索
        </Link>
        <span aria-hidden>/</span>
        <Link
          href="/cayman-laws"
          className="rounded-md bg-white px-2 py-1 font-medium text-slate-500 ring-1 ring-slate-200 transition hover:text-[#0e2a5e] hover:ring-[#0e2a5e]/30"
        >
          开曼法规沿革
        </Link>
        <span aria-hidden>/</span>
        <span className="rounded-md bg-[#0e2a5e]/5 px-2 py-1 font-semibold text-[#0e2a5e]">
          中英对照
        </span>
      </nav>

      <CaymanLawDetailView detail={detail} />

      {relatedRadar.length > 0 && (
        <section className="rounded-2xl border border-orange-200 bg-orange-50/50 p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-orange-800">
            相关监管动态
            <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-semibold text-orange-700">
              {relatedRadar.length}
            </span>
          </h2>
          <ul className="mt-3 space-y-2">
            {relatedRadar.map(({ issue, item }) => {
              const cfg = RADAR_LEVELS[item.level];
              return (
                <li key={item.id}>
                  <Link
                    href={`/regulatory-radar/${issue.slug}`}
                    className="block rounded-xl border border-orange-100 bg-white px-3 py-2.5 transition hover:border-orange-300 hover:bg-orange-50/40"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-1.5 py-px text-[10px] font-bold ring-1 ${cfg.chip}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                        {cfg.label}
                      </span>
                      <span className="truncate text-sm font-semibold text-slate-700">{item.title}</span>
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-400">{issue.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
