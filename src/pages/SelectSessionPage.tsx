import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Calendar, Minus, Plus, Check } from "lucide-react";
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
        <div className="flex-1 flex items-center justify-center text-ink-400">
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
      {/* 头部（大麦风格：白底 + 返回 + 标题） */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-[#E4E4E6]">
        <button
          onClick={() => navigate(`/show/${show.id}`)}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-[#F2F3F5] active:scale-90 transition-transform"
        >
          <ChevronLeft size={18} className="text-ink-900" />
        </button>
        <h1 className="text-base font-bold text-ink-900">选择场次票档</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-24 bg-stage-900">
        {/* 演出标题卡片 */}
        <div className="mx-4 mt-3 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <p className="text-sm font-bold text-ink-900">{show.title}</p>
          <p className="text-[11px] text-ink-400 mt-0.5">{show.artist} · {show.venue}</p>
        </div>

        {/* 场次选择 */}
        <div className="mx-4 mt-2.5 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h2 className="text-[13px] font-bold text-ink-500 mb-3 flex items-center gap-1.5">
            <Calendar size={13} className="text-damai" />
            选择场次
          </h2>
          <div className="flex gap-2 flex-wrap">
            {show.sessions.map((s) => {
              const active = sessionId === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setSessionId(s.id);
                    const firstAvailable = s.tiers.find((t) => !t.soldOut);
                    setTierId(firstAvailable?.id ?? "");
                  }}
                  className={cn(
                    "px-4 py-2.5 rounded-lg text-sm font-medium transition-all border",
                    active
                      ? "bg-damai-50 text-damai border-damai"
                      : "bg-white text-ink-700 border-[#E4E4E6]",
                  )}
                >
                  {s.label}
                  <span className="block text-[10px] opacity-70 mt-0.5">{s.time}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 票档选择 */}
        <div className="mx-4 mt-2.5 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h2 className="text-[13px] font-bold text-ink-500 mb-3">选择票档</h2>
          <div className="space-y-2">
            {session?.tiers.map((tier) => {
              const active = tierId === tier.id;
              return (
                <button
                  key={tier.id}
                  disabled={tier.soldOut}
                  onClick={() => setTierId(tier.id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg border transition-all",
                    tier.soldOut
                      ? "bg-[#F7F8FA] border-[#E4E4E6] opacity-40 cursor-not-allowed"
                      : active
                        ? "bg-damai-50 border-damai"
                        : "bg-white border-[#E4E4E6]",
                  )}
                >
                  <div
                    className="w-1 h-10 rounded-full shrink-0"
                    style={{ background: tier.color }}
                  />
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-ink-900">{tier.name}</p>
                    <p className="text-[11px] text-ink-400 mt-0.5">
                      {tier.soldOut ? "已售罄" : `余票 ${tier.stock}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-baseline gap-0.5">
                      <span className="text-xs text-damai font-bold">¥</span>
                      <span className="text-lg font-bold text-damai font-display">{tier.price}</span>
                    </div>
                  </div>
                  {active && !tier.soldOut && (
                    <div className="w-5 h-5 rounded-full bg-damai flex items-center justify-center">
                      <Check size={12} className="text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 张数选择 */}
        <div className="mx-4 mt-2.5 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h2 className="text-[13px] font-bold text-ink-500 mb-3">选择张数</h2>
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#F7F8FA]">
            <div>
              <p className="text-sm font-semibold text-ink-900">购买张数</p>
              <p className="text-[11px] text-ink-400 mt-0.5">最多购买 {MAX_QTY} 张</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="w-8 h-8 rounded-full bg-white border border-[#E4E4E6] flex items-center justify-center active:scale-90 transition-transform disabled:opacity-30"
              >
                <Minus size={16} className="text-ink-700" />
              </button>
              <span className="text-xl font-bold text-ink-900 w-8 text-center font-display">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => Math.min(MAX_QTY, q + 1))}
                disabled={quantity >= MAX_QTY}
                className="w-8 h-8 rounded-full bg-damai flex items-center justify-center active:scale-90 transition-transform disabled:opacity-30"
              >
                <Plus size={16} className="text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* 价格汇总 */}
        {selectedTier && (
          <div className="mx-4 mt-2.5 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex items-center justify-between">
            <span className="text-[13px] text-ink-500">合计</span>
            <div className="flex items-baseline gap-0.5">
              <span className="text-sm text-damai font-bold">¥</span>
              <span className="text-2xl font-bold text-damai font-display">
                {selectedTier.price * quantity}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 底部确定栏（大麦风格：白底 + 红色胶囊按钮） */}
      <div
        className="sticky bottom-0 z-50 bg-white border-t border-[#E4E4E6] px-4 py-3"
        style={{ paddingBottom: "calc(12px + var(--safe-bottom))" }}
      >
        <button
          onClick={handleConfirm}
          disabled={!canConfirm}
          className={cn(
            "w-full py-3.5 rounded-full font-bold text-base transition-all",
            canConfirm
              ? "grab-btn-glow text-white"
              : "bg-[#F2F3F5] text-ink-300 cursor-not-allowed",
          )}
        >
          {canConfirm ? "确定" : "请选择票档"}
        </button>
      </div>
    </Layout>
  );
}
