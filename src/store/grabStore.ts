import { create } from "zustand";
import type { PaymentMethod } from "@/types";

// 抢票流程状态
export type GrabPhase =
  | "idle" // 等待倒计时
  | "countdown" // 倒计时中
  | "ready" // 倒计时归零，可抢
  | "grabbing" // 排队中
  | "success" // 抢票成功，待支付
  | "failed" // 抢票失败
  | "paying" // 支付中
  | "done"; // 完成

interface GrabState {
  phase: GrabPhase;
  countdownMs: number; // 剩余倒计时毫秒
  reactionMs: number; // 本次反应耗时
  grabResultMessage: string;
  paymentMethod: PaymentMethod | null;
  // 放票时间（倒计时归零的墙钟时刻，ISO 字符串）
  saleStartAt: string | null;
  // 抢票时间（点击抢票的墙钟时刻，ISO 字符串）
  grabAt: string | null;
  // 内部计时
  _readyTimestamp: number | null;
  // 操作
  setPhase: (phase: GrabPhase) => void;
  setCountdown: (ms: number) => void;
  startReady: () => void;
  recordReaction: () => number; // 返回反应耗时
  setGrabResult: (success: boolean, message: string) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  reset: () => void;
}

export const useGrabStore = create<GrabState>((set, get) => ({
  phase: "idle",
  countdownMs: 0,
  reactionMs: 0,
  grabResultMessage: "",
  paymentMethod: null,
  saleStartAt: null,
  grabAt: null,
  _readyTimestamp: null,

  setPhase: (phase) => set({ phase }),

  setCountdown: (ms) => set({ countdownMs: ms }),

  startReady: () => {
    set({
      phase: "ready",
      _readyTimestamp: performance.now(),
      saleStartAt: new Date().toISOString(),
      countdownMs: 0,
    });
  },

  recordReaction: () => {
    const ts = get()._readyTimestamp;
    const reactionMs = ts ? performance.now() - ts : 0;
    set({ reactionMs, grabAt: new Date().toISOString() });
    return reactionMs;
  },

  setGrabResult: (success, message) => {
    set({
      phase: success ? "success" : "failed",
      grabResultMessage: message,
    });
  },

  setPaymentMethod: (method) => set({ paymentMethod: method, phase: "paying" }),

  reset: () =>
    set({
      phase: "idle",
      countdownMs: 0,
      reactionMs: 0,
      grabResultMessage: "",
      paymentMethod: null,
      saleStartAt: null,
      grabAt: null,
      _readyTimestamp: null,
    }),
}));
