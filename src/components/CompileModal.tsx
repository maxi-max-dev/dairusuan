import { useEffect, useRef, useState } from "react";
import { buildReport, parseSpec, sourceHashOf, type CalcSpec, type Report } from "../../packages/engine/index.ts";
import { charCount } from "../format.ts";

const QUICK_SAMPLES = [
  {
    label: "试贴：山姆会员划算吗",
    url: "https://www.zhihu.com/question/396569531/answer/1918957129974407979",
    text: "普卡260，你100把副卡卖了，然后50的券兑了，办民生的返利卡返利1%+0.2%，剩下那110返回来也不太困难（需要每月917的消费）。\n卓越卡680，你100把副卡卖了，然后100的券兑了，办民生的返利卡，返利2%+2%+0.2%，剩下那480元返回来也同样不算困难（需要每月1000的消费），甚至普卡跟卓越卡的返还难度差不多。",
  },
  {
    label: "试贴：一级 vs 三级空调",
    url: "https://www.zhihu.com/question/601063590/answer/3105951034",
    text: "按1P空调850W计算，三级的1小时最多用电0.85度，一天16个小时计算，用电13.6度，用一级的省1.3度电，一度电1元算，才1.3元，一个月40元，一年6个月计算，240元。一级空调比三级空调贵1000，4年才回本。",
  },
  {
    label: "试贴：纯观点测试（应诚实停算）",
    url: "https://www.zhihu.com/question/504476372/answer/2060066247568577281",
    text: "反正电车主观驾驶感受么就那样没什么情绪价值。燃油车好开毕竟轻，沟通更直接，而且还有声浪情绪价值好很多。反正乐趣这种东西本质就是情绪价值，不喜欢的东西也没啥乐不乐趣的。",
  },
];

const ANSWER_LIMIT = 12_000;
const COMMENT_LIMIT = 1_000;

type CompileJson = {
  requestId?: string;
  mode?: "live" | "local-parser";
  origin?: string | null;
  sourceHash?: string | null;
  spec?: unknown;
  report?: Report | null;
  reasons?: { code: string; message: string }[];
  answerText?: string | null;
  comments?: string[];
  error?: { code: string; message: string };
};

export function CompileModal({
  open,
  onClose,
  onApplied,
  onStopped,
  onOpenCurated,
}: {
  open: boolean;
  onClose: () => void;
  onApplied: (payload: { spec: CalcSpec; report: Report; requestId: string }) => void;
  onStopped: (payload: {
    text: string;
    comments: string[];
    reasons: { code: string; message: string }[];
    mode: string | null;
    requestId: string | null;
    sourceHash: string | null;
  }) => void;
  onOpenCurated: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [url, setUrl] = useState("");
  const [comments, setComments] = useState(["", "", ""]);
  const [pending, setPending] = useState<{ startedAt: number } | null>(null);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState("");
  const generation = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const filled = comments.map((item) => item.trim()).filter(Boolean);
  const hash = sourceHashOf({ answerText: answer, comments: filled, answerUrl: url.trim() });
  const answerCount = charCount(answer);

  useEffect(() => {
    if (!pending) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [pending]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function cancel() {
    generation.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setPending(null);
  }

  function close() {
    cancel();
    onClose();
  }

  async function submit() {
    const rawTrimmed = answer.trim();
    if (!rawTrimmed) {
      setError("请粘贴知乎回答正文（可直接带链接一起粘贴）");
      return;
    }
    const urlMatch = rawTrimmed.match(/https:\/\/[^\s"'<>）)]+/);
    const extractedUrl = !url.trim() && urlMatch ? urlMatch[0] : url.trim();
    const cleanedAnswer = urlMatch && !url.trim()
      ? rawTrimmed.replace(urlMatch[0], "").trim()
      : rawTrimmed;
    if (!cleanedAnswer) {
      setError("检测到只贴了链接：知乎不支持免登录抓取正文，请在原答页复制回答文字（可带链接一起贴）再点生成");
      return;
    }
    if (answerCount > ANSWER_LIMIT) {
      setError("正文超过 12000 字");
      return;
    }
    if (filled.some((item) => charCount(item) > COMMENT_LIMIT)) {
      setError("单条评论超过 1000 字");
      return;
    }
    if (extractedUrl && !/^https:\/\/[^\s]+$/.test(extractedUrl)) {
      setError("来源链接必须是 https");
      return;
    }
    const mine = generation.current + 1;
    generation.current = mine;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timer = window.setTimeout(() => controller.abort(), 50_000);
    setError("");
    setPending({ startedAt: Date.now() });
    try {
      const response = await fetch("/api/compile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          answerText: cleanedAnswer,
          comments: filled,
          answerUrl: extractedUrl || undefined,
        }),
        signal: controller.signal,
      });
      const json = (await response.json()) as CompileJson;
      if (mine !== generation.current) return;
      if (!response.ok || json.error) {
        const message = json.error?.message ?? `编译没有返回结果（${response.status}）`;
        setError(message);
        onStopped({
          text: answer,
          comments: filled,
          reasons: [{ code: json.error?.code ?? "http", message }],
          mode: json.mode ?? null,
          requestId: json.requestId ?? null,
          sourceHash: json.sourceHash ?? hash,
        });
        return;
      }
      if (!json.spec) {
        onStopped({
          text: json.answerText ?? answer,
          comments: json.comments ?? filled,
          reasons: json.reasons?.length ? json.reasons : [{ code: "no_relation", message: "这段没有可复算的数量关系" }],
          mode: json.mode ?? json.origin ?? null,
          requestId: json.requestId ?? null,
          sourceHash: json.sourceHash ?? hash,
        });
        onClose();
        return;
      }
      let spec: CalcSpec;
      try {
        spec = parseSpec(json.spec);
      } catch {
        onStopped({
          text: answer,
          comments: filled,
          reasons: [{ code: "schema", message: "返回结构过不了校验，没有改用预置案例" }],
          mode: json.mode ?? null,
          requestId: json.requestId ?? null,
          sourceHash: json.sourceHash ?? null,
        });
        onClose();
        return;
      }
      onApplied({ spec, report: json.report ?? buildReport(spec), requestId: json.requestId ?? "" });
      onClose();
    } catch (caught) {
      if (mine !== generation.current) return;
      const aborted = caught instanceof DOMException && caught.name === "AbortError";
      const message = aborted ? "编译超过 20 秒" : "编译服务没有连上，原文还在";
      setError(message);
      onStopped({
        text: answer,
        comments: filled,
        reasons: [{ code: aborted ? "timeout" : "network", message }],
        mode: null,
        requestId: null,
        sourceHash: hash,
      });
    } finally {
      window.clearTimeout(timer);
      if (mine === generation.current) setPending(null);
    }
  }

  if (!open) return null;
  const waited = pending ? Math.max(0, Math.floor((now - pending.startedAt) / 1000)) : 0;

  return (
    <div className="backdrop" onClick={close}>
      <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="compile-title" onClick={(event) => event.stopPropagation()}>
        <div className="labelrow">
          <h2 id="compile-title">粘贴任意知乎回答</h2>
          <button type="button" onClick={close}>关闭</button>
        </div>
        <p>直接把知乎里带数字算账的回答复制粘进来，系统会自动抽出公式并生成你的专属滑块与分界线；纯观点回答会诚实停算。</p>
        <div className="sample-chips">
          {QUICK_SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              className="chip"
              onClick={() => {
                setAnswer(sample.text);
                setUrl(sample.url);
                setError("");
              }}
            >
              {sample.label}
            </button>
          ))}
        </div>
        <label className="stack">
          <span>回答正文</span>
          <textarea
            placeholder="把知乎回答里的算账段落直接粘在这里……"
            value={answer}
            maxLength={ANSWER_LIMIT}
            onChange={(event) => setAnswer(event.target.value)}
          />
        </label>
        <p className="num">{answerCount} / {ANSWER_LIMIT} 字</p>
        <details className="optional-fields">
          <summary>+ 顺便附带原答链接或评论区提醒（可选）</summary>
          <label className="stack">
            <span>原答链接</span>
            <input placeholder="https://www.zhihu.com/..." value={url} inputMode="url" onChange={(event) => setUrl(event.target.value)} />
          </label>
          {comments.map((comment, index) => (
            <label key={index} className="stack">
              <span>评论 {index + 1}</span>
              <textarea
                placeholder="例如评论区里提醒的额外费用、违约金或前提差异"
                value={comment}
                maxLength={COMMENT_LIMIT}
                onChange={(event) => setComments((current) => current.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))}
              />
              <span className="num">{charCount(comment)} / {COMMENT_LIMIT}</span>
            </label>
          ))}
        </details>
        {error && <p className="tone-stop" role="alert">× {error}</p>}
        {pending ? (
          <div className="wait">
            <p className="tone-wait">◌ 正在分析原文算式并生成计算器 · 已等 {waited} 秒</p>
            <button type="button" onClick={cancel}>取消</button>
          </div>
        ) : (
          <div className="fold-row">
            <button type="button" className="btn primary" onClick={() => void submit()}>
              一键生成我的计算器
            </button>
            <button type="button" onClick={onOpenCurated}>回到精选</button>
          </div>
        )}
      </div>
    </div>
  );
}
