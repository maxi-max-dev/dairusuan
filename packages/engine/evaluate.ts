import Decimal from "decimal.js";
import {
  D,
  OperatorError,
  bonusTax,
  incomeTax,
  loanAdvantage,
  loanPayment,
  opAdd,
  opBranch,
  opCeilStep,
  opDiv,
  opMax,
  opMin,
  opMul,
  opSub,
  roundFen,
  tieredPackageCost,
} from "./operators.ts";
import type { AstNode, CalcSpec } from "./schema.ts";
import { dimensionMatches, divideDimensions, multiplyDimensions, sameDimension } from "./units.ts";

export interface LedgerRow {
  id: string;
  label: string;
  amount: string;
  unit: string;
  patchId: string | null;
  highlight: boolean;
}

export interface Scenario {
  ok: boolean;
  missing: { inputId: string; label: string; message: string }[];
  errors: { code: string; message: string }[];
  values: Record<string, string>;
  inputs: Record<string, string>;
  metric: string | null;
  winner: "A" | "B" | "tie" | null;
  ledger: LedgerRow[];
}

export interface Check {
  exampleId: string;
  label: string;
  targetNodeId: string;
  expected: string;
  actual: string | null;
  diff: string | null;
  tolerance: string;
  pass: boolean;
  code: string;
}

export interface Report {
  status: "verified" | "conditional" | "blocked";
  reasons: { code: string; message: string }[];
  missing: Scenario["missing"];
  checks: Check[];
  author: Scenario;
}

type Value = { value: Decimal; unit: string };
type Arg = { ref: string; optional?: boolean } | { const: string; unit: string };

function isRef(arg: Arg): arg is { ref: string; optional?: boolean } {
  return "ref" in arg;
}

function topo(spec: CalcSpec): AstNode[] | null {
  const nodes = new Map(spec.nodes.map((node) => [node.id, node]));
  const indegree = new Map<string, number>();
  const next = new Map<string, string[]>();
  for (const node of spec.nodes) {
    indegree.set(node.id, 0);
    next.set(node.id, []);
  }
  for (const node of spec.nodes) {
    for (const ref of refs(node)) {
      if (!nodes.has(ref)) continue;
      next.get(ref)?.push(node.id);
      indegree.set(node.id, (indegree.get(node.id) ?? 0) + 1);
    }
  }
  const queue = [...indegree.entries()].filter(([, degree]) => degree === 0).map(([id]) => id);
  const ordered: AstNode[] = [];
  for (let index = 0; index < queue.length; index += 1) {
    const id = queue[index];
    const node = nodes.get(id);
    if (node) ordered.push(node);
    for (const child of next.get(id) ?? []) {
      const degree = (indegree.get(child) ?? 1) - 1;
      indegree.set(child, degree);
      if (degree === 0) queue.push(child);
    }
  }
  return ordered.length === spec.nodes.length ? ordered : null;
}

function refs(node: AstNode): string[] {
  const found: string[] = [];
  const visit = (value: unknown) => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    const record = value as Record<string, unknown>;
    if (typeof record.ref === "string") found.push(record.ref);
    for (const child of Object.values(record)) {
      if (child && typeof child === "object") visit(child);
    }
  };
  visit(node);
  return found;
}

function depthOf(spec: CalcSpec): number {
  const memo = new Map<string, number>();
  const visiting = new Set<string>();
  const nodeOf = new Map(spec.nodes.map((node) => [node.id, node]));
  const walk = (id: string): number => {
    const cached = memo.get(id);
    if (cached != null) return cached;
    if (visiting.has(id)) return 99;
    visiting.add(id);
    const node = nodeOf.get(id);
    let depth = 1;
    if (node) {
      for (const ref of refs(node)) {
        if (nodeOf.has(ref)) depth = Math.max(depth, walk(ref) + 1);
      }
    }
    visiting.delete(id);
    memo.set(id, depth);
    return depth;
  };
  return spec.nodes.reduce((max, node) => Math.max(max, walk(node.id)), 0);
}

export function reachableInputs(spec: CalcSpec, nodeId: string): Set<string> {
  const nodeOf = new Map(spec.nodes.map((node) => [node.id, node]));
  const inputs = new Set(spec.inputs.map((input) => input.id));
  const seen = new Set<string>();
  const found = new Set<string>();
  const walk = (id: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    if (inputs.has(id)) {
      found.add(id);
      return;
    }
    const node = nodeOf.get(id);
    if (!node) return;
    for (const ref of refs(node)) walk(ref);
  };
  walk(nodeId);
  return found;
}

export function resolveInputs(
  spec: CalcSpec,
  userValues: Record<string, string>,
  enabledPatchIds: string[],
): { inputs: Record<string, string>; missing: Scenario["missing"]; errors: Scenario["errors"] } {
  const inputs: Record<string, string> = {};
  const missing: Scenario["missing"] = [];
  const errors: Scenario["errors"] = [];
  const enabled = spec.patches.filter((patch) => enabledPatchIds.includes(patch.id));
  const groups = new Map<string, number>();
  for (const patch of enabled) groups.set(patch.conflictGroup, (groups.get(patch.conflictGroup) ?? 0) + 1);
  for (const [group, count] of groups) {
    if (count > 1) errors.push({ code: "patch_conflict", message: `同一组补丁不能同时打开：${group}` });
  }
  for (const input of spec.inputs) {
    const sets: string[] = [];
    const deltas: string[] = [];
    for (const patch of enabled) {
      for (const effect of patch.effects) {
        if (effect.inputId !== input.id) continue;
        if (effect.kind === "set") sets.push(effect.value);
        else deltas.push(effect.delta);
      }
    }
    let chosen = userValues[input.id] ?? (sets.length ? sets[sets.length - 1] : input.authorValue);
    if (chosen == null) {
      missing.push({ inputId: input.id, label: input.label, message: `还缺${input.label}` });
      continue;
    }
    let value = D(chosen);
    for (const delta of deltas) value = value.plus(delta);
    if (value.lt(input.canonicalMin) || value.gt(input.canonicalMax)) {
      errors.push({ code: "domain", message: `${input.label}超出可算范围` });
    }
    inputs[input.id] = value.toFixed();
  }
  return { inputs, missing, errors };
}

function readArg(arg: Arg, values: Map<string, Value>, inputs: Map<string, Value>): Value | null {
  if (isRef(arg)) {
    const found = values.get(arg.ref) ?? inputs.get(arg.ref);
    if (found) return found;
    if (arg.optional) {
      const input = inputs.get(arg.ref);
      return input ? { value: D(0), unit: input.unit } : null;
    }
    return null;
  }
  return { value: D(arg.const), unit: arg.unit };
}

function need(args: (Value | null)[], label: string): Value[] {
  if (args.some((arg) => arg == null)) throw new OperatorError("missing_ref", `${label}缺操作数`);
  return args as Value[];
}

function assertSame(args: Value[], label: string) {
  const [first] = args;
  for (const arg of args.slice(1)) {
    if (!sameDimension(first.unit, arg.unit)) {
      throw new OperatorError("dimension", `${label}的单位不能相加：${first.unit} 与 ${arg.unit}`);
    }
  }
}

function execute(node: AstNode, values: Map<string, Value>, inputs: Map<string, Value>): Decimal {
  const take = (arg: Arg) => readArg(arg, values, inputs);
  if (node.op === "add" || node.op === "sub" || node.op === "mul" || node.op === "min" || node.op === "max") {
    const args = need(node.args.map(take), node.id);
    if (node.op === "add" || node.op === "sub" || node.op === "min" || node.op === "max") assertSame(args, node.id);
    if (node.op === "mul") {
      let dim = dimensionOfUnit(args[0].unit);
      for (const arg of args.slice(1)) {
        const next = multiplyDimensions(unitFromDim(dim) ?? args[0].unit, arg.unit);
        if (!next) throw new OperatorError("dimension", `${node.id}无法相乘`);
        dim = next;
      }
      if (!dimensionMatches(node.unit, dim)) throw new OperatorError("dimension", `${node.id}的乘积单位应为可乘结果，声明为 ${node.unit}`);
    } else if (!sameDimension(args[0].unit, node.unit)) {
      throw new OperatorError("dimension", `${node.id}输出单位与操作数不一致`);
    }
    const nums = args.map((arg) => arg.value);
    if (node.op === "add") return opAdd(nums);
    if (node.op === "sub") return opSub(nums);
    if (node.op === "mul") return opMul(nums);
    if (node.op === "min") return opMin(nums);
    return opMax(nums);
  }
  if (node.op === "div") {
    const args = need([take(node.args[0]), take(node.args[1])], node.id);
    const dim = divideDimensions(args[0].unit, args[1].unit);
    if (!dim || !dimensionMatches(node.unit, dim)) {
      throw new OperatorError("dimension", `${node.id}除法量纲不一致`);
    }
    return opDiv(args[0].value, args[1].value);
  }
  if (node.op === "ceilStep") {
    const args = need([take(node.value), take(node.step)], node.id);
    assertSame(args, node.id);
    if (!sameDimension(args[0].unit, node.unit)) throw new OperatorError("dimension", `${node.id}进位单位不一致`);
    return opCeilStep(args[0].value, args[1].value);
  }
  if (node.op === "branch") {
    const left = take(node.left);
    const right = take(node.right);
    const yes = take(node.then);
    const no = take(node.else);
    const args = need([left, right, yes, no], node.id);
    if (!sameDimension(args[0].unit, args[1].unit)) throw new OperatorError("dimension", `${node.id}比较的单位不同`);
    if (!sameDimension(args[2].unit, node.unit) || !sameDimension(args[3].unit, node.unit)) {
      throw new OperatorError("dimension", `${node.id}分支结果单位不同`);
    }
    return opBranch(node.cmp, args[0].value, args[1].value, args[2].value, args[3].value);
  }
  if (node.op === "loanCashflow") {
    const principal = need([take(node.principal)], node.id)[0];
    const months = need([take(node.months)], node.id)[0];
    const nominal = need([take(node.nominalAnnual)], node.id)[0];
    const prepay = need([take(node.prepay)], node.id)[0];
    const horizon = need([take(node.horizonMonths)], node.id)[0];
    const yieldRate = need([take(node.effectiveAnnual)], node.id)[0];
    const fee = need([take(node.fee)], node.id)[0];
    if (principal.unit !== "CNY" || prepay.unit !== "CNY" || fee.unit !== "CNY") {
      throw new OperatorError("dimension", `${node.id}贷款金额必须是元`);
    }
    if (months.unit !== "month" || horizon.unit !== "month") throw new OperatorError("dimension", `${node.id}贷款期间必须是月`);
    if (nominal.unit !== "ratio_nominal_annual") throw new OperatorError("dimension", `${node.id}需要名义年利率`);
    if (yieldRate.unit !== "ratio_effective_annual") throw new OperatorError("dimension", `${node.id}需要税后有效年收益率`);
    if (node.output === "payment") {
      if (node.unit !== "CNY/month") throw new OperatorError("dimension", `${node.id}月供单位必须是元/月`);
      return loanPayment(principal.value, months.value, nominal.value);
    }
    if (node.unit !== "CNY") throw new OperatorError("dimension", `${node.id}贷款差额单位必须是元`);
    return loanAdvantage({
      principal: principal.value,
      months: months.value,
      nominalAnnual: nominal.value,
      prepay: prepay.value,
      horizonMonths: horizon.value,
      effectiveAnnual: yieldRate.value,
      fee: fee.value,
    });
  }
  if (node.op === "cnIncomeTaxTable") {
    const income = need([take(node.income)], node.id)[0];
    if (income.unit !== "CNY" || node.unit !== "CNY") throw new OperatorError("dimension", `${node.id}税额必须是元`);
    return incomeTax(income.value);
  }
  if (node.op === "cnBonusTaxTable") {
    const bonus = need([take(node.bonus)], node.id)[0];
    if (bonus.unit !== "CNY" || node.unit !== "CNY") throw new OperatorError("dimension", `${node.id}奖金税必须是元`);
    const tax = bonusTax(bonus.value);
    return node.output === "tax" ? tax.tax : tax.net;
  }
  if (node.op === "tieredPackage") {
    const fee = need([take(node.fee)], node.id)[0];
    const included = need([take(node.included)], node.id)[0];
    const usage = need([take(node.usage)], node.id)[0];
    const step = need([take(node.step)], node.id)[0];
    const price = need([take(node.price)], node.id)[0];
    if (fee.unit !== "CNY" || included.unit !== "GB" || usage.unit !== "GB" || step.unit !== "GB" || price.unit !== "CNY/GB" || node.unit !== "CNY") {
      throw new OperatorError("dimension", `${node.id}套餐量纲不一致`);
    }
    return tieredPackageCost(fee.value, included.value, usage.value, step.value, price.value);
  }
  throw new OperatorError("op", `不支持的运算 ${node.op}`);
}

function dimensionOfUnit(unit: string): Record<string, number> {
  const matched = multiplyDimensions(unit, "1");
  if (!matched) throw new OperatorError("dimension", `未知单位 ${unit}`);
  return matched;
}

function unitFromDim(dim: Record<string, number>): string | null {
  const entries = Object.entries(dim).filter(([, value]) => value !== 0);
  const key = entries.map(([name, value]) => `${name}:${value}`).sort().join(",");
  const table: Record<string, string> = {
    "": "1",
    "CNY:1": "CNY",
    "CNY:1,year:-1": "CNY/year",
    "CNY:1,month:-1": "CNY/month",
    "CNY:1,km:-1": "CNY/km",
    "CNY:1,L:-1": "CNY/L",
    "CNY:1,kWh:-1": "CNY/kWh",
    "CNY:1,GB:-1": "CNY/GB",
    "km:1": "km",
    "km:1,year:-1": "km/year",
    "L:1,km:-1": "L/km",
    "kWh:1,km:-1": "kWh/km",
    "GB:1": "GB",
    "GB:1,month:-1": "GB/month",
    "year:1": "year",
    "month:1": "month",
    "ratio_nominal:1": "ratio_nominal_annual",
    "ratio_effective:1": "ratio_effective_annual",
  };
  return table[key] ?? null;
}

export function evaluateScenario(
  spec: CalcSpec,
  choices: { userValues?: Record<string, string>; enabledPatchIds?: string[] } = {},
): Scenario {
  const resolved = resolveInputs(spec, choices.userValues ?? {}, choices.enabledPatchIds ?? []);
  const enabled = new Set(choices.enabledPatchIds ?? []);
  if (resolved.errors.length || resolved.missing.length) {
    return {
      ok: false,
      missing: resolved.missing,
      errors: resolved.errors,
      values: {},
      inputs: resolved.inputs,
      metric: null,
      winner: null,
      ledger: [],
    };
  }
  if (depthOf(spec) > 24) {
    return empty(resolved, [{ code: "depth", message: "计算图深度超过 24" }]);
  }
  const ordered = topo(spec);
  if (!ordered) return empty(resolved, [{ code: "cycle", message: "计算图有环" }]);
  if (reachableInputs(spec, spec.metric.nodeId).size === 0) {
    return empty(resolved, [{ code: "hardcoded", message: "指标没有读入任何原始数字，不能把结论当常量" }]);
  }
  const inputs = new Map<string, Value>();
  for (const input of spec.inputs) {
    const raw = resolved.inputs[input.id];
    if (raw == null) continue;
    inputs.set(input.id, { value: D(raw), unit: input.canonicalUnit });
  }
  const values = new Map<string, Value>();
  try {
    for (const node of ordered) {
      const value = execute(node, values, inputs);
      if (!value.isFinite()) throw new OperatorError("non_finite", `${node.id}结果不是有限数`);
      values.set(node.id, { value, unit: node.unit });
    }
  } catch (error) {
    const known = error instanceof OperatorError ? error : new OperatorError("eval", error instanceof Error ? error.message : "计算失败");
    return empty(resolved, [{ code: known.code, message: known.message }]);
  }
  const metricValue = values.get(spec.metric.nodeId);
  if (!metricValue) return empty(resolved, [{ code: "metric", message: "没有算出指标" }]);
  const winner = metricValue.value.gt(0) ? "A" : metricValue.value.lt(0) ? "B" : "tie";
  const ledger: LedgerRow[] = [];
  for (const node of ordered) {
    if (!node.bill) continue;
    const amount = values.get(node.id)?.value ?? D(0);
    if (node.bill.hideIfZero && amount.isZero()) continue;
    ledger.push({
      id: node.id,
      label: node.bill.label,
      amount: amount.toFixed(),
      unit: node.unit,
      patchId: node.bill.patchId,
      highlight: Boolean(node.bill.patchId && enabled.has(node.bill.patchId)),
    });
  }
  const out: Record<string, string> = {};
  for (const [id, item] of values) out[id] = item.value.toFixed();
  return {
    ok: true,
    missing: [],
    errors: [],
    values: out,
    inputs: resolved.inputs,
    metric: metricValue.value.toFixed(),
    winner,
    ledger,
  };
}

function empty(resolved: { inputs: Record<string, string> }, errors: Scenario["errors"]): Scenario {
  return { ok: false, missing: [], errors, values: {}, inputs: resolved.inputs, metric: null, winner: null, ledger: [] };
}

function toleranceOf(precision: "fen" | "yuan" | "approx", expected: Decimal): Decimal {
  if (precision === "fen") return D(0);
  if (precision === "yuan") return D("0.5");
  if (expected.isZero()) return D("0.5");
  return expected.abs().mul("0.02");
}

export function compareCheck(actualRaw: string, expectedRaw: string, precision: "fen" | "yuan" | "approx"): Omit<Check, "exampleId" | "label" | "targetNodeId"> {
  const actual = precision === "fen" ? roundFen(D(actualRaw)) : D(actualRaw);
  const expected = precision === "fen" ? roundFen(D(expectedRaw)) : D(expectedRaw);
  const diff = actual.minus(expected);
  const tolerance = toleranceOf(precision, expected);
  let code = "pass";
  let pass = diff.abs().lte(tolerance);
  if (!expected.isZero() && !actual.isZero() && expected.s !== actual.s) {
    pass = false;
    code = "sign";
  } else if (!pass) {
    code = "mismatch";
  } else if (precision === "approx" && !expected.isZero()) {
    const band = expected.abs().mul("0.02");
    if (band.gte(expected.abs())) {
      pass = false;
      code = "approx_crosses_zero";
    } else code = "approx";
  }
  return {
    expected: expected.toFixed(),
    actual: actual.toFixed(),
    diff: diff.toFixed(),
    tolerance: tolerance.toFixed(),
    pass,
    code,
  };
}

export function buildReport(spec: CalcSpec): Report {
  const author = evaluateScenario(spec, {});
  const reasons: Report["reasons"] = [...author.errors];
  const checks: Check[] = [];
  if (author.ok) {
    for (const example of spec.examples) {
      const scenario = evaluateScenario(spec, {
        userValues: example.inputOverrides,
        enabledPatchIds: example.enabledPatchIds,
      });
      const actual = scenario.values[example.targetNodeId] ?? null;
      if (!scenario.ok || actual == null) {
        checks.push({
          exampleId: example.id,
          label: example.label,
          targetNodeId: example.targetNodeId,
          expected: example.expected,
          actual,
          diff: null,
          tolerance: "0",
          pass: false,
          code: scenario.errors[0]?.code ?? "missing",
        });
        reasons.push({ code: "example", message: `${example.label}没能算出` });
        continue;
      }
      const compared = compareCheck(actual, example.expected, example.precision);
      checks.push({ exampleId: example.id, label: example.label, targetNodeId: example.targetNodeId, ...compared });
      if (!compared.pass) {
        reasons.push({
          code: compared.code,
          message: compared.code === "sign"
            ? `${example.label}的方向和原文相反`
            : `${example.label}对不上：原文 ${example.expected}，算得 ${compared.actual}`,
        });
      }
    }
  }
  let status: Report["status"] = "verified";
  if (!author.ok && author.errors.length) status = "blocked";
  else if (checks.some((check) => !check.pass && check.code === "sign")) status = "blocked";
  else if (checks.some((check) => !check.pass)) status = "blocked";
  else if (!author.ok && author.missing.length) {
    status = "conditional";
    reasons.push({ code: "missing", message: author.missing.map((item) => item.message).join("；") });
  } else if (spec.examples.length === 0) {
    status = "conditional";
    reasons.push({ code: "no_author_example", message: "原文没有给出可核对的原例，这是按补齐条件的试算" });
  }
  if (status === "verified" && author.winner && spec.examples.every((example) => example.targetNodeId !== spec.metric.nodeId)) {
    reasons.push({ code: "derived", message: "原例指标吻合范围之外的净差额是推演所得" });
  }
  return { status, reasons, missing: author.missing, checks, author };
}
