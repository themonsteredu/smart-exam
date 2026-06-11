import React, { useState, useEffect } from "react";
import { AnalysisResult } from "./types";
import { motion, AnimatePresence } from "motion/react";
import UploadZone from "./components/UploadZone";
import HistorySidebar from "./components/HistorySidebar";
import ReportDashboard from "./components/ReportDashboard";
import TutorChat from "./components/TutorChat";
import { SAMPLE_EXAMS } from "./components/SampleExams";
import { 
  FileText, GraduationCap, History, BarChart3, MessageCircle, 
  Settings, CheckCircle2, ChevronRight, BookOpen, AlertCircle, Sparkles, Loader2
} from "lucide-react";

export default function App() {
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [activeResult, setActiveResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [activeTab, setActiveTab] = useState<"report" | "chat">("report");
  const [serverWarning, setServerWarning] = useState<string | undefined>(undefined);

  // Load past history logs on startup
  useEffect(() => {
    const storedHistory = localStorage.getItem("exam_analyzer_history_recs");
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.warn("Failed to parse history from localStorage", e);
      }
    }
  }, []);

  // Update localStorage when history changes
  const saveHistoryToStorage = (newHistory: AnalysisResult[]) => {
    setHistory(newHistory);
    localStorage.setItem("exam_analyzer_history_recs", JSON.stringify(newHistory));
  };

  // Automated loading step interval animations
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev < 3) return prev + 1;
          return prev;
        });
      }, 2500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLoading]);

  const loadingStepsTexts = [
    "시험지 사진 고해상도 정보 스캔 및 텍스트 탐지 중...",
    "필기한 흔적과 모범 문항 정답 대조 체점 중...",
    "학습자 성적 누적 지수 해독 및 핵심 지식맵 검출 중...",
    "취약점 진단 및 2주 단기 극약 성적 상승 보완책 기안 중..."
  ];

  // Primary action trigger: Analyze Image
  const handleAnalyze = async (image: string, fileName: string, isSample: boolean, sampleId?: string) => {
    setIsLoading(true);
    setServerWarning(undefined);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, fileName, isSample, sampleId })
      });

      if (!response.ok) {
        throw new Error("분석 의뢰 도중 응답 에러가 발생했습니다.");
      }

      const data = await response.json();
      
      if (!data.result) {
        throw new Error("분석 도구의 가용 점수가 바르게 처리되지 못했습니다.");
      }

      // Format result
      const parsedResult: AnalysisResult = {
        id: `res-${Date.now()}`,
        createdAt: new Date().toISOString(),
        imageUrl: image,
        fileName: fileName || "분석 시험지",
        ...data.result
      };

      if (data.warning) {
        setServerWarning(data.warning);
      }

      // Add to history list
      const updatedHistory = [parsedResult, ...history];
      saveHistoryToStorage(updatedHistory);
      
      // Focus on new analysis report
      setActiveResult(parsedResult);
      setActiveTab("report");

    } catch (e: any) {
      alert(`⚠️ 오류 발생: ${e.message || "서버 통신 실패"}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    const filtered = history.filter((item) => item.id !== id);
    saveHistoryToStorage(filtered);
    if (activeResult?.id === id) {
      setActiveResult(null);
    }
  };

  const handleSelectHistoryItem = (result: AnalysisResult | null) => {
    setActiveResult(result);
    setActiveTab("report");
    setServerWarning(undefined);
  };

  return (
    <div className="min-h-screen bg-[#f5f0eb] text-[#1a2744] font-sans flex flex-col antialiased selection:bg-[#f97316]/20 selection:text-[#f97316]" id="app-viewport">
      {/* Decorative Warm Accent Header Strip */}
      <div className="h-1 bg-[#f97316]" />

      {/* Primary Top Header Navigation */}
      <header className="bg-white border-b border-[#1a2744]/10 py-5 px-6 sticky top-0 z-40 shadow-2xs" id="main-app-header">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleSelectHistoryItem(null)}>
            <div className="bg-[#1a2744] text-white p-2.5 rounded-xl shadow-xs">
              <GraduationCap className="w-6 h-6 stroke-[2] text-[#f97316]" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight flex items-center space-x-1">
                <span>시험지 분석기</span>
                <span className="text-xs bg-[#f97316]/10 text-[#f97316] font-bold px-2 py-0.5 rounded-md">AI 채점 에디션</span>
              </h1>
              <p className="text-xs text-[#1a2744]/60 font-medium">시험지 사진을 업로드하면 AI가 자동으로 채점하고 분석합니다</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-xs font-bold text-[#1a2744]/60">
            <span className="hidden sm:inline bg-white border border-[#1a2744]/10 py-1.5 px-3 rounded-lg">
              기록 개수: <strong>{history.length}</strong>개
            </span>
          </div>
        </div>
      </header>

      {/* Main Structural Body Grid */}
      <main className="flex-1 py-8 px-4 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6" id="app-content-body">
        
        {/* Left Side: Past Logs Sidebar (Spans 3 cols on Large, full on small) */}
        <div className="lg:col-span-3 lg:h-[calc(100vh-160px)] lg:sticky lg:top-24 Order-2 lg:order-1" id="left-sidebar-container">
          <HistorySidebar
            history={history}
            activeId={activeResult?.id || null}
            onSelect={handleSelectHistoryItem}
            onDelete={handleDeleteHistoryItem}
          />
        </div>

        {/* Right Side: Primary Content Panel (Spans 9 cols on Large, full on small) */}
        <div className="lg:col-span-9 space-y-6 Order-1 lg:order-2" id="right-main-section">
          
          <AnimatePresence mode="wait">
            {isLoading ? (
              /* High-fidelity interactive loading dashboard */
              <motion.div
                key="loading-box"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white border border-[#1a2744]/10 rounded-3xl p-10 flex flex-col items-center justify-center text-center shadow-xs min-h-[460px] space-y-6"
                id="loading-dashboard-pane"
              >
                <div className="relative flex items-center justify-center">
                  {/* Outer spin rings */}
                  <div className="w-24 h-24 rounded-full border-4 border-[#1a2744]/5 border-t-[#f97316] animate-spin" />
                  <div className="absolute w-16 h-16 rounded-full bg-[#1a2744]/5 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#1a2744]" />
                  </div>
                </div>

                <div className="space-y-2 max-w-md">
                  <h3 className="text-lg font-bold text-[#1a2744]">AI 튜너가 시험을 상세 정밀 채점하는 중입니다</h3>
                  <p className="text-xs text-[#1a2744]/50">마크 업로드된 시험 패턴 및 개념 오류 유형을 추출하고 있습니다.</p>
                </div>

                {/* Simulated Step Progress Tracker */}
                <div className="w-full max-w-md bg-[#1a2744]/5 p-5 rounded-2xl border border-[#1a2744]/5" id="loading-steps-checker">
                  <div className="space-y-3">
                    {loadingStepsTexts.map((text, idx) => {
                      const isCompleted = loadingStep > idx;
                      const isCurrent = loadingStep === idx;
                      
                      return (
                        <div key={idx} className="flex items-center space-x-2.5 text-left text-xs transition-opacity duration-300">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0
                            ${isCompleted 
                              ? "bg-emerald-100 text-emerald-800" 
                              : isCurrent 
                                ? "bg-[#f97316] text-white animate-pulse" 
                                : "bg-gray-100 text-gray-400"}`}
                          >
                            {isCompleted ? "✓" : idx + 1}
                          </div>
                          <span className={`font-semibold
                            ${isCompleted 
                              ? "text-emerald-700 font-medium line-through opacity-60" 
                              : isCurrent 
                                ? "text-[#f97316]" 
                                : "text-[#1a2744]/40"}`}
                          >
                            {text}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ) : activeResult ? (
              /* Analysis report and tutor chat viewer panel */
              <motion.div
                key="results-pane"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
                id="active-report-viewer"
              >
                {/* Secondary navigation for active analyses */}
                <div className="bg-white border border-[#1a2744]/10 rounded-2xl p-2 flex items-center justify-between shadow-2xs" id="report-secondary-nav">
                  <div className="flex items-center space-x-3 pl-3">
                    <FileText className="w-5 h-5 text-[#f97316]" />
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#1a2744]/40 block">현재 열린 분석지</span>
                      <h3 className="font-extrabold text-[#1a2744] text-xs sm:text-sm truncate max-w-[200px] sm:max-w-xs">{activeResult.fileName}</h3>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5" id="nav-tabs">
                    <button
                      onClick={() => setActiveTab("report")}
                      className={`text-xs font-bold py-2 px-4 rounded-xl transition-all flex items-center space-x-1
                        ${activeTab === "report"
                          ? "bg-[#1a2744] text-white shadow-sm"
                          : "bg-transparent text-[#1a2744] hover:bg-[#1a2744]/5"}`}
                      id="tab-report-btn"
                    >
                      <BarChart3 className="w-4 h-4" />
                      <span>채점 분석 보고서</span>
                    </button>
                    
                    <button
                      onClick={() => setActiveTab("chat")}
                      className={`text-xs font-bold py-2 px-4 rounded-xl transition-all flex items-center space-x-1
                        ${activeTab === "chat"
                          ? "bg-[#1a2744] text-white shadow-sm"
                          : "bg-transparent text-[#1a2744] hover:bg-[#1a2744]/5"}`}
                      id="tab-chat-btn"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>일대일 AI 과외</span>
                    </button>
                  </div>
                </div>

                {/* Display correct section depending on tab state */}
                <AnimatePresence mode="wait">
                  {activeTab === "report" ? (
                    <motion.div
                      key="report-dashboard-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <ReportDashboard
                        result={activeResult}
                        onRestart={() => handleSelectHistoryItem(null)}
                        onOpenChat={() => setActiveTab("chat")}
                        warning={serverWarning}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="tutor-chat-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <TutorChat
                        result={activeResult}
                        onClose={() => setActiveTab("report")}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              /* Start/Welcome state with upload drag zones */
              <motion.div
                key="upload-pane"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
                id="welcome-upload-pane"
              >
                {/* Visual Banner */}
                <div className="bg-[#1a2744] rounded-3xl p-8 text-white relative overflow-hidden shadow-md flex flex-col md:flex-row items-center justify-between" id="marketing-intro-banner">
                  <div className="space-y-3 z-10 text-center md:text-left max-w-lg">
                    <div className="inline-flex items-center space-x-1 text-white bg-white/10 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest text-[#f97316]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>무제한 실시간 분석</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                      나만의 똑똑한 <span className="text-[#f97316]">AI 시험 해설지</span> 만들기
                    </h2>
                    <p className="text-xs sm:text-sm text-white/75 leading-relaxed font-medium">
                      사진만 찍어보내면, 빨간 펜으로 수학 풀이나 어려운 영어 독해 어법 구문을 바로 해결해 줍니다. 
                      단순히 맞거나 틀림을 넘어, 오직 당신만을 위한 학습 전략 로드맵을 선사합니다.
                    </p>
                  </div>
                  <div className="relative mt-6 md:mt-0 max-w-[200px] z-10 opacity-90 hidden md:block">
                    <div className="bg-white/5 border border-white/15 p-4 rounded-2xl backdrop-blur-xs flex flex-col items-center shadow-2xl relative rotate-3">
                      <GraduationCap className="w-12 h-12 text-[#f97316] mb-2 animate-bounce" />
                      <span className="text-[10px] font-extrabold">STUDENT REPORT</span>
                      <span className="text-[20px] font-black text-emerald-400 mt-1">A+ Grade</span>
                    </div>
                  </div>
                  {/* Decorative faint pattern */}
                  <div className="absolute right-0 top-0 translate-y-[-20%] translate-x-[20%] w-96 h-96 bg-[#f97316]/10 rounded-full blur-3xl pointer-events-none" />
                </div>

                <UploadZone
                  onAnalyze={handleAnalyze}
                  isLoading={isLoading}
                />
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </main>

      {/* Clean elegant footer */}
      <footer className="bg-white border-t border-[#1a2744]/10 py-6 px-6 text-center text-xs text-[#1a2744]/40 font-medium" id="app-footer">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>© 2026 시험지 분석기 AI Tutoring, All Rights Reserved.</span>
          <div className="flex space-x-4">
            <span className="hover:text-[#1a2744]/85 transition-colors">이용 약관</span>
            <span>•</span>
            <span className="hover:text-[#1a2744]/85 transition-colors">데이터 개인 정보 정책</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
