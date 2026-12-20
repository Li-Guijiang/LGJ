"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Loader2,
  MessageCircleHeart,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { developer } from "@/data/developer";
import { siteConfig } from "@/siteConfig";
import { useToast } from "@/components/providers/ToastProvider";
import {
  createNoticeMessage,
  getNoticeMessages,
  type NoticeMessage,
} from "@/app/api/notice";

/** 本次浏览会话只自动弹出一次；关闭后同标签页内不再打扰 */
const NOTICE_KEY = "dream-dev-notice-session-v2";
const NICK_KEY = "dream-notice-nickname";
const MAX_LEN = 120;

const LINES = [
  `嗨，欢迎来到 Dream Space。我是李贵江，也可以叫我 ${developer.nickname}。`,
  "这里和根路径的 DreamAI 是同一套长期计划：一个负责陪你思考与创造，一个用来放代码、项目和一路走来的记录。",
  "最近在打磨的是 LGJ 统一站、DreamAI 的文档模式，以及 Skyline Express 和 3DGS 学院实景。",
  "如果也对 AI、全栈或 3D 有兴趣，欢迎在右边的公告板留句话——我会看到。",
];

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#22d3ee,#0284c7)",
  "linear-gradient(135deg,#818cf8,#4f46e5)",
  "linear-gradient(135deg,#5eead4,#0d9488)",
  "linear-gradient(135deg,#60a5fa,#2563eb)",
  "linear-gradient(135deg,#a5b4fc,#6366f1)",
  "linear-gradient(135deg,#38bdf8,#6366f1)",
];

function avatarGradient(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) % 997;
  return AVATAR_GRADIENTS[h % AVATAR_GRADIENTS.length];
}

function formatTime(raw: string) {
  const t = new Date(raw);
  if (Number.isNaN(t.getTime())) return "";
  const diff = Date.now() - t.getTime();
  if (diff < 60_000) return "刚刚";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`;
  return `${t.getMonth() + 1} 月 ${t.getDate()} 日`;
}

const STARS = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37 + 7) % 96}%`,
  top: `${(i * 23 + 11) % 82}%`,
  size: i % 5 === 0 ? 3 : i % 3 === 0 ? 2.5 : 1.5,
  delay: `${(i * 0.37) % 4}s`,
  duration: `${3 + (i % 5) * 0.6}s`,
}));

export default function DeveloperAnnouncement() {
  const pathname = usePathname();
  const router = useRouter();
  const { addToast } = useToast();
  const reduced = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [typedCount, setTypedCount] = useState(0);

  const [messages, setMessages] = useState<NoticeMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [posting, setPosting] = useState(false);
  const [nickname, setNickname] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [sentId, setSentId] = useState<number | null>(null);

  const contentRef = useRef<HTMLInputElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const line = LINES[step] ?? "";
  const typing = typedCount < line.length;
  const isLast = step === LINES.length - 1;
  const displayText = useMemo(() => line.slice(0, typedCount), [line, typedCount]);
  const count = messages.length;

  const remember = useCallback(() => {
    try {
      sessionStorage.setItem(NOTICE_KEY, "1");
    } catch {
      /* ignore */
    }
  }, []);

  const close = useCallback(
    (rememberSeen = true) => {
      if (rememberSeen) remember();
      setOpen(false);
    },
    [remember]
  );

  const start = useCallback(() => {
    setStep(0);
    setTypedCount(0);
    setOpen(true);
  }, []);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setMessages(await getNoticeMessages(50));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // 本次会话第一次进入首页时自动弹出
  useEffect(() => {
    if (pathname !== "/") return;
    try {
      if (sessionStorage.getItem(NOTICE_KEY)) return;
    } catch {
      /* ignore */
    }
    const timer = window.setTimeout(start, 3800);
    return () => window.clearTimeout(timer);
  }, [pathname, start]);

  // 手动打开入口（首页横幅 / 开发者页按钮）
  useEffect(() => {
    const handler = () => start();
    window.addEventListener("dream:open-dev-announcement", handler);
    return () => window.removeEventListener("dream:open-dev-announcement", handler);
  }, [start]);

  // 打开时拉取留言、读取上次昵称
  useEffect(() => {
    if (!open) return;
    void loadMessages();
    try {
      const saved = localStorage.getItem(NICK_KEY);
      if (saved) setNickname(saved);
    } catch {
      /* ignore */
    }
  }, [open, loadMessages]);

  // 打字机
  useEffect(() => {
    if (!open) return;
    if (reduced) {
      setTypedCount(line.length);
      return;
    }
    setTypedCount(0);
    const timer = window.setInterval(() => {
      setTypedCount((value) => {
        if (value >= line.length) {
          window.clearInterval(timer);
          return value;
        }
        return value + 1;
      });
    }, 26);
    return () => window.clearInterval(timer);
  }, [open, step, line, reduced]);

  // 滚动锁定 + ESC
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const advance = useCallback(() => {
    if (typing) {
      setTypedCount(line.length);
      return;
    }
    if (!isLast) setStep((s) => s + 1);
  }, [typing, isLast, line.length]);

  const goDeveloper = useCallback(() => {
    close();
    router.push("/developer");
  }, [close, router]);

  const focusBoard = useCallback(() => {
    window.setTimeout(() => {
      boardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      contentRef.current?.focus();
    }, 80);
  }, []);

  const submit = useCallback(async () => {
    const text = content.trim();
    if (!text) {
      setError("先写点什么再发送吧");
      return;
    }
    if (text.length > MAX_LEN) {
      setError(`最多 ${MAX_LEN} 个字`);
      return;
    }
    setPosting(true);
    setError("");
    try {
      const msg = await createNoticeMessage({ nickname: nickname.trim(), content: text });
      setMessages((prev) => [msg, ...prev.filter((m) => m.id !== msg.id)]);
      setContent("");
      setSentId(msg.id);
      try {
        if (nickname.trim()) localStorage.setItem(NICK_KEY, nickname.trim());
      } catch {
        /* ignore */
      }
      addToast("success", "留言已送达，Dream 会看到的。");
      window.setTimeout(() => setSentId(null), 2800);
    } catch (e) {
      const detail = e instanceof Error ? e.message : "发送失败，请稍后再试";
      setError(detail);
      addToast("error", detail);
    } finally {
      setPosting(false);
    }
  }, [addToast, content, nickname]);

  const onContentKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
        e.preventDefault();
        void submit();
      }
    },
    [submit]
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[99990] flex items-center justify-center p-2 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Dream Space 开发公告与公告留言板"
        >
          <div className="absolute inset-0 bg-[#020b17]/78 backdrop-blur-[7px]" onClick={() => close()} />

          <motion.div
            initial={{ opacity: 0, y: 34, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 240, damping: 25 }}
            className="relative flex max-h-[94vh] w-full max-w-[1020px] flex-col overflow-y-auto rounded-[24px] border border-cyan-200/20 bg-[#06172c] text-slate-100 shadow-[0_34px_90px_rgba(0,8,20,0.65)] sm:rounded-[30px] md:h-[660px] md:max-h-[92vh] md:overflow-hidden"
          >
            <button
              type="button"
              onClick={() => close()}
              aria-label="关闭公告"
              className="absolute right-3 top-3 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-slate-950/45 text-white/80 backdrop-blur transition-colors hover:bg-slate-950/75 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[minmax(0,1fr)_342px]">
              {/* ================= 左侧：开发公告 ================= */}
              <div className="flex min-w-0 flex-col md:min-h-0">
                <div className="relative h-[206px] shrink-0 overflow-hidden sm:h-[230px]">
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(circle at 78% 16%, rgba(99,102,241,0.34), transparent 38%), radial-gradient(circle at 14% 86%, rgba(34,211,238,0.24), transparent 42%), linear-gradient(145deg,#06172c 0%,#0a2b4c 52%,#111a42 100%)",
                    }}
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 opacity-[0.09] [background-image:linear-gradient(rgba(165,243,252,0.85)_1px,transparent_1px),linear-gradient(90deg,rgba(165,243,252,0.85)_1px,transparent_1px)] [background-size:38px_38px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
                  />
                  {STARS.map((star, i) => (
                    <span
                      key={i}
                      className="absolute rounded-full bg-cyan-100"
                      style={{
                        left: star.left,
                        top: star.top,
                        width: star.size,
                        height: star.size,
                        opacity: 0.65,
                        animation: `vn-twinkle ${star.duration} ease-in-out ${star.delay} infinite`,
                      }}
                    />
                  ))}
                  {/* 轨道光环 */}
                  <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-cyan-200/15 sm:-right-8 sm:-top-24 sm:h-80 sm:w-80" />
                  <div className="pointer-events-none absolute -right-4 -top-8 h-44 w-44 rounded-full border border-indigo-300/20 sm:right-6 sm:-top-12 sm:h-56 sm:w-56" />
                  <div className="pointer-events-none absolute right-12 top-7 h-20 w-20 rounded-full bg-cyan-300/15 blur-2xl sm:right-28 sm:top-10 sm:h-28 sm:w-28" />

                  {/* 顶部标签 */}
                  <div className="absolute left-4 top-3.5 flex flex-wrap items-center gap-1.5 sm:left-6 sm:top-4">
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-cyan-200/20 bg-white/[0.07] px-3 py-1 text-[9px] font-bold tracking-[0.2em] text-cyan-100 shadow-lg backdrop-blur sm:text-[10px]">
                      <Sparkles className="h-3 w-3 text-cyan-200" />
                      DEVELOPER&apos;S LETTER
                    </span>
                    <span className="w-fit rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[9px] tracking-wider text-white/65 backdrop-blur sm:text-[10px]">
                      开发公告 · 2026.12
                    </span>
                  </div>

                  {/* DreamAI 入口 */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 sm:bottom-5 sm:left-6 sm:right-6">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-cyan-200/25 bg-white/10 shadow-lg backdrop-blur sm:h-14 sm:w-14">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/dream/images/dream/dreamai-icon.png"
                          alt=""
                          className="h-10 w-10 rounded-xl object-cover sm:h-12 sm:w-12"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="flex items-baseline gap-1.5">
                          <span
                            className="text-xl font-black tracking-tight text-white sm:text-2xl"
                            style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}
                          >
                            Dream
                          </span>
                          <span className="bg-gradient-to-r from-cyan-300 to-indigo-300 bg-clip-text text-lg font-bold tracking-[0.14em] text-transparent sm:text-xl">
                            SPACE
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-[10px] tracking-wide text-cyan-100/60 sm:text-[11px]">
                          DREAM AI × LGJ · 李贵江的个人空间
                        </p>
                      </div>
                    </div>
                    <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[9px] font-medium tracking-wider text-cyan-100/65 backdrop-blur sm:inline-flex">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
                      LGJ 统一站 · 正在维护
                    </span>
                  </div>
                </div>

                {/* 对话框 */}
                <div className="relative flex flex-1 flex-col bg-[#071d35] px-3 pb-4 pt-3 sm:px-5 sm:pb-5 md:min-h-0">
                  <div
                    className="relative cursor-pointer rounded-[18px] border border-cyan-200/15 bg-[linear-gradient(150deg,rgba(255,255,255,0.075),rgba(255,255,255,0.03))] px-4 pb-3 pt-5 shadow-[0_16px_38px_rgba(0,8,20,0.28)] backdrop-blur-sm transition-colors hover:border-cyan-200/25 sm:rounded-[22px] sm:px-6 sm:pb-4 sm:pt-5"
                    onClick={advance}
                  >
                    <span className="absolute -top-3.5 left-4 flex items-center gap-1.5 rounded-full border border-cyan-200/20 bg-[#0b2f50] py-1 pl-1 pr-3.5 text-[10px] font-bold tracking-wider text-cyan-50 shadow-lg sm:left-5 sm:text-[11px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={developer.avatar} alt="" className="h-5 w-5 rounded-full border border-cyan-200/30 object-cover" />
                      {developer.nickname} · 本站开发者
                    </span>

                    <div className="relative min-h-[104px] sm:min-h-[112px]">
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={step}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="text-[14px] leading-7 text-cyan-50/90 sm:text-[15.5px] sm:leading-8"
                          style={{ fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}
                        >
                          {displayText}
                          {typing && (
                            <span
                              className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-cyan-300"
                              style={{ animation: "vn-caret 0.9s steps(1) infinite" }}
                            />
                          )}
                        </motion.p>
                      </AnimatePresence>
                    </div>

                    <div className="mt-1 flex items-end justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {LINES.map((_, i) => (
                          <span
                            key={i}
                            className="h-1.5 rounded-full transition-all duration-300"
                            style={{
                              width: i === step ? 18 : 6,
                              background: i === step ? "#67e8f9" : "rgba(148,197,255,0.22)",
                            }}
                          />
                        ))}
                        <span className="ml-1.5 text-[9px] tracking-wider text-cyan-100/35">DREAM SPACE</span>
                      </div>
                      {!isLast && (
                        <span className="flex items-center gap-1 text-[10px] text-cyan-100/45">
                          {typing ? "点击跳过" : "点击继续"}
                          <motion.span animate={{ y: [0, 3, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
                            ▾
                          </motion.span>
                        </span>
                      )}
                    </div>

                    <AnimatePresence>
                      {isLast && !typing && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mt-3 flex flex-wrap items-center gap-2 border-t border-cyan-100/10 pt-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a
                            href={siteConfig.dreamAiUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 px-4 text-[12px] font-bold text-[#052038] shadow-[0_10px_24px_-10px_rgba(56,189,248,0.85)] transition-transform hover:-translate-y-0.5"
                          >
                            和 Dream AI 聊聊
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={goDeveloper}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-cyan-200/20 bg-white/5 px-4 text-[12px] font-bold text-cyan-50 transition-colors hover:bg-white/10"
                          >
                            认识开发者
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={focusBoard}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3 text-[11px] text-cyan-100/60 transition-colors hover:text-white"
                          >
                            <MessageCircleHeart className="h-3.5 w-3.5" />
                            去留言
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <p className="mt-2 text-center text-[10px] leading-4 text-cyan-100/35">
                    本次浏览弹出一次 · 留言会公开展示在公告里 · 项目进度同步在开发者页
                  </p>
                </div>
              </div>

              {/* ================= 右侧：公告留言板 ================= */}
              <aside
                id="dev-notice-board"
                ref={boardRef}
                className="relative flex min-h-[300px] flex-col border-t border-cyan-100/10 bg-[#051426] md:min-h-0 md:border-l md:border-t-0"
              >
                <div className="h-1 w-full shrink-0">
                  <div
                    className="h-full w-full"
                    style={{
                      background: "linear-gradient(90deg,#22d3ee,#60a5fa,#818cf8,#22d3ee)",
                      backgroundSize: "200% 100%",
                      animation: "vn-shimmer 6s linear infinite",
                    }}
                  />
                </div>

                <div className="flex shrink-0 items-start justify-between gap-2 px-4 pb-1 pt-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-[12px] font-bold tracking-wider text-cyan-100">
                      <MessageCircleHeart className="h-4 w-4 text-cyan-300" />
                      公告留言板
                    </p>
                    <p className="mt-0.5 text-[10px] text-cyan-100/40">给这条公告留句话，Dream 都会看到</p>
                  </div>
                  <motion.span
                    key={count}
                    initial={{ scale: 1.25 }}
                    animate={{ scale: 1 }}
                    className="mt-0.5 shrink-0 rounded-full border border-cyan-200/15 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-bold text-cyan-100"
                  >
                    {count} 条
                  </motion.span>
                </div>

                <div className="relative min-h-[120px] flex-1 overflow-hidden">
                  <div className="absolute inset-0 space-y-2 overflow-y-auto px-3 pb-2 pt-2 vn-scroll-hidden md:pb-3">
                    {loading && (
                      <div className="space-y-2">
                        {[0, 1, 2].map((i) => (
                          <div key={i} className="h-14 animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.04]" />
                        ))}
                      </div>
                    )}

                    {!loading && loadError && (
                      <button
                        type="button"
                        onClick={() => void loadMessages()}
                        className="w-full rounded-xl border border-dashed border-cyan-200/20 bg-white/[0.03] px-3 py-4 text-[11px] text-cyan-100/70 transition-colors hover:bg-white/[0.06]"
                      >
                        留言加载失败，点这里重试
                      </button>
                    )}

                    {!loading && !loadError && messages.length === 0 && (
                      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-200/15 bg-white/[0.025] px-3 py-6 text-center">
                        <motion.div
                          animate={{ y: [0, -5, 0] }}
                          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                          className="grid h-10 w-10 place-items-center rounded-full bg-cyan-400/10 text-cyan-300"
                        >
                          <Sparkles className="h-5 w-5" />
                        </motion.div>
                        <p className="text-[11px] font-bold text-cyan-50/80">还没有留言，来写下第一条吧</p>
                        <p className="text-[10px] text-cyan-100/35">你的话会留在这条公告下面</p>
                      </div>
                    )}

                    {!loading &&
                      !loadError &&
                      messages.map((m) => (
                        <motion.div
                          key={m.id}
                          layout
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.25 }}
                          className={`rounded-xl border bg-white/[0.055] p-2.5 transition-shadow ${
                            sentId === m.id
                              ? "border-cyan-300/50 shadow-[0_0_0_3px_rgba(103,232,249,0.12)]"
                              : "border-white/[0.07]"
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white shadow-sm"
                              style={{ background: avatarGradient(m.nickname) }}
                            >
                              {(m.nickname || "路").slice(0, 1)}
                            </span>
                            <span className="truncate text-[11px] font-bold text-cyan-50/90">{m.nickname}</span>
                            <span className="ml-auto shrink-0 text-[9px] text-cyan-100/35">{formatTime(m.created_at)}</span>
                          </div>
                          <p className="mt-1.5 whitespace-pre-wrap break-words text-[11.5px] leading-5 text-cyan-50/70">
                            {m.content}
                          </p>
                        </motion.div>
                      ))}
                  </div>
                </div>

                <div className="relative shrink-0 border-t border-cyan-100/10 bg-[#071b31]/90 p-3 backdrop-blur">
                  <div className="flex items-center gap-1.5">
                    <input
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value.slice(0, 12))}
                      maxLength={12}
                      placeholder="昵称"
                      aria-label="昵称"
                      className="h-9 w-[74px] shrink-0 rounded-full border border-cyan-100/15 bg-white/[0.055] px-2.5 text-[11px] text-cyan-50 outline-none transition placeholder:text-cyan-100/25 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/10"
                    />
                    <div className="relative min-w-0 flex-1">
                      <input
                        ref={contentRef}
                        value={content}
                        onChange={(e) => setContent(e.target.value.slice(0, MAX_LEN))}
                        onKeyDown={onContentKeyDown}
                        maxLength={MAX_LEN}
                        placeholder="写下一句话…"
                        aria-label="留言内容"
                        className="h-9 w-full rounded-full border border-cyan-100/15 bg-white/[0.055] pl-3 pr-12 text-[12px] text-cyan-50 outline-none transition placeholder:text-cyan-100/25 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/10"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-cyan-100/30">
                        {content.length}/{MAX_LEN}
                      </span>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      disabled={posting || !content.trim()}
                      onClick={() => void submit()}
                      aria-label="发送留言"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan-300 to-indigo-400 text-[#052038] shadow-lg transition-all disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </motion.button>
                  </div>

                  <div className="mt-1 flex items-center justify-between gap-2 px-1 text-[9.5px] leading-4">
                    <span className={error ? "text-rose-300" : "text-cyan-100/35"}>
                      {error || "留言会公开展示在公告里，请友善发言"}
                    </span>
                    {sentId !== null && (
                      <motion.span
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="shrink-0 font-bold text-emerald-300"
                      >
                        已送达
                      </motion.span>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
