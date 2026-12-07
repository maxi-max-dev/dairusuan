import { z } from "zod";
export declare const ENGINE_VERSION = "1.0.0";
export declare const RULE_SET_VERSIONS: {
    readonly loanCashflow: "p0-fixed-equal-installment-2026";
    readonly cnIncomeTaxTable: "iit-annual-v1";
    readonly cnBonusTaxTable: "sat-2023-no30";
    readonly tieredPackage: "ceil-gb-v1";
};
export declare const CalcSpecSchema: z.ZodEffects<z.ZodObject<{
    version: z.ZodLiteral<"1">;
    engineVersion: z.ZodLiteral<"1.0.0">;
    ruleSetVersions: z.ZodObject<{
        loanCashflow: z.ZodString;
        cnIncomeTaxTable: z.ZodString;
        cnBonusTaxTable: z.ZodString;
        tieredPackage: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        loanCashflow: string;
        cnIncomeTaxTable: string;
        cnBonusTaxTable: string;
        tieredPackage: string;
    }, {
        loanCashflow: string;
        cnIncomeTaxTable: string;
        cnBonusTaxTable: string;
        tieredPackage: string;
    }>;
    id: z.ZodString;
    sourceHash: z.ZodString;
    origin: z.ZodEnum<["curated", "live", "cached", "local-parser"]>;
    title: z.ZodString;
    seatLabel: z.ZodString;
    sources: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodEnum<["answer", "comment", "policy", "paste"]>;
        parentAnswerId: z.ZodNullable<z.ZodString>;
        url: z.ZodNullable<z.ZodString>;
        author: z.ZodNullable<z.ZodString>;
        authorLabel: z.ZodString;
        snapshotDate: z.ZodString;
        paragraphs: z.ZodArray<z.ZodString, "many">;
    }, "strict", z.ZodTypeAny, {
        id: string;
        kind: "answer" | "comment" | "policy" | "paste";
        parentAnswerId: string | null;
        url: string | null;
        author: string | null;
        authorLabel: string;
        snapshotDate: string;
        paragraphs: string[];
    }, {
        id: string;
        kind: "answer" | "comment" | "policy" | "paste";
        parentAnswerId: string | null;
        url: string | null;
        author: string | null;
        authorLabel: string;
        snapshotDate: string;
        paragraphs: string[];
    }>, "many">;
    spans: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        sourceId: z.ZodString;
        paragraph: z.ZodNumber;
        start: z.ZodNumber;
        end: z.ZodNumber;
        quote: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        id: string;
        sourceId: string;
        paragraph: number;
        start: number;
        end: number;
        quote: string;
    }, {
        id: string;
        sourceId: string;
        paragraph: number;
        start: number;
        end: number;
        quote: string;
    }>, "many">;
    inputs: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        type: z.ZodLiteral<"number">;
        rawText: z.ZodString;
        rawUnit: z.ZodString;
        canonicalUnit: z.ZodString;
        displayUnit: z.ZodString;
        toCanonicalFactor: z.ZodString;
        authorValue: z.ZodNullable<z.ZodString>;
        canonicalMin: z.ZodString;
        canonicalMax: z.ZodString;
        displayStep: z.ZodString;
        required: z.ZodBoolean;
        sourceSpanId: z.ZodNullable<z.ZodString>;
        sourceKind: z.ZodEnum<["answer", "comment", "policy", "paste", "constant"]>;
        rateBasis: z.ZodNullable<z.ZodEnum<["nominal_annual", "effective_annual"]>>;
        bill: z.ZodNullable<z.ZodObject<{
            label: z.ZodString;
            patchId: z.ZodNullable<z.ZodString>;
            hideIfZero: z.ZodBoolean;
        }, "strict", z.ZodTypeAny, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }>>;
    }, "strict", z.ZodTypeAny, {
        type: "number";
        id: string;
        label: string;
        rawText: string;
        rawUnit: string;
        canonicalUnit: string;
        displayUnit: string;
        toCanonicalFactor: string;
        authorValue: string | null;
        canonicalMin: string;
        canonicalMax: string;
        displayStep: string;
        required: boolean;
        sourceSpanId: string | null;
        sourceKind: "answer" | "comment" | "policy" | "paste" | "constant";
        rateBasis: "nominal_annual" | "effective_annual" | null;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
    }, {
        type: "number";
        id: string;
        label: string;
        rawText: string;
        rawUnit: string;
        canonicalUnit: string;
        displayUnit: string;
        toCanonicalFactor: string;
        authorValue: string | null;
        canonicalMin: string;
        canonicalMax: string;
        displayStep: string;
        required: boolean;
        sourceSpanId: string | null;
        sourceKind: "answer" | "comment" | "policy" | "paste" | "constant";
        rateBasis: "nominal_annual" | "effective_annual" | null;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
    }>, "many">;
    nodes: z.ZodArray<z.ZodDiscriminatedUnion<"op", [z.ZodObject<{
        id: z.ZodString;
        spanIds: z.ZodArray<z.ZodString, "many">;
        bill: z.ZodNullable<z.ZodObject<{
            label: z.ZodString;
            patchId: z.ZodNullable<z.ZodString>;
            hideIfZero: z.ZodBoolean;
        }, "strict", z.ZodTypeAny, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }>>;
    } & {
        op: z.ZodEnum<["add", "sub", "mul", "min", "max"]>;
        args: z.ZodArray<z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>, "many">;
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "add" | "sub" | "mul" | "min" | "max";
        spanIds: string[];
        unit: string;
        args: ({
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        })[];
    }, {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "add" | "sub" | "mul" | "min" | "max";
        spanIds: string[];
        unit: string;
        args: ({
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        })[];
    }>, z.ZodObject<{
        id: z.ZodString;
        spanIds: z.ZodArray<z.ZodString, "many">;
        bill: z.ZodNullable<z.ZodObject<{
            label: z.ZodString;
            patchId: z.ZodNullable<z.ZodString>;
            hideIfZero: z.ZodBoolean;
        }, "strict", z.ZodTypeAny, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }>>;
    } & {
        op: z.ZodLiteral<"div">;
        args: z.ZodTuple<[z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>, z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>], null>;
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "div";
        spanIds: string[];
        unit: string;
        args: [{
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }, {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }];
    }, {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "div";
        spanIds: string[];
        unit: string;
        args: [{
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }, {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }];
    }>, z.ZodObject<{
        id: z.ZodString;
        spanIds: z.ZodArray<z.ZodString, "many">;
        bill: z.ZodNullable<z.ZodObject<{
            label: z.ZodString;
            patchId: z.ZodNullable<z.ZodString>;
            hideIfZero: z.ZodBoolean;
        }, "strict", z.ZodTypeAny, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }>>;
    } & {
        op: z.ZodLiteral<"ceilStep">;
        value: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        step: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        value: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "ceilStep";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    }, {
        value: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "ceilStep";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    }>, z.ZodObject<{
        id: z.ZodString;
        spanIds: z.ZodArray<z.ZodString, "many">;
        bill: z.ZodNullable<z.ZodObject<{
            label: z.ZodString;
            patchId: z.ZodNullable<z.ZodString>;
            hideIfZero: z.ZodBoolean;
        }, "strict", z.ZodTypeAny, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }>>;
    } & {
        op: z.ZodLiteral<"branch">;
        cmp: z.ZodEnum<["gt", "gte", "lt", "lte", "eq"]>;
        left: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        right: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        then: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        else: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "branch";
        spanIds: string[];
        unit: string;
        cmp: "gt" | "gte" | "lt" | "lte" | "eq";
        left: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        right: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        then: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        else: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    }, {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "branch";
        spanIds: string[];
        unit: string;
        cmp: "gt" | "gte" | "lt" | "lte" | "eq";
        left: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        right: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        then: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        else: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    }>, z.ZodObject<{
        id: z.ZodString;
        spanIds: z.ZodArray<z.ZodString, "many">;
        bill: z.ZodNullable<z.ZodObject<{
            label: z.ZodString;
            patchId: z.ZodNullable<z.ZodString>;
            hideIfZero: z.ZodBoolean;
        }, "strict", z.ZodTypeAny, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }>>;
    } & {
        op: z.ZodLiteral<"loanCashflow">;
        version: z.ZodLiteral<"p0">;
        output: z.ZodEnum<["payment", "advantage"]>;
        principal: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        months: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        nominalAnnual: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        prepay: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        horizonMonths: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        effectiveAnnual: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        fee: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        version: "p0";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "loanCashflow";
        spanIds: string[];
        unit: string;
        output: "payment" | "advantage";
        principal: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        months: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        nominalAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        prepay: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        horizonMonths: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        effectiveAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    }, {
        version: "p0";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "loanCashflow";
        spanIds: string[];
        unit: string;
        output: "payment" | "advantage";
        principal: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        months: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        nominalAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        prepay: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        horizonMonths: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        effectiveAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    }>, z.ZodObject<{
        id: z.ZodString;
        spanIds: z.ZodArray<z.ZodString, "many">;
        bill: z.ZodNullable<z.ZodObject<{
            label: z.ZodString;
            patchId: z.ZodNullable<z.ZodString>;
            hideIfZero: z.ZodBoolean;
        }, "strict", z.ZodTypeAny, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }>>;
    } & {
        op: z.ZodLiteral<"cnIncomeTaxTable">;
        version: z.ZodLiteral<"sat-2023-30">;
        income: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnIncomeTaxTable";
        spanIds: string[];
        unit: string;
        income: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    }, {
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnIncomeTaxTable";
        spanIds: string[];
        unit: string;
        income: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    }>, z.ZodObject<{
        id: z.ZodString;
        spanIds: z.ZodArray<z.ZodString, "many">;
        bill: z.ZodNullable<z.ZodObject<{
            label: z.ZodString;
            patchId: z.ZodNullable<z.ZodString>;
            hideIfZero: z.ZodBoolean;
        }, "strict", z.ZodTypeAny, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }>>;
    } & {
        op: z.ZodLiteral<"cnBonusTaxTable">;
        version: z.ZodLiteral<"sat-2023-30">;
        output: z.ZodEnum<["tax", "net"]>;
        bonus: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        bonus: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnBonusTaxTable";
        spanIds: string[];
        unit: string;
        output: "tax" | "net";
    }, {
        bonus: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnBonusTaxTable";
        spanIds: string[];
        unit: string;
        output: "tax" | "net";
    }>, z.ZodObject<{
        id: z.ZodString;
        spanIds: z.ZodArray<z.ZodString, "many">;
        bill: z.ZodNullable<z.ZodObject<{
            label: z.ZodString;
            patchId: z.ZodNullable<z.ZodString>;
            hideIfZero: z.ZodBoolean;
        }, "strict", z.ZodTypeAny, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }, {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        }>>;
    } & {
        op: z.ZodLiteral<"tieredPackage">;
        version: z.ZodLiteral<"v1">;
        fee: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        included: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        usage: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        step: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        price: z.ZodUnion<[z.ZodObject<{
            ref: z.ZodString;
            optional: z.ZodOptional<z.ZodBoolean>;
        }, "strict", z.ZodTypeAny, {
            ref: string;
            optional?: boolean | undefined;
        }, {
            ref: string;
            optional?: boolean | undefined;
        }>, z.ZodObject<{
            const: z.ZodString;
            unit: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            const: string;
            unit: string;
        }, {
            const: string;
            unit: string;
        }>]>;
        unit: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        version: "v1";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "tieredPackage";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        included: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        usage: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        price: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    }, {
        version: "v1";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "tieredPackage";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        included: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        usage: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        price: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    }>]>, "many">;
    patches: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        commentSpanId: z.ZodString;
        answerId: z.ZodString;
        label: z.ZodString;
        conflictGroup: z.ZodString;
        defaultEnabled: z.ZodLiteral<false>;
        effects: z.ZodArray<z.ZodUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"set">;
            inputId: z.ZodString;
            value: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            value: string;
            kind: "set";
            inputId: string;
        }, {
            value: string;
            kind: "set";
            inputId: string;
        }>, z.ZodObject<{
            kind: z.ZodLiteral<"delta">;
            inputId: z.ZodString;
            delta: z.ZodString;
        }, "strict", z.ZodTypeAny, {
            kind: "delta";
            inputId: string;
            delta: string;
        }, {
            kind: "delta";
            inputId: string;
            delta: string;
        }>]>, "many">;
    }, "strict", z.ZodTypeAny, {
        id: string;
        label: string;
        commentSpanId: string;
        answerId: string;
        conflictGroup: string;
        defaultEnabled: false;
        effects: ({
            value: string;
            kind: "set";
            inputId: string;
        } | {
            kind: "delta";
            inputId: string;
            delta: string;
        })[];
    }, {
        id: string;
        label: string;
        commentSpanId: string;
        answerId: string;
        conflictGroup: string;
        defaultEnabled: false;
        effects: ({
            value: string;
            kind: "set";
            inputId: string;
        } | {
            kind: "delta";
            inputId: string;
            delta: string;
        })[];
    }>, "many">;
    examples: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        targetNodeId: z.ZodString;
        expected: z.ZodString;
        unit: z.ZodString;
        precision: z.ZodEnum<["fen", "yuan", "approx"]>;
        spanId: z.ZodString;
        label: z.ZodString;
        inputOverrides: z.ZodRecord<z.ZodString, z.ZodString>;
        enabledPatchIds: z.ZodArray<z.ZodString, "many">;
    }, "strict", z.ZodTypeAny, {
        expected: string;
        id: string;
        label: string;
        unit: string;
        targetNodeId: string;
        precision: "fen" | "yuan" | "approx";
        spanId: string;
        inputOverrides: Record<string, string>;
        enabledPatchIds: string[];
    }, {
        expected: string;
        id: string;
        label: string;
        unit: string;
        targetNodeId: string;
        precision: "fen" | "yuan" | "approx";
        spanId: string;
        inputOverrides: Record<string, string>;
        enabledPatchIds: string[];
    }>, "many">;
    axes: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        inputId: z.ZodString;
        metricNodeId: z.ZodString;
        secondaryNodeId: z.ZodNullable<z.ZodString>;
        secondaryLabel: z.ZodNullable<z.ZodString>;
        canonicalMin: z.ZodString;
        canonicalMax: z.ZodString;
        solverStep: z.ZodString;
        xLabel: z.ZodString;
        yLabel: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        id: string;
        canonicalMin: string;
        canonicalMax: string;
        inputId: string;
        metricNodeId: string;
        secondaryNodeId: string | null;
        secondaryLabel: string | null;
        solverStep: string;
        xLabel: string;
        yLabel: string;
    }, {
        id: string;
        canonicalMin: string;
        canonicalMax: string;
        inputId: string;
        metricNodeId: string;
        secondaryNodeId: string | null;
        secondaryLabel: string | null;
        solverStep: string;
        xLabel: string;
        yLabel: string;
    }>, "many">;
    metric: z.ZodObject<{
        nodeId: z.ZodString;
        positive: z.ZodLiteral<"A">;
    }, "strict", z.ZodTypeAny, {
        nodeId: string;
        positive: "A";
    }, {
        nodeId: string;
        positive: "A";
    }>;
    presentation: z.ZodObject<{
        aName: z.ZodString;
        bName: z.ZodString;
        aWins: z.ZodString;
        bWins: z.ZodString;
        tie: z.ZodString;
        advantageNoun: z.ZodString;
        periodTemplate: z.ZodString;
        formula: z.ZodString;
        banner: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        aName: string;
        bName: string;
        aWins: string;
        bWins: string;
        tie: string;
        advantageNoun: string;
        periodTemplate: string;
        formula: string;
        banner: string;
    }, {
        aName: string;
        bName: string;
        aWins: string;
        bWins: string;
        tie: string;
        advantageNoun: string;
        periodTemplate: string;
        formula: string;
        banner: string;
    }>;
    softFactors: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        spanId: z.ZodString;
        text: z.ZodString;
    }, "strict", z.ZodTypeAny, {
        id: string;
        spanId: string;
        text: string;
    }, {
        id: string;
        spanId: string;
        text: string;
    }>, "many">;
    highlights: z.ZodArray<z.ZodObject<{
        spanId: z.ZodString;
        label: z.ZodString;
        controlId: z.ZodNullable<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
        label: string;
        spanId: string;
        controlId: string | null;
    }, {
        label: string;
        spanId: string;
        controlId: string | null;
    }>, "many">;
}, "strict", z.ZodTypeAny, {
    version: "1";
    engineVersion: "1.0.0";
    ruleSetVersions: {
        loanCashflow: string;
        cnIncomeTaxTable: string;
        cnBonusTaxTable: string;
        tieredPackage: string;
    };
    id: string;
    sourceHash: string;
    origin: "curated" | "live" | "cached" | "local-parser";
    title: string;
    seatLabel: string;
    sources: {
        id: string;
        kind: "answer" | "comment" | "policy" | "paste";
        parentAnswerId: string | null;
        url: string | null;
        author: string | null;
        authorLabel: string;
        snapshotDate: string;
        paragraphs: string[];
    }[];
    spans: {
        id: string;
        sourceId: string;
        paragraph: number;
        start: number;
        end: number;
        quote: string;
    }[];
    inputs: {
        type: "number";
        id: string;
        label: string;
        rawText: string;
        rawUnit: string;
        canonicalUnit: string;
        displayUnit: string;
        toCanonicalFactor: string;
        authorValue: string | null;
        canonicalMin: string;
        canonicalMax: string;
        displayStep: string;
        required: boolean;
        sourceSpanId: string | null;
        sourceKind: "answer" | "comment" | "policy" | "paste" | "constant";
        rateBasis: "nominal_annual" | "effective_annual" | null;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
    }[];
    nodes: ({
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "add" | "sub" | "mul" | "min" | "max";
        spanIds: string[];
        unit: string;
        args: ({
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        })[];
    } | {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "div";
        spanIds: string[];
        unit: string;
        args: [{
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }, {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }];
    } | {
        value: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "ceilStep";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "branch";
        spanIds: string[];
        unit: string;
        cmp: "gt" | "gte" | "lt" | "lte" | "eq";
        left: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        right: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        then: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        else: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        version: "p0";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "loanCashflow";
        spanIds: string[];
        unit: string;
        output: "payment" | "advantage";
        principal: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        months: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        nominalAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        prepay: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        horizonMonths: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        effectiveAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnIncomeTaxTable";
        spanIds: string[];
        unit: string;
        income: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        bonus: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnBonusTaxTable";
        spanIds: string[];
        unit: string;
        output: "tax" | "net";
    } | {
        version: "v1";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "tieredPackage";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        included: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        usage: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        price: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    })[];
    patches: {
        id: string;
        label: string;
        commentSpanId: string;
        answerId: string;
        conflictGroup: string;
        defaultEnabled: false;
        effects: ({
            value: string;
            kind: "set";
            inputId: string;
        } | {
            kind: "delta";
            inputId: string;
            delta: string;
        })[];
    }[];
    examples: {
        expected: string;
        id: string;
        label: string;
        unit: string;
        targetNodeId: string;
        precision: "fen" | "yuan" | "approx";
        spanId: string;
        inputOverrides: Record<string, string>;
        enabledPatchIds: string[];
    }[];
    axes: {
        id: string;
        canonicalMin: string;
        canonicalMax: string;
        inputId: string;
        metricNodeId: string;
        secondaryNodeId: string | null;
        secondaryLabel: string | null;
        solverStep: string;
        xLabel: string;
        yLabel: string;
    }[];
    metric: {
        nodeId: string;
        positive: "A";
    };
    presentation: {
        aName: string;
        bName: string;
        aWins: string;
        bWins: string;
        tie: string;
        advantageNoun: string;
        periodTemplate: string;
        formula: string;
        banner: string;
    };
    softFactors: {
        id: string;
        spanId: string;
        text: string;
    }[];
    highlights: {
        label: string;
        spanId: string;
        controlId: string | null;
    }[];
}, {
    version: "1";
    engineVersion: "1.0.0";
    ruleSetVersions: {
        loanCashflow: string;
        cnIncomeTaxTable: string;
        cnBonusTaxTable: string;
        tieredPackage: string;
    };
    id: string;
    sourceHash: string;
    origin: "curated" | "live" | "cached" | "local-parser";
    title: string;
    seatLabel: string;
    sources: {
        id: string;
        kind: "answer" | "comment" | "policy" | "paste";
        parentAnswerId: string | null;
        url: string | null;
        author: string | null;
        authorLabel: string;
        snapshotDate: string;
        paragraphs: string[];
    }[];
    spans: {
        id: string;
        sourceId: string;
        paragraph: number;
        start: number;
        end: number;
        quote: string;
    }[];
    inputs: {
        type: "number";
        id: string;
        label: string;
        rawText: string;
        rawUnit: string;
        canonicalUnit: string;
        displayUnit: string;
        toCanonicalFactor: string;
        authorValue: string | null;
        canonicalMin: string;
        canonicalMax: string;
        displayStep: string;
        required: boolean;
        sourceSpanId: string | null;
        sourceKind: "answer" | "comment" | "policy" | "paste" | "constant";
        rateBasis: "nominal_annual" | "effective_annual" | null;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
    }[];
    nodes: ({
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "add" | "sub" | "mul" | "min" | "max";
        spanIds: string[];
        unit: string;
        args: ({
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        })[];
    } | {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "div";
        spanIds: string[];
        unit: string;
        args: [{
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }, {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }];
    } | {
        value: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "ceilStep";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "branch";
        spanIds: string[];
        unit: string;
        cmp: "gt" | "gte" | "lt" | "lte" | "eq";
        left: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        right: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        then: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        else: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        version: "p0";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "loanCashflow";
        spanIds: string[];
        unit: string;
        output: "payment" | "advantage";
        principal: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        months: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        nominalAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        prepay: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        horizonMonths: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        effectiveAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnIncomeTaxTable";
        spanIds: string[];
        unit: string;
        income: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        bonus: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnBonusTaxTable";
        spanIds: string[];
        unit: string;
        output: "tax" | "net";
    } | {
        version: "v1";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "tieredPackage";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        included: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        usage: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        price: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    })[];
    patches: {
        id: string;
        label: string;
        commentSpanId: string;
        answerId: string;
        conflictGroup: string;
        defaultEnabled: false;
        effects: ({
            value: string;
            kind: "set";
            inputId: string;
        } | {
            kind: "delta";
            inputId: string;
            delta: string;
        })[];
    }[];
    examples: {
        expected: string;
        id: string;
        label: string;
        unit: string;
        targetNodeId: string;
        precision: "fen" | "yuan" | "approx";
        spanId: string;
        inputOverrides: Record<string, string>;
        enabledPatchIds: string[];
    }[];
    axes: {
        id: string;
        canonicalMin: string;
        canonicalMax: string;
        inputId: string;
        metricNodeId: string;
        secondaryNodeId: string | null;
        secondaryLabel: string | null;
        solverStep: string;
        xLabel: string;
        yLabel: string;
    }[];
    metric: {
        nodeId: string;
        positive: "A";
    };
    presentation: {
        aName: string;
        bName: string;
        aWins: string;
        bWins: string;
        tie: string;
        advantageNoun: string;
        periodTemplate: string;
        formula: string;
        banner: string;
    };
    softFactors: {
        id: string;
        spanId: string;
        text: string;
    }[];
    highlights: {
        label: string;
        spanId: string;
        controlId: string | null;
    }[];
}>, {
    version: "1";
    engineVersion: "1.0.0";
    ruleSetVersions: {
        loanCashflow: string;
        cnIncomeTaxTable: string;
        cnBonusTaxTable: string;
        tieredPackage: string;
    };
    id: string;
    sourceHash: string;
    origin: "curated" | "live" | "cached" | "local-parser";
    title: string;
    seatLabel: string;
    sources: {
        id: string;
        kind: "answer" | "comment" | "policy" | "paste";
        parentAnswerId: string | null;
        url: string | null;
        author: string | null;
        authorLabel: string;
        snapshotDate: string;
        paragraphs: string[];
    }[];
    spans: {
        id: string;
        sourceId: string;
        paragraph: number;
        start: number;
        end: number;
        quote: string;
    }[];
    inputs: {
        type: "number";
        id: string;
        label: string;
        rawText: string;
        rawUnit: string;
        canonicalUnit: string;
        displayUnit: string;
        toCanonicalFactor: string;
        authorValue: string | null;
        canonicalMin: string;
        canonicalMax: string;
        displayStep: string;
        required: boolean;
        sourceSpanId: string | null;
        sourceKind: "answer" | "comment" | "policy" | "paste" | "constant";
        rateBasis: "nominal_annual" | "effective_annual" | null;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
    }[];
    nodes: ({
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "add" | "sub" | "mul" | "min" | "max";
        spanIds: string[];
        unit: string;
        args: ({
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        })[];
    } | {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "div";
        spanIds: string[];
        unit: string;
        args: [{
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }, {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }];
    } | {
        value: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "ceilStep";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "branch";
        spanIds: string[];
        unit: string;
        cmp: "gt" | "gte" | "lt" | "lte" | "eq";
        left: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        right: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        then: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        else: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        version: "p0";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "loanCashflow";
        spanIds: string[];
        unit: string;
        output: "payment" | "advantage";
        principal: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        months: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        nominalAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        prepay: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        horizonMonths: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        effectiveAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnIncomeTaxTable";
        spanIds: string[];
        unit: string;
        income: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        bonus: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnBonusTaxTable";
        spanIds: string[];
        unit: string;
        output: "tax" | "net";
    } | {
        version: "v1";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "tieredPackage";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        included: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        usage: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        price: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    })[];
    patches: {
        id: string;
        label: string;
        commentSpanId: string;
        answerId: string;
        conflictGroup: string;
        defaultEnabled: false;
        effects: ({
            value: string;
            kind: "set";
            inputId: string;
        } | {
            kind: "delta";
            inputId: string;
            delta: string;
        })[];
    }[];
    examples: {
        expected: string;
        id: string;
        label: string;
        unit: string;
        targetNodeId: string;
        precision: "fen" | "yuan" | "approx";
        spanId: string;
        inputOverrides: Record<string, string>;
        enabledPatchIds: string[];
    }[];
    axes: {
        id: string;
        canonicalMin: string;
        canonicalMax: string;
        inputId: string;
        metricNodeId: string;
        secondaryNodeId: string | null;
        secondaryLabel: string | null;
        solverStep: string;
        xLabel: string;
        yLabel: string;
    }[];
    metric: {
        nodeId: string;
        positive: "A";
    };
    presentation: {
        aName: string;
        bName: string;
        aWins: string;
        bWins: string;
        tie: string;
        advantageNoun: string;
        periodTemplate: string;
        formula: string;
        banner: string;
    };
    softFactors: {
        id: string;
        spanId: string;
        text: string;
    }[];
    highlights: {
        label: string;
        spanId: string;
        controlId: string | null;
    }[];
}, {
    version: "1";
    engineVersion: "1.0.0";
    ruleSetVersions: {
        loanCashflow: string;
        cnIncomeTaxTable: string;
        cnBonusTaxTable: string;
        tieredPackage: string;
    };
    id: string;
    sourceHash: string;
    origin: "curated" | "live" | "cached" | "local-parser";
    title: string;
    seatLabel: string;
    sources: {
        id: string;
        kind: "answer" | "comment" | "policy" | "paste";
        parentAnswerId: string | null;
        url: string | null;
        author: string | null;
        authorLabel: string;
        snapshotDate: string;
        paragraphs: string[];
    }[];
    spans: {
        id: string;
        sourceId: string;
        paragraph: number;
        start: number;
        end: number;
        quote: string;
    }[];
    inputs: {
        type: "number";
        id: string;
        label: string;
        rawText: string;
        rawUnit: string;
        canonicalUnit: string;
        displayUnit: string;
        toCanonicalFactor: string;
        authorValue: string | null;
        canonicalMin: string;
        canonicalMax: string;
        displayStep: string;
        required: boolean;
        sourceSpanId: string | null;
        sourceKind: "answer" | "comment" | "policy" | "paste" | "constant";
        rateBasis: "nominal_annual" | "effective_annual" | null;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
    }[];
    nodes: ({
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "add" | "sub" | "mul" | "min" | "max";
        spanIds: string[];
        unit: string;
        args: ({
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        })[];
    } | {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "div";
        spanIds: string[];
        unit: string;
        args: [{
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }, {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        }];
    } | {
        value: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "ceilStep";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "branch";
        spanIds: string[];
        unit: string;
        cmp: "gt" | "gte" | "lt" | "lte" | "eq";
        left: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        right: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        then: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        else: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        version: "p0";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "loanCashflow";
        spanIds: string[];
        unit: string;
        output: "payment" | "advantage";
        principal: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        months: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        nominalAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        prepay: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        horizonMonths: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        effectiveAnnual: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnIncomeTaxTable";
        spanIds: string[];
        unit: string;
        income: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    } | {
        bonus: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        version: "sat-2023-30";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "cnBonusTaxTable";
        spanIds: string[];
        unit: string;
        output: "tax" | "net";
    } | {
        version: "v1";
        id: string;
        bill: {
            label: string;
            patchId: string | null;
            hideIfZero: boolean;
        } | null;
        op: "tieredPackage";
        spanIds: string[];
        unit: string;
        step: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        fee: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        included: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        usage: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
        price: {
            ref: string;
            optional?: boolean | undefined;
        } | {
            const: string;
            unit: string;
        };
    })[];
    patches: {
        id: string;
        label: string;
        commentSpanId: string;
        answerId: string;
        conflictGroup: string;
        defaultEnabled: false;
        effects: ({
            value: string;
            kind: "set";
            inputId: string;
        } | {
            kind: "delta";
            inputId: string;
            delta: string;
        })[];
    }[];
    examples: {
        expected: string;
        id: string;
        label: string;
        unit: string;
        targetNodeId: string;
        precision: "fen" | "yuan" | "approx";
        spanId: string;
        inputOverrides: Record<string, string>;
        enabledPatchIds: string[];
    }[];
    axes: {
        id: string;
        canonicalMin: string;
        canonicalMax: string;
        inputId: string;
        metricNodeId: string;
        secondaryNodeId: string | null;
        secondaryLabel: string | null;
        solverStep: string;
        xLabel: string;
        yLabel: string;
    }[];
    metric: {
        nodeId: string;
        positive: "A";
    };
    presentation: {
        aName: string;
        bName: string;
        aWins: string;
        bWins: string;
        tie: string;
        advantageNoun: string;
        periodTemplate: string;
        formula: string;
        banner: string;
    };
    softFactors: {
        id: string;
        spanId: string;
        text: string;
    }[];
    highlights: {
        label: string;
        spanId: string;
        controlId: string | null;
    }[];
}>;
export type CalcSpec = z.infer<typeof CalcSpecSchema>;
export type AstNode = CalcSpec["nodes"][number];
export type InputDef = CalcSpec["inputs"][number];
export type PatchDef = CalcSpec["patches"][number];
export type ArgRef = {
    ref: string;
    optional?: boolean;
} | {
    const: string;
    unit: string;
};
export declare function parseSpec(input: unknown): CalcSpec;
