"use client";

import { useBackground } from "@/components/providers/BackgroundProvider";
import { siteConfig } from "@/siteConfig";

export default function BackgroundRenderer() {
  const { bgImage, bgBlur } = useBackground();
  const current = bgImage || siteConfig.bgImages[0];
  const isVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(current);

  return (
    <div className="fixed inset-0 -z-10 h-lvh">
      {siteConfig.useGradient ? (
        <>
          <div
            className="absolute inset-0 gradient-background"
            style={{
              backgroundImage: `linear-gradient(135deg, ${siteConfig.themeColors.join(", ")})`,
            }}
          />
          {/* 浅色模式给深蓝底色盖一层雾白，暗色模式则保留深海的层次 */}
          <div className="absolute inset-0 bg-sky-50/85 transition-colors duration-500 dark:bg-[#040d1c]/55" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_10%,rgba(34,211,238,0.22),transparent_40%),radial-gradient(circle_at_84%_16%,rgba(99,102,241,0.26),transparent_44%),radial-gradient(circle_at_50%_100%,rgba(56,189,248,0.18),transparent_52%)]" />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(148,197,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(148,197,255,0.7)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_18%,transparent_74%)]"
          />
        </>
      ) : (
        <>
          {isVideo ? (
            <video
              className="absolute inset-0 w-full h-full object-cover"
              src={current}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={siteConfig.bgPoster || undefined}
            />
          ) : (
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: `url(${current})`,
              }}
            />
          )}
          {/* 深色模式遮罩 */}
          <div className="absolute inset-0 bg-transparent dark:bg-black/60 transition-colors duration-500" />
          {bgBlur > 0 && (
            <div
              className="absolute inset-0"
              style={{
                backdropFilter: `blur(${bgBlur}px)`,
                WebkitBackdropFilter: `blur(${bgBlur}px)`,
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
