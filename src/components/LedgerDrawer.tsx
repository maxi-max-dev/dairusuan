import { useState } from "react";
import type { CalcSpec, LedgerRow } from "../../packages/engine/index.ts";
import { formatYen } from "../format.ts";

function amountOf(row: LedgerRow): string {
  if (row.unit === "CNY" || row.unit === "CNY/month" || row.unit === "CNY/year") {
    const suffix = row.unit === "CNY/month" ? "/月" : row.unit === "CNY/year" ? "/年" : "";
    return `${formatYen(row.amount)}${suffix}`;
  }
  return `${row.amount} ${row.unit}`;
}

export function LedgerDrawer({
  spec,
  rows,
  freshPatchIds,
  draft,
  onQuote,
}: {
  spec: CalcSpec;
  rows: LedgerRow[];
  freshPatchIds: string[];
  draft: string;
  onQuote: (spanId: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setCopyError("");
    } catch {
      setCopyError("没有写入剪贴板");
      setCopied(false);
    }
  }

  return (
    <div id="ledger" className="ledger">
      <div className="fold-row">
        <details>
          <summary>展开双方账单</summary>
          <table className="numtable">
            <caption>逐行账单</caption>
            <tbody>
              {rows.map((row) => {
                const fresh = row.patchId != null && freshPatchIds.includes(row.patchId);
                return (
                  <tr key={row.id} className={fresh ? "is-new" : undefined}>
                    <td>{fresh ? <b className="tone-stop">＋ 新增</b> : null}{row.label}</td>
                    <td className="num">{amountOf(row)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </details>
        <button type="button" className="btn primary" onClick={() => void copy()}>
          {copied ? "✓ 已复制" : "复制回贴草稿"}
        </button>
      </div>
      {copyError && <p className="tone-stop" role="alert">× {copyError}</p>}
      <section>
        <h3>未量化软因素</h3>
        {spec.softFactors.length === 0 ? (
          <p>原文没有另列未打分的软因素</p>
        ) : (
          <ul className="soft">
            {spec.softFactors.map((factor) => (
              <li key={factor.id}>
                <button type="button" className="quote-btn" onClick={() => onQuote(factor.spanId)}>
                  <span className="quote">{factor.text}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
