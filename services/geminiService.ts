import { GoogleGenAI, Type } from "@google/genai";
import { GEMINI_MODEL, API_MAX_RETRIES, API_RETRY_BASE_DELAY } from "../constants";

// Ensure API key is available
if (!process.env.API_KEY) {
  console.error("Missing API_KEY in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const extractTableData = async (base64Image: string): Promise<string[][]> => {
  // Remove data:image/xxx;base64, prefix if present
  const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");

  const prompt = `
    Analyze the provided image containing a table with Vietnamese text.
    
    CRITICAL INSTRUCTIONS:
    1. TEXT CLARITY: The image may contain blurred, noisy, or low-quality text. Use visual context to infer characters accurately.
    2. STRUCTURE: Extract ALL columns, even if they are very narrow or packed closely together. Do NOT skip any columns.
    3. OUTPUT: Return a JSON array of arrays (rows).
    4. FORMAT: [[ "Header1", "Header2", "Header3" ], [ "Row1Col1", "Row1Col2", "Row1Col3" ]]
    5. EMPTY CELLS: If a cell appears empty, return an empty string "".
    6. LANGUAGE: Text is Vietnamese. Preserve all accents and diacritics correctly.
    7. CONSISTENCY: Ensure row lengths are consistent with the header where possible.
  `;

  let attempt = 0;
  while (attempt <= API_MAX_RETRIES) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: cleanBase64,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "Table rows",
            items: {
              type: Type.ARRAY,
              description: "Row cells",
              items: {
                type: Type.STRING,
                description: "Cell text",
              },
            },
          },
        },
      });

      if (response.text) {
        try {
          const data = JSON.parse(response.text);
          if (Array.isArray(data)) return data;
        } catch (e) {
          console.warn("Failed to parse JSON, retrying...", e);
        }
      }
      
      // If we get here, the response was invalid or empty, trigger retry
      throw new Error("Empty or invalid response from AI model");

    } catch (error: any) {
      const isRateLimit = error.status === 429 || error.message?.includes('429') || error.message?.includes('quota') || error.message?.includes('Resource has been exhausted');
      const isServerOverload = error.status === 503 || error.message?.includes('503');
      
      // Retry on Rate Limit or Server Error
      if ((isRateLimit || isServerOverload) && attempt < API_MAX_RETRIES) {
        const delayTime = API_RETRY_BASE_DELAY * Math.pow(2, attempt);
        console.warn(`API Rate Limit/Error (Attempt ${attempt + 1}/${API_MAX_RETRIES}). Retrying in ${delayTime}ms...`, error.message);
        await wait(delayTime);
        attempt++;
        continue;
      }
      
      // If strictly not a retry-able error or max retries reached
      console.error("Final Error extracting table data:", error);
      throw error;
    }
  }
  return [];
};