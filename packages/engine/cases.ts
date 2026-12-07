import curatedJson from "../../data/curated-sources.json" with { type: "json" };
import { sourceHashOf } from "./sha256.ts";
import { ENGINE_VERSION, RULE_SET_VERSIONS, parseSpec, type CalcSpec } from "./schema.ts";

const BANNER = "已核真知乎原答 · 拖动滑块代入你的条件";

type Span = CalcSpec["spans"][number];
type Input = CalcSpec["inputs"][number];
type Node = CalcSpec["nodes"][number];
type Source = CalcSpec["sources"][number];
type Bill = NonNullable<Input["bill"]>;

type Curated = {
  seatId: string;
  title: string;
  permanentUrl: string;
  author: string;
  snapshotDate: string;
  paragraphs: string[];
  authorStatedNumbers: string[];
  publicComments: { author: string; text: string }[];
};

const curated = Object.fromEntries((curatedJson as Curated[]).map((item) => [item.seatId, item]));

function seat(id: string): Curated {
  const found = curated[id];
  if (!found) throw new Error(`采编缺席位 ${id}`);
  return found;
}

function proseOf(item: Curated): string[] {
  return [...item.paragraphs, ...item.authorStatedNumbers];
}

function commentOf(item: Curated, author: string): string {
  const found = item.publicComments.find((comment) => comment.author === author);
  if (!found) throw new Error(`采编缺评论 ${item.seatId} / ${author}`);
  return found.text;
}

function cut(id: string, sourceId: string, paragraphs: readonly string[], quote: string): Span {
  for (let paragraph = 0; paragraph < paragraphs.length; paragraph += 1) {
    const start = paragraphs[paragraph].indexOf(quote);
    if (start >= 0) return { id, sourceId, paragraph, start, end: start + quote.length, quote };
  }
  throw new Error(`引文不在原文中 ${id}：${quote}`);
}

function whole(id: string, sourceId: string, quote: string): Span {
  return { id, sourceId, paragraph: 0, start: 0, end: quote.length, quote };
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

function answerSource(item: Curated, paragraphs: string[]): Source {
  return {
    id: "src-answer",
    kind: "answer",
    parentAnswerId: null,
    url: item.permanentUrl,
    author: item.author,
    authorLabel: item.author,
    snapshotDate: item.snapshotDate,
    paragraphs,
  };
}

function commentSource(id: string, item: Curated, author: string, text: string): Source {
  return {
    id,
    kind: "comment",
    parentAnswerId: "src-answer",
    url: null,
    author,
    authorLabel: author,
    snapshotDate: item.snapshotDate,
    paragraphs: [text],
  };
}

function finish(spec: Omit<CalcSpec, never>): CalcSpec {
  return parseSpec(spec);
}

const carItem = seat("car");
const carParagraphs = proseOf(carItem);
const bottleText = commentOf(carItem, "淡淡的瓶子");
const greatText = commentOf(carItem, "GreatCJ");
const carMileage = carItem.paragraphs[3];
const spanCarKm = cut("span-car-km", "src-answer", carParagraphs, carMileage);
const spanCarEnergy = cut("span-car-energy", "src-answer", carParagraphs, "从上表可以看出八年，只考虑买车用车的固定成本和最后残值的固定成本，电动车还贵26100元，那电车靠什么追？靠每公里能耗。15万现在大概可以买个中型SUV，按照油车8个油、92号8块7，一公里0.7元；电车百公里15度、按家充加部分外面充的混合电价8毛算，一公里 0.12元。每公里差 0.58元。");
const spanCarBreak = cut("span-car-break", "src-answer", carParagraphs, "26100元的差距除以每公里 5毛8，大约45000 公里，分摊到8年就是每年5625 公里，这就是那个分界点。");
const spanBottle = whole("span-bottle", "src-bottle", bottleText);
const spanGreat = whole("span-great", "src-great", greatText);

export const carCase = finish({
  version: "1",
  engineVersion: ENGINE_VERSION,
  ruleSetVersions: { ...RULE_SET_VERSIONS },
  id: "car",
  sourceHash: sourceHashOf({ answerText: carParagraphs.join("\n"), comments: [bottleText, greatText], answerUrl: carItem.permanentUrl }),
  origin: "curated",
  title: carItem.title,
  seatLabel: "油电车",
  sources: [
    answerSource(carItem, carParagraphs),
    commentSource("src-bottle", carItem, "淡淡的瓶子", bottleText),
    commentSource("src-great", carItem, "GreatCJ", greatText),
  ],
  spans: [spanCarKm, spanCarEnergy, spanCarBreak, spanBottle, spanGreat],
  inputs: [
    num({ id: "fixedGap", label: "固定成本差", rawText: "26100", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元", factor: "1", author: "26100", min: "0", max: "400000", step: "100", spanId: "span-car-energy", row: bill("电车多出的固定成本") }),
    num({ id: "years", label: "持有年数", rawText: "8", rawUnit: "年", canonicalUnit: "year", displayUnit: "年", factor: "1", author: "8", min: "1", max: "30", step: "1", spanId: "span-car-break" }),
    num({ id: "km", label: "年里程", rawText: "5000", rawUnit: "公里/年", canonicalUnit: "km/year", displayUnit: "公里/年", factor: "1", author: "5000", min: "0", max: "100000", step: "100", spanId: "span-car-km" }),
    num({ id: "fuelPerKm", label: "油车每公里", rawText: "0.7", rawUnit: "元/公里", canonicalUnit: "CNY/km", displayUnit: "元/公里", factor: "1", author: "0.7", min: "0", max: "5", step: "0.01", spanId: "span-car-energy", row: bill("油车每公里") }),
    num({ id: "elecPerKm", label: "电车每公里", rawText: "0.12", rawUnit: "元/公里", canonicalUnit: "CNY/km", displayUnit: "元/公里", factor: "1", author: "0.12", min: "0", max: "5", step: "0.01", spanId: "span-car-energy", row: bill("电车每公里") }),
  ],
  nodes: [
    { id: "savePerKm", op: "sub", args: [ref("fuelPerKm"), ref("elecPerKm")], unit: "CNY/km", spanIds: ["span-car-energy"], bill: bill("每公里少花") },
    { id: "annualSave", op: "mul", args: [ref("savePerKm"), ref("km")], unit: "CNY/year", spanIds: ["span-car-energy"], bill: bill("每年能源节省") },
    { id: "holdSave", op: "mul", args: [ref("annualSave"), ref("years")], unit: "CNY", spanIds: ["span-car-break"], bill: bill("持有期能源节省") },
    { id: "net", op: "sub", args: [ref("holdSave"), ref("fixedGap")], unit: "CNY", spanIds: ["span-car-km"], bill: bill("电车少花") },
  ] satisfies Node[],
  patches: [
    {
      id: "patch-residual",
      commentSpanId: "span-bottle",
      answerId: "src-answer",
      label: "按评论，油车 8 年残值按 4 万而不是作者的 4.5 万",
      conflictGroup: "residual",
      defaultEnabled: false,
      effects: [{ kind: "delta", inputId: "fixedGap", delta: "-5000" }],
    },
    {
      id: "patch-premium",
      commentSpanId: "span-great",
      answerId: "src-answer",
      label: "按评论第三年实付保费 4600 元，替换作者的 4500 元×8 年",
      conflictGroup: "premium",
      defaultEnabled: false,
      effects: [{ kind: "delta", inputId: "fixedGap", delta: "800" }],
    },
  ],
  examples: [
    { id: "car-per-km", targetNodeId: "savePerKm", expected: "0.58", unit: "CNY/km", precision: "fen", spanId: "span-car-energy", label: "每公里差", inputOverrides: {}, enabledPatchIds: [] },
    { id: "car-5k", targetNodeId: "net", expected: "-2900", unit: "CNY", precision: "fen", spanId: "span-car-km", label: "一年 5000 公里时电车少花", inputOverrides: {}, enabledPatchIds: [] },
    { id: "car-10k", targetNodeId: "net", expected: "20300", unit: "CNY", precision: "fen", spanId: "span-car-km", label: "一年 1 万公里时电车少花", inputOverrides: { km: "10000" }, enabledPatchIds: [] },
    { id: "car-20k", targetNodeId: "net", expected: "66700", unit: "CNY", precision: "fen", spanId: "span-car-km", label: "一年 2 万公里时电车少花", inputOverrides: { km: "20000" }, enabledPatchIds: [] },
    { id: "car-30k", targetNodeId: "net", expected: "113100", unit: "CNY", precision: "fen", spanId: "span-car-km", label: "一年 3 万公里时电车少花", inputOverrides: { km: "30000" }, enabledPatchIds: [] },
  ],
  axes: [{
    id: "axis-km",
    inputId: "km",
    metricNodeId: "net",
    secondaryNodeId: null,
    secondaryLabel: null,
    canonicalMin: "0",
    canonicalMax: "30000",
    solverStep: "1",
    xLabel: "年里程（公里/年）",
    yLabel: "电车少花（元）",
  }],
  metric: { nodeId: "net", positive: "A" },
  presentation: {
    aName: "电车",
    bName: "油车",
    aWins: "电车少花",
    bWins: "油车少花",
    tie: "两边一样",
    advantageNoun: "少花",
    periodTemplate: "持有 {years} 年",
    formula: "持有年数 × 年里程 ×（油车每公里 − 电车每公里）− 固定成本差",
    banner: BANNER,
  },
  softFactors: [],
  highlights: [
    { spanId: "span-car-km", label: "年里程", controlId: "km" },
    { spanId: "span-bottle", label: "油车残值", controlId: "patch-residual" },
    { spanId: "span-great", label: "电车保费", controlId: "patch-premium" },
  ],
});

const loanItem = seat("loan");
const loanParagraphs = proseOf(loanItem);
const huoyanText = commentOf(loanItem, "火炎焱燚");
const observerText = commentOf(loanItem, "观察者");
const spanLoan = cut("span-loan", "src-answer", loanParagraphs, loanItem.paragraphs[0]);
const spanLoanYield = cut("span-loan-yield", "src-answer", loanParagraphs, "现在钱也不好赚，理财收益还低");
const spanLoanTerm = cut("span-loan-term", "src-answer", loanParagraphs, "保持月供2700左右，贷款年限大幅缩短，节省的利息就不止上面的5万多了，而是12.2万左右，贷款年限也由28年缩短到21年");
const spanHuoyan = whole("span-huoyan", "src-huoyan", huoyanText);
const spanObserver = whole("span-observer", "src-observer", observerText);
const loanRateArgs = {
  months: ref("months"),
  nominalAnnual: ref("rate"),
  horizonMonths: ref("horizon"),
  effectiveAnnual: ref("yield"),
};

export const loanCase = finish({
  version: "1",
  engineVersion: ENGINE_VERSION,
  ruleSetVersions: { ...RULE_SET_VERSIONS },
  id: "loan",
  sourceHash: sourceHashOf({ answerText: loanParagraphs.join("\n"), comments: [huoyanText, observerText], answerUrl: loanItem.permanentUrl }),
  origin: "curated",
  title: loanItem.title,
  seatLabel: "提前还贷",
  sources: [
    answerSource(loanItem, loanParagraphs),
    commentSource("src-huoyan", loanItem, "火炎焱燚", huoyanText),
    commentSource("src-observer", loanItem, "观察者", observerText),
  ],
  spans: [spanLoan, spanLoanYield, spanLoanTerm, spanHuoyan, spanObserver],
  inputs: [
    num({ id: "principal", label: "贷款本金", rawText: "60", rawUnit: "万元", canonicalUnit: "CNY", displayUnit: "万元", factor: "10000", author: "600000", min: "0", max: "5000000", step: "1", spanId: "span-loan", row: bill("贷款本金") }),
    num({ id: "months", label: "贷款期数", rawText: "336", rawUnit: "期", canonicalUnit: "month", displayUnit: "期", factor: "1", author: "336", min: "1", max: "480", step: "1", spanId: "span-loan" }),
    num({ id: "rate", label: "名义年利率", rawText: "3.2", rawUnit: "%名义年", canonicalUnit: "ratio_nominal_annual", displayUnit: "%", factor: "0.01", author: "0.032", min: "0", max: "0.2", step: "0.01", spanId: "span-loan", rateBasis: "nominal_annual" }),
    num({ id: "prepay", label: "提前还款额", rawText: "10", rawUnit: "万元", canonicalUnit: "CNY", displayUnit: "万元", factor: "10000", author: "100000", min: "0", max: "5000000", step: "1", spanId: "span-loan", row: bill("期初提前还款") }),
    num({ id: "horizon", label: "比较月数", rawText: "336", rawUnit: "月", canonicalUnit: "month", displayUnit: "月", factor: "1", author: "336", min: "1", max: "480", step: "1", spanId: "span-loan" }),
    num({ id: "yield", label: "替代税后有效年收益率", rawText: "0", rawUnit: "%有效年", canonicalUnit: "ratio_effective_annual", displayUnit: "%", factor: "0.01", author: "0", min: "0", max: "0.08", step: "0.01", spanId: "span-loan-yield", rateBasis: "effective_annual" }),
  ],
  nodes: [
    { id: "principalAfter", op: "sub", args: [ref("principal"), ref("prepay")], unit: "CNY", spanIds: ["span-loan"], bill: null },
    {
      id: "payBefore",
      op: "loanCashflow",
      version: "p0",
      output: "payment",
      principal: ref("principal"),
      prepay: lit("0", "CNY"),
      fee: lit("0", "CNY"),
      ...loanRateArgs,
      unit: "CNY/month",
      spanIds: ["span-loan"],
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
      ...loanRateArgs,
      unit: "CNY/month",
      spanIds: ["span-loan"],
      bill: bill("提前后的月供"),
    },
    { id: "monthlyDrop", op: "sub", args: [ref("payBefore"), ref("payAfter")], unit: "CNY/month", spanIds: ["span-loan"], bill: bill("每月少还") },
    {
      id: "advantage",
      op: "loanCashflow",
      version: "p0",
      output: "advantage",
      principal: ref("principal"),
      prepay: ref("prepay"),
      fee: lit("0", "CNY"),
      ...loanRateArgs,
      unit: "CNY",
      spanIds: ["span-loan"],
      bill: bill("提前还的净优势"),
    },
  ] satisfies Node[],
  patches: [
    {
      id: "patch-yield",
      commentSpanId: "span-observer",
      answerId: "src-answer",
      label: "按评论，把替代收益率抬到房贷名义利率 3.2% 试算",
      conflictGroup: "yield",
      defaultEnabled: false,
      effects: [{ kind: "set", inputId: "yield", value: "0.032" }],
    },
  ],
  examples: [
    { id: "loan-pay-approx", targetNodeId: "payBefore", expected: "2705", unit: "CNY/month", precision: "approx", spanId: "span-loan", label: "原文约月供", inputOverrides: {}, enabledPatchIds: [] },
    { id: "loan-pay", targetNodeId: "payBefore", expected: "2705.84", unit: "CNY/month", precision: "fen", spanId: "span-loan", label: "等额本息月供", inputOverrides: {}, enabledPatchIds: [] },
    { id: "loan-drop-approx", targetNodeId: "monthlyDrop", expected: "450", unit: "CNY/month", precision: "approx", spanId: "span-loan", label: "原文每月少攒约 450 元", inputOverrides: {}, enabledPatchIds: [] },
    { id: "loan-drop", targetNodeId: "monthlyDrop", expected: "450.97", unit: "CNY/month", precision: "fen", spanId: "span-loan", label: "每月少还", inputOverrides: {}, enabledPatchIds: [] },
    { id: "loan-interest-approx", targetNodeId: "advantage", expected: "52000", unit: "CNY", precision: "approx", spanId: "span-loan", label: "原文约节省利息 5.2 万", inputOverrides: {}, enabledPatchIds: [] },
    { id: "loan-interest", targetNodeId: "advantage", expected: "51527.01", unit: "CNY", precision: "fen", spanId: "span-loan", label: "不计替代收益时少付的利息", inputOverrides: {}, enabledPatchIds: [] },
  ],
  axes: [{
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
  }],
  metric: { nodeId: "advantage", positive: "A" },
  presentation: {
    aName: "提前还",
    bName: "留下这笔钱",
    aWins: "提前还更值",
    bWins: "留下这笔钱更值",
    tie: "两边一样",
    advantageNoun: "净优势",
    periodTemplate: "比较 {horizon} 个月",
    formula: "期限不变时，月供节余与剩余本金差的终值 − 提前额终值。原文约 5.2 万是收益率按 0 的少付利息；滑块改成税后有效年收益率后按机会成本重算。",
    banner: BANNER,
  },
  softFactors: [
    {
      id: "term-cut",
      spanId: "span-loan-term",
      text: "作者另说保持月供、缩短年限大约能再省到 12.2 万、28 年收到约 21 年。评论也提醒缩短期数比只降月供更省利息。当前算子只算期限不变、月供下降。",
    },
  ],
  highlights: [
    { spanId: "span-loan", label: "替代收益率", controlId: "yield" },
    { spanId: "span-observer", label: "理财收益率", controlId: "patch-yield" },
    { spanId: "span-huoyan", label: "缩短年限", controlId: null },
  ],
});

const bonusItem = seat("bonus");
const bonusParagraphs = proseOf(bonusItem);
const bonusPolicy = "财政部 税务总局公告2023年第30号：居民个人取得全年一次性奖金，符合规定的，在2027年12月31日前可不并入当年综合所得，以收入额除以12个月的商数确定月度税率和速算扣除数后，按应纳税额＝全年一次性奖金收入×适用税率－速算扣除数单独计税。";
const spanBonus = cut("span-bonus", "src-answer", bonusParagraphs, "这种情况下并入综合所得比单独计税少缴纳税款300元，因此并入综合所得更有利。");
const spanBonusTax = cut("span-bonus-tax", "src-answer", bonusParagraphs, "年终奖部分个税=10000×3%=300元；");
const spanBonusBase = cut("span-bonus-base", "src-answer", bonusParagraphs, "应纳税所得额=5000×12-60000-12000-12000<0,因此无需纳税");
const spanBonusMerge = cut("span-bonus-merge", "src-answer", bonusParagraphs, "综合所得应纳税所得额=5000×12-60000-12000-12000+5000×2=-14000<0,因此无需纳税；");
const spanBonusPolicy = whole("span-bonus-policy", "src-policy", bonusPolicy);
const spanBonusCliff = cut("span-bonus-cliff", "src-answer", bonusParagraphs, "并入后应纳税所得额不超过36000元时，一律并入不会比单独计税多缴；超过36000元时应考虑单独计税");

export const bonusCase = finish({
  version: "1",
  engineVersion: ENGINE_VERSION,
  ruleSetVersions: { ...RULE_SET_VERSIONS },
  id: "bonus",
  sourceHash: sourceHashOf({ answerText: bonusParagraphs.join("\n"), comments: [bonusPolicy], answerUrl: bonusItem.permanentUrl }),
  origin: "curated",
  title: bonusItem.title,
  seatLabel: "年终奖",
  sources: [
    answerSource(bonusItem, bonusParagraphs),
    {
      id: "src-policy",
      kind: "policy",
      parentAnswerId: null,
      url: "https://fgk.chinatax.gov.cn/zcfgk/c102416/c5211524/content.html",
      author: "财政部 税务总局",
      authorLabel: "财政部 税务总局",
      snapshotDate: bonusItem.snapshotDate,
      paragraphs: [bonusPolicy],
    },
  ],
  spans: [spanBonus, spanBonusTax, spanBonusBase, spanBonusMerge, spanBonusCliff, spanBonusPolicy],
  inputs: [
    num({ id: "bonus", label: "全年一次性奖金", rawText: "10000", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元", factor: "1", author: "10000", min: "0", max: "500000", step: "0.01", spanId: "span-bonus-tax", row: bill("奖金") }),
    num({ id: "base", label: "扣除奖金前的应纳税所得", rawText: "-24000", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元", factor: "1", author: "-24000", min: "-200000", max: "2000000", step: "100", spanId: "span-bonus-base" }),
  ],
  nodes: [
    { id: "combinedBase", op: "add", args: [ref("base"), ref("bonus")], unit: "CNY", spanIds: ["span-bonus-merge"], bill: null },
    { id: "taxCombined", op: "cnIncomeTaxTable", version: "sat-2023-30", income: ref("combinedBase"), unit: "CNY", spanIds: ["span-bonus-policy"], bill: bill("并入后的综合税") },
    { id: "taxBase", op: "cnIncomeTaxTable", version: "sat-2023-30", income: ref("base"), unit: "CNY", spanIds: ["span-bonus-policy"], bill: bill("不含奖金的综合税") },
    { id: "taxBonus", op: "cnBonusTaxTable", version: "sat-2023-30", output: "tax", bonus: ref("bonus"), unit: "CNY", spanIds: ["span-bonus-policy"], bill: bill("单独计税税额") },
    { id: "netBonus", op: "cnBonusTaxTable", version: "sat-2023-30", output: "net", bonus: ref("bonus"), unit: "CNY", spanIds: ["span-bonus-policy"], bill: bill("单独计税到手") },
    { id: "incremental", op: "sub", args: [ref("taxCombined"), ref("taxBase")], unit: "CNY", spanIds: ["span-bonus-merge"], bill: bill("并入增加的税") },
    { id: "advantage", op: "sub", args: [ref("incremental"), ref("taxBonus")], unit: "CNY", spanIds: ["span-bonus"], bill: bill("单独计税少缴") },
  ] satisfies Node[],
  patches: [],
  examples: [
    { id: "bonus-tax", targetNodeId: "taxBonus", expected: "300", unit: "CNY", precision: "fen", spanId: "span-bonus-tax", label: "单独计税税额", inputOverrides: {}, enabledPatchIds: [] },
    { id: "bonus-merge", targetNodeId: "incremental", expected: "0", unit: "CNY", precision: "fen", spanId: "span-bonus-merge", label: "并入增加的税", inputOverrides: {}, enabledPatchIds: [] },
    { id: "bonus-gap", targetNodeId: "advantage", expected: "-300", unit: "CNY", precision: "fen", spanId: "span-bonus", label: "单独计税少缴", inputOverrides: {}, enabledPatchIds: [] },
  ],
  axes: [{
    id: "axis-bonus",
    inputId: "bonus",
    metricNodeId: "advantage",
    secondaryNodeId: "netBonus",
    secondaryLabel: "单独计税到手（元）",
    canonicalMin: "0",
    canonicalMax: "200000",
    solverStep: "1",
    xLabel: "全年一次性奖金（元）",
    yLabel: "单独计税少缴（元）",
  }],
  metric: { nodeId: "advantage", positive: "A" },
  presentation: {
    aName: "单独计税",
    bName: "并入综合",
    aWins: "单独计税更省",
    bWins: "并入综合更省",
    tie: "两边一样",
    advantageNoun: "少缴",
    periodTemplate: "同一纳税年度",
    formula: "并入增加的综合税 − 单独计税税额。例 1 的扣除后余额为 5000×12−60000−12000−12000＝−24000 元。",
    banner: BANNER,
  },
  softFactors: [
    {
      id: "policy-note",
      spanId: "span-bonus-policy",
      text: "专栏采编注记写的是 2021 年第 42 号公告、单独计税延至 2023 年 12 月 31 日。引擎税表用的是延续同一公式的 2023 年第 30 号公告。",
    },
  ],
  highlights: [
    { spanId: "span-bonus", label: "奖金", controlId: "bonus" },
    { spanId: "span-bonus-cliff", label: "36000 元分界", controlId: "bonus" },
  ],
});

const packItem = seat("package");
const packParagraphs = proseOf(packItem);
const zhuText = commentOf(packItem, "诸相丶无我");
const chenText = commentOf(packItem, "陈奇-支付与财税");
const spanPack = cut("span-pack", "src-answer", packParagraphs, packItem.authorStatedNumbers[0]);
const spanPackBroadband = cut("span-pack-broadband", "src-answer", packParagraphs, "宽带本来就用不上，以前的套餐是包含一部分这个价值的。");
const spanPackRule = cut("span-pack-rule", "src-answer", packParagraphs, "要宽带用融合套餐更划算，不要宽带用非融合套餐更划算。");
const spanZhu = whole("span-zhu", "src-zhu", zhuText);
const spanChen = whole("span-chen", "src-chen", chenText);

export const packageCase = finish({
  version: "1",
  engineVersion: ENGINE_VERSION,
  ruleSetVersions: { ...RULE_SET_VERSIONS },
  id: "package",
  sourceHash: sourceHashOf({ answerText: packParagraphs.join("\n"), comments: [zhuText, chenText], answerUrl: packItem.permanentUrl }),
  origin: "curated",
  title: packItem.title,
  seatLabel: "手机套餐",
  sources: [
    answerSource(packItem, packParagraphs),
    commentSource("src-zhu", packItem, "诸相丶无我", zhuText),
    commentSource("src-chen", packItem, "陈奇-支付与财税", chenText),
  ],
  spans: [spanPack, spanPackBroadband, spanPackRule, spanZhu, spanChen],
  inputs: [
    num({ id: "feeNew", label: "新套餐月费", rawText: "68", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元", factor: "1", author: "68", min: "0", max: "500", step: "1", spanId: "span-pack", row: bill("新套餐月费") }),
    num({ id: "includedNew", label: "新套餐流量", rawText: "220", rawUnit: "GB", canonicalUnit: "GB", displayUnit: "GB", factor: "1", author: "220", min: "0", max: "500", step: "1", spanId: "span-pack" }),
    num({ id: "priceNew", label: "新套餐套外单价", rawText: "5", rawUnit: "元/GB", canonicalUnit: "CNY/GB", displayUnit: "元/GB", factor: "1", author: "5", min: "0", max: "50", step: "1", spanId: "span-pack" }),
    num({ id: "feeOld", label: "旧套餐折后月费", rawText: "69", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元", factor: "1", author: "69", min: "0", max: "500", step: "1", spanId: "span-pack", row: bill("旧套餐折后月费") }),
    num({ id: "includedOld", label: "旧套餐流量", rawText: "20", rawUnit: "GB", canonicalUnit: "GB", displayUnit: "GB", factor: "1", author: "20", min: "0", max: "500", step: "1", spanId: "span-pack" }),
    num({ id: "priceOld", label: "旧套餐套外单价", rawText: "3", rawUnit: "元/GB", canonicalUnit: "CNY/GB", displayUnit: "元/GB", factor: "1", author: "3", min: "0", max: "50", step: "1", spanId: "span-pack" }),
    num({ id: "usage", label: "月通用流量", rawText: "20", rawUnit: "GB", canonicalUnit: "GB", displayUnit: "GB/月", factor: "1", author: "20", min: "0", max: "400", step: "0.01", spanId: "span-pack" }),
    num({ id: "broadband", label: "另计宽带", rawText: "0", rawUnit: "元", canonicalUnit: "CNY", displayUnit: "元/月", factor: "1", author: "0", min: "0", max: "300", step: "1", spanId: "span-pack-broadband", sourceKind: "answer", row: bill("另计宽带", "patch-broadband", true) }),
  ],
  nodes: [
    { id: "costNewTier", op: "tieredPackage", version: "v1", fee: ref("feeNew"), included: ref("includedNew"), usage: ref("usage"), step: lit("1", "GB"), price: ref("priceNew"), unit: "CNY", spanIds: ["span-pack"], bill: null },
    { id: "costOld", op: "tieredPackage", version: "v1", fee: ref("feeOld"), included: ref("includedOld"), usage: ref("usage"), step: lit("1", "GB"), price: ref("priceOld"), unit: "CNY", spanIds: ["span-pack"], bill: bill("旧套餐月账单") },
    { id: "costNew", op: "add", args: [ref("costNewTier"), ref("broadband")], unit: "CNY", spanIds: ["span-pack-broadband"], bill: bill("新套餐月账单") },
    { id: "net", op: "sub", args: [ref("costOld"), ref("costNew")], unit: "CNY", spanIds: ["span-pack-rule"], bill: bill("新套餐少花") },
  ] satisfies Node[],
  patches: [
    {
      id: "patch-broadband",
      commentSpanId: "span-zhu",
      answerId: "src-answer",
      label: "若实际需要融合宽带，按常见宽带月成本 30 元计入",
      conflictGroup: "broadband",
      defaultEnabled: false,
      effects: [{ kind: "set", inputId: "broadband", value: "30" }],
    },
  ],
  examples: [
    { id: "pack-new", targetNodeId: "costNew", expected: "68", unit: "CNY", precision: "fen", spanId: "span-pack", label: "新套餐月费", inputOverrides: {}, enabledPatchIds: [] },
    { id: "pack-old", targetNodeId: "costOld", expected: "69", unit: "CNY", precision: "fen", spanId: "span-pack", label: "旧套餐折后月费", inputOverrides: {}, enabledPatchIds: [] },
    { id: "pack-net", targetNodeId: "net", expected: "1", unit: "CNY", precision: "fen", spanId: "span-pack", label: "额度内月费差", inputOverrides: {}, enabledPatchIds: [] },
  ],
  axes: [{
    id: "axis-usage",
    inputId: "usage",
    metricNodeId: "net",
    secondaryNodeId: "costNew",
    secondaryLabel: "新套餐月账单（元）",
    canonicalMin: "0",
    canonicalMax: "80",
    solverStep: "0.01",
    xLabel: "月通用流量（GB）",
    yLabel: "新套餐少花（元）",
  }],
  metric: { nodeId: "net", positive: "A" },
  presentation: {
    aName: "新套餐",
    bName: "旧套餐",
    aWins: "新套餐少花",
    bWins: "旧套餐少花",
    tie: "两边同价",
    advantageNoun: "少花",
    periodTemplate: "一个账期",
    formula: "旧套餐月账单 − 新套餐月账单。套外按 1GB 整包进位，两边单价不同。默认用量取旧套餐 20GB 额度。",
    banner: BANNER,
  },
  softFactors: [
    {
      id: "broadband-price",
      spanId: "span-chen",
      text: "答主回复说宽带好像要加一点钱，但没写金额。30 元/月是勾选后用于观察结论是否翻转的常见月成本，不是原文数字。",
    },
  ],
  highlights: [
    { spanId: "span-pack", label: "月流量", controlId: "usage" },
    { spanId: "span-zhu", label: "融合宽带", controlId: "patch-broadband" },
    { spanId: "span-chen", label: "宽带加钱", controlId: "broadband" },
  ],
});

export const CASES = [carCase, loanCase, bonusCase, packageCase] as const;

export function caseById(id: string): CalcSpec | undefined {
  return CASES.find((item) => item.id === id);
}
