"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MessageCircleHeart, Sparkles } from "lucide-react";
import { siteConfig } from "@/siteConfig";
import { getNoticeMessageCount } from "@/app/api/notice";

function openAnnouncement() {
  window.dispatchEvent(new CustomEvent("dream:open-dev-announcement"));
}

/** 首页常驻的 DreamAI 入口：把根站助手、开发公告与开发者档案放在同一条动线上 */
export default function DeveloperSpotlight() {
  const [noticeCount, setNoticeCount] = useState(0);

  useEffect(() => {
    let alive = true;
    getNoticeMessageCount()
      .then((data) => {
        if (alive) setNoticeCount(data.count || 0);
      })
      .catch(() => {
        /* 接口异常时保持默认文案 */
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-cyan-300/30 bg-[linear-gradient(115deg,rgba(7,29,54,0.96),rgba(10,44,76,0.93)_50%,rgba(27,34,84,0.94))] p-4 text-white shadow-2xl shadow-cyan-950/30 sm:p-5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_8%_20%,rgba(34,211,238,0.24),transparent_34%),radial-gradient(circle_at_88%_14%,rgba(99,102,241,0.3),transparent_38%)]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(165,243,252,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(165,243,252,0.8)_1px,transparent_1px)] [background-size:42px_42px] [mask-image:linear-gradient(to_right,black,transparent_70%)]"
      />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          <div className="relative hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-200/25 bg-white/10 shadow-lg shadow-cyan-950/30 backdrop-blur sm:flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/dream/images/dream/dreamai-icon.png"
              alt="DreamAI"
              className="h-11 w-11 rounded-xl object-cover"
            />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#0a2b4b] bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.9)]" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-bold tracking-[0.2em] text-cyan-200/90">
              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-200/20 bg-cyan-400/10 px-2 py-0.5">
                <Sparkles className="h-3 w-3" /> DREAM AI
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] tracking-wider text-white/65">
                通用人工智能助手 · 根站入口
              </span>
            </div>
            <p className="mt-2 text-[15px] font-bold leading-snug sm:text-lg">
              把想法交给 Dream，让每个灵感都有回响。
            </p>
            <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-cyan-50/65 sm:text-xs">
              写作、编程、推理、创意，和 DreamAI 一起把模糊的念头做成看得见的东西。
              {noticeCount > 0 ? ` 开发公告里已有 ${noticeCount} 条留言。` : " 也欢迎来开发者公告里留句话。"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 pl-[calc(3.5rem+0.75rem)] lg:pl-0">
          <a
            href={siteConfig.dreamAiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 px-4 text-xs font-bold text-[#052038] shadow-[0_12px_28px_-12px_rgba(56,189,248,0.9)] transition-all hover:-translate-y-0.5 hover:brightness-105 sm:px-5"
          >
            和 Dream AI 聊聊
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <button
            type="button"
            onClick={openAnnouncement}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-[11px] font-medium text-cyan-50/85 backdrop-blur transition-colors hover:border-cyan-200/35 hover:bg-white/10 hover:text-white sm:text-xs"
          >
            <MessageCircleHeart className="h-3.5 w-3.5 text-cyan-300" />
            开发公告
            {noticeCount > 0 && (
              <span className="rounded-full bg-cyan-300/15 px-1.5 py-0.5 text-[9px] font-bold text-cyan-100">
                {noticeCount}
              </span>
            )}
          </button>
          <Link
            href="/developer"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full px-2.5 text-[11px] font-medium text-white/65 transition-colors hover:text-white sm:text-xs"
          >
            开发者主页
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
