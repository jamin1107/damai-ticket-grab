import { useNavigate } from "react-router-dom";
import { Flame, MapPin, Clock, TrendingUp } from "lucide-react";
import Layout from "@/components/Layout";
import { ShowPoster } from "@/components/ShowPoster";
import { mockShows } from "@/data/mockShows";
import { useOrderStore } from "@/store/orderStore";

export default function HomePage() {
  const navigate = useNavigate();
  const orders = useOrderStore((s) => s.orders);
  const paidCount = orders.filter((o) => o.status === "paid").length;

  return (
    <Layout>
      {/* 顶部 Banner */}
      <div className="relative px-5 pt-4 pb-6 overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-damai/10 rounded-full blur-[60px] -translate-y-1/3 translate-x-1/3" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-xl bg-damai flex items-center justify-center font-bold text-white text-sm">
              大
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">大麦抢票模拟器</h1>
              <p className="text-[10px] text-white/40">手速训练 · 100%还原真实抢票</p>
            </div>
          </div>

          {/* 统计条 */}
          <div className="flex gap-2 mt-4">
            <div className="flex-1 glass-card rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Flame size={13} className="text-damai" />
                <span className="text-[10px] text-white/40">已抢到</span>
              </div>
              <p className="text-xl font-bold text-white font-display">{paidCount}</p>
            </div>
            <div className="flex-1 glass-card rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <TrendingUp size={13} className="text-gold" />
                <span className="text-[10px] text-white/40">可抢演出</span>
              </div>
              <p className="text-xl font-bold text-white font-display">{mockShows.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 分类标签 */}
      <div className="px-5 mb-3">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Flame size={14} className="text-damai" />
            热门抢票
          </h2>
          <span className="text-[10px] text-white/30">全部 {mockShows.length} 场</span>
        </div>
      </div>

      {/* 演出列表 */}
      <div className="px-5 pb-6 space-y-3">
        {mockShows.map((show, idx) => (
          <button
            key={show.id}
            onClick={() => navigate(`/show/${show.id}`)}
            className="w-full text-left bg-stage-700 hover:bg-stage-600 active:scale-[0.98] transition-all rounded-2xl overflow-hidden border border-white/5 flex animate-fade-in"
            style={{ animationDelay: `${idx * 0.08}s` }}
          >
            {/* 海报区 */}
            <div className="w-24 shrink-0 relative">
              <ShowPoster show={show} className="h-full" rounded={false} />
            </div>

            {/* 信息区 */}
            <div className="flex-1 min-w-0 p-3.5">
              <h3 className="font-bold text-white text-sm leading-snug line-clamp-1 mb-1.5">
                {show.title}
              </h3>

              <div className="flex items-center gap-1 mb-1 text-[11px] text-white/40">
                <MapPin size={11} />
                <span className="truncate">{show.venue}</span>
              </div>
              <div className="flex items-center gap-1 mb-2 text-[11px] text-white/40">
                <Clock size={11} />
                <span>{show.sessions[0].label} {show.sessions[0].time}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-0.5">
                  {(() => {
                    const available = show.sessions[0].tiers.filter((t) => !t.soldOut);
                    const minPrice = available.length ? Math.min(...available.map((t) => t.price)) : 0;
                    return (
                      <>
                        <span className="text-[10px] text-damai font-bold">¥</span>
                        <span className="text-base font-bold text-white font-display">{minPrice}</span>
                        <span className="text-[10px] text-white/30 ml-0.5">起</span>
                      </>
                    );
                  })()}
                </div>
                <div className="flex gap-1">
                  {show.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-damai/15 text-damai font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* 底部说明 */}
      <div className="px-5 pb-4">
        <div className="glass-card rounded-2xl p-4 text-center">
          <p className="text-[11px] text-white/40 leading-relaxed">
            🎯 本模拟器 100% 还原大麦抢票流程
            <br />
            包含倒计时、排队、支付宝/微信支付全闭环
            <br />
            训练你的手速，建立肌肉记忆
          </p>
        </div>
      </div>
    </Layout>
  );
}
