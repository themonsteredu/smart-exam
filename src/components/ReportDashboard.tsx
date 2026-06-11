import React, { useState } from "react";
import { AnalysisResult, Problem } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, CheckCircle, XCircle, ChevronDown, ChevronUp, BookOpen, 
  Lightbulb, Sparkles, MessageCircle, RefreshCw, BarChart2, PlusCircle
} from "lucide-react";

interface ReportDashboardProps {
  result: AnalysisResult;
  onRestart: () => void;
  onOpenChat: () => void;
  warning?: string;
}

export default function ReportDashboard({ result, onRestart, onOpenChat, warning }: ReportDashboardProps) {
  const [expandedProblem, setExpandedProblem] = useState<number | null>(null);

  const toggleProblem = (num: number) => {
    if (expandedProblem === num) {
      setExpandedProblem(null);
    } else {
      setExpandedProblem(num);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-600 border-emerald-200 bg-emerald-50";
    if (score >= 75) return "text-blue-600 border-blue-200 bg-blue-50";
    if (score >= 50) return "text-amber-600 border-amber-200 bg-amber-50";
    return "text-red-600 border-red-200 bg-red-50";
  };

  return (
    <div className="space-y-6" id="report-dashboard">
      {/* Warning/Alert if simulated mode */}
      {warning && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-2 text-xs text-amber-800" id="demo-warning-banner">
          <Sparkles className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <span>{warning}</span>
        </div>
      )}

      {/* Main Scorecard Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="bento-summary-grid">
        {/* Circle Score Display */}
        <div className="bg-white border border-[#1a2744]/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-xs" id="score-card">
          <span className="text-xs font-bold text-[#1a2744]/50 uppercase tracking-widest mb-2">종합 평가 점수</span>
          <div className="relative w-32 h-32 flex items-center justify-center mb-2">
            {/* SVG circle track */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="54"
                stroke="#f1f5f9"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="54"
                stroke="#f97316"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 54}
                strokeDashoffset={2 * Math.PI * 54 * (1 - result.score / 100)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-[#1a2744]">{result.score}</span>
              <span className="text-[10px] font-bold text-[#1a2744]/40">/ 100 점</span>
            </div>
          </div>
          <div className="flex items-center space-x-1 mt-1">
            <Trophy className="w-4 h-4 text-[#f97316]" />
            <span className="text-xs font-semibold text-[#1a2744]">
              {result.score >= 90 ? "최우수 영역 도달!" : result.score >= 70 ? "우수한 성적입니다!" : "보완이 필요한 단계"}
            </span>
          </div>
        </div>

        {/* Quantities Banner */}
        <div className="bg-white border border-[#1a2744]/10 rounded-2xl p-6 flex flex-col justify-between shadow-xs" id="quantities-card">
          <div>
            <span className="text-xs font-bold text-[#1a2744]/50 uppercase tracking-widest">문항 채점 집계</span>
            <div className="mt-4 space-y-3.5">
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#1a2744]/70 font-medium">총 분석 문항</span>
                <span className="font-extrabold text-[#1a2744] text-base">{result.totalProblems}문제</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-emerald-600 font-semibold flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4" />
                  <span>맞춘 문제 수</span>
                </span>
                <span className="font-extrabold text-[#1a2744] text-base">{result.correctCount}문제</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-red-500 font-semibold flex items-center space-x-1">
                  <XCircle className="w-4 h-4" />
                  <span>틀린 문제 수</span>
                </span>
                <span className="font-extrabold text-[#1a2744] text-base">{result.totalProblems - result.correctCount}문제</span>
              </div>
            </div>
          </div>
          <div className="pt-3 border-t border-[#1a2744]/5 text-[11px] text-[#1a2744]/50 flex justify-between">
            <span>정답률</span>
            <span className="font-bold text-[#1a2744]">
              {Math.round((result.correctCount / result.totalProblems) * 100)}%
            </span>
          </div>
        </div>

        {/* Action Call for Chat */}
        <div className="bg-[#1a2744] rounded-2xl p-6 text-white flex flex-col justify-between shadow-xs relative overflow-hidden" id="ai-chat-promo-card">
          {/* Subtle background decoration */}
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 opacity-5 pointer-events-none">
            <MessageCircle className="w-48 h-48" />
          </div>
          
          <div>
            <div className="bg-[#f97316] text-white font-extrabold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full w-max mb-3">
              LIVE TUTOR 
            </div>
            <h3 className="font-bold text-base leading-snug">AI 과외 선생님께 밀착지도 받기</h3>
            <p className="text-xs text-white/75 mt-1.5 leading-relaxed">
              틀린 문제의 연계 이론이나, 추가적인 유사 문제를 원하신다면 지금 대화를 시작하세요.
            </p>
          </div>

          <div className="space-y-2 mt-4">
            <button
              onClick={onOpenChat}
              className="w-full bg-white hover:bg-[#f5f0eb] text-[#1a2744] font-bold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center space-x-1.5 shadow-sm transform active:scale-98"
              id="dashboard-open-chat-btn"
            >
              <MessageCircle className="w-4 h-4 text-[#f97316]" />
              <span>AI와 일대일 오답풀이 시작</span>
            </button>
            <button
              onClick={onRestart}
              className="w-full bg-[#1a2744] border border-white/20 hover:border-white/40 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all flex items-center justify-center space-x-1"
              id="dashboard-re-upload-btn"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>다른 시험지 분석하기</span>
            </button>
          </div>
        </div>
      </div>

      {/* Comprehensive Summary Statement */}
      <div className="bg-white border border-[#1a2744]/10 rounded-2xl p-6 shadow-xs space-y-3" id="overall-summary-panel">
        <h3 className="font-bold text-[#1a2744] flex items-center space-x-1.5">
          <BookOpen className="w-5 h-5 text-[#f97316]" />
          <span>AI 튜너의 종합 평가 리포트</span>
        </h3>
        <p className="text-[#1a2744]/80 text-sm leading-relaxed whitespace-pre-wrap">
          {result.overallSummary}
        </p>
      </div>

      {/* Strengths and Weaknesses Bento Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="pros-cons-grid">
        {/* Core Strengths */}
        <div className="bg-emerald-50/50 border border-emerald-600/10 rounded-2xl p-6 space-y-4" id="strengths-panel">
          <h4 className="font-bold text-emerald-800 flex items-center space-x-1.5">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span>이해도가 높은 강점 개념</span>
          </h4>
          <ul className="space-y-2.5">
            {result.strengths.map((str, idx) => (
              <li key={idx} className="flex items-start space-x-2 text-sm text-emerald-900 leading-relaxed font-medium">
                <span className="bg-emerald-600/10 text-emerald-700 w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 font-extrabold mt-0.5">
                  {idx + 1}
                </span>
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Core Weaknesses */}
        <div className="bg-red-50/50 border border-red-500/10 rounded-2xl p-6 space-y-4" id="weaknesses-panel">
          <h4 className="font-bold text-red-800 flex items-center space-x-1.5">
            <XCircle className="w-5 h-5 text-red-500" />
            <span>보충이 절실한 보완 개념</span>
          </h4>
          <ul className="space-y-2.5">
            {result.weaknesses.map((weak, idx) => (
              <li key={idx} className="flex items-start space-x-2 text-sm text-red-900 leading-relaxed font-medium">
                <span className="bg-red-500/10 text-red-600 w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 font-extrabold mt-0.5">
                  {idx + 1}
                </span>
                <span>{weak}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recommended Learning Action Plan */}
      <div className="bg-[#f97316]/5 border border-[#f97316]/20 rounded-2xl p-6 space-y-3" id="recommendation-panel">
        <h3 className="font-bold text-[#f97316] flex items-center space-x-1.5">
          <Lightbulb className="w-5 h-5" />
          <span>향후 2주간 맞춤 추천 학습 솔루션</span>
        </h3>
        <p className="text-[#1a2744]/90 text-sm leading-relaxed whitespace-pre-wrap font-medium">
          {result.recommendation}
        </p>
      </div>

      {/* Detailed Graded Problems List */}
      <div className="space-y-4" id="graded-problems-list-section">
        <h3 className="font-bold text-[#1a2744] text-lg flex items-center space-x-1.5 px-1">
          <BarChart2 className="w-5 h-5 text-[#f97316]" />
          <span>문항별 상세 오답 분석</span>
        </h3>

        <div className="space-y-3" id="problems-collapse-container">
          {result.problems.map((problem) => {
            const isExpanded = expandedProblem === problem.problemNumber;
            return (
              <div
                key={problem.problemNumber}
                className={`bg-white border rounded-xl overflow-hidden transition-all duration-200
                  ${isExpanded ? "border-[#f97316] shadow-sm" : "border-[#1a2744]/10 hover:border-[#1a2744]/20"}`}
                id={`problem-card-${problem.problemNumber}`}
              >
                {/* Header Row (Clickable) */}
                <div
                  onClick={() => toggleProblem(problem.problemNumber)}
                  className="p-4 flex items-center justify-between cursor-pointer select-none"
                  id={`problem-header-${problem.problemNumber}`}
                >
                  <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                    {/* Status Badge */}
                    <div>
                      {problem.isCorrect ? (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-1 rounded-md flex items-center space-x-0.5">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          <span>정답</span>
                        </span>
                      ) : (
                        <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-1 rounded-md flex items-center space-x-0.5">
                          <XCircle className="w-3.5 h-3.5 text-red-500" />
                          <span>오답</span>
                        </span>
                      )}
                    </div>

                    {/* Question summary / Number */}
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-[#1a2744]">
                        문제 {problem.problemNumber}번
                      </h4>
                      <p className="text-xs text-[#1a2744]/60 truncate mt-0.5">
                        {problem.questionText}
                      </p>
                    </div>
                  </div>

                  {/* Right side information */}
                  <div className="flex items-center space-x-3 text-xs">
                    <div className="hidden sm:flex items-center space-x-3 text-[#1a2744]/60 font-medium">
                      <span>학생답: <strong className="text-[#1a2744]">{problem.studentAnswer}</strong></span>
                      <span>•</span>
                      <span>정답: <strong className="text-[#f97316]">{problem.correctAnswer}</strong></span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-[#1a2744]/70" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#1a2744]/70" />
                    )}
                  </div>
                </div>

                {/* Expanded Details section */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      className="overflow-hidden bg-[#fafaf9] border-t border-[#1a2744]/5"
                      id={`problem-body-${problem.problemNumber}`}
                    >
                      <div className="p-4 space-y-4 text-xs sm:text-sm">
                        {/* Summary for small screens */}
                        <div className="sm:hidden grid grid-cols-2 gap-2 pb-3.5 border-b border-[#1a2744]/5">
                          <div className="bg-white p-2 border border-[#1a2744]/10 rounded-lg text-center">
                            <span className="block text-[10px] text-[#1a2744]/50 font-bold">학생이 표기한 답</span>
                            <span className="font-extrabold text-[#1a2744] text-[13px]">{problem.studentAnswer}</span>
                          </div>
                          <div className="bg-white p-2 border border-[#1a2744]/10 rounded-lg text-center">
                            <span className="block text-[10px] text-[#1a2744]/50 font-bold">실제 정답</span>
                            <span className="font-extrabold text-[#f97316] text-[13px]">{problem.correctAnswer}</span>
                          </div>
                        </div>

                        {/* Concept Tested */}
                        <div>
                          <span className="font-extrabold text-[#1a2744] text-xs uppercase tracking-wide block mb-1">출제 문제 의도 & 개념</span>
                          <span className="text-[#1a2744]/80 leading-relaxed font-semibold">{problem.questionText}</span>
                        </div>

                        {/* Step-by-step resolution explanation */}
                        <div>
                          <span className="font-extrabold text-[#1a2744] text-xs uppercase tracking-wide block mb-1 flex items-center space-x-1">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            <span>AI 튜너 친절 해설 & 보완책</span>
                          </span>
                          <div className="bg-white/80 border border-[#1a2744]/5 rounded-xl p-3 text-[#1a2744]/80 leading-relaxed whitespace-pre-wrap font-medium shadow-2xs">
                            {problem.explanation}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
