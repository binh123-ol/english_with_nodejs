import * as aiService from '../services/aiService.js';

export const analyzeSpeech = async (req, res) => {
  try {
    const { text, audioUrl } = req.body;
    
    const prompt = `You are an English teacher. Analyze the following spoken English text:
Text: "${text}"

Requirements for the feedback field:
1. Speak in Vietnamese (Tiếng Việt) to explain the errors and provide suggestions.
2. Evaluate the text gently and point out grammatical or unnatural phrasing.
3. You MUST provide a corrected and more natural sentence suggestion. You MUST format this suggestion exactly like this at the end of the feedback:
**Câu mẫu đúng**: [Your suggested English sentence here]

Return your response ONLY as a strictly valid JSON object with this exact structure, with no markdown wrappers or backticks. Make sure to escape any newlines in strings using \\n :
{
  "pronunciationScore": 85,
  "grammarErrors": [],
  "feedback": "Your Vietnamese explanation here.\\n\\n**Câu mẫu đúng**: [Your suggested English sentence here]",
  "suggestions": []
}`;

    console.log('Fetching AI analysis for speech...');
    const analysisJson = await aiService.callGemini(prompt);
    
    // Clean JSON response from potential AI markdown (```json ... ```)
    let cleanJson = analysisJson.trim();
    if (cleanJson.includes('```json')) {
      cleanJson = cleanJson.split('```json')[1].split('```')[0];
    } else if (cleanJson.includes('```')) {
      cleanJson = cleanJson.split('```')[1].split('```')[0];
    }
    
    const start = cleanJson.indexOf('{');
    const end = cleanJson.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      cleanJson = cleanJson.substring(start, end + 1);
    }

    try {
      const result = JSON.parse(cleanJson);
      console.log('AI Analysis successful');
      res.json(result);
    } catch (parseError) {
      console.error('JSON Parse Error. Raw AI Response:', analysisJson);
      res.status(500).json({ 
        message: 'Could not parse AI response', 
        error: parseError.message,
        rawResponse: analysisJson 
      });
    }
  } catch (error) {
    console.error('CRITICAL SPEECH ANALYSIS ERROR:', error.message);
    res.status(500).json({ message: 'Failed to analyze speech', error: error.message });
  }
};
