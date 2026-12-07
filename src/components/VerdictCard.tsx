import { forwardRef, useState } from "react";
import type { CalcSpec, Report, Scenario } from "../../packages/engine/index.ts";
import { gapSentence, heroLine } from "../desk.ts";
import { clampCanonical, displayNumber, parseDisplay } from "../format.ts";

export const VerdictCard = forwardRef<HTMLElement, {
  spec: CalcSpec;
  scenario: Scenario;
  report: Report;
  shift: { arrow: string; line: string } | null;
  thresholdHint?: string | null;
  onUndo: () => void;
  onFill: (values: Record<string, string>) => void;
}>(function VerdictCard({ spec, scenario, report, shift, thresholdHint, onUndo, onFill }, ref) {
  const blocked = report.status === "blocked";
  const line = heroLine(spec, scenario);
  const tone = scenario.winner === "B" ? "stop" : scenario.winner === "tie" ? "wait" : "ok";
  const symbol = scenario.winner === "B" ? "▼" : scenario.winner === "tie" ? "=" : "▲";

  if (blocked) {
    const failed = report.checks.filter((check) => !check.pass);
    return (
      <section ref={ref} className="card verdict" id="verdict">
        <p className="tone-stop">× 已停算</p>
        {report.reasons.map((reason) => (
          <p key={`${reason.code}-${reason.message}`}>{reason.message}</p>
        ))}
        {failed.map((check) => (
          <p key={check.exampleId} className="num">
            {check.label} 原文 {check.expected} · 算得 {check.actual ?? "—"} · 相差 {check.diff ?? "—"}
          </p>
        ))}
      </section>
    );
  }

  if (scenario.missing.length > 0) {
    return (
      <section ref={ref} className="card verdict" id="verdict">
        <MissingForm spec={spec} missing={scenario.missing} onFill={onFill} />
      </section>
    );
  }

  if (!scenario.ok || !line) {
    return (
      <section ref={ref} className="card verdict" id="verdict">
        <p className="tone-stop">× {scenario.errors[0]?.message ?? "这组参数算不出"}</p>
      </section>
    );
  }

  return (
    <section ref={ref} className="card verdict" id="verdict">
      <p className={`hero tone-${tone}`}>
        {symbol} {line}
      </p>
      {thresholdHint && <p className="threshold-hint">{thresholdHint}</p>}
      {shift && (
        <div className="shift">
          <p className="num">{shift.arrow}</p>
          <p className="tone-stop">↻ {shift.line}</p>
          <button type="button" onClick={onUndo}>撤销</button>
        </div>
      )}
    </section>
  );
});

function MissingForm({
  spec,
  missing,
  onFill,
}: {
  spec: CalcSpec;
  missing: Scenario["missing"];
  onFill: (values: Record<string, string>) => void;
}) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const next: Record<string, string> = {};
        for (const item of missing) {
          const input = spec.inputs.find((candidate) => candidate.id === item.inputId);
          const raw = drafts[item.inputId] ?? "";
          if (!input) return;
          const parsed = parseDisplay(raw, input);
          if (!parsed) {
            setError(`${input.label}还不是数字`);
            return;
          }
          next[item.inputId] = clampCanonical(parsed, input.canonicalMin, input.canonicalMax);
        }
        setError("");
        onFill(next);
      }}
    >
      <p className="tone-wait">◇ {gapSentence(spec, missing)}</p>
      {missing.map((item) => {
        const input = spec.inputs.find((candidate) => candidate.id === item.inputId);
        if (!input) return null;
        return (
          <label key={item.inputId} className="field">
            <span>{input.label}</span>
            <input
              className="num"
              inputMode="decimal"
              required
              step={input.displayStep}
              min={displayNumber(input.canonicalMin, input)}
              max={displayNumber(input.canonicalMax, input)}
              value={drafts[item.inputId] ?? ""}
              onChange={(event) => setDrafts((current) => ({ ...current, [item.inputId]: event.target.value }))}
            />
            <span>{input.displayUnit}</span>
          </label>
        );
      })}
      {error && <p className="tone-stop" role="alert">× {error}</p>}
      <button type="submit" className="btn primary">补上并试算</button>
    </form>
  );
}
