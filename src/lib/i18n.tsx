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
  tagline: "Transport marketplace",
  howTitle: "Two sides. One connection.",
  howText:
    "Companies post what needs moving. Drivers and vehicle owners find the orders they can take. CargoConnect matches both by city, language and vehicle.",
  driverCardTitle: "Drivers / Vehicle Owners",
  driverCardText: "List your vehicle once and find orders that fit it.",
  driverPoints: [
    "Create a profile with your vehicle, capacity and languages",
    "See orders picked up in your city or service areas",
    "Call or email the company and express interest",
  ],
  driverCta: "Sign up as a driver",
  companyCardTitle: "Companies",
  companyCardText: "Post an order and reach drivers who can carry it.",
  companyPoints: [
    "Post an order with pickup, delivery, cargo, weight and date",
    "See registered drivers near the pickup with a suitable vehicle",
    "Contact drivers directly by phone or email",
  ],
  companyCta: "Sign up as a company",
  samplesTitle: "Explore sample loads",
  samplesText:
    "These are examples that show what an order looks like. They are samples, not verified live jobs. Sign in as a driver to see real orders from registered companies.",
  searchLabel: "Search sample loads",
  searchPlaceholder: "Search by city or goods",
  truckLabel: "Truck type",
  allTrucks: "All truck types",
  noSamplesTitle: "No sample loads match your search",
  noSamplesText: "Try a different city or choose “All truck types”.",
  sample: "Sample",
  open: "Open",
  tonnes: "tonnes",
  sampleBudget: "Sample budget",
  ctaTitle: "Your next connection starts here.",
  ctaText:
    "Create a company account, post your first order and see which registered drivers can take it.",
  ctaButton: "Create a company account",
  footerText:
    "A transport marketplace that connects companies needing goods moved with drivers and vehicle owners who can take suitable orders.",
  footerExplore: "Explore",
  footerAccounts: "Accounts",
  companyLogin: "Company login",
  driverLogin: "Driver / Vehicle Owner login",
  footerNote: "© CargoConnect. Matching uses the city text you save, not GPS.",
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
    tagline: "ट्रांसपोर्ट मार्केटप्लेस",
    howTitle: "दो पक्ष. एक जुड़ाव.",
    howText:
      "कंपनियाँ बताती हैं कि क्या माल भेजना है. ड्राइवर और वाहन मालिक वे ऑर्डर ढूँढते हैं जो वे ले सकते हैं. CargoConnect दोनों को शहर, भाषा और वाहन के आधार पर मिलाता है.",
    driverCardTitle: "ड्राइवर / वाहन मालिक",
    driverCardText: "अपना वाहन एक बार दर्ज करें और उसके लायक ऑर्डर पाएँ.",
    driverPoints: [
      "अपने वाहन, क्षमता और भाषाओं के साथ प्रोफ़ाइल बनाएँ",
      "अपने शहर या सेवा क्षेत्रों से उठने वाले ऑर्डर देखें",
      "कंपनी को फ़ोन या ईमेल करें और रुचि जताएँ",
    ],
    driverCta: "ड्राइवर के रूप में साइन अप करें",
    companyCardTitle: "कंपनियाँ",
    companyCardText: "ऑर्डर डालें और उसे ले जा सकने वाले ड्राइवरों तक पहुँचें.",
    companyPoints: [
      "पिकअप, डिलीवरी, माल, वज़न और तारीख़ के साथ ऑर्डर डालें",
      "पिकअप के पास सही वाहन वाले पंजीकृत ड्राइवर देखें",
      "ड्राइवरों से सीधे फ़ोन या ईमेल पर बात करें",
    ],
    companyCta: "कंपनी के रूप में साइन अप करें",
    samplesTitle: "नमूना लोड देखें",
    samplesText:
      "ये उदाहरण दिखाते हैं कि ऑर्डर कैसा दिखता है. ये नमूने हैं, सत्यापित असली काम नहीं. पंजीकृत कंपनियों के असली ऑर्डर देखने के लिए ड्राइवर के रूप में साइन इन करें.",
    searchLabel: "नमूना लोड खोजें",
    searchPlaceholder: "शहर या माल से खोजें",
    truckLabel: "ट्रक का प्रकार",
    allTrucks: "सभी ट्रक प्रकार",
    noSamplesTitle: "आपकी खोज से कोई नमूना लोड नहीं मिला",
    noSamplesText: "कोई दूसरा शहर आज़माएँ या “सभी ट्रक प्रकार” चुनें.",
    sample: "नमूना",
    open: "खुला",
    tonnes: "टन",
    sampleBudget: "नमूना बजट",
    ctaTitle: "आपका अगला जुड़ाव यहीं से शुरू होता है.",
    ctaText:
      "कंपनी खाता बनाएँ, अपना पहला ऑर्डर डालें और देखें कि कौन से पंजीकृत ड्राइवर उसे ले सकते हैं.",
    ctaButton: "कंपनी खाता बनाएँ",
    footerText:
      "एक ट्रांसपोर्ट मार्केटप्लेस जो माल भेजने वाली कंपनियों को सही ऑर्डर ले सकने वाले ड्राइवरों और वाहन मालिकों से जोड़ता है.",
    footerExplore: "देखें",
    footerAccounts: "खाते",
    companyLogin: "कंपनी लॉगिन",
    driverLogin: "ड्राइवर / वाहन मालिक लॉगिन",
    footerNote: "© CargoConnect. मिलान आपके सहेजे गए शहर के नाम से होता है, GPS से नहीं.",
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
    tagline: "రవాణా మార్కెట్‌ప్లేస్",
    howTitle: "రెండు వైపులు. ఒకే అనుసంధానం.",
    howText:
      "కంపెనీలు తరలించాల్సిన సరుకును పోస్ట్ చేస్తాయి. డ్రైవర్లు, వాహన యజమానులు తాము తీసుకోగల ఆర్డర్లను కనుగొంటారు. CargoConnect ఇద్దరినీ నగరం, భాష, వాహనం ఆధారంగా కలుపుతుంది.",
    driverCardTitle: "డ్రైవర్లు / వాహన యజమానులు",
    driverCardText: "మీ వాహనాన్ని ఒకసారి నమోదు చేసి, దానికి సరిపోయే ఆర్డర్లు పొందండి.",
    driverPoints: [
      "మీ వాహనం, సామర్థ్యం, భాషలతో ప్రొఫైల్ సృష్టించండి",
      "మీ నగరం లేదా సేవా ప్రాంతాల్లో పికప్ ఉన్న ఆర్డర్లు చూడండి",
      "కంపెనీకి ఫోన్ లేదా ఈమెయిల్ చేసి ఆసక్తి తెలపండి",
    ],
    driverCta: "డ్రైవర్‌గా సైన్ అప్ చేయండి",
    companyCardTitle: "కంపెనీలు",
    companyCardText: "ఆర్డర్ పోస్ట్ చేసి, దాన్ని తీసుకెళ్లగల డ్రైవర్లను చేరుకోండి.",
    companyPoints: [
      "పికప్, డెలివరీ, సరుకు, బరువు, తేదీతో ఆర్డర్ పోస్ట్ చేయండి",
      "పికప్ దగ్గర సరైన వాహనం ఉన్న నమోదిత డ్రైవర్లను చూడండి",
      "డ్రైవర్లను నేరుగా ఫోన్ లేదా ఈమెయిల్ ద్వారా సంప్రదించండి",
    ],
    companyCta: "కంపెనీగా సైన్ అప్ చేయండి",
    samplesTitle: "నమూనా లోడ్లు చూడండి",
    samplesText:
      "ఆర్డర్ ఎలా ఉంటుందో చూపే ఉదాహరణలు ఇవి. ఇవి నమూనాలు మాత్రమే, ధృవీకరించిన నిజమైన పనులు కావు. నమోదిత కంపెనీల నిజమైన ఆర్డర్లు చూడటానికి డ్రైవర్‌గా సైన్ ఇన్ చేయండి.",
    searchLabel: "నమూనా లోడ్లు వెతకండి",
    searchPlaceholder: "నగరం లేదా సరుకుతో వెతకండి",
    truckLabel: "ట్రక్ రకం",
    allTrucks: "అన్ని ట్రక్ రకాలు",
    noSamplesTitle: "మీ శోధనకు సరిపోయే నమూనా లోడ్లు లేవు",
    noSamplesText: "వేరే నగరాన్ని ప్రయత్నించండి లేదా “అన్ని ట్రక్ రకాలు” ఎంచుకోండి.",
    sample: "నమూనా",
    open: "తెరిచి ఉంది",
    tonnes: "టన్నులు",
    sampleBudget: "నమూనా బడ్జెట్",
    ctaTitle: "మీ తదుపరి అనుసంధానం ఇక్కడే మొదలవుతుంది.",
    ctaText:
      "కంపెనీ ఖాతా సృష్టించి, మీ మొదటి ఆర్డర్ పోస్ట్ చేసి, ఏ నమోదిత డ్రైవర్లు దాన్ని తీసుకోగలరో చూడండి.",
    ctaButton: "కంపెనీ ఖాతా సృష్టించండి",
    footerText:
      "సరుకు తరలించాల్సిన కంపెనీలను, సరైన ఆర్డర్లు తీసుకోగల డ్రైవర్లు మరియు వాహన యజమానులతో కలిపే రవాణా మార్కెట్‌ప్లేస్.",
    footerExplore: "చూడండి",
    footerAccounts: "ఖాతాలు",
    companyLogin: "కంపెనీ లాగిన్",
    driverLogin: "డ్రైవర్ / వాహన యజమాని లాగిన్",
    footerNote: "© CargoConnect. సరిపోలిక మీరు సేవ్ చేసిన నగరం పేరుతో జరుగుతుంది, GPS తో కాదు.",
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
