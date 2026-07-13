// 大麦抢票模拟器 - 类型定义

// 演出
export interface Show {
  id: string;
  title: string;
  artist: string;
  poster: string;
  /** 列表页海报图片路径（可选，不填则用 SVG 海报） */
  listImage?: string;
  /** 详情页横幅图片路径（可选，不填则用 SVG 海报） */
  bannerImage?: string;
  venue: string;
  city: string;
  category: string;
  tags: string[];
  sessions: Session[];
  /** 抢票训练倒计时秒数 */
  countdownSeconds: number;
}

// 场次
export interface Session {
  id: string;
  showId: string;
  date: string;
  time: string;
  label: string;
  tiers: TicketTier[];
}

// 票档
export interface TicketTier {
  id: string;
  sessionId: string;
  name: string;
  price: number;
  stock: number;
  soldOut: boolean;
  color: string;
}

// 订单状态
export type OrderStatus = "pending_payment" | "paid" | "cancelled" | "expired";

// 支付方式
export type PaymentMethod = "alipay" | "wechat";

// 支付信息
export interface Payment {
  method: PaymentMethod;
  amount: number;
  paidAt: string; // ISO 时间字符串
}

// 订单
export interface Order {
  id: string;
  showId: string;
  showTitle: string;
  showArtist: string;
  poster: string;
  sessionId: string;
  sessionLabel: string;
  tierId: string;
  tierName: string;
  tierPrice: number;
  quantity: number;
  totalAmount: number;
  reactionMs: number;
  status: OrderStatus;
  payment?: Payment;
  createdAt: string; // ISO 时间字符串
  paidAt?: string;
  /** 抢票时间（点击抢票时刻） */
  grabAt?: string;
}

// 抢票记录
export interface GrabRecord {
  id: string;
  showId: string;
  showTitle: string;
  reactionMs: number;
  success: boolean;
  createdAt: string;
}

// 实名观演人
export interface Attendee {
  id: string;
  name: string;
  idCard: string; // 脱敏身份证号
}

// 统计数据
export interface Stats {
  totalGrabs: number;
  successCount: number;
  failCount: number;
  fastestMs: number;
  slowestMs: number;
  avgMs: number;
}
