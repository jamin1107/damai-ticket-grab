import { useState, useCallback, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ChevronLeft, UserCheck, Check, Shield } from "lucide-react";
import Layout from "@/components/Layout";
import PaymentModal from "@/components/PaymentModal";
import { QueuingOverlay, GrabResult, PaymentSuccessOverlay } from "@/components/GrabOverlays";
import { getShowById } from "@/data/mockShows";
import { ATTENDEES } from "@/data/attendees";
import { useGrabStore } from "@/store/grabStore";
import { useOrderStore, createOrder, createGrabRecord } from "@/store/orderStore";
import type { PaymentMethod, Order } from "@/types";
import { cn } from "@/lib/utils";

export default function ConfirmOrderPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const show = id ? getShowById(id) : undefined;

  const sessionId = searchParams.get("session") ?? "";
  const tierId = searchParams.get("tier") ?? "";
  const quantity = parseInt(searchParams.get("qty") ?? "1", 10);

  const session = show?.sessions.find((s) => s.id === sessionId);
  const tier = session?.tiers.find((t) => t.id === tierId);

  // 实名观演人：默认按张数选前 N 个
  const [selectedAttendeeIds, setSelectedAttendeeIds] = useState<string[]>(
    () => ATTENDEES.slice(0, quantity).map((a) => a.id),
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("alipay");

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [soldOut, setSoldOut] = useState(false);

  const grabStore = useGrabStore();
  const addOrder = useOrderStore((s) => s.addOrder);
  const addGrabRecord = useOrderStore((s) => s.addGrabRecord);
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus);

  const queuingRef = useRef(false);
  const retryCountRef = useRef(0);

  if (!show || !session || !tier) {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center text-ink-400">
          订单信息有误
        </div>
      </Layout>
    );
  }

  const totalAmount = tier.price * quantity;
  const attendeesValid = selectedAttendeeIds.length === quantity;

  const toggleAttendee = (attendeeId: string) => {
    setSelectedAttendeeIds((prev) => {
      if (prev.includes(attendeeId)) {
        // 至少保留1个
        if (prev.length <= 1) return prev;
        return prev.filter((id) => id !== attendeeId);
      }
      // 最多选 quantity 个
      if (prev.length >= quantity) return prev;
      return [...prev, attendeeId];
    });
  };

  // 抢票提交
  const handleSubmit = useCallback(() => {
    if (!attendeesValid || !show || !tier || !session) return;

    const reactionMs = grabStore.recordReaction();
    grabStore.setPhase("grabbing");
    queuingRef.current = true;

    const queueDelay = 1000 + Math.random() * 2000;
    setTimeout(() => {
      const rate = Math.max(0, 40 - retryCountRef.current * 20);
      const success = rate > 0 && Math.random() * 100 < rate;
      grabStore.setGrabResult(
        success,
        success ? "恭喜抢票成功！" : "系统繁忙，请再试一次",
      );
      addGrabRecord(
        createGrabRecord({
          showId: show.id,
          showTitle: show.title,
          reactionMs,
          success,
        }),
      );
      queuingRef.current = false;
    }, queueDelay);
  }, [attendeesValid, show, tier, session, grabStore, addGrabRecord]);

  // 抢票成功后创建订单并拉起支付
  const handleResultContinue = useCallback(() => {
    if (grabStore.phase === "success" && show && tier && session) {
      const order = createOrder({
        showId: show.id,
        showTitle: show.title,
        showArtist: show.artist,
        poster: show.poster,
        sessionLabel: session.label,
        sessionId: session.id,
        tierId: tier.id,
        tierName: tier.name,
        tierPrice: tier.price,
        quantity,
        reactionMs: grabStore.reactionMs,
        grabAt: grabStore.grabAt,
      });
      addOrder(order);
      setCurrentOrder(order);
      grabStore.setPaymentMethod(paymentMethod);
      setShowPaymentModal(true);
    } else {
      // 失败/售罄后点"返回"，回首页
      grabStore.reset();
      setSoldOut(false);
      retryCountRef.current = 0;
      navigate("/");
    }
  }, [grabStore, show, tier, session, quantity, paymentMethod, addOrder, navigate]);

  // 重试
  const handleResultRetry = useCallback(() => {
    if (!show) return;

    retryCountRef.current += 1;
    const newRate = Math.max(0, 40 - retryCountRef.current * 20);

    if (newRate <= 0) {
      setSoldOut(true);
      grabStore.setGrabResult(false, "该场演出门票已售罄，下次早点来哦");
      return;
    }

    grabStore.setPhase("grabbing");
    queuingRef.current = true;

    const queueDelay = 1000 + Math.random() * 2000;
    setTimeout(() => {
      const rate = Math.max(0, 40 - retryCountRef.current * 20);
      const success = rate > 0 && Math.random() * 100 < rate;
      grabStore.setGrabResult(
        success,
        success ? "恭喜抢票成功！" : "系统繁忙，请再试一次",
      );
      addGrabRecord(
        createGrabRecord({
          showId: show.id,
          showTitle: show.title,
          reactionMs: grabStore.reactionMs,
          success,
        }),
      );
      queuingRef.current = false;
    }, queueDelay);
  }, [grabStore, show, addGrabRecord]);

  const handlePaymentSuccess = useCallback(() => {
    if (currentOrder) {
      updateOrderStatus(currentOrder.id, "paid", {
        method: grabStore.paymentMethod ?? paymentMethod,
        amount: currentOrder.totalAmount,
        paidAt: new Date().toISOString(),
      });
    }
    setShowPaymentModal(false);
    setShowSuccess(true);
  }, [currentOrder, grabStore.paymentMethod, paymentMethod, updateOrderStatus]);

  const handlePaymentTimeout = useCallback(() => {
    if (currentOrder) {
      updateOrderStatus(currentOrder.id, "expired");
    }
    setShowPaymentModal(false);
    grabStore.reset();
    setSoldOut(false);
    retryCountRef.current = 0;
    navigate(`/show/${show.id}`);
  }, [currentOrder, grabStore, updateOrderStatus, show, navigate]);

  const handlePaymentClose = useCallback(() => {
    setShowPaymentModal(false);
    grabStore.reset();
    setSoldOut(false);
    retryCountRef.current = 0;
    navigate(`/show/${show.id}`);
  }, [grabStore, show, navigate]);

  const canSubmit = attendeesValid && grabStore.phase !== "grabbing";

  return (
    <Layout showNav={false}>
      {/* 头部（大麦风格：白底 + 返回 + 标题） */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-[#E4E4E6]">
        <button
          onClick={() => navigate(`/show/${show.id}/select`)}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-[#F2F3F5] active:scale-90 transition-transform"
        >
          <ChevronLeft size={18} className="text-ink-900" />
        </button>
        <h1 className="text-base font-bold text-ink-900">确认订单</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-24 bg-stage-900">
        {/* 票务信息卡片 */}
        <div className="mx-4 mt-3 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <p className="text-sm font-bold text-ink-900 mb-3">{show.title}</p>
          <div className="space-y-2 text-[13px]">
            <div className="flex justify-between">
              <span className="text-ink-400">场次</span>
              <span className="text-ink-700">{session.label} {session.time}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-400">票档</span>
              <span className="text-ink-700">{tier.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-400">张数</span>
              <span className="text-ink-700">{quantity} 张</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-400">单价</span>
              <span className="text-ink-700">¥{tier.price}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E4E4E6]">
              <span className="text-ink-400">合计</span>
              <span className="text-damai font-bold text-base">¥{totalAmount}</span>
            </div>
          </div>
        </div>

        {/* 实名观演人卡片 */}
        <div className="mx-4 mt-2.5 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[13px] font-bold text-ink-500 flex items-center gap-1.5">
              <UserCheck size={13} className="text-damai" />
              实名观演人
            </h2>
            <span className="text-[11px] text-ink-400">
              需选 {quantity} 人 · 已选 {selectedAttendeeIds.length}
            </span>
          </div>
          <div className="space-y-2">
            {ATTENDEES.map((attendee) => {
              const selected = selectedAttendeeIds.includes(attendee.id);
              return (
                <button
                  key={attendee.id}
                  onClick={() => toggleAttendee(attendee.id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg border transition-all",
                    selected
                      ? "bg-damai-50 border-damai"
                      : "bg-white border-[#E4E4E6]",
                  )}
                >
                  <div
                    className={cn(
                      "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                      selected ? "bg-damai border-damai" : "border-[#C9C9CC]",
                    )}
                  >
                    {selected && <Check size={12} className="text-white" />}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-ink-900">{attendee.name}</p>
                    <p className="text-[11px] text-ink-400 mt-0.5">{attendee.idCard}</p>
                  </div>
                </button>
              );
            })}
          </div>
          {!attendeesValid && (
            <p className="text-[11px] text-damai mt-2">
              请选择 {quantity} 位观演人
            </p>
          )}
        </div>

        {/* 支付方式卡片 */}
        <div className="mx-4 mt-2.5 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h2 className="text-[13px] font-bold text-ink-500 mb-3 flex items-center gap-1.5">
            <Shield size={13} className="text-damai" />
            支付方式
          </h2>
          <div className="space-y-2">
            <PaymentOption
              name="支付宝"
              desc="数亿用户都在用，安全可靠"
              badge="推荐"
              selected={paymentMethod === "alipay"}
              onClick={() => setPaymentMethod("alipay")}
              logo={
                <svg viewBox="0 0 40 40" className="w-9 h-9">
                  <rect width="40" height="40" rx="9" fill="#1677FF" />
                  <path d="M28 15c-1.5 3-4 5.5-7 7-2 1-4.5 1-5.5-.5-1-1.5 0-3 1.5-3.5 1.5-.5 3 0 4 .5.5-1 1-2 1.5-3-2-.5-4.5-.5-6.5.5-2.5 1.5-3 5-1 7 2 2 6 2 9.5 0 3-1.5 5-3.5 6.5-6.5-1.5-.5-3-.5-4 0z" fill="#fff" />
                </svg>
              }
            />
            <PaymentOption
              name="微信支付"
              desc="微信安全支付"
              selected={paymentMethod === "wechat"}
              onClick={() => setPaymentMethod("wechat")}
              logo={
                <svg viewBox="0 0 40 40" className="w-9 h-9">
                  <rect width="40" height="40" rx="9" fill="#07C160" />
                  <path d="M15 12c-4 0-7 2.5-7 6 0 1.5.5 3 2 4.5l-.5 2.5 3-1.5c1 .5 1.5.5 2.5.5-.5-1-.5-1.5-.5-2.5 2.5-1 4-2.5 4-5 0-3-2.5-5.5-5.5-5.5zm-2.5 4.5a.8.8 0 110-1.6.8.8 0 010 1.6zm5 0a.8.8 0 110-1.6.8.8 0 010 1.6zM30 23c0-3-3-5.5-6-5.5s-6 2.5-6 5.5 3 5.5 6 5.5c1 0 1.5 0 2.5-.5l2 1.5-.5-2c1.5-1 2-2.5 2-4.5zm-8-1.5a.7.7 0 110-1.4.7.7 0 010 1.4zm4 0a.7.7 0 110-1.4.7.7 0 010 1.4z" fill="#fff" />
                </svg>
              }
            />
          </div>
        </div>

        {/* 温馨提示 */}
        <div className="mx-4 mt-2.5 bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <p className="text-[11px] text-ink-400 leading-relaxed">
            · 点击「立即提交」后系统将尝试抢票
            <br />
            · 初始成功率 40%，每次重试降 20%
            <br />
            · 抢票成功后自动拉起支付弹窗
            <br />
            · 本页面为手速训练模拟，不会产生真实交易
          </p>
        </div>
      </div>

      {/* 底部提交栏（大麦风格：白底 + 实付金额 + 红色胶囊按钮） */}
      <div
        className="sticky bottom-0 z-50 bg-white border-t border-[#E4E4E6] px-4 py-3"
        style={{ paddingBottom: "calc(12px + var(--safe-bottom))" }}
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] text-ink-400">应付</span>
            <div className="flex items-baseline gap-0.5">
              <span className="text-sm text-damai font-bold">¥</span>
              <span className="text-2xl font-bold text-damai font-display">{totalAmount}</span>
            </div>
          </div>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={cn(
              "px-10 py-3 rounded-full font-bold text-base transition-all",
              canSubmit
                ? "grab-btn-glow text-white"
                : "bg-[#F2F3F5] text-ink-300 cursor-not-allowed",
            )}
          >
            {grabStore.phase === "grabbing" ? "排队中..." : "立即提交"}
          </button>
        </div>
      </div>

      {/* 排队中 */}
      {grabStore.phase === "grabbing" && <QueuingOverlay message="排队中" />}

      {/* 抢票结果 */}
      {(grabStore.phase === "success" || grabStore.phase === "failed") && !showPaymentModal && (
        <GrabResult
          success={grabStore.phase === "success"}
          message={grabStore.grabResultMessage}
          onContinue={handleResultContinue}
          onRetry={handleResultRetry}
          soldOut={soldOut}
        />
      )}

      {/* 支付弹窗 */}
      {showPaymentModal && currentOrder && (
        <PaymentModal
          method={paymentMethod}
          amount={currentOrder.totalAmount}
          merchantName="大麦网票务"
          countdownSeconds={30}
          onSuccess={handlePaymentSuccess}
          onClose={handlePaymentClose}
          onTimeout={handlePaymentTimeout}
        />
      )}

      {/* 支付成功 */}
      {showSuccess && (
        <PaymentSuccessOverlay
          reactionMs={grabStore.reactionMs}
          onClose={() => {
            setShowSuccess(false);
            grabStore.reset();
            setSoldOut(false);
            retryCountRef.current = 0;
            navigate(`/show/${show.id}`);
          }}
          onViewOrders={() => {
            setShowSuccess(false);
            grabStore.reset();
            setSoldOut(false);
            retryCountRef.current = 0;
            navigate("/orders");
          }}
        />
      )}
    </Layout>
  );
}

function PaymentOption({
  name,
  desc,
  logo,
  badge,
  selected,
  onClick,
}: {
  name: string;
  desc: string;
  logo: React.ReactNode;
  badge?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 p-3 rounded-lg border transition-all",
        selected ? "bg-damai-50 border-damai" : "bg-white border-[#E4E4E6]",
      )}
    >
      {logo}
      <div className="flex-1 text-left">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-ink-900 text-sm">{name}</span>
          {badge && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-damai text-white font-bold">
              {badge}
            </span>
          )}
        </div>
        <p className="text-[11px] text-ink-400 mt-0.5">{desc}</p>
      </div>
      <div
        className={cn(
          "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
          selected ? "bg-damai border-damai" : "border-[#C9C9CC]",
        )}
      >
        {selected && <Check size={12} className="text-white" />}
      </div>
    </button>
  );
}
