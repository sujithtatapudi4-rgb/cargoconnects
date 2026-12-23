import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const SITE_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "te", label: "తెలుగు" },
] as const;
export type SiteLanguage = (typeof SITE_LANGUAGES)[number]["code"];

const en = {
  navHow: "How it works",
  navFind: "Find cargo",
  navCompanies: "For companies",
  company: "Company",
  driver: "Driver / Vehicle Owner",
  driverShort: "Driver",
  dashboard: "My dashboard",
  heroTitle: "Good loads. Safer destinations.",
  heroText:
    "CargoConnect brings together companies that need goods moved and the drivers and vehicle owners who can take the right orders, matched by location, language and vehicle.",
  heroPrompt: "Choose how you want to start:",
};

type Dictionary = typeof en;

const dictionaries: Record<SiteLanguage, Dictionary> = {
  en,
  hi: {
    navHow: "यह कैसे काम करता है",
    navFind: "माल खोजें",
    navCompanies: "कंपनियों के लिए",
    company: "कंपनी",
    driver: "ड्राइवर / वाहन मालिक",
    driverShort: "ड्राइवर",
    dashboard: "मेरा डैशबोर्ड",
    heroTitle: "अच्छा माल. सुरक्षित मंज़िल.",
    heroText:
      "CargoConnect माल भेजने वाली कंपनियों को उन ड्राइवरों और वाहन मालिकों से जोड़ता है जो सही ऑर्डर ले सकते हैं — स्थान, भाषा और वाहन के आधार पर।",
    heroPrompt: "आप कैसे शुरू करना चाहते हैं:",
  },
  te: {
    navHow: "ఇది ఎలా పనిచేస్తుంది",
    navFind: "సరుకు వెతకండి",
    navCompanies: "కంపెనీల కోసం",
    company: "కంపెనీ",
    driver: "డ్రైవర్ / వాహన యజమాని",
    driverShort: "డ్రైవర్",
    dashboard: "నా డాష్‌బోర్డ్",
    heroTitle: "మంచి లోడ్లు. సురక్షిత గమ్యాలు.",
    heroText:
      "సరుకు రవాణా అవసరమైన కంపెనీలను, సరైన ఆర్డర్లు తీసుకోగల డ్రైవర్లు మరియు వాహన యజమానులతో CargoConnect కలుపుతుంది — ప్రాంతం, భాష, వాహనం ఆధారంగా.",
    heroPrompt: "మీరు ఎలా మొదలుపెట్టాలనుకుంటున్నారు:",
  },
};

const STORAGE_KEY = "cc.site-language";

const LanguageContext = createContext<{
  language: SiteLanguage;
  setLanguage: (language: SiteLanguage) => void;
  t: Dictionary;
}>({ language: "en", setLanguage: () => {}, t: en });

function isSiteLanguage(value: unknown): value is SiteLanguage {
  return SITE_LANGUAGES.some((l) => l.code === value);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<SiteLanguage>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isSiteLanguage(saved)) setLanguageState(saved);
  }, []);

  const setLanguage = (next: SiteLanguage) => {
    setLanguageState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: dictionaries[language] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
