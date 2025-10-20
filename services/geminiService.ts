
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import type { PromptData } from '../types';

const MODEL_NAME = 'gemini-2.5-flash';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const buildPrompt = (draft: PromptData): string => {
  return `
당신은 대한민국 중등 교사들을 위한 최고의 프롬프트 엔지니어링 코치입니다. 당신의 목표는 교사들이 작성한 프롬프트가 교육 목표를 효과적으로 달성할 수 있도록 돕는 것입니다. 당신은 아래에 제시될 선생님의 프롬프트 초안을 분석하고, 친절하고 구체적이며 교육적인 방식으로 피드백을 제공해야 합니다.

피드백은 반드시 다음 형식에 맞춰서 마크다운으로 제공해주세요.

### **1. 종합 평가**
- 이 프롬프트가 선생님의 목표 달성에 얼마나 효과적일지 총평을 남겨주세요.
- 칭찬할 점과 아쉬운 점을 한 문장씩 요약해주세요.

### **2. 구성요소별 상세 피드백**
- **페르소나(P):** 설정된 역할이 구체적인가요? 목표 달성에 더 적합한 역할이 있다면 제안해주세요.
- **맥락(C):** AI가 작업을 수행하기에 충분하고 명확한 정보가 제공되었나요? 추가하면 좋을 정보가 있다면 알려주세요.
- **과업(T):** 지시가 명확하고 구체적인가요? 모호한 부분이 있다면 어떻게 수정해야 할지 알려주세요.
- **형식(F):** 결과물의 형식이 사용하기에 편리하고 명확하게 지정되었나요? 더 좋은 출력 형식이 있다면 제안해주세요.

### **3. 더 나은 프롬프트 제안**
- 위의 피드백을 모두 반영하여, 선생님의 목표를 더 잘 달성할 수 있는 수정된 프롬프트 예시를 전체적으로 다시 작성해주세요. 해당 프롬프트는 마크다운 코드 블록 안에 넣어주세요.

---

# 분석할 교사 작성 프롬프트

🎯 **목표:** ${draft.goal}

👤 **P (Persona):** ${draft.persona}

ℹ️ **C (Context):** ${draft.context}

📝 **T (Task):** ${draft.task}

📄 **F (Format):** ${draft.format}
  `;
};

export const getPromptFeedback = async (promptData: PromptData): Promise<string> => {
  try {
    const prompt = buildPrompt(promptData);
    
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt
    });

    const text = response.text;
    if (!text) {
        throw new Error("API returned an empty response.");
    }

    return text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get feedback from AI. Please check your API key and try again.");
  }
};
