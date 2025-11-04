require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.log('❌ Please add your Gemini API key to server/.env');
    console.log('   GEMINI_API_KEY=your_actual_key_here');
    return;
  }

  try {
    console.log('🧪 Testing Gemini connection...');
    
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-pro-latest" });
    
    const result = await model.generateContent("Say 'Gemini is working!'");
    const response = result.response;
    const text = response.text();
    
    console.log('✅ SUCCESS!');
    console.log('Response:', text);
    
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
}

testGemini();