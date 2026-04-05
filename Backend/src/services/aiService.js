import dotenv from 'dotenv';
dotenv.config();

const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY;
const GEMINI_API_URL = process.env.GOOGLE_GEMINI_API_URL;

import axios from 'axios';

export const callGemini = async (prompt) => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('Google Gemini API Key is missing. Check your .env file.');
    }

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

    console.log('Sending AI request (axios prompt) to:', apiUrl.split('?')[0]);
    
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

export const evaluateWriting = async (promptQuestion, text) => {
  const prompt = `You are an expert English teacher. Analyze the following student writing and provide feedback based on the given prompt.
Prompt/Question: "${promptQuestion}"
Student's Text: "${text}"

Requirements:
1. Evaluate if the text is relevant to the topic. If it's completely irrelevant, the score MUST be 0.0.
2. Determine the English proficiency level (A1, A2, B1, B2, C1, or C2).
3. Give an overall score (0.0 to 10.0).
4. Provide a general feedback summary in Vietnamese.
5. Provide 3 specific 'Level Up' suggestions in Vietnamese.
6. Breakdown the text into a list of segments for detailed feedback.

Return the response ONLY as a JSON object with this structure:
{
  "topic": "...",
  "level": "...",
  "score": 0.0,
  "feedback": "...",
  "levelUpSuggestions": ["...", "...", "..."],
  "segments": [
    { "text": "...", "type": "normal/error/improvement", "suggestion": "...", "explanation": "..." }
  ]
}`;

  const aiResponse = await callGemini(prompt);
  return cleanJsonResponse(aiResponse);
};

export const checkGrammar = async (text) => {
  const prompt = `Check grammar for the following English text. Identify errors and provide suggestions.
Text: "${text}"
Return ONLY a JSON array of errors: [{ "type": "...", "message": "...", "offset": 0, "length": 0, "suggestion": "..." }]`;
  
  const aiResponse = await callGemini(prompt);
  return JSON.parse(cleanJsonResponse(aiResponse));
};

export const checkSpelling = async (text) => {
  const prompt = `Check spelling for the following English text. Identify errors and provide suggestions.
Text: "${text}"
Return ONLY a JSON array of errors: [{ "type": "spelling", "message": "...", "offset": 0, "length": 0, "suggestion": "..." }]`;
  
  const aiResponse = await callGemini(prompt);
  return JSON.parse(cleanJsonResponse(aiResponse));
};

export const generateAIResponse = async (userMessage, topic) => {
  const systemPrompt = `You are an English tutor helping students practice speaking. Be friendly, encouraging, and keep your responses concise (2-3 sentences max). Topic: ${topic}`;
  const prompt = `${systemPrompt}\n\nUser: ${userMessage}\n\nAssistant:`;
  return await callGemini(prompt);
};

export const translateText = async (text) => {
  if (!text || !text.trim()) return "";
  const prompt = `Translate the following English text to Vietnamese. Return ONLY the translation, no extra comments:\n\n${text}`;
  return await callGemini(prompt);
};

const cleanJsonResponse = (aiResponse) => {
  if (!aiResponse) return "{}";
  
  // Remove markdown code blocks like ```json ... ```
  let cleaned = aiResponse.trim();
  if (cleaned.startsWith('```')) {
    const firstNewline = cleaned.indexOf('\n');
    if (firstNewline !== -1) cleaned = cleaned.substring(firstNewline + 1);
    const lastBackticks = cleaned.lastIndexOf('```');
    if (lastBackticks !== -1) cleaned = cleaned.substring(0, lastBackticks);
  }

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  const firstBracket = cleaned.indexOf('[');
  const lastBracket = cleaned.lastIndexOf(']');

  let start = -1;
  let end = -1;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    start = firstBrace;
    end = lastBrace;
  } else if (firstBracket !== -1) {
    start = firstBracket;
    end = lastBracket;
  }

  if (start !== -1 && end !== -1 && end > start) {
    return cleaned.substring(start, end + 1);
  }
  return cleaned.trim();
};
