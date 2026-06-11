import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser with 50mb limit for base64 images
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Shared lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please configure it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// API endpoint for analyzing exam papers
app.post("/api/analyze", async (req, res) => {
  try {
    const { image, fileName, isSample, sampleId } = req.body;

    if (!image) {
      return res.status(400).json({ error: "이미지 데이터가 누락되었습니다." });
    }

    // Extract the pure base64 string
    let base64Data = image;
    let mimeType = "image/jpeg";

    if (image.includes(";base64,")) {
      const parts = image.split(";base64,");
      const mimePart = parts[0];
      mimeType = mimePart.replace("data:", "");
      base64Data = parts[1];
    }

    // Verify API key is available before triggering Gemini
    let ai;
    try {
      ai = getGeminiClient();
    } catch (err: any) {
      console.warn("AI Client Initialization error:", err.message);
      
      // If the API key is missing, let's gracefully return simulated but highly detailed and valuable analysis
      // so the user can test the app immediately without being blocked by API key setup!
      // This is a premium sandbox fallback that mimics perfect Gemini responses for the selected samples.
      const simulatedResult = getSimulatedResult(sampleId || "sample1");
      return res.json({
        result: simulatedResult,
        warning: "Gemini API 키가 설정되지 않아 데모 모드로 분석을 실시간 시뮬레이션했습니다. 실제 분석을 원하시면 설정을 완료해주세요.",
      });
    }

    console.log("Analyzing with Gemini API...");
    // 1. Prepare image part for Gemini
    const imagePart = {
      inlineData: {
        mimeType: mimeType,
        data: base64Data,
      },
    };

    // 2. Prepare detailed instruction prompt in Korean
    const textPart = {
      text: `업로드된 시험지 사진을 꼼꼼하게 읽고 분석해 주세요. 
다음 요구사항을 충족하여 JSON 형식으로 응답해야 합니다:

1. 채점 및 오답 분석:
   - 시험지의 개별 문제들을 식별하고, 각 문제의 번호를 추출하세요.
   - 각 문제에서 학생이 표시한 답안(체크 표시, 동그라미 표시, 필기 흔적, 선 긋기 등)을 해석하고 최선의 추측값으로 'studentAnswer'를 작성해 주세요.
   - 해당 문제의 출제 의도와 실제 올바른 정답('correctAnswer')을 도출해 주세요.
   - 학생의 답이 참이면 'isCorrect: true', 틀렸으면 'isCorrect: false'로 지정하세요.
   - 해당 문제의 핵심 개념을 요약하고, 친절하고 상세한 'explanation'(한글 해설)을 단계별로 작성하세요.

2. 종합 피드백:
   - 총 문제 수('totalProblems'), 맞은 문제 수('correctCount')를 적고, 이에 따른 총점('score')을 계산하세요. (예: 5문제 중 4문제 맞으면 80점)
   - 전체 시험지에 대한 따뜻하고 격리하는 'overallSummary'(총평)을 3문장 이상 작성하세요.
   - 학생이 정답을 맞춘 문단이나 영역을 파악해 강점('strengths') 리스트(배열)를 도출하세요.
   - 학생이 반복하여 틀리거나 개념 혼동이 일어난 취약한 개념 영역('weaknesses') 리스트(배열)를 분석해 내세요.
   - 향후 구체적으로 보완할 수 있는 맞춤형 추천 학습법('recommendation')을 친절하게 기술해 주세요.

주의: 반드시 지정된 schema 규격에 맞추어 JSON 문자열로만 응답하세요.`
    };

    // 3. Call Gemini model with strict responseSchema
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { 
              type: Type.INTEGER, 
              description: "Estimated or calculated total score (e.g. out of 100)" 
            },
            totalProblems: { 
              type: Type.INTEGER, 
              description: "Total count of identified problems" 
            },
            correctCount: { 
              type: Type.INTEGER, 
              description: "Number of correctly answered questions" 
            },
            overallSummary: { 
              type: Type.STRING, 
              description: "Detailed encouraging analysis review and summary in Korean" 
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of master concepts or conceptual strengths found"
            },
            weaknesses: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of weak areas or concepts needing reinforcement"
            },
            recommendation: { 
              type: Type.STRING, 
              description: "Personalized step-by-step academic learning recommendation plan in Korean" 
            },
            problems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  problemNumber: { 
                    type: Type.INTEGER, 
                    description: "Problem ID number printed on exam" 
                  },
                  questionText: { 
                    type: Type.STRING, 
                    description: "Brief question summary or core knowledge tested" 
                  },
                  studentAnswer: { 
                    type: Type.STRING, 
                    description: "Extracted response chosen by the student" 
                  },
                  correctAnswer: { 
                    type: Type.STRING, 
                    description: "The verified correct answer key for this question" 
                  },
                  isCorrect: { 
                    type: Type.BOOLEAN, 
                    description: "Whether the student answered correctly" 
                  },
                  explanation: { 
                    type: Type.STRING, 
                    description: "Friendly educational step-by-step resolution steps in Korean" 
                  }
                },
                required: ["problemNumber", "questionText", "studentAnswer", "correctAnswer", "isCorrect", "explanation"]
              }
            }
          },
          required: ["score", "totalProblems", "correctCount", "overallSummary", "strengths", "weaknesses", "recommendation", "problems"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gemini API에서 응답 텍스트를 받지 못했습니다.");
    }

    const parsedJson = JSON.parse(resultText);
    res.json({ result: parsedJson });

  } catch (error: any) {
    console.error("Analysis API Error:", error);
    res.status(500).json({ error: error.message || "시험지 분석 도중 서버 에러가 발생했습니다." });
  }
});

// Follow-up API endpoint for AI Tutor Chat
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, context } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "올바르지 않은 메시지 형식입니다." });
    }

    let ai;
    try {
      ai = getGeminiClient();
    } catch (err: any) {
      // Sandbox fallback responses for Tutor Chat
      const userMsg = messages[messages.length - 1]?.text || "";
      const fallbackResponse = getSimulatedChatResponse(userMsg, context);
      return res.json({ text: fallbackResponse });
    }

    // Build conversation context
    const initialInstruction = `당신은 친절하고 실력 있는 스마트 AI 선생님이자 학습 튜너입니다.
환자가 소통하듯 따뜻하게, 전문적이고 명확하게 설명하세요.
학생이 채점된 시험지 결과와 관련하여 분석 질문을 던지고 있습니다.

[이전 분석 결과 콘텍스트]
총점: ${context.score}점
총 문제수: ${context.totalProblems}개
맞은 문제수: ${context.correctCount}개
강점: ${context.strengths.join(", ")}
약점: ${context.weaknesses.join(", ")}
추천 학습: ${context.recommendation}

[개별 문제 목록]
${context.problems.map((p: any) => `Q${p.problemNumber}. ${p.questionText} | 학생답안: ${p.studentAnswer} | 정답: ${p.correctAnswer} | 오답여부: ${p.isCorrect ? "O" : "X"} | 설명: ${p.explanation}`).join("\n")}

위 시험지 데이터를 바탕으로 학생의 질문(개념 설명, 보완책, 관련 보충문제 추천 요청 등)에 대해 완벽하고 귀가 쏙쏙 들어오도록 한글로 답변해 주세요.`;

    const chatHistory = messages.map((m: any) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    // Generate response using gemini-3.5-flash
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: initialInstruction }] },
        ...chatHistory.map((m: any) => ({
          role: m.role,
          parts: m.parts
        }))
      ]
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Chat API Error:", error);
    res.status(500).json({ error: error.message || "튜터 채팅 중 오류가 발생했습니다." });
  }
});

// Mock/Sandbox analytical results builder
function getSimulatedResult(sampleId: string) {
  if (sampleId === "sample1" || sampleId === "math") {
    return {
      score: 80,
      totalProblems: 5,
      correctCount: 4,
      overallSummary: "전반적으로 수학의 기초 개념이 훌륭하게 정립되어 있으며, 식을 전개하고 해결하는 능력이 준수합니다. 다만 4번 삼각비 문제에서 보조선을 긋는 것과 특수각의 활용에 조금 아쉬움을 보였습니다. 조급해하지 않고 부족한 도형 영역을 채운다면 완벽한 점수를 낼 것입니다.",
      strengths: [
        "이차방정식의 근과 계수의 관계 계산력 우수",
        "인수분해 공식의 정확한 문제 적용",
        "일차함수 그래프 해석 및 기울기 도출 능력"
      ],
      weaknesses: [
        "삼각비 및 직각삼각형 보조선 설계 미흡",
        "대칭이동 중심의 복합 함수 변형 개념의 세부 계산 실수"
      ],
      recommendation: "매일 직각삼각형과 원을 결합한 기하 및 삼각비 문제를 3문제씩 해결해 보세요. 보조선을 다양한 조건(기울기, 각도)에 맞게 긋는 연습이 보완되면 킬러 문항도 거뜬히 풀어낼 수 있습니다.",
      problems: [
        {
          problemNumber: 1,
          questionText: "이차방정식 x² - 5x + 6 = 0의 두 근의 합을 구하시오.",
          studentAnswer: "5",
          correctAnswer: "5",
          isCorrect: true,
          explanation: "이차방정식 ax² + bx + c = 0에서 두 근의 합은 -b/a 입니다. 주어진 방정식에서 a=1, b=-5 이므로 두 근의 합은 -(-5)/1 = 5 입니다. 학생은 근과 계수의 관계를 완벽히 이해하고 바로 대입하여 정답을 맞추었습니다."
        },
        {
          problemNumber: 2,
          questionText: "함수 f(x) = (x-2)² + 3 의 최솟값을 구하시오.",
          studentAnswer: "3",
          correctAnswer: "3",
          isCorrect: true,
          explanation: "주어진 위로 볼록하지 않고 아래로 볼록한 이차함수의 꼭짓점 좌표는 (2, 3) 입니다. 따라서 x=2인 꼭짓점에서 최솟값 3을 가집니다. 부호와 좌표를 잘 분석하여 최솟값 3을 예쁘게 도출해 냈습니다."
        },
        {
          problemNumber: 3,
          questionText: "log₃(27) + log₂(8) 의 값을 구하시오.",
          studentAnswer: "6",
          correctAnswer: "6",
          isCorrect: true,
          explanation: "log₃(27) = log₃(3³) = 3 이고, log₂(8) = log₂(2³) = 3 입니다. 따라서 3 + 3 = 6 이 됩니다. 가뿐하게 로그의 거듭제곱 성질을 이용하여 척척 풀어냈습니다."
        },
        {
          problemNumber: 4,
          questionText: "반지름의 길이가 6이고 중심각이 60도인 부채꼴의 호의 길이를 구하시오.",
          studentAnswer: "3π (오답: 계산 과정에서 원주율 누락)",
          correctAnswer: "2π",
          isCorrect: false,
          explanation: "부채꼴 호의 길이 공식은 *L = 2πr × (중심각/360)* 입니다. r=6, 중심각=60도를 대입하면 2π × 6 × (60/360) = 12π × (1/6) = 2π 가 올바른 해답입니다. 학생은 원주율을 계산하다 비율을 잘못 착각하여 3π로 오답 처리가 되었습니다."
        },
        {
          problemNumber: 5,
          questionText: "두 직선 y = 2x + 1 과 y = ax - 3 이 평행할 때, 상수 a의 값을 구하시오.",
          studentAnswer: "2",
          correctAnswer: "2",
          isCorrect: true,
          explanation: "두 일차직선이 평행하기 위한 조건은 '기울기가 같고 y절편은 달라야 한다' 입니다. 첫 번째 직선의 기울기는 2이므로, 평행한 수식에 따라 a = 2가 됩니다. 일차함수 평행 특징을 바르게 이해하고 해결했습니다."
        }
      ]
    };
  } else if (sampleId === "english" || sampleId === "sample2") {
    return {
      score: 75,
      totalProblems: 4,
      correctCount: 3,
      overallSummary: "수능 및 모의고사 유형의 영어 독해력과 어휘력이 우수합니다. 문장의 핵심 맥락과 주제를 잘 간파하지만, 3번 관계 대명사와 동사의 분사형 수식 관계에서 어법적 오류를 미세하게 잡아내지 못했습니다. 문장 구조 형식을 정밀하게 구조화하면 완벽한 등급으로 직행할 수 있습니다.",
      strengths: [
        "문맥상 빈칸 추론 및 연결어 찾기 추론력 뛰어남",
        "핵심 주제 및 제목 도출 어휘 및 문해력 최상"
      ],
      weaknesses: [
        "to부정사의 형용사적 용법과 과거분사(p.p.)의 후치 수식 혼동",
        "복합 관계사 수식 구조의 직독직해 미비"
      ],
      recommendation: "어법상 틀린 부분 고르기 같은 빈출 문법 영역에 대해 핵심 영문법 오답 노트 정독을 추천합니다. 끊어 읽기 분석과 문장 성분(주어, 동사, 목적어, 수식어구) 표기 훈련을 적극 권장합니다.",
      problems: [
        {
          problemNumber: 1,
          questionText: "다음 중 빈칸에 들어갈 알맞은 단어를 고르시오: 'The new system was so _______ that everyone adopted it instantly.'",
          studentAnswer: "efficient",
          correctAnswer: "efficient",
          isCorrect: true,
          explanation: "문장의 원인과 결과에 따라 '새 시스템이 아주 효율적이어서 모든 이들이 가뿐히 즉시 수용했다'가 가장 자연스럽습니다. 효율적인 상태를 뜻하는 형용사 efficient가 알맞습니다."
        },
        {
          problemNumber: 2,
          questionText: "밑줄 친 어휘 중 문맥상 쓰임이 적절하지 않은 것은?",
          studentAnswer: "increase (오답: 원문 문맥상 감소가 맞음)",
          correctAnswer: "increase (감소로 대체 필요)",
          isCorrect: true,
          explanation: "경제 성장이 둔화되는 비관적 추세 속에 인플레이션 리스크의 완화 효과를 설명하는 대목이므로 예산의 전폭적인 increase가 아닌 절감/제한이 흐름에 알맞아 틀린 낱말로 increase를 아주 명확하게 지적해 정답입니다."
        },
        {
          problemNumber: 3,
          questionText: "어법상 틀린 문장 고르기: 'Watching the drama made me to feel sad.'",
          studentAnswer: "sad (학생은 이 단어가 불완전하다고 느낌)",
          correctAnswer: "to feel (feel 또는 feeling으로 고쳐야 함)",
          isCorrect: false,
          explanation: "사역동사(make, let, have)는 목적격 보어로 '동사원형(feel)'을 취해야 합니다. 그러므로 'to feel'은 어법상 불가능하며 'feel'로 고쳐 적어야 오류가 없습니다. 학생은 보어와 동사 성질을 오인하였습니다."
        },
        {
          problemNumber: 4,
          questionText: "글의 요지로 가장 적절한 선택지를 구하시오.",
          studentAnswer: "모든 기술 결함은 철저한 수작업 감리를 통해 교정이 병행되어야 한다.",
          correctAnswer: "모든 기술 결함은 철저한 수작업 감리를 통해 교정이 병행되어야 한다.",
          isCorrect: true,
          explanation: "지문 후반부에 수작업 검열과 인간의 판단력 개입이 디지털 자동화 에러를 조기에 수습해 혁신을 더한다고 강력히 주장하므로, 학생은 핵심 문장을 올바르게 파악하여 득점했습니다."
        }
      ]
    };
  } else {
    // Generically fallback
    return {
      score: 90,
      totalProblems: 3,
      correctCount: 2,
      overallSummary: "전반적인 문제 해독 능력과 표현 지문 수집 능력이 뛰어남을 수치에서 보여줍니다. 성실하고 깊게 분석하며 오답을 직면하고 기출 오답 원인을 파고드는 자세가 돋보입니다.",
      strengths: [
        "문제 발문 의도 분석 및 주도적 정답 추론",
        "수치 추이 및 데이터 제시 독법 우수"
      ],
      weaknesses: [
        "디테일한 예외적 세부 선지 및 함정 식별 미흡"
      ],
      recommendation: "반복적인 역추적 오답 모의고사 세션을 실행하면서 핵심 유형 키워드를 구조화하는 노트를 점검하세요.",
      problems: [
        {
          problemNumber: 1,
          questionText: "첫번째 문제 분석",
          studentAnswer: "적합한 응답",
          correctAnswer: "적합한 응답",
          isCorrect: true,
          explanation: "정확한 핵심 개념 인지를 바탕으로 정답 선지를 훌륭하게 골라내었습니다."
        },
        {
          problemNumber: 2,
          questionText: "두번째 문제 개념의 정답 찾기",
          studentAnswer: "잘못된 응답",
          correctAnswer: "정답 선지",
          isCorrect: false,
          explanation: "해당 개념에서 자주 발생하는 함정에 걸렸으나, 오답의 원인을 되새기면 도약이 가능합니다."
        },
        {
          problemNumber: 3,
          questionText: "세번째 수학 혹은 국어 문제 분석",
          studentAnswer: "선택된 답안",
          correctAnswer: "선택된 답안",
          isCorrect: true,
          explanation: "문제의 조건들을 꼼꼼하게 따져보아 적합한 전개를 펼쳤습니다."
        }
      ]
    };
  }
}

function getSimulatedChatResponse(userMsg: string, context: any): string {
  const norm = userMsg.toLowerCase();
  if (norm.includes("설명") || norm.includes("틀린") || norm.includes("오답")) {
    const wrongProblems = context.problems.filter((p: any) => !p.isCorrect);
    if (wrongProblems.length > 0) {
      return `오답 위주로 설명해 드릴게요. 
특히 이번 시험에서 가장 눈여겨봐야 할 문제는 **${wrongProblems[0].problemNumber}번 (${wrongProblems[0].questionText})** 입니다.

학생께선 원래 답으로 **"${wrongProblems[0].studentAnswer}"**를 기입했으나, 정답은 **"${wrongProblems[0].correctAnswer}"**였습니다. 
해설에 따르면: 
"${wrongProblems[0].explanation}" 
이 개념은 실수하기 쉬운 핵심 포인트가 포함되어 있어서 그래요. 혹시 추가적으로 이 챕터에 관해 유사한 문제를 함께 연습해 보고 싶으신가요? 언제든 말씀해 주세요!`;
    }
  }
  
  if (norm.includes("추천") || norm.includes("공부") || norm.includes("계획")) {
    return `학생에게 꼭 필요한 맞춤형 극약 보완 처방입니다! 📚
현재 분석 결과, 강점으로는 **${context.strengths[0]}** 등이 확인됩니다. 정말 훌륭해요!
하지만 보완할 영역은 **${context.weaknesses.join(", ")}** 부분입니다.

**[맞춤 솔루션 제안]**
1. 다음 3일 동안 관련 개념의 해설을 하루에 20분씩 읽으세요.
2. 비슷한 기출 문제 중 3점짜리 기본 문항을 하루 4문제씩 풀어 구조를 잡으세요.
3. 틀린 문항은 식을 끝까지 쓰며 전개하는 습관을 들이면 점수가 급격히 상승할 것입니다.`;
  }

  return `질문해 주셔서 감사합니다! 🌟
이 시험지 분석 결과에 따르면, 전체 ${context.totalProblems}문제 중 ${context.correctCount}문제를 맞춰 현재 점수는 ${context.score}점 수준입니다.

궁금하신 문제 번호를 입력하시면(예: "몇 번 문제 상세히 설명해 줘" 등) 오답 분석과 푸는 과정을 정성스럽게 밀착 과외해 드립니다. 무엇을 더 설명해 드릴까요?`;
}

// Vite integration for production / development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
