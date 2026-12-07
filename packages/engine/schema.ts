import { z } from "zod";
import { isUnit } from "./units.ts";

export const ENGINE_VERSION = "1.0.0";
export const RULE_SET_VERSIONS = {
  loanCashflow: "p0-fixed-equal-installment-2026",
  cnIncomeTaxTable: "iit-annual-v1",
  cnBonusTaxTable: "sat-2023-no30",
  tieredPackage: "ceil-gb-v1",
} as const;

const DecimalString = z.string().regex(/^-?\d+(\.\d+)?$/);
const Id = z.string().regex(/^[A-Za-z][A-Za-z0-9_-]*$/);

const Bill = z
  .object({
    label: z.string().min(1),
    patchId: z.string().nullable(),
    hideIfZero: z.boolean(),
  })
  .strict();

const Arg = z.union([
  z.object({ ref: Id, optional: z.boolean().optional() }).strict(),
  z.object({ const: DecimalString, unit: z.string() }).strict(),
]);

const nodeBase = {
  id: Id,
  spanIds: z.array(Id).min(1),
  bill: Bill.nullable(),
};

function node<T extends z.ZodRawShape>(shape: T) {
  return z.object({ ...nodeBase, ...shape }).strict();
}

const AstNode = z.discriminatedUnion("op", [
  node({ op: z.enum(["add", "sub", "mul", "min", "max"]), args: z.array(Arg).min(2), unit: z.string() }),
  node({ op: z.literal("div"), args: z.tuple([Arg, Arg]), unit: z.string() }),
  node({ op: z.literal("ceilStep"), value: Arg, step: Arg, unit: z.string() }),
  node({
    op: z.literal("branch"),
    cmp: z.enum(["gt", "gte", "lt", "lte", "eq"]),
    left: Arg,
    right: Arg,
    then: Arg,
    else: Arg,
    unit: z.string(),
  }),
  node({
    op: z.literal("loanCashflow"),
    version: z.literal("p0"),
    output: z.enum(["payment", "advantage"]),
    principal: Arg,
    months: Arg,
    nominalAnnual: Arg,
    prepay: Arg,
    horizonMonths: Arg,
    effectiveAnnual: Arg,
    fee: Arg,
    unit: z.string(),
  }),
  node({
    op: z.literal("cnIncomeTaxTable"),
    version: z.literal("sat-2023-30"),
    income: Arg,
    unit: z.string(),
  }),
  node({
    op: z.literal("cnBonusTaxTable"),
    version: z.literal("sat-2023-30"),
    output: z.enum(["tax", "net"]),
    bonus: Arg,
    unit: z.string(),
  }),
  node({
    op: z.literal("tieredPackage"),
    version: z.literal("v1"),
    fee: Arg,
    included: Arg,
    usage: Arg,
    step: Arg,
    price: Arg,
    unit: z.string(),
  }),
]);

export const CalcSpecSchema = z
  .object({
    version: z.literal("1"),
    engineVersion: z.literal(ENGINE_VERSION),
    ruleSetVersions: z
      .object({
        loanCashflow: z.string(),
        cnIncomeTaxTable: z.string(),
        cnBonusTaxTable: z.string(),
        tieredPackage: z.string(),
      })
      .strict(),
    id: Id,
    sourceHash: z.string().min(8),
    origin: z.enum(["curated", "live", "cached", "local-parser"]),
    title: z.string().min(1),
    seatLabel: z.string().min(1),
    sources: z.array(
      z
        .object({
          id: Id,
          kind: z.enum(["answer", "comment", "policy", "paste"]),
          parentAnswerId: z.string().nullable(),
          url: z.string().nullable(),
          author: z.string().nullable(),
          authorLabel: z.string(),
          snapshotDate: z.string(),
          paragraphs: z.array(z.string()).min(1),
        })
        .strict(),
    ),
    spans: z.array(
      z
        .object({
          id: Id,
          sourceId: Id,
          paragraph: z.number().int().nonnegative(),
          start: z.number().int().nonnegative(),
          end: z.number().int().nonnegative(),
          quote: z.string().min(1),
        })
        .strict(),
    ),
    inputs: z.array(
      z
        .object({
          id: Id,
          label: z.string().min(1),
          type: z.literal("number"),
          rawText: z.string(),
          rawUnit: z.string(),
          canonicalUnit: z.string(),
          displayUnit: z.string(),
          toCanonicalFactor: DecimalString,
          authorValue: DecimalString.nullable(),
          canonicalMin: DecimalString,
          canonicalMax: DecimalString,
          displayStep: DecimalString,
          required: z.boolean(),
          sourceSpanId: Id.nullable(),
          sourceKind: z.enum(["answer", "comment", "policy", "paste", "constant"]),
          rateBasis: z.enum(["nominal_annual", "effective_annual"]).nullable(),
          bill: Bill.nullable(),
        })
        .strict(),
    ),
    nodes: z.array(AstNode).min(1).max(128),
    patches: z.array(
      z
        .object({
          id: Id,
          commentSpanId: Id,
          answerId: Id,
          label: z.string().min(1),
          conflictGroup: z.string().min(1),
          defaultEnabled: z.literal(false),
          effects: z.array(
            z.union([
              z.object({ kind: z.literal("set"), inputId: Id, value: DecimalString }).strict(),
              z.object({ kind: z.literal("delta"), inputId: Id, delta: DecimalString }).strict(),
            ]),
          ),
        })
        .strict(),
    ),
    examples: z.array(
      z
        .object({
          id: Id,
          targetNodeId: Id,
          expected: DecimalString,
          unit: z.string(),
          precision: z.enum(["fen", "yuan", "approx"]),
          spanId: Id,
          label: z.string(),
          inputOverrides: z.record(Id, DecimalString),
          enabledPatchIds: z.array(Id),
        })
        .strict(),
    ),
    axes: z
      .array(
        z
          .object({
            id: Id,
            inputId: Id,
            metricNodeId: Id,
            secondaryNodeId: Id.nullable(),
            secondaryLabel: z.string().nullable(),
            canonicalMin: DecimalString,
            canonicalMax: DecimalString,
            solverStep: DecimalString,
            xLabel: z.string(),
            yLabel: z.string(),
          })
          .strict(),
      )
      .min(1),
    metric: z.object({ nodeId: Id, positive: z.literal("A") }).strict(),
    presentation: z
      .object({
        aName: z.string(),
        bName: z.string(),
        aWins: z.string(),
        bWins: z.string(),
        tie: z.string(),
        advantageNoun: z.string(),
        periodTemplate: z.string(),
        formula: z.string(),
        banner: z.string(),
      })
      .strict(),
    softFactors: z.array(
      z.object({ id: Id, spanId: Id, text: z.string() }).strict(),
    ),
    highlights: z.array(
      z.object({ spanId: Id, label: z.string(), controlId: Id.nullable() }).strict(),
    ),
  })
  .strict()
  .superRefine((spec, ctx) => {
    const sourceIds = new Set<string>();
    for (const source of spec.sources) {
      if (sourceIds.has(source.id)) ctx.addIssue({ code: "custom", message: `来源重复 ${source.id}` });
      sourceIds.add(source.id);
      if (source.url != null && !/^https:\/\/[^\s]+$/.test(source.url)) {
        ctx.addIssue({ code: "custom", message: `来源链接必须是 https：${source.id}` });
      }
      if (source.author != null && source.kind !== "policy" && spec.origin !== "curated") {
        ctx.addIssue({ code: "custom", message: "粘贴/实时编译的非政策来源不能填写答主名" });
      }
    }
    const spanIds = new Set<string>();
    for (const span of spec.spans) {
      if (spanIds.has(span.id)) ctx.addIssue({ code: "custom", message: `引文重复 ${span.id}` });
      spanIds.add(span.id);
      const source = spec.sources.find((item) => item.id === span.sourceId);
      const paragraph = source?.paragraphs[span.paragraph];
      if (!paragraph || paragraph.slice(span.start, span.end) !== span.quote) {
        ctx.addIssue({ code: "custom", message: `引文锚点对不上原文：${span.id}` });
      }
    }
    const inputIds = new Set<string>();
    for (const input of spec.inputs) {
      if (inputIds.has(input.id)) ctx.addIssue({ code: "custom", message: `输入重复 ${input.id}` });
      inputIds.add(input.id);
      if (!isUnit(input.canonicalUnit)) ctx.addIssue({ code: "custom", message: `未知单位 ${input.canonicalUnit}` });
      if (input.sourceSpanId && !spanIds.has(input.sourceSpanId)) {
        ctx.addIssue({ code: "custom", message: `输入引文不存在 ${input.id}` });
      }
    }
    const nodeIds = new Set<string>();
    for (const item of spec.nodes) {
      if (nodeIds.has(item.id)) ctx.addIssue({ code: "custom", message: `节点重复 ${item.id}` });
      nodeIds.add(item.id);
      if (!isUnit(item.unit)) ctx.addIssue({ code: "custom", message: `节点单位未知 ${item.id}` });
      for (const spanId of item.spanIds) {
        if (!spanIds.has(spanId)) ctx.addIssue({ code: "custom", message: `节点引文不存在 ${item.id}` });
      }
    }
    const known = new Set([...inputIds, ...nodeIds]);
    const refsOf = (node: z.infer<typeof AstNode>): string[] => {
      const refs: string[] = [];
      const visit = (value: unknown) => {
        if (!value || typeof value !== "object") return;
        if (Array.isArray(value)) {
          value.forEach(visit);
          return;
        }
        const record = value as Record<string, unknown>;
        if (typeof record.ref === "string") refs.push(record.ref);
        for (const child of Object.values(record)) {
          if (child && typeof child === "object") visit(child);
        }
      };
      visit(node);
      return refs;
    };
    for (const item of spec.nodes) {
      for (const ref of refsOf(item)) {
        if (!known.has(ref)) ctx.addIssue({ code: "custom", message: `引用不存在 ${item.id} → ${ref}` });
      }
    }
    if (!nodeIds.has(spec.metric.nodeId)) ctx.addIssue({ code: "custom", message: "指标节点不存在" });
    const patchIds = new Set(spec.patches.map((patch) => patch.id));
    for (const patch of spec.patches) {
      if (!spanIds.has(patch.commentSpanId)) ctx.addIssue({ code: "custom", message: `补丁引文不存在 ${patch.id}` });
      if (!sourceIds.has(patch.answerId)) ctx.addIssue({ code: "custom", message: `补丁回答不存在 ${patch.id}` });
      for (const effect of patch.effects) {
        if (!inputIds.has(effect.inputId)) ctx.addIssue({ code: "custom", message: `补丁输入不存在 ${patch.id}` });
      }
    }
    for (const example of spec.examples) {
      if (!nodeIds.has(example.targetNodeId)) ctx.addIssue({ code: "custom", message: `原例节点不存在 ${example.id}` });
      if (!spanIds.has(example.spanId)) ctx.addIssue({ code: "custom", message: `原例引文不存在 ${example.id}` });
      for (const patchId of example.enabledPatchIds) {
        if (!patchIds.has(patchId)) ctx.addIssue({ code: "custom", message: `原例补丁不存在 ${example.id}` });
      }
    }
    for (const axis of spec.axes) {
      if (!inputIds.has(axis.inputId)) ctx.addIssue({ code: "custom", message: `坐标轴输入不存在 ${axis.id}` });
      if (!nodeIds.has(axis.metricNodeId)) ctx.addIssue({ code: "custom", message: `坐标轴指标不存在 ${axis.id}` });
      if (axis.secondaryNodeId && !nodeIds.has(axis.secondaryNodeId)) {
        ctx.addIssue({ code: "custom", message: `副图节点不存在 ${axis.id}` });
      }
    }
    for (const factor of spec.softFactors) {
      if (!spanIds.has(factor.spanId)) ctx.addIssue({ code: "custom", message: `软因素引文不存在 ${factor.id}` });
    }
    const indegree = new Map<string, number>();
    const out = new Map<string, string[]>();
    for (const item of spec.nodes) {
      indegree.set(item.id, 0);
      out.set(item.id, []);
    }
    for (const item of spec.nodes) {
      for (const ref of refsOf(item)) {
        if (!nodeIds.has(ref)) continue;
        out.get(ref)?.push(item.id);
        indegree.set(item.id, (indegree.get(item.id) ?? 0) + 1);
      }
    }
    const queue = [...indegree.entries()].filter(([, degree]) => degree === 0).map(([id]) => id);
    let seen = 0;
    for (let index = 0; index < queue.length; index += 1) {
      seen += 1;
      for (const next of out.get(queue[index]) ?? []) {
        const degree = (indegree.get(next) ?? 1) - 1;
        indegree.set(next, degree);
        if (degree === 0) queue.push(next);
      }
    }
    if (seen !== spec.nodes.length) ctx.addIssue({ code: "custom", message: "计算图有环" });
  });

export type CalcSpec = z.infer<typeof CalcSpecSchema>;
export type AstNode = CalcSpec["nodes"][number];
export type InputDef = CalcSpec["inputs"][number];
export type PatchDef = CalcSpec["patches"][number];
export type ArgRef = { ref: string; optional?: boolean } | { const: string; unit: string };

export function parseSpec(input: unknown): CalcSpec {
  return CalcSpecSchema.parse(input);
}
