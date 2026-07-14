import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronLeft, X, TrendingUp, MapPin, Clock } from "lucide-react";
import Layout from "@/components/Layout";
import { ShowPoster } from "@/components/ShowPoster";
import { mockShows } from "@/data/mockShows";
import { cn } from "@/lib/utils";

const HOT_SEARCHES = ["周杰伦", "张杰", "邓紫棋", "周深", "五月天", "林俊杰", "鸟巢", "深圳"];

export default function SearchPage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [history, setHistory] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("search_history") ?? "[]");
    } catch {
      return [];
    }
  });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // 实时搜索结果
  const results = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return [];
    return mockShows.filter((s) => {
      return (
        s.title.toLowerCase().includes(kw) ||
        s.artist.toLowerCase().includes(kw) ||
        s.venue.toLowerCase().includes(kw) ||
        s.city.toLowerCase().includes(kw) ||
        s.category.toLowerCase().includes(kw) ||
        s.tags.some((t) => t.toLowerCase().includes(kw))
      );
    });
  }, [keyword]);

  const saveHistory = (kw: string) => {
    const trimmed = kw.trim();
    if (!trimmed) return;
    const next = [trimmed, ...history.filter((h) => h !== trimmed)].slice(0, 8);
    setHistory(next);
    localStorage.setItem("search_history", JSON.stringify(next));
  };

  const handleSearch = (kw: string) => {
    setKeyword(kw);
    saveHistory(kw);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("search_history");
  };

  const showEmpty = keyword.trim() !== "" && results.length === 0;

  return (
    <Layout showNav={false}>
      {/* 搜索头部 */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-white border-b border-[#E4E4E6]">
        <button
          onClick={() => navigate("/")}
          className="w-8 h-8 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
        >
          <ChevronLeft size={20} className="text-ink-900" />
        </button>
        <div className="flex-1 flex items-center gap-2 h-9 px-3 rounded-lg bg-[#F2F3F5]">
          <Search size={15} className="text-ink-400 shrink-0" />
          <input
            ref={inputRef}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && saveHistory(keyword)}
            placeholder="搜索演出、艺人、场馆"
            className="flex-1 bg-transparent outline-none text-[13px] text-ink-900 placeholder:text-ink-400"
          />
          {keyword && (
            <button onClick={() => setKeyword("")} className="shrink-0">
              <X size={15} className="text-ink-400" />
            </button>
          )}
        </div>
        <button
          onClick={() => handleSearch(keyword)}
          className="shrink-0 text-[14px] font-semibold text-damai active:scale-95 transition-transform"
        >
          搜索
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-stage-900">
        {/* 搜索结果 */}
        {keyword.trim() !== "" ? (
          showEmpty ? (
            <div className="flex flex-col items-center justify-center py-20 px-8">
              <Search size={40} className="text-ink-300 mb-3" />
              <p className="text-sm text-ink-500">未找到「{keyword}」相关演出</p>
              <p className="text-xs text-ink-400 mt-1">试试搜索艺人名或城市</p>
            </div>
          ) : (
            <div className="px-4 pt-3 pb-6">
              <p className="text-[12px] text-ink-400 mb-3">找到 {results.length} 场相关演出</p>
              <div className="space-y-2.5">
                {results.map((show) => (
                  <button
                    key={show.id}
                    onClick={() => navigate(`/show/${show.id}`)}
                    className="w-full text-left bg-white rounded-xl overflow-hidden flex active:scale-[0.99] transition-transform shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                  >
                    <div className="w-[88px] shrink-0 relative">
                      <ShowPoster show={show} className="h-full" rounded={false} />
                    </div>
                    <div className="flex-1 min-w-0 p-3 flex flex-col justify-between">
                      <div>
                        <h3 className="font-semibold text-ink-900 text-[14px] leading-snug line-clamp-2 mb-1.5">
                          {show.title}
                        </h3>
                        <div className="flex items-center gap-1 text-[11px] text-ink-400 mb-1">
                          <Clock size={11} />
                          <span className="truncate">
                            {show.sessions[0].label} {show.sessions[0].time}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-ink-400">
                          <MapPin size={11} />
                          <span className="truncate">{show.venue}</span>
                        </div>
                      </div>
                      <div className="flex items-baseline gap-0.5 mt-2">
                        {(() => {
                          const available = show.sessions[0].tiers.filter((t) => !t.soldOut);
                          const minPrice = available.length
                            ? Math.min(...available.map((t) => t.price))
                            : 0;
                          return (
                            <>
                              <span className="text-[11px] text-damai font-bold">¥</span>
                              <span className="text-[17px] font-bold text-damai font-display leading-none">
                                {minPrice}
                              </span>
                              <span className="text-[10px] text-ink-400 ml-0.5">起</span>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )
        ) : (
          <>
            {/* 搜索历史 */}
            {history.length > 0 && (
              <div className="px-4 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[13px] font-bold text-ink-900">搜索历史</h3>
                  <button onClick={clearHistory} className="text-[11px] text-ink-400 active:scale-95">
                    清除
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {history.map((h) => (
                    <button
                      key={h}
                      onClick={() => handleSearch(h)}
                      className="px-3 py-1.5 rounded-full bg-white text-[12px] text-ink-700 border border-[#E4E4E6] active:scale-95 transition-transform"
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 热门搜索 */}
            <div className="px-4 pt-5">
              <h3 className="text-[13px] font-bold text-ink-900 mb-3 flex items-center gap-1.5">
                <TrendingUp size={14} className="text-damai" />
                热门搜索
              </h3>
              <div className="flex flex-wrap gap-2">
                {HOT_SEARCHES.map((h, idx) => (
                  <button
                    key={h}
                    onClick={() => handleSearch(h)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-[12px] active:scale-95 transition-transform border",
                      idx < 3
                        ? "bg-damai-50 text-damai border-damai/20 font-medium"
                        : "bg-white text-ink-700 border-[#E4E4E6]",
                    )}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            {/* 猜你想看 */}
            <div className="px-4 pt-5 pb-6">
              <h3 className="text-[13px] font-bold text-ink-900 mb-3">猜你想看</h3>
              <div className="grid grid-cols-2 gap-2.5">
                {mockShows.slice(0, 4).map((show) => (
                  <button
                    key={show.id}
                    onClick={() => navigate(`/show/${show.id}`)}
                    className="bg-white rounded-xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] active:scale-[0.98] transition-transform"
                  >
                    <div className="aspect-[4/5] relative">
                      <ShowPoster show={show} className="h-full" rounded={false} />
                    </div>
                    <div className="p-2">
                      <p className="text-[12px] font-semibold text-ink-900 line-clamp-1">{show.title}</p>
                      <p className="text-[10px] text-ink-400 mt-0.5">{show.city} · {show.sessions[0].label}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
