const { GoogleGenerativeAI } = require('@google/generative-ai');

// Test Gemini API with different model names
async function testGemini() {
  const apiKey = 'your_gemini_api_key_here'; // Replace with actual key
  
  if (apiKey === 'your_gemini_api_key_here') {
    console.log('❌ Please add your actual Gemini API key to test');
    return;
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  
  const modelsToTest = [
    'gemini-pro',
    'gemini-1.5-pro',
    'gemini-1.5-flash',
    'gemini-1.5-flash-latest'
  ];

  for (const modelName of modelsToTest) {
    try {
      console.log(`\n🧪 Testing model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("Hello, respond with just 'Working!'");
      const response = await result.response;
      const text = response.text();
      console.log(`✅ ${modelName}: ${text.trim()}`);
    } catch (error) {
      console.log(`❌ ${modelName}: ${error.message}`);
    }
  }
}

testGemini();