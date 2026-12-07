import fs from "node:fs";
import path from "node:path";
import { compileAnswer } from "../server/compiler.ts";

interface BlindItem {
  id: string;
  category: "calculable" | "missing_param" | "opinion_only";
  domain: string;
  tags: string[];
  title: string;
  permanentUrl: string;
  author: string;
  snapshotDate: string;
  answerText: string;
  independentCheck: {
    expectedStatus: string;
    keyQuote: string;
    independentMathNote: string;
  };
}

function percentile(values: number[], p: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

async function main() {
  const root = path.resolve(import.meta.dirname, "..");
  const items = JSON.parse(fs.readFileSync(path.join(root, "data/blind-test-12.json"), "utf8")) as BlindItem[];
  const provider = process.env.LLM_PROVIDER || (process.env.MINIMAX_API_KEY ? "minimax" : "grok-cli");
  const env: NodeJS.ProcessEnv = { ...process.env, LLM_PROVIDER: provider };
  const budgetMs = Number(process.env.COMPILE_BUDGET_MS || 45_000);

  const results: {
    id: string;
    category: BlindItem["category"];
    domain: string;
    author: string;
    permanentUrl: string;
    http: number;
    mode: string;
    status: string;
    ms: number;
    metric: string | null;
    winner: string | null;
    missingLabels: string[];
    checksCount: number;
    checksPassed: number;
    reasons: string[];
    disposalOk: boolean;
  }[] = [];

  for (const item of items) {
    const t0 = Date.now();
    const res = await compileAnswer(
      { answerText: item.answerText, comments: [], answerUrl: item.permanentUrl },
      { env, budgetMs, ratePerMin: 120 },
    );
    const ms = Date.now() - t0;
    const status = res.status !== 200 ? `http_${res.status}` : (res.json.status ?? "blocked");
    const missingLabels = (res.json.missing ?? []).map((m) => m.label);
    const checks = res.json.report?.checks ?? [];
    const checksPassed = checks.filter((c) => c.pass).length;
    const metric = res.json.report?.author.metric ?? null;
    const winner = res.json.report?.author.winner ?? null;
    const reasons = (res.json.reasons ?? []).map((r) => `${r.code}:${r.message}`);

    let disposalOk = false;
    if (item.category === "calculable") {
      disposalOk = res.status === 200 && (status === "verified" || (status === "conditional" && metric != null && missingLabels.length === 0));
    } else if (item.category === "missing_param") {
      disposalOk = res.status === 200 && ((status === "conditional" && missingLabels.length > 0) || status === "blocked");
    } else if (item.category === "opinion_only") {
      disposalOk = res.status === 200 && status === "blocked";
    }

    const row = {
      id: item.id,
      category: item.category,
      domain: item.domain,
      author: item.author,
      permanentUrl: item.permanentUrl,
      http: res.status,
      mode: res.json.mode,
      status,
      ms,
      metric,
      winner,
      missingLabels,
      checksCount: checks.length,
      checksPassed,
      reasons,
      disposalOk,
    };
    results.push(row);
    console.log(
      `[${item.id}] ${item.category} (${item.domain}) -> http=${row.http} status=${row.status} ms=${row.ms} metric=${row.metric ?? "—"} missing=${row.missingLabels.join(",") || "—"} ok=${row.disposalOk}`,
    );
  }

  const calcRows = results.filter((r) => r.category === "calculable");
  const nonCalcRows = results.filter((r) => r.category !== "calculable");
  const calcPassed = calcRows.filter((r) => r.disposalOk).length;
  const nonCalcPassed = nonCalcRows.filter((r) => r.disposalOk).length;
  const totalPassed = results.filter((r) => r.disposalOk).length;
  const allMs = results.map((r) => r.ms);
  const okMs = results.filter((r) => r.disposalOk).map((r) => r.ms);

  const summary = {
    runAt: new Date().toISOString(),
    provider,
    total: results.length,
    calculablePassed: `${calcPassed}/${calcRows.length}`,
    nonCalculablePassed: `${nonCalcPassed}/${nonCalcRows.length}`,
    totalCorrectDisposal: `${totalPassed}/${results.length}`,
    p50SuccessMs: percentile(okMs, 50),
    p95AllMs: percentile(allMs, 95),
    countsByStatus: results.reduce<Record<string, number>>((acc, r) => {
      acc[r.status] = (acc[r.status] ?? 0) + 1;
      return acc;
    }, {}),
    results,
  };

  fs.mkdirSync(path.join(root, "reports"), { recursive: true });
  fs.writeFileSync(path.join(root, "reports/blind-test-report.json"), JSON.stringify(summary, null, 2) + "\n", "utf8");

  const lines = [
    "# 《代入算》12 篇真实知乎回答无缓存冷编译盲测报告",
    "",
    `- 运行时间：${summary.runAt}`,
    `- 实测通道：\`${provider}\`（无缓存、单次用户请求、真实知乎回答正文）`,
    `- 可算回答通过：**${summary.calculablePassed}**｜缺参/纯观点正确处置：**${summary.nonCalculablePassed}**｜总正确处置：**${summary.totalCorrectDisposal}**`,
    `- 耗时：成功样本 P50 = **${(summary.p50SuccessMs / 1000).toFixed(1)}s**，全量 12 篇 P95 = **${(summary.p95AllMs / 1000).toFixed(1)}s**`,
    `- 状态分布：\`${JSON.stringify(summary.countsByStatus)}\``,
    "",
    "| ID | 类别 | 题材 | 答主 | 状态 | 耗时(s) | 算得差额 | 缺参/原因 | 判定 |",
    "|---|---|---|---|---|---:|---|---|---|",
    ...results.map(
      (r) =>
        `| ${r.id} | ${r.category} | ${r.domain} | [${r.author}](${r.permanentUrl}) | ${r.status} | ${(r.ms / 1000).toFixed(1)} | ${r.metric ?? "—"} | ${r.missingLabels.join("、") || r.reasons.slice(0, 1).join("; ") || "—"} | ${r.disposalOk ? "PASS" : "FAIL"} |`,
    ),
    "",
  ];
  fs.writeFileSync(path.join(root, "reports/blind-test-report.md"), lines.join("\n"), "utf8");
  console.log("\n=== BLIND TEST SUMMARY ===");
  console.log(JSON.stringify({ ...summary, results: undefined }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
