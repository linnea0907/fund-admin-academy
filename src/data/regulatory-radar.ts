/**
 * 监管动态 Regulatory Radar · 数据层
 *
 * 承载 Maples Group「The Regulatory 15/15」播客月度监管信息清单，
 * 按刊期归档。每条动态按重要程度分四级，与术语库 / 开曼法规双向关联，
 * 实现「时效监管情报 ↔ 静态知识体系」的互通。
 *
 * ⚠️ 内容口径：
 *  - 来源为 Maples Group「The Regulatory 15/15」播客（语音转录整理，内部参考）；
 *  - 不构成法律意见，具体以 CIMA / DITC / FRA 官方最新指引为准；
 *  - `terms` 关联 `src/data/glossary/*.ts` 的术语 id；`laws` 关联
 *    `src/data/cayman-law-details.ts` 的法规详情 id（由 check-glossary / 手动校验断链）。
 */

/** 重要程度分级（与清单口径一致：🔴硬性截止 → 🟠罚款风险 → 🟡整改 → 🟢背景） */
export type RadarLevel = "deadline" | "fine" | "remediation" | "background";

export type RadarItem = {
  /** 条目 id（刊期内唯一） */
  id: string;
  /** 重要程度 */
  level: RadarLevel;
  /** 标题（中文） */
  title: string;
  /** 截止 / 生效日期（可为「已生效」或一段说明，无则省略） */
  deadline?: string;
  /** 逾期后果 / 关键风险（硬性截止与罚款风险级必填） */
  consequence?: string;
  /** 内容要点（逐条） */
  points: string[];
  /** 团队强相关（Fund Admin / 合规 / KYC 团队），列表与详情高亮 */
  teamRelevant?: boolean;
  /** 关联术语 id */
  terms?: string[];
  /** 关联法规详情 id（cayman-law-details.ts） */
  laws?: string[];
};

export type RadarIssue = {
  /** 刊期 slug（URL 用，如 "2026-11"） */
  slug: string;
  /** 刊期标题 */
  title: string;
  /** 发布日期 */
  date: string;
  /** 来源 */
  source: string;
  /** 一句话概述 */
  summary: string;
  /** 关键日期速查表（列表/详情顶部用） */
  quickDates: { level: RadarLevel; item: string; date: string }[];
  /** 本期条目 */
  items: RadarItem[];
};

/** 分级显示配置（列表/详情共用；配色参照 PDF 原稿 🔴🟠🟡🟢 四级） */
export const RADAR_LEVELS: Record<
  RadarLevel,
  { label: string; zh: string; ring: string; chip: string; dot: string }
> = {
  deadline: {
    label: "硬性截止",
    zh: "最高优先级 · 硬性截止日期",
    ring: "ring-red-200",
    chip: "bg-red-100 text-red-700 ring-red-300",
    dot: "bg-red-500",
  },
  fine: {
    label: "罚款风险",
    zh: "高优先级 · 罚款风险 / 需主动自查",
    ring: "ring-orange-200",
    chip: "bg-orange-100 text-orange-700 ring-orange-300",
    dot: "bg-orange-500",
  },
  remediation: {
    label: "整改事项",
    zh: "中优先级 · 需纳入合规安排",
    ring: "ring-yellow-200",
    chip: "bg-yellow-100 text-yellow-700 ring-yellow-300",
    dot: "bg-yellow-500",
  },
  background: {
    label: "背景信息",
    zh: "背景信息 · 了解即可",
    ring: "ring-emerald-200",
    chip: "bg-emerald-100 text-emerald-700 ring-emerald-300",
    dot: "bg-emerald-500",
  },
};

export const REGULATORY_RADAR: RadarIssue[] = [
  {
    slug: "2026-11",
    title: "监管 15/15 · 2026 年 11 月刊",
    date: "2026-11-17",
    source: "Maples Group「The Regulatory 15/15」播客",
    summary:
      "本期 10 条监管动态按四级重要度排列：PPoC 任命、经济实质申报、董事注销为硬性截止；BOTA 罚款新规、CIMA 桌面审查为罚款风险。团队强相关项已高亮。",
    quickDates: [
      { level: "deadline", item: "任命开曼本地 PPoC", date: "2027-01-31" },
      { level: "deadline", item: "2026 年新 FI 的 CRS 注册", date: "2027-01-31" },
      { level: "deadline", item: "董事注销申请", date: "2026-12-31" },
      { level: "deadline", item: "经济实质申报表（ESR）", date: "2026-12-31" },
      { level: "fine", item: "收到桌面审查请求后提交文件", date: "5 个工作日内" },
      { level: "fine", item: "受益所有权罚款规则", date: "已生效（10-29 刊宪）" },
    ],
    items: [
      {
        id: "ppoc-appointment",
        level: "deadline",
        title: "任命开曼本地主要联系人（PPoC）",
        deadline: "2027-01-31",
        consequence:
          "逾期未在 DITC 门户更新 PPoC 信息的，可能被税务信息管理局（TIA，经 DITC 执行）跟进，面临行政罚款。",
        teamRelevant: true,
        points: [
          "所有开曼金融机构（FI）必须任命一名设在开曼群岛的 PPoC（此前可设在任何司法管辖区）。",
          "PPoC 可为自然人（须在开曼有实体地址）或法人（须在开曼注册/设立并保有实体地址，仅邮寄地址不满足）。",
          "立即确认是否已任命；未任命则尽快任命并通过 DITC 门户提交规定表格（变更后 30 日内更新）。",
          "2026 年新成为金融机构的实体，也须在 2027 年 1 月 31 日前完成 CRS 注册（豁免主体除外）。",
        ],
        terms: ["crs", "aeoi", "ffi", "crs-reporting"],
      },
      {
        id: "economic-substance-filing",
        level: "deadline",
        title: "经济实质（ES）申报",
        deadline: "2026-12-31",
        consequence:
          "财年截止 12 月 31 日的实体，经济实质申报表（ESR）截止临近（财年结束后 12 个月内）；2026 年 ESN 通知则须于 2027-01-31 前提交。",
        points: [
          "现在开始收集相关信息（ESR 须附财务报表 / 账簿）。",
          "确保负责人 / 次级用户有权访问 DITC 申报门户。",
          "避免 12 月最后一周仓促赶工。",
        ],
        terms: ["economic-substance", "cima"],
      },
      {
        id: "director-deregistration",
        level: "deadline",
        title: "董事注销申请",
        deadline: "2026-12-31",
        consequence: "逾期将产生 2027 年年费。",
        points: [
          "卸任的注册 / 持牌董事（DRLA 注册董事，通常为共同基金受规管董事）须提交注销申请，尽可能在 12 月 31 日前完成。",
          "私募基金（Private Funds）董事不受 DRLA 约束，无需注册。",
        ],
        terms: ["cima"],
      },
      {
        id: "bota-fines",
        level: "fine",
        title: "受益所有权透明行政罚款新规（BOTA 罚款规则）",
        deadline: "已生效（SL 47/2026，10-29 刊宪，无追溯效力）",
        consequence:
          "持续违规计时直到完全合规为止，部分修复不停表；初始罚款最高 5,000 元，持续性罚款每月最高 1,000 元，每项封顶 25,000 元。",
        teamRelevant: true,
        points: [
          "罚款标准（开曼元）：轻微违规 500–1,500；中度 1,500–3,000；严重 3,000–5,000。",
          "初始罚款最高 5,000 元，持续性罚款每月最高 1,000 元，每项封顶 25,000 元。",
          "早期解决可减免：Route A 限期整改与合作（最多减 25%）、Route B 早期说明（最多 20%）、Route C 认责与早期了结（最多 40%）。",
          "立即检查受益所有权信息是否充分、准确、及时；CSP 审查核实与监测安排的有效性。",
          "发现问题考虑自我报告（显著减轻罚款）。",
        ],
        terms: ["ubo", "cdd", "corporate-services-provider", "registered-agent"],
        laws: ["bot-act-2023"],
      },
      {
        id: "cima-desk-review",
        level: "fine",
        title: "CIMA 桌面审查（desk-based reviews）应对准备",
        deadline: "收到请求后 5 个工作日提交文件",
        consequence: "审查先聚焦业务风险评估；中高风险实体还可能面临现场检查。",
        teamRelevant: true,
        points: [
          "启动：2026 年 10 月中旬起，覆盖所有监管行业（不只基金）。",
          "准备经董事会批准的业务风险评估（基金层面）。",
          "备好审计频率的理由；备好监督、外包职能、服务提供商尽调证明。",
          "确保董事会报告涵盖内部审计结果和整改事项。",
          "明确谁收通知、谁负责收集报送文件。",
        ],
        terms: ["cima", "regulatory-reporting", "risk-based-approach", "auditor"],
      },
      {
        id: "cima-aml-sanctions-rules",
        level: "remediation",
        title: "CIMA AML / 制裁规则合规要点",
        teamRelevant: true,
        points: [
          "比例风险为本：合规计划可按规模 / 复杂度 / 风险缩放，但须记录依据。",
          "无行业豁免：所有 CIMA 注册行业在范围内（自保保险公司不在 AML 规则内，但仍受制裁规则约束）。",
          "无模板：CIMA 不提供风险评估 / 审计报告模板。",
          "审计频率：无统一截止日，跟随业务风险评估。",
          "内部审计报告需报送 CIMA；执法风险为本，缺陷不自动等同罚款。",
        ],
        terms: ["amlco", "sanctions", "financial-sanctions", "risk-based-approach", "auditor"],
        laws: ["aml-compliance-rule-2026"],
      },
      {
        id: "aml-live-portal-offline",
        level: "remediation",
        title: "AML Live 门户停运（SAR 提交方式变化）",
        teamRelevant: true,
        points: [
          "状态：2026 年 10 月 22 日起离线维护，用户数据安全，重开日期未定。",
          "SAR 改用规定表格 + 安全邮件提交至 FRA。",
          "MLRO / DMLRO 知晓此变更；不要延迟提交 SAR；保留提交和确认记录。",
        ],
        terms: ["mlro", "dmlro", "str"],
        laws: ["amlr-2023"],
      },
      {
        id: "terminating-entity-obligations",
        level: "remediation",
        title: "终止实体的义务",
        teamRelevant: true,
        points: [
          "AEOI：提交所有申报并在 DITC 门户注销实体。",
          "AML：最终分配前确保客户尽调（CDD）记录完整。",
          "经济实质：义务持续到清算 / 解散。",
          "CIMA 受监管实体（含共同 / 私募基金）：遵守所有注销义务。",
        ],
        terms: ["aeoi", "crs-reporting", "cdd", "economic-substance", "private-fund"],
      },
      {
        id: "fine-aggravating-mitigating",
        level: "background",
        title: "罚款规则的加重与减轻因素",
        points: [
          "加重：违规超两个月、两年内前科、无视通知、影响登记册、CSP 系统性失误、多项违规。",
          "减轻：两年干净记录、全力配合、系统性纠正、不可抗力、特殊困难、自我报告。",
          "同根源相关失误可合并为单一系统性违规。",
        ],
        terms: ["ubo", "corporate-services-provider"],
        laws: ["bot-act-2023"],
      },
      {
        id: "cima-upcoming-actions",
        level: "background",
        title: "CIMA 后续动作预告",
        points: [
          "内部结构调整，配置人力开展审查和审计。",
          "2027 年期间公布桌面审查预期数量。",
        ],
        terms: ["cima", "regulatory-reporting"],
      },
    ],
  },
];

/** 按 slug 取某期刊物 */
export function getRadarIssue(slug: string): RadarIssue | undefined {
  return REGULATORY_RADAR.find((i) => i.slug === slug);
}

/** 反向索引：法规详情 id → 关联的监管动态条目（法规详情页「相关监管动态」用） */
export function getRadarByLaw(lawId: string): { issue: RadarIssue; item: RadarItem }[] {
  const out: { issue: RadarIssue; item: RadarItem }[] = [];
  for (const issue of REGULATORY_RADAR) {
    for (const item of issue.items) {
      if (item.laws?.includes(lawId)) out.push({ issue, item });
    }
  }
  return out;
}

/** 反向索引：术语 id → 关联的监管动态条目（术语详情页「相关监管动态」用） */
export function getRadarByTerm(termId: string): { issue: RadarIssue; item: RadarItem }[] {
  const out: { issue: RadarIssue; item: RadarItem }[] = [];
  for (const issue of REGULATORY_RADAR) {
    for (const item of issue.items) {
      if (item.terms?.includes(termId)) out.push({ issue, item });
    }
  }
  return out;
}
