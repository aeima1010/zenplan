import { GoogleGenAI, Type } from "@google/genai";
import { TodoItem } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTasksFromGoal = async (
  goal: string, 
  monthKey: string
): Promise<Omit<TodoItem, 'id'>[]> => {
  if (!goal.trim()) return [];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `My goal for this month (${monthKey}) is: "${goal}". Break this down into 3-5 actionable checklist tasks. Provide a brief remark/tip for each.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              content: {
                type: Type.STRING,
                description: "The action item task name",
              },
              remarks: {
                type: Type.STRING,
                description: "A helpful tip or detail about the task",
              },
            },
            required: ["content", "remarks"],
          },
        },
      },
    });

    const rawData = JSON.parse(response.text || "[]");
    
    // Map to our TodoItem structure (excluding ID which we generate locally)
    return rawData.map((item: any) => ({
      content: item.content,
      remarks: item.remarks,
      isCompleted: false,
      monthKey: monthKey,
      subTasks: [],
      deadline: undefined,
      isDeleted: false
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate tasks. Please try again.");
  }
};