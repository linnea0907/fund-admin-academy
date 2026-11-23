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

/** 单条动态卡片（团队强相关 → 四级彩色；不强相关 → 整卡灰色） */
function ItemCard({ item }: { item: RadarItem }) {
  const cfg = RADAR_LEVELS[item.level];
  const relevant = Boolean(item.teamRelevant);
  const terms = (item.terms ?? [])
    .map((id) => ({ id, term: getTerm(id) }))
    .filter((x): x is { id: string; term: NonNullable<ReturnType<typeof getTerm>> } => Boolean(x.term));
  const laws = (item.laws ?? [])
    .map((id) => ({ id, detail: getCaymanLawDetail(id) }))
    .filter((x): x is { id: string; detail: NonNullable<ReturnType<typeof getCaymanLawDetail>> } =>
      Boolean(x.detail)
    );

  return (
    <article
      className={`rounded-xl border bg-white p-5 ring-1 ${
        relevant ? cfg.ring : "ring-slate-200 opacity-80"
      }`}
    >
      <div className="flex flex-wrap items-start gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${
            relevant ? cfg.chip : "bg-slate-100 text-slate-500 ring-slate-200"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${relevant ? cfg.dot : "bg-slate-400"}`} />
          {cfg.label}
        </span>
        <h3
          className={`flex-1 text-[15px] font-semibold leading-snug ${
            relevant ? "text-slate-800" : "text-slate-500"
          }`}
        >
          {item.title}
        </h3>
        {relevant && (
          <span className="shrink-0 rounded-md bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-300">
            团队强相关
          </span>
        )}
      </div>

      {item.deadline && (
        <p className="mt-3 flex items-center gap-2 text-sm">
          <span className="text-slate-400">截止 / 生效</span>
          <span
            className={`rounded-md px-2 py-1 font-mono text-[13px] font-semibold ${
              relevant ? "bg-slate-100 text-slate-800" : "bg-slate-50 text-slate-500"
            }`}
          >
            {item.deadline}
          </span>
        </p>
      )}

      {item.consequence && (
        <p
          className={`mt-3 rounded-lg px-4 py-2.5 text-sm leading-relaxed ring-1 ${
            relevant ? "bg-red-50 text-red-700 ring-red-200" : "bg-slate-50 text-slate-500 ring-slate-200"
          }`}
        >
          <b className="font-semibold">后果 / 风险：</b>
          {item.consequence}
        </p>
      )}

      <ul className="mt-3 space-y-2">
        {item.points.map((p, i) => (
          <li
            key={i}
            className={`flex items-start gap-2.5 text-sm leading-relaxed ${
              relevant ? "text-slate-700" : "text-slate-500"
            }`}
          >
            <span
              className={`mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full ${
                relevant ? "bg-slate-400" : "bg-slate-300"
              }`}
            />
            <span>{p}</span>
          </li>
        ))}
      </ul>

      {(terms.length > 0 || laws.length > 0) && (
        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-3">
          {terms.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">术语</span>
              {terms.map(({ id, term }) => (
                <TermLink key={id} termId={id}>
                  {term.term}
                </TermLink>
              ))}
            </div>
          )}
          {laws.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">法规</span>
              {laws.map(({ id, detail }) => (
                <Link
                  key={id}
                  href={`/cayman-laws/${id}`}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    relevant
                      ? "border-[#0e2a5e]/20 bg-[#0e2a5e]/5 text-[#0e2a5e] hover:bg-[#0e2a5e] hover:text-white"
                      : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100"
                  }`}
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
      <header className="rounded-2xl bg-gradient-to-br from-[#0e2a5e] to-[#173d7a] px-6 py-7 text-white sm:px-8 sm:py-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-50 ring-1 ring-white/15">
            {issue.slug}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-50 ring-1 ring-white/15">
            {issue.date}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">{issue.title}</h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-blue-100/90">{issue.summary}</p>
        <p className="mt-2 text-sm text-blue-200/70">来源：{issue.source}</p>
      </header>

      {/* 关键日期速查表 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-800">一页速查 · 关键日期总表</h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-3 font-semibold text-slate-600">优先级</th>
                <th className="px-4 py-3 font-semibold text-slate-600">事项</th>
                <th className="px-4 py-3 font-semibold text-slate-600">截止日期</th>
              </tr>
            </thead>
            <tbody>
              {issue.quickDates.map((q, i) => {
                const cfg = RADAR_LEVELS[q.level];
                return (
                  <tr key={i} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${cfg.chip}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">{q.item}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-800">{q.date}</td>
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
          <section key={l} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className={`h-2.5 w-2.5 rounded-full ${cfg.dot}`} />
              <h2 className="text-base font-bold text-slate-800">{cfg.zh}</h2>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                {items.length}
              </span>
            </div>
            <div className="mt-4 space-y-3.5">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        );
      })}

      <p className="pt-1 text-center text-xs text-slate-500">
        本清单由语音识别转录整理，仅供内部参考，不构成法律意见，具体以 CIMA / DITC / FRA 官方最新指引为准。
      </p>
    </div>
  );
}
