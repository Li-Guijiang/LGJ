"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { ExternalLink, Play, Sparkles, TrainFront } from "lucide-react";

const MIRROR_REPO = "https://github.com/Li-Guijiang/skyline-express";
const PLAY_PREFETCH_URL = "/skyline-express/play/?v=20261219c";
let skylinePrefetched = false;

function prefetchPlay() {
  if (skylinePrefetched || typeof document === "undefined") return;
  skylinePrefetched = true;
  const link = document.createElement("link");
  link.rel = "prefetch";
  link.as = "document";
  link.href = PLAY_PREFETCH_URL;
  document.head.appendChild(link);
}

/** 首页新元素：驶向天际线 · Skyline Express 3D 轻轨体验入口 */
export default function SkylineSpotlight() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-[#0b3550]/25">
      <img
        src="/skyline-express/cover.webp"
        alt="驶向天际线 · 落日下的城市与高架轻轨"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-[linear-gradient(100deg,#04213a_0%,rgba(5,32,52,.95)_34%,rgba(5,32,52,.62)_62%,rgba(5,32,52,.12)_100%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#04121f]/90 via-transparent to-[#04121f]/25" />
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#ffb27a]/25 blur-3xl" />

      <div className="relative flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-xl">
          <div className="flex flex-wrap items-center gap-2 text-[9px] font-bold tracking-[0.2em]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ffb27a]/20 px-2.5 py-1 text-[#ffd4a8]">
              <Sparkles className="h-3 w-3" /> NEW ELEMENT
            </span>
            <span className="rounded-full border border-white/20 bg-white/5 px-2.5 py-1 text-white/70 backdrop-blur">
              3D EXPERIENCE · 现已驶入 Dream
            </span>
          </div>
          <h3 className="vn-serif mt-3 text-2xl font-bold text-white sm:text-[28px]" style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}>
            驶向天际线
            <span className="ml-2 align-middle font-mono text-[11px] font-medium tracking-[0.22em] text-[#9fd7ee] sm:text-xs">
              SKYLINE EXPRESS
            </span>
          </h3>
          <p className="mt-2 max-w-lg text-[11px] leading-6 text-white/70 sm:text-[13px]">
            青海号从海上驶来，沿着高架弯道穿过玻璃塔楼和街边夜市。4 分 16 秒实时 3D 轻轨之旅，点击即可从任意一站上车。
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-white/55">
            <span className="inline-flex items-center gap-1.5">
              <TrainFront className="h-3.5 w-3.5 text-[#ffb27a]" /> 5 个沿途站点
            </span>
            <span>4:16 全程</span>
            <span>Three.js · WebGL 2</span>
            <span>单文件 19 MB</span>
            <span>手机轻享版秒开</span>
            <span className="hidden sm:inline">1:1 原作 · Qiuzizhao</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Link
            href="/skyline-express?play=1"
            onMouseEnter={prefetchPlay}
            onFocus={prefetchPlay}
            className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-[#ffc08a] via-[#ff9f74] to-[#ff7f6b] px-5 text-xs font-bold text-[#2a1206] shadow-[0_14px_36px_-12px_rgba(255,150,110,.85)] transition-all hover:brightness-105 active:scale-[.98]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            立即上车
            <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
          </Link>
          <Link
            href="/skyline-express"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 text-[11px] font-medium text-white backdrop-blur transition-colors hover:bg-white/20"
          >
            先看看旅程
          </Link>
          <a
            href={MIRROR_REPO}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 px-4 text-[11px] font-medium text-white/70 transition-colors hover:border-white/35 hover:text-white"
          >
            GitHub 仓库 <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="relative flex items-center justify-between gap-3 border-t border-white/10 px-5 py-2.5 text-[9px] tracking-wider text-white/45 sm:px-7">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ffb27a]" />
          海湾 00:00 → 公园 01:38 → 夜市 02:03 → 灯塔 03:18
        </span>
        <span className="hidden sm:inline">驶向天际线 · Skyline Express — 1:1 原作 / Dream 展示入口</span>
      </div>
    </section>
  );
}
