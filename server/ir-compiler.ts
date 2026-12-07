import Decimal from "decimal.js";
import {
  ENGINE_VERSION,
  RULE_SET_VERSIONS,
  UNIT_NAMES,
  dimensionMatches,
  divideDimensions,
  isUnit,
  multiplyDimensions,
  sameDimension,
  sourceHashOf,
  type UnitName,
} from "../packages/engine/index.ts";

export interface CompactInput {
  id: string;
  label: string;
  rawText?: string;
  rawUnit?: string;
  value?: string | number | null;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  quote?: string;
  source?: "answer" | "comment1" | "comment2" | "comment3";
  rateBasis?: "nominal_annual" | "effective_annual" | null;
}

export interface CompactStep {
  id: string;
  label: string;
  expr: string;
  unit?: string;
  showInBill?: boolean;
  patchId?: string | null;
}

export interface CompactPatch {
  id: string;
  label: string;
  commentIndex: number; // 1-based
  quote?: string;
  inputId: string;
  mode: "set" | "delta";
  value: string | number;
}

export interface CompactClaimed {
  nodeId: string;
  label?: string;
  value: string | number;
  unit?: string;
  precision?: "fen" | "yuan" | "approx";
  quote?: string;
}

export interface CompactIR {
  blocked?: boolean;
  reason?: string;
  title?: string;
  seatLabel?: string;
  aName?: string;
  bName?: string;
  aWins?: string;
  bWins?: string;
  tie?: string;
  periodLabel?: string;
  formulaText?: string;
  keyQuote?: string;
  inputs?: CompactInput[];
  steps?: CompactStep[];
  patches?: CompactPatch[];
  metricId?: string;
  axisInputId?: string;
  claimed?: CompactClaimed | CompactClaimed[] | null;
  softFactors?: { text: string; quote?: string }[];
}

const HUMAN_UNIT_MAP: Record<string, { unit: UnitName; factor: string; display: string }> = {
  cny: { unit: "CNY", factor: "1", display: "元" },
  "元": { unit: "CNY", factor: "1", display: "元" },
  "块": { unit: "CNY", factor: "1", display: "元" },
  "万元": { unit: "CNY", factor: "10000", display: "万元" },
  "万": { unit: "CNY", factor: "10000", display: "万元" },
  "cny/year": { unit: "CNY/year", factor: "1", display: "元/年" },
  "元/年": { unit: "CNY/year", factor: "1", display: "元/年" },
  "万元/年": { unit: "CNY/year", factor: "10000", display: "万元/年" },
  "cny/month": { unit: "CNY/month", factor: "1", display: "元/月" },
  "元/月": { unit: "CNY/month", factor: "1", display: "元/月" },
  "cny/day": { unit: "CNY/day", factor: "1", display: "元/天" },
  "元/天": { unit: "CNY/day", factor: "1", display: "元/天" },
  "cny/hour": { unit: "CNY/hour", factor: "1", display: "元/小时" },
  "元/小时": { unit: "CNY/hour", factor: "1", display: "元/小时" },
  "cny/km": { unit: "CNY/km", factor: "1", display: "元/公里" },
  "元/公里": { unit: "CNY/km", factor: "1", display: "元/公里" },
  "元/km": { unit: "CNY/km", factor: "1", display: "元/公里" },
  "cny/l": { unit: "CNY/L", factor: "1", display: "元/升" },
  "元/升": { unit: "CNY/L", factor: "1", display: "元/升" },
  "cny/kwh": { unit: "CNY/kWh", factor: "1", display: "元/度" },
  "元/度": { unit: "CNY/kWh", factor: "1", display: "元/度" },
  "元/kwh": { unit: "CNY/kWh", factor: "1", display: "元/度" },
  "cny/gb": { unit: "CNY/GB", factor: "1", display: "元/GB" },
  "元/gb": { unit: "CNY/GB", factor: "1", display: "元/GB" },
  "cny/unit": { unit: "CNY/unit", factor: "1", display: "元/次" },
  "元/杯": { unit: "CNY/unit", factor: "1", display: "元/杯" },
  "元/次": { unit: "CNY/unit", factor: "1", display: "元/次" },
  "元/个": { unit: "CNY/unit", factor: "1", display: "元/个" },
  "元/件": { unit: "CNY/unit", factor: "1", display: "元/件" },
  km: { unit: "km", factor: "1", display: "公里" },
  "公里": { unit: "km", factor: "1", display: "公里" },
  "万公里": { unit: "km", factor: "10000", display: "万公里" },
  "km/year": { unit: "km/year", factor: "1", display: "公里/年" },
  "公里/年": { unit: "km/year", factor: "1", display: "公里/年" },
  "万公里/年": { unit: "km/year", factor: "10000", display: "万公里/年" },
  "l/km": { unit: "L/km", factor: "1", display: "升/公里" },
  "l/100km": { unit: "L/km", factor: "0.01", display: "升/百公里" },
  "升/百公里": { unit: "L/km", factor: "0.01", display: "升/百公里" },
  "升/100公里": { unit: "L/km", factor: "0.01", display: "升/百公里" },
  kwh: { unit: "kWh", factor: "1", display: "度" },
  "度": { unit: "kWh", factor: "1", display: "度" },
  "kwh/km": { unit: "kWh/km", factor: "1", display: "度/公里" },
  "kwh/100km": { unit: "kWh/km", factor: "0.01", display: "度/百公里" },
  "度/百公里": { unit: "kWh/km", factor: "0.01", display: "度/百公里" },
  "度/100公里": { unit: "kWh/km", factor: "0.01", display: "度/百公里" },
  "kwh/year": { unit: "kWh/year", factor: "1", display: "度/年" },
  "度/年": { unit: "kWh/year", factor: "1", display: "度/年" },
  "kwh/day": { unit: "kWh/day", factor: "1", display: "度/天" },
  "度/天": { unit: "kWh/day", factor: "1", display: "度/天" },
  "kwh/hour": { unit: "kWh/hour", factor: "1", display: "度/小时" },
  "度/小时": { unit: "kWh/hour", factor: "1", display: "度/小时" },
  "度/h": { unit: "kWh/hour", factor: "1", display: "度/小时" },
  gb: { unit: "GB", factor: "1", display: "GB" },
  "gb/month": { unit: "GB/month", factor: "1", display: "GB/月" },
  "gb/月": { unit: "GB/month", factor: "1", display: "GB/月" },
  year: { unit: "year", factor: "1", display: "年" },
  "年": { unit: "year", factor: "1", display: "年" },
  month: { unit: "month", factor: "1", display: "月" },
  "月": { unit: "month", factor: "1", display: "月" },
  "个月": { unit: "month", factor: "1", display: "个月" },
  "期": { unit: "month", factor: "1", display: "期" },
  week: { unit: "week", factor: "1", display: "周" },
  "周": { unit: "week", factor: "1", display: "周" },
  "星期": { unit: "week", factor: "1", display: "周" },
  day: { unit: "day", factor: "1", display: "天" },
  d: { unit: "day", factor: "1", display: "天" },
  "天": { unit: "day", factor: "1", display: "天" },
  "day/year": { unit: "day/year", factor: "1", display: "天/年" },
  "天/年": { unit: "day/year", factor: "1", display: "天/年" },
  hour: { unit: "hour", factor: "1", display: "小时" },
  h: { unit: "hour", factor: "1", display: "小时" },
  "小时": { unit: "hour", factor: "1", display: "小时" },
  "hour/day": { unit: "hour/day", factor: "1", display: "小时/天" },
  "小时/天": { unit: "hour/day", factor: "1", display: "小时/天" },
  unit: { unit: "unit", factor: "1", display: "次" },
  "杯": { unit: "unit", factor: "1", display: "杯" },
  "次": { unit: "unit", factor: "1", display: "次" },
  "个": { unit: "unit", factor: "1", display: "个" },
  "件": { unit: "unit", factor: "1", display: "件" },
  "unit/year": { unit: "unit/year", factor: "1", display: "次/年" },
  "杯/年": { unit: "unit/year", factor: "1", display: "杯/年" },
  "次/年": { unit: "unit/year", factor: "1", display: "次/年" },
  "unit/month": { unit: "unit/month", factor: "1", display: "次/月" },
  "杯/月": { unit: "unit/month", factor: "1", display: "杯/月" },
  "次/月": { unit: "unit/month", factor: "1", display: "次/月" },
  "unit/week": { unit: "unit/week", factor: "1", display: "次/周" },
  "次/周": { unit: "unit/week", factor: "1", display: "次/周" },
  "杯/周": { unit: "unit/week", factor: "1", display: "杯/周" },
  "unit/day": { unit: "unit/day", factor: "1", display: "次/天" },
  "杯/天": { unit: "unit/day", factor: "1", display: "杯/天" },
  "次/天": { unit: "unit/day", factor: "1", display: "次/天" },
  "1": { unit: "1", factor: "1", display: "" },
  "%": { unit: "1", factor: "0.01", display: "%" },
  "ratio_nominal_annual": { unit: "ratio_nominal_annual", factor: "1", display: "%" },
  "ratio_effective_annual": { unit: "ratio_effective_annual", factor: "1", display: "%" },
};

function mapUnit(raw?: string): { unit: UnitName; factor: string; display: string } {
  if (!raw || !raw.trim()) return { unit: "1", factor: "1", display: "" };
  const trimmed = raw.trim();
  if (isUnit(trimmed)) {
    const mapped = HUMAN_UNIT_MAP[trimmed.toLowerCase()];
    return mapped ?? { unit: trimmed, factor: "1", display: trimmed };
  }
  const hit = HUMAN_UNIT_MAP[trimmed.toLowerCase()];
  if (hit) return hit;
  return { unit: "1", factor: "1", display: trimmed };
}

function cleanId(raw: string, fallback: string): string {
  const cleaned = raw.replace(/[^A-Za-z0-9_-]/g, "_").replace(/^[^A-Za-z]+/, "");
  return cleaned || fallback;
}

function numStr(val: string | number | null | undefined): string | null {
  if (val == null || val === "") return null;
  const s = String(val).replace(/[,，\s]/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return new Decimal(s).toFixed();
}

function splitParagraphs(text: string): string[] {
  const norm = text.replace(/\r\n?/g, "\n").trim();
  const list = norm.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  return list.length ? list : [norm || "（空）"];
}

function findUnitForDim(dim: Record<string, number>): UnitName {
  for (const name of UNIT_NAMES) {
    if (dimensionMatches(name, dim)) return name;
  }
  return "1";
}

// Safe recursive-descent arithmetic parser -> discriminated-union AstNodes (ZERO eval)
type Token = { kind: "num" | "id" | "op" | "lparen" | "rparen" | "comma"; text: string };
type ExprAst =
  | { kind: "num"; value: string }
  | { kind: "ref"; id: string }
  | { kind: "bin"; op: "+" | "-" | "*" | "/"; left: ExprAst; right: ExprAst }
  | { kind: "call"; fn: "min" | "max" | "ceilStep"; args: ExprAst[] };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === "(") { tokens.push({ kind: "lparen", text: ch }); i += 1; continue; }
    if (ch === ")") { tokens.push({ kind: "rparen", text: ch }); i += 1; continue; }
    if (ch === ",") { tokens.push({ kind: "comma", text: ch }); i += 1; continue; }
    if ("+-*/×÷−".includes(ch)) {
      const norm = ch === "×" ? "*" : ch === "÷" ? "/" : ch === "−" ? "-" : ch;
      tokens.push({ kind: "op", text: norm });
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < expr.length && /[0-9.]/.test(expr[j])) j += 1;
      tokens.push({ kind: "num", text: expr.slice(i, j) });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < expr.length && /[A-Za-z0-9_-]/.test(expr[j])) j += 1;
      tokens.push({ kind: "id", text: expr.slice(i, j) });
      i = j;
      continue;
    }
    throw new Error(`公式含不支持字符：${ch}`);
  }
  return tokens;
}

function parseExpr(expr: string): ExprAst {
  const tokens = tokenize(expr);
  let pos = 0;
  const peek = () => tokens[pos];
  const take = () => tokens[pos++];

  function parseAdd(): ExprAst {
    let left = parseMul();
    while (peek()?.kind === "op" && (peek().text === "+" || peek().text === "-")) {
      const op = take().text as "+" | "-";
      left = { kind: "bin", op, left, right: parseMul() };
    }
    return left;
  }

  function parseMul(): ExprAst {
    let left = parseUnary();
    while (peek()?.kind === "op" && (peek().text === "*" || peek().text === "/")) {
      const op = take().text as "*" | "/";
      left = { kind: "bin", op, left, right: parseUnary() };
    }
    return left;
  }

  function parseUnary(): ExprAst {
    if (peek()?.kind === "op" && peek().text === "-") {
      take();
      const inner = parseUnary();
      if (inner.kind === "num") return { kind: "num", value: new Decimal(inner.value).neg().toFixed() };
      return { kind: "bin", op: "-", left: { kind: "num", value: "0" }, right: inner };
    }
    return parsePrimary();
  }

  function parsePrimary(): ExprAst {
    const t = peek();
    if (!t) throw new Error("公式不完整");
    if (t.kind === "num") {
      take();
      return { kind: "num", value: new Decimal(t.text).toFixed() };
    }
    if (t.kind === "id") {
      take();
      if (peek()?.kind === "lparen") {
        if (t.text !== "min" && t.text !== "max" && t.text !== "ceilStep") {
          throw new Error(`不支持的函数：${t.text}`);
        }
        take(); // (
        const args: ExprAst[] = [parseAdd()];
        while (peek()?.kind === "comma") {
          take();
          args.push(parseAdd());
        }
        if (take()?.kind !== "rparen") throw new Error("函数缺少右括号");
        return { kind: "call", fn: t.text, args };
      }
      return { kind: "ref", id: t.text };
    }
    if (t.kind === "lparen") {
      take();
      const inner = parseAdd();
      if (take()?.kind !== "rparen") throw new Error("缺少右括号");
      return inner;
    }
    throw new Error(`意外的公式记号：${t.text}`);
  }

  const ast = parseAdd();
  if (pos !== tokens.length) throw new Error(`公式末尾有多余内容：${tokens[pos].text}`);
  return ast;
}

export function compileCompactIrToSpec(
  ir: CompactIR,
  ctx: { answerText: string; comments: string[]; answerUrl: string },
): Record<string, unknown> {
  try {
    return buildSpecFromIr(ir, ctx, false);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    // Preserve strict dimensional rejection for explicit incompatible add/sub (e.g. km + CNY)
    if (msg.startsWith("不同量纲不能相加减")) throw err;
    // Retry with scalar-normalized non-money units so everyday compound units (次/周 × 52周 × 元/次) compile cleanly
    return buildSpecFromIr(ir, ctx, true);
  }
}

function buildSpecFromIr(
  ir: CompactIR,
  ctx: { answerText: string; comments: string[]; answerUrl: string },
  scalarFallback: boolean,
): Record<string, unknown> {
  if (!ir.inputs?.length || !ir.steps?.length || !ir.metricId) {
    throw new Error("紧凑结构缺少 inputs / steps / metricId");
  }
  const today = new Date().toISOString().slice(0, 10);
  const answerParas = splitParagraphs(ctx.answerText);
  const sources: Record<string, unknown>[] = [
    {
      id: "src-answer",
      kind: "paste",
      parentAnswerId: null,
      url: ctx.answerUrl || null,
      author: null,
      authorLabel: "你粘贴的文字",
      snapshotDate: today,
      paragraphs: answerParas,
    },
  ];
  ctx.comments.forEach((c, idx) => {
    sources.push({
      id: `src-comment-${idx + 1}`,
      kind: "comment",
      parentAnswerId: "src-answer",
      url: null,
      author: null,
      authorLabel: `你粘贴的评论 ${idx + 1}`,
      snapshotDate: today,
      paragraphs: splitParagraphs(c),
    });
  });

  const spans: { id: string; sourceId: string; paragraph: number; start: number; end: number; quote: string }[] = [];
  const spanMap = new Map<string, string>(); // sourceId|quote -> spanId

  function ensureSpan(sourceId: string, preferredQuote?: string): string {
    const src = sources.find((s) => s.id === sourceId) ?? sources[0];
    const paras = src.paragraphs as string[];
    const q = (preferredQuote ?? "").trim();
    if (q) {
      for (let p = 0; p < paras.length; p += 1) {
        const idx = paras[p].indexOf(q);
        if (idx >= 0) {
          const key = `${src.id}|${p}|${idx}|${q}`;
          const existing = spanMap.get(key);
          if (existing) return existing;
          const sid = `sp-${spans.length + 1}`;
          spans.push({ id: sid, sourceId: src.id as string, paragraph: p, start: idx, end: idx + q.length, quote: q });
          spanMap.set(key, sid);
          return sid;
        }
      }
      // Search across all sources if model pointed to wrong source
      for (const alt of sources) {
        const ap = alt.paragraphs as string[];
        for (let p = 0; p < ap.length; p += 1) {
          const idx = ap[p].indexOf(q);
          if (idx >= 0) {
            const key = `${alt.id}|${p}|${idx}|${q}`;
            const existing = spanMap.get(key);
            if (existing) return existing;
            const sid = `sp-${spans.length + 1}`;
            spans.push({ id: sid, sourceId: alt.id as string, paragraph: p, start: idx, end: idx + q.length, quote: q });
            spanMap.set(key, sid);
            return sid;
          }
        }
      }
    }
    // Fallback to whole first paragraph of target source (strictly verbatim from real input!)
    const fallbackQuote = paras[0].slice(0, Math.min(paras[0].length, 240));
    const key = `${src.id}|0|0|${fallbackQuote}`;
    const existing = spanMap.get(key);
    if (existing) return existing;
    const sid = `sp-${spans.length + 1}`;
    spans.push({ id: sid, sourceId: src.id as string, paragraph: 0, start: 0, end: fallbackQuote.length, quote: fallbackQuote });
    spanMap.set(key, sid);
    return sid;
  }

  const mainSpanId = ensureSpan("src-answer", ir.keyQuote);

  // Build inputs & track canonical units
  const unitOf = new Map<string, UnitName>();
  const idMap = new Map<string, string>();
  const inputs = ir.inputs.map((inp, idx) => {
    const id = cleanId(inp.id, `in_${idx + 1}`);
    idMap.set(inp.id, id);
    const mappedRaw = mapUnit(inp.rawUnit);
    const mapped =
      scalarFallback && mappedRaw.unit !== "CNY"
        ? { unit: (mappedRaw.unit.startsWith("CNY/") ? "CNY" : "1") as UnitName, factor: mappedRaw.factor, display: mappedRaw.display }
        : mappedRaw;
    const rawNum = numStr(inp.value);
    const canonicalVal = rawNum != null ? new Decimal(rawNum).mul(mapped.factor).toFixed() : null;
    const baseNum = canonicalVal != null ? new Decimal(canonicalVal).abs() : new Decimal(100);
    const cMin = numStr(inp.min) != null ? new Decimal(numStr(inp.min)!).mul(mapped.factor).toFixed() : "0";
    const defaultMax = baseNum.isZero() ? new Decimal(100) : baseNum.mul(4);
    const cMaxRaw = numStr(inp.max) != null ? new Decimal(numStr(inp.max)!).mul(mapped.factor) : defaultMax;
    const cMax = (canonicalVal != null && new Decimal(canonicalVal).gt(cMaxRaw) ? new Decimal(canonicalVal).mul(2) : cMaxRaw).toFixed();
    const dStep = numStr(inp.step) ?? (mapped.unit === "year" || mapped.unit === "month" || mapped.unit === "day" || mapped.unit === "unit" ? "1" : baseNum.gte(1000) ? "100" : baseNum.gte(10) ? "1" : "0.1");
    const srcId = inp.source === "comment1" ? "src-comment-1" : inp.source === "comment2" ? "src-comment-2" : inp.source === "comment3" ? "src-comment-3" : "src-answer";
    const spanId = ensureSpan(srcId, inp.quote);
    unitOf.set(id, mapped.unit);
    return {
      id,
      label: inp.label || id,
      type: "number" as const,
      rawText: inp.rawText ?? (rawNum ?? ""),
      rawUnit: inp.rawUnit ?? mapped.display,
      canonicalUnit: mapped.unit,
      displayUnit: mapped.display,
      toCanonicalFactor: mapped.factor,
      authorValue: canonicalVal,
      canonicalMin: cMin,
      canonicalMax: new Decimal(cMax).lte(cMin) ? new Decimal(cMin).plus(100).toFixed() : cMax,
      displayStep: dStep,
      required: true,
      sourceSpanId: spanId,
      sourceKind: srcId.startsWith("src-comment") ? ("comment" as const) : ("paste" as const),
      rateBasis: inp.rateBasis ?? null,
      bill: null,
    };
  });

  // Compile arithmetic steps into strict CalcSpec AST nodes with automatic dimension inference
  const nodes: Record<string, unknown>[] = [];
  let tempCounter = 0;

  function emitAst(
    ast: ExprAst,
    targetId: string | null,
    targetLabel: string | null,
    preferredUnit: UnitName | null,
    spanId: string,
    showInBill: boolean,
    patchId: string | null,
  ): { arg: { ref: string } | { const: string; unit: UnitName }; unit: UnitName } {
    if (ast.kind === "num") {
      return { arg: { const: ast.value, unit: preferredUnit ?? "1" }, unit: preferredUnit ?? "1" };
    }
    if (ast.kind === "ref") {
      const resolved = idMap.get(ast.id) ?? cleanId(ast.id, ast.id);
      const u = unitOf.get(resolved);
      if (!u) throw new Error(`公式引用了未定义变量：${ast.id}`);
      if (targetId) {
        // Alias step
        const nodeUnit = preferredUnit && sameDimension(preferredUnit, u) ? preferredUnit : u;
        nodes.push({
          id: targetId,
          op: "add",
          args: [{ ref: resolved }, { const: "0", unit: nodeUnit }],
          unit: nodeUnit,
          spanIds: [spanId],
          bill: showInBill ? { label: targetLabel || targetId, patchId, hideIfZero: false } : null,
        });
        unitOf.set(targetId, nodeUnit);
        return { arg: { ref: targetId }, unit: nodeUnit };
      }
      return { arg: { ref: resolved }, unit: u };
    }
    if (ast.kind === "call") {
      const id = targetId ?? `tmp_${++tempCounter}`;
      if (ast.fn === "ceilStep") {
        if (ast.args.length !== 2) throw new Error("ceilStep 需要 2 个参数");
        const val = emitAst(ast.args[0], null, null, null, spanId, false, null);
        const st = emitAst(ast.args[1], null, null, val.unit, spanId, false, null);
        const nodeUnit = preferredUnit && sameDimension(preferredUnit, val.unit) ? preferredUnit : val.unit;
        nodes.push({
          id,
          op: "ceilStep",
          value: val.arg,
          step: st.arg,
          unit: nodeUnit,
          spanIds: [spanId],
          bill: showInBill ? { label: targetLabel || id, patchId, hideIfZero: false } : null,
        });
        unitOf.set(id, nodeUnit);
        return { arg: { ref: id }, unit: nodeUnit };
      }
      const compiledArgs = ast.args.map((a) => emitAst(a, null, null, preferredUnit, spanId, false, null));
      const baseUnit = compiledArgs[0].unit;
      // Align consts to baseUnit
      const finalArgs = compiledArgs.map((item) => ("const" in item.arg ? { const: item.arg.const, unit: baseUnit } : item.arg));
      nodes.push({
        id,
        op: ast.fn,
        args: finalArgs,
        unit: baseUnit,
        spanIds: [spanId],
        bill: showInBill ? { label: targetLabel || id, patchId, hideIfZero: false } : null,
      });
      unitOf.set(id, baseUnit);
      return { arg: { ref: id }, unit: baseUnit };
    }
    // Binary op
    if (ast.op === "*") {
      // Flatten associative multiplication chain and greedily pair factors whose product lands in UNIT_NAMES
      const factors: ExprAst[] = [];
      const collectMul = (node: ExprAst) => {
        if (node.kind === "bin" && node.op === "*") {
          collectMul(node.left);
          collectMul(node.right);
        } else {
          factors.push(node);
        }
      };
      collectMul(ast);
      const compiled = factors.map((f) => emitAst(f, null, null, null, spanId, false, null));
      while (compiled.length > 1) {
        let bestI = 0;
        let bestJ = 1;
        let bestUnit: UnitName | null = null;
        for (let i = 0; i < compiled.length && !bestUnit; i += 1) {
          for (let j = i + 1; j < compiled.length; j += 1) {
            const dim = multiplyDimensions(compiled[i].unit, compiled[j].unit);
            if (!dim) continue;
            for (const name of UNIT_NAMES) {
              if (dimensionMatches(name, dim)) {
                bestI = i;
                bestJ = j;
                bestUnit = name;
                break;
              }
            }
            if (bestUnit) break;
          }
        }
        const a = compiled[bestI];
        const b = compiled[bestJ];
        const isLast = compiled.length === 2;
        const prodDim = multiplyDimensions(a.unit, b.unit);
        let nodeUnit: UnitName | null = bestUnit;
        if (isLast && preferredUnit && prodDim && dimensionMatches(preferredUnit, prodDim)) {
          nodeUnit = preferredUnit;
        }
        if (!nodeUnit) {
          throw new Error(`量纲乘积不在白名单单位内：${a.unit} × ${b.unit}，请调整输入 rawUnit 使每步乘积可约简`);
        }
        const nodeId = isLast && targetId ? targetId : `tmp_${++tempCounter}`;
        nodes.push({
          id: nodeId,
          op: "mul",
          args: [a.arg, b.arg],
          unit: nodeUnit,
          spanIds: [spanId],
          bill: isLast && showInBill ? { label: targetLabel || nodeId, patchId, hideIfZero: false } : null,
        });
        unitOf.set(nodeId, nodeUnit);
        compiled.splice(bestJ, 1);
        compiled.splice(bestI, 1, { arg: { ref: nodeId }, unit: nodeUnit });
      }
      return compiled[0];
    }
    const id = targetId ?? `tmp_${++tempCounter}`;
    const left = emitAst(ast.left, null, null, null, spanId, false, null);
    const right = emitAst(ast.right, null, null, ast.op === "+" || ast.op === "-" ? left.unit : null, spanId, false, null);
    let outUnit: UnitName = "1";
    let leftArg = left.arg;
    let rightArg = right.arg;
    if (ast.op === "+" || ast.op === "-") {
      if ("const" in leftArg && !("const" in rightArg)) {
        leftArg = { const: leftArg.const, unit: right.unit };
        outUnit = right.unit;
      } else if ("const" in rightArg && !("const" in leftArg)) {
        rightArg = { const: rightArg.const, unit: left.unit };
        outUnit = left.unit;
      } else {
        if (!sameDimension(left.unit, right.unit)) {
          // If one side was mapped to dimensionless "1" only because the model omitted a compound unit, prefer the dimensional side
          if (left.unit === "1") outUnit = right.unit;
          else if (right.unit === "1") outUnit = left.unit;
          else throw new Error(`不同量纲不能相加减：${left.unit} 与 ${right.unit}`);
        } else {
          outUnit = left.unit;
        }
      }
      const opName = ast.op === "+" ? "add" : "sub";
      nodes.push({
        id,
        op: opName,
        args: [leftArg, rightArg],
        unit: outUnit,
        spanIds: [spanId],
        bill: showInBill ? { label: targetLabel || id, patchId, hideIfZero: false } : null,
      });
      unitOf.set(id, outUnit);
      return { arg: { ref: id }, unit: outUnit };
    }
    // div
    const divDim = divideDimensions(left.unit, right.unit);
    outUnit = divDim ? findUnitForDim(divDim) : "1";
    if (preferredUnit && divDim && dimensionMatches(preferredUnit, divDim)) outUnit = preferredUnit;
    nodes.push({
      id,
      op: "div",
      args: [leftArg, rightArg],
      unit: outUnit,
      spanIds: [spanId],
      bill: showInBill ? { label: targetLabel || id, patchId, hideIfZero: false } : null,
    });
    unitOf.set(id, outUnit);
    return { arg: { ref: id }, unit: outUnit };
  }

  for (let i = 0; i < ir.steps.length; i += 1) {
    const step = ir.steps[i];
    const sid = cleanId(step.id, `step_${i + 1}`);
    idMap.set(step.id, sid);
    const prefRaw = step.unit ? mapUnit(step.unit).unit : null;
    const pref = scalarFallback && prefRaw && prefRaw !== "CNY" ? (prefRaw.startsWith("CNY/") ? "CNY" : "1") : prefRaw;
    const ast = parseExpr(step.expr);
    const isMetric = step.id === ir.metricId || sid === ir.metricId;
    emitAst(ast, sid, step.label || sid, pref, mainSpanId, step.showInBill ?? isMetric, step.patchId ?? null);
  }

  const metricNodeId = idMap.get(ir.metricId) ?? cleanId(ir.metricId, ir.metricId);
  if (!unitOf.has(metricNodeId)) throw new Error(`找不到结果节点 ${ir.metricId}`);

  // If unit inference ended up with "1" on intermediate/non-matching dimensions because of uncommon units, fail fast via engine's own validator!
  const axisId = ir.axisInputId ? (idMap.get(ir.axisInputId) ?? inputs[0].id) : inputs[0].id;
  const axisInput = inputs.find((x) => x.id === axisId) ?? inputs[0];

  const patches = (ir.patches ?? [])
    .filter((p) => p.commentIndex >= 1 && p.commentIndex <= ctx.comments.length)
    .map((p, idx) => {
      const targetInputId = idMap.get(p.inputId) ?? cleanId(p.inputId, p.inputId);
      const targetInput = inputs.find((x) => x.id === targetInputId);
      const val = numStr(p.value);
      if (!targetInput || val == null) return null;
      const canonicalVal = new Decimal(val).mul(targetInput.toCanonicalFactor).toFixed();
      const cSpanId = ensureSpan(`src-comment-${p.commentIndex}`, p.quote);
      return {
        id: cleanId(p.id, `patch_${idx + 1}`),
        commentSpanId: cSpanId,
        answerId: "src-answer",
        label: p.label,
        conflictGroup: cleanId(p.id, `grp_${idx + 1}`),
        defaultEnabled: false as const,
        effects: [p.mode === "delta" ? { kind: "delta" as const, inputId: targetInputId, delta: canonicalVal } : { kind: "set" as const, inputId: targetInputId, value: canonicalVal }],
      };
    })
    .filter((x): x is NonNullable<typeof x> => x != null);

  const claimedList = Array.isArray(ir.claimed) ? ir.claimed : ir.claimed ? [ir.claimed] : [];
  const examples = claimedList
    .map((c, idx) => {
      const targetNodeId = idMap.get(c.nodeId) ?? cleanId(c.nodeId, metricNodeId);
      const nodeUnit = unitOf.get(targetNodeId);
      const val = numStr(c.value);
      if (!nodeUnit || val == null) return null;
      const mapped = c.unit ? mapUnit(c.unit) : { unit: nodeUnit, factor: "1", display: "" };
      const expected = new Decimal(val).mul(mapped.factor).toFixed();
      return {
        id: `ex_${idx + 1}`,
        targetNodeId,
        expected,
        unit: nodeUnit,
        precision: c.precision ?? "yuan",
        spanId: ensureSpan("src-answer", c.quote),
        label: c.label ?? "原例结论",
        inputOverrides: {},
        enabledPatchIds: [],
      };
    })
    .filter((x): x is NonNullable<typeof x> => x != null);

  const softFactors = (ir.softFactors ?? []).map((sf, idx) => ({
    id: `sf_${idx + 1}`,
    spanId: ensureSpan("src-answer", sf.quote ?? sf.text),
    text: sf.text,
  }));

  return {
    version: "1",
    engineVersion: ENGINE_VERSION,
    ruleSetVersions: { ...RULE_SET_VERSIONS },
    id: "live-compiled",
    sourceHash: sourceHashOf({ answerText: ctx.answerText, comments: ctx.comments, answerUrl: ctx.answerUrl }),
    origin: "live",
    title: ir.title || "实时编译算账",
    seatLabel: ir.seatLabel || "实时编译",
    sources,
    spans,
    inputs,
    nodes,
    patches,
    examples,
    axes: [
      {
        id: "axis-1",
        inputId: axisInput.id,
        metricNodeId,
        secondaryNodeId: null,
        secondaryLabel: null,
        canonicalMin: axisInput.canonicalMin,
        canonicalMax: axisInput.canonicalMax,
        solverStep: new Decimal(axisInput.displayStep).mul(axisInput.toCanonicalFactor).toFixed(),
        xLabel: axisInput.displayUnit ? `${axisInput.label}（${axisInput.displayUnit}）` : axisInput.label,
        yLabel: `${ir.aWins || "方案 A 占优"}（元）`,
      },
    ],
    metric: { nodeId: metricNodeId, positive: "A" },
    presentation: {
      aName: ir.aName || "方案 A",
      bName: ir.bName || "方案 B",
      aWins: ir.aWins || "方案 A 更省",
      bWins: ir.bWins || "方案 B 更省",
      tie: ir.tie || "两边持平",
      advantageNoun: "差额",
      periodTemplate: ir.periodLabel || "当前周期",
      formula: ir.formulaText || ir.steps.map((s) => `${s.label} = ${s.expr}`).join("；"),
      banner: "本次大模型实时冷编译（所有计算与原例自检由确定性引擎独立执行）",
    },
    softFactors,
    highlights: [{ spanId: mainSpanId, label: axisInput.label, controlId: axisInput.id }],
  };
}
