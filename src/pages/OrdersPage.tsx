import { useState } from "react";
import { Trash2, PackageOpen } from "lucide-react";
import Layout, { PageHeader } from "@/components/Layout";
import OrderCard from "@/components/OrderCard";
import { useOrderStore } from "@/store/orderStore";
import type { OrderStatus } from "@/types";

const FILTERS: { label: string; value: OrderStatus | "all" }[] = [
  { label: "全部", value: "all" },
  { label: "待付款", value: "pending_payment" },
  { label: "已付款", value: "paid" },
  { label: "已取消", value: "cancelled" },
];

export default function OrdersPage() {
  const orders = useOrderStore((s) => s.orders);
  const clearAll = useOrderStore((s) => s.clearAll);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [showConfirm, setShowConfirm] = useState(false);

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <Layout>
      <PageHeader
        title="我的订单"
        subtitle={`共 ${orders.length} 笔订单`}
        right={
          orders.length > 0 ? (
            <button
              onClick={() => setShowConfirm(true)}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-[#F2F3F5] active:scale-90 transition-transform"
            >
              <Trash2 size={15} className="text-ink-500" />
            </button>
          ) : undefined
        }
      />

      {/* 筛选标签 */}
      <div className="px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar bg-stage-900">
        {FILTERS.map((f) => {
          const count = f.value === "all" ? orders.length : orders.filter((o) => o.status === f.value).length;
          return (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                filter === f.value
                  ? "bg-damai text-white"
                  : "bg-white text-ink-500 border border-[#E4E4E6]"
              }`}
            >
              {f.label}
              {count > 0 && (
                <span className={`ml-1 ${filter === f.value ? "text-white/70" : "text-ink-400"}`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 订单列表 */}
      {filtered.length > 0 ? (
        <div className="px-4 pb-6 space-y-2.5">
          {filtered.map((order, idx) => (
            <div key={order.id} className="animate-fade-in" style={{ animationDelay: `${idx * 0.05}s` }}>
              <OrderCard order={order} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState />
      )}

      {/* 清空确认 */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-md p-6 animate-fade-in">
          <div className="bg-white rounded-2xl p-6 w-full max-w-xs animate-pop-in shadow-xl text-center">
            <div className="w-12 h-12 rounded-full bg-damai-50 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} className="text-damai" />
            </div>
            <h3 className="text-base font-bold text-ink-900 mb-1">清空所有订单？</h3>
            <p className="text-xs text-ink-500 mb-5">此操作不可恢复，将删除全部 {orders.length} 笔订单</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 rounded-full bg-[#F2F3F5] text-ink-700 font-semibold text-sm active:scale-95 transition-transform"
              >
                取消
              </button>
              <button
                onClick={() => {
                  clearAll();
                  setShowConfirm(false);
                }}
                className="flex-1 py-2.5 rounded-full bg-damai text-white font-semibold text-sm active:scale-95 transition-transform"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8 py-20">
      <div className="w-20 h-20 rounded-full bg-[#F2F3F5] flex items-center justify-center mb-4">
        <PackageOpen size={36} className="text-ink-300" />
      </div>
      <h3 className="text-sm font-bold text-ink-500 mb-1">暂无订单</h3>
      <p className="text-xs text-ink-400 text-center leading-relaxed">
        去抢一张票试试吧
        <br />
        所有订单创建时间都会记录在这里
      </p>
    </div>
  );
}
