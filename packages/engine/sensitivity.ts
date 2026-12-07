import Decimal from "decimal.js";
import { evaluateScenario, reachableInputs } from "./evaluate.ts";
import { ANNUAL_TAX_EDGES, BONUS_MONTHLY_EDGES, D } from "./operators.ts";
import type { AstNode, CalcSpec } from "./schema.ts";

export interface PlotPoint {
  x: string;
  y: string;
  marker: "none" | "open" | "closed";
}

export interface PlotSegment {
  points: PlotPoint[];
}

export type Winner = "A" | "B" | "tie";

export interface AxisEvent {
  kind: "crossing" | "jump" | "tieRange" | "touch";
  x0: string;
  x1: string;
  inclusive0: boolean;
  inclusive1: boolean;
  leftWinner: Winner;
  rightWinner: Winner;
  leftValue: string;
  rightValue: string;
  reversal: boolean;
}

export interface Series {
  yLabel: string;
  segments: PlotSegment[];
  events: AxisEvent[];
  samples: { x: string; y: string; winner: Winner }[];
}

export interface Sensitivity {
  sampledOnly: boolean;
  note?: string;
  rootExact: string | null;
  primary: Series;
  secondary?: Series;
}

type Dual = { c: Decimal; k: Decimal };
type Arg = { ref: string; optional?: boolean } | { const: string; unit: string };

function isRef(arg: Arg): arg is { ref: string; optional?: boolean } {
  return "ref" in arg;
}

function winnerOf(value: Decimal): Winner {
  if (value.abs().lte("0.005")) return "tie";
  return value.gt(0) ? "A" : "B";
}

function reversal(left: Winner, right: Winner): boolean {
  return (left === "A" && right === "B") || (left === "B" && right === "A");
}

export function probe(
  spec: CalcSpec,
  userValues: Record<string, string>,
  enabledPatchIds: string[],
  axisInputId: string,
  x: Decimal,
  nodeId: string,
): Decimal | null {
  const scenario = evaluateScenario(spec, {
    userValues: { ...userValues, [axisInputId]: x.toFixed() },
    enabledPatchIds,
  });
  const raw = scenario.values[nodeId];
  return raw == null ? null : D(raw);
}

function depends(spec: CalcSpec, nodeId: string, axisId: string): boolean {
  return reachableInputs(spec, nodeId).has(axisId);
}

function tryAffine(spec: CalcSpec, axisId: string, resolved: Record<string, string>, metricId: string): Dual | null {
  const nodes = new Map(spec.nodes.map((node) => [node.id, node]));
  const memo = new Map<string, Dual | null>();
  const walk = (id: string): Dual | null => {
    if (memo.has(id)) return memo.get(id) ?? null;
    if (id === axisId) return { c: D(0), k: D(1) };
    if (resolved[id] != null && !nodes.has(id)) return { c: D(resolved[id]), k: D(0) };
    const node = nodes.get(id);
    if (!node) return null;
    if (!depends(spec, id, axisId)) {
      const scenario = evaluateScenario(spec, { userValues: resolved });
      const raw = scenario.values[id];
      const dual = raw == null ? null : { c: D(raw), k: D(0) };
      memo.set(id, dual);
      return dual;
    }
    if (node.op !== "add" && node.op !== "sub" && node.op !== "mul" && node.op !== "div") {
      memo.set(id, null);
      return null;
    }
    const read = (arg: Arg): Dual | null => {
      if (isRef(arg)) return walk(arg.ref);
      return { c: D(arg.const), k: D(0) };
    };
    let dual: Dual | null = null;
    if (node.op === "div") {
      const left = read(node.args[0]);
      const right = read(node.args[1]);
      if (!left || !right || !right.k.isZero() || right.c.isZero()) dual = null;
      else dual = { c: left.c.div(right.c), k: left.k.div(right.c) };
    } else {
      const parts = node.args.map(read);
      if (parts.some((part) => part == null)) dual = null;
      else if (node.op === "add") {
        dual = (parts as Dual[]).reduce((acc, part) => ({ c: acc.c.plus(part.c), k: acc.k.plus(part.k) }), { c: D(0), k: D(0) });
      } else if (node.op === "sub") {
        const [first, ...rest] = parts as Dual[];
        dual = rest.reduce((acc, part) => ({ c: acc.c.minus(part.c), k: acc.k.minus(part.k) }), first);
      } else {
        dual = (parts as Dual[]).reduce<Dual | null>((acc, part) => {
          if (!acc) return null;
          if (!acc.k.isZero() && !part.k.isZero()) return null;
          return { c: acc.c.mul(part.c), k: acc.c.mul(part.k).plus(acc.k.mul(part.c)) };
        }, { c: D(1), k: D(0) });
      }
    }
    memo.set(id, dual);
    return dual;
  };
  return walk(metricId);
}

function structuralCuts(spec: CalcSpec, axis: CalcSpec["axes"][number], resolved: Record<string, string>): Decimal[] {
  const min = D(axis.canonicalMin);
  const max = D(axis.canonicalMax);
  const cuts = [min, max];
  const add = (value: Decimal) => {
    if (value.gte(min) && value.lte(max)) cuts.push(value);
  };
  for (const node of spec.nodes) {
    if (!depends(spec, node.id, axis.inputId)) continue;
    if (node.op === "cnBonusTaxTable") {
      for (const edge of BONUS_MONTHLY_EDGES) add(D(edge));
    }
    if (node.op === "cnIncomeTaxTable") {
      const base = constantBesideAxis(spec, node, axis.inputId, resolved);
      if (base) for (const edge of ANNUAL_TAX_EDGES) add(D(edge).minus(base));
    }
    if (node.op === "tieredPackage") {
      let cursor = min.ceil();
      if (cursor.lt(min)) cursor = cursor.plus(1);
      for (; cursor.lte(max); cursor = cursor.plus(1)) add(cursor);
    }
  }
  const unique = [...new Map(cuts.map((cut) => [cut.toFixed(), cut])).values()];
  unique.sort((a, b) => a.comparedTo(b));
  return unique;
}

function constantBesideAxis(spec: CalcSpec, node: AstNode, axisId: string, resolved: Record<string, string>): Decimal | null {
  if (node.op !== "cnIncomeTaxTable") return null;
  const income = node.income;
  if (!("ref" in income)) return null;
  const source = spec.nodes.find((item) => item.id === income.ref);
  if (!source || source.op !== "add") {
    if (income.ref === axisId) return D(0);
    return null;
  }
  for (const arg of source.args) {
    if ("ref" in arg && arg.ref !== axisId && !depends(spec, arg.ref, axisId)) {
      return resolved[arg.ref] != null ? D(resolved[arg.ref]) : null;
    }
  }
  return null;
}

function isJump(left: Decimal, after: Decimal, next: Decimal): boolean {
  const first = after.minus(left).abs();
  const second = next.minus(after).abs();
  return first.gt("0.5") && first.gt(second.mul(5).plus("0.01"));
}

function buildSeries(
  spec: CalcSpec,
  userValues: Record<string, string>,
  patches: string[],
  axis: CalcSpec["axes"][number],
  nodeId: string,
  yLabel: string,
  cuts: Decimal[],
): { series: Series; rootExact: string | null; sampledOnly: boolean; note?: string } {
  const step = D(axis.solverStep);
  const at = (x: Decimal) => probe(spec, userValues, patches, axis.inputId, x, nodeId);
  const segments: PlotSegment[] = [];
  let current: PlotPoint[] = [];
  const flush = () => {
    if (current.length >= 2) segments.push({ points: current });
    else if (current.length === 1) segments.push({ points: [current[0], { ...current[0] }] });
    current = [];
  };
  let rootExact: string | null = null;
  const events: AxisEvent[] = [];
  const affine = nodeId === axis.metricNodeId ? tryAffine(spec, axis.inputId, { ...userValues, ...blankAxis(spec, userValues) }, nodeId) : null;
  const resolvedForAffine = resolveForDual(spec, userValues, patches);
  const dual = nodeId === axis.metricNodeId ? tryAffine(spec, axis.inputId, resolvedForAffine, nodeId) : null;
  void affine;
  if (dual && !dual.k.isZero()) {
    const root = dual.c.neg().div(dual.k);
    if (root.gte(axis.canonicalMin) && root.lte(axis.canonicalMax)) rootExact = root.toFixed();
  }
  for (let index = 0; index < cuts.length - 1; index += 1) {
    const left = cuts[index];
    const right = cuts[index + 1];
    if (right.lte(left)) continue;
    const yLeft = at(left);
    const yRight = at(right);
    if (!yLeft || !yRight) continue;
    const probeX = Decimal.min(left.plus(step), right);
    const yAfter = at(probeX) ?? yLeft;
    const ySecond = at(Decimal.min(probeX.plus(step), right)) ?? yAfter;
    const jumped = probeX.lt(right) && isJump(yLeft, yAfter, ySecond);
    if (jumped) {
      if (current.length === 0) current.push({ x: left.toFixed(), y: yLeft.toFixed(), marker: "closed" });
      else current[current.length - 1] = { x: left.toFixed(), y: yLeft.toFixed(), marker: "closed" };
      flush();
      current.push({ x: left.toFixed(), y: yAfter.toFixed(), marker: "open" });
      current.push({ x: right.toFixed(), y: yRight.toFixed(), marker: "none" });
      events.push({
        kind: "jump",
        x0: left.toFixed(),
        x1: left.toFixed(),
        inclusive0: true,
        inclusive1: false,
        leftWinner: winnerOf(yLeft),
        rightWinner: winnerOf(yAfter),
        leftValue: yLeft.toFixed(),
        rightValue: yAfter.toFixed(),
        reversal: reversal(winnerOf(yLeft), winnerOf(yAfter)),
      });
    } else if (current.length === 0) {
      current.push({ x: left.toFixed(), y: yLeft.toFixed(), marker: "closed" });
      current.push({ x: right.toFixed(), y: yRight.toFixed(), marker: "none" });
    } else {
      current.push({ x: right.toFixed(), y: yRight.toFixed(), marker: "none" });
    }
    const startY = jumped ? yAfter : yLeft;
    if (winnerOf(startY) !== "tie" && winnerOf(yRight) !== "tie" && startY.s !== yRight.s) {
      const root = bisect((x) => at(x) ?? D(0), jumped ? probeX : left, right, step);
      if (root) {
        rootExact = rootExact ?? root.toFixed();
        const leftTick = root.div(step).floor().mul(step);
        const rightTick = leftTick.plus(step);
        const y0 = at(leftTick) ?? startY;
        const y1 = at(Decimal.min(rightTick, D(axis.canonicalMax))) ?? yRight;
        events.push({
          kind: "crossing",
          x0: root.toFixed(),
          x1: root.toFixed(),
          inclusive0: true,
          inclusive1: true,
          leftWinner: winnerOf(y0),
          rightWinner: winnerOf(y1),
          leftValue: y0.toFixed(),
          rightValue: y1.toFixed(),
          reversal: reversal(winnerOf(y0), winnerOf(y1)),
        });
      }
    }
    if (winnerOf(startY) === "tie" && winnerOf(yRight) === "tie" && right.minus(left).gt(step)) {
      events.push({
        kind: "tieRange",
        x0: left.toFixed(),
        x1: right.toFixed(),
        inclusive0: !jumped,
        inclusive1: true,
        leftWinner: "tie",
        rightWinner: "tie",
        leftValue: "0",
        rightValue: "0",
        reversal: false,
      });
    }
  }
  if (current.length) {
    current[current.length - 1] = { ...current[current.length - 1], marker: current[current.length - 1].marker === "none" ? "closed" : current[current.length - 1].marker };
    flush();
  }
  const span = D(axis.canonicalMax).minus(axis.canonicalMin).div(step);
  let sampledOnly = false;
  let note: string | undefined;
  if (!dual && span.gt(20000)) {
    const mono = monotonic(cuts, (x) => at(x));
    if (!mono) {
      sampledOnly = true;
      note = "采样趋势，未验全临界点";
    }
  }
  const samples = sampleTable(spec, userValues, patches, axis, nodeId, cuts);
  return { series: { yLabel, segments, events, samples }, rootExact, sampledOnly, note };
}

function resolveForDual(spec: CalcSpec, userValues: Record<string, string>, patches: string[]): Record<string, string> {
  const scenario = evaluateScenario(spec, { userValues, enabledPatchIds: patches });
  return scenario.inputs;
}

function blankAxis(_spec: CalcSpec, userValues: Record<string, string>): Record<string, string> {
  return userValues;
}

function bisect(fn: (x: Decimal) => Decimal, lo: Decimal, hi: Decimal, step: Decimal): Decimal | null {
  let yLo = fn(lo);
  let yHi = fn(hi);
  if (yLo.isZero()) return lo;
  if (yHi.isZero()) return hi;
  if (yLo.s === yHi.s) return null;
  for (let i = 0; i < 80 && hi.minus(lo).gt(step); i += 1) {
    const mid = lo.plus(hi).div(2);
    const y = fn(mid);
    if (y.isZero()) return mid;
    if (y.s === yLo.s) {
      lo = mid;
      yLo = y;
    } else {
      hi = mid;
      yHi = y;
    }
  }
  return lo.plus(hi).div(2);
}

function monotonic(cuts: Decimal[], at: (x: Decimal) => Decimal | null): boolean {
  let previous: Decimal | null = null;
  let sign = 0;
  for (const cut of cuts) {
    const y = at(cut);
    if (!y || previous == null) {
      previous = y;
      continue;
    }
    const delta = y.minus(previous);
    previous = y;
    if (delta.abs().lte("0.005")) continue;
    const next = delta.s;
    if (sign === 0) sign = next;
    else if (sign !== next) return false;
  }
  return true;
}

function sampleTable(
  spec: CalcSpec,
  userValues: Record<string, string>,
  patches: string[],
  axis: CalcSpec["axes"][number],
  nodeId: string,
  cuts: Decimal[],
): Series["samples"] {
  const picks: Decimal[] = [];
  const min = D(axis.canonicalMin);
  const max = D(axis.canonicalMax);
  for (let i = 0; i <= 4; i += 1) picks.push(min.plus(max.minus(min).mul(i).div(4)));
  for (const cut of cuts) picks.push(cut);
  const unique = [...new Map(picks.map((item) => [item.toFixed(), item])).values()];
  unique.sort((a, b) => a.comparedTo(b));
  return unique.slice(0, 12).flatMap((x) => {
    const y = probe(spec, userValues, patches, axis.inputId, x, nodeId);
    return y ? [{ x: x.toFixed(), y: y.toFixed(), winner: winnerOf(y) }] : [];
  });
}

function denseCuts(axis: CalcSpec["axes"][number], structural: Decimal[]): Decimal[] {
  if (structural.length > 8) return structural;
  const min = D(axis.canonicalMin);
  const max = D(axis.canonicalMax);
  const cuts = [...structural];
  for (let i = 1; i < 32; i += 1) cuts.push(min.plus(max.minus(min).mul(i).div(32)));
  const unique = [...new Map(cuts.map((cut) => [cut.toFixed(), cut])).values()];
  unique.sort((a, b) => a.comparedTo(b));
  return unique;
}

export function analyzeAxis(
  spec: CalcSpec,
  userValues: Record<string, string> = {},
  enabledPatchIds: string[] = [],
  axisIndex = 0,
): Sensitivity {
  const axis = spec.axes[axisIndex] ?? spec.axes[0];
  const structural = structuralCuts(spec, axis, resolveForDual(spec, userValues, enabledPatchIds));
  const cuts = denseCuts(axis, structural);
  const primary = buildSeries(spec, userValues, enabledPatchIds, axis, axis.metricNodeId, axis.yLabel, cuts);
  let secondary: Series | undefined;
  if (axis.secondaryNodeId) {
    secondary = buildSeries(
      spec,
      userValues,
      enabledPatchIds,
      axis,
      axis.secondaryNodeId,
      axis.secondaryLabel ?? "副图",
      cuts,
    ).series;
  }
  return {
    sampledOnly: primary.sampledOnly,
    note: primary.note,
    rootExact: primary.rootExact,
    primary: primary.series,
    secondary,
  };
}
