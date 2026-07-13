import { create } from "zustand";
import type { Order, GrabRecord, Stats } from "@/types";
import { STORAGE_KEYS, loadFromStorage, saveToStorage, genId, genOrderNo } from "@/utils/storage";

interface OrderState {
  orders: Order[];
  grabRecords: GrabRecord[];
  // 操作
  addOrder: (order: Order) => void;
  addGrabRecord: (record: GrabRecord) => void;
  updateOrderStatus: (orderId: string, status: Order["status"], payment?: Order["payment"]) => void;
  getOrderById: (id: string) => Order | undefined;
  getStats: () => Stats;
  clearAll: () => void;
}

const initialOrders = loadFromStorage<Order[]>(STORAGE_KEYS.ORDERS, []);
const initialRecords = loadFromStorage<GrabRecord[]>(STORAGE_KEYS.GRAB_RECORDS, []);

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: initialOrders,
  grabRecords: initialRecords,

  addOrder: (order) => {
    const orders = [order, ...get().orders];
    saveToStorage(STORAGE_KEYS.ORDERS, orders);
    set({ orders });
  },

  addGrabRecord: (record) => {
    const grabRecords = [record, ...get().grabRecords].slice(0, 200);
    saveToStorage(STORAGE_KEYS.GRAB_RECORDS, grabRecords);
    set({ grabRecords });
  },

  updateOrderStatus: (orderId, status, payment) => {
    const orders = get().orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          status,
          payment: payment ?? o.payment,
          paidAt: status === "paid" ? new Date().toISOString() : o.paidAt,
        };
      }
      return o;
    });
    saveToStorage(STORAGE_KEYS.ORDERS, orders);
    set({ orders });
  },

  getOrderById: (id) => get().orders.find((o) => o.id === id),

  getStats: () => {
    const records = get().grabRecords;
    const successRecords = records.filter((r) => r.success);
    const reactionTimes = successRecords.map((r) => r.reactionMs);
    return {
      totalGrabs: records.length,
      successCount: successRecords.length,
      failCount: records.length - successRecords.length,
      fastestMs: reactionTimes.length ? Math.min(...reactionTimes) : 0,
      slowestMs: reactionTimes.length ? Math.max(...reactionTimes) : 0,
      avgMs: reactionTimes.length
        ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
        : 0,
    };
  },

  clearAll: () => {
    saveToStorage(STORAGE_KEYS.ORDERS, []);
    saveToStorage(STORAGE_KEYS.GRAB_RECORDS, []);
    set({ orders: [], grabRecords: [] });
  },
}));

// 创建订单的工厂函数
export function createOrder(params: {
  showId: string;
  showTitle: string;
  showArtist: string;
  poster: string;
  sessionLabel: string;
  sessionId: string;
  tierId: string;
  tierName: string;
  tierPrice: number;
  quantity: number;
  reactionMs: number;
  saleStartAt?: string | null;
  grabAt?: string | null;
}): Order {
  const now = new Date().toISOString();
  return {
    id: genOrderNo(),
    showId: params.showId,
    showTitle: params.showTitle,
    showArtist: params.showArtist,
    poster: params.poster,
    sessionId: params.sessionId,
    sessionLabel: params.sessionLabel,
    tierId: params.tierId,
    tierName: params.tierName,
    tierPrice: params.tierPrice,
    quantity: params.quantity,
    totalAmount: params.tierPrice * params.quantity,
    reactionMs: params.reactionMs,
    status: "pending_payment",
    createdAt: now,
    saleStartAt: params.saleStartAt ?? undefined,
    grabAt: params.grabAt ?? undefined,
  };
}

export function createGrabRecord(params: {
  showId: string;
  showTitle: string;
  reactionMs: number;
  success: boolean;
}): GrabRecord {
  return {
    id: genId("gr_"),
    showId: params.showId,
    showTitle: params.showTitle,
    reactionMs: params.reactionMs,
    success: params.success,
    createdAt: new Date().toISOString(),
  };
}
