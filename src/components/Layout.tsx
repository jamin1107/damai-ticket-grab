import { useNavigate, useLocation } from "react-router-dom";
import { Ticket, ClipboardList, BarChart3, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
  showNav?: boolean;
}

// 底部导航栏
function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { path: "/", label: "首页", icon: Home },
    { path: "/orders", label: "订单", icon: ClipboardList },
    { path: "/stats", label: "手速", icon: BarChart3 },
  ];

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[420px] z-40">
      <div
        className="glass-card border-t border-white/10 flex items-center justify-around px-2"
        style={{ paddingBottom: "var(--safe-bottom)" }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.path);
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 px-4 transition-all duration-200",
                active ? "text-damai" : "text-stage-400",
              )}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 2} />
              <span className={cn("text-[10px] font-medium", active && "font-bold")}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// 手机壳布局
export default function Layout({ children, showNav = true }: LayoutProps) {
  return (
    <div className="min-h-screen w-full flex justify-center stage-glow">
      {/* 装饰性背景光斑 */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full bg-damai/5 blur-[80px]" />
        <div className="absolute bottom-[10%] right-[-10%] w-[300px] h-[300px] rounded-full bg-gold/5 blur-[80px]" />
      </div>

      <div
        className={cn(
          "relative w-full max-w-[420px] min-h-screen bg-stage-900 noise-overlay",
          "phone-shell flex flex-col",
        )}
      >
        {/* 顶部状态栏装饰 */}
        <div className="flex items-center justify-between px-5 pt-3 pb-1 text-[11px] text-white/40 font-mono">
          <span>9:41</span>
          <div className="flex items-center gap-1">
            <span>●●●</span>
            <span>5G</span>
            <span className="ml-1">100%</span>
          </div>
        </div>

        {/* 内容区 */}
        <div className={cn("flex-1 flex flex-col", showNav && "pb-20")}>{children}</div>

        {showNav && <BottomNav />}
      </div>
    </div>
  );
}

// 通用页面头部
export function PageHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-30 glass-card border-b border-white/5 px-4 py-3 flex items-center gap-3">
      {onBack !== undefined && (
        <button
          onClick={onBack || (() => navigate(-1))}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 active:scale-90 transition-transform"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h1 className="text-base font-bold text-white truncate flex items-center gap-2">
          <Ticket size={16} className="text-damai" />
          {title}
        </h1>
        {subtitle && <p className="text-[11px] text-white/40 truncate">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}
