import { useState } from "react";
import type { Show } from "@/types";

// 每个演出者的视觉配置
export interface PosterTheme {
  bgFrom: string;
  bgTo: string;
  accent: string;
  accent2: string;
  pattern: "stars" | "soundwave" | "urban" | "spotlight" | "geometric";
}

export const POSTER_THEMES: Record<string, PosterTheme> = {
  // 周杰伦 - 紫蓝魔法风
  "周杰伦": {
    bgFrom: "#1a0b3d",
    bgTo: "#4a1f8a",
    accent: "#a855f7",
    accent2: "#3b82f6",
    pattern: "stars",
  },
  // 五月天 - 深蓝摇滚风
  "五月天": {
    bgFrom: "#0a1929",
    bgTo: "#1a3a5c",
    accent: "#60a5fa",
    accent2: "#2563eb",
    pattern: "soundwave",
  },
  // 薛之谦 - 橙粉暖风
  "薛之谦": {
    bgFrom: "#2d0a14",
    bgTo: "#8b1e3f",
    accent: "#fb7185",
    accent2: "#f97316",
    pattern: "spotlight",
  },
  // 林俊杰 - 紫金优雅风
  "林俊杰": {
    bgFrom: "#1a0d2e",
    bgTo: "#4c2a85",
    accent: "#fbbf24",
    accent2: "#a78bfa",
    pattern: "geometric",
  },
  // Jony J - 霓虹嘻哈风
  "Jony J": {
    bgFrom: "#0a0a1a",
    bgTo: "#1e1b4b",
    accent: "#ec4899",
    accent2: "#06b6d4",
    pattern: "urban",
  },
  // 张杰 - 星际蓝银风
  "张杰": {
    bgFrom: "#0a1a3a",
    bgTo: "#1e3a6a",
    accent: "#60a5fa",
    accent2: "#a78bfa",
    pattern: "stars",
  },
  // 邓紫棋 - 紫海梦幻风
  "邓紫棋": {
    bgFrom: "#1a0a2e",
    bgTo: "#4a1a6a",
    accent: "#c084fc",
    accent2: "#f0abfc",
    pattern: "geometric",
  },
  // 周深 - 空灵深海风
  "周深": {
    bgFrom: "#0a1a2e",
    bgTo: "#1e3a5c",
    accent: "#7dd3fc",
    accent2: "#a5b4fc",
    pattern: "spotlight",
  },
  // 李荣浩 - 暖调简约风
  "李荣浩": {
    bgFrom: "#1a1410",
    bgTo: "#3a2e26",
    accent: "#d4a574",
    accent2: "#e8c896",
    pattern: "urban",
  },
};

function getTheme(artist: string): PosterTheme {
  return POSTER_THEMES[artist] ?? POSTER_THEMES["周杰伦"];
}

// 演出海报组件（支持图片海报 / SVG 海报）
export function ShowPoster({
  show,
  className,
  rounded = true,
  variant = "list",
}: {
  show: Show;
  className?: string;
  rounded?: boolean;
  /** 使用列表图还是详情页横幅图 */
  variant?: "list" | "banner";
}) {
  const theme = getTheme(show.artist);
  const imageSrc = variant === "banner" ? show.bannerImage : show.listImage;
  const [imgError, setImgError] = useState(false);

  // 有图片且未加载失败则渲染图片海报；图片加载失败时自动回退到 SVG 海报
  if (imageSrc && !imgError) {
    return (
      <div
        className={`relative overflow-hidden ${rounded ? "rounded-2xl" : ""} ${className ?? ""}`}
        style={{ background: `linear-gradient(160deg, ${theme.bgFrom}, ${theme.bgTo})` }}
      >
        <img
          src={imageSrc}
          alt={`${show.artist} - ${show.title}`}
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
          onError={() => setImgError(true)}
        />
        {/* 渐变遮罩，保证文字可读性 */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30" />
      </div>
    );
  }

  const patternId = `pattern-${show.id}`;
  const glowId = `glow-${show.id}`;

  return (
    <div
      className={`relative overflow-hidden ${rounded ? "rounded-2xl" : ""} ${className ?? ""}`}
      style={{ background: `linear-gradient(160deg, ${theme.bgFrom}, ${theme.bgTo})` }}
    >
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <radialGradient id={glowId} cx="50%" cy="30%" r="60%">
            <stop offset="0%" stopColor={theme.accent} stopOpacity="0.4" />
            <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${patternId}-fade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="0.15" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* 中央光晕 */}
        <rect width="400" height="300" fill={`url(#${glowId})`} />

        {/* 背景图案 */}
        <PatternLayer theme={theme} patternId={patternId} />

        {/* 舞台聚光灯 */}
        <StageLights theme={theme} />

        {/* 艺人剪影 */}
        <PerformerSilhouette theme={theme} />

        {/* 底部观众剪影 */}
        <CrowdSilhouette />

        {/* 顶部渐变遮罩 */}
        <rect width="400" height="100" fill={`url(#${patternId}-fade)`} opacity="0.3" />
      </svg>

      {/* 文字层 */}
      <div className="absolute inset-0 flex flex-col justify-between p-4">
        <div className="flex items-start justify-between">
          <span
            className="text-[9px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm"
            style={{ background: `${theme.accent}30`, color: theme.accent }}
          >
            {show.category}
          </span>
          {show.tags[0] && (
            <span
              className="text-[9px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: theme.accent, color: "#fff" }}
            >
              {show.tags[0]}
            </span>
          )}
        </div>

        <div>
          <h3
            className="text-lg font-black text-white leading-tight mb-1"
            style={{ textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}
          >
            {show.title}
          </h3>
          <p
            className="text-xs font-bold"
            style={{ color: theme.accent }}
          >
            {show.artist}
          </p>
        </div>
      </div>
    </div>
  );
}

// 演出者头像组件
export function ArtistAvatar({
  artist,
  size = 48,
  className,
}: {
  artist: string;
  size?: number;
  className?: string;
}) {
  const theme = getTheme(artist);
  const initial = artist.charAt(0);

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 ${className ?? ""}`}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})`,
        boxShadow: `0 4px 12px ${theme.accent}40`,
      }}
    >
      {/* 装饰光环 */}
      <div
        className="absolute inset-0 rounded-full opacity-30"
        style={{
          background: `conic-gradient(from 0deg, transparent, ${theme.accent}, transparent)`,
        }}
      />
      <span
        className="relative font-black text-white"
        style={{ fontSize: size * 0.4 }}
      >
        {initial}
      </span>
    </div>
  );
}

// 背景图案层
function PatternLayer({ theme, patternId }: { theme: PosterTheme; patternId: string }) {
  switch (theme.pattern) {
    case "stars":
      return (
        <g opacity="0.6">
          {Array.from({ length: 20 }).map((_, i) => {
            const x = (i * 37) % 400;
            const y = (i * 23) % 200;
            const r = (i % 3) * 0.8 + 0.5;
            return (
              <circle key={i} cx={x} cy={y} r={r} fill="white" opacity={0.4 + (i % 3) * 0.2} />
            );
          })}
          {/* 大星星 */}
          <path d="M80,60 l3,8 l8,3 l-8,3 l-3,8 l-3,-8 l-8,-3 l8,-3 z" fill={theme.accent} opacity="0.6" />
          <path d="M320,50 l2,5 l5,2 l-5,2 l-2,5 l-2,-5 l-5,-2 l5,-2 z" fill="white" opacity="0.5" />
        </g>
      );
    case "soundwave":
      return (
        <g opacity="0.4">
          {Array.from({ length: 12 }).map((_, i) => {
            const x = 20 + i * 32;
            const h = 20 + Math.abs(Math.sin(i * 0.8)) * 60;
            return (
              <rect
                key={i}
                x={x}
                y={150 - h / 2}
                width="4"
                height={h}
                rx="2"
                fill={theme.accent}
                opacity={0.3 + (i % 3) * 0.15}
              />
            );
          })}
        </g>
      );
    case "urban":
      return (
        <g opacity="0.5">
          {/* 涂鸦风格线条 */}
          <path
            d="M0,180 Q100,140 200,180 T400,170"
            fill="none"
            stroke={theme.accent}
            strokeWidth="2"
            opacity="0.4"
          />
          <path
            d="M0,200 Q150,160 300,200 T400,190"
            fill="none"
            stroke={theme.accent2}
            strokeWidth="2"
            opacity="0.3"
          />
          {/* 几何方块 */}
          <rect x="50" y="40" width="20" height="20" fill={theme.accent} opacity="0.2" transform="rotate(15 60 50)" />
          <rect x="330" y="30" width="16" height="16" fill={theme.accent2} opacity="0.25" transform="rotate(-20 338 38)" />
          <circle cx="350" cy="80" r="6" fill={theme.accent} opacity="0.3" />
          <circle cx="40" cy="100" r="4" fill={theme.accent2} opacity="0.4" />
        </g>
      );
    case "spotlight":
      return (
        <g opacity="0.5">
          {/* 聚光灯光束 */}
          <polygon points="200,0 120,300 280,300" fill={theme.accent} opacity="0.08" />
          <polygon points="200,0 160,300 240,300" fill={theme.accent2} opacity="0.06" />
          {/* 光点 */}
          {Array.from({ length: 8 }).map((_, i) => (
            <circle
              key={i}
              cx={100 + (i * 30)}
              cy={40 + (i % 3) * 20}
              r={2 + (i % 2)}
              fill={theme.accent}
              opacity={0.3 + (i % 3) * 0.15}
            />
          ))}
        </g>
      );
    case "geometric":
      return (
        <g opacity="0.4">
          {/* 菱形图案 */}
          <polygon points="200,30 220,55 200,80 180,55" fill="none" stroke={theme.accent} strokeWidth="1.5" opacity="0.5" />
          <polygon points="200,50 215,70 200,90 185,70" fill="none" stroke={theme.accent2} strokeWidth="1" opacity="0.4" />
          {/* 装饰线 */}
          <line x1="0" y1="120" x2="400" y2="120" stroke={theme.accent} strokeWidth="0.5" opacity="0.2" />
          <line x1="0" y1="180" x2="400" y2="180" stroke={theme.accent2} strokeWidth="0.5" opacity="0.15" />
          {/* 小菱形 */}
          <polygon points="60,160 68,168 60,176 52,168" fill={theme.accent} opacity="0.3" />
          <polygon points="340,140 348,148 340,156 332,148" fill={theme.accent2} opacity="0.3" />
        </g>
      );
    default:
      return null;
  }
}

// 舞台聚光灯
function StageLights({ theme }: { theme: PosterTheme }) {
  return (
    <g opacity="0.3">
      <polygon points="200,0 80,300 120,300 200,50" fill={theme.accent} opacity="0.15" />
      <polygon points="200,0 320,300 280,300 200,50" fill={theme.accent2} opacity="0.12" />
    </g>
  );
}

// 艺人剪影
function PerformerSilhouette({ theme }: { theme: PosterTheme }) {
  return (
    <g opacity="0.85" transform="translate(200, 165)">
      {/* 麦克风架 */}
      <rect x="-2" y="0" width="4" height="80" fill="#000" opacity="0.6" />
      <circle cx="0" cy="-5" r="8" fill="#000" opacity="0.6" />
      {/* 头部 */}
      <circle cx="0" cy="-35" r="14" fill="#000" opacity="0.7" />
      {/* 身体 */}
      <path
        d="M-18,-15 Q-20,10 -15,40 L15,40 Q20,10 18,-15 Q10,-22 0,-22 Q-10,-22 -18,-15 Z"
        fill="#000"
        opacity="0.7"
      />
      {/* 光晕 */}
      <circle cx="0" cy="-35" r="20" fill={theme.accent} opacity="0.1" />
    </g>
  );
}

// 观众剪影
function CrowdSilhouette() {
  const heads = Array.from({ length: 30 }).map((_, i) => {
    const x = (i * 14) % 400;
    const y = 270 + Math.sin(i * 0.5) * 5;
    const r = 6 + (i % 3) * 2;
    return { x, y, r };
  });

  return (
    <g>
      {heads.map((h, i) => (
        <circle key={i} cx={h.x} cy={h.y} r={h.r} fill="#000" opacity="0.8" />
      ))}
      {/* 举起的荧光棒 */}
      {heads.filter((_, i) => i % 4 === 0).map((h, i) => (
        <g key={`stick-${i}`}>
          <line x1={h.x} y1={h.y - h.r} x2={h.x + 2} y2={h.y - h.r - 15} stroke="#fff" strokeWidth="1.5" opacity="0.3" />
          <circle cx={h.x + 2} cy={h.y - h.r - 15} r="2" fill="#fff" opacity="0.5" />
        </g>
      ))}
    </g>
  );
}
