import { useState, useEffect, useRef } from "react";
import { X, Loader2, ScanFace, ShieldCheck } from "lucide-react";
import type { PaymentMethod } from "@/types";
import { cn } from "@/lib/utils";

interface PaymentModalProps {
  method: PaymentMethod;
  amount: number;
  merchantName: string;
  /** 支付倒计时秒数 */
  countdownSeconds?: number;
  onSuccess: () => void;
  onClose: () => void;
  onTimeout: () => void;
}

type PayPhase = "scanning" | "processing" | "success";

const THEME = {
  alipay: {
    name: "支付宝",
    primary: "#1677FF",
    primaryLight: "#E8F1FF",
    primaryDark: "#0950B5",
    bg: "#F5F7FA",
    cardBg: "#FFFFFF",
    text: "#333333",
    subText: "#999999",
    logo: (
      <svg viewBox="0 0 48 48" className="w-7 h-7">
        <rect width="48" height="48" rx="10" fill="#1677FF" />
        <path d="M33 18c-2 4-5 7-9 9-3 1-6 1-7-1-1-2 0-4 2-5 2-1 4-1 6 0 1-2 2-3 3-5-3-1-7-1-10 1-4 2-5 7-2 10 3 3 9 3 14 0 4-2 7-5 9-9-2-1-4-1-6 0z" fill="#fff" />
      </svg>
    ),
  },
  wechat: {
    name: "微信支付",
    primary: "#07C160",
    primaryLight: "#E7F8EE",
    primaryDark: "#069654",
    bg: "#EDEDED",
    cardBg: "#FFFFFF",
    text: "#333333",
    subText: "#999999",
    logo: (
      <svg viewBox="0 0 48 48" className="w-7 h-7">
        <rect width="48" height="48" rx="10" fill="#07C160" />
        <path d="M18 14c-5 0-9 3-9 8 0 2 1 4 3 6l-1 3 4-2c1 0 2 1 3 1h2c0-1-1-2-1-3 3-1 5-3 5-6 0-4-3-7-6-7zm-3 6a1 1 0 110-2 1 1 0 010 2zm6 0a1 1 0 110-2 1 1 0 010 2zM37 26c0-4-4-7-8-7s-8 3-8 7 4 7 8 7c1 0 2 0 3-1l3 2-1-3c2-1 3-3 3-5zm-10-2a1 1 0 110-2 1 1 0 010 2zm5 0a1 1 0 110-2 1 1 0 010 2z" fill="#fff" />
      </svg>
    ),
  },
};

export default function PaymentModal({
  method,
  amount,
  merchantName,
  countdownSeconds = 30,
  onSuccess,
  onClose,
  onTimeout,
}: PaymentModalProps) {
  const theme = THEME[method];
  const [phase, setPhase] = useState<PayPhase>("scanning");
  const [remaining, setRemaining] = useState(countdownSeconds);
  const [scanProgress, setScanProgress] = useState(0);
  const timerRef = useRef<number>(0);
  const scanRafRef = useRef<number>(0);

  // 支付倒计时
  useEffect(() => {
    timerRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(timerRef.current);
          onTimeout();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [onTimeout]);

  // 人脸扫描动画
  useEffect(() => {
    let start: number | null = null;
    const scanDuration = 500; // 0.5秒扫描完成

    const animate = (ts: number) => {
      if (start === null) start = ts;
      const elapsed = ts - start;
      const progress = Math.min(1, elapsed / scanDuration);
      setScanProgress(progress);

      if (progress < 1) {
        scanRafRef.current = requestAnimationFrame(animate);
      } else {
        // 扫描完成，进入处理中
        setPhase("processing");
        setTimeout(() => {
          setPhase("success");
          setTimeout(onSuccess, 900);
        }, 700);
      }
    };

    scanRafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(scanRafRef.current);
  }, [onSuccess]);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const timeStr = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center">
      {/* 遮罩 */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={phase === "success" ? undefined : onClose}
      />

      {/* 弹窗主体 */}
      <div
        className={cn(
          "relative w-full max-w-[420px] rounded-t-3xl overflow-hidden animate-slide-up",
          "max-h-[92vh] flex flex-col",
        )}
        style={{ background: theme.bg }}
      >
        {/* 顶部栏 */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ background: theme.cardBg }}
        >
          <div className="flex items-center gap-2">
            {theme.logo}
            <span className="font-bold text-base" style={{ color: theme.text }}>
              {theme.name}
            </span>
          </div>
          <button
            onClick={onClose}
            disabled={phase === "processing" || phase === "success"}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 active:scale-90 transition-transform disabled:opacity-30"
          >
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {phase === "scanning" && (
            <FaceScanningView
              theme={theme}
              amount={amount}
              merchantName={merchantName}
              timeStr={timeStr}
              scanProgress={scanProgress}
            />
          )}

          {phase === "processing" && (
            <ProcessingView theme={theme} amount={amount} />
          )}

          {phase === "success" && (
            <SuccessView theme={theme} amount={amount} />
          )}
        </div>
      </div>
    </div>
  );
}

// ===== 人脸识别扫描视图 =====
function FaceScanningView({
  theme,
  amount,
  merchantName,
  timeStr,
  scanProgress,
}: {
  theme: typeof THEME.alipay;
  amount: number;
  merchantName: string;
  timeStr: string;
  scanProgress: number;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-8 min-h-[460px]">
      {/* 金额 */}
      <div className="text-center mb-1">
        <p className="text-xs mb-1" style={{ color: theme.subText }}>
          支付金额
        </p>
        <div className="flex items-baseline justify-center">
          <span className="text-2xl font-bold" style={{ color: theme.text }}>
            ¥
          </span>
          <span
            className="text-5xl font-bold ml-1 font-display"
            style={{ color: theme.text }}
          >
            {(amount / 100).toFixed(2)}
          </span>
        </div>
      </div>

      {/* 商户 + 倒计时 */}
      <div className="flex items-center gap-3 mt-2 mb-6">
        <span className="text-xs" style={{ color: theme.subText }}>
          {merchantName}
        </span>
        <span
          className="text-[10px] font-mono px-2 py-0.5 rounded-full"
          style={{ background: theme.primaryLight, color: theme.primary }}
        >
          {timeStr}
        </span>
      </div>

      {/* 人脸识别区 */}
      <div className="relative w-48 h-56 mb-5">
        {/* 外圈光晕 */}
        <div
          className="absolute inset-0 rounded-[40%] blur-xl opacity-30 transition-opacity"
          style={{
            background: `radial-gradient(ellipse, ${theme.primary}, transparent 70%)`,
            opacity: 0.2 + scanProgress * 0.3,
          }}
        />

        {/* 人脸轮廓框 */}
        <div
          className="absolute inset-0 rounded-[40%] border-[3px] transition-all"
          style={{
            borderColor: theme.primary,
            boxShadow: `0 0 ${20 + scanProgress * 30}px ${theme.primary}40, inset 0 0 30px ${theme.primary}15`,
          }}
        >
          {/* 四角标记 */}
          <CornerMark position="top-left" color={theme.primary} />
          <CornerMark position="top-right" color={theme.primary} />
          <CornerMark position="bottom-left" color={theme.primary} />
          <CornerMark position="bottom-right" color={theme.primary} />
        </div>

        {/* 人脸 SVG */}
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 120 140"
            className="w-28 h-32"
            fill="none"
            stroke={theme.primary}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: 0.4 + scanProgress * 0.4 }}
          >
            {/* 头部轮廓 */}
            <ellipse cx="60" cy="65" rx="38" ry="48" />
            {/* 眼睛 */}
            <ellipse cx="46" cy="58" rx="5" ry="3" fill={theme.primary} fillOpacity="0.3" />
            <ellipse cx="74" cy="58" rx="5" ry="3" fill={theme.primary} fillOpacity="0.3" />
            {/* 鼻子 */}
            <path d="M60 62 L56 78 L64 78 Z" />
            {/* 嘴巴 */}
            <path d="M52 90 Q60 95 68 90" />
            {/* 眉毛 */}
            <path d="M40 50 Q46 47 52 50" />
            <path d="M68 50 Q74 47 80 50" />
          </svg>
        </div>

        {/* 扫描线 */}
        <div
          className="absolute left-0 right-0 h-[2px] transition-none"
          style={{
            top: `${scanProgress * 100}%`,
            background: `linear-gradient(90deg, transparent, ${theme.primary}, transparent)`,
            boxShadow: `0 0 12px ${theme.primary}, 0 0 4px ${theme.primary}`,
          }}
        >
          {/* 扫描光晕 */}
          <div
            className="absolute inset-0 h-8 -translate-y-4"
            style={{
              background: `linear-gradient(180deg, transparent, ${theme.primary}15, transparent)`,
            }}
          />
        </div>

        {/* 进度百分比 */}
        <div
          className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-xs font-mono font-bold"
          style={{ color: theme.primary }}
        >
          {Math.round(scanProgress * 100)}%
        </div>
      </div>

      {/* 状态文字 */}
      <div className="flex items-center gap-2 mb-2">
        <ScanFace size={16} style={{ color: theme.primary }} className="animate-pulse" />
        <p className="text-sm font-semibold" style={{ color: theme.text }}>
          正在进行人脸识别...
        </p>
      </div>
      <p className="text-xs text-center mb-5" style={{ color: theme.subText }}>
        请保持面部在识别框内，不要移动
      </p>

      {/* 安全提示 */}
      <div
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
        style={{ background: theme.primaryLight }}
      >
        <ShieldCheck size={12} style={{ color: theme.primary }} />
        <span className="text-[10px] font-medium" style={{ color: theme.primary }}>
          {theme.name} 安全守护中
        </span>
      </div>
    </div>
  );
}

// 四角标记
function CornerMark({
  position,
  color,
}: {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  color: string;
}) {
  const positions = {
    "top-left": "top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-[40%]",
    "top-right": "top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-[40%]",
    "bottom-left": "bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-[40%]",
    "bottom-right": "bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-[40%]",
  };
  return (
    <div
      className={`absolute w-5 h-5 ${positions[position]}`}
      style={{ borderColor: color }}
    />
  );
}

// ===== 处理中视图 =====
function ProcessingView({
  theme,
  amount,
}: {
  theme: typeof THEME.alipay;
  amount: number;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 min-h-[400px]">
      <div className="flex items-baseline mb-6">
        <span className="text-xl font-bold" style={{ color: theme.text }}>
          ¥
        </span>
        <span
          className="text-4xl font-bold ml-1 font-display"
          style={{ color: theme.text }}
        >
          {(amount / 100).toFixed(2)}
        </span>
      </div>
      <Loader2 size={48} className="animate-spin" style={{ color: theme.primary }} />
      <p className="mt-4 text-sm font-medium" style={{ color: theme.text }}>
        支付处理中...
      </p>
      <p className="mt-1 text-xs" style={{ color: theme.subText }}>
        正在确认支付信息
      </p>
    </div>
  );
}

// ===== 成功视图 =====
function SuccessView({
  theme,
  amount,
}: {
  theme: typeof THEME.alipay;
  amount: number;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 min-h-[400px] relative">
      {/* 粒子爆炸 */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const tx = Math.cos(angle) * 80;
          const ty = Math.sin(angle) * 80;
          return (
            <div
              key={i}
              className="particle absolute w-2 h-2 rounded-full"
              style={
                {
                  background: theme.primary,
                  "--tx": `${tx}px`,
                  "--ty": `${ty}px`,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>

      {/* 成功对勾 */}
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center mb-5 animate-pop-in"
        style={{ background: theme.primary }}
      >
        <svg viewBox="0 0 24 24" className="w-12 h-12" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path className="check-path" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <p className="text-lg font-bold mb-2" style={{ color: theme.text }}>
        支付成功
      </p>
      <div className="flex items-baseline">
        <span className="text-base font-bold" style={{ color: theme.text }}>
          ¥
        </span>
        <span className="text-2xl font-bold ml-1 font-display" style={{ color: theme.text }}>
          {(amount / 100).toFixed(2)}
        </span>
      </div>

      {/* 人脸识别标识 */}
      <div
        className="flex items-center gap-1.5 mt-4 px-3 py-1 rounded-full"
        style={{ background: theme.primaryLight }}
      >
        <ScanFace size={12} style={{ color: theme.primary }} />
        <span className="text-[10px] font-medium" style={{ color: theme.primary }}>
          人脸识别支付
        </span>
      </div>
    </div>
  );
}
