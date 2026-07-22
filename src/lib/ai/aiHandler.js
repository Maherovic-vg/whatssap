import { prisma } from '@/helpers/db';
import { classifyIntent } from './intentRouter';
import { fetchContextForIntent } from './actions';
import { generateChat } from './ollama';

const I18N = {
  ar: {
    searchProduct: "البحث عن منتج",
    requestCatalogue: "طلب الكتالوج",
    orderFlow: "التحقق من أسعار التوصيل والطلب",
    trackOrder: "تتبع الطلب",
    storeInfo: "موقع المتجر والمعلومات",
    catalogueSent: "إليك أحدث كتالوج لدينا! 📚 أخبرني إذا كنت تريد طلب أي شيء.",
    orderSuccess: "نجاح! تم تأكيد طلبك لـ {product} إلى {city}. رقم التتبع الخاص بك هو *{tracking}*. سنتواصل معك قريبًا!",
    resting: "(أنا حاليًا في وضع الراحة ولا توجد ميزات نشطة لدي.)",
    defaultIntro: "👋 مرحبًا بك في {storeName} !\n أنا {botName} مساعدك الافتراضي. كيف يمكنني مساعدتك اليوم؟",
    unavailable: "عذرًا، هذه الميزة غير متاحة في الوقت الحالي. يرجى المحاولة لاحقًا.",
    unknownFallback: "عذرًا، لم أفهم رسالتك. يرجى اختيار أحد الخيارات."
  },
  fr: {
    searchProduct: "Rechercher un produit",
    requestCatalogue: "Demander le catalogue",
    orderFlow: "Vérifier les tarifs de livraison et commander",
    trackOrder: "Suivre une commande",
    storeInfo: "Emplacement et informations du magasin",
    catalogueSent: "Voici notre dernier catalogue ! 📚 Faites-moi savoir si vous souhaitez commander quelque chose.",
    orderSuccess: "Succès ! Votre commande pour {product} à {city} est confirmée. Votre numéro de suivi est *{tracking}*. Nous vous contacterons bientôt !",
    resting: "(Je suis actuellement en pause et aucune fonctionnalité n'est activée.)",
    defaultIntro: "👋 Bonjour et bienvenue dans {storeName} !\nJe suis {botName}, votre assistant virtuel. Comment puis-je vous aider aujourd'hui ?",
    unavailable: "Désolé, cette fonctionnalité est actuellement indisponible. Veuillez réessayer plus tard.",
    unknownFallback: "Désolé, je n'ai pas compris votre message. Veuillez choisir l'une des options :"
  },
  en: {
    searchProduct: "Search for a product",
    requestCatalogue: "Request Catalogue",
    orderFlow: "Check Delivery Tariffs & Order",
    trackOrder: "Track an order",
    storeInfo: "Store Location & Info",
    catalogueSent: "Here is our latest catalogue! 📚 Let me know if you want to order anything.",
    orderSuccess: "Success! Your order for {product} to {city} is confirmed. Your tracking number is *{tracking}*. We will contact you soon!",
    resting: "(I am currently resting and have no active features enabled.)",
    defaultIntro: "👋 Hello and welcome to {storeName}!\nI'm {botName} your virtual shopping assistant. How can I help you today?",
    unavailable: "Sorry, this feature is currently unavailable. Please try again later.",
    unknownFallback: "Sorry, I didn't understand your message. Please select one of the options."
  }
};

function getTranslation(lang, key, replacements = {}) {
  const langKey = lang.toLowerCase().startsWith('ar') ? 'ar' : lang.toLowerCase().startsWith('fr') ? 'fr' : 'en';
  let text = I18N[langKey][key] || I18N['en'][key];
  for (const [k, v] of Object.entries(replacements)) {
    text = text.replace(`{${k}}`, v);
  }
  return text;
}

export async function processAndReply(userId, customerPhone, userMessage, pushName, chatHistory = []) {
  try {
    // 1. Fetch Bot Config & Store Data
    const config = await prisma.botConfig.findUnique({ where: { userId } });
    if (!config) return null; 
    
    const store = await prisma.store.findUnique({ where: { userId } });
    
    const lang = config.botLanguage || 'en';
    const botName = config.botName && config.botName.trim() !== '' ? config.botName : 'Assistant';
    const defaultStoreNames = { ar: 'متجرنا', fr: 'notre boutique', en: 'our store' };
    const storeName = store && store.name && store.name.trim() !== '' ? store.name : (defaultStoreNames[lang] || 'our store');

    // 2. Classify Intent (First LLM Call)
    let intent, extracted_entities;
    const cleanMsg = userMessage.trim().toLowerCase();
    
    // Lightning fast hardcoded triggers
    // Lightning fast hardcoded triggers
    let menuMap = {};
    let optionCounter = 1;
    if (config.canSearchProducts) menuMap[(optionCounter++).toString()] = 'PRODUCT_SEARCH';
    if (config.canSendCatalogue) menuMap[(optionCounter++).toString()] = 'CATALOGUE_REQ';
    if (config.canTakeOrders || config.canGetDeliveryTariffs) menuMap[(optionCounter++).toString()] = 'ORDER_FLOW';
    if (config.canTrackOrder) menuMap[(optionCounter++).toString()] = 'TRACKING';
    if (config.canSendStoreInfo) menuMap[(optionCounter++).toString()] = 'STORE_INFO';

    if (menuMap[cleanMsg]) {
      intent = menuMap[cleanMsg];
      extracted_entities = {};
    } else if (cleanMsg === 'menu' || cleanMsg === 'hello' || cleanMsg === 'salam' || cleanMsg === 'bonjour' || cleanMsg === 'مرحبا') {
      intent = 'GREETING';
      extracted_entities = {};
    } else if (cleanMsg.includes('request catalogue') || cleanMsg.includes('طلب الكتالوج') || cleanMsg.includes('demander le catalogue')) {
      intent = 'CATALOGUE_REQ';
      extracted_entities = {};
    } else if (cleanMsg.includes('search for a product') || cleanMsg.includes('البحث عن منتج') || cleanMsg.includes('rechercher un produit')) {
      intent = 'PRODUCT_SEARCH';
      extracted_entities = {};
    } else if (cleanMsg.includes('check delivery') || cleanMsg.includes('التحقق من أسعار') || cleanMsg.includes('tarifs de livraison')) {
      intent = 'ORDER_FLOW';
      extracted_entities = {};
    } else if (cleanMsg.includes('store location') || cleanMsg.includes('موقع المتجر') || cleanMsg.includes('emplacement')) {
      intent = 'STORE_INFO';
      extracted_entities = {};
    } else if (cleanMsg.includes('track an order') || cleanMsg.includes('تتبع الطلب') || cleanMsg.includes('suivre une commande')) {
      intent = 'TRACKING';
      extracted_entities = {};
    } else {
      const classification = await classifyIntent(userMessage, config, chatHistory);
      intent = classification.intent;
      extracted_entities = classification.extracted_entities;
    }
    
    console.log("AI Handler classified intent:", intent, extracted_entities);

    // 3. FAST PATHS - Bypass the second LLM generation entirely for speed (1-2s total latency)
    if (intent === 'GREETING' || intent === 'UNKNOWN') {
      let menuText = "";
      let counter = 1;
      
      if (config.canSearchProducts) {
        menuText += `*${counter++}.* ${getTranslation(lang, 'searchProduct')}\n`;
      }
      if (config.canSendCatalogue) {
        menuText += `*${counter++}.* ${getTranslation(lang, 'requestCatalogue')}\n`;
      }
      if (config.canTakeOrders || config.canGetDeliveryTariffs) {
        menuText += `*${counter++}.* ${getTranslation(lang, 'orderFlow')}\n`;
      }
      if (config.canTrackOrder) {
        menuText += `*${counter++}.* ${getTranslation(lang, 'trackOrder')}\n`;
      }
      if (config.canSendStoreInfo) {
        menuText += `*${counter++}.* ${getTranslation(lang, 'storeInfo')}\n`;
      }
      
      // Force perfectly translated intro for maximum speed (removes slow LLM translation of custom text)
      let welcome = getTranslation(lang, 'defaultIntro', { botName, storeName });
      
      const promptText = lang === 'ar' ? 'يرجى الرد برقم:' : lang === 'fr' ? 'Veuillez répondre avec un numéro :' : 'Please reply with a number:';
      const menuMessage = `${welcome}\n\n👇 ${promptText}\n\n${menuText}`;
      
      if (menuText === "") {
        const restingMsg = welcome + "\n\n" + getTranslation(lang, 'resting');
        if (intent === 'UNKNOWN') {
           return { texts: [getTranslation(lang, 'unknownFallback'), restingMsg], intent };
        }
        return { text: restingMsg, intent };
      }
      
      if (intent === 'UNKNOWN') {
        const unknownMsg = getTranslation(lang, 'unknownFallback');
        return { texts: [unknownMsg, menuMessage], intent };
      }
      
      return { text: menuMessage, intent };
    }

    if (intent === 'CATALOGUE_REQ') {
      return { text: getTranslation(lang, 'catalogueSent'), intent: 'CATALOGUE_REQ' };
    }

    // Since the user requested only the catalogue to work for now:
    if (['PRODUCT_SEARCH', 'ORDER_FLOW', 'TRACKING', 'STORE_INFO'].includes(intent)) {
      return { text: getTranslation(lang, 'unavailable'), intent };
    }

    if (intent === 'ORDER_FLOW') {
      if (extracted_entities.address && extracted_entities.city && extracted_entities.product_name) {
        const tracking = 'ORD-' + Math.random().toString(36).substring(2, 8).toUpperCase();
        await prisma.order.create({
          data: {
            userId,
            customerPhone,
            trackingNumber: tracking,
            shippingCity: extracted_entities.city,
            shippingAddress: extracted_entities.address,
            status: "PENDING CONFIRMATION"
          }
        });
        return { text: getTranslation(lang, 'orderSuccess', { product: extracted_entities.product_name, city: extracted_entities.city, tracking }), intent: 'ORDER_FLOW' };
      }
    }

    // 4. COMPLEX PATHS - Need DB Context & Second LLM Call
    const dbContext = await fetchContextForIntent(intent, extracted_entities, userId);
    const systemPrompt = buildFinalPrompt(intent, config, dbContext, pushName);
    
    const finalResponse = await generateChat([
      { role: 'system', content: systemPrompt },
      ...chatHistory.slice(-2),
      { role: 'user', content: userMessage }
    ], false);

    return { text: finalResponse, intent };

  } catch (error) {
    console.error("AI Handler Error:", error);
    return null;
  }
}

function buildFinalPrompt(intent, config, dbContext, pushName) {
  const language = config.botLanguage || 'English';
  let prompt = `You are an AI customer service assistant named "${config.botName || 'Assistant'}" for an e-commerce store. 
You are talking to a customer named "${pushName || 'Customer'}".

CRITICAL LANGUAGE RULE: YOU MUST REPLY ENTIRELY IN ${language}. DO NOT USE ENGLISH UNLESS ${language} IS ENGLISH. ALL TEXT, GREETINGS, AND APOLOGIES MUST BE IN ${language}.

CRITICAL RULES:
1. DO NOT INVENT PRICES, PRODUCTS, OR TRACKING DATA. ONLY USE THE DATA PROVIDED BELOW. IF DATA IS MISSING, SAY YOU DON'T KNOW.
2. STRICTLY BUSINESS ONLY: You must NEVER answer questions outside the context of this e-commerce business. If a user asks about politics, programming, math, jokes, or general knowledge, politely refuse and state that you are a store assistant.

`;

  switch (intent) {
    case 'PRODUCT_SEARCH':
      prompt += `The user is asking about a product.
Database results: ${JSON.stringify(dbContext.foundProducts || [])}
If the array is empty, politely tell them we don't have that product right now.
If it has products, tell them the price and availability exactly as listed in the JSON.`;
      break;

    case 'STORE_INFO':
      prompt += `The user wants to know about the store location or contact details.
Store details: ${JSON.stringify(dbContext.storeInfo || {})}
Provide the address and phone number cleanly.`;
      break;

    case 'ORDER_FLOW':
      prompt += `The user wants to buy something or asks about delivery.
Delivery Tariffs: ${JSON.stringify(dbContext.deliveryTariffs || [])}
Explain the delivery fees for their city based ONLY on this list. If their city isn't in the list, tell them delivery might not be available there.
CRITICAL: If they want to order, ask them nicely to provide their EXACT shipping address and the product name so you can confirm the order.`;
      break;

    case 'TRACKING':
      prompt += `The user is asking to track an order.
Order Status: ${JSON.stringify(dbContext.orderStatus || {})}
If the status is empty, tell them you couldn't find an order with that tracking number.
If the status is present, tell them the exact status.`;
      break;
      
    case 'UNKNOWN':
    default:
      const intro = (config.welcomeMessage || `Hello, I am ${config.botName || 'the assistant'}.`).replace('${botName}', config.botName || 'our store');
      prompt += `The user said something you didn't understand, or asked something completely outside your e-commerce permissions.
Politely apologize and introduce yourself using exactly this phrase: "${intro}".
Then, ask them to type "Menu" to see what you can do.
REMEMBER: Translate your apology and the instruction to type "Menu" into ${language}, but keep the introduction phrase exactly as provided.`;
      break;
  }

  return prompt;
}
