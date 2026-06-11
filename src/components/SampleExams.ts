import { Problem } from "../types";

export interface SampleExam {
  id: string;
  title: string;
  subject: "math" | "english";
  description: string;
  questionsCount: number;
  previewSvg: string; // inline SVG for exam sheet preview
  problems: Problem[];
}

export const SAMPLE_EXAMS: SampleExam[] = [
  {
    id: "math",
    title: "1학년 1학기 지필평가 (수학)",
    subject: "math",
    description: "이차방정식, 함숫값 꼭짓점, 로그 기본 성질, 평행 구하개 등 5문항 수록",
    questionsCount: 5,
    previewSvg: `
      <svg viewBox="0 0 400 500" class="w-full h-full bg-white text-gray-800 p-8 font-sans border border-rose-100 rounded-sm shadow-sm relative">
        <!-- School Banner -->
        <rect x="20" y="20" width="360" height="40" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" rx="4"/>
        <text x="200" y="45" font-size="14" font-weight="bold" fill="#1a2744" text-anchor="middle">2026학년도 제1회 미래고등학교 중간 평가 [수학]</text>
        
        <!-- Student Info -->
        <text x="30" y="85" font-size="10" fill="#64748b">1학년 3반 14번  이름: 김채원</text>
        <line x1="20" y1="95" x2="380" y2="95" stroke="#cbd5e1" stroke-width="1.5"/>
        
        <!-- Score Stamp (Mock Circle) -->
        <circle cx="330" cy="80" r="22" fill="none" stroke="#f97316" stroke-width="2" stroke-dasharray="3,3" opacity="0.4" />
        <text x="330" y="84" font-size="11" font-weight="bold" fill="#f97316" text-anchor="middle" opacity="0.7">확인</text>

        <!-- Problem 1 -->
        <text x="30" y="125" font-size="11" font-weight="bold" fill="#1a2744">1. 이차방정식 x² - 5x + 6 = 0의 두 근의 합은?</text>
        <text x="45" y="145" font-size="10" fill="#334155">[답안 작성]: 5</text>
        <!-- Red O Circle -->
        <circle cx="150" cy="135" r="16" fill="none" stroke="#ef4444" stroke-width="2" opacity="0.8"/>

        <!-- Problem 2 -->
        <text x="30" y="185" font-size="11" font-weight="bold" fill="#1a2744">2. 함수 f(x) = (x-2)² + 3 의 최솟값을 구하시오.</text>
        <text x="45" y="205" font-size="10" fill="#334155">[답안 작성]: 3</text>
        <!-- Red O Circle -->
        <circle cx="130" cy="195" r="16" fill="none" stroke="#ef4444" stroke-width="2" opacity="0.8"/>

        <!-- Problem 3 -->
        <text x="30" y="245" font-size="11" font-weight="bold" fill="#1a2744">3. log₃(27) + log₂(8) 의 값을 구하시오.</text>
        <text x="45" y="265" font-size="10" fill="#334155">[답안 작성]: 6</text>
        <!-- Red O Circle -->
        <circle cx="150" cy="255" r="16" fill="none" stroke="#ef4444" stroke-width="2" opacity="0.8"/>

        <!-- Problem 4 -->
        <text x="30" y="305" font-size="11" font-weight="bold" fill="#1a2744">4. 반지름 6이고 중심각 60도인 부채꼴 호의 길이는?</text>
        <text x="45" y="325" font-size="10" fill="#e11d48" font-weight="500">[답안 작성]: 3π  (틀림)</text>
        <!-- Red X mark -->
        <line x1="140" y1="300" x2="170" y2="330" stroke="#ef4444" stroke-width="2.5" opacity="0.8"/>
        <line x1="170" y1="300" x2="140" y2="330" stroke="#ef4444" stroke-width="2.5" opacity="0.8"/>

        <!-- Problem 5 -->
        <text x="30" y="365" font-size="11" font-weight="bold" fill="#1a2744">5. 두 직선 y = 2x + 1 과 y = ax - 3 이 평행할 때, a의 값은?</text>
        <text x="45" y="385" font-size="10" fill="#334155">[답안 작성]: 2</text>
        <!-- Red O Circle -->
        <circle cx="150" cy="375" r="16" fill="none" stroke="#ef4444" stroke-width="2" opacity="0.8"/>

        <!-- Footer -->
        <text x="200" y="460" font-size="9" fill="#94a3b8" text-anchor="middle">- 미래고등학교 수학교육과 -</text>
      </svg>
    `,
    problems: [] // Filled in server side, client-adapted
  },
  {
    id: "english",
    title: "고등 영어 6월 모의평가 (심화 독해)",
    subject: "english",
    description: "빈칸 완성 및 문법 고르기용 단답형 서술형 문항 4선 수록",
    questionsCount: 4,
    previewSvg: `
      <svg viewBox="0 0 400 500" class="w-full h-full bg-white text-gray-800 p-8 font-sans border border-indigo-100 rounded-sm shadow-sm relative">
        <!-- School Banner -->
        <rect x="20" y="20" width="360" height="40" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" rx="4"/>
        <text x="200" y="45" font-size="13" font-weight="bold" fill="#1a2744" text-anchor="middle">2026학년도 전국연합학력평가 [영어영역]</text>
        
        <!-- Student Info -->
        <text x="30" y="85" font-size="10" fill="#64748b">3학년 1반 27번   이름: 이서윤</text>
        <line x1="20" y1="95" x2="380" y2="95" stroke="#cbd5e1" stroke-width="1.5"/>

        <!-- Problem 1 -->
        <text x="30" y="125" font-size="11" font-weight="bold" fill="#1a2744">1. Fill the blank: "The system was so _______ that..."</text>
        <text x="45" y="145" font-size="10" fill="#334155">[답안]: efficient</text>
        <!-- Red O Circle -->
        <circle cx="150" cy="135" r="16" fill="none" stroke="#ef4444" stroke-width="2" opacity="0.8"/>

        <!-- Problem 2 -->
        <text x="30" y="195" font-size="11" font-weight="bold" fill="#1a2744">2. 문맥상 적절하지 않은 어휘 고르기</text>
        <text x="45" y="215" font-size="10" fill="#334155">[답안]: increase</text>
        <!-- Red O Circle -->
        <circle cx="140" cy="205" r="16" fill="none" stroke="#ef4444" stroke-width="2" opacity="0.8"/>

        <!-- Problem 3 -->
        <text x="30" y="265" font-size="11" font-weight="bold" fill="#1a2744">3. 어법상 틀린 부분을 찾아 수정하시오.</text>
        <text x="45" y="285" font-size="10" fill="#e11d48" font-weight="500">[답안]: sad (오답)</text>
        <!-- Red X mark -->
        <line x1="140" y1="260" x2="170" y2="290" stroke="#ef4444" stroke-width="2.5" opacity="0.8"/>
        <line x1="170" y1="260" x2="140" y2="290" stroke="#ef4444" stroke-width="2.5" opacity="0.8"/>

        <!-- Problem 4 -->
        <text x="30" y="335" font-size="11" font-weight="bold" fill="#1a2744">4. 글의 주제로 가장 적절한 한글 요지 적기</text>
        <text x="45" y="355" font-size="10" fill="#334155">[답안]: 수작업 감리를 통한 기술 결함 교정</text>
        <!-- Red O Circle -->
        <circle cx="180" cy="345" r="16" fill="none" stroke="#ef4444" stroke-width="2" opacity="0.8"/>

        <!-- Footer -->
        <text x="200" y="460" font-size="9" fill="#94a3b8" text-anchor="middle">- 미래고등학교 외국어평가원 -</text>
      </svg>
    `,
    problems: []
  }
];
