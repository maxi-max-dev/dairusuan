import { type CalcSpec } from "./schema.ts";
export declare const carCase: {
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
};
export declare const loanCase: {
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
};
export declare const bonusCase: {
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
};
export declare const packageCase: {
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
};
export declare const CASES: readonly [{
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
}];
export declare function caseById(id: string): CalcSpec | undefined;
