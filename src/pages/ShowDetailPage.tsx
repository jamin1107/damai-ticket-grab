import { useNavigate, useParams } from "react-router-dom";
import { MapPin, ChevronLeft, Zap, Timer, Calendar, Tag } from "lucide-react";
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
        <div className="flex-1 flex items-center justify-center text-ink-400">
          演出不存在
        </div>
      </Layout>
    );
  }

  const seconds = Math.ceil(remainingMs / 1000);

  // 最低票价
  const available = show.sessions[0].tiers.filter((t) => !t.soldOut);
  const minPrice = available.length ? Math.min(...available.map((t) => t.price)) : 0;
  const maxPrice = available.length ? Math.max(...available.map((t) => t.price)) : 0;

  return (
    <Layout showNav={false}>
      <div className="relative flex-1 overflow-y-auto pb-24 bg-stage-900">
        {/* 海报区 */}
        <div className="relative h-80 overflow-hidden">
          <ShowPoster show={show} variant="banner" className="absolute inset-0 h-full" rounded={false} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30" />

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
                  className="text-[10px] px-2 py-0.5 rounded bg-damai text-white font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="text-xl font-bold text-white leading-tight mb-2">{show.title}</h1>
            <div className="flex items-center gap-3 text-xs text-white/80">
              <span className="flex items-center gap-1">
                {show.artist}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={12} /> {show.city}
              </span>
            </div>
          </div>
        </div>

        {/* 基本信息卡片 */}
        <div className="mx-4 mt-3 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <Calendar size={15} className="text-ink-400 shrink-0" />
              <span className="text-[13px] text-ink-700">
                {show.sessions[0].label} {show.sessions[0].time}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin size={15} className="text-ink-400 shrink-0" />
              <span className="text-[13px] text-ink-700">{show.venue}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Tag size={15} className="text-ink-400 shrink-0" />
              <span className="text-[13px] text-ink-700">
                <span className="text-damai font-bold">¥{minPrice}</span>
                {maxPrice !== minPrice && (
                  <span className="text-damai font-bold"> - ¥{maxPrice}</span>
                )}
                <span className="text-ink-400 ml-1">· {show.category}</span>
              </span>
            </div>
          </div>
        </div>

        {/* 艺人信息卡片 */}
        <div className="mx-4 mt-2.5 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h3 className="text-[13px] font-bold text-ink-500 mb-3">演出艺人</h3>
          <div className="flex items-center gap-3">
            <ArtistAvatar artist={show.artist} size={52} />
            <div className="flex-1 min-w-0">
              <p className="text-base font-bold text-ink-900">{show.artist}</p>
              <p className="text-[11px] text-ink-400 mt-0.5">{show.category} · {show.city}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-ink-400">倒计时训练</p>
              <p className="text-lg font-bold text-damai font-display">{show.countdownSeconds}s</p>
            </div>
          </div>
        </div>

        {/* 场次预览卡片 */}
        <div className="mx-4 mt-2.5 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h3 className="text-[13px] font-bold text-ink-500 mb-3">演出场次</h3>
          <div className="space-y-2">
            {show.sessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between p-3 rounded-lg bg-[#F7F8FA]"
              >
                <div>
                  <p className="text-sm font-semibold text-ink-900">{s.label}</p>
                  <p className="text-[11px] text-ink-400 mt-0.5">{s.time} 开场</p>
                </div>
                <span className="text-[11px] text-ink-500">
                  {s.tiers.filter((t) => !t.soldOut).length} 个票档
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 抢票攻略卡片 */}
        <div className="mx-4 mt-2.5 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h3 className="text-[13px] font-bold text-ink-500 mb-2 flex items-center gap-1.5">
            <Zap size={13} className="text-damai" />
            抢票攻略
          </h3>
          <ul className="text-[12px] text-ink-500 space-y-1 leading-relaxed">
            <li>· 倒计时归零后点击「立即预定」</li>
            <li>· 依次选择场次、票档、张数</li>
            <li>· 确认订单信息并选择观演人</li>
            <li>· 点击「立即提交」完成抢票</li>
            <li>· 初始成功率 40%，每次重试降 20%</li>
          </ul>
        </div>
      </div>

      {/* 底部预定栏（大麦风格：白底 + 红色胶囊按钮） */}
      <div
        className="sticky bottom-0 z-50 bg-white border-t border-[#E4E4E6] px-4 pt-3"
        style={{ paddingBottom: "calc(12px + var(--safe-bottom))" }}
      >
        {/* 倒计时显示 */}
        {!isEnded && !isReady && (
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Timer size={14} className={cn(isCritical ? "text-damai" : "text-ink-400")} />
              <span className="text-xs text-ink-500">距开抢</span>
            </div>
            <div
              className={cn(
                "font-mono font-bold tabular-nums transition-all",
                isCritical ? "text-2xl text-damai animate-countdown-tick" : "text-lg text-ink-900",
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
            "w-full py-3.5 rounded-full font-bold text-base transition-all relative overflow-hidden",
            isReady
              ? "grab-btn-glow text-white animate-pulse-red"
              : "bg-[#F2F3F5] text-ink-300 cursor-not-allowed",
          )}
        >
          {isReady ? "立即预定" : "等待开抢"}
        </button>

        {/* 进度条（最后3秒） */}
        {!isEnded && isCritical && (
          <div className="h-0.5 mt-1.5 rounded-full bg-[#F2F3F5] overflow-hidden">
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
