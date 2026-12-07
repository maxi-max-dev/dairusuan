import Decimal from "decimal.js";
import type { CalcSpec, Report, Scenario } from "../packages/engine/index.ts";
import { formatPlain, formatYen, sameQty } from "./format.ts";

export type OriginName = CalcSpec["origin"];

export function originName(origin: string): { word: string; token: OriginName | string } {
  if (origin === "curated") return { word: "已核精选", token: "curated" };
  if (origin === "live") return { word: "大模型冷编译", token: "live" };
  if (origin === "cached") return { word: "同文缓存", token: "cached" };
  return { word: "本地解析", token: "local-parser" };
}

export function statusMark(status: Report["status"]): { symbol: string; text: string; tone: "ok" | "wait" | "stop" } {
  if (status === "verified") return { symbol: "✓", text: "原例逐项吻合", tone: "ok" };
  if (status === "conditional") return { symbol: "◇", text: "按补齐条件试算", tone: "wait" };
  return { symbol: "×", text: "已停算", tone: "stop" };
}

export function deltaSum(spec: CalcSpec, inputId: string, enabled: string[]): Decimal {
  let total = new Decimal(0);
  for (const patch of spec.patches) {
    if (!enabled.includes(patch.id)) continue;
    for (const effect of patch.effects) {
      if (effect.kind === "delta" && effect.inputId === inputId) total = total.plus(effect.delta);
    }
  }
  return total;
}

export function preDelta(effective: string, delta: Decimal): string {
  return new Decimal(effective).minus(delta).toFixed();
}

export function fillPeriod(spec: CalcSpec, inputs: Record<string, string>): string {
  return spec.presentation.periodTemplate.replace(/\{([A-Za-z][A-Za-z0-9_-]*)\}/g, (_all, id: string) => {
    const input = spec.inputs.find((item) => item.id === id);
    const raw = inputs[id];
    if (!input || raw == null) return "—";
    return formatPlain(new Decimal(raw).div(input.toCanonicalFactor).toFixed(), places(input.displayStep));
  });
}

function places(step: string): number {
  const index = step.indexOf(".");
  return index < 0 ? 0 : step.length - index - 1;
}

export function winnerPhrase(spec: CalcSpec, winner: "A" | "B" | "tie"): string {
  if (winner === "A") return spec.presentation.aWins;
  if (winner === "B") return spec.presentation.bWins;
  return spec.presentation.tie;
}

export function heroLine(spec: CalcSpec, scenario: Scenario): string | null {
  if (!scenario.ok || !scenario.metric || !scenario.winner) return null;
  const period = fillPeriod(spec, scenario.inputs);
  const phrase = winnerPhrase(spec, scenario.winner);
  if (scenario.winner === "tie") return `${period}，${phrase}`;
  return `${period}，${phrase} ${formatYen(new Decimal(scenario.metric).abs().toFixed())}`;
}

export function shiftCopy(spec: CalcSpec, before: Scenario, after: Scenario): { arrow: string; line: string } | null {
  if (!before.ok || !after.ok || before.metric == null || after.metric == null || !before.winner || !after.winner) return null;
  const arrow = `勾选前 ${formatYen(before.metric)} → 勾选后 ${formatYen(after.metric)}`;
  if (before.winner !== after.winner && before.winner !== "tie" && after.winner !== "tie") {
    return { arrow, line: `改为${winnerPhrase(spec, after.winner)} ${formatYen(new Decimal(after.metric).abs().toFixed())}` };
  }
  if (after.winner === "tie") return { arrow, line: spec.presentation.tie };
  if (before.winner === "tie") {
    return { arrow, line: `改为${winnerPhrase(spec, after.winner)} ${formatYen(new Decimal(after.metric).abs().toFixed())}` };
  }
  const name = after.winner === "A" ? spec.presentation.aName : spec.presentation.bName;
  const delta = new Decimal(after.metric).abs().minus(new Decimal(before.metric).abs());
  if (delta.isZero()) return { arrow, line: `${name}优势不变` };
  const verb = delta.isNeg() ? "减少" : "增加";
  return { arrow, line: `${name}优势${verb} ${formatYen(delta.abs().toFixed())}` };
}

export function authorMatchesCurve(spec: CalcSpec, inputs: Record<string, string>): boolean {
  const axisId = spec.axes[0]?.inputId;
  if (!axisId) return false;
  for (const input of spec.inputs) {
    if (input.id === axisId || input.authorValue == null) continue;
    const current = inputs[input.id];
    if (current == null || !sameQty(current, input.authorValue)) return false;
  }
  return true;
}

export function controlsForSpan(spec: CalcSpec, spanId: string): { id: string; label: string }[] {
  const found: { id: string; label: string }[] = [];
  for (const input of spec.inputs) {
    if (input.sourceSpanId === spanId) found.push({ id: input.id, label: input.label });
  }
  for (const patch of spec.patches) {
    if (patch.commentSpanId === spanId) found.push({ id: patch.id, label: patch.label });
  }
  for (const highlight of spec.highlights) {
    if (highlight.spanId !== spanId || highlight.controlId == null) continue;
    if (!found.some((item) => item.id === highlight.controlId)) {
      found.push({ id: highlight.controlId, label: highlight.label });
    }
  }
  return found;
}

export function gapSentence(spec: CalcSpec, missing: Report["missing"]): string {
  const lack = missing.map((item) => item.label);
  const have = spec.inputs.filter((input) => input.authorValue != null && !missing.some((item) => item.inputId === input.id)).map((input) => input.label);
  if (have.length && lack.length) return `写了${have.slice(0, 4).join("、")}，还缺${lack.join("、")}`;
  if (lack.length) return `还缺${lack.join("、")}`;
  return "按你补的条件试算";
}

export function replyDraft(options: {
  spec: CalcSpec;
  scenario: Scenario;
  report: Report;
  touched: string[];
  enabled: string[];
}): string {
  const { spec, scenario, report, touched, enabled } = options;
  const answer = spec.sources.find((source) => source.kind === "answer" || source.kind === "paste");
  const lines = [
    "《代入算》回贴草稿",
    `题目：${spec.title}`,
    `来源：${originName(spec.origin).word}（${spec.origin}）`,
    answer?.url ? `原答：${answer.url}` : "原答：待采编，未附链接",
    `出处：${answer?.author ?? (spec.origin === "curated" ? answer?.authorLabel ?? "工程回归样板" : "你粘贴的文字")}`,
    `sourceHash：${spec.sourceHash}`,
    report.status === "conditional" ? "状态：按你补的条件试算，不是原例逐项吻合" : "状态：原例逐项吻合",
    `期间：${fillPeriod(spec, scenario.inputs)}`,
    `结论：${heroLine(spec, scenario) ?? "未算出"}`,
    `公式：${spec.presentation.formula}`,
  ];
  for (const input of spec.inputs) {
    const current = scenario.inputs[input.id];
    if (current == null || input.authorValue == null || sameQty(current, input.authorValue)) continue;
    const now = formatPlain(new Decimal(current).div(input.toCanonicalFactor).toFixed(), places(input.displayStep));
    const author = formatPlain(new Decimal(input.authorValue).div(input.toCanonicalFactor).toFixed(), places(input.displayStep));
    const tag = touched.includes(input.id) ? "我填的" : "补丁后";
    lines.push(`${tag} ${input.label}：${now} ${input.displayUnit}（答主 ${author} ${input.displayUnit}）`);
  }
  for (const patch of spec.patches) {
    if (!enabled.includes(patch.id)) continue;
    const span = spec.spans.find((item) => item.id === patch.commentSpanId);
    lines.push(`已计入评论：${patch.label}`);
    if (span) lines.push(`评论定位：${span.quote}`);
  }
  if (spec.softFactors.length) {
    lines.push("未量化、未打分：");
    for (const factor of spec.softFactors) lines.push(`- ${factor.text}`);
  }
  lines.push("账单：");
  for (const row of scenario.ledger) lines.push(`- ${row.label} ${row.amount} ${row.unit}`);
  return lines.join("\n");
}
