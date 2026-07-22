import { generateChat } from './src/lib/ai/ollama.js';

async function test() {
  const welcome = "Hello and welcome to our store! I'm your virtual shopping assistant.";
  const lang = "Arabic";
  
  console.log("Calling ollama...");
  const translatedMsg = await generateChat([
     { role: 'user', content: `Translate this text to Arabic: "${welcome}"` }
  ], false);
  
  console.log("Output:");
  console.log(translatedMsg);
}

test();
