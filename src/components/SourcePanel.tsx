import type { CalcSpec, Report } from "../../packages/engine/index.ts";
import { controlsForSpan } from "../desk.ts";

function safeHref(url: string | null): string | null {
  return url && /^https:\/\/[^\s]+$/.test(url) ? url : null;
}

function credit(origin: CalcSpec["origin"], source: CalcSpec["sources"][number]): string {
  if (source.kind === "policy") return source.author ?? source.authorLabel;
  if (origin === "curated") return source.author || source.authorLabel;
  return "你粘贴的文字";
}

export function SourcePanel({
  spec,
  report,
  hotSpan,
  pickerSpan,
  contextOpen,
  enabled,
  mobileReturn,
  off,
  onContext,
  onToggle,
  onJump,
  onActivate,
  onReturn,
  stopped,
  audit,
}: {
  spec: CalcSpec | null;
  report: Report | null;
  hotSpan: string | null;
  pickerSpan: string | null;
  contextOpen: boolean;
  enabled: string[];
  mobileReturn: boolean;
  off: boolean;
  onContext: (open: boolean) => void;
  onToggle: (id: string) => void;
  onJump: (id: string) => void;
  onActivate: (spanId: string) => void;
  onReturn: () => void;
  stopped: { text: string; comments: string[] } | null;
  audit: { sourceHash: string | null; requestId: string | null; engineVersion: string; originToken: string };
}) {
  if (!spec || stopped) {
    return (
      <section className={off ? "col source is-off" : "col source"} aria-label="原文与评论">
        {mobileReturn && (
          <button type="button" className="btn return" onClick={onReturn}>
            ← 返回刚才的控件
          </button>
        )}
        <article className="card">
          <h2>你粘贴的文字</h2>
          <p className="quote">{stopped?.text}</p>
          {stopped?.comments.map((comment) => (
            <blockquote key={comment} className="quote">
              {comment}
            </blockquote>
          ))}
        </article>
        <AuditMeta audit={audit} />
      </section>
    );
  }

  const answer = spec.sources.find((source) => source.kind === "answer" || source.kind === "paste");
  const answerSpan = spec.spans.find((span) => span.sourceId === answer?.id);
  const comments = spec.sources.filter((source) => source.kind === "comment");
  const policies = spec.sources.filter((source) => source.kind === "policy");
  const firstCheck = report?.status === "verified" ? report.checks[0] : undefined;
  const controls = answerSpan ? controlsForSpan(spec, answerSpan.id) : [];
  const axisChip = spec.highlights.find((item) => item.spanId === answerSpan?.id);

  return (
    <section className={off ? "col source is-off" : "col source"} aria-label="原文与评论">
      {mobileReturn && (
        <button type="button" className="btn return" onClick={onReturn}>
          ← 返回刚才的控件
        </button>
      )}
      {answerSpan && answer && (
        <article id={`quote-${answerSpan.id}`} tabIndex={-1} className={hotSpan === answerSpan.id ? "card is-hot" : "card"}>
          <div className="labelrow">
            <h2>{credit(spec.origin, answer)}</h2>
            {axisChip?.controlId && (
              <button type="button" className="chip" onClick={() => onJump(axisChip.controlId as string)}>
                {(spec.inputs.find((input) => input.id === axisChip.controlId)?.label ?? axisChip.label)} ↗
              </button>
            )}
          </div>
          <button type="button" className="quote-btn" onClick={() => onActivate(answerSpan.id)}>
            <span className="quote">{answerSpan.quote}</span>
          </button>
          <p className="meta">{answer.snapshotDate}{answer.author ? ` · ${answer.author}` : ""}</p>
          {pickerSpan === answerSpan.id && controls.length > 1 && (
            <div className="picker">
              {controls.map((control) => (
                <button type="button" key={control.id} onClick={() => onJump(control.id)}>
                  {control.label}
                </button>
              ))}
            </div>
          )}
          {firstCheck && (
            <p className="chain">
              <b className="tone-ok">✓ 原句 → 公式 → 原例</b>
              <span>{spec.presentation.formula}</span>
              <span className="num">
                {firstCheck.label} 原文 {firstCheck.expected} · 算得 {firstCheck.actual ?? "—"}
              </span>
            </p>
          )}
          <details open={contextOpen} onToggle={(event) => onContext((event.currentTarget as HTMLDetailsElement).open)}>
            <summary>展开原文上下文</summary>
            {answer.paragraphs.map((paragraph, index) => (
              <p key={index} className="quote context">
                {paragraph}
              </p>
            ))}
          </details>
        </article>
      )}
      {comments.map((source) => {
        const span = spec.spans.find((item) => item.sourceId === source.id);
        const patch = spec.patches.find((item) => item.commentSpanId === span?.id);
        const href = safeHref(source.url) ?? safeHref(answer?.url ?? null);
        const linkLabel = safeHref(source.url) ? "查看原评 ↗" : "去原答查看";
        return (
          <article key={source.id} id={span ? `quote-${span.id}` : undefined} tabIndex={-1} className={span && hotSpan === span.id ? "card is-hot" : "card"}>
            <div className="labelrow">
              <h2>{credit(spec.origin, source)}</h2>
              {href ? (
                <a href={href} target="_blank" rel="noreferrer">
                  {linkLabel}
                </a>
              ) : (
                <button type="button" className="btn-text" onClick={() => span && onActivate(span.id)}>
                  去原答查看
                </button>
              )}
            </div>
            {span && (
              <button type="button" className="quote-btn" onClick={() => onActivate(span.id)}>
                <span className="quote">{span.quote}</span>
              </button>
            )}
            {patch && (
              <label className="check">
                <input
                  data-control={patch.id}
                  type="checkbox"
                  checked={enabled.includes(patch.id)}
                  onChange={() => onToggle(patch.id)}
                />
                <span>{patch.label}</span>
              </label>
            )}
          </article>
        );
      })}
      {policies.map((source) => {
        const href = safeHref(source.url);
        return (
          <article key={source.id} className="card">
            <h2>{credit(spec.origin, source)}</h2>
            <p className="quote">{source.paragraphs[0]}</p>
            {href && (
              <a href={href} target="_blank" rel="noreferrer">
                查看公告 ↗
              </a>
            )}
          </article>
        );
      })}
      <AuditMeta audit={audit} />
    </section>
  );
}

function AuditMeta({ audit }: { audit: { sourceHash: string | null; requestId: string | null; engineVersion: string; originToken: string } }) {
  return (
    <details className="audit-meta">
      <summary>验算与溯源详情</summary>
      <dl>
        <dt>来源标记</dt>
        <dd>{audit.originToken}</dd>
        <dt>引擎版本</dt>
        <dd>{audit.engineVersion}</dd>
        <dt>请求编号</dt>
        <dd>{audit.requestId ?? "—"}</dd>
        <dt>sourceHash</dt>
        <dd>{audit.sourceHash ?? "—"}</dd>
      </dl>
    </details>
  );
}
