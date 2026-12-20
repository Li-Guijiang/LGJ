"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUp, ExternalLink, MessageCircle, Sparkles } from "lucide-react";
import { getNoticeMessageCount } from "@/app/api/notice";

function openAnnouncement() {
  window.dispatchEvent(new CustomEvent("dream:open-dev-announcement"));
}

function openDreamAI(prompt?: string) {
  window.dispatchEvent(new CustomEvent("dreamai:open", { detail: { prompt: prompt || "" } }));
}

const QUICK_PROMPTS = [
  "帮我写一段有画面感的开场文案",
  "用 Python 写一个 LRU 缓存",
  "解释一下 3DGS 的原理",
];

/** 首页第一屏的 DreamAI 产品主视觉：一眼看见 DreamAI，并可直接提问 / 进入悬浮窗 */
export default function DeveloperSpotlight() {
  const [noticeCount, setNoticeCount] = useState(0);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let alive = true;
    getNoticeMessageCount()
      .then((data) => {
        if (alive) setNoticeCount(data.count || 0);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section
      aria-label="DreamAI 通用智能体"
      className="relative overflow-hidden rounded-3xl border border-cyan-200/25 bg-[linear-gradient(118deg,#071a33_0%,#0a2a4d_48%,#1a2458_100%)] p-4 text-white shadow-2xl shadow-sky-950/25 sm:p-5"
    >
      <div className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-cyan-400/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-indigo-500/25 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 22%, #9fd7ee 0.8px, transparent 1.2px), radial-gradient(circle at 72% 68%, #93c5fd 0.8px, transparent 1.2px)",
          backgroundSize: "64px 64px, 96px 96px",
        }}
      />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-5">
        <div className="flex min-w-0 flex-1 items-start gap-3.5">
          <span className="relative mt-0.5 flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/25 bg-white/10 shadow-[0_0_34px_-4px_rgba(56,189,248,.8)] sm:h-16 sm:w-16">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/dream/dreamai-icon.png" alt="DreamAI" className="h-full w-full object-cover" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#0a2547] bg-emerald-400" />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-bold tracking-[0.16em]">
              <span className="rounded-full bg-gradient-to-r from-cyan-300 to-sky-300 px-2 py-0.5 text-[#06233d]">
                DREAM AI
              </span>
              <span className="rounded-full border border-cyan-200/30 bg-cyan-300/10 px-2 py-0.5 text-[9px] tracking-wider text-cyan-100">
                我的通用智能体 · 已上线
              </span>
              <span className="hidden items-center gap-1 rounded-full border border-emerald-200/25 bg-emerald-300/10 px-2 py-0.5 text-[9px] tracking-wider text-emerald-100 sm:inline-flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
                GLM-4-Flash 免费 · 流式对话
              </span>
            </div>

            <h2 className="vn-serif mt-2 text-2xl font-black leading-tight tracking-tight sm:text-[30px]">
              <span className="bg-gradient-to-r from-cyan-200 via-sky-200 to-indigo-200 bg-clip-text text-transparent">
                DreamAI
              </span>
              <span className="ml-2 text-[15px] font-bold text-white/90 sm:text-lg">把想法交给 Dream，让每个灵感都有回响</span>
            </h2>
            <p className="mt-1.5 max-w-2xl text-[11px] leading-5 text-white/60 sm:text-xs">
              写作、编程、推理与创意，都可以从一句话开始。现在就在首页直接问我，或者点右下角悬浮窗，在任何页面随时用。
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => openDreamAI(prompt)}
                  className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-1 text-[10px] text-white/70 transition-colors hover:border-cyan-200/40 hover:bg-cyan-300/12 hover:text-white"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-2.5 lg:w-[350px]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              openDreamAI(query.trim());
              setQuery("");
            }}
            className="flex items-center gap-2 rounded-2xl border border-cyan-100/25 bg-[#04172d]/70 p-1.5 pl-3 shadow-inner shadow-black/25 backdrop-blur focus-within:border-cyan-200/55"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-cyan-200" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={2000}
              placeholder="问 Dream AI 任何问题…"
              aria-label="向 DreamAI 提问"
              className="min-w-0 flex-1 bg-transparent py-2 text-[12px] text-white outline-none placeholder:text-white/40"
            />
            <button
              type="submit"
              aria-label="打开 DreamAI 悬浮窗并提问"
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#818cf8] px-3 text-[11px] font-bold text-white shadow-lg shadow-sky-950/40 transition-transform hover:scale-[1.03]"
            >
              {query.trim() ? "问 DreamAI" : "开始对话"}
              <ArrowUp className="h-3.5 w-3.5 rotate-45" />
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-1.5 px-0.5">
            <div className="flex items-center gap-1.5">
              <a
                href="/ai/"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-white/10 px-3 text-[11px] font-semibold text-white transition-colors hover:bg-white/20"
              >
                打开完整 DreamAI
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={openAnnouncement}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-white/15 px-3 text-[10px] text-white/65 transition-colors hover:bg-white/10 hover:text-white"
              >
                <MessageCircle className="h-3 w-3" />
                查看公告
                {noticeCount > 0 && (
                  <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[9px] font-bold">{noticeCount}</span>
                )}
              </button>
            </div>
            <Link
              href="/developer"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full px-2 text-[10px] text-white/50 transition-colors hover:text-white"
            >
              开发者主页
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
