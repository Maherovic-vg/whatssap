import { generateChat } from './ollama';

export async function classifyIntent(userMessage, botConfig, chatHistory = []) {
  // Pass available permissions to the LLM so it knows what it is allowed to do.
  const permissions = [];
  if (botConfig.canSearchProducts) permissions.push('PRODUCT_SEARCH');
  if (botConfig.canSendCatalogue) permissions.push('CATALOGUE_REQ');
  if (botConfig.canTakeOrders || botConfig.canGetDeliveryTariffs) permissions.push('ORDER_FLOW');
  if (botConfig.canTrackOrder) permissions.push('TRACKING');
  if (botConfig.canSendStoreInfo) permissions.push('STORE_INFO');

  const systemPrompt = `You are a strict intent classification engine for an e-commerce WhatsApp bot.
Your ONLY job is to read the user's message (and conversation history) and output a JSON object containing the intent.

Available Intents (based on permissions):
- GREETING: Casual greetings like "hello", "salam", "bonjour", or asking for the main menu.
${permissions.includes('PRODUCT_SEARCH') ? '- PRODUCT_SEARCH: Asking for specific products, prices, or availability.' : ''}
${permissions.includes('CATALOGUE_REQ') ? '- CATALOGUE_REQ: Asking to see the store catalogue or list of all items.' : ''}
${permissions.includes('ORDER_FLOW') ? '- ORDER_FLOW: Wants to buy an item or asks for delivery.' : ''}
${permissions.includes('TRACKING') ? '- TRACKING: Asking where their order is, or providing a tracking number.' : ''}
${permissions.includes('STORE_INFO') ? '- STORE_INFO: Asking for physical store address, phone number, or location.' : ''}
- UNKNOWN: Any request outside of these permissions or general chit-chat.

CRITICAL RULE FOR NUMBERS: If the user simply typed a number (like "1" or "2"), look at the last assistant message in the history. If the assistant sent a numbered menu, map their number to the correct intent from that menu.

OUTPUT FORMAT MUST BE EXACTLY VALID JSON:
{
  "intent": "INTENT_NAME",
  "extracted_entities": {
    "product_name": "string or null",
    "tracking_number": "string or null",
    "city": "string or null",
    "address": "string or null"
  }
}
Do not write ANY extra text, ONLY the JSON.`;

  try {
    const messages = [
      { role: 'system', content: systemPrompt },
      // pass history so the LLM can resolve "1" or "2"
      ...chatHistory,
      { role: 'user', content: userMessage }
    ];

    const rawContent = await generateChat(messages, true);

    if (!rawContent) return { intent: 'UNKNOWN', extracted_entities: {} };

    const parsed = JSON.parse(rawContent);
    return parsed;
  } catch (error) {
    console.error("Intent Classification Error:", error);
    return { intent: 'UNKNOWN', extracted_entities: {} };
  }
}
