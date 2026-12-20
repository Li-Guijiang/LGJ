"use client";

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Compass,
  ExternalLink,
  Expand,
  Keyboard,
  MapPin,
  Maximize2,
  Minimize2,
  MousePointer2,
  Music,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Smartphone,
  Sparkles,
  Sunset,
  TrainFront,
  Volume2,
} from "lucide-react";

const PLAY_URL = "/dream/skyline-express/play/?v=20261219c";
const ORIGINAL_SITE = "https://qiuzizhao.github.io/skyline-express/";
const UPSTREAM_REPO = "https://github.com/Qiuzizhao/skyline-express";
const MIRROR_REPO = "https://github.com/Li-Guijiang/skyline-express";

const STATIONS = [
  {
    id: "sea",
    time: 0,
    clock: "00:00",
    name: "跨海",
    subtitle: "出发 · 海湾大桥",
    desc: "列车沿海上弯桥驶向城市，天际线从云下展开。",
    image: "/dream/skyline-express/sea.webp",
    alt: "跨海大桥上的轻轨列车",
  },
  {
    id: "window",
    time: 66,
    clock: "01:06",
    name: "车窗",
    subtitle: "城市 · 掠过站台",
    desc: "坐进车厢，看站台从窗边掠过。",
    image: "/dream/skyline-express/cover.webp",
    alt: "落日余晖下的城市与高架轻轨",
  },
  {
    id: "park",
    time: 98,
    clock: "01:38",
    name: "公园",
    subtitle: "花树 · 玻璃花房",
    desc: "越过花树和玻璃花房，俯看沿线街区。",
    image: "/dream/skyline-express/park.webp",
    alt: "樱花树与玻璃花房之间的高架轻轨",
  },
  {
    id: "market",
    time: 123,
    clock: "02:03",
    name: "夜市",
    subtitle: "暮色 · 金鱼灯",
    desc: "暮色里，金鱼灯和街边的招牌陆续亮起。",
    image: "/dream/skyline-express/market.webp",
    alt: "暮色中的街边夜市与轻轨",
  },
  {
    id: "lighthouse",
    time: 198,
    clock: "03:18",
    name: "灯塔",
    subtitle: "河口 · 小岛",
    desc: "告别高楼，沿着河口与小岛回到外海。",
    image: "/dream/skyline-express/lighthouse.webp",
    alt: "海岛、灯塔与驶向天际线的列车",
  },
];

const VIEW_MODES = [
  { key: "1", name: "跟随列车", desc: "拖动旋转视角，滚轮拉近或拉远" },
  { key: "2", name: "车厢视角", desc: "切换窗边、过道或车头前望，拖动环视" },
  { key: "3", name: "电影运镜", desc: "双击画面跳到下一段，拖进度条定位" },
  { key: "4", name: "自由探索", desc: "点击画面锁定鼠标，移动鼠标环视；再点左键解锁；W A S D 移动，Q 下降，E 上升" },
];

const KEY_GROUPS = [
  {
    title: "播放",
    icon: Pause,
    keys: [
      ["Space", "暂停 / 继续"],
      [", / .", "电影模式逐帧后退 / 前进"],
    ],
  },
  {
    title: "画面",
    icon: Clapperboard,
    keys: [
      ["H", "隐藏界面"],
      ["F", "全屏"],
      ["L", "白昼 / 落日"],
      ["R", "画质切换"],
    ],
  },
  {
    title: "声音",
    icon: Volume2,
    keys: [["M", "开关声音"]],
  },
  {
    title: "自由探索",
    icon: Compass,
    keys: [
      ["点击画面", "锁定鼠标视角"],
      ["鼠标移动", "锁定后自由环视"],
      ["再点左键", "解锁鼠标（或 Esc）"],
      ["W A S D", "移动"],
      ["Q / E", "下降 / 上升"],
      ["Shift", "加速"],
    ],
  },
];

const FACTS = [
  {
    icon: Clapperboard,
    title: "实时渲染",
    desc: "Three.js + WebGL 2 实时渲染整座城市；自定义 GLSL 着色器负责海面、玻璃反射与光影。",
    tag: "Three.js · WebGL 2 · GLSL",
  },
  {
    icon: Expand,
    title: "单文件 · 19 MB",
    desc: "原始发布版把脚本、贴图、配乐与环境音全部内嵌；站内版把配乐与贴图拆出按需加载，首屏更轻、二次进入直接命中缓存。",
    tag: "SINGLE FILE · ON-DEMAND",
  },
  {
    icon: Sparkles,
    title: "程序化城市",
    desc: "列车、建筑与街道全部由 JavaScript 生成；从海湾、公园、夜市到灯塔，约 4 分 16 秒的完整旅程。",
    tag: "PROCEDURAL · 4:16",
  },
];

export default function SkylineExperience() {
  const [playing, setPlaying] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [canLockOrientation, setCanLockOrientation] = useState(false);
  const [mobileLite, setMobileLite] = useState(false);
  const [rotateDismissed, setRotateDismissed] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);
  const prefetchedRef = useRef(false);

  const prefetchPlay = useCallback(() => {
    if (prefetchedRef.current || typeof document === "undefined") return;
    prefetchedRef.current = true;
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.as = "document";
    link.href = PLAY_URL;
    document.head.appendChild(link);
  }, []);

  const openAt = useCallback((time: number) => {
    setStartTime(time);
    setLoaded(false);
    setNonce((n) => n + 1);
    setRotateDismissed(false);
    setPlaying(true);
  }, []);

  const closePlayer = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    try {
      (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.();
    } catch {
      /* ignore */
    }
    setPlaying(false);
    setLoaded(false);
    setRotateDismissed(false);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      playerRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  // 手机端一键全屏 + 锁定横屏（Android Chrome / Edge 支持；不支持时仍可手动横放）
  const enterLandscape = useCallback(async () => {
    try {
      const el = playerRef.current;
      if (el && !document.fullscreenElement && el.requestFullscreen) {
        try {
          await el.requestFullscreen({ navigationUI: "hide" } as FullscreenOptions);
        } catch {
          /* iOS Safari 不支持 div 全屏，忽略 */
        }
      }
      const so = screen.orientation as ScreenOrientation & {
        lock?: (orientation: "landscape" | "portrait" | "any") => Promise<void>;
      };
      if (so?.lock) {
        try {
          await so.lock("landscape");
        } catch {
          /* 浏览器不允许自动横屏时，提示手动旋转 */
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  const toggleMobileLite = useCallback(() => {
    setMobileLite((v) => {
      const next = !v;
      if (!next) {
        setLoaded(false);
        setNonce((n) => n + 1);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setIsTouch(coarse);
    if (coarse) setMobileLite(true);
    setCanLockOrientation(Boolean((screen.orientation as ScreenOrientation & { lock?: unknown })?.lock));
    const mq = window.matchMedia("(orientation: portrait)");
    const sync = () => setIsPortrait(mq.matches || window.innerHeight > window.innerWidth);
    sync();
    mq.addEventListener?.("change", sync);
    window.addEventListener("resize", sync);
    window.addEventListener("orientationchange", sync);
    return () => {
      mq.removeEventListener?.("change", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) closePlayer();
    };
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, [playing, closePlayer]);

  // 兜底：iframe onLoad 偶发延迟时，最多 20 秒后收起自家加载层（此时应用自带的「正在准备旅程」会接管）
  useEffect(() => {
    if (!playing || loaded) return;
    const timer = setTimeout(() => setLoaded(true), 20000);
    return () => clearTimeout(timer);
  }, [playing, loaded]);

  // 落地页空闲时预取 3D 体验文档（已拆出配乐，约 2.7MB gzip）；弱网/省流不预取
  useEffect(() => {
    if (playing) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
    const conn = nav.connection;
    if (conn && (conn.saveData || /2g|3g/.test(conn.effectiveType || ""))) return;
    const timer = window.setTimeout(prefetchPlay, 2500);
    return () => window.clearTimeout(timer);
  }, [playing, prefetchPlay]);

  const iframeSrc = `${PLAY_URL}${startTime > 0 ? `#t=${startTime}` : ""}`;

  // 支持从首页等入口用 /skyline-express?play=1&t=123 直接进入播放
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get("play") === "1") {
      const t = Math.max(0, Number.parseInt(sp.get("t") || "0", 10) || 0);
      openAt(t);
    }
  }, [openAt]);

  return (
    <div className="relative z-10 -mt-16 overflow-hidden bg-[#04121f] text-white">
      {/* ================= Hero ================= */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden">
        <img
          src="/dream/skyline-express/cover.webp"
          alt="驶向天际线 · 落日下的城市与高架轻轨"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,#04121f_0%,rgba(4,18,31,.94)_30%,rgba(4,18,31,.62)_58%,rgba(4,18,31,.12)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#04121f] via-[#04121f]/10 to-[#04121f]/60" />
        <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#38bdf8]/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-0 h-80 w-80 rounded-full bg-[#ff9a6b]/25 blur-3xl" />

        <div className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-28 sm:px-8 lg:pb-28 lg:pt-36">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <div className="flex flex-wrap items-center gap-2 text-[9px] font-bold tracking-[0.2em] sm:text-[10px]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd4a8]/40 bg-[#ffb27a]/15 px-2.5 py-1 text-[#ffd4a8]">
                <Sparkles className="h-3 w-3" /> 3D EXPERIENCE
              </span>
              <span className="rounded-full border border-white/20 bg-white/5 px-2.5 py-1 text-white/70 backdrop-blur">
                DREAM SPACE × SKYLINE EXPRESS
              </span>
              <span className="rounded-full border border-[#9fd7ee]/30 bg-[#38bdf8]/10 px-2.5 py-1 text-[#9fd7ee]">
                3D · WEBGL 2
              </span>
            </div>

            <h1
              className="vn-serif mt-5 text-[clamp(3rem,8vw,5.6rem)] font-bold leading-[0.95] tracking-tight text-white drop-shadow-[0_8px_40px_rgba(3,20,35,.55)]"
              style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}
            >
              驶向天际线
            </h1>
            <p className="mt-4 font-mono text-[10px] tracking-[0.48em] text-[#9fd7ee] sm:text-xs">
              SKYLINE EXPRESS
            </p>

            <p className="mt-6 max-w-xl text-[13px] leading-7 text-white/80 sm:text-[15px] sm:leading-8">
              青海号从海上驶来，沿着高架弯道穿过玻璃塔楼和街边夜市。等车窗外重新出现海面，远处的灯塔已经亮了。
            </p>
            <p className="mt-2 max-w-xl text-[12px] leading-6 text-white/55 sm:text-[13px]">
              这趟旅程约 <span className="font-mono text-[#ffd4a8]">4 分 16 秒</span>。你可以跟着电影镜头看完全程，也可以随时坐到窗边，或者把列车停在半空，沿着街道自己逛。
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-[10px] text-white/65 sm:text-[11px]">
              {[
                ["4:16", "全程时长"],
                ["05", "沿途站点"],
                ["19 MB", "单文件"],
                ["WebGL 2", "实时渲染"],
              ].map(([v, l]) => (
                <span key={l} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 backdrop-blur">
                  <span className="font-mono font-semibold text-white">{v}</span>
                  <span className="text-white/45">{l}</span>
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openAt(0)}
                onMouseEnter={prefetchPlay}
                onFocus={prefetchPlay}
                className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-[#ffc08a] via-[#ff9f74] to-[#ff7f6b] px-6 text-sm font-bold text-[#2a1206] shadow-[0_14px_40px_-10px_rgba(255,150,110,.8)] transition-all hover:brightness-105 active:scale-[.98]"
              >
                <Play className="h-4 w-4 fill-current" />
                开始旅程
                <span className="ml-1 rounded-full bg-black/10 px-2 py-0.5 font-mono text-[10px] font-semibold">4:16</span>
              </button>
              <a
                href="#stations"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white/20"
              >
                <TrainFront className="h-4 w-4" />
                选一站上车
              </a>
              <a
                href="#guide"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/15 px-5 text-sm font-medium text-white/75 transition-colors hover:border-white/35 hover:text-white"
              >
                <Keyboard className="h-4 w-4" />
                操作指南
              </a>
            </div>

            <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-white/45 sm:text-[11px]">
              <span className="inline-flex items-center gap-1.5">
                <MousePointer2 className="h-3.5 w-3.5" /> 建议电脑 Chrome / Edge · 开启硬件加速
              </span>
              <span className="hidden sm:inline text-white/20">|</span>
              <span>配乐按需加载 · 开始后自动缓存，二次进入秒开</span>
              <span className="hidden text-white/20 sm:inline">|</span>
              <span>手机默认轻享版 · 可切 3D</span>
            </p>
          </motion.div>

          {/* boarding pass */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: "easeOut" }}
            className="absolute bottom-24 right-8 hidden w-[292px] xl:block"
          >
            <div className="rounded-3xl border border-white/20 bg-[#04121f]/55 p-5 shadow-[0_24px_80px_-20px_rgba(0,0,0,.7)] backdrop-blur-xl">
              <div className="flex items-center justify-between text-[9px] tracking-[0.28em] text-white/45">
                <span>BOARDING PASS</span>
                <span className="font-mono">DREAM · 001</span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[9px] tracking-[0.2em] text-white/45">FROM</div>
                  <div className="vn-serif mt-0.5 text-xl font-bold">海湾</div>
                  <div className="font-mono text-[9px] text-[#9fd7ee]">00:00</div>
                </div>
                <div className="flex flex-1 flex-col items-center gap-1 px-1">
                  <TrainFront className="h-4 w-4 text-[#ffb27a]" />
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                  <span className="font-mono text-[9px] tracking-wider text-white/40">4:16</span>
                </div>
                <div className="text-right">
                  <div className="text-[9px] tracking-[0.2em] text-white/45">TO</div>
                  <div className="vn-serif mt-0.5 text-xl font-bold">灯塔</div>
                  <div className="font-mono text-[9px] text-[#9fd7ee]">03:18</div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/5 p-2.5 text-center">
                {[
                  ["5", "站点"],
                  ["19MB", "单文件"],
                  ["WebGL2", "渲染"],
                ].map(([v, l]) => (
                  <div key={l}>
                    <div className="font-mono text-[13px] font-semibold text-white">{v}</div>
                    <div className="text-[9px] text-white/45">{l}</div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => openAt(0)}
                onMouseEnter={prefetchPlay}
                onFocus={prefetchPlay}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 py-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/20"
              >
                现在上车 <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </div>

        <div className="absolute inset-x-0 bottom-5 flex justify-center">
          <a href="#stations" className="inline-flex flex-col items-center gap-1 text-[9px] tracking-[0.3em] text-white/40 transition-colors hover:text-white/70">
            <span>向下浏览</span>
            <span className="h-8 w-px bg-gradient-to-b from-white/50 to-transparent" />
          </a>
        </div>
      </section>

      {/* ================= Stations ================= */}
      <section id="stations" className="relative border-t border-white/10 bg-[#04121f] py-16 sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_0%,rgba(56,189,248,.12),transparent),radial-gradient(50%_40%_at_85%_100%,rgba(255,154,107,.14),transparent)]" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-[#9fd7ee]">
                <MapPin className="h-3.5 w-3.5" /> STATIONS / 选一站上车
              </div>
              <h2 className="vn-serif mt-2 text-2xl font-bold sm:text-3xl" style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}>
                每一站，都是一帧壁纸
              </h2>
              <p className="mt-2 text-xs text-white/55 sm:text-[13px]">
                点击任意站点，直接从那一刻开始播放；也可以在体验中用空格暂停、用数字键切换视角。
              </p>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-white/50">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1">
                <Sunset className="h-3 w-3 text-[#ffb27a]" /> 落日 / 白昼可切换
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1">
                <RotateCcw className="h-3 w-3 text-[#9fd7ee]" /> 画质可切换
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
            {STATIONS.map((st, i) => {
              const featured = i === 0;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => openAt(st.time)}
                  onMouseEnter={prefetchPlay}
                  onFocus={prefetchPlay}
                  className={`group relative overflow-hidden rounded-3xl border border-white/15 bg-[#0a2438] text-left shadow-xl shadow-black/30 transition-all duration-500 hover:-translate-y-1 hover:border-[#ffd4a8]/45 ${
                    featured ? "min-h-[280px] sm:col-span-2 lg:col-span-2 lg:row-span-2 lg:min-h-[440px]" : "min-h-[230px]"
                  }`}
                >
                  <img
                    src={st.image}
                    alt={st.alt}
                    loading={featured ? "eager" : "lazy"}
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#04121f] via-[#04121f]/35 to-transparent" />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-white backdrop-blur">
                      <TrainFront className="h-3 w-3 text-[#ffb27a]" />
                      {st.clock}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:scale-105 group-hover:opacity-100">
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </span>
                  </div>
                  <div className={`absolute inset-x-0 bottom-0 p-4 sm:p-5 ${featured ? "sm:p-6" : ""}`}>
                    <div className="font-mono text-[9px] tracking-[0.24em] text-[#9fd7ee]">{st.subtitle}</div>
                    <div className={`vn-serif mt-1 font-bold text-white ${featured ? "text-2xl sm:text-3xl" : "text-xl"}`} style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}>
                      {st.name}
                    </div>
                    <p className={`mt-1.5 leading-6 text-white/70 ${featured ? "max-w-md text-xs sm:text-[13px]" : "line-clamp-2 text-[11px]"}`}>
                      {st.desc}
                    </p>
                    <span className="mt-2.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#ffd4a8] transition-all group-hover:gap-2">
                      从这一站上车 <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= Guide ================= */}
      <section id="guide" className="relative border-t border-white/10 bg-[#061a2b] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12">
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-[#9fd7ee]">
                <Keyboard className="h-3.5 w-3.5" /> FIRST RIDE / 第一次乘坐
              </div>
              <h2 className="vn-serif mt-2 text-2xl font-bold sm:text-3xl" style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}>
                系好安全带，准备出发
              </h2>
              <p className="mt-3 text-xs leading-6 text-white/65 sm:text-[13px]">
                建议用电脑上的 Chrome 或 Edge，并开启硬件加速。等画质选项出现后，点击 <span className="font-semibold text-[#ffd4a8]">高清</span> 或 <span className="font-semibold text-[#ffd4a8]">超清</span>，画面和配乐会一起开始。第一次看可以先选高清，按 <Kbd>H</Kbd> 隐藏界面，再按 <Kbd>F</Kbd> 全屏。
              </p>
              <div className="mt-5 space-y-3">
                {[
                  ["视角切换", "数字键 1–4 在四种镜头之间切换；自由探索模式下点击画面锁定鼠标、移动鼠标环视，再点左键或按 Esc 解锁；电影运镜模式下可双击画面跳到下一段。"],
                  ["落日与白昼", "按 L 切换白昼 / 落日；按 R 在高清、超清和流畅之间切换。"],
                  ["配乐与声音", "电影模式配乐为ヨルシカ《老人と海》；其他视角能听到车轮、海浪与鸟鸣，按 M 开关声音。"],
                ].map(([t, d]) => (
                  <div key={t} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ffb27a]" />
                    <div>
                      <div className="text-xs font-semibold text-white">{t}</div>
                      <div className="mt-0.5 text-[11px] leading-5 text-white/55">{d}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl border border-[#ffd4a8]/20 bg-[#ffb27a]/[0.07] p-4 text-[11px] leading-6 text-white/65">
                <span className="font-semibold text-[#ffd4a8]">手机游玩</span>　手机端默认进入「轻享版」：用实机画面做电影式巡游，秒开、流畅；点右上角「3D 体验」可切换完整 3D。完整 3D 会自动使用更小贴图、降低渲染分辨率与阴影，建议选「高清」画质。竖屏进入 3D 会提示「一键横屏 / 全屏」，也可以选择继续竖屏；iOS 等不支持自动横屏的浏览器请关闭系统方向锁定后横放手机。
              </div>
            </div>

            <div>
              <div className="rounded-3xl border border-white/12 bg-[#04121f]/70 p-5 shadow-2xl shadow-black/30 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="font-mono text-[10px] tracking-[0.24em] text-white/45">CAMERA MODES</div>
                  <span className="rounded-full border border-white/15 px-2 py-0.5 font-mono text-[9px] text-white/45">1 — 4</span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {VIEW_MODES.map((m) => (
                    <div key={m.key} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition-colors hover:border-[#ffd4a8]/35 hover:bg-white/[0.07]">
                      <div className="flex items-center gap-2">
                        <Kbd>{m.key}</Kbd>
                        <span className="text-xs font-semibold text-white">{m.name}</span>
                      </div>
                      <p className="mt-1.5 text-[10px] leading-5 text-white/50">{m.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {KEY_GROUPS.map((g) => {
                    const Icon = g.icon;
                    return (
                      <div key={g.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#9fd7ee]">
                          <Icon className="h-3.5 w-3.5" /> {g.title}
                        </div>
                        <div className="mt-2 space-y-1.5">
                          {g.keys.map(([k, d]) => (
                            <div key={k} className="flex items-center justify-between gap-2 text-[10px]">
                              <Kbd>{k}</Kbd>
                              <span className="text-right text-white/55">{d}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Tech + credit ================= */}
      <section className="relative border-t border-white/10 bg-[#04121f] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-[#9fd7ee]">
            <Sparkles className="h-3.5 w-3.5" /> BEHIND THE JOURNEY / 关于这趟旅程
          </div>
          <h2 className="vn-serif mt-2 text-2xl font-bold sm:text-3xl" style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}>
            一整座城市，装进一个 HTML
          </h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {FACTS.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="group rounded-3xl border border-white/12 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5 transition-all hover:-translate-y-0.5 hover:border-[#ffd4a8]/35">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#ffd4a8]/25 bg-[#ffb27a]/10 text-[#ffd4a8]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-white">{f.title}</h3>
                  <p className="mt-2 text-[11px] leading-6 text-white/55">{f.desc}</p>
                  <div className="mt-3 font-mono text-[9px] tracking-[0.18em] text-[#9fd7ee]/70">{f.tag}</div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-white/12 bg-white/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[10px] tracking-[0.18em] text-white/50">
                <span className="rounded-full border border-[#ffd4a8]/25 bg-[#ffb27a]/10 px-2 py-1 text-[#ffd4a8]">ORIGINAL WORK</span>
                <span>原作 · Qiuzizhao</span>
              </div>
              <p className="mt-2 text-[11px] leading-6 text-white/60 sm:text-xs">
                3D 体验内容 1:1 保留自原作 <a className="text-[#9fd7ee] underline-offset-2 hover:underline" href={UPSTREAM_REPO} target="_blank" rel="noreferrer">Qiuzizhao/skyline-express</a>，未做任何修改；Dream Space 负责展示入口、排版与镜像仓库。原作仓库未附带 LICENSE，如原作者对搬运有异议，可随时联系下线。
              </p>
              <p className="mt-1 text-[10px] text-white/35">
                画面截取自原作实机渲染 · 音乐《老人と海》ヨルシカ · 配乐与场景版权归原作者所有
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <a
                href={ORIGINAL_SITE}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 text-[11px] text-white/80 transition-colors hover:bg-white/15"
              >
                访问原站 <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={MIRROR_REPO}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 text-[11px] text-white/80 transition-colors hover:bg-white/15"
              >
                镜像仓库 <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => openAt(0)}
                onMouseEnter={prefetchPlay}
                onFocus={prefetchPlay}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ffc08a] to-[#ff8a6b] px-4 text-[11px] font-bold text-[#2a1206] transition-transform hover:scale-[1.02]"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> 再坐一次
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[10px] text-white/35">
            <span className="inline-flex items-center gap-1.5">
              <TrainFront className="h-3.5 w-3.5" /> 驶向天际线 · Skyline Express — Dream Space 3D 体验
            </span>
            <div className="flex items-center gap-4">
              <Link href="/" className="inline-flex items-center gap-1 transition-colors hover:text-white/70">
                <ArrowLeft className="h-3 w-3" /> 返回 Dream Space
              </Link>
              <Link href="/projects" className="inline-flex items-center gap-1 transition-colors hover:text-white/70">
                更多项目 <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Player ================= */}
      {playing && typeof document !== "undefined" && createPortal(
        <div ref={playerRef} className="fixed inset-0 z-[200] flex flex-col bg-[#03101a]">
          <div
            className="flex min-h-12 shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#04121f]/95 px-2.5 backdrop-blur sm:px-5"
            style={{
              paddingTop: "env(safe-area-inset-top)",
              paddingLeft: "max(0.625rem, env(safe-area-inset-left))",
              paddingRight: "max(0.625rem, env(safe-area-inset-right))",
            }}
          >
            <button
              type="button"
              onClick={closePlayer}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> 返回 Dream Space
            </button>
            <div className="hidden items-center gap-2 text-[10px] tracking-[0.16em] text-white/65 sm:flex">
              <TrainFront className="h-3.5 w-3.5 text-[#ffb27a]" />
              {mobileLite ? "移动轻享版 · Mobile Cinema" : "驶向天际线 · Skyline Express"}
              <span className="text-white/30">/</span>
              <span className="text-white/40">1:1 原作</span>
            </div>
            <div className="flex items-center gap-1.5">
              {isTouch && (
                <button
                  type="button"
                  onClick={toggleMobileLite}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#9fd7ee]/35 bg-[#38bdf8]/15 px-3 text-[11px] font-medium text-[#9fd7ee] transition-colors hover:bg-[#38bdf8]/25"
                >
                  {mobileLite ? <Sparkles className="h-3.5 w-3.5" /> : <Smartphone className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{mobileLite ? "3D 体验" : "轻享版"}</span>
                </button>
              )}
              {!mobileLite && (
                <a
                  href={iframeSrc}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-[11px] text-white/80 transition-colors hover:bg-white/15"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">新窗口</span>
                </a>
              )}
              {isTouch && (
                <button
                  type="button"
                  onClick={enterLandscape}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#ffd4a8]/35 bg-[#ffb27a]/15 px-3 text-[11px] font-medium text-[#ffd4a8] transition-colors hover:bg-[#ffb27a]/25"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">横屏</span>
                </button>
              )}
              <button
                type="button"
                onClick={toggleFullscreen}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-[11px] text-white/80 transition-colors hover:bg-white/15"
              >
                {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{isFullscreen ? "退出全屏" : "全屏"}</span>
              </button>
            </div>
          </div>
          <div className="relative min-h-0 flex-1">
            {mobileLite ? (
              <MobileCine onSwitch3D={toggleMobileLite} />
            ) : (
              <>
                {!loaded && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#03101a]">
                    <div className="relative flex h-16 w-16 items-center justify-center">
                      <div className="absolute inset-0 animate-spin rounded-full border-2 border-white/10 border-t-[#ffb27a]" />
                      <TrainFront className="h-6 w-6 text-[#ffb27a]" />
                    </div>
                    <div className="text-center">
                      <div className="vn-serif text-base font-bold text-white" style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}>
                        正在准备旅程…
                      </div>
                      <div className="mt-1.5 text-[11px] text-white/50">正在铺开整座城市与海面 · 配乐将在开始播放时加载</div>
                    </div>
                    <div className="h-1 w-52 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-1/2 animate-[skyline-load_1.4s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-[#ffb27a] to-[#9fd7ee]" />
                    </div>
                  </div>
                )}
                <iframe
                  key={nonce}
                  src={iframeSrc}
                  title="驶向天际线 · Skyline Express"
                  className="h-full w-full border-0"
                  allow="autoplay; fullscreen; gamepad; pointer-lock"
                  allowFullScreen
                  onLoad={() => setLoaded(true)}
                />
              </>
            )}
            {playing && isTouch && isPortrait && !mobileLite && !rotateDismissed && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-[#03101a]/92 px-6 text-center backdrop-blur-sm">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#ffd4a8]/30 bg-[#ffb27a]/10">
                  <Smartphone className="h-8 w-8 text-[#ffd4a8]" />
                  <RotateCw className="absolute -right-2 -top-2 h-5 w-5 animate-pulse text-[#9fd7ee]" />
                </div>
                <div>
                  <div className="vn-serif text-xl font-bold text-white" style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}>
                    横屏游玩更带感
                  </div>
                  <p className="mx-auto mt-2 max-w-xs text-[11px] leading-6 text-white/60">
                    左右旋转手机，或点下方按钮一键全屏横屏。完整 3D 对手机性能要求较高，建议选「高清」画质；如果仍然卡顿，可点右上角切到「轻享版」。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={enterLandscape}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-[#ffc08a] via-[#ff9f74] to-[#ff7f6b] px-5 text-xs font-bold text-[#2a1206] shadow-[0_14px_36px_-12px_rgba(255,150,110,.85)] active:scale-[.98]"
                >
                  <RotateCw className="h-4 w-4" />
                  一键横屏 / 全屏
                </button>
                <p className="text-[10px] leading-5 text-white/40">
                  {canLockOrientation
                    ? "若未自动旋转，请再点一次按钮或手动横放手机"
                    : "当前浏览器不支持自动横屏，请关闭系统「方向锁定」后横放手机"}
                </p>
                <button
                  type="button"
                  onClick={() => setRotateDismissed(true)}
                  className="inline-flex min-h-[36px] items-center rounded-full border border-white/20 bg-white/5 px-4 text-[11px] text-white/75"
                >
                  继续竖屏游玩（完整 3D）
                </button>
                <button
                  type="button"
                  onClick={closePlayer}
                  className="text-[11px] text-white/55 underline underline-offset-4"
                >
                  返回 Dream Space
                </button>
              </div>
            )}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden justify-center pb-1.5 sm:flex">
            {!mobileLite && (
              <span className="rounded-full bg-black/45 px-3 py-1 text-[9px] tracking-wider text-white/60 backdrop-blur">
                自由探索：点左键锁定鼠标 · 再点 / Esc 解锁 · H 隐藏界面 / F 全屏 · 左上角返回 Dream Space
              </span>
            )}
          </div>
        </div>,
        document.body
      )}

      <style>{`
        @keyframes skyline-load {
          0% { transform: translateX(-110%); }
          100% { transform: translateX(220%); }
        }
      `}</style>
    </div>
  );
}

/** 手机轻享版：用实机画面做的电影式巡游，秒开、流畅；可随时切回完整 3D */
function MobileCine({ onSwitch3D }: { onSwitch3D: () => void }) {
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [musicOn, setMusicOn] = useState(false);
  const [musicLoading, setMusicLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const touchX = useRef<number | null>(null);
  const total = STATIONS.length;
  const next = useCallback(() => setIndex((v) => (v + 1) % total), [total]);
  const prev = useCallback(() => setIndex((v) => (v - 1 + total) % total), [total]);

  useEffect(() => {
    if (!autoPlay) return;
    const t = window.setInterval(next, 6000);
    return () => window.clearInterval(t);
  }, [autoPlay, next]);

  // 预加载下一站画面，切换更顺
  useEffect(() => {
    const nxt = STATIONS[(index + 1) % total];
    const img = new window.Image();
    img.src = nxt.image;
  }, [index, total]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    if (musicOn) {
      setMusicLoading(true);
      a.play()
        .then(() => setMusicLoading(false))
        .catch(() => {
          setMusicLoading(false);
          setMusicOn(false);
        });
    } else {
      a.pause();
      setMusicLoading(false);
    }
  }, [musicOn]);

  useEffect(() => () => audioRef.current?.pause(), []);

  const st = STATIONS[index];
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#03101a]"
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        if (start == null) return;
        const dx = (e.changedTouches[0]?.clientX ?? start) - start;
        if (Math.abs(dx) > 42) {
          if (dx < 0) next();
          else prev();
        }
      }}
    >
      <AnimatePresence>
        <motion.img
          key={st.id}
          src={st.image}
          alt={st.alt}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1.02 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-[#03101a] via-[#03101a]/25 to-[#03101a]/55" />

      <div className="absolute left-4 top-4 sm:left-6 sm:top-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd4a8]/35 bg-[#04121f]/60 px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-[#ffd4a8] backdrop-blur">
          <Sparkles className="h-3 w-3" /> 轻享版 · MOBILE CINEMA
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 p-4 sm:p-6"
        style={{
          paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
          paddingLeft: "max(1rem, env(safe-area-inset-left))",
          paddingRight: "max(1rem, env(safe-area-inset-right))",
        }}
      >
        <div className="mb-4 flex gap-1.5">
          {STATIONS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={s.name}
              className="h-1 flex-1 overflow-hidden rounded-full bg-white/20"
            >
              <span
                className={`block h-full rounded-full bg-gradient-to-r from-[#ffb27a] to-[#ff8a6b] transition-all ${
                  i === index ? "w-full" : "w-0"
                } ${i === index && autoPlay ? "duration-[6000ms]" : "duration-300"}`}
              />
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={st.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45 }}
            className="flex items-end justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="font-mono text-[10px] tracking-[0.2em] text-[#9fd7ee]">
                {st.clock} · {st.subtitle}
              </div>
              <h2
                className="vn-serif mt-1 text-3xl font-bold text-white sm:text-4xl"
                style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}
              >
                {st.name}
              </h2>
              <p className="mt-1.5 max-w-md text-[11px] leading-6 text-white/70 sm:text-sm">{st.desc}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={prev}
                aria-label="上一站"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                aria-label={autoPlay ? "暂停" : "播放"}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-[#ffc08a] to-[#ff8a6b] text-[#2a1206] shadow-lg active:scale-95"
              >
                {autoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="下一站"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur active:scale-95"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMusicOn((v) => !v)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 text-[11px] transition-colors ${
                musicOn
                  ? "border-[#ffd4a8]/45 bg-[#ffb27a]/20 text-[#ffd4a8]"
                  : "border-white/20 bg-white/5 text-white/75"
              }`}
            >
              <Music className="h-3.5 w-3.5" /> {musicLoading ? "加载中…" : musicOn ? "配乐开" : "配乐"}
            </button>
            <button
              type="button"
              onClick={onSwitch3D}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#9fd7ee]/35 bg-[#38bdf8]/15 px-3 text-[11px] font-medium text-[#9fd7ee]"
            >
              <Sparkles className="h-3.5 w-3.5" /> 体验完整 3D
            </button>
          </div>
          <span className="text-[9px] text-white/40">左右滑动切换站点 · 秒开流畅</span>
        </div>
      </div>
      <audio ref={audioRef} src="/dream/skyline-express/play/music.m4a" loop preload="none" />
    </div>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-[24px] items-center justify-center rounded-md border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white/85 shadow-[inset_0_-1px_0_rgba(0,0,0,.35)]">
      {children}
    </kbd>
  );
}
