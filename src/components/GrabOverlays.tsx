import { CheckCircle2, Frown, Zap, TicketX } from "lucide-react";
import { formatMs } from "@/utils/storage";

// 排队中遮罩
export function QueuingOverlay({ message }: { message: string }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="flex flex-col items-center">
        <div className="queue-spinner mb-5" />
        <p className="text-white font-semibold text-lg">{message}</p>
        <p className="text-white/50 text-sm mt-2">正在为您锁定座位...</p>
        <div className="flex gap-1.5 mt-4">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-damai animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// 抢票结果弹窗（不显示手速数据，手速数据在支付成功后展示）
export function GrabResult({
  success,
  message,
  onContinue,
  onRetry,
  soldOut = false,
}: {
  success: boolean;
  message: string;
  onContinue: () => void;
  onRetry: () => void;
  soldOut?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/70 backdrop-blur-md animate-fade-in p-6">
      <div className="bg-stage-800 rounded-3xl p-6 w-full max-w-sm animate-pop-in border border-white/10 text-center">
        {soldOut ? (
          <>
            <div className="w-16 h-16 rounded-full bg-red-500/15 flex items-center justify-center mx-auto mb-4">
              <TicketX size={40} className="text-red-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">已售罄</h2>
            <p className="text-white/50 text-sm mb-5">{message}</p>
          </>
        ) : success ? (
          <>
            <div className="w-16 h-16 rounded-full bg-damai/20 flex items-center justify-center mx-auto mb-4 animate-pop-in">
              <CheckCircle2 size={40} className="text-damai" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">抢票成功！</h2>
            <p className="text-white/50 text-sm mb-5">{message}</p>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full bg-stage-600 flex items-center justify-center mx-auto mb-4">
              <Frown size={40} className="text-white/40" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">很遗憾</h2>
            <p className="text-white/50 text-sm mb-5">{message}</p>
          </>
        )}

        <div className="flex gap-3">
          {!success && !soldOut && (
            <button
              onClick={onRetry}
              className="flex-1 py-3 rounded-xl bg-stage-600 text-white font-semibold text-sm active:scale-95 transition-transform"
            >
              再试一次
            </button>
          )}
          <button
            onClick={onContinue}
            className="flex-1 py-3 rounded-xl grab-btn-glow text-white font-semibold text-sm active:scale-95 transition-transform"
          >
            {success ? "去支付" : "返回"}
          </button>
        </div>
      </div>
    </div>
  );
}

// 手速等级计算
function getSpeedLevel(ms: number) {
  if (ms === 0) return { label: "新手", color: "#94A3B8", icon: "🌱" };
  if (ms < 300) return { label: "闪电侠", color: "#2dd47e", icon: "⚡" };
  if (ms < 500) return { label: "快手达人", color: "#07c160", icon: "🚀" };
  if (ms < 800) return { label: "熟练选手", color: "#FFD66E", icon: "🎯" };
  if (ms < 1200) return { label: "普通选手", color: "#FF9F45", icon: "💪" };
  return { label: "需多练习", color: "#FF5757", icon: "📚" };
}

// 支付成功结果（含手速数据）
export function PaymentSuccessOverlay({
  reactionMs,
  onClose,
  onViewOrders,
}: {
  reactionMs: number;
  onClose: () => void;
  onViewOrders: () => void;
}) {
  const level = getSpeedLevel(reactionMs);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-6">
      <div className="bg-stage-800 rounded-3xl p-6 w-full max-w-sm animate-pop-in border border-white/10 text-center">
        {/* 成功图标 */}
        <div className="w-20 h-20 rounded-full bg-damai/20 flex items-center justify-center mx-auto mb-4 relative">
          <CheckCircle2 size={50} className="text-damai animate-pop-in" />
          <div className="absolute inset-0 rounded-full border-2 border-damai/30 animate-ping" />
        </div>

        <h2 className="text-2xl font-bold text-white mb-1">支付成功</h2>
        <p className="text-white/50 text-sm mb-4">
          恭喜！您已成功抢到门票
        </p>

        {/* 手速数据卡片 */}
        <div className="bg-stage-900 rounded-2xl p-4 mb-5 text-left">
          <div className="flex items-center gap-1.5 mb-3">
            <Zap size={13} className="text-gold" />
            <span className="text-xs font-bold text-white/60">本次手速数据</span>
          </div>

          {/* 反应耗时 */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-white/40">反应耗时</span>
            <span className="text-3xl font-bold font-mono text-gradient-red">
              {formatMs(reactionMs)}
            </span>
          </div>

          {/* 进度条 */}
          <div className="h-2 rounded-full bg-stage-600 overflow-hidden mb-2">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${Math.min(100, (reactionMs / 2000) * 100)}%`,
                background:
                  reactionMs < 300
                    ? "linear-gradient(90deg,#2dd47e,#07c160)"
                    : reactionMs < 800
                      ? "linear-gradient(90deg,#ffd66e,#ffb84d)"
                      : "linear-gradient(90deg,#ff5757,#ff2d2d)",
              }}
            />
          </div>

          {/* 等级标签 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-lg">{level.icon}</span>
              <span
                className="text-sm font-bold"
                style={{ color: level.color }}
              >
                {level.label}
              </span>
            </div>
            <div className="flex gap-2 text-[10px] text-white/30">
              <span>闪电</span>
              <span>优秀</span>
              <span>需练习</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-stage-600 text-white font-semibold text-sm active:scale-95 transition-transform"
          >
            继续抢票
          </button>
          <button
            onClick={onViewOrders}
            className="flex-1 py-3 rounded-xl grab-btn-glow text-white font-semibold text-sm active:scale-95 transition-transform"
          >
            查看订单
          </button>
        </div>
      </div>
    </div>
  );
}
