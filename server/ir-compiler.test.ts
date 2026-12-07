import { describe, expect, it } from "vitest";
import { D, buildReport, evaluateScenario, parseSpec } from "../packages/engine/index.ts";
import { compileCompactIrToSpec, type CompactIR } from "./ir-compiler.ts";

function fen(value: string | null | undefined): string {
  return D(value ?? "0").toFixed(2);
}

function compile(ir: CompactIR, answerText: string, comments: string[] = []) {
  return parseSpec(compileCompactIrToSpec(ir, { answerText, comments, answerUrl: "" }));
}

describe("紧凑 IR 编译", () => {
  it("空调能效算术 DAG：600 元差价，6 年省 864，净省 264", () => {
    const answer = "一级能效比三级贵 600 元，每年省电费 144 元，打算用 6 年。6 年省 864 元，净省 264 元。";
    const spec = compile({
      title: "一级 vs 三级空调电费",
      seatLabel: "空调",
      aName: "一级能效",
      bName: "三级能效",
      aWins: "一级更省",
      periodLabel: "用 {years} 年",
      formulaText: "年省电费 × 使用年数 − 购机差价",
      keyQuote: "600 元",
      inputs: [
        { id: "gap", label: "购机差价", rawText: "600", rawUnit: "元", value: "600", quote: "600 元" },
        { id: "saveYear", label: "年省电费", rawText: "144", rawUnit: "元/年", value: "144", quote: "144 元" },
        { id: "years", label: "使用年数", rawText: "6", rawUnit: "年", value: "6", quote: "6 年" },
      ],
      steps: [
        { id: "totalSave", label: "累计省电费", expr: "saveYear * years", unit: "元", showInBill: true },
        { id: "net", label: "净省", expr: "totalSave - gap", unit: "元", showInBill: true },
      ],
      metricId: "net",
      axisInputId: "years",
      claimed: { nodeId: "net", label: "净省", value: "264", unit: "元", precision: "yuan", quote: "净省 264 元" },
    }, answer);
    const scenario = evaluateScenario(spec, {});
    expect(fen(scenario.values.totalSave)).toBe("864.00");
    expect(fen(scenario.metric)).toBe("264.00");
    const report = buildReport(spec);
    expect(report.status).toBe("verified");
    expect(report.checks[0]?.pass).toBe(true);
  });

  it("单位换算进规范单位，量纲冲突直接拦住", () => {
    const answer = "差价 0.06 万元，油耗 7 升/百公里。";
    const spec = compile({
      title: "单位换算",
      inputs: [
        { id: "gap", label: "差价", rawUnit: "万元", value: "0.06", quote: "0.06 万元" },
        { id: "fuel", label: "油耗", rawUnit: "升/百公里", value: "7", quote: "7 升/百公里" },
      ],
      steps: [{ id: "net", label: "差价", expr: "gap", unit: "元" }],
      metricId: "net",
    }, answer);
    expect(spec.inputs.find((item) => item.id === "gap")).toMatchObject({
      canonicalUnit: "CNY",
      authorValue: "600",
      toCanonicalFactor: "10000",
    });
    expect(spec.inputs.find((item) => item.id === "fuel")).toMatchObject({
      canonicalUnit: "L/km",
      authorValue: "0.07",
      toCanonicalFactor: "0.01",
    });
    expect(fen(evaluateScenario(spec, {}).metric)).toBe("600.00");

    const clash = "路程 10 公里，再加 600 元。";
    expect(() => compile({
      title: "量纲冲突",
      inputs: [
        { id: "dist", label: "路程", rawUnit: "公里", value: "10", quote: "10 公里" },
        { id: "money", label: "金额", rawUnit: "元", value: "600", quote: "600 元" },
      ],
      steps: [{ id: "bad", label: "相加", expr: "dist + money", unit: "元" }],
      metricId: "bad",
    }, clash)).toThrow(/量纲/);
  });

  it("原句对不上时回退到正文逐字段落，不留下编造引文", () => {
    const answer = "一级能效比三级贵 600 元，用 6 年。";
    const forged = "这段从来没出现过的原句";
    const spec = compile({
      title: "引文回退",
      keyQuote: forged,
      inputs: [
        { id: "gap", label: "购机差价", rawUnit: "元", value: "600", quote: forged },
        { id: "years", label: "使用年数", rawUnit: "年", value: "6", quote: "另一句也没有" },
      ],
      steps: [{ id: "net", label: "差价", expr: "gap", unit: "元" }],
      metricId: "net",
      softFactors: [{ text: "体感更安静", quote: forged }],
    }, answer);
    expect(JSON.stringify(spec.spans)).not.toContain(forged);
    expect(JSON.stringify(spec.spans)).not.toContain("另一句也没有");
    for (const span of spec.spans) {
      const source = spec.sources.find((item) => item.id === span.sourceId);
      expect(source?.paragraphs[span.paragraph].slice(span.start, span.end)).toBe(span.quote);
      expect(answer.includes(span.quote)).toBe(true);
    }
  });

  it("评论补丁与原例自检都由引擎独立验收", () => {
    const answer = "一级能效比三级贵 600 元，每年省电费 144 元，用 6 年，净省 264 元。";
    const comment = "安装费再加 100 元。";
    const spec = compile({
      title: "补丁与原例",
      inputs: [
        { id: "gap", label: "购机差价", rawUnit: "元", value: "600", quote: "600 元" },
        { id: "saveYear", label: "年省电费", rawUnit: "元/年", value: "144", quote: "144 元" },
        { id: "years", label: "使用年数", rawUnit: "年", value: "6", quote: "6 年" },
      ],
      steps: [
        { id: "totalSave", label: "累计省电费", expr: "saveYear * years", unit: "元" },
        { id: "net", label: "净省", expr: "totalSave - gap", unit: "元" },
      ],
      patches: [
        { id: "patchFee", label: "计入安装费", commentIndex: 1, quote: "100 元", inputId: "gap", mode: "delta", value: "100" },
      ],
      metricId: "net",
      claimed: { nodeId: "net", label: "净省", value: "264", unit: "元", precision: "yuan", quote: "净省 264 元" },
    }, answer, [comment]);
    const report = buildReport(spec);
    expect(report.status).toBe("verified");
    expect(report.checks).toHaveLength(1);
    expect(report.checks[0]).toMatchObject({ pass: true, label: "净省" });
    expect(fen(report.author.metric)).toBe("264.00");
    expect(spec.patches[0]?.effects[0]).toMatchObject({ kind: "delta", inputId: "gap", delta: "100" });
    expect(fen(evaluateScenario(spec, { enabledPatchIds: ["patchFee"] }).metric)).toBe("164.00");
    const commentSpan = spec.spans.find((span) => span.quote === "100 元");
    expect(commentSpan?.sourceId).toBe("src-comment-1");
  });

  it("日常复合单位（如 次/周 × 52 × 元/次）通过标量兜底编译，不误杀", () => {
    const answer = "山姆会员年费 260 元，每周去 2 次，每次能省 10 元，一年 52 周省 1040 元，净省 780 元。";
    const spec = compile({
      title: "山姆会员卡划算吗",
      inputs: [
        { id: "fee", label: "会员年费", rawUnit: "元", value: "260", quote: "260 元" },
        { id: "freq", label: "每周次数", rawUnit: "次/周", value: "2", quote: "每周去 2 次" },
        { id: "savePer", label: "每次省钱", rawUnit: "元/次", value: "10", quote: "每次能省 10 元" },
      ],
      steps: [
        { id: "annualSave", label: "一年省下", expr: "freq * 52 * savePer", unit: "元" },
        { id: "net", label: "净省", expr: "annualSave - fee", unit: "元" },
      ],
      metricId: "net",
      claimed: { nodeId: "net", label: "净省", value: "780", unit: "元", precision: "yuan", quote: "净省 780 元" },
    }, answer);
    const report = buildReport(spec);
    expect(report.status).toBe("verified");
    expect(fen(report.author.metric)).toBe("780.00");
  });
});
