"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { FolderGit2, ExternalLink, ArrowUpRight, Sparkles } from "lucide-react";
import { projects, type Project } from "./projectsData";

const STATUS_STYLES: Record<Project["status"], string> = {
  active: "border-emerald-400/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200",
  developing: "border-amber-400/25 bg-amber-500/15 text-amber-700 dark:text-amber-200",
  archived: "border-white/20 bg-slate-900/35 text-slate-200",
};

export default function ProjectsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return projects;
    const q = searchQuery.trim().toLowerCase();
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12 relative z-10">
      {/* 页头 */}
      <div className="mb-6 md:mb-10">
        <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-4">
          <span className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-white shadow-lg shadow-cyan-500/20">
            <FolderGit2 className="w-5 h-5 md:w-6 md:h-6" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-300">PROJECTS · LGJ</p>
            <h1 className="text-xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              项目
            </h1>
          </div>
        </div>
        <p className="text-slate-600 dark:text-slate-300 font-medium text-xs md:text-sm">
          从零到一，用代码构建的每一份作品。DreamAI、LGJ 统一站、Skyline Express 与 3DGS 学院实景都在这里。
        </p>
      </div>

      {/* 搜索框 */}
      <div className="mb-5 md:mb-8 flex justify-center w-full">
        <div className="relative w-full max-w-lg">
          <input
            type="text"
            placeholder="搜索项目名称、描述或技术栈..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/45 dark:bg-slate-800/50 backdrop-blur-md border border-white/45 dark:border-white/10 rounded-full px-4 py-2.5 md:px-6 md:py-3 pl-10 md:pl-12 text-slate-900 dark:text-white font-medium shadow-lg focus:outline-none focus:ring-2 focus:ring-cyan-400/60 transition-all placeholder-slate-500 dark:placeholder-slate-400 text-xs md:text-sm"
          />
          <svg
            className="w-4 h-4 md:w-5 md:h-5 absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* 项目网格 */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <AnimatePresence>
          {filtered.map((project, index) => (
            <motion.article
              layout
              key={project.id}
              initial={{ opacity: 0, scale: 0.97, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/45 bg-white/45 shadow-xl backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-cyan-400/30 hover:shadow-2xl dark:border-white/10 dark:bg-slate-900/45 md:rounded-3xl"
            >
              {/* 封面 */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900/40">
                <Image
                  src={project.coverImage}
                  alt={project.name}
                  fill
                  priority={index < 2}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#041525]/80 via-[#041525]/10 to-transparent" />
                <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5 md:left-4 md:top-4">
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-bold tracking-wider backdrop-blur-md ${STATUS_STYLES[project.status]}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                    {project.statusLabel}
                  </span>
                  {project.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-cyan-200/25 bg-[#051a30]/55 px-2.5 py-1 text-[9px] font-bold tracking-wider text-cyan-100 backdrop-blur-md">
                      <Sparkles className="h-3 w-3" /> 精选
                    </span>
                  )}
                </div>
                <div className="absolute bottom-3 left-4 right-4 md:bottom-4 md:left-5 md:right-5">
                  <h2 className="text-lg font-bold text-white md:text-2xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                    {project.name}
                  </h2>
                </div>
              </div>

              {/* 内容 */}
              <div className="relative z-10 flex flex-1 flex-col p-4 md:p-6">
                <div className="absolute -right-10 -top-10 -z-10 h-32 w-32 rounded-full bg-cyan-500/10 blur-2xl transition-colors duration-700 group-hover:bg-cyan-500/20" />

                <p className="text-xs md:text-sm text-slate-700 dark:text-slate-200 font-medium leading-relaxed line-clamp-3 mb-4 relative z-10 min-h-[48px] md:min-h-[60px]">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-1.5 md:gap-2 relative z-10">
                  {project.techStack.map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] md:text-[10px] font-bold tracking-wider uppercase text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 px-2 py-0.5 md:px-2.5 md:py-1 rounded-md border border-cyan-500/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-slate-300/30 pt-4 dark:border-white/10">
                  {project.links.github && (
                    <a
                      href={project.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-slate-300/60 bg-white/50 px-3.5 text-[11px] font-semibold text-slate-600 transition-colors hover:border-cyan-400/40 hover:text-cyan-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-cyan-200"
                      title="GitHub 仓库"
                    >
                      <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.379.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                      </svg>
                      GitHub
                    </a>
                  )}
                  {project.links.live && (
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400 px-3.5 text-[11px] font-bold text-[#041a2e] shadow-sm shadow-cyan-500/20 transition-transform hover:-translate-y-0.5"
                      title="在线体验"
                    >
                      {project.links.live.startsWith("/dream") ? "进入体验" : "访问站点"}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <span className="ml-auto hidden items-center gap-1 text-[10px] font-medium text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 dark:text-slate-500 sm:inline-flex">
                    查看项目 <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full text-center py-12 md:py-20 text-slate-600 dark:text-slate-300 font-medium text-xs md:text-sm"
          >
            没有找到匹配 [{searchQuery}] 的项目...
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

export const dynamic = "force-dynamic";
