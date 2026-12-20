"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, ExternalLink, RotateCcw, Sparkles, X } from "lucide-react";

type Msg = {
  role: "user" | "assistant";
  content: string;
  error?: boolean;
  pending?: boolean;
};

type AiConfig = {
  defaultModel?: string;
  defaultProvider?: string;
  models?: { id: string; label: string }[];
};

const SUGGESTIONS = [
  "帮我写一段有画面感的开场文案",
  "用 Python 写一个线程安全的 LRU 缓存",
  "用三句话解释 3DGS 是怎么工作的",
];

/** 全站 DreamAI 悬浮小窗：随时打开就能对话，流式输出直连 /ai/api/chat */
export default function DreamAIFloating() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [config, setConfig] = useState<AiConfig | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const messagesRef = useRef<Msg[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // open from anywhere: window.dispatchEvent(new CustomEvent("dreamai:open", { detail: { prompt } }))
  useEffect(() => {
    const handler = (event: Event) => {
      setOpen(true);
      const detail = (event as CustomEvent<{ prompt?: string }>).detail;
      if (detail?.prompt) setPendingPrompt(String(detail.prompt));
    };
    window.addEventListener("dreamai:open", handler);
    return () => window.removeEventListener("dreamai:open", handler);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (!config) {
      fetch("/ai/api/config", { headers: { Accept: "application/json" } })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) setConfig(data as AiConfig);
        })
        .catch(() => {});
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 180);
    return () => window.clearTimeout(timer);
  }, [open, config]);

  useEffect(() => {
    const node = bodyRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, open, busy]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const send = useCallback(
    async (raw?: string) => {
      const text = (raw ?? input).trim();
      if (!text || busy) return;
      setInput("");
      const history = [
        ...messagesRef.current
          .filter((m) => !m.error && !m.pending && m.content.trim())
          .map((m) => ({ role: m.role, content: m.content }))
          .slice(-20),
        { role: "user", content: text },
      ];
      setMessages((prev) => [
        ...prev,
        { role: "user", content: text },
        { role: "assistant", content: "", pending: true },
      ]);
      setBusy(true);
      const controller = new AbortController();
      abortRef.current = controller;

      const patchLast = (patch: Partial<Msg>) => {
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last && last.role === "assistant") next[next.length - 1] = { ...last, ...patch };
          return next;
        });
      };

      try {
        let cfg = config;
        if (!cfg) {
          try {
            const cfgRes = await fetch("/ai/api/config", { headers: { Accept: "application/json" } });
            if (cfgRes.ok) {
              cfg = (await cfgRes.json()) as AiConfig;
              setConfig(cfg);
            }
          } catch {
            /* keep defaults */
          }
        }
        const res = await fetch("/ai/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
          signal: controller.signal,
          body: JSON.stringify({
            messages: history,
            model: cfg?.defaultModel || "glm-4-flash",
            provider: cfg?.defaultProvider || "free",
            temperature: 0.7,
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || data.detail || `请求失败（${res.status}）`);
        }
        if (!res.body) throw new Error("当前浏览器不支持流式响应。");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let acc = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let boundary: number;
          while ((boundary = buffer.indexOf("\n\n")) >= 0) {
            const block = buffer.slice(0, boundary).replace(/\r/g, "");
            buffer = buffer.slice(boundary + 2);
            let name = "message";
            const dataLines: string[] = [];
            for (const line of block.split("\n")) {
              if (line.startsWith("event:")) name = line.slice(6).trim();
              else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
            }
            if (!dataLines.length) continue;
            let payload: { t?: string; message?: string };
            try {
              payload = JSON.parse(dataLines.join("\n"));
            } catch {
              continue;
            }
            if (name === "delta") {
              acc += payload.t || "";
              patchLast({ content: acc, pending: false });
            } else if (name === "error") {
              throw new Error(payload.message || "生成失败，请稍后再试。");
            }
          }
        }
        if (!acc) {
          patchLast({ content: "这次没有收到内容，可以换个说法再试一次。", pending: false });
        } else {
          patchLast({ content: acc, pending: false });
        }
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        const message = (error as Error).message || "网络开小差了，请稍后再试。";
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last && last.role === "assistant" && last.pending) {
            next[next.length - 1] = { role: "assistant", content: message, error: true };
          } else {
            next.push({ role: "assistant", content: message, error: true });
          }
          return next;
        });
      } finally {
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, config, input]
  );

  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  useEffect(() => {
    if (open && pendingPrompt && !busy) {
      const prompt = pendingPrompt;
      setPendingPrompt(null);
      void sendRef.current(prompt);
    }
  }, [open, pendingPrompt, busy]);

  const resetChat = () => {
    abortRef.current?.abort();
    setBusy(false);
    setMessages([]);
    setInput("");
    setPendingPrompt(null);
    window.setTimeout(() => inputRef.current?.focus(), 80);
  };

  const modelLabel =
    config?.models?.find((m) => m.id === config?.defaultModel)?.label || "GLM-4-Flash";

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="dreamai-panel"
            role="dialog"
            aria-label="DreamAI 悬浮对话"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed bottom-4 left-3 right-3 z-[95] flex h-[min(72dvh,600px)] flex-col overflow-hidden rounded-[26px] border border-cyan-200/20 bg-[#061426]/95 text-white shadow-[0_30px_90px_-25px_rgba(2,16,38,.95)] backdrop-blur-xl sm:bottom-24 sm:left-auto sm:right-5 sm:h-[min(640px,calc(100dvh-8rem))] sm:w-[400px]"
          >
            {/* header */}
            <div className="relative flex shrink-0 items-center gap-2.5 border-b border-white/10 bg-[linear-gradient(120deg,rgba(14,165,233,.18),rgba(99,102,241,.18))] px-3.5 py-3">
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/dream/dreamai-icon.png" alt="" className="h-full w-full object-cover" />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#061426] bg-emerald-400" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[13px] font-bold tracking-wide">
                  DreamAI
                  <span className="rounded-full border border-cyan-200/25 bg-cyan-300/10 px-1.5 py-0.5 text-[8px] font-semibold tracking-wider text-cyan-100">
                    悬浮小窗
                  </span>
                </div>
                <div className="mt-0.5 truncate text-[9px] tracking-wider text-white/50">
                  {modelLabel} · 免费 · 与 DreamAI 主站同源
                </div>
              </div>
              <a
                href="/ai/"
                title="打开完整 DreamAI"
                className="inline-flex h-8 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 text-[10px] text-white/75 transition-colors hover:bg-white/15 hover:text-white"
              >
                完整版
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={resetChat}
                title="新对话"
                aria-label="新对话"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="关闭"
                aria-label="关闭 DreamAI 悬浮窗"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* messages */}
            <div ref={bodyRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3.5 py-4">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col justify-center gap-3">
                  <div className="text-center">
                    <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-cyan-200/25 bg-white/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/images/dream/dreamai-icon.png" alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="text-[15px] font-bold tracking-wide">你好，我是 DreamAI。</div>
                    <p className="mx-auto mt-1 max-w-[280px] text-[11px] leading-5 text-white/55">
                      写作、编程、推理与创意，都可以从一句话开始。想知道什么，直接问我。
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void send(s)}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-left text-[11px] text-white/75 transition-colors hover:border-cyan-200/25 hover:bg-cyan-300/10 hover:text-white"
                      >
                        <span>{s}</span>
                        <ArrowUp className="h-3 w-3 shrink-0 rotate-45 text-cyan-200/60" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, idx) =>
                  msg.role === "user" ? (
                    <div key={idx} className="flex justify-end">
                      <div className="max-w-[86%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-gradient-to-r from-[#0ea5e9] to-[#6366f1] px-3.5 py-2 text-[12.5px] leading-6 text-white shadow-lg shadow-sky-950/30">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/15 bg-white/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/images/dream/dreamai-icon.png" alt="" className="h-full w-full object-cover" />
                      </span>
                      <div
                        className={`max-w-[86%] whitespace-pre-wrap break-words rounded-2xl rounded-tl-md border px-3.5 py-2 text-[12.5px] leading-6 ${
                          msg.error
                            ? "border-red-300/25 bg-red-400/10 text-red-100"
                            : "border-white/10 bg-white/[0.06] text-white/85"
                        }`}
                      >
                        {msg.pending && !msg.content ? (
                          <span className="inline-flex items-center gap-1 text-white/50">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300 [animation-delay:-0.2s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300 [animation-delay:-0.1s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300" />
                            <span className="ml-1 text-[11px]">正在思考…</span>
                          </span>
                        ) : (
                          msg.content
                        )}
                      </div>
                    </div>
                  )
                )
              )}
            </div>

            {/* composer */}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void send();
              }}
              className="shrink-0 border-t border-white/10 bg-white/[0.025] px-3 py-3"
            >
              <div className="flex items-end gap-2 rounded-2xl border border-white/15 bg-[#0a1d36] px-3 py-2 focus-within:border-cyan-300/40">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void send();
                    }
                  }}
                  rows={1}
                  maxLength={4000}
                  placeholder="问 Dream AI 任何问题…（Enter 发送，Shift+Enter 换行）"
                  aria-label="向 DreamAI 输入问题"
                  className="max-h-28 min-h-[32px] flex-1 resize-none bg-transparent text-[12.5px] leading-6 text-white outline-none placeholder:text-white/35"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  aria-label="发送"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#38bdf8] to-[#818cf8] text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between px-1 text-[9px] text-white/35">
                <span>DreamAI · 由 Dream 开发 · 对话仅保存在本页</span>
                <a href="/ai/" className="text-cyan-200/70 transition-colors hover:text-cyan-100">
                  打开主站 ↗
                </a>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!open && (
          <motion.button
            key="dreamai-launcher"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="打开 DreamAI 悬浮窗"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            className="group fixed bottom-4 right-4 z-[90] flex items-center gap-2 rounded-full border border-white/40 bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#818cf8] p-2 text-white shadow-[0_16px_44px_-10px_rgba(14,165,233,.85)] transition-transform hover:scale-[1.03] sm:bottom-5 sm:right-5 sm:pr-4"
          >
            <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/40 bg-white/15">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/dream/dreamai-icon.png" alt="" className="h-full w-full object-cover" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#38bdf8] bg-emerald-300" />
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-[13px] font-extrabold tracking-wide">DreamAI</span>
              <span className="block text-[9px] font-medium text-white/80">随时问我 · 悬浮窗 ↗</span>
            </span>
            <Sparkles className="ml-0.5 hidden h-3.5 w-3.5 text-[#fff4c9] transition-transform group-hover:rotate-12 sm:block" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
