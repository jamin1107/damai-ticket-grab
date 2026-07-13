import { useEffect, useRef, useState, useCallback } from "react";

interface CountdownOptions {
  /** 倒计时总秒数 */
  seconds: number;
  /** 倒计时归零回调 */
  onEnd: () => void;
  /** 是否激活 */
  active: boolean;
}

interface CountdownState {
  /** 剩余毫秒 */
  remainingMs: number;
  /** 是否在最后 3 秒（高精度） */
  isCritical: boolean;
  /** 倒计时是否结束 */
  isEnded: boolean;
  /** 重新开始 */
  restart: () => void;
}

/**
 * 倒计时引擎 hook
 * - 正常阶段每 100ms 更新
 * - 最后 3 秒切换为高精度（每 16ms 更新，显示毫秒）
 */
export function useCountdown({ seconds, onEnd, active }: CountdownOptions): CountdownState {
  const targetRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const endedRef = useRef(false);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  const [remainingMs, setRemainingMs] = useState(seconds * 1000);
  const [isEnded, setIsEnded] = useState(false);

  const tick = useCallback(() => {
    const now = performance.now();
    const remaining = targetRef.current - now;
    if (remaining <= 0) {
      setRemainingMs(0);
      if (!endedRef.current) {
        endedRef.current = true;
        setIsEnded(true);
        onEndRef.current();
      }
      return;
    }
    setRemainingMs(remaining);
    // 最后3秒高精度刷新，否则每100ms
    const interval = remaining <= 3000 ? 16 : 100;
    rafRef.current = window.setTimeout(tick, interval);
  }, []);

  const start = useCallback(() => {
    endedRef.current = false;
    setIsEnded(false);
    targetRef.current = performance.now() + seconds * 1000;
    setRemainingMs(seconds * 1000);
    rafRef.current = window.setTimeout(tick, 50);
  }, [seconds, tick]);

  const restart = useCallback(() => {
    if (rafRef.current) clearTimeout(rafRef.current);
    start();
  }, [start]);

  useEffect(() => {
    if (active) {
      start();
    }
    return () => {
      if (rafRef.current) clearTimeout(rafRef.current);
    };
  }, [active, start]);

  const isCritical = remainingMs <= 3000 && remainingMs > 0;

  return { remainingMs, isCritical, isEnded, restart };
}
