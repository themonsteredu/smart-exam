import React from "react";
import { AnalysisResult } from "../types";
import { motion } from "motion/react";
import { PlusCircle, History, BookOpen, Trash2, Calendar } from "lucide-react";

interface HistorySidebarProps {
  history: AnalysisResult[];
  activeId: string | null;
  onSelect: (result: AnalysisResult | null) => void;
  onDelete: (id: string) => void;
}

export default function HistorySidebar({ history, activeId, onSelect, onDelete }: HistorySidebarProps) {
  return (
    <div className="flex flex-col h-full bg-white border border-[#1a2744]/10 rounded-2xl p-4 shadow-xs" id="history-sidebar">
      {/* Header Button: New Analysis */}
      <button
        onClick={() => onSelect(null)}
        className={`w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl font-bold transition-all transform active:scale-98
          ${activeId === null 
            ? "bg-[#1a2744] text-white shadow-sm" 
            : "bg-[#1a2744]/5 text-[#1a2744] hover:bg-[#1a2744]/10"}`}
        id="new-analysis-sidebar-btn"
      >
        <PlusCircle className="w-5 h-5 flex-shrink-0" />
        <span className="text-sm">새 시험지 분석</span>
      </button>

      {/* Title */}
      <div className="flex items-center space-x-2 mt-6 mb-3 px-1">
        <History className="w-4 h-4 text-[#1a2744]" />
        <span className="text-xs font-bold text-[#1a2744]/60 uppercase tracking-widest">분석 기록 ({history.length})</span>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar min-h-[160px]" id="history-items-list">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center text-[#1a2744]/40" id="empty-history-text">
            <BookOpen className="w-8 h-8 stroke-[1.5] mb-2 opacity-55" />
            <p className="text-xs">여기에 이전 채점 완료된</p>
            <p className="text-xs">시험지들이 기록됩니다.</p>
          </div>
        ) : (
          history.map((item) => {
            const formattedDate = new Date(item.createdAt).toLocaleDateString("ko-KR", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            });
            const isActive = activeId === item.id;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer group transition-all border
                  ${isActive 
                    ? "bg-[#f97316]/10 border-[#f97316]" 
                    : "bg-transparent border-[#1a2744]/5 hover:bg-[#1a2744]/5 hover:border-[#1a2744]/15"}`}
                onClick={() => onSelect(item)}
                id={`history-item-${item.id}`}
              >
                <div className="flex-1 min-w-0 pr-2">
                  <h4 className="text-xs font-bold text-[#1a2744] truncate">
                    {item.fileName || "시험지 분석"}
                  </h4>
                  <div className="flex items-center space-x-1.5 mt-1 text-[10px] text-[#1a2744]/50">
                    <Calendar className="w-3 h-3 text-[#1a2744]/40" />
                    <span>{formattedDate}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded-md
                    ${item.score >= 80 
                      ? "bg-green-100 text-green-700" 
                      : item.score >= 60 
                        ? "bg-amber-100 text-amber-700" 
                        : "bg-red-100 text-red-700"}`}
                  >
                    {item.score}점
                  </span>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="p-1 text-[#1a2744]/30 hover:text-red-500 rounded-md hover:bg-red-50 transition-colors"
                    title="기록 지우기"
                    id={`delete-btn-${item.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Credit / Helper Info */}
      <div className="mt-4 pt-3 border-t border-[#1a2744]/5 text-[10px] text-[#1a2744]/40 text-center flex flex-col space-y-1">
        <span>AI 기반 최신 실시간 채점 시스템</span>
        <span>모든 기록은 로컬 브라우저에 보관됩니다</span>
      </div>
    </div>
  );
}
