export async function generateChat(messages, jsonMode = false) {
  try {
    const response = await fetch('http://127.0.0.1:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3:8b', // As requested by user
        messages,
        stream: false,
        format: jsonMode ? 'json' : undefined,
        options: {
          num_predict: jsonMode ? 50 : 200,
          temperature: 0.3 // Make it highly deterministic and fast
        }
      })
    });

    if (!response.ok) {
      console.error("Ollama HTTP error:", response.status);
      return null;
    }

    const data = await response.json();
    return data.message.content;
  } catch (error) {
    console.error("Ollama API Error. Is Ollama running on localhost:11434?", error);
    return null;
  }
}
