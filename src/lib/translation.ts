export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "as", name: "Assamese", nativeName: "অসমীয়া" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা" },
  { code: "brx", name: "Bodo", nativeName: "बर'" },
  { code: "doi", name: "Dogri", nativeName: "डोगरी" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
  { code: "ks", name: "Kashmiri", nativeName: "کٲشुर" },
  { code: "kok", name: "Konkani", nativeName: "कोंकणी" },
  { code: "mai", name: "Maithili", nativeName: "मैथिली" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം" },
  { code: "mni", name: "Manipuri", nativeName: "মৈতৈলোন্" },
  { code: "mr", name: "Marathi", nativeName: "मराठी" },
  { code: "ne", name: "Nepali", nativeName: "नेपाली" },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ" },
  { code: "sa", name: "Sanskrit", nativeName: "संस्कृतम्" },
  { code: "sat", name: "Santali", nativeName: "संताली" },
  { code: "sd", name: "Sindhi", nativeName: "سنڌي" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు" },
  { code: "ur", name: "Urdu", nativeName: "اردو" }
];

// Instantly accessible static UI dictionary for common phrases to guarantee high-performance layout loads
export const UI_LOCALIZATION: Record<string, Record<string, string>> = {
  English: {
    "Community Hero": "Community Hero",
    "Hyperlocal Problem Solver": "Hyperlocal Problem Solver",
    "Feed & Map": "Feed & Map",
    "Dashboard": "Dashboard",
    "AI Predictions": "AI Predictions",
    "Leaderboard": "Leaderboard",
    "AI Helper": "AI Helper",
    "Post Local Issue": "Post Local Issue",
    "Make Your Neighborhood Better, Together": "Make Your Neighborhood Better, Together",
    "Civic Filters": "Civic Filters",
    "Report Feed": "Report Feed",
    "Upvote / Verify Issue": "Upvote / Verify Issue",
    "Report Discrepancy": "Report Discrepancy",
    "Simulate Repair Crew": "Simulate Repair Crew"
  },
  Hindi: {
    "Community Hero": "सामुदायिक नायक (Community Hero)",
    "Hyperlocal Problem Solver": "स्थानीय समस्या समाधानकर्ता",
    "Feed & Map": "फ़ीड और मानचित्र",
    "Dashboard": "डैशबोर्ड",
    "AI Predictions": "एआई भविष्यवाणियाँ",
    "Leaderboard": "लीडरबोर्ड",
    "AI Helper": "एआई सहायक",
    "Post Local Issue": "स्थानीय समस्या पोस्ट करें",
    "Make Your Neighborhood Better, Together": "मिलकर अपने पड़ोस को बेहतर बनाएं",
    "Civic Filters": "नागरिक फ़िल्टर",
    "Report Feed": "रिपोर्ट फ़ीड",
    "Upvote / Verify Issue": "समर्थन / समस्या सत्यापित करें",
    "Report Discrepancy": "विसंगति की रिपोर्ट करें",
    "Simulate Repair Crew": "मरम्मत दल सिम्युलेट करें"
  },
  Bengali: {
    "Community Hero": "কমিউনিটি হিরো (Community Hero)",
    "Hyperlocal Problem Solver": "স্থানীয় সমস্যা সমাধানকারী",
    "Feed & Map": "ফিড এবং মানচিত্র",
    "Dashboard": "ড্যাশবোর্ড",
    "AI Predictions": "এআই পূর্বাভাস",
    "Leaderboard": "লিডারবোর্ড",
    "AI Helper": "এআই সহকারী",
    "Post Local Issue": "স্থানীয় সমস্যা পোস্ট করুন",
    "Make Your Neighborhood Better, Together": "একত্রে আপনার চারপাশ উন্নত করুন",
    "Civic Filters": "নাগরিক ফিল্টার",
    "Report Feed": "রিপোর্ট ফিড",
    "Upvote / Verify Issue": "ভোট দিন / যাচাই করুন",
    "Report Discrepancy": "অমিল রিপোর্ট করুন",
    "Simulate Repair Crew": "মেরামত কর্মী সিমুলেট করুন"
  },
  Kannada: {
    "Community Hero": "ಕಮ್ಯುನಿಟಿ ಹೀರೊ",
    "Hyperlocal Problem Solver": "ಸ್ಥಳೀಯ ಸಮಸ್ಯೆ ನಿವಾರಕ",
    "Feed & Map": "ಫೀಡ್ ಮತ್ತು ನಕ್ಷೆ",
    "Dashboard": "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    "AI Predictions": "AI ಮುನ್ಸೂಚನೆಗಳು",
    "Leaderboard": "ಲೀಡರ್‌ಬೋರ್ಡ್",
    "AI Helper": "AI ಸಹಾಯಕ",
    "Post Local Issue": "ಸ್ಥಳೀಯ ಸಮಸ್ಯೆ ಸಲ್ಲಿಸಿ",
    "Make Your Neighborhood Better, Together": "ಒಟ್ಟಾಗಿ ನಮ್ಮ ನೆರೆಹೊರೆಯನ್ನು ಕರ್ತವ್ಯವಾಗಿಸೋಣ",
    "Civic Filters": "ನಾಗರಿಕ ಫಿಲ್ಟರ್‌ಗಳು",
    "Report Feed": "ವರದಿಗಳ ಫೀಡ್",
    "Upvote / Verify Issue": "ಮತ ನೀಡಿ / ಪರಿಶೀಲಿಸಿ",
    "Report Discrepancy": "ದೋಷ ವರದಿ ಮಾಡಿ",
    "Simulate Repair Crew": "ದುರಸ್ತಿ ತಂಡವನ್ನು ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಿ"
  },
  Tamil: {
    "Community Hero": "சமூக நாயகன்",
    "Hyperlocal Problem Solver": "உள்ளூர் பிரச்சனை தீர்ப்பாளர்",
    "Feed & Map": "ஊட்டம் & வரைபடம்",
    "Dashboard": "டாஷ்போர்டு",
    "AI Predictions": "AI கணிப்புகள்",
    "Leaderboard": "மதிப்பீட்டுப் பலகை",
    "AI Helper": "AI உதவியாளர்",
    "Post Local Issue": "உள்ளூர் பிரச்சனை பதிவிடுக",
    "Make Your Neighborhood Better, Together": "ஒன்றாக இணைந்து நமது பகுதியை மேம்படுத்துவோம்",
    "Civic Filters": "வடிகட்டிகள்",
    "Report Feed": "புகார் பட்டியல்",
    "Upvote / Verify Issue": "ஆதரி / சரிபார்",
    "Report Discrepancy": "முரண்பாட்டைப் புகாரளி",
    "Simulate Repair Crew": "பழுதுபார்க்கும் குழுவை உருவாக்கு"
  },
  Telugu: {
    "Community Hero": "కమ్యూనిటీ హీరో",
    "Hyperlocal Problem Solver": "స్థానిక సమస్యల పరిష్కర్త",
    "Feed & Map": "ఫీడ్ & మ్యాప్",
    "Dashboard": "డాష్‌బోర్డ్",
    "AI Predictions": "AI అంచనాలు",
    "Leaderboard": "లీడర్‌బోర్డ్",
    "AI Helper": "AI సహాయకుడు",
    "Post Local Issue": "స్థానిక సమస్యను జోడించండి",
    "Make Your Neighborhood Better, Together": "కలిసికట్టుగా మన ప్రాంతాన్ని బాగు చేసుకుందాం",
    "Civic Filters": "ఫిల్టర్లు",
    "Report Feed": "నివేదికలు",
    "Upvote / Verify Issue": "మద్దతు ఇవ్వండి / ధృవీకరించండి",
    "Report Discrepancy": "వ్యత్యాసాన్ని నివేదించండి",
    "Simulate Repair Crew": "సిబ్బందిని అనుకరించండి"
  },
  Marathi: {
    "Community Hero": "कम्युनिटी हिरो",
    "Hyperlocal Problem Solver": "स्थानिक समस्या निवारक",
    "Feed & Map": "फीड आणि नकाशा",
    "Dashboard": "डॅशबोर्ड",
    "AI Predictions": "AI अंदाज",
    "Leaderboard": "लीडरबोर्ड",
    "AI Helper": "AI मदतनीस",
    "Post Local Issue": "स्थानिक समस्या नोंदवा",
    "Make Your Neighborhood Better, Together": "एकत्र येऊन आपला परिसर सुंदर बनवूया",
    "Civic Filters": "नागरी फिल्टर",
    "Report Feed": "तक्रार फीड",
    "Upvote / Verify Issue": "समर्थन द्या / पडताळणी करा",
    "Report Discrepancy": "विसंगती नोंदवा",
    "Simulate Repair Crew": "दुरुस्ती पथक सिम्युलेट करा"
  },
  Urdu: {
    "Community Hero": "کمیونٹی ہیرو",
    "Hyperlocal Problem Solver": "مقامی مسائل کا حل کار",
    "Feed & Map": "فیڈ اور نقشہ",
    "Dashboard": "ڈیش بورڈ",
    "AI Predictions": "مصنوعی ذہانت کی پیش گوئیاں",
    "Leaderboard": "لیڈر بورڈ",
    "AI Helper": "اے آئی مددگار",
    "Post Local Issue": "مقامی مسئلہ درج کریں",
    "Make Your Neighborhood Better, Together": "مل کر اپنے پڑوس کو بہتر بنائیں",
    "Civic Filters": "فلٹرز",
    "Report Feed": "رپورٹس فیڈ",
    "Upvote / Verify Issue": "حمایت / تصدیق کریں",
    "Report Discrepancy": "خرابی کی اطلاع دیں"
  },
  Gujarati: {
    "Community Hero": "કોમ્યુનિટી હીરો",
    "Hyperlocal Problem Solver": "સ્થાનિક સમસ્યા નિવારક",
    "Feed & Map": "ફીડ અને નકશો",
    "Dashboard": "ડેશબોર્ડ",
    "AI Predictions": "AI આગાહીઓ",
    "Leaderboard": "લીડરબોર્ડ",
    "AI Helper": "AI સહાયક",
    "Post Local Issue": "સ્થાનિક સમસ્યા ઉમેરો",
    "Make Your Neighborhood Better, Together": "સાથે મળીને આપણો વિસ્તાર સુંદર બનાવીએ",
    "Civic Filters": "નાગરિક ફિલ્ટર્સ",
    "Report Feed": "રિપોર્ટ ફીડ",
    "Upvote / Verify Issue": "ટેકો આપો / ચકાસો",
    "Report Discrepancy": "વિસંગતતા રિપોર્ટ કરો"
  },
  Malayalam: {
    "Community Hero": "കമ്മ്യൂണിറ്റി ഹീറോ",
    "Hyperlocal Problem Solver": "പ്രാദേശിക പ്രശ്ന പരിഹാരകൻ",
    "Feed & Map": "ഫീഡ് & മാപ്പ്",
    "Dashboard": "ഡാഷ്ബോർഡ്",
    "AI Predictions": "AI പ്രവചനങ്ങൾ",
    "Leaderboard": "ലീഡർബോർഡ്",
    "AI Helper": "AI സഹായി",
    "Post Local Issue": "പ്രാദേശിക പ്രശ്നം പങ്കുവെക്കുക",
    "Make Your Neighborhood Better, Together": "ഒരുമിച്ച് നമ്മുടെ പ്രദേശത്തെ മികച്ചതാക്കാം",
    "Civic Filters": "ഫിൽട്ടറുകൾ",
    "Report Feed": "റിപ്പോർട്ടുകൾ",
    "Upvote / Verify Issue": "പിന്തുണയ്ക്കുക / സാക്ഷ്യപ്പെടുത്തുക",
    "Report Discrepancy": "വ്യത്യാസം റിപ്പോർട്ട് ചെയ്യുക"
  },
  Odia: {
    "Community Hero": "କମ୍ୟୁନିଟି ହିରୋ",
    "Hyperlocal Problem Solver": "ସ୍ଥାନୀୟ ସମସ୍ୟା ସମାଧାନକାରୀ",
    "Feed & Map": "ଫିଡ୍ ଏବଂ ମାନଚିତ୍ର",
    "Dashboard": "ଡ୍ୟାସବୋର୍ଡ",
    "AI Predictions": "AI ପୂର୍ବାନୁମାନ",
    "Leaderboard": "ଲିଡରବୋର୍ଡ",
    "AI Helper": "AI ସାହାଯ୍ୟକାରୀ",
    "Post Local Issue": "ସ୍ଥାନୀୟ ସମସ୍ୟା ଦାଖଲ କରନ୍ତୁ",
    "Make Your Neighborhood Better, Together": "ମିଳିମିଶି ଆମ ଅଞ୍ಚଳକୁ ସୁନ୍ଦର କରିବା",
    "Civic Filters": "ନାଗରିକ ଫିଲ୍ଟର୍",
    "Report Feed": "ରିପୋର୍ଟ ଫିଡ୍",
    "Upvote / Verify Issue": "ସମର୍ଥନ କରନ୍ତୁ / ଯାଞ୍ଚ କରନ୍ତୁ",
    "Report Discrepancy": "ତ୍ରୁଟି ରିପୋର୍ଟ କରନ୍ତୁ"
  },
  Punjabi: {
    "Community Hero": "ਕਮਿਊਨਿਟੀ ਹੀਰੋ",
    "Hyperlocal Problem Solver": "ਸਥਾਨਕ ਸਮੱਸਿਆ ਹੱਲ ਕਰਤਾ",
    "Feed & Map": "ਫ਼ੀਡ ਅਤੇ ਨਕਸ਼ਾ",
    "Dashboard": "ਡੈਸ਼ਬੋਰਡ",
    "AI Predictions": "AI ਭਵਿੱਖਬਾਣੀਆਂ",
    "Leaderboard": "ਲੀਡਰਬੋਰਡ",
    "AI Helper": "AI ਸਹਾਇਕ",
    "Post Local Issue": "ਸਥਾਨਕ ਸਮੱਸਿਆ ਦਰਜ ਕਰੋ",
    "Make Your Neighborhood Better, Together": "ਆਪਣੇ ਗੁਆਂਢ ਨੂੰ ਮਿਲ ਕੇ ਬਿਹਤਰ ਬਣਾਓ",
    "Civic Filters": "ਨਾਗਰਿਕ ਫਿਲਟਰ",
    "Report Feed": "ਰਿਪੋਰਟ ਫ਼ੀਡ",
    "Upvote / Verify Issue": "ਸਹਿਮਤ / ਤਸਦੀਕ ਕਰੋ",
    "Report Discrepancy": "ਗਲਤੀ ਦੀ ਰਿਪੋਰਟ ਕਰੋ"
  },
  Sanskrit: {
    "Community Hero": "समुदाय नायकः",
    "Hyperlocal Problem Solver": "स्थानिक समस्या निवारकः",
    "Feed & Map": "सूची पत्रं च मानचित्रम्",
    "Dashboard": "डैशबोर्ड",
    "AI Predictions": "एआई भविष्यवाणयः",
    "Leaderboard": "योग्यता फलकम्",
    "AI Helper": "एआई सहायकः",
    "Post Local Issue": "स्थानिक समस्यां प्रेषयतु",
    "Make Your Neighborhood Better, Together": "मिलित्वा स्वदेशं उत्तमं कुर्मः",
    "Civic Filters": "नागरिक शोधकाः",
    "Report Feed": "वृत्तान्त सूची",
    "Upvote / Verify Issue": "समर्थनम् / प्रमाणीकरणं कुर्मः"
  }
};

// Global Translation Memory Cache for on-the-fly Gemini requests.
// Key format: "targetLanguage:originalText" -> translated text
const clientTranslationCache: Record<string, string> = {};

/**
 * Performs dynamic on-the-fly translation of any string into the chosen target language.
 * Uses local fast-lookup static dictionaries when available, otherwise hits the server's Gemini cache.
 */
export async function getTranslation(text: string, targetLanguage: string): Promise<string> {
  if (!text || !text.trim() || !targetLanguage || targetLanguage.toLowerCase() === "english") {
    return text;
  }

  // 1. Check static localization dictionary first
  const staticDict = UI_LOCALIZATION[targetLanguage];
  if (staticDict && staticDict[text]) {
    return staticDict[text];
  }

  // 2. Check client-side memory cache
  const cacheKey = `${targetLanguage}:${text.trim().toLowerCase()}`;
  if (clientTranslationCache[cacheKey]) {
    return clientTranslationCache[cacheKey];
  }

  // 3. Request translation from Express server-side Gemini gateway
  try {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, targetLanguage })
    });
    if (res.ok) {
      const data = await res.json();
      const translated = data.translatedText || text;
      clientTranslationCache[cacheKey] = translated;
      return translated;
    }
  } catch (err) {
    console.error(`Translation fetch error for ${targetLanguage}:`, err);
  }

  return text;
}

/**
 * Translates an array of strings in a single batch server roundtrip.
 */
export async function getBatchTranslations(texts: string[], targetLanguage: string): Promise<string[]> {
  if (!texts || texts.length === 0 || !targetLanguage || targetLanguage.toLowerCase() === "english") {
    return texts;
  }

  const results: string[] = [];
  const missingIndices: number[] = [];
  const missingTexts: string[] = [];

  // Try static dict & client cache first
  texts.forEach((txt, idx) => {
    const staticDict = UI_LOCALIZATION[targetLanguage];
    if (staticDict && staticDict[txt]) {
      results[idx] = staticDict[txt];
      return;
    }
    const cacheKey = `${targetLanguage}:${txt.trim().toLowerCase()}`;
    if (clientTranslationCache[cacheKey]) {
      results[idx] = clientTranslationCache[cacheKey];
      return;
    }

    missingIndices.push(idx);
    missingTexts.push(txt);
  });

  if (missingTexts.length === 0) {
    return results;
  }

  // Batch-fetch remnants from server
  try {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texts: missingTexts, targetLanguage })
    });
    if (res.ok) {
      const data = await res.json();
      const serverTranslations: string[] = data.translatedTexts || missingTexts;
      
      serverTranslations.forEach((translated, fetchIdx) => {
        const originalIdx = missingIndices[fetchIdx];
        results[originalIdx] = translated;
        
        // Cache it
        const originalText = missingTexts[fetchIdx];
        const cacheKey = `${targetLanguage}:${originalText.trim().toLowerCase()}`;
        clientTranslationCache[cacheKey] = translated;
      });
    }
  } catch (err) {
    console.error("Batch translation fetch error:", err);
    // Fill with fallback originals
    missingIndices.forEach((origIdx, fetchIdx) => {
      results[origIdx] = missingTexts[fetchIdx];
    });
  }

  // Fill in any gaps
  for (let i = 0; i < texts.length; i++) {
    if (results[i] === undefined) {
      results[i] = texts[i];
    }
  }

  return results;
}
