import { useNavigate, useParams } from "react-router-dom";
import { MapPin, Users, ChevronLeft, Zap, Timer, Mic2 } from "lucide-react";
import Layout from "@/components/Layout";
import { ShowPoster, ArtistAvatar } from "@/components/ShowPoster";
import { getShowById } from "@/data/mockShows";
import { useGrabStore } from "@/store/grabStore";
import { useCountdown } from "@/hooks/useCountdown";
import { cn } from "@/lib/utils";

export default function ShowDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const show = id ? getShowById(id) : undefined;

  const grabStore = useGrabStore();

  // 倒计时
  const { remainingMs, isCritical, isEnded } = useCountdown({
    seconds: show?.countdownSeconds ?? 10,
    active: !!show,
    onEnd: () => grabStore.startReady(),
  });

  const isReady = grabStore.phase === "ready";

  const handleBook = () => {
    if (!isReady || !show) return;
    navigate(`/show/${show.id}/select`);
  };

  if (!show) {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center text-white/50">
          演出不存在
        </div>
      </Layout>
    );
  }

  const seconds = Math.ceil(remainingMs / 1000);

  return (
    <Layout showNav={false}>
      <div className="relative flex-1 overflow-y-auto pb-24">
        {/* 海报区 */}
        <div className="relative h-80 overflow-hidden">
          <ShowPoster show={show} variant="banner" className="absolute inset-0 h-full" rounded={false} />
          <div className="absolute inset-0 bg-gradient-to-t from-stage-900 via-stage-900/30 to-transparent" />

          {/* 返回按钮 */}
          <button
            onClick={() => navigate("/")}
            className="absolute top-3 left-3 w-9 h-9 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center active:scale-90 transition-transform z-10"
          >
            <ChevronLeft size={20} className="text-white" />
          </button>

          {/* 演出信息叠加 */}
          <div className="absolute bottom-0 left-0 right-0 p-5">
            <div className="flex gap-1.5 mb-2">
              {show.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] px-2 py-0.5 rounded bg-damai/90 text-white font-medium backdrop-blur-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="text-xl font-bold text-white leading-tight mb-2">{show.title}</h1>
            <div className="flex items-center gap-3 text-xs text-white/70">
              <span className="flex items-center gap-1">
                <Users size={12} /> {show.artist}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={12} /> {show.city}
              </span>
            </div>
          </div>
        </div>

        {/* 演出者信息卡 */}
        <div className="px-5 py-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <ArtistAvatar artist={show.artist} size={56} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <Mic2 size={12} className="text-damai" />
                <span className="text-[10px] text-white/40">演出艺人</span>
              </div>
              <p className="text-base font-bold text-white">{show.artist}</p>
              <p className="text-[11px] text-white/40 mt-0.5">{show.category} · {show.city}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-white/30">倒计时训练</p>
              <p className="text-lg font-bold text-damai font-display">{show.countdownSeconds}s</p>
            </div>
          </div>
        </div>

        {/* 场馆信息 */}
        <div className="px-5 py-4 border-b border-white/5">
          <div className="flex items-start gap-3">
            <MapPin size={16} className="text-damai mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">{show.venue}</p>
              <p className="text-xs text-white/40 mt-0.5">{show.city} · {show.category}</p>
            </div>
          </div>
        </div>

        {/* 场次预览 */}
        <div className="px-5 py-4 border-b border-white/5">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
            <MapPin size={14} className="text-damai" />
            演出场次
          </h2>
          <div className="space-y-2">
            {show.sessions.map((s) => (
              <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-stage-700 border border-white/5">
                <div>
                  <p className="text-sm font-semibold text-white">{s.label}</p>
                  <p className="text-[11px] text-white/40 mt-0.5">{s.time} 开场</p>
                </div>
                <span className="text-[11px] text-white/50">
                  {s.tiers.filter(t => !t.soldOut).length} 个票档
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 抢票攻略 */}
        <div className="px-5 py-4">
          <div className="glass-card rounded-xl p-3.5">
            <h3 className="text-xs font-bold text-white/80 mb-2 flex items-center gap-1.5">
              <Zap size={12} className="text-gold" />
              抢票攻略
            </h3>
            <ul className="text-[11px] text-white/50 space-y-1 leading-relaxed">
              <li>· 倒计时归零后点击「立即预定」</li>
              <li>· 依次选择场次、票档、张数</li>
              <li>· 确认订单信息并选择观演人</li>
              <li>· 点击「立即提交」完成抢票</li>
              <li>· 初始成功率 40%，每次重试降 20%</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 底部预定栏 */}
      <div
        className="sticky bottom-0 z-50 glass-card border-t border-white/10 px-4 py-3"
        style={{ paddingBottom: "calc(12px + var(--safe-bottom))" }}
      >
        {/* 倒计时显示 */}
        {!isEnded && !isReady && (
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Timer size={14} className={cn(isCritical ? "text-damai" : "text-white/40")} />
              <span className="text-xs text-white/50">距开抢</span>
            </div>
            <div
              className={cn(
                "font-mono font-bold tabular-nums transition-all",
                isCritical ? "text-2xl text-damai animate-countdown-tick" : "text-lg text-white",
              )}
            >
              {isCritical ? `${(remainingMs / 1000).toFixed(1)}s` : `${seconds}s`}
            </div>
          </div>
        )}

        {/* 可抢状态提示 */}
        {isReady && (
          <div className="flex items-center justify-center mb-2 animate-pop-in">
            <span className="text-xs text-damai font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-damai animate-pulse" />
              开抢啦！快点击预定！
            </span>
          </div>
        )}

        {/* 立即预定按钮 */}
        <button
          onClick={handleBook}
          disabled={!isReady}
          className={cn(
            "w-full py-3.5 rounded-2xl font-bold text-base transition-all relative overflow-hidden",
            isReady
              ? "grab-btn-glow text-white animate-pulse-red"
              : "bg-stage-600 text-white/30 cursor-not-allowed",
          )}
        >
          {isReady ? "立即预定" : "等待开抢"}
        </button>

        {/* 进度条（最后3秒） */}
        {!isEnded && isCritical && (
          <div className="h-0.5 mt-1.5 rounded-full bg-stage-600 overflow-hidden">
            <div
              className="h-full bg-damai transition-all duration-100 ease-linear"
              style={{ width: `${(remainingMs / 3000) * 100}%` }}
            />
          </div>
        )}
      </div>
    </Layout>
  );
}
