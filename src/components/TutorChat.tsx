import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, AnalysisResult } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Send, Sparkles, MessageCircle, ArrowLeft, Loader2, Bot, User } from "lucide-react";

interface TutorChatProps {
  result: AnalysisResult;
  onClose: () => void;
}

export default function TutorChat({ result, onClose }: TutorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with a welcome message from the tutor
  useEffect(() => {
    setMessages([
      {
        id: "welc-1",
        sender: "assistant",
        text: `안녕하세요! 🎓 저는 AI 채점 튜너입니다. 
당신의 시험지(${result.fileName || "분석 시험지"}) 점수는 **${result.score}점**입니다. 

문항 중 오답이나 헷갈리는 특정 개념을 물어보시면 맞춤 과외식으로 명쾌하게 구조화해서 설명해 드릴게요. 

아래 질문 추천 버튼을 누르거나 자유롭게 말해 보세요!`,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" })
      }
    ]);
  }, [result]);

  // Scroll to bottom on updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          context: result
        })
      });

      if (!response.ok) {
        throw new Error("서버와의 통신이 원활하지 않습니다.");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: "assistant",
        text: data.text || "죄송합니다. 이해를 돕기 위한 답변을 생성하지 못했습니다. 다시 시도해 주세요.",
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (e: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: "assistant",
        text: `⚠️ 오류가 발생했습니다: ${e.message}. 현재 분석된 내용에 관해 궁금하신 점은 점검을 마친 후 다시 질문해 주세요.`,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const presetQuestions = [
    { label: "❌ 오답 문항 집중 풀이해 줘", query: "오답 문항의 오답 원인과 핵심을 쉽게 설명해 줘." },
    { label: "💡 단기 성적 상승 전략 요약해 줘", query: "내 보완해야 할 점(약점)을 해결하기 위한 단기 성적 상승 공부법 계획을 제안해 줘." },
    { label: "📝 오답과 비슷한 유사 문제 추천해 줘", query: "틀린 문항을 철저히 다질 수 있는 유사 연습 질문(혹은 변형 문제)을 제시해 줘." }
  ];

  return (
    <div className="flex flex-col h-[520px] bg-white border border-[#1a2744]/10 rounded-2xl shadow-sm overflow-hidden" id="tutor-chatbox">
      {/* Top Banner Header */}
      <div className="bg-[#1a2744] text-white py-3 px-4 flex items-center justify-between" id="chat-header">
        <div className="flex items-center space-x-2">
          <Bot className="w-5 h-5 text-[#f97316]" />
          <div>
            <h3 className="font-bold text-xs sm:text-sm">밀착형 AI 개인 과외 선생님</h3>
            <span className="text-[10px] text-white/60">오답 질의응답 및 개념 족집게 특강</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="bg-white/10 hover:bg-white/20 hover:text-white text-white/80 border-0 outline-0 py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer flex items-center space-x-1"
          id="close-chat-btn"
        >
          <ArrowLeft className="w-3 h-3" />
          <span>목록으로</span>
        </button>
      </div>

      {/* Message Container Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f5f0eb]/20 custom-scrollbar" id="chat-messages-scroll-area">
        <AnimatePresence initial={false}>
          {messages.map((m) => {
            const isTutor = m.sender === "assistant";
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex space-x-2.5 max-w-[85%] ${isTutor ? "mr-auto" : "ml-auto flex-row-reverse space-x-reverse"}`}
                id={`chat-msg-row-${m.id}`}
              >
                {/* Avatar Icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                  ${isTutor ? "bg-[#1a2744] text-white" : "bg-[#f97316] text-white"}`}
                >
                  {isTutor ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Bubble */}
                <div className="space-y-1">
                  <div className={`p-3 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap
                    ${isTutor 
                      ? "bg-white text-[#1a2744] border border-[#1a2744]/10 rounded-tl-none font-medium" 
                      : "bg-[#f97316] text-white rounded-tr-none font-bold shadow-xs"}`}
                  >
                    {m.text}
                  </div>
                  <span className={`block text-[9px] text-[#1a2744]/40 ${isTutor ? "text-left" : "text-right"}`}>
                    {m.timestamp}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex space-x-2.5 mr-auto max-w-[80%] items-center" id="chat-loading-row">
            <div className="w-8 h-8 rounded-full bg-[#1a2744] text-white flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white text-[#1a2744] border border-[#1a2744]/10 p-3.5 rounded-2xl rounded-tl-none flex items-center space-x-2 text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-[#f97316]" />
              <span>선생님이 해답을 정리 중입니다...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Preset Recommendations Footer */}
      <div className="p-2 border-t border-b border-[#1a2744]/5 bg-white/70 overflow-x-auto whitespace-nowrap space-x-1.5 scrollbar-none flex scroll-smooth" id="presets-scroller">
        {presetQuestions.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(p.query)}
            disabled={isLoading}
            className="flex-shrink-0 bg-[#1a2744]/5 text-[#1a2744] hover:bg-[#1a2744]/10 hover:text-[#f97316] disabled:opacity-50 text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full border border-transparent hover:border-[#1a2744]/15 transition-all outline-0 cursor-pointer"
            id={`preset-chat-btn-${idx}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input Message Panel */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="p-3 bg-white flex items-center space-x-2"
        id="tutor-chat-form"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="질문하고 싶은 개념이나 추가 문제를 적어보세요..."
          className="flex-1 border border-[#1a2744]/20 focus:border-[#f97316] rounded-xl py-2.5 px-4 text-xs sm:text-sm focus:outline-none transition-all placeholder:text-[#1a2744]/40 font-medium"
          disabled={isLoading}
          id="chat-text-input"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-[#f97316] hover:bg-[#ea580c] disabled:bg-[#f97316]/40 text-white p-2.5 rounded-xl transition-all flex items-center justify-center transform active:scale-95 disabled:pointer-events-none"
          title="보내기"
          id="chat-send-submit-btn"
        >
          <Send className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
        </button>
      </form>
    </div>
  );
}
