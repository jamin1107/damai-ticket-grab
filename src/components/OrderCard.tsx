import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import type { Order, OrderStatus } from "@/types";
import { formatTime, formatMs } from "@/utils/storage";
import { ArtistAvatar, POSTER_THEMES } from "@/components/ShowPoster";

const STATUS_MAP: Record<OrderStatus, { label: string; color: string; bg: string }> = {
  pending_payment: { label: "待付款", color: "#FF8A00", bg: "rgba(255,138,0,0.10)" },
  paid: { label: "已付款", color: "#07c160", bg: "rgba(7,193,96,0.10)" },
  cancelled: { label: "已取消", color: "#949599", bg: "rgba(148,149,153,0.12)" },
  expired: { label: "已超时", color: "#FF5757", bg: "rgba(255,87,87,0.10)" },
};

export default function OrderCard({ order }: { order: Order }) {
  const navigate = useNavigate();
  const status = STATUS_MAP[order.status];
  const theme = POSTER_THEMES[order.showArtist] ?? POSTER_THEMES["周杰伦"];

  return (
    <button
      onClick={() => navigate(`/orders/${order.id}`)}
      className="w-full text-left bg-white rounded-xl overflow-hidden flex active:scale-[0.99] transition-transform shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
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
          <h3 className="font-semibold text-ink-900 text-sm leading-snug line-clamp-1 flex-1">
            {order.showTitle}
          </h3>
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
            style={{ color: status.color, background: status.bg }}
          >
            {status.label}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-ink-400 mb-2">
          <span>{order.sessionLabel}</span>
          <span className="w-0.5 h-0.5 rounded-full bg-ink-300" />
          <span>{order.tierName}</span>
          <span className="w-0.5 h-0.5 rounded-full bg-ink-300" />
          <span>×{order.quantity}</span>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xs text-damai font-bold">¥</span>
              <span className="text-lg font-bold text-ink-900 font-display">
                {order.totalAmount}
              </span>
            </div>
            <p className="text-[10px] text-ink-400 mt-0.5 font-mono">
              {formatTime(order.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {order.status === "paid" && (
              <span className="text-[10px] text-ink-400 mr-1 font-mono">
                ⚡{formatMs(order.reactionMs)}
              </span>
            )}
            <ChevronRight size={16} className="text-ink-300" />
          </div>
        </div>
      </div>
    </button>
  );
}
