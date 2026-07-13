import { X, Check } from "lucide-react";
import type { PaymentMethod } from "@/types";

interface PaymentSelectProps {
  amount: number;
  onSelect: (method: PaymentMethod) => void;
  onClose: () => void;
}

export default function PaymentSelect({ amount, onSelect, onClose }: PaymentSelectProps) {
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div className="relative w-full max-w-[420px] bg-stage-800 rounded-t-3xl overflow-hidden animate-slide-up">
        {/* 头部 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <h2 className="font-bold text-white">选择支付方式</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 active:scale-90 transition-transform"
          >
            <X size={18} className="text-white/60" />
          </button>
        </div>

        {/* 金额 */}
        <div className="px-5 py-5 text-center border-b border-white/5">
          <p className="text-xs text-white/40 mb-1">需支付</p>
          <div className="flex items-baseline justify-center">
            <span className="text-lg font-bold text-white">¥</span>
            <span className="text-4xl font-bold text-white ml-1 font-display">
              {(amount / 100).toFixed(2)}
            </span>
          </div>
        </div>

        {/* 支付方式列表 */}
        <div className="p-3 space-y-2">
          <PaymentOption
            name="支付宝"
            desc="数亿用户都在用，安全可靠"
            logo={
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <rect width="40" height="40" rx="9" fill="#1677FF" />
                <path d="M28 15c-1.5 3-4 5.5-7 7-2 1-4.5 1-5.5-.5-1-1.5 0-3 1.5-3.5 1.5-.5 3 0 4 .5.5-1 1-2 1.5-3-2-.5-4.5-.5-6.5.5-2.5 1.5-3 5-1 7 2 2 6 2 9.5 0 3-1.5 5-3.5 6.5-6.5-1.5-.5-3-.5-4 0z" fill="#fff" />
              </svg>
            }
            badge="推荐"
            onClick={() => onSelect("alipay")}
          />

          <PaymentOption
            name="微信支付"
            desc="微信安全支付"
            logo={
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <rect width="40" height="40" rx="9" fill="#07C160" />
                <path d="M15 12c-4 0-7 2.5-7 6 0 1.5.5 3 2 4.5l-.5 2.5 3-1.5c1 .5 1.5.5 2.5.5-.5-1-.5-1.5-.5-2.5 2.5-1 4-2.5 4-5 0-3-2.5-5.5-5.5-5.5zm-2.5 4.5a.8.8 0 110-1.6.8.8 0 010 1.6zm5 0a.8.8 0 110-1.6.8.8 0 010 1.6zM30 23c0-3-3-5.5-6-5.5s-6 2.5-6 5.5 3 5.5 6 5.5c1 0 1.5 0 2.5-.5l2 1.5-.5-2c1.5-1 2-2.5 2-4.5zm-8-1.5a.7.7 0 110-1.4.7.7 0 010 1.4zm4 0a.7.7 0 110-1.4.7.7 0 010 1.4z" fill="#fff" />
              </svg>
            }
            onClick={() => onSelect("wechat")}
          />
        </div>

        <div className="px-5 py-4 text-center">
          <p className="text-[10px] text-white/30 leading-relaxed">
            支付服务由模拟器提供 · 本页面为手速训练模拟
            <br />
            不会产生真实交易
          </p>
        </div>
      </div>
    </div>
  );
}

function PaymentOption({
  name,
  desc,
  logo,
  badge,
  onClick,
}: {
  name: string;
  desc: string;
  logo: React.ReactNode;
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-stage-700 hover:bg-stage-600 active:scale-[0.98] transition-all border border-white/5"
    >
      {logo}
      <div className="flex-1 text-left">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white text-sm">{name}</span>
          {badge && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-damai/20 text-damai font-bold">
              {badge}
            </span>
          )}
        </div>
        <p className="text-[11px] text-white/40 mt-0.5">{desc}</p>
      </div>
      <div className="w-5 h-5 rounded-full border-2 border-white/20 flex items-center justify-center">
        <Check size={12} className="text-white/30" />
      </div>
    </button>
  );
}
