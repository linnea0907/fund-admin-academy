import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  REGULATORY_RADAR,
  RADAR_LEVELS,
  getRadarIssue,
  type RadarItem,
  type RadarLevel,
} from "@/data/regulatory-radar";
import { getTerm } from "@/lib/glossary";
import { getCaymanLawDetail } from "@/data/cayman-law-details";
import TermLink from "@/components/glossary/TermLink";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return REGULATORY_RADAR.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const issue = getRadarIssue(slug);
  if (!issue) return { title: "刊期不存在" };
  return { title: issue.title, description: issue.summary };
}

const LEVEL_ORDER: RadarLevel[] = ["deadline", "fine", "remediation", "background"];

/** 单条动态卡片 */
function ItemCard({ item }: { item: RadarItem }) {
  const cfg = RADAR_LEVELS[item.level];
  const terms = (item.terms ?? [])
    .map((id) => ({ id, term: getTerm(id) }))
    .filter((x): x is { id: string; term: NonNullable<ReturnType<typeof getTerm>> } => Boolean(x.term));
  const laws = (item.laws ?? [])
    .map((id) => ({ id, detail: getCaymanLawDetail(id) }))
    .filter((x): x is { id: string; detail: NonNullable<ReturnType<typeof getCaymanLawDetail>> } =>
      Boolean(x.detail)
    );

  return (
    <article className={`rounded-xl border bg-white p-4 ring-1 ${cfg.ring}`}>
      <div className="flex flex-wrap items-start gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${cfg.chip}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
          {cfg.label}
        </span>
        <h3 className="flex-1 text-[13px] font-semibold leading-snug text-slate-800">{item.title}</h3>
        {item.teamRelevant && (
          <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">
            团队强相关
          </span>
        )}
      </div>

      {item.deadline && (
        <p className="mt-2 flex items-center gap-1.5 text-[12px]">
          <span className="text-slate-400">截止 / 生效</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
            {item.deadline}
          </span>
        </p>
      )}

      {item.consequence && (
        <p className="mt-2 rounded-lg bg-red-50/70 px-3 py-2 text-[12px] leading-relaxed text-red-700 ring-1 ring-red-100">
          <b className="font-semibold">后果 / 风险：</b>
          {item.consequence}
        </p>
      )}

      <ul className="mt-2.5 space-y-1.5">
        {item.points.map((p, i) => (
          <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-600">
            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-slate-300" />
            <span>{p}</span>
          </li>
        ))}
      </ul>

      {(terms.length > 0 || laws.length > 0) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
          {terms.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold text-slate-400">术语</span>
              {terms.map(({ id, term }) => (
                <TermLink key={id} termId={id}>
                  {term.term}
                </TermLink>
              ))}
            </div>
          )}
          {laws.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold text-slate-400">法规</span>
              {laws.map(({ id, detail }) => (
                <Link
                  key={id}
                  href={`/cayman-laws/${id}`}
                  className="rounded-full border border-[#0e2a5e]/20 bg-[#0e2a5e]/5 px-2.5 py-0.5 text-[11px] font-medium text-[#0e2a5e] transition hover:bg-[#0e2a5e] hover:text-white"
                >
                  {detail.nameZh}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

/** 监管动态 Regulatory Radar · 详情页（某期刊物） */
export default async function RegulatoryRadarIssuePage({ params }: { params: Params }) {
  const { slug } = await params;
  const issue = getRadarIssue(slug);
  if (!issue) notFound();

  return (
    <div className="space-y-5">
      {/* 面包屑 */}
      <nav aria-label="面包屑" className="flex items-center gap-1.5 text-xs text-slate-400">
        <Link
          href="/search"
          className="rounded-md bg-white px-2 py-1 font-medium text-slate-500 ring-1 ring-slate-200 transition hover:text-[#0e2a5e] hover:ring-[#0e2a5e]/30"
        >
          知识检索
        </Link>
        <span aria-hidden>/</span>
        <Link
          href="/regulatory-radar"
          className="rounded-md bg-white px-2 py-1 font-medium text-slate-500 ring-1 ring-slate-200 transition hover:text-[#0e2a5e] hover:ring-[#0e2a5e]/30"
        >
          监管动态
        </Link>
        <span aria-hidden>/</span>
        <span className="rounded-md bg-[#0e2a5e]/5 px-2 py-1 font-semibold text-[#0e2a5e]">{issue.slug}</span>
      </nav>

      {/* 头卡 */}
      <header className="rounded-2xl bg-gradient-to-br from-[#0e2a5e] to-[#173d7a] px-5 py-6 text-white sm:px-7 sm:py-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-50 ring-1 ring-white/15">
            {issue.slug}
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-50 ring-1 ring-white/15">
            {issue.date}
          </span>
        </div>
        <h1 className="mt-3 text-xl font-black tracking-tight sm:text-2xl">{issue.title}</h1>
        <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-blue-100/90">{issue.summary}</p>
        <p className="mt-2 text-[11px] text-blue-200/70">来源：{issue.source}</p>
      </header>

      {/* 关键日期速查表 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold text-slate-800">一页速查 · 关键日期总表</h2>
        <div className="mt-3 overflow-hidden rounded-xl border border-slate-100">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-3 py-2 font-semibold text-slate-500">优先级</th>
                <th className="px-3 py-2 font-semibold text-slate-500">事项</th>
                <th className="px-3 py-2 font-semibold text-slate-500">截止日期</th>
              </tr>
            </thead>
            <tbody>
              {issue.quickDates.map((q, i) => {
                const cfg = RADAR_LEVELS[q.level];
                return (
                  <tr key={i} className="border-b border-slate-50 last:border-0">
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${cfg.chip}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-slate-700">{q.item}</td>
                    <td className="px-3 py-2 font-mono font-semibold text-slate-700">{q.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 按等级分组 */}
      {LEVEL_ORDER.map((l) => {
        const cfg = RADAR_LEVELS[l];
        const items = issue.items.filter((it) => it.level === l);
        if (items.length === 0) return null;
        return (
          <section key={l} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
              <h2 className="text-sm font-bold text-slate-800">{cfg.zh}</h2>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                {items.length}
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        );
      })}

      <p className="pt-1 text-center text-[11px] text-slate-400">
        本清单由语音识别转录整理，仅供内部参考，不构成法律意见，具体以 CIMA / DITC / FRA 官方最新指引为准。
      </p>
    </div>
  );
}
