import React, { useState, useRef } from "react";
import { SAMPLE_EXAMS, SampleExam } from "./SampleExams";
import { motion, AnimatePresence } from "motion/react";
import { Upload, FileText, CheckCircle2, AlertCircle, ArrowRight, Loader2 } from "lucide-react";

interface UploadZoneProps {
  onAnalyze: (image: string, fileName: string, isSample: boolean, sampleId?: string) => void;
  isLoading: boolean;
}

export default function UploadZone({ onAnalyze, isLoading }: UploadZoneProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [isSample, setIsSample] = useState<boolean>(false);
  const [sampleId, setSampleId] = useState<string>("");
  
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSelectedImage(event.target.result as string);
          setFileName(file.name);
          setIsSample(false);
          setSampleId("");
        }
      };
      reader.readAsDataURL(file);
    } else {
      alert("이미지 파일(.png, .jpg, .jpeg)만 업로드할 수 있습니다.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleSelectSample = (sample: SampleExam) => {
    // Generate inline svg data URL so the renderer can show it
    const svgBase64 = btoa(unescape(encodeURIComponent(sample.previewSvg.trim())));
    const dataUrl = `data:image/svg+xml;base64,${svgBase64}`;
    
    setSelectedImage(dataUrl);
    setFileName(sample.title);
    setIsSample(true);
    setSampleId(sample.id);
  };

  const triggerFileSearch = () => {
    fileInputRef.current?.click();
  };

  const handleStartAnalysis = () => {
    if (!selectedImage) return;
    onAnalyze(selectedImage, fileName || "시험지.jpg", isSample, sampleId);
  };

  return (
    <div className="space-y-6" id="upload-zone-container">
      {/* File Upload Area */}
      <div
        className={`relative overflow-hidden border-2 border-dashed rounded-2xl p-8 transition-all flex flex-col items-center justify-center min-h-[300px] cursor-pointer bg-white/70 backdrop-blur-xs shadow-sm
          ${dragActive ? "border-[#f97316] bg-[#f97316]/5 scale-[0.01]" : "border-[#1a2744]/20 hover:border-[#1a2744]/40"}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileSearch}
        id="drag-drop-area"
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleChange}
          disabled={isLoading}
        />

        <AnimatePresence mode="wait">
          {selectedImage ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full flex flex-col items-center space-y-4"
              onClick={(e) => e.stopPropagation()} // Prevent refiring input trigger
              id="selected-preview-box"
            >
              <div className="relative max-w-xs h-48 border border-gray-200 rounded-lg overflow-hidden shadow-inner bg-slate-50 flex items-center justify-center">
                {isSample ? (
                  // Render direct SVG preview
                  <div 
                    className="w-full h-full p-2 scale-90"
                    dangerouslySetInnerHTML={{ __html: SAMPLE_EXAMS.find(s => s.id === sampleId)?.previewSvg || "" }}
                  />
                ) : (
                  <img
                    src={selectedImage}
                    alt="시험지 미리보기"
                    className="max-h-full object-contain"
                  />
                )}
                
                <button
                  onClick={() => {
                    setSelectedImage(null);
                    setFileName("");
                    setIsSample(false);
                    setSampleId("");
                  }}
                  className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors text-xs font-semibold"
                  title="삭제"
                >
                  변경
                </button>
              </div>
              <div className="flex items-center space-x-2 text-[#1a2744]">
                <FileText className="w-5 h-5 text-[#f97316]" />
                <span className="font-semibold text-sm max-w-[240px] truncate">{fileName}</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center space-y-4 flex flex-col items-center"
              id="empty-state-upload"
            >
              <div className="p-4 bg-[#f97316]/10 rounded-full text-[#f97316]">
                <Upload className="w-10 h-10 stroke-[2]" />
              </div>
              <div className="space-y-1">
                <p className="text-[#1a2744] font-bold text-lg">시험지 사진을 여기에 놓거나 클릭하세요</p>
                <p className="text-[#1a2744]/60 text-xs">PNG, JPG, JPEG 형식의 이미지 파일 지원</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Control Buttons */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex justify-center"
            id="action-button-panel"
          >
            <button
              onClick={handleStartAnalysis}
              disabled={isLoading}
              className="w-full sm:w-80 flex items-center justify-center space-x-2 bg-[#f97316] hover:bg-[#ea580c] disabled:bg-[#f97316]/50 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-md hover:shadow-lg text-lg transform active:scale-95 disabled:pointer-events-none"
              id="start-analysis-btn"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin text-white" />
                  <span>시험지 정밀 분석 중...</span>
                </>
              ) : (
                <>
                  <span>분석 시작</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sample Selection Options */}
      <div className="space-y-4 bg-white/40 p-5 rounded-2xl border border-[#1a2744]/5" id="presets-container">
        <h3 className="text-sm font-bold text-[#1a2744]/70 flex items-center space-x-1.5 px-1">
          <CheckCircle2 className="w-4 h-4 text-[#f97316]" />
          <span>준비된 샘플 시험지로 빠르게 테스트해 보세요</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="sample-item-grid">
          {SAMPLE_EXAMS.map((sample) => (
            <motion.div
              key={sample.id}
              whileHover={{ scale: 1.01, y: -2 }}
              onClick={() => handleSelectSample(sample)}
              className={`p-4 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between h-full bg-white relative overflow-hidden group
                ${sampleId === sample.id ? "border-[#f97316] bg-[#f97316]/5 ring-1 ring-[#f97316]" : "border-[#1a2744]/10 hover:border-[#1a2744]/30"}`}
              id={`sample-card-${sample.id}`}
            >
              {sampleId === sample.id && (
                <div className="absolute top-0 right-0 bg-[#f97316] text-white px-2.5 py-0.5 text-[10px] rounded-bl-lg font-bold">
                  선택됨
                </div>
              )}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-[#f97316] tracking-wider uppercase">
                  {sample.subject === "math" ? "수학" : "영어 어휘/독해"}
                </div>
                <h4 className="font-bold text-[#1a2744] text-sm group-hover:text-[#f97316] transition-colors">{sample.title}</h4>
                <p className="text-xs text-[#1a2744]/60 line-clamp-2 leading-relaxed">{sample.description}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#1a2744]/5 flex items-center justify-between text-[11px] text-[#1a2744]/50">
                <span>총 과제수: {sample.questionsCount}문제</span>
                <span className="text-[#f97316] font-medium group-hover:underline flex items-center">
                  시작하기 →
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
