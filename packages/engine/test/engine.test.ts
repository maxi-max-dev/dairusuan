import { describe, expect, it } from "vitest";
import curatedSources from "../../../data/curated-sources.json" with { type: "json" };
import { analyzeAxis, bonusCase, buildReport, CASES, carCase, D, evaluateScenario, interpretQuantity, loanCase, packageCase, parseSpec, roundFen, toCanonical, toDisplay } from "../index.ts";
import { bonusCase as goldenBonus, evCase, GOLDEN_CASES, loanCase as goldenLoan, packageCase as goldenPackage } from "./golden-fixtures.ts";

function fen(value: string | null): string {
  return D(value ?? "0").toFixed(2);
}

describe("四组工程回归夹具", () => {
  it("页头标明样板，且不出现伪造的知乎链接或答主", () => {
    for (const spec of GOLDEN_CASES) {
      expect(spec.presentation.banner).toBe("工程回归样板 · 真实知乎原答待联网采编替换");
      expect(spec.origin).toBe("curated");
      for (const source of spec.sources) {
        expect(source.url ?? "").not.toMatch(/zhihu\.com/i);
        if (source.kind === "policy") {
          expect(source.url).toMatch(/^https:\/\/(fgk\.)?chinatax\.gov\.cn\//);
        } else {
          expect(source.url).toBeNull();
          expect(source.author).toBeNull();
        }
      }
      expect(buildReport(spec).status).toBe("verified");
    }
  });

  it("油电车基线 +5250、保费差后 -2250，临界里程可读", () => {
    expect(fen(evaluateScenario(evCase).metric)).toBe("5250.00");
    expect(fen(evaluateScenario(evCase, { enabledPatchIds: ["patch-premium"] }).metric)).toBe("-2250.00");
    expect(evaluateScenario(evCase).winner).toBe("A");
    expect(evaluateScenario(evCase, { enabledPatchIds: ["patch-premium"] }).winner).toBe("B");
    const base = analyzeAxis(evCase);
    const patched = analyzeAxis(evCase, {}, ["patch-premium"]);
    expect(D(base.rootExact ?? "0").toFixed(2)).toBe("12765.96");
    expect(D(patched.rootExact ?? "0").toFixed(2)).toBe("15957.45");
    expect(base.primary.segments.length).toBeGreaterThan(0);
  });

  it("提前还贷月供与净优势分毫不差", () => {
    const base = evaluateScenario(goldenLoan);
    const patched = evaluateScenario(goldenLoan, { enabledPatchIds: ["patch-fee"] });
    expect(roundFen(D(base.values.payBefore)).toFixed(2)).toBe("5961.30");
    expect(roundFen(D(base.values.payAfter)).toFixed(2)).toBe("4967.75");
    expect(fen(base.metric)).toBe("624.36");
    expect(fen(patched.metric)).toBe("-405.64");
    const axis = analyzeAxis(goldenLoan);
    const crossing = axis.primary.events.find((event) => event.kind === "crossing");
    expect(crossing).toBeTruthy();
    expect(D(crossing?.x0 ?? "0").gt("0.03")).toBe(true);
    expect(D(crossing?.x0 ?? "1").lt("0.04")).toBe(true);
    expect(evaluateScenario(goldenLoan, { userValues: { yield: "0.03" } }).winner).toBe("A");
    expect(evaluateScenario(goldenLoan, { userValues: { yield: "0.04" } }).winner).toBe("B");
  });

  it("年终奖 +210 / -910，且 36000 与 36000.01 断崖到手", () => {
    expect(fen(evaluateScenario(goldenBonus).metric)).toBe("210.00");
    expect(fen(evaluateScenario(goldenBonus, { enabledPatchIds: ["patch-deduction"] }).metric)).toBe("-910.00");
    const at = evaluateScenario(goldenBonus, { userValues: { bonus: "36000" } });
    const after = evaluateScenario(goldenBonus, { userValues: { bonus: "36000.01" } });
    expect(fen(at.values.netBonus)).toBe("34920.00");
    expect(fen(after.values.netBonus)).toBe("32610.01");
    const chart = analyzeAxis(goldenBonus);
    const jump = chart.secondary?.events.find((event) => event.kind === "jump" && D(event.x0).eq(36000));
    expect(jump?.leftValue).toBe("34920");
    expect(D(jump?.rightValue ?? "0").lt("34000")).toBe(true);
    const slanted = (chart.secondary?.segments ?? []).some((segment) => {
      const high = segment.points.some((point) => D(point.x).lte(36000) && D(point.y).gte(34920));
      const low = segment.points.some((point) => D(point.x).gte(36000) && D(point.y).lte(34000));
      return high && low;
    });
    expect(slanted).toBe(false);
    expect(chart.secondary?.segments.length).toBeGreaterThan(1);
  });

  it("套餐 +5 / -20，且 (13,14] 为并列带、断点不斜连", () => {
    const base = evaluateScenario(goldenPackage);
    const patched = evaluateScenario(goldenPackage, { enabledPatchIds: ["patch-directed"] });
    expect(fen(base.values.costA)).toBe("54.00");
    expect(fen(base.values.costB)).toBe("59.00");
    expect(fen(base.metric)).toBe("5.00");
    expect(fen(patched.values.costA)).toBe("79.00");
    expect(fen(patched.metric)).toBe("-20.00");
    expect(fen(evaluateScenario(goldenPackage, { userValues: { usage: "13.5" } }).metric)).toBe("0.00");
    expect(fen(evaluateScenario(goldenPackage, { userValues: { usage: "14" } }).metric)).toBe("0.00");
    expect(fen(evaluateScenario(goldenPackage, { userValues: { usage: "14.01" } }).metric)).toBe("-5.00");
    const chart = analyzeAxis(goldenPackage);
    const tie = chart.primary.events.find((event) => event.kind === "tieRange" && event.x0 === "13" && event.x1 === "14");
    expect(tie).toMatchObject({ inclusive0: false, inclusive1: true, leftWinner: "tie", rightWinner: "tie" });
    const slanted = chart.primary.segments.some((segment) => {
      const positive = segment.points.some((point) => D(point.y).gte(5));
      const negative = segment.points.some((point) => D(point.y).lte(-5));
      return positive && negative;
    });
    expect(slanted).toBe(false);
  });
});

describe("四篇真实知乎原答", () => {
  it("四席都能解析、出报告且不是停算，并能画出主轴", () => {
    expect(CASES.map((item) => item.id)).toEqual(["car", "loan", "bonus", "package"]);
    const bySeat = new Map(curatedSources.map((item) => [item.seatId, item]));
    for (const spec of CASES) {
      const parsed = parseSpec(spec);
      const report = buildReport(parsed);
      const chart = analyzeAxis(parsed);
      const curated = bySeat.get(spec.id);
      const answer = spec.sources.find((source) => source.kind === "answer");
      expect(report.status).not.toBe("blocked");
      expect(chart.primary.segments.length).toBeGreaterThan(0);
      expect(spec.presentation.banner).toBe("已核真知乎原答 · 拖动滑块代入你的条件");
      expect(spec.presentation.banner).not.toContain("工程回归样板");
      expect(answer?.author).toBe(curated?.author);
      expect(answer?.url).toBe(curated?.permanentUrl);
      expect(answer?.paragraphs.slice(0, curated?.paragraphs.length)).toEqual(curated?.paragraphs);
      for (const span of spec.spans) {
        const source = spec.sources.find((item) => item.id === span.sourceId);
        expect(source?.paragraphs[span.paragraph]?.slice(span.start, span.end)).toBe(span.quote);
      }
      for (const source of spec.sources.filter((item) => item.kind === "comment")) {
        expect(curated?.publicComments.some((comment) => comment.author === source.author && comment.text === source.paragraphs[0])).toBe(true);
      }
    }
  });

  it("油电车原例逐项吻合，评论补丁会改固定成本差并可能翻转", () => {
    const report = buildReport(carCase);
    expect(report.status).toBe("verified");
    expect(fen(evaluateScenario(carCase).metric)).toBe("-2900.00");
    expect(fen(evaluateScenario(carCase, { userValues: { km: "10000" } }).metric)).toBe("20300.00");
    expect(D(analyzeAxis(carCase).rootExact ?? "0").toFixed(2)).toBe("5625.00");
    expect(evaluateScenario(carCase).winner).toBe("B");
    const residual = evaluateScenario(carCase, { enabledPatchIds: ["patch-residual"] });
    expect(fen(residual.metric)).toBe("2100.00");
    expect(residual.winner).toBe("A");
    expect(fen(evaluateScenario(carCase, { enabledPatchIds: ["patch-premium"] }).metric)).toBe("-3700.00");
    expect(carCase.spans.find((span) => span.id === "span-bottle")?.quote).toBe("8年后15万的油车能卖4万？");
  });

  it("房贷月供约 2705，收益率轴呼应理财评论", () => {
    const report = buildReport(loanCase);
    expect(report.status).toBe("verified");
    const base = evaluateScenario(loanCase);
    expect(roundFen(D(base.values.payBefore)).toFixed(2)).toBe("2705.84");
    expect(fen(base.metric)).toBe("51527.01");
    const lifted = evaluateScenario(loanCase, { enabledPatchIds: ["patch-yield"] });
    expect(fen(lifted.metric)).toBe("1332.96");
    expect(D(base.metric ?? "0").gt(lifted.metric ?? "0")).toBe(true);
    const chart = analyzeAxis(loanCase);
    expect(chart.primary.segments.length).toBeGreaterThan(0);
    expect(loanCase.axes[0].inputId).toBe("yield");
  });

  it("年终奖例 1 并入少缴 300，副图保留 36000 与 144000 断崖", () => {
    const report = buildReport(bonusCase);
    expect(report.status).toBe("verified");
    const base = evaluateScenario(bonusCase);
    expect(fen(base.values.taxBonus)).toBe("300.00");
    expect(fen(base.values.incremental)).toBe("0.00");
    expect(fen(base.metric)).toBe("-300.00");
    expect(base.winner).toBe("B");
    const chart = analyzeAxis(bonusCase);
    expect(chart.secondary?.segments.length).toBeGreaterThan(1);
    expect(chart.secondary?.events.some((event) => event.kind === "jump" && D(event.x0).eq(36000))).toBe(true);
    expect(chart.secondary?.events.some((event) => event.kind === "jump" && D(event.x0).eq(144000))).toBe(true);
    expect(bonusCase.sources.some((source) => source.kind === "policy" && source.paragraphs[0].includes("2023年第30号"))).toBe(true);
  });

  it("套餐按整包进位，勾选宽带月成本后结论翻转", () => {
    const report = buildReport(packageCase);
    expect(report.status).toBe("verified");
    const base = evaluateScenario(packageCase);
    expect(fen(base.values.costNew)).toBe("68.00");
    expect(fen(base.values.costOld)).toBe("69.00");
    expect(fen(base.metric)).toBe("1.00");
    expect(base.winner).toBe("A");
    const patched = evaluateScenario(packageCase, { enabledPatchIds: ["patch-broadband"] });
    expect(fen(patched.values.costNew)).toBe("98.00");
    expect(fen(patched.metric)).toBe("-29.00");
    expect(patched.winner).toBe("B");
    expect(analyzeAxis(packageCase).primary.segments.length).toBeGreaterThan(0);
  });
});

describe("单位等价与拒算", () => {
  it("万元与百分比只在边界换一次", () => {
    const wan = interpretQuantity("60", "万元");
    expect(wan.canonicalUnit).toBe("CNY");
    expect(wan.canonicalValue).toBe("600000");
    expect(toDisplay("600000", "10000")).toBe("60");
    expect(toCanonical("3.6", "0.01")).toBe("0.036");
    const nominal = interpretQuantity("3.6", "%名义年");
    const effective = interpretQuantity("3", "%有效年");
    expect(nominal.canonicalValue).toBe("0.036");
    expect(nominal.canonicalUnit).toBe("ratio_nominal_annual");
    expect(effective.canonicalValue).toBe("0.03");
    expect(effective.canonicalUnit).toBe("ratio_effective_annual");
    expect(interpretQuantity("7", "升/百公里")).toMatchObject({ canonicalUnit: "L/km", canonicalValue: "0.07" });
  });

  it("缺单位、反号、除零、环和非白名单运算都拦截", () => {
    expect(() => interpretQuantity("5", "")).toThrow(/单位/);
    expect(() => interpretQuantity("3.6", "三厘")).toThrow(/单位/);

    const flipped = structuredClone(evCase);
    flipped.examples[0].expected = "-5250";
    const signed = buildReport(parseSpec(flipped));
    expect(signed.status).toBe("blocked");
    expect(signed.checks[0]?.code).toBe("sign");

    const divided = structuredClone(evCase);
    divided.id = "div-zero";
    divided.examples = [];
    divided.nodes = [{ id: "net", op: "div", args: [{ ref: "priceGap" }, { const: "0", unit: "1" }], unit: "CNY", spanIds: ["span-answer"], bill: null }];
    divided.metric = { nodeId: "net", positive: "A" };
    divided.axes[0].metricNodeId = "net";
    divided.axes[0].secondaryNodeId = null;
    const zero = buildReport(parseSpec(divided));
    expect(zero.status).toBe("blocked");
    expect(zero.reasons.some((reason) => reason.code === "div_zero")).toBe(true);

    const cycled = structuredClone(evCase);
    cycled.nodes = [
      { id: "a", op: "add", args: [{ ref: "b" }, { const: "1", unit: "CNY" }], unit: "CNY", spanIds: ["span-answer"], bill: null },
      { id: "b", op: "add", args: [{ ref: "a" }, { const: "1", unit: "CNY" }], unit: "CNY", spanIds: ["span-answer"], bill: null },
    ];
    expect(() => parseSpec(cycled)).toThrow(/环/);

    const foreign = structuredClone(evCase);
    foreign.nodes[0] = { ...foreign.nodes[0], op: "pow" } as unknown as (typeof foreign.nodes)[number];
    expect(() => parseSpec(foreign)).toThrow();
  });
});
