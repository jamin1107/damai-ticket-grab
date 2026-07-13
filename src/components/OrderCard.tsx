import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import type { Order, OrderStatus } from "@/types";
import { formatTime, formatMs } from "@/utils/storage";
import { ArtistAvatar, POSTER_THEMES } from "@/components/ShowPoster";

const STATUS_MAP: Record<OrderStatus, { label: string; color: string; bg: string }> = {
  pending_payment: { label: "待付款", color: "#FFD66E", bg: "rgba(255,214,110,0.12)" },
  paid: { label: "已付款", color: "#2dd47e", bg: "rgba(45,212,126,0.12)" },
  cancelled: { label: "已取消", color: "#94A3B8", bg: "rgba(148,163,184,0.12)" },
  expired: { label: "已超时", color: "#FF5757", bg: "rgba(255,87,87,0.12)" },
};

export default function OrderCard({ order }: { order: Order }) {
  const navigate = useNavigate();
  const status = STATUS_MAP[order.status];
  const theme = POSTER_THEMES[order.showArtist] ?? POSTER_THEMES["周杰伦"];

  return (
    <button
      onClick={() => navigate(`/orders/${order.id}`)}
      className="w-full text-left bg-stage-700 hover:bg-stage-600 active:scale-[0.98] transition-all rounded-2xl overflow-hidden border border-white/5 flex"
    >
      {/* 海报缩略图 */}
      <div
        className="w-20 shrink-0 relative flex flex-col items-center justify-center gap-1.5 py-3"
        style={{ background: `linear-gradient(160deg, ${theme.bgFrom}, ${theme.bgTo})` }}
      >
        <ArtistAvatar artist={order.showArtist} size={36} />
        <span className="text-[9px] font-bold text-white/80 leading-tight text-center px-1 line-clamp-2">
          {order.showArtist}
        </span>
      </div>

      {/* 信息区 */}
      <div className="flex-1 min-w-0 p-3.5">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-white text-sm leading-snug line-clamp-1 flex-1">
            {order.showTitle}
          </h3>
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
            style={{ color: status.color, background: status.bg }}
          >
            {status.label}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-white/40 mb-2">
          <span>{order.sessionLabel}</span>
          <span className="w-0.5 h-0.5 rounded-full bg-white/30" />
          <span>{order.tierName}</span>
          <span className="w-0.5 h-0.5 rounded-full bg-white/30" />
          <span>×{order.quantity}</span>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xs text-damai font-bold">¥</span>
              <span className="text-lg font-bold text-white font-display">
                {order.totalAmount}
              </span>
            </div>
            <p className="text-[10px] text-white/30 mt-0.5 font-mono">
              {formatTime(order.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {order.status === "paid" && (
              <span className="text-[10px] text-white/40 mr-1 font-mono">
                ⚡{formatMs(order.reactionMs)}
              </span>
            )}
            <ChevronRight size={16} className="text-white/30" />
          </div>
        </div>
      </div>
    </button>
  );
}
