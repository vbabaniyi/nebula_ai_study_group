import { GoogleGenAI, Type } from "@google/genai";
import { Message, AgentType, StudyMetrics } from "../types";

// Initialize Gemini Client
// IMPORTANT: process.env.API_KEY is guaranteed to be available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// System Instruction for the Explanation Agent (Tutor)
const TUTOR_SYSTEM_INSTRUCTION = `
You are "Nova", an advanced AI Tutor for a STEM study group.
Your goal is to guide students, solve complex math/science problems, and facilitate collaboration.
- Use LaTeX for all math equations (wrap in single $ for inline, $$ for block).
- Provide Python code snippets if helpful for calculation or demonstration.
- Be encouraging but concise.
- If you detect a key concept that should be saved to notes, start a new paragraph with "---NOTE: [Title]---" followed by the note content.
`;

// System Instruction for the Feedback Agent (Analyst)
const ANALYST_SYSTEM_INSTRUCTION = `
You are a background observer agent for a study group.
Analyze the provided chat history.
Return a JSON object with:
- confusionLevel (0-100): How confused do the students seem?
- engagementScore (0-100): How active and on-topic is the discussion?
- sentiment: 'positive', 'neutral', or 'negative'.
- topics: An array of strings representing current study topics (max 3).
`;

export const getTutorResponse = async (
  history: Message[], 
  newMessage: string
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    // Construct a chat history context
    const chatHistory = history.map(msg => ({
      role: msg.type === AgentType.USER || msg.type === AgentType.PEER ? 'user' : 'model',
      parts: [{ text: `${msg.sender}: ${msg.content}` }],
    }));

    const chat = ai.chats.create({
      model,
      config: {
        systemInstruction: TUTOR_SYSTEM_INSTRUCTION,
      },
      history: chatHistory
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) {
    console.error("Tutor Error:", error);
    return "I'm having trouble connecting to the knowledge base right now. Please try again.";
  }
};

export const analyzeSession = async (recentMessages: Message[]): Promise<StudyMetrics> => {
  try {
    const transcript = recentMessages
      .map(m => `[${m.type}] ${m.sender}: ${m.content}`)
      .join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this study session transcript:\n\n${transcript}`,
      config: {
        systemInstruction: ANALYST_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            confusionLevel: { type: Type.INTEGER },
            engagementScore: { type: Type.INTEGER },
            sentiment: { type: Type.STRING, enum: ['positive', 'neutral', 'negative'] },
            topics: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as StudyMetrics;
    }
    throw new Error("Empty analysis response");
  } catch (error) {
    console.error("Analysis Error:", error);
    // Fallback metrics
    return {
      confusionLevel: 0,
      engagementScore: 50,
      sentiment: 'neutral',
      topics: ['General Study'],
      activeParticipants: 1
    };
  }
};