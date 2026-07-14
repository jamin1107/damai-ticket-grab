import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bell, ChevronDown, MapPin, Clock } from "lucide-react";
import Layout from "@/components/Layout";
import { ShowPoster } from "@/components/ShowPoster";
import { mockShows } from "@/data/mockShows";
import { useOrderStore } from "@/store/orderStore";
import { cn } from "@/lib/utils";

// 顶部品类导航
const CATEGORIES = ["推荐", "演唱会", "音乐节", "话剧歌剧", "体育赛事", "展览休闲", "脱口秀"];

export default function HomePage() {
  const navigate = useNavigate();
  const orders = useOrderStore((s) => s.orders);
  const paidCount = orders.filter((o) => o.status === "paid").length;
  const [activeCat, setActiveCat] = useState("推荐");

  const list =
    activeCat === "推荐" ? mockShows : mockShows.filter((s) => s.category === activeCat);

  return (
    <Layout>
      {/* 顶部操作区：城市 + 搜索 + 消息 */}
      <div className="px-4 pt-2 pb-3 bg-white">
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-0.5 shrink-0 active:scale-95 transition-transform">
            <MapPin size={15} className="text-ink-900" />
            <span className="text-sm font-semibold text-ink-900">厦门</span>
            <ChevronDown size={14} className="text-ink-400" />
          </button>

          {/* 搜索框 */}
          <button
            onClick={() => navigate("/search")}
            className="flex-1 flex items-center gap-2 h-9 px-3 rounded-lg bg-[#F2F3F5] active:scale-[0.98] transition-transform"
          >
            <Search size={15} className="text-ink-400 shrink-0" />
            <span className="text-[13px] text-ink-400 truncate">搜索演出、艺人、场馆</span>
          </button>

          <button className="shrink-0 w-8 h-8 flex items-center justify-center active:scale-90 transition-transform">
            <Bell size={20} className="text-ink-700" />
          </button>
        </div>
      </div>

      {/* 品类导航 Tab */}
      <div className="bg-white px-4 pb-2">
        <div className="flex gap-5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCat(cat)}
                className={cn(
                  "shrink-0 py-2 text-[15px] relative transition-colors",
                  active ? "text-ink-900 font-bold" : "text-ink-500 font-medium",
                )}
              >
                {cat}
                {active && (
                  <span className="absolute left-1/2 -translate-x-1/2 bottom-0 w-5 h-[3px] rounded-full bg-damai" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 运营 Banner（手速训练提示） */}
      <div className="px-4 pt-3">
        <div className="relative rounded-xl overflow-hidden bg-gradient-to-r from-damai to-[#FF5757] p-4">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl translate-x-1/3 -translate-y-1/3" />
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-white font-bold text-base leading-tight">手速训练舱</p>
              <p className="text-white/80 text-[11px] mt-0.5">
                100%还原大麦抢票 · 已抢到 {paidCount} 张
              </p>
            </div>
            <span className="text-white/90 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/20">
              去训练
            </span>
          </div>
        </div>
      </div>

      {/* 板块标题 */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <h2 className="text-[17px] font-bold text-ink-900">为你推荐</h2>
        <span className="text-[12px] text-ink-400">全部 {list.length} 场</span>
      </div>

      {/* 演出列表（白色卡片） */}
      <div className="px-4 pb-6 space-y-2.5">
        {list.map((show, idx) => (
          <button
            key={show.id}
            onClick={() => navigate(`/show/${show.id}`)}
            className="w-full text-left bg-white rounded-xl overflow-hidden flex active:scale-[0.99] transition-transform shadow-[0_1px_3px_rgba(0,0,0,0.04)] animate-fade-in"
            style={{ animationDelay: `${idx * 0.05}s` }}
          >
            {/* 海报缩略图 */}
            <div className="w-[88px] shrink-0 relative">
              <ShowPoster show={show} className="h-full" rounded={false} />
            </div>

            {/* 信息区 */}
            <div className="flex-1 min-w-0 p-3 flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-ink-900 text-[14px] leading-snug line-clamp-2 mb-1.5">
                  {show.title}
                </h3>
                <div className="flex items-center gap-1 text-[11px] text-ink-400 mb-1">
                  <Clock size={11} />
                  <span className="truncate">
                    {show.sessions[0].label} {show.sessions[0].time}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-ink-400">
                  <MapPin size={11} />
                  <span className="truncate">{show.venue}</span>
                </div>
              </div>

              <div className="flex items-end justify-between mt-2">
                <div className="flex items-baseline gap-0.5">
                  {(() => {
                    const available = show.sessions[0].tiers.filter((t) => !t.soldOut);
                    const minPrice = available.length
                      ? Math.min(...available.map((t) => t.price))
                      : 0;
                    return (
                      <>
                        <span className="text-[11px] text-damai font-bold">¥</span>
                        <span className="text-[17px] font-bold text-damai font-display leading-none">
                          {minPrice}
                        </span>
                        <span className="text-[10px] text-ink-400 ml-0.5">起</span>
                      </>
                    );
                  })()}
                </div>
                <div className="flex gap-1">
                  {show.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-damai-50 text-damai font-medium border border-damai/10"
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
      <div className="px-4 pb-4">
        <p className="text-[10px] text-ink-400 text-center leading-relaxed">
          本模拟器还原大麦抢票流程 · 不会产生真实交易
        </p>
      </div>
    </Layout>
  );
}
