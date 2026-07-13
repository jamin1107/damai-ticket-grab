import { useState, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MapPin, Calendar, Users, ChevronLeft, Zap, Timer, Mic2 } from "lucide-react";
import Layout, { PageHeader } from "@/components/Layout";
import { ShowPoster, ArtistAvatar } from "@/components/ShowPoster";
import PaymentModal from "@/components/PaymentModal";
import PaymentSelect from "@/components/PaymentSelect";
import { QueuingOverlay, GrabResult, PaymentSuccessOverlay } from "@/components/GrabOverlays";
import { getShowById } from "@/data/mockShows";
import { useGrabStore } from "@/store/grabStore";
import { useOrderStore, createOrder, createGrabRecord } from "@/store/orderStore";
import { useCountdown } from "@/hooks/useCountdown";
import type { PaymentMethod, Order } from "@/types";
import { cn } from "@/lib/utils";

export default function ShowDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const show = id ? getShowById(id) : undefined;

  const [sessionId, setSessionId] = useState(show?.sessions[0].id ?? "");
  const [tierId, setTierId] = useState("");
  const [quantity] = useState(1);
  const [showPaymentSelect, setShowPaymentSelect] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [soldOut, setSoldOut] = useState(false);

  const grabStore = useGrabStore();
  const addOrder = useOrderStore((s) => s.addOrder);
  const addGrabRecord = useOrderStore((s) => s.addGrabRecord);
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus);
  const queuingRef = useRef(false);
  // 重试次数，控制成功率递减：40% → 20% → 0%（售罄）
  const retryCountRef = useRef(0);

  // 当前成功率 = max(0, 40 - 重试次数 × 20)
  const getSuccessRate = () => Math.max(0, 40 - retryCountRef.current * 20);

  // 倒计时
  const { remainingMs, isCritical, isEnded, restart } = useCountdown({
    seconds: show?.countdownSeconds ?? 10,
    active: !!show,
    onEnd: () => grabStore.startReady(),
  });

  const session = show?.sessions.find((s) => s.id === sessionId);
  const selectedTier = session?.tiers.find((t) => t.id === tierId);

  const handleGrab = useCallback(() => {
    if (grabStore.phase !== "ready" || !show || !selectedTier || !session) return;

    const reactionMs = grabStore.recordReaction();
    grabStore.setPhase("grabbing");
    queuingRef.current = true;

    // 模拟排队 1-3 秒
    const queueDelay = 1000 + Math.random() * 2000;
    setTimeout(() => {
      // 动态成功率：初始 40%，每次重试降 20%
      const rate = getSuccessRate();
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
  }, [grabStore, show, selectedTier, session, addGrabRecord]);

  const handleResultContinue = useCallback(() => {
    if (grabStore.phase === "success" && show && selectedTier && session) {
      // 创建订单
      const order = createOrder({
        showId: show.id,
        showTitle: show.title,
        showArtist: show.artist,
        poster: show.poster,
        sessionLabel: session.label,
        sessionId: session.id,
        tierId: selectedTier.id,
        tierName: selectedTier.name,
        tierPrice: selectedTier.price,
        quantity,
        reactionMs: grabStore.reactionMs,
        saleStartAt: grabStore.saleStartAt,
        grabAt: grabStore.grabAt,
      });
      addOrder(order);
      setCurrentOrder(order);
      setShowPaymentSelect(true);
    } else {
      // 失败/售罄后点"返回"，回首页
      grabStore.reset();
      setSoldOut(false);
      retryCountRef.current = 0;
      navigate("/");
    }
  }, [grabStore, show, selectedTier, session, quantity, addOrder, navigate]);

  const handleResultRetry = useCallback(() => {
    if (!show) return;

    // 每次重试成功率降 20%
    retryCountRef.current += 1;
    const newRate = Math.max(0, 40 - retryCountRef.current * 20);

    if (newRate <= 0) {
      // 售罄，不再允许重试
      setSoldOut(true);
      grabStore.setGrabResult(false, "该场演出门票已售罄，下次早点来哦");
      return;
    }

    // 直接再次抢票，不重新倒计时
    grabStore.setPhase("grabbing");
    queuingRef.current = true;

    // 模拟排队 1-3 秒后出结果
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

  const handleSelectPayment = useCallback(
    (method: PaymentMethod) => {
      grabStore.setPaymentMethod(method);
      setShowPaymentSelect(false);
      setShowPaymentModal(true);
    },
    [grabStore],
  );

  const handlePaymentSuccess = useCallback(() => {
    if (currentOrder) {
      updateOrderStatus(currentOrder.id, "paid", {
        method: grabStore.paymentMethod ?? "alipay",
        amount: currentOrder.totalAmount,
        paidAt: new Date().toISOString(),
      });
    }
    setShowPaymentModal(false);
    setShowSuccess(true);
  }, [currentOrder, grabStore.paymentMethod, updateOrderStatus]);

  const handlePaymentTimeout = useCallback(() => {
    if (currentOrder) {
      updateOrderStatus(currentOrder.id, "expired");
    }
    setShowPaymentModal(false);
    grabStore.reset();
    restart();
  }, [currentOrder, grabStore, updateOrderStatus, restart]);

  const handlePaymentClose = useCallback(() => {
    setShowPaymentModal(false);
    grabStore.reset();
    restart();
  }, [grabStore, restart]);

  if (!show) {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center text-white/50">
          演出不存在
        </div>
      </Layout>
    );
  }

  return (
    <Layout showNav={false}>
      {/* 自定义头部（透明，叠加在海报上） */}
      <div className="relative">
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
                  setTierId("");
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
                {/* 票档色标 */}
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

        {/* 抢票说明 */}
        <div className="px-5 py-4">
          <div className="glass-card rounded-xl p-3.5">
            <h3 className="text-xs font-bold text-white/80 mb-2 flex items-center gap-1.5">
              <Zap size={12} className="text-gold" />
              抢票攻略
            </h3>
            <ul className="text-[11px] text-white/50 space-y-1 leading-relaxed">
              <li>· 倒计时归零瞬间点击「立即抢票」</li>
              <li>· 系统记录你的反应耗时（毫秒级）</li>
              <li>· 初始成功率 40%，每次重试降 20%</li>
              <li>· 支持支付宝/微信模拟支付</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 底部抢票栏 */}
      <BottomGrabBar
        remainingMs={remainingMs}
        isCritical={isCritical}
        isEnded={isEnded}
        canGrab={!!selectedTier && grabStore.phase === "ready"}
        phase={grabStore.phase}
        hasSelectedTier={!!selectedTier}
        onGrab={handleGrab}
      />

      {/* 排队中 */}
      {grabStore.phase === "grabbing" && (
        <QueuingOverlay message="排队中" />
      )}

      {/* 抢票结果 */}
      {(grabStore.phase === "success" || grabStore.phase === "failed") && !showPaymentSelect && (
        <GrabResult
          success={grabStore.phase === "success"}
          message={grabStore.grabResultMessage}
          onContinue={handleResultContinue}
          onRetry={handleResultRetry}
          soldOut={soldOut}
        />
      )}

      {/* 支付方式选择 */}
      {showPaymentSelect && currentOrder && (
        <PaymentSelect
          amount={currentOrder.totalAmount}
          onSelect={handleSelectPayment}
          onClose={() => {
            setShowPaymentSelect(false);
            grabStore.reset();
            restart();
          }}
        />
      )}

      {/* 支付弹窗 */}
      {showPaymentModal && currentOrder && (
        <PaymentModal
          method={grabStore.paymentMethod ?? "alipay"}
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
            restart();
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

// 票档图标
function TicketIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF2D2D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2z" />
      <path d="M3 12h18" strokeDasharray="2 2" />
    </svg>
  );
}

// 底部抢票栏
function BottomGrabBar({
  remainingMs,
  isCritical,
  isEnded,
  canGrab,
  phase,
  hasSelectedTier,
  onGrab,
}: {
  remainingMs: number;
  isCritical: boolean;
  isEnded: boolean;
  canGrab: boolean;
  phase: string;
  hasSelectedTier: boolean;
  onGrab: () => void;
}) {
  const seconds = Math.ceil(remainingMs / 1000);
  const isReady = phase === "ready";

  return (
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
            开抢啦！快点击！
          </span>
        </div>
      )}

      {/* 抢票按钮 */}
      <button
        onClick={onGrab}
        disabled={!canGrab}
        className={cn(
          "w-full py-3.5 rounded-2xl font-bold text-base transition-all relative overflow-hidden",
          canGrab
            ? "grab-btn-glow text-white animate-pulse-red"
            : "bg-stage-600 text-white/30 cursor-not-allowed",
        )}
      >
        {!hasSelectedTier && !isEnded ? "请选择票档"
          : !isEnded ? "等待开抢"
          : isReady ? "立即抢票"
          : phase === "grabbing" ? "排队中..."
          : phase === "success" ? "抢票成功"
          : phase === "failed" ? "抢票失败"
          : "立即抢票"}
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
  );
}
