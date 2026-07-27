export type Language = "en" | "hi";

export const translations = {
  en: {
    appName: "Medical Report Assistant",
    nav_reports: "Reports",
    nav_chat: "Chat",
    nav_admin: "Admin",
    nav_logout: "Log out",
    landing_tagline: "Understand your medical reports, in plain language.",
    landing_subtext:
      "Upload a PDF, ask questions in your own words, and get clear, cited answers -- in English or Hindi, by text or by voice.",
    landing_cta_start: "Get started free",
    landing_cta_login: "Sign in",
    landing_feature_rag_title: "Ask anything about your report",
    landing_feature_rag_desc:
      "Our AI reads your uploaded report and answers your questions with cited excerpts -- no guessing.",
    landing_feature_voice_title: "Speak instead of typing",
    landing_feature_voice_desc:
      "Record your question and hear the answer read back to you -- useful when reading small print is hard.",
    landing_feature_summary_title: "Plain-language summaries",
    landing_feature_summary_desc:
      "Key findings, flagged values, and a simple explanation of what your report actually means.",
    landing_disclaimer_title: "Informational only",
    dashboard_title: "Your reports",
    dashboard_subtitle: "Upload a PDF to start chatting with it.",
    dashboard_upload: "Upload report",
    dashboard_search_placeholder: "Search reports by filename...",
    dashboard_empty: "No reports yet. Upload your first PDF to get started.",
    dashboard_chat: "Chat",
    dashboard_insights: "Activity overview",
    dashboard_reports_over_time: "Reports uploaded",
    dashboard_questions_asked: "Questions asked",
    login_title: "Welcome back",
    login_subtitle: "Sign in to chat with your medical reports.",
    login_no_account: "Don't have an account?",
    login_create: "Create one",
    register_title: "Create your account",
    register_subtitle: "Upload reports and get clear answers in minutes.",
    register_have_account: "Already have an account?",
    register_signin: "Sign in",
    disclaimer:
      "This application provides informational assistance only and is not a substitute for professional medical advice, diagnosis, or treatment.",
  },
  hi: {
    appName: "मेडिकल रिपोर्ट असिस्टेंट",
    nav_reports: "रिपोर्ट्स",
    nav_chat: "चैट",
    nav_admin: "एडमिन",
    nav_logout: "लॉग आउट",
    landing_tagline: "अपनी मेडिकल रिपोर्ट को आसान भाषा में समझें।",
    landing_subtext:
      "PDF अपलोड करें, अपने शब्दों में सवाल पूछें, और स्पष्ट, सोर्स-सहित जवाब पाएं -- अंग्रेज़ी या हिंदी में, टेक्स्ट या आवाज़ से।",
    landing_cta_start: "मुफ़्त शुरू करें",
    landing_cta_login: "साइन इन करें",
    landing_feature_rag_title: "अपनी रिपोर्ट के बारे में कुछ भी पूछें",
    landing_feature_rag_desc:
      "हमारा AI आपकी अपलोड की गई रिपोर्ट पढ़ता है और सोर्स के साथ जवाब देता है -- कोई अंदाज़ा नहीं।",
    landing_feature_voice_title: "टाइप करने के बजाय बोलें",
    landing_feature_voice_desc:
      "अपना सवाल रिकॉर्ड करें और जवाब सुनें -- जब छोटे अक्षर पढ़ना मुश्किल हो तो उपयोगी।",
    landing_feature_summary_title: "आसान भाषा में सारांश",
    landing_feature_summary_desc:
      "मुख्य निष्कर्ष, चिह्नित मान, और आपकी रिपोर्ट का सरल मतलब।",
    landing_disclaimer_title: "केवल जानकारी के लिए",
    dashboard_title: "आपकी रिपोर्ट्स",
    dashboard_subtitle: "चैट शुरू करने के लिए एक PDF अपलोड करें।",
    dashboard_upload: "रिपोर्ट अपलोड करें",
    dashboard_search_placeholder: "फ़ाइल नाम से रिपोर्ट खोजें...",
    dashboard_empty: "अभी कोई रिपोर्ट नहीं है। शुरू करने के लिए अपनी पहली PDF अपलोड करें।",
    dashboard_chat: "चैट",
    dashboard_insights: "एक्टिविटी ओवरव्यू",
    dashboard_reports_over_time: "अपलोड की गई रिपोर्ट्स",
    dashboard_questions_asked: "पूछे गए सवाल",
    login_title: "वापसी पर स्वागत है",
    login_subtitle: "अपनी मेडिकल रिपोर्ट्स के साथ चैट करने के लिए साइन इन करें।",
    login_no_account: "खाता नहीं है?",
    login_create: "बनाएं",
    register_title: "अपना खाता बनाएं",
    register_subtitle: "रिपोर्ट अपलोड करें और मिनटों में स्पष्ट जवाब पाएं।",
    register_have_account: "पहले से खाता है?",
    register_signin: "साइन इन करें",
    disclaimer:
      "यह एप्लिकेशन केवल जानकारी के लिए सहायता प्रदान करता है और यह पेशेवर चिकित्सा सलाह, निदान या उपचार का विकल्प नहीं है।",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;
