import dotenv from 'dotenv';
dotenv.config();

const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY;

import axios from 'axios';

const callGemini = async (prompt) => {
  try {
    const body = {
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        temperature: 0.7,
        topK: 1,
        topP: 1,
        maxOutputTokens: 2048,
      }
    };

    const apiKey = GEMINI_API_KEY.replace(/\s/g, '');
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

    const response = await axios.post(apiUrl, body, {
      headers: { 'Content-Type': 'application/json' }
    });

    if (response.data.candidates && response.data.candidates.length > 0) {
      return response.data.candidates[0].content.parts[0].text;
    } else {
      throw new Error('Gemini returned no candidates.');
    }
  } catch (error) {
    if (error.response) {
      console.error(`--- GEMINI AXIOS FAILED [${error.response.status}] ---`);
      console.error('Data error:', JSON.stringify(error.response.data));
    } else {
      console.error('AI Service (Axios) Error:', error.message);
    }
    throw error;
  }
};

const text = "Hello. Hello. Nice to meet you.";

const prompt = `You are an English teacher. Analyze the following spoken English text:
Text: "${text}"

Requirements for the feedback field:
1. Speak in Vietnamese (Tiếng Việt) to explain the errors and provide suggestions.
2. Evaluate the text gently and point out grammatical or unnatural phrasing.
3. You MUST provide a corrected and more natural sentence suggestion. You MUST format this suggestion exactly like this at the end of the feedback:
**Câu mẫu đúng**: [Your suggested English sentence here]

Return your response ONLY as a JSON object with this exact structure:
{
  "pronunciationScore": 85,
  "grammarErrors": [],
  "feedback": "...",
  "suggestions": []
}

Ensure the "feedback" string contains your Vietnamese explanation AND the '**Câu mẫu đúng**: ...' part.`;

const run = async () => {
    try {
        console.log("PROMPT:\n", prompt);
        const analysisJson = await callGemini(prompt);
        console.log("RAW RESPONSE:\n", analysisJson);
        
        // Clean JSON response from potential AI markdown (```json ... ```)
        let cleanJson = analysisJson.trim();
        if (cleanJson.includes('\`\`\`json')) {
          cleanJson = cleanJson.split('\`\`\`json')[1].split('\`\`\`')[0];
        } else if (cleanJson.includes('\`\`\`')) {
          cleanJson = cleanJson.split('\`\`\`')[1].split('\`\`\`')[0];
        }
        
        const start = cleanJson.indexOf('{');
        const end = cleanJson.lastIndexOf('}');
        if (start !== -1 && end !== -1) {
          cleanJson = cleanJson.substring(start, end + 1);
        }

        console.log("CLEANED JSON:\n", cleanJson);
        const result = JSON.parse(cleanJson);
        console.log("PARSED OBJECT:\n", result);
    } catch(e) {
        console.error("ERROR", e);
    }
}

run();
