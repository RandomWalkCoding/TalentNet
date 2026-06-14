export const RISK_LEVEL_LABELS: Record<string, string> = {
  very_high: "极高",
  high: "高",
  medium: "中",
  low: "低",
  needs_review: "待核实"
};

export const RISK_LEVEL_CLASSES: Record<string, string> = {
  very_high: "bg-red-100 text-red-800 border-red-200",
  high: "bg-orange-100 text-orange-800 border-orange-200",
  medium: "bg-sky-100 text-sky-800 border-sky-200",
  low: "bg-slate-100 text-slate-700 border-slate-200",
  needs_review: "bg-amber-100 text-amber-800 border-amber-200"
};

export const SOURCE_LABELS: Record<string, string> = {
  linkedin_visible: "LinkedIn 可见页",
  maimai_visible: "脉脉可见页",
  arxiv: "arXiv",
  patent: "专利",
  company_site: "公司官网",
  job_site: "招聘网站",
  manual: "人工录入"
};
