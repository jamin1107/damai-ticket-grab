import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Calendar, Minus, Plus } from "lucide-react";
import Layout from "@/components/Layout";
import { getShowById } from "@/data/mockShows";
import { cn } from "@/lib/utils";

const MAX_QTY = 2;

export default function SelectSessionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const show = id ? getShowById(id) : undefined;

  const [sessionId, setSessionId] = useState(show?.sessions[0].id ?? "");
  const [tierId, setTierId] = useState(() => {
    const firstSession = show?.sessions[0];
    const firstAvailable = firstSession?.tiers.find((t) => !t.soldOut);
    return firstAvailable?.id ?? "";
  });
  const [quantity, setQuantity] = useState(2);

  if (!show) {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center text-white/50">
          演出不存在
        </div>
      </Layout>
    );
  }

  const session = show.sessions.find((s) => s.id === sessionId);
  const selectedTier = session?.tiers.find((t) => t.id === tierId);
  const canConfirm = !!selectedTier && !selectedTier.soldOut;

  const handleConfirm = () => {
    if (!canConfirm || !session || !selectedTier) return;
    navigate(
      `/show/${show.id}/confirm?session=${session.id}&tier=${selectedTier.id}&qty=${quantity}`,
    );
  };

  return (
    <Layout showNav={false}>
      {/* 头部 */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
        <button
          onClick={() => navigate(`/show/${show.id}`)}
          className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center active:scale-90 transition-transform"
        >
          <ChevronLeft size={20} className="text-white" />
        </button>
        <h1 className="text-base font-bold text-white">选择场次票档</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-24">
        {/* 演出标题 */}
        <div className="px-5 py-3 border-b border-white/5">
          <p className="text-sm font-bold text-white">{show.title}</p>
          <p className="text-[11px] text-white/40 mt-0.5">{show.artist} · {show.venue}</p>
        </div>

        {/* 场次选择 */}
        <div className="px-5 py-4 border-b border-white/5">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
            <Calendar size={14} className="text-damai" />
            选择场次
          </h2>
          <div className="flex gap-2 flex-wrap">
            {show.sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setSessionId(s.id);
                  const firstAvailable = s.tiers.find((t) => !t.soldOut);
                  setTierId(firstAvailable?.id ?? "");
                }}
                className={cn(
                  "px-4 py-2.5 rounded-xl text-sm font-medium transition-all border",
                  sessionId === s.id
                    ? "bg-damai text-white border-damai shadow-lg shadow-damai/20"
                    : "bg-stage-700 text-white/60 border-white/5 hover:border-white/10",
                )}
              >
                {s.label}
                <span className="block text-[10px] opacity-70 mt-0.5">{s.time}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 票档选择 */}
        <div className="px-5 py-4 border-b border-white/5">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
            <TicketIcon />
            选择票档
          </h2>
          <div className="space-y-2">
            {session?.tiers.map((tier) => (
              <button
                key={tier.id}
                disabled={tier.soldOut}
                onClick={() => setTierId(tier.id)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl border transition-all",
                  tier.soldOut
                    ? "bg-stage-800 border-white/5 opacity-40 cursor-not-allowed"
                    : tierId === tier.id
                      ? "bg-stage-700 border-damai/50 shadow-lg shadow-damai/10"
                      : "bg-stage-700 border-white/5 hover:border-white/10",
                )}
              >
                <div
                  className="w-1 h-10 rounded-full shrink-0"
                  style={{ background: tier.color }}
                />
                <div className="flex-1 text-left">
                  <p className="text-sm font-semibold text-white">{tier.name}</p>
                  <p className="text-[11px] text-white/40 mt-0.5">
                    {tier.soldOut ? "已售罄" : `余票 ${tier.stock}`}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-xs text-damai font-bold">¥</span>
                    <span className="text-lg font-bold text-white font-display">{tier.price}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 张数选择 */}
        <div className="px-5 py-4 border-b border-white/5">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
            <TicketIcon />
            选择张数
          </h2>
          <div className="flex items-center justify-between p-3 rounded-xl bg-stage-700 border border-white/5">
            <div>
              <p className="text-sm font-semibold text-white">购买张数</p>
              <p className="text-[11px] text-white/40 mt-0.5">最多购买 {MAX_QTY} 张</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center active:scale-90 transition-transform disabled:opacity-30"
              >
                <Minus size={18} className="text-white" />
              </button>
              <span className="text-xl font-bold text-white w-8 text-center font-display">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(MAX_QTY, q + 1))}
                disabled={quantity >= MAX_QTY}
                className="w-9 h-9 rounded-full bg-damai flex items-center justify-center active:scale-90 transition-transform disabled:opacity-30"
              >
                <Plus size={18} className="text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* 价格汇总 */}
        {selectedTier && (
          <div className="px-5 py-4">
            <div className="glass-card rounded-xl p-3.5 flex items-center justify-between">
              <span className="text-xs text-white/50">合计</span>
              <div className="flex items-baseline gap-0.5">
                <span className="text-sm text-damai font-bold">¥</span>
                <span className="text-2xl font-bold text-white font-display">
                  {selectedTier.price * quantity}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 底部确定栏 */}
      <div
        className="sticky bottom-0 z-50 glass-card border-t border-white/10 px-4 py-3"
        style={{ paddingBottom: "calc(12px + var(--safe-bottom))" }}
      >
        <button
          onClick={handleConfirm}
          disabled={!canConfirm}
          className={cn(
            "w-full py-3.5 rounded-2xl font-bold text-base transition-all",
            canConfirm
              ? "grab-btn-glow text-white"
              : "bg-stage-600 text-white/30 cursor-not-allowed",
          )}
        >
          {canConfirm ? "确定" : "请选择票档"}
        </button>
      </div>
    </Layout>
  );
}

function TicketIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF2D2D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2z" />
      <path d="M3 12h18" strokeDasharray="2 2" />
    </svg>
  );
}
