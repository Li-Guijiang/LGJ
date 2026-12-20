import fs from "fs";
import path from "path";
import Link from "next/link";
import type { Metadata } from "next";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeHighlight from "rehype-highlight";
import rehypeStringify from "rehype-stringify";
import "highlight.js/styles/atom-one-dark.css";
import { ArrowUpRight, Code2, Sparkles } from "lucide-react";
import { siteConfig } from "@/siteConfig";
import { developer } from "@/data/developer";
import FadeIn from "@/components/ui/FadeIn";

export const metadata: Metadata = {
  title: "关于我",
  description: "李贵江（Dream）的个人介绍：全栈开发者，关注 AI 应用、三维场景与长期主义；DreamAI、LGJ、Skyline Express 与 3DGS 学院实景背后的作者。",
};

export default async function AboutPage() {
  const fullPath = path.join(process.cwd(), "app", "about", "about.md");
  let contentHtml = "博主很懒，还没有写自我介绍哦...";
  let coverImage = "/dream/images/dream/skyline-cover.webp";

  try {
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    if (data.cover) coverImage = data.cover;

    const processedContent = await unified()
      .use(remarkParse)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeHighlight)
      .use(rehypeStringify, { allowDangerousHtml: true })
      .process(content);

    contentHtml = processedContent.toString();
  } catch (e) {
    console.error("读取 about.md 失败", e);
  }

  return (
    <FadeIn className="w-full max-w-4xl mx-auto py-6 md:py-12 px-4 sm:px-10 relative z-10">
      <div className="bg-white/45 dark:bg-slate-900/55 backdrop-blur-xl rounded-[28px] md:rounded-[34px] shadow-2xl border border-white/45 dark:border-white/10 overflow-hidden transition-colors duration-700">

        {/* 封面大图 */}
        <div className="w-full h-40 md:h-60 relative bg-slate-900 overflow-hidden group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverImage}
            alt="Dream Space · 驶向天际线"
            className="w-full h-full object-cover opacity-85 transition-transform duration-[1400ms] group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(3,17,33,0.86)_0%,rgba(4,25,48,0.58)_45%,rgba(3,17,33,0.18)_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#041423]/85 via-transparent to-transparent" />
          <div className="absolute left-5 top-5 md:left-8 md:top-7 flex items-center gap-2 text-[9px] font-bold tracking-[0.22em] text-cyan-100/80 md:text-[10px]">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            ABOUT · DREAM SPACE
          </div>
          <div className="absolute bottom-5 left-5 right-5 md:bottom-7 md:left-8 md:right-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium tracking-[0.25em] text-cyan-100/55">李贵江 · DREAM</p>
              <p className="mt-1 text-lg font-bold text-white md:text-2xl" style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}>
                把想法做成能跑的东西。
              </p>
            </div>
            <span className="hidden shrink-0 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] tracking-wider text-white/65 backdrop-blur sm:inline-flex">
              EST. 2026 · LGJ
            </span>
          </div>
        </div>

        <div className="px-4 md:px-16 pb-8 md:pb-16 relative">
          {/* 头像 */}
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white dark:border-slate-800 shadow-2xl shadow-cyan-950/20 overflow-hidden -mt-12 md:-mt-16 relative z-20 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={siteConfig.avatarUrl}
              alt="李贵江（Dream）"
              className="w-full h-full object-cover"
            />
          </div>

          {/* 标题区 */}
          <div className="mt-4 md:mt-6 mb-5 md:mb-8 border-b border-slate-300/50 dark:border-slate-700 pb-5 md:pb-8">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-bold tracking-wider text-cyan-700 dark:text-cyan-300">
                <Code2 className="h-3 w-3" /> DREAM SPACE
              </span>
              <span className="text-[10px] font-medium tracking-[0.18em] text-slate-400 dark:text-slate-500">ABOUT THE AUTHOR</span>
            </div>
            <h1 className="text-2xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-2 md:mb-3 transition-colors duration-700">
              关于我
            </h1>
            <p className="text-sm md:text-lg font-bold tracking-wide text-cyan-700 dark:text-cyan-300">
              Hello World, I&apos;m {siteConfig.authorName}
              <span className="ml-2 font-mono text-xs font-medium text-slate-400 dark:text-slate-500">@{developer.nickname}</span>
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              {developer.role}。把 AI、代码与三维场景放进同一条工作流，持续做一些自己愿意长期用下去的东西。
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={siteConfig.dreamAiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 px-4 text-[11px] font-bold text-[#041a2e] shadow-lg shadow-cyan-500/15 transition-transform hover:-translate-y-0.5"
              >
                和 Dream AI 聊聊 <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/developer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-300/60 bg-white/50 px-4 text-[11px] font-semibold text-slate-600 transition-colors hover:border-cyan-400/40 hover:text-cyan-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-cyan-200"
              >
                认识开发者 <span aria-hidden>→</span>
              </Link>
              <a
                href={developer.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 text-[11px] font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                github.com/{developer.handle} <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Markdown 正文 */}
          <div className="relative">
            <style>{`
              .prose pre {
                background-color: #071724 !important;
                color: #c9e6f5 !important;
                padding: 1.25rem !important;
                border-radius: 0.9rem !important;
                overflow-x: auto !important;
                border: 1px solid rgba(103, 232, 249, 0.12) !important;
                margin-top: 1.5rem !important;
                margin-bottom: 1.5rem !important;
              }
              .prose pre code {
                background-color: transparent !important;
                padding: 0 !important;
                color: inherit !important;
                font-size: 0.9em !important;
                font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
              }
              .prose code::before, .prose code::after { content: none !important; }
              .prose p code, .prose li code {
                background-color: rgba(14, 165, 233, 0.1) !important;
                color: #0369a1 !important;
                padding: 0.2rem 0.4rem !important;
                border-radius: 0.375rem !important;
                font-weight: 600 !important;
              }
              .dark .prose p code, .dark .prose li code {
                background-color: rgba(34, 211, 238, 0.12) !important;
                color: #67e8f9 !important;
              }
              .prose h2 {
                font-size: 1.55rem !important;
                font-weight: 800 !important;
                margin-bottom: 0.9rem !important;
                margin-top: 2.4rem !important;
                color: inherit !important;
                padding-left: 0.8rem;
                border-left: 3px solid #38bdf8;
                line-height: 1.35 !important;
              }
              .prose h3 {
                font-size: 1.2rem !important;
                font-weight: 700 !important;
                margin-bottom: 0.75rem !important;
                color: inherit !important;
              }
              .prose p {
                font-size: 1rem !important;
                line-height: 1.9 !important;
                color: inherit !important;
                margin-bottom: 1rem !important;
              }
              .prose ul {
                list-style-type: disc !important;
                padding-left: 1.4rem !important;
                margin-bottom: 1.1rem !important;
              }
              .prose li {
                margin: 0.5rem 0 !important;
                line-height: 1.85 !important;
              }
              .prose li::marker { color: #38bdf8; }
              .prose blockquote {
                border-left: 3px solid #38bdf8 !important;
                background: rgba(56, 189, 248, 0.06);
                border-radius: 0 0.75rem 0.75rem 0;
                padding: 0.85rem 1.1rem !important;
                margin: 1.5rem 0 !important;
                color: #64748b !important;
                font-style: normal !important;
              }
              .dark .prose blockquote { color: #a5c9de !important; }
              .prose blockquote p { margin-bottom: 0 !important; }
              .prose img {
                display: block !important;
                margin: 2rem auto !important;
                border-radius: 1.5rem !important;
                box-shadow: 0 20px 50px rgba(0,0,0,0.15) !important;
                max-width: 100% !important;
                height: auto !important;
              }
              .prose a {
                color: #0284c7 !important;
                text-decoration: underline !important;
                text-underline-offset: 3px !important;
              }
              .dark .prose a { color: #67e8f9 !important; }
              .prose strong { color: inherit !important; font-weight: 700 !important; }
            `}</style>

            <div
              className="prose prose-sm md:prose-lg prose-slate dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 transition-colors duration-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />

            {/* 开发者名片 */}
            <div className="mt-8 rounded-3xl border border-cyan-500/15 bg-[linear-gradient(125deg,rgba(236,254,255,0.72),rgba(239,246,255,0.72)_52%,rgba(238,242,255,0.7))] p-5 shadow-xl shadow-cyan-900/5 dark:bg-[linear-gradient(125deg,rgba(8,47,73,0.45),rgba(12,34,68,0.55)_55%,rgba(30,27,75,0.45))] sm:p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-300">
                Behind this site
              </p>
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={developer.avatar}
                  alt={`${developer.nickname} 的头像`}
                  className="h-16 w-16 rounded-2xl border-2 border-white/70 object-cover shadow-lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {developer.name}
                    <span className="ml-2 text-xs font-semibold text-cyan-700 dark:text-cyan-300">@{developer.handle}</span>
                  </p>
                  <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-300">
                    {developer.role} · Dream Space 的设计、开发与长期维护者。正在持续打磨 DreamAI 与 LGJ 统一站。
                  </p>
                </div>
                <Link
                  href="/developer"
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 px-4 text-xs font-bold text-[#041a2e] shadow-lg shadow-cyan-500/20 transition-transform hover:-translate-y-0.5"
                >
                  认识开发者 <span className="ml-1" aria-hidden>→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </FadeIn>
  );
}
