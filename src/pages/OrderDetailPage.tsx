import { useParams, useNavigate } from "react-router-dom";
import { MapPin, Clock, Ticket, Zap, CreditCard, CheckCircle2 } from "lucide-react";
import Layout, { PageHeader } from "@/components/Layout";
import { ArtistAvatar, POSTER_THEMES } from "@/components/ShowPoster";
import { useOrderStore } from "@/store/orderStore";
import { formatTime, formatMs } from "@/utils/storage";
import type { OrderStatus } from "@/types";

const STATUS_MAP: Record<OrderStatus, { label: string; color: string; bg: string }> = {
  pending_payment: { label: "待付款", color: "#FFD66E", bg: "rgba(255,214,110,0.12)" },
  paid: { label: "已付款", color: "#2dd47e", bg: "rgba(45,212,126,0.12)" },
  cancelled: { label: "已取消", color: "#94A3B8", bg: "rgba(148,163,184,0.12)" },
  expired: { label: "已超时", color: "#FF5757", bg: "rgba(255,87,87,0.12)" },
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const order = useOrderStore((s) => s.orders.find((o) => o.id === id));

  if (!order) {
    return (
      <Layout>
        <PageHeader title="订单详情" onBack={() => navigate("/orders")} />
        <div className="flex-1 flex items-center justify-center text-white/50">
          订单不存在
        </div>
      </Layout>
    );
  }

  const status = STATUS_MAP[order.status];

  return (
    <Layout>
      <PageHeader
        title="订单详情"
        subtitle={order.id}
        onBack={() => navigate("/orders")}
      />

      <div className="flex-1 overflow-y-auto pb-6">
        {/* 状态卡片 */}
        <div className="px-4 py-5">
          <div
            className="rounded-2xl p-5 text-center"
            style={{ background: status.bg }}
          >
            {order.status === "paid" && (
              <CheckCircle2 size={40} className="mx-auto mb-2" style={{ color: status.color }} />
            )}
            <h2 className="text-xl font-bold" style={{ color: status.color }}>
              {status.label}
            </h2>
            <p className="text-xs text-white/40 mt-1">
              {order.status === "paid"
                ? "订单已支付，请凭订单入场"
                : order.status === "pending_payment"
                  ? "请尽快完成支付"
                  : order.status === "expired"
                    ? "支付超时，订单已关闭"
                    : "订单已取消"}
            </p>
          </div>
        </div>

        {/* 演出信息 */}
        <div className="px-4 mb-3">
          <div className="bg-stage-700 rounded-2xl overflow-hidden border border-white/5">
            <div className="flex">
              <div
                className="w-24 shrink-0 relative flex flex-col items-center justify-center gap-1.5 py-3"
                style={{
                  background: `linear-gradient(160deg, ${POSTER_THEMES[order.showArtist]?.bgFrom ?? "#1a0b3d"}, ${POSTER_THEMES[order.showArtist]?.bgTo ?? "#4a1f8a"})`,
                }}
              >
                <ArtistAvatar artist={order.showArtist} size={40} />
                <span className="text-[9px] font-bold text-white/80 text-center px-1 line-clamp-2">
                  {order.showArtist}
                </span>
              </div>
              <div className="flex-1 p-3.5">
                <h3 className="font-bold text-white text-sm leading-snug mb-2">
                  {order.showTitle}
                </h3>
                <div className="space-y-1 text-[11px] text-white/50">
                  <p className="flex items-center gap-1.5">
                    <Clock size={11} /> {order.sessionLabel}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin size={11} /> 场馆信息
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 票档信息 */}
        <div className="px-4 mb-3">
          <div className="bg-stage-700 rounded-2xl p-4 border border-white/5">
            <h3 className="text-xs font-bold text-white/60 mb-3 flex items-center gap-1.5">
              <Ticket size={13} className="text-damai" />
              票档信息
            </h3>
            <div className="space-y-2.5">
              <Row label="票档" value={order.tierName} />
              <Row label="数量" value={`${order.quantity} 张`} />
              <Row label="单价" value={`¥${order.tierPrice}`} />
              <div className="h-px bg-white/5 my-2" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/60">实付金额</span>
                <div className="flex items-baseline gap-0.5">
                  <span className="text-sm text-damai font-bold">¥</span>
                  <span className="text-2xl font-bold text-white font-display">
                    {order.totalAmount}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 手速数据 */}
        <div className="px-4 mb-3">
          <div className="bg-stage-700 rounded-2xl p-4 border border-white/5">
            <h3 className="text-xs font-bold text-white/60 mb-3 flex items-center gap-1.5">
              <Zap size={13} className="text-gold" />
              手速数据
            </h3>
            <div className="bg-stage-900 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-white/40">反应耗时</span>
                <span className="text-3xl font-bold font-mono text-gradient-red">
                  {formatMs(order.reactionMs)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-stage-600 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, (order.reactionMs / 2000) * 100)}%`,
                    background:
                      order.reactionMs < 300
                        ? "linear-gradient(90deg,#2dd47e,#07c160)"
                        : order.reactionMs < 800
                          ? "linear-gradient(90deg,#ffd66e,#ffb84d)"
                          : "linear-gradient(90deg,#ff5757,#ff2d2d)",
                  }}
                />
              </div>
              <div className="flex justify-between mt-1.5 text-[10px] text-white/30">
                <span>闪电 &lt;300ms</span>
                <span>优秀 &lt;800ms</span>
                <span>需练习</span>
              </div>
            </div>
          </div>
        </div>

        {/* 支付信息 */}
        {order.payment && (
          <div className="px-4 mb-3">
            <div className="bg-stage-700 rounded-2xl p-4 border border-white/5">
              <h3 className="text-xs font-bold text-white/60 mb-3 flex items-center gap-1.5">
                <CreditCard size={13} className="text-damai" />
                支付信息
              </h3>
              <div className="space-y-2.5">
                <Row
                  label="支付方式"
                  value={
                    order.payment.method === "alipay" ? "支付宝" : "微信支付"
                  }
                />
                <Row label="支付金额" value={`¥${order.payment.amount}`} />
                <Row label="支付时间" value={formatTime(order.payment.paidAt)} />
              </div>
            </div>
          </div>
        )}

        {/* 订单时间线 */}
        <div className="px-4 mb-3">
          <div className="bg-stage-700 rounded-2xl p-4 border border-white/5">
            <h3 className="text-xs font-bold text-white/60 mb-3 flex items-center gap-1.5">
              <Clock size={13} className="text-damai" />
              订单时间线
            </h3>
            <div className="relative pl-4">
              {/* 竖线 */}
              <div className="absolute left-[5px] top-2 bottom-2 w-px bg-white/10" />

              {order.saleStartAt && (
                <TimelineItem
                  time={formatTime(order.saleStartAt)}
                  label="放票（倒计时归零）"
                  active
                  color="#06b6d4"
                />
              )}
              {order.grabAt && (
                <TimelineItem
                  time={formatTime(order.grabAt)}
                  label="抢票（点击抢票）"
                  active
                  color="#fbbf24"
                />
              )}
              <TimelineItem
                time={formatTime(order.createdAt)}
                label="订单创建"
                active
              />
              {order.paidAt && (
                <TimelineItem
                  time={formatTime(order.paidAt)}
                  label="支付完成"
                  active
                  color="#2dd47e"
                />
              )}
              {order.status === "expired" && (
                <TimelineItem
                  time="支付超时"
                  label="订单关闭"
                  color="#FF5757"
                />
              )}
              {order.status === "cancelled" && (
                <TimelineItem
                  time="用户取消"
                  label="订单取消"
                  color="#94A3B8"
                />
              )}
            </div>
          </div>
        </div>

        {/* 订单编号 */}
        <div className="px-4">
          <div className="bg-stage-700 rounded-2xl p-4 border border-white/5">
            <Row label="订单编号" value={order.id} mono />
          </div>
        </div>
      </div>
    </Layout>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-white/40 shrink-0">{label}</span>
      <span className={`text-sm text-white text-right ${mono ? "font-mono text-xs" : ""}`}>
        {value}
      </span>
    </div>
  );
}

function TimelineItem({
  time,
  label,
  active,
  color = "#FF2D2D",
}: {
  time: string;
  label: string;
  active?: boolean;
  color?: string;
}) {
  return (
    <div className="relative pb-4 last:pb-0">
      <div
        className="absolute -left-4 top-0.5 w-2.5 h-2.5 rounded-full border-2 border-stage-700"
        style={{ background: active ? color : "#3A3A4A" }}
      />
      <p className="text-sm text-white font-medium">{label}</p>
      <p className="text-[11px] text-white/40 mt-0.5 font-mono">{time}</p>
    </div>
  );
}
