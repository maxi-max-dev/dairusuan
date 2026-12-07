import { type CalcSpec, type Report } from "../packages/engine/index.ts";
export declare const APP_VERSION = "0.1.0";
export declare const BODY_LIMIT: number;
export declare const ANSWER_LIMIT = 12000;
export declare const COMMENT_LIMIT = 1000;
export declare const COMMENT_COUNT = 3;
export declare const BUDGET_MS = 20000;
export interface CompileRequest {
    answerText: string;
    comments?: string[];
    answerUrl?: string;
}
export interface CompileResponse {
    requestId: string;
    mode: "live" | "local-parser";
    status?: "verified" | "conditional" | "blocked";
    origin: "live" | "local-parser" | null;
    sourceHash: string | null;
    spec: CalcSpec | null;
    report: Report | null;
    missing: Report["missing"];
    reasons: {
        code: string;
        message: string;
    }[];
    answerText: string | null;
    comments: string[];
    error?: {
        code: string;
        message: string;
    };
}
export interface CompileHttpResult {
    status: number;
    json: CompileResponse;
}
type FetchLike = (url: string, init: RequestInit) => Promise<Response>;
interface Runtime {
    env: NodeJS.ProcessEnv;
    fetchImpl: FetchLike;
    now: number;
    budgetMs: number;
    ratePerMin: number;
    maxInflight: number;
    forceUnavailable: boolean;
}
export declare function resetCompilerLimits(): void;
export declare function compilerProvider(env?: NodeJS.ProcessEnv): "grok-cli" | "minimax" | "http" | "local-parser";
export declare function compilerMode(env?: NodeJS.ProcessEnv): "live" | "local-parser";
export declare function healthBody(env?: NodeJS.ProcessEnv): {
    ok: boolean;
    version: string;
    engineVersion: string;
    ruleSetVersions: {
        readonly loanCashflow: "p0-fixed-equal-installment-2026";
        readonly cnIncomeTaxTable: "iit-annual-v1";
        readonly cnBonusTaxTable: "sat-2023-no30";
        readonly tieredPackage: "ceil-gb-v1";
    };
    mode: "live" | "local-parser";
    provider: "local-parser" | "grok-cli" | "minimax" | "http";
};
export declare function compileHttp(raw: Buffer, overflow?: boolean, options?: Partial<Runtime>): Promise<CompileHttpResult>;
export declare function compileAnswer(body: CompileRequest, options?: Partial<Runtime>): Promise<CompileHttpResult>;
export {};
