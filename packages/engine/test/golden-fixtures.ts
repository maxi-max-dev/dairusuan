import { sourceHashOf } from "../sha256.ts";
import { ENGINE_VERSION, RULE_SET_VERSIONS, parseSpec, type CalcSpec } from "../schema.ts";

const BANNER = "工程回归样板 · 真实知乎原答待联网采编替换";
const SNAPSHOT = "2026-12-05";

type Span = CalcSpec["spans"][number];
type Input = CalcSpec["inputs"][number];
type Node = CalcSpec["nodes"][number];
type Bill = NonNullable<Input["bill"]>;

function wholeSpan(id: string, sourceId: string, paragraph: number, text: string): Span {
  return { id, sourceId, paragraph, start: 0, end: text.length, quote: text };
}

function bill(label: string, patchId: string | null = null, hideIfZero = false): Bill {
  return { label, patchId, hideIfZero };
}

function num(options: {
  id: string;
  label: string;
  rawText: string;
  rawUnit: string;
  canonicalUnit: string;
  displayUnit: string;
  factor: string;
  author: string | null;
  min: string;
  max: string;
  step: string;
  spanId: string | null;
  sourceKind?: Input["sourceKind"];
  rateBasis?: Input["rateBasis"];
  row?: Bill | null;
}): Input {
  return {
    id: options.id,
    label: options.label,
    type: "number",
    rawText: options.rawText,
    rawUnit: options.rawUnit,
    canonicalUnit: options.canonicalUnit,
    displayUnit: options.displayUnit,
    toCanonicalFactor: options.factor,
    authorValue: options.author,
    canonicalMin: options.min,
    canonicalMax: options.max,
    displayStep: options.step,
    required: true,
    sourceSpanId: options.spanId,
    sourceKind: options.sourceKind ?? "answer",
    rateBasis: options.rateBasis ?? null,
    bill: options.row ?? null,
  };
}

function ref(id: string) {
  return { ref: id };
}

function lit(value: string, unit: string) {
  return { const: value, unit };
}

function shell(options: {
  id: string;
  title: string;
  seatLabel: string;
  answer: string;
  comment: string;
  policy?: { id: string; url: string; author: string; text: string };
  inputs: Input[];
  nodes: Node[];
  patch: CalcSpec["patches"][number];
  examples: CalcSpec["examples"];
  axis: CalcSpec["axes"][number];
  metric: string;
  presentation: CalcSpec["presentation"];
}): CalcSpec {
  const answerSpan = wholeSpan("span-answer", "src-answer", 0, options.answer);
  const commentSpan = wholeSpan("span-comment", "src-comment", 0, options.comment);
  const spans = [answerSpan, commentSpan];
  const sources: CalcSpec["sources"] = [
    {
      id: "src-answer",
      kind: "answer",
      parentAnswerId: null,
      url: null,
      author: null,
      authorLabel: "工程回归样板（非真实答主，待采编替换）",
      snapshotDate: SNAPSHOT,
      paragraphs: [options.answer],
    },
    {
      id: "src-comment",
      kind: "comment",
      parentAnswerId: "src-answer",
      url: null,
      author: null,
      authorLabel: "工程回归样板评论（非真实评论，待采编替换）",
      snapshotDate: SNAPSHOT,
      paragraphs: [options.comment],
    },
  ];
  if (options.policy) {
    sources.push({
      id: options.policy.id,
      kind: "policy",
      parentAnswerId: null,
      url: options.policy.url,
      author: options.policy.author,
      authorLabel: options.policy.author,
      snapshotDate: SNAPSHOT,
      paragraphs: [options.policy.text],
    });
    spans.push(wholeSpan("span-policy", options.policy.id, 0, options.policy.text));
  }
  const spec = {
    version: "1" as const,
    engineVersion: ENGINE_VERSION,
    ruleSetVersions: { ...RULE_SET_VERSIONS },
    id: options.id,
    sourceHash: sourceHashOf({ answerText: options.answer, comments: [options.comment], answerUrl: "" }),
    origin: "curated" as const,
    title: options.title,
    seatLabel: options.seatLabel,
    sources,
    spans,
    inputs: options.inputs,
    nodes: options.nodes,
    patches: [options.patch],
    examples: options.examples,
    axes: [options.axis],
    metric: { nodeId: options.metric, positive: "A" as const },
    presentation: { ...options.presentation, banner: BANNER },
    softFactors: [] as CalcSpec["softFactors"],
    highlights: [
      { spanId: "span-answer", label: options.seatLabel, controlId: options.axis.inputId },
      { spanId: "span-comment", label: options.patch.label, controlId: options.patch.id },
    ],
  };
  return parseSpec(spec);
}

const evAnswer = "合成回归：电车 A 比油车 B 贵 3 万元，持有 5 年，每年 15000 公里。油耗 7 升/百公里、油价 8 元/升，电耗 15 度/百公里、电价 0.6 元/度。只比较购置与能源，保险未计入。持有期能源节省减去购置差为 5250 元。";
const evComment = "合成回归评论：若计入两车年保费差 1500 元/年，只对适用年份逐年记一次。";

const loanAnswer = "合成回归：本金 60 万元，剩余 120 期，名义年利率 3.6%，期初提前还款 10 万元，等额本息且期限不变、调低月供。比较 12 个月，替代税后有效年收益率 3%。月供约 5961.30 元降至 4967.75 元，期末净优势 624.36 元。";
const loanComment = "合成回归评论：期初另付提前还款手续费 1000 元，按 1% 乘以提前额，并计入期末机会成本。";

const bonusAnswer = "合成回归：全年一次性奖金 37000 元，扣除该笔奖金前的应纳税所得额 40000 元。单独计税相对并入综合所得少缴 210 元。比较口径只含这一笔适格奖金。";
const bonusComment = "合成回归评论：若补入此前未计入的专项附加扣除 20000 元，应纳税所得余额改为 20000 元。";
const bonusPolicy = "工程样例封存的规则说明：符合条件的居民个人全年一次性奖金可选择单独计税或并入当年综合所得，单独计税以奖金除以 12 定档后按整笔计税。见财政部 税务总局 2023 年第 30 号公告。";

const packAnswer = "合成回归：小套餐 A 月费 39 元含通用流量 10 GB，大套餐 B 月费 59 元含通用流量 20 GB。超出部分每 1 GB 按 5 元整包进位。本月通用流量 13 GB 时 A 为 54 元、B 为 59 元，A 少花 5 元。";
const packComment = "合成回归评论：A 的 10 GB 里有 5 GB 仅限定向、实际用不上，可用通用流量按 5 GB 计。";

const spanA = ["span-answer"];
const spanC = ["span-comment"];
const spanP = ["span-policy"];

export const evCase = shell({
  id: "seat-ev",
  title: "电车 A 比油车 B",
  seatLabel: "油电车",
  answer: evAnswer,
  comment: evComment,
  inputs: [
    num({ id: "priceGap", label: "购置差", rawText: "3", rawUnit: "万元", canonicalUnit: "CNY", displayUnit: "万元", factor: "10000", author: "30000", min: "0", max: "500000", step: "0.1", spanId: "span-answer", row: bill("电车多付的购置差") }),
    num({ id: "years", label: "持有年数", rawText: "5", rawUnit: "年", canonicalUnit: "year", displayUnit: "年", factor: "1", author: "5", min: "1", max: "30", step: "1", spanId: "span-answer" }),
    num({ id: "km", label: "年里程", rawText: "15000", rawUnit: "公里/年", canonicalUnit: "km/year", displayUnit: "公里/年", factor: "1", author: "15000", min: "0", max: "100000", step: "100", spanId: "span-answer" }),
    num({ id: "fuelUse", label: "油耗", rawText: "7", rawUnit: "升/百公里", canonicalUnit: "L/km", displayUnit: "升/百公里", factor: "0.01", author: "0.07", min: "0", max: "0.3", step: "0.1", spanId: "span-answer" }),
    num({ id: "fuelPrice", label: "油价", rawText: "8", rawUnit: "元/升", canonicalUnit: "CNY/L", displayUnit: "元/升", factor: "1", author: "8", min: "0", max: "30", step: "0.1", spanId: "span-answer" }),
    num({ id: "elecUse", label: "电耗", rawText: "15", rawUnit: "度/百公里", canonicalUnit: "kWh/km", displayUnit: "度/百公里", factor: "0.01", author: "0.15", min: "0", max: "0.5", step: "0.1", spanId: "span-answer" }),
    num({ id: "elecPrice", label: "电价", rawText: "0.6", rawUnit: "元/度", canonicalUnit: "CNY/kWh", displayUnit: "元/度", factor: "1", author: "0.6", min: "0", max: "5", step: "0.01", spanId: "span-answer" }),
    num({ id: "premium", label: "年保费差", rawText: "0", rawUnit: "元/年", canonicalUnit: "CNY/year", displayUnit: "元/年", factor: "1", author: "0", min: "0", max: "20000", step: "100", spanId: "span-comment", sourceKind: "comment", row: bill("年保费差", "patch-premium", true) }),
  ],
  nodes: [
    { id: "fuelPerKm", op: "mul", args: [ref("fuelUse"), ref("fuelPrice")], unit: "CNY/km", spanIds: spanA, bill: bill("油车每公里") },
    { id: "elecPerKm", op: "mul", args: [ref("elecUse"), ref("elecPrice")], unit: "CNY/km", spanIds: spanA, bill: bill("电车每公里") },
    { id: "savePerKm", op: "sub", args: [ref("fuelPerKm"), ref("elecPerKm")], unit: "CNY/km", spanIds: spanA, bill: null },
    { id: "annualSave", op: "mul", args: [ref("savePerKm"), ref("km")], unit: "CNY/year", spanIds: spanA, bill: bill("每年能源节省") },
    { id: "holdSave", op: "mul", args: [ref("annualSave"), ref("years")], unit: "CNY", spanIds: spanA, bill: bill("持有期能源节省") },
    { id: "premiumTotal", op: "mul", args: [ref("premium"), ref("years")], unit: "CNY", spanIds: spanC, bill: bill("持有期保费差", "patch-premium", true) },
    { id: "net", op: "sub", args: [ref("holdSave"), ref("priceGap"), ref("premiumTotal")], unit: "CNY", spanIds: spanA, bill: bill("电车少花") },
  ],
  patch: {
    id: "patch-premium",
    commentSpanId: "span-comment",
    answerId: "src-answer",
    label: "计入年保费差 1500 元",
    conflictGroup: "premium",
    defaultEnabled: false,
    effects: [{ kind: "set", inputId: "premium", value: "1500" }],
  },
  examples: [
    { id: "ev-base", targetNodeId: "net", expected: "5250", unit: "CNY", precision: "fen", spanId: "span-answer", label: "油电车基线净差", inputOverrides: {}, enabledPatchIds: [] },
    { id: "ev-patch", targetNodeId: "net", expected: "-2250", unit: "CNY", precision: "fen", spanId: "span-comment", label: "计入保费差后的净差", inputOverrides: {}, enabledPatchIds: ["patch-premium"] },
  ],
  axis: {
    id: "axis-km",
    inputId: "km",
    metricNodeId: "net",
    secondaryNodeId: null,
    secondaryLabel: null,
    canonicalMin: "0",
    canonicalMax: "40000",
    solverStep: "0.01",
    xLabel: "年里程（公里/年）",
    yLabel: "电车少花（元）",
  },
  metric: "net",
  presentation: {
    aName: "电车 A",
    bName: "油车 B",
    aWins: "电车少花",
    bWins: "油车少花",
    tie: "两边一样",
    advantageNoun: "少花",
    periodTemplate: "持有 {years} 年",
    formula: "持有年数 × 年里程 ×（油车每公里 − 电车每公里）− 购置差 − 保费差",
    banner: BANNER,
  },
});

const loanArgs = {
  months: ref("months"),
  nominalAnnual: ref("rate"),
  horizonMonths: ref("horizon"),
  effectiveAnnual: ref("yield"),
};

export const loanCase = shell({
  id: "seat-loan",
  title: "提前还 A 比留钱 B",
  seatLabel: "提前还贷",
  answer: loanAnswer,
  comment: loanComment,
  inputs: [
    num({ id: "principal", label: "本金", rawText: "60", rawUnit: "万元", canonicalUnit: "CNY", displayUnit: "万元", factor: "10000", author: "600000", min: "0", max: "5000000", step: "1", spanId: "span-answer", row: bill("贷款本金") }),
    num({ id: "months", label: "剩余期数", rawText: "120", rawUnit: "期", canonicalUnit: "month", displayUnit: "期", factor: "1", author: "120", min: "1", max: "480", step: "1", spanId: "span-answer" }),
    num({ id: "rate", label: "名义年利率", rawText: "3.6", rawUnit: "%名义年", canonicalUnit: "ratio_nominal_annual", displayUnit: "%", factor: "0.01", author: "0.036", min: "0", max: "0.2", step: "0.01", spanId: "span-answer", rateBasis: "nominal_annual" }),
    num({ id: "prepay", label: "提前还款额", rawText: "10", rawUnit: "万元", canonicalUnit: "CNY", displayUnit: "万元", factor: "10000", author: "100000", min: "0", max: "5000000", step: "1", spanId: "span-answer", row: bill("期初提前还款") }),
    num({ id: "horizon", label: "比较月数", rawText: "12", rawUnit: "月", canonicalUnit: "month", displayUnit: "月", factor: "1", author: "12", min: "1", max: "480", step: "1", spanId: "span-answer" }),
    num({ id: "yield", label: "替代税后有效年收益率", rawText: "3", rawUnit: "%有效年", canonicalUnit: "ratio_effective_annual", displayUnit: "%", factor: "0.01", author: "0.03", min: "0", max: "0.08", step: "0.01", spanId: "span-answer", rateBasis: "effective_annual" }),
    num({ id: "fee", label: "期初手续费", rawText: "0", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元", factor: "1", author: "0", min: "0", max: "100000", step: "100", spanId: "span-comment", sourceKind: "comment", row: bill("提前还款手续费", "patch-fee", true) }),
  ],
  nodes: [
    { id: "principalAfter", op: "sub", args: [ref("principal"), ref("prepay")], unit: "CNY", spanIds: spanA, bill: null },
    {
      id: "payBefore",
      op: "loanCashflow",
      version: "p0",
      output: "payment",
      principal: ref("principal"),
      prepay: lit("0", "CNY"),
      fee: lit("0", "CNY"),
      ...loanArgs,
      unit: "CNY/month",
      spanIds: spanA,
      bill: bill("不提前的月供"),
    },
    {
      id: "payAfter",
      op: "loanCashflow",
      version: "p0",
      output: "payment",
      principal: ref("principalAfter"),
      prepay: lit("0", "CNY"),
      fee: lit("0", "CNY"),
      ...loanArgs,
      unit: "CNY/month",
      spanIds: spanA,
      bill: bill("提前后的月供"),
    },
    {
      id: "advantage",
      op: "loanCashflow",
      version: "p0",
      output: "advantage",
      principal: ref("principal"),
      prepay: ref("prepay"),
      fee: ref("fee"),
      ...loanArgs,
      unit: "CNY",
      spanIds: spanA,
      bill: bill("提前还的净优势"),
    },
  ],
  patch: {
    id: "patch-fee",
    commentSpanId: "span-comment",
    answerId: "src-answer",
    label: "计入期初手续费 1000 元",
    conflictGroup: "fee",
    defaultEnabled: false,
    effects: [{ kind: "set", inputId: "fee", value: "1000" }],
  },
  examples: [
    { id: "loan-pay-before", targetNodeId: "payBefore", expected: "5961.30", unit: "CNY/month", precision: "fen", spanId: "span-answer", label: "原月供", inputOverrides: {}, enabledPatchIds: [] },
    { id: "loan-pay-after", targetNodeId: "payAfter", expected: "4967.75", unit: "CNY/month", precision: "fen", spanId: "span-answer", label: "提前后月供", inputOverrides: {}, enabledPatchIds: [] },
    { id: "loan-base", targetNodeId: "advantage", expected: "624.36", unit: "CNY", precision: "fen", spanId: "span-answer", label: "提前还净优势", inputOverrides: {}, enabledPatchIds: [] },
    { id: "loan-patch", targetNodeId: "advantage", expected: "-405.64", unit: "CNY", precision: "fen", spanId: "span-comment", label: "计入手续费后的净优势", inputOverrides: {}, enabledPatchIds: ["patch-fee"] },
  ],
  axis: {
    id: "axis-yield",
    inputId: "yield",
    metricNodeId: "advantage",
    secondaryNodeId: null,
    secondaryLabel: null,
    canonicalMin: "0",
    canonicalMax: "0.08",
    solverStep: "0.0001",
    xLabel: "替代税后有效年收益率",
    yLabel: "提前还净优势（元）",
  },
  metric: "advantage",
  presentation: {
    aName: "提前还 A",
    bName: "留钱理财 B",
    aWins: "提前还更值",
    bWins: "留钱更值",
    tie: "两边一样",
    advantageNoun: "净优势",
    periodTemplate: "比较 {horizon} 个月",
    formula: "剩余贷款余额差 + 月供节余终值 − 提前额终值 − 手续费终值",
    banner: BANNER,
  },
});

export const bonusCase = shell({
  id: "seat-bonus",
  title: "奖金单独计税 A 比并入 B",
  seatLabel: "年终奖",
  answer: bonusAnswer,
  comment: bonusComment,
  policy: {
    id: "src-policy",
    url: "https://fgk.chinatax.gov.cn/zcfgk/c102416/c5211524/content.html",
    author: "财政部 税务总局",
    text: bonusPolicy,
  },
  inputs: [
    num({ id: "bonus", label: "全年一次性奖金", rawText: "37000", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元", factor: "1", author: "37000", min: "0", max: "200000", step: "0.01", spanId: "span-answer", row: bill("奖金") }),
    num({ id: "base", label: "应纳税所得余额", rawText: "40000", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元", factor: "1", author: "40000", min: "0", max: "2000000", step: "100", spanId: "span-answer" }),
  ],
  nodes: [
    { id: "combinedBase", op: "add", args: [ref("base"), ref("bonus")], unit: "CNY", spanIds: spanA, bill: null },
    { id: "taxCombined", op: "cnIncomeTaxTable", version: "sat-2023-30", income: ref("combinedBase"), unit: "CNY", spanIds: spanP, bill: bill("并入后的综合税") },
    { id: "taxBase", op: "cnIncomeTaxTable", version: "sat-2023-30", income: ref("base"), unit: "CNY", spanIds: spanP, bill: bill("不含奖金的综合税") },
    { id: "taxBonus", op: "cnBonusTaxTable", version: "sat-2023-30", output: "tax", bonus: ref("bonus"), unit: "CNY", spanIds: spanP, bill: bill("单独计税税额") },
    { id: "netBonus", op: "cnBonusTaxTable", version: "sat-2023-30", output: "net", bonus: ref("bonus"), unit: "CNY", spanIds: spanP, bill: bill("单独计税到手") },
    { id: "incremental", op: "sub", args: [ref("taxCombined"), ref("taxBase")], unit: "CNY", spanIds: spanA, bill: bill("并入增加的税") },
    { id: "advantage", op: "sub", args: [ref("incremental"), ref("taxBonus")], unit: "CNY", spanIds: spanA, bill: bill("单独计税少缴") },
  ],
  patch: {
    id: "patch-deduction",
    commentSpanId: "span-comment",
    answerId: "src-answer",
    label: "补入专项附加扣除 20000 元",
    conflictGroup: "deduction",
    defaultEnabled: false,
    effects: [{ kind: "delta", inputId: "base", delta: "-20000" }],
  },
  examples: [
    { id: "bonus-base", targetNodeId: "advantage", expected: "210", unit: "CNY", precision: "fen", spanId: "span-answer", label: "单独计税少缴", inputOverrides: {}, enabledPatchIds: [] },
    { id: "bonus-patch", targetNodeId: "advantage", expected: "-910", unit: "CNY", precision: "fen", spanId: "span-comment", label: "补入扣除后的税差", inputOverrides: {}, enabledPatchIds: ["patch-deduction"] },
    { id: "bonus-cliff-at", targetNodeId: "netBonus", expected: "34920", unit: "CNY", precision: "fen", spanId: "span-policy", label: "36000 元奖金单独到手", inputOverrides: { bonus: "36000" }, enabledPatchIds: [] },
    { id: "bonus-cliff-after", targetNodeId: "netBonus", expected: "32610.01", unit: "CNY", precision: "fen", spanId: "span-policy", label: "36000.01 元奖金单独到手", inputOverrides: { bonus: "36000.01" }, enabledPatchIds: [] },
  ],
  axis: {
    id: "axis-bonus",
    inputId: "bonus",
    metricNodeId: "advantage",
    secondaryNodeId: "netBonus",
    secondaryLabel: "单独计税到手（元）",
    canonicalMin: "0",
    canonicalMax: "150000",
    solverStep: "8",
    xLabel: "全年一次性奖金（元）",
    yLabel: "单独计税少缴（元）",
  },
  metric: "advantage",
  presentation: {
    aName: "单独计税 A",
    bName: "并入综合 B",
    aWins: "单独计税更省",
    bWins: "并入综合更省",
    tie: "两边一样",
    advantageNoun: "少缴",
    periodTemplate: "同一纳税年度",
    formula: "并入增加的综合税 − 单独计税税额",
    banner: BANNER,
  },
});

export const packageCase = shell({
  id: "seat-package",
  title: "小套餐 A 比大套餐 B",
  seatLabel: "手机套餐",
  answer: packAnswer,
  comment: packComment,
  inputs: [
    num({ id: "feeA", label: "小套餐月费", rawText: "39", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元", factor: "1", author: "39", min: "0", max: "500", step: "1", spanId: "span-answer", row: bill("小套餐月费") }),
    num({ id: "includedA", label: "小套餐通用额度", rawText: "10", rawUnit: "GB", canonicalUnit: "GB", displayUnit: "GB", factor: "1", author: "10", min: "0", max: "200", step: "1", spanId: "span-answer" }),
    num({ id: "feeB", label: "大套餐月费", rawText: "59", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元", factor: "1", author: "59", min: "0", max: "500", step: "1", spanId: "span-answer", row: bill("大套餐月费") }),
    num({ id: "includedB", label: "大套餐通用额度", rawText: "20", rawUnit: "GB", canonicalUnit: "GB", displayUnit: "GB", factor: "1", author: "20", min: "0", max: "500", step: "1", spanId: "span-answer" }),
    num({ id: "usage", label: "月通用流量", rawText: "13", rawUnit: "GB", canonicalUnit: "GB", displayUnit: "GB/月", factor: "1", author: "13", min: "0", max: "30", step: "0.01", spanId: "span-answer" }),
    num({ id: "step", label: "进位步长", rawText: "1", rawUnit: "GB", canonicalUnit: "GB", displayUnit: "GB", factor: "1", author: "1", min: "0.01", max: "10", step: "1", spanId: "span-answer" }),
    num({ id: "price", label: "套外单价", rawText: "5", rawUnit: "元/GB", canonicalUnit: "CNY/GB", displayUnit: "元/GB", factor: "1", author: "5", min: "0", max: "50", step: "1", spanId: "span-answer" }),
  ],
  nodes: [
    { id: "costA", op: "tieredPackage", version: "v1", fee: ref("feeA"), included: ref("includedA"), usage: ref("usage"), step: ref("step"), price: ref("price"), unit: "CNY", spanIds: spanA, bill: bill("小套餐月账单") },
    { id: "costB", op: "tieredPackage", version: "v1", fee: ref("feeB"), included: ref("includedB"), usage: ref("usage"), step: ref("step"), price: ref("price"), unit: "CNY", spanIds: spanA, bill: bill("大套餐月账单") },
    { id: "net", op: "sub", args: [ref("costB"), ref("costA")], unit: "CNY", spanIds: spanA, bill: bill("小套餐少花") },
  ],
  patch: {
    id: "patch-directed",
    commentSpanId: "span-comment",
    answerId: "src-answer",
    label: "小套餐可用通用流量按 5 GB",
    conflictGroup: "directed",
    defaultEnabled: false,
    effects: [{ kind: "set", inputId: "includedA", value: "5" }],
  },
  examples: [
    { id: "pack-a", targetNodeId: "costA", expected: "54", unit: "CNY", precision: "fen", spanId: "span-answer", label: "小套餐月账单", inputOverrides: {}, enabledPatchIds: [] },
    { id: "pack-b", targetNodeId: "costB", expected: "59", unit: "CNY", precision: "fen", spanId: "span-answer", label: "大套餐月账单", inputOverrides: {}, enabledPatchIds: [] },
    { id: "pack-base", targetNodeId: "net", expected: "5", unit: "CNY", precision: "fen", spanId: "span-answer", label: "套餐净差", inputOverrides: {}, enabledPatchIds: [] },
    { id: "pack-patch", targetNodeId: "net", expected: "-20", unit: "CNY", precision: "fen", spanId: "span-comment", label: "去掉定向流量后的净差", inputOverrides: {}, enabledPatchIds: ["patch-directed"] },
  ],
  axis: {
    id: "axis-usage",
    inputId: "usage",
    metricNodeId: "net",
    secondaryNodeId: "costA",
    secondaryLabel: "小套餐月账单（元）",
    canonicalMin: "0",
    canonicalMax: "30",
    solverStep: "0.01",
    xLabel: "月通用流量（GB）",
    yLabel: "小套餐少花（元）",
  },
  metric: "net",
  presentation: {
    aName: "小套餐 A",
    bName: "大套餐 B",
    aWins: "小套餐少花",
    bWins: "大套餐少花",
    tie: "两边同价",
    advantageNoun: "少花",
    periodTemplate: "一个账期",
    formula: "大套餐月账单 − 小套餐月账单，超出额度按整包进位",
    banner: BANNER,
  },
});

export const GOLDEN_CASES = [evCase, loanCase, bonusCase, packageCase] as const;
