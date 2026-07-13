import { BarChart3, Zap, Trophy, TrendingUp, Target, Activity, Trash2 } from "lucide-react";
import Layout, { PageHeader } from "@/components/Layout";
import { useOrderStore } from "@/store/orderStore";
import { formatMs, formatShortTime } from "@/utils/storage";

export default function StatsPage() {
  const grabRecords = useOrderStore((s) => s.grabRecords);
  const clearAll = useOrderStore((s) => s.clearAll);
  const stats = useOrderStore((s) => s.getStats());

  const successRate = stats.totalGrabs > 0 ? (stats.successCount / stats.totalGrabs) * 100 : 0;

  // 手速等级
  const getLevel = (ms: number) => {
    if (ms === 0) return { label: "新手", color: "#94A3B8", icon: "🌱" };
    if (ms < 300) return { label: "闪电侠", color: "#2dd47e", icon: "⚡" };
    if (ms < 500) return { label: "快手达人", color: "#07c160", icon: "🚀" };
    if (ms < 800) return { label: "熟练选手", color: "#FFD66E", icon: "🎯" };
    if (ms < 1200) return { label: "普通选手", color: "#FF9F45", icon: "💪" };
    return { label: "需多练习", color: "#FF5757", icon: "📚" };
  };

  const level = getLevel(stats.fastestMs);

  return (
    <Layout>
      <PageHeader
        title="手速统计"
        subtitle={`累计 ${stats.totalGrabs} 次抢票`}
        right={
          grabRecords.length > 0 ? (
            <button
              onClick={() => {
                if (confirm("确定清空所有抢票记录？")) clearAll();
              }}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 active:scale-90 transition-transform"
            >
              <Trash2 size={15} className="text-white/50" />
            </button>
          ) : undefined
        }
      />

      <div className="flex-1 overflow-y-auto pb-6">
        {/* 手速等级卡片 */}
        <div className="px-4 pt-4">
          <div className="relative rounded-3xl p-5 overflow-hidden bg-gradient-to-br from-damai/20 via-stage-700 to-stage-800 border border-damai/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-damai/10 rounded-full blur-[40px]" />
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-white/50 mb-0.5">当前等级</p>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <span>{level.icon}</span>
                    <span style={{ color: level.color }}>{level.label}</span>
                  </h2>
                </div>
                <Trophy size={36} className="text-gold/60" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-xs text-white/40">最快反应</span>
                <span className="text-3xl font-bold font-mono text-gradient-red">
                  {stats.fastestMs > 0 ? formatMs(stats.fastestMs) : "--"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 数据卡片网格 */}
        <div className="px-4 pt-3 grid grid-cols-2 gap-2.5">
          <StatCard
            icon={<Activity size={16} />}
            label="总抢票次数"
            value={String(stats.totalGrabs)}
            color="#1677FF"
          />
          <StatCard
            icon={<Target size={16} />}
            label="成功率"
            value={`${successRate.toFixed(0)}%`}
            subValue={`${stats.successCount}/${stats.totalGrabs}`}
            color="#2dd47e"
          />
          <StatCard
            icon={<Zap size={16} />}
            label="平均反应"
            value={stats.avgMs > 0 ? formatMs(stats.avgMs) : "--"}
            color="#FFD66E"
          />
          <StatCard
            icon={<TrendingUp size={16} />}
            label="最慢反应"
            value={stats.slowestMs > 0 ? formatMs(stats.slowestMs) : "--"}
            color="#FF5757"
          />
        </div>

        {/* 反应耗时分布 */}
        {grabRecords.length > 0 && (
          <div className="px-4 pt-4">
            <div className="bg-stage-700 rounded-2xl p-4 border border-white/5">
              <h3 className="text-xs font-bold text-white/60 mb-3 flex items-center gap-1.5">
                <BarChart3 size={13} className="text-damai" />
                反应耗时分布
              </h3>
              <ReactionChart records={grabRecords} />
            </div>
          </div>
        )}

        {/* 历史记录 */}
        <div className="px-4 pt-4">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
            <Activity size={14} className="text-damai" />
            最近抢票记录
          </h3>

          {grabRecords.length > 0 ? (
            <div className="space-y-2">
              {grabRecords.slice(0, 20).map((r, idx) => {
                const rLevel = getLevel(r.reactionMs);
                return (
                  <div
                    key={r.id}
                    className="bg-stage-700 rounded-xl p-3 flex items-center gap-3 border border-white/5 animate-fade-in"
                    style={{ animationDelay: `${idx * 0.03}s` }}
                  >
                    {/* 反应耗时圆环 */}
                    <div className="relative w-11 h-11 shrink-0">
                      <svg className="w-11 h-11 -rotate-90" viewBox="0 0 44 44">
                        <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
                        <circle
                          cx="22"
                          cy="22"
                          r="18"
                          fill="none"
                          stroke={r.success ? rLevel.color : "#FF5757"}
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray={`${Math.min(113, (r.reactionMs / 2000) * 113)} 113`}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[10px] font-bold font-mono" style={{ color: r.success ? rLevel.color : "#FF5757" }}>
                          {r.success ? formatMs(r.reactionMs).replace("ms", "") : "×"}
                        </span>
                      </div>
                    </div>

                    {/* 信息 */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{r.showTitle}</p>
                      <p className="text-[10px] text-white/40 mt-0.5 font-mono">
                        {formatShortTime(r.createdAt)}
                      </p>
                    </div>

                    {/* 结果标签 */}
                    <span
                      className="text-[10px] font-bold px-2 py-1 rounded-full shrink-0"
                      style={{
                        color: r.success ? rLevel.color : "#FF5757",
                        background: r.success ? `${rLevel.color}15` : "rgba(255,87,87,0.12)",
                      }}
                    >
                      {r.success ? rLevel.label : "失败"}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-stage-700 rounded-2xl p-8 text-center border border-white/5">
              <BarChart3 size={32} className="text-white/20 mx-auto mb-2" />
              <p className="text-sm text-white/40">还没有抢票记录</p>
              <p className="text-xs text-white/30 mt-1">去抢一张票开始你的手速训练吧</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function StatCard({
  icon,
  label,
  value,
  subValue,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subValue?: string;
  color: string;
}) {
  return (
    <div className="bg-stage-700 rounded-2xl p-3.5 border border-white/5">
      <div className="flex items-center gap-1.5 mb-2" style={{ color }}>
        {icon}
        <span className="text-[10px] text-white/40 font-medium">{label}</span>
      </div>
      <p className="text-xl font-bold text-white font-display">{value}</p>
      {subValue && <p className="text-[10px] text-white/30 mt-0.5">{subValue}</p>}
    </div>
  );
}

// 反应耗时分布柱状图
function ReactionChart({ records }: { records: { reactionMs: number; success: boolean }[] }) {
  const buckets = [
    { range: "<200ms", min: 0, max: 200, color: "#2dd47e" },
    { range: "200-400", min: 200, max: 400, color: "#07c160" },
    { range: "400-600", min: 400, max: 600, color: "#FFD66E" },
    { range: "600-800", min: 600, max: 800, color: "#FF9F45" },
    { range: "800-1s", min: 800, max: 1000, color: "#FF5757" },
    { range: ">1s", min: 1000, max: Infinity, color: "#FF2D2D" },
  ];

  const counts = buckets.map((b) =>
    records.filter((r) => r.success && r.reactionMs >= b.min && r.reactionMs < b.max).length
  );
  const maxCount = Math.max(...counts, 1);

  return (
    <div className="flex items-end justify-between gap-1.5 h-24">
      {buckets.map((b, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="flex-1 w-full flex items-end">
            <div
              className="w-full rounded-t-md transition-all duration-500"
              style={{
                height: `${(counts[i] / maxCount) * 100}%`,
                background: b.color,
                minHeight: counts[i] > 0 ? "4px" : "0",
                opacity: counts[i] > 0 ? 1 : 0.2,
              }}
            />
          </div>
          <span className="text-[8px] text-white/30 font-mono whitespace-nowrap">{b.range}</span>
          <span className="text-[9px] text-white/50 font-bold">{counts[i]}</span>
        </div>
      ))}
    </div>
  );
}
