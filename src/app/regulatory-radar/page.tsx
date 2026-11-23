import type { Metadata } from "next";
import Link from "next/link";
import { REGULATORY_RADAR, RADAR_LEVELS, type RadarLevel } from "@/data/regulatory-radar";

export const metadata: Metadata = {
  title: "监管动态",
  description:
    "Regulatory Radar：Maples「Regulatory 15/15」月度监管信息清单，按重要等级（硬性截止 / 罚款风险 / 整改 / 背景）归档，含关键日期速查与团队强相关高亮。",
};

const LEVEL_ORDER: RadarLevel[] = ["deadline", "fine", "remediation", "background"];

/** 统计某期刊物各等级条目数 */
function levelCounts(issueSlug: string) {
  const issue = REGULATORY_RADAR.find((i) => i.slug === issueSlug)!;
  const m = new Map<RadarLevel, number>();
  for (const l of LEVEL_ORDER) {
    m.set(l, issue.items.filter((it) => it.level === l).length);
  }
  return m;
}

/** 监管动态 Regulatory Radar · 列表页（按刊期倒序） */
export default function RegulatoryRadarPage() {
  return (
    <div className="space-y-4">
      {/* 面包屑 */}
      <nav aria-label="面包屑" className="flex items-center gap-1.5 text-xs text-slate-400">
        <Link
          href="/search"
          className="rounded-md bg-white px-2 py-1 font-medium text-slate-500 ring-1 ring-slate-200 transition hover:text-[#0e2a5e] hover:ring-[#0e2a5e]/30"
        >
          知识检索
        </Link>
        <span aria-hidden>/</span>
        <span className="rounded-md bg-[#0e2a5e]/5 px-2 py-1 font-semibold text-[#0e2a5e]">监管动态</span>
      </nav>

      {/* Hero */}
      <header className="rounded-2xl bg-gradient-to-br from-[#0e2a5e] to-[#173d7a] px-5 py-6 text-white sm:px-7 sm:py-7">
        <p className="text-[11px] font-bold tracking-widest text-amber-300">REGULATORY RADAR</p>
        <h1 className="mt-2 text-xl font-black tracking-tight sm:text-2xl">监管动态 · 月度信息清单</h1>
        <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-blue-100/90">
          收录 Maples「Regulatory 15/15」月度监管简报，按重要等级分为四级——🔴 硬性截止 →
          🟠 罚款风险 → 🟡 整改事项 → 🟢 背景。暖黄高亮为团队强相关项，文末附关键日期速查表。
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {LEVEL_ORDER.map((l) => {
            const cfg = RADAR_LEVELS[l];
            return (
              <span
                key={l}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11.5px] font-semibold text-blue-50 ring-1 ring-white/15"
              >
                <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                {cfg.label}
              </span>
            );
          })}
        </div>
      </header>

      {/* 刊期列表 */}
      <div className="space-y-3">
        {REGULATORY_RADAR.map((issue) => {
          const counts = levelCounts(issue.slug);
          const teamCount = issue.items.filter((it) => it.teamRelevant).length;
          return (
            <Link
              key={issue.slug}
              href={`/regulatory-radar/${issue.slug}`}
              className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#0e2a5e]/30 hover:shadow"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#0e2a5e] px-2 py-0.5 text-[11px] font-bold text-white">
                  {issue.slug}
                </span>
                <h2 className="text-sm font-bold text-slate-800">{issue.title}</h2>
                <span className="ml-auto text-[11px] text-slate-400">{issue.date}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">{issue.summary}</p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {LEVEL_ORDER.map((l) => {
                  const n = counts.get(l) ?? 0;
                  if (n === 0) return null;
                  const cfg = RADAR_LEVELS[l];
                  return (
                    <span
                      key={l}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${cfg.chip}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                      {cfg.label} {n}
                    </span>
                  );
                })}
                {teamCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                    团队强相关 {teamCount}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <p className="pt-1 text-center text-[11px] text-slate-400">
        内容源自 Maples「The Regulatory 15/15」播客（语音转录整理，内部参考），不构成法律意见，以
        CIMA / DITC / FRA 官方最新指引为准。
      </p>
    </div>
  );
}
