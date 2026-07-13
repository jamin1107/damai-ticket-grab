import type { Show } from "@/types";

// Vite base 路径，适配 GitHub Pages 子路径部署
const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

// 模拟演出数据 - 使用渐变色作为海报背景，更稳定且风格统一
export const mockShows: Show[] = [
  {
    id: "show-001",
    title: "周杰伦 嘉年华世界巡回演唱会",
    artist: "周杰伦",
    poster: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
    venue: "国家体育场·鸟巢",
    city: "北京",
    category: "演唱会",
    tags: ["热门", "即将开抢", "超级VIP"],
    countdownSeconds: 10,
    sessions: [
      {
        id: "s1-1",
        showId: "show-001",
        date: "2026-07-20",
        time: "19:30",
        label: "07-20 周一",
        tiers: [
          { id: "t1-1", sessionId: "s1-1", name: "VIP内场前区", price: 2080, stock: 50, soldOut: false, color: "#FFD66E" },
          { id: "t1-2", sessionId: "s1-1", name: "VIP内场后区", price: 1680, stock: 80, soldOut: false, color: "#FF9F45" },
          { id: "t1-3", sessionId: "s1-1", name: "看台A区", price: 980, stock: 200, soldOut: false, color: "#5B9DFF" },
          { id: "t1-4", sessionId: "s1-1", name: "看台B区", price: 580, stock: 300, soldOut: false, color: "#7DD3FC" },
          { id: "t1-5", sessionId: "s1-1", name: "山顶区", price: 380, stock: 0, soldOut: true, color: "#94A3B8" },
        ],
      },
      {
        id: "s1-2",
        showId: "show-001",
        date: "2026-07-21",
        time: "19:30",
        label: "07-21 周二",
        tiers: [
          { id: "t2-1", sessionId: "s1-2", name: "VIP内场前区", price: 2080, stock: 50, soldOut: false, color: "#FFD66E" },
          { id: "t2-2", sessionId: "s1-2", name: "VIP内场后区", price: 1680, stock: 80, soldOut: false, color: "#FF9F45" },
          { id: "t2-3", sessionId: "s1-2", name: "看台A区", price: 980, stock: 200, soldOut: false, color: "#5B9DFF" },
          { id: "t2-4", sessionId: "s1-2", name: "看台B区", price: 580, stock: 300, soldOut: false, color: "#7DD3FC" },
        ],
      },
    ],
  },
  {
    id: "show-002",
    title: "五月天 回到那一天巡回演唱会",
    artist: "五月天",
    poster: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
    venue: "上海体育场",
    city: "上海",
    category: "演唱会",
    tags: ["热门", "连开3场"],
    countdownSeconds: 8,
    sessions: [
      {
        id: "s2-1",
        showId: "show-002",
        date: "2026-08-15",
        time: "19:30",
        label: "08-15 周五",
        tiers: [
          { id: "t3-1", sessionId: "s2-1", name: "摇滚区站票", price: 1580, stock: 100, soldOut: false, color: "#FFD66E" },
          { id: "t3-2", sessionId: "s2-1", name: "特A区", price: 1280, stock: 150, soldOut: false, color: "#FF9F45" },
          { id: "t3-3", sessionId: "s2-1", name: "A区", price: 880, stock: 250, soldOut: false, color: "#5B9DFF" },
          { id: "t3-4", sessionId: "s2-1", name: "B区", price: 480, stock: 400, soldOut: false, color: "#7DD3FC" },
        ],
      },
    ],
  },
  {
    id: "show-003",
    title: "薛之谦 天外来物巡回演唱会",
    artist: "薛之谦",
    poster: "linear-gradient(135deg, #ee0979 0%, #ff6a00 100%)",
    venue: "深圳大运中心体育馆",
    city: "深圳",
    category: "演唱会",
    tags: ["即将开抢"],
    countdownSeconds: 6,
    sessions: [
      {
        id: "s3-1",
        showId: "show-003",
        date: "2026-09-01",
        time: "19:30",
        label: "09-01 周一",
        tiers: [
          { id: "t4-1", sessionId: "s3-1", name: "内场VIP", price: 1880, stock: 60, soldOut: false, color: "#FFD66E" },
          { id: "t4-2", sessionId: "s3-1", name: "内场A", price: 1280, stock: 100, soldOut: false, color: "#FF9F45" },
          { id: "t4-3", sessionId: "s3-1", name: "看台东", price: 780, stock: 200, soldOut: false, color: "#5B9DFF" },
          { id: "t4-4", sessionId: "s3-1", name: "看台西", price: 480, stock: 300, soldOut: false, color: "#7DD3FC" },
        ],
      },
    ],
  },
  {
    id: "show-004",
    title: "林俊杰 JJ20 FINAL LAP世界巡演",
    artist: "林俊杰",
    poster: "linear-gradient(135deg, #41295a 0%, #2F0743 100%)",
    venue: "广州天河体育中心",
    city: "广州",
    category: "演唱会",
    tags: ["热门", "终极站"],
    countdownSeconds: 12,
    sessions: [
      {
        id: "s4-1",
        showId: "show-004",
        date: "2026-08-30",
        time: "19:30",
        label: "08-30 周六",
        tiers: [
          { id: "t5-1", sessionId: "s4-1", name: "VVIP", price: 2580, stock: 40, soldOut: false, color: "#FFD66E" },
          { id: "t5-2", sessionId: "s4-1", name: "VIP", price: 1880, stock: 80, soldOut: false, color: "#FF9F45" },
          { id: "t5-3", sessionId: "s4-1", name: "A区", price: 1080, stock: 200, soldOut: false, color: "#5B9DFF" },
          { id: "t5-4", sessionId: "s4-1", name: "B区", price: 680, stock: 350, soldOut: false, color: "#7DD3FC" },
        ],
      },
    ],
  },
  {
    id: "show-005",
    title: "JONY J 2026本命巡演",
    artist: "Jony J",
    poster: "linear-gradient(135deg, #0a0a1a 0%, #1e1b4b 100%)",
    listImage: `${IMG_BASE}jony1.jpg`,
    bannerImage: `${IMG_BASE}jony.jpg`,
    venue: "Ovogo旺来现场（厦门华美空间店）",
    city: "厦门",
    category: "演唱会",
    tags: ["热门", "本命巡演", "即将开抢"],
    countdownSeconds: 7,
    sessions: [
      {
        id: "s5-1",
        showId: "show-005",
        date: "2026-09-30",
        time: "20:00",
        label: "09-30 周三",
        tiers: [
          { id: "t6-1", sessionId: "s5-1", name: "全价票", price: 400, stock: 200, soldOut: false, color: "#ec4899" },
        ],
      },
    ],
  },
];

export function getShowById(id: string): Show | undefined {
  return mockShows.find((s) => s.id === id);
}
