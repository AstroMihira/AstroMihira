import type { Locale } from './index';

/**
 * Which siddhanta the site follows (owner request 2026-12-25). One text for every place that says it:
 * Home, Daily Panchangam, What is Jyotisham?, Birth Chart, Marriage Match, Ask and the footer.
 * A native reader should check each language.
 */
export type SiddhantaDict = {
  name: string;
  /** What we use. */
  line: string;
  /** What it means. */
  why: string;
  /** Why another panchangam can show other times. */
  differ: string;
  footer: string;
  question: string;
};

export const SIDDHANTA: Record<Locale, SiddhantaDict> = {
  en: {
    name: 'Drik Siddhanta (Drik Ganitam)',
    line: 'The positions and times on this site are calculated by Drik Siddhanta (Drik Ganitam) with Lahiri ayanamsa.',
    why: 'Drik uses the actual positions of the Sun, the Moon and the planets in the sky, worked out with modern astronomy.',
    differ: 'Vakya and Surya Siddhanta panchangams use older formulas, so their tithi and nakshatram times can differ from ours.',
    footer: 'Calculated by Drik Siddhanta, Lahiri ayanamsa',
    question: 'Which siddhanta do you follow?',
  },
  te: {
    name: 'దృక్ సిద్ధాంతం (దృక్ గణితం)',
    line: 'ఈ సైట్‌లోని గ్రహ స్థానాలు, సమయాలు దృక్ సిద్ధాంతం (దృక్ గణితం) ప్రకారం, లాహిరి అయనాంశతో లెక్కించినవి.',
    why: 'దృక్ పద్ధతిలో సూర్యుడు, చంద్రుడు, గ్రహాలు ఆకాశంలో నిజంగా ఉన్న స్థానాలను ఆధునిక ఖగోళ గణితంతో లెక్కిస్తారు.',
    differ: 'వాక్య, సూర్య సిద్ధాంత పంచాంగాలు పాత సూత్రాలను వాడతాయి. అందువల్ల వాటిలోని తిథి, నక్షత్ర సమయాలు మా సమయాలతో తేడాగా ఉండవచ్చు.',
    footer: 'దృక్ సిద్ధాంతం, లాహిరి అయనాంశ ప్రకారం లెక్కించినది',
    question: 'మీరు ఏ సిద్ధాంతం పాటిస్తారు?',
  },
  hi: {
    name: 'दृक् सिद्धांत (दृक् गणित)',
    line: 'इस साइट पर ग्रहों की स्थिति और समय दृक् सिद्धांत (दृक् गणित) के अनुसार, लाहिरी अयनांश से निकाले जाते हैं।',
    why: 'दृक् पद्धति में सूर्य, चंद्र और ग्रहों की आकाश में वास्तविक स्थिति आधुनिक खगोल गणित से निकाली जाती है।',
    differ: 'वाक्य और सूर्य सिद्धांत के पंचांग पुराने सूत्रों पर चलते हैं, इसलिए उनके तिथि और नक्षत्र के समय हमारे समय से अलग हो सकते हैं।',
    footer: 'दृक् सिद्धांत और लाहिरी अयनांश के अनुसार गणना',
    question: 'आप किस सिद्धांत का पालन करते हैं?',
  },
  kn: {
    name: 'ದೃಕ್ ಸಿದ್ಧಾಂತ (ದೃಕ್ ಗಣಿತ)',
    line: 'ಈ ಸೈಟ್‌ನ ಗ್ರಹ ಸ್ಥಾನಗಳು ಮತ್ತು ಸಮಯಗಳನ್ನು ದೃಕ್ ಸಿದ್ಧಾಂತದ (ದೃಕ್ ಗಣಿತ) ಪ್ರಕಾರ, ಲಾಹಿರಿ ಅಯನಾಂಶದೊಂದಿಗೆ ಲೆಕ್ಕ ಹಾಕಲಾಗಿದೆ.',
    why: 'ದೃಕ್ ಪದ್ಧತಿಯಲ್ಲಿ ಸೂರ್ಯ, ಚಂದ್ರ ಮತ್ತು ಗ್ರಹಗಳು ಆಕಾಶದಲ್ಲಿ ನಿಜವಾಗಿ ಇರುವ ಸ್ಥಾನಗಳನ್ನು ಆಧುನಿಕ ಖಗೋಳ ಗಣಿತದಿಂದ ಲೆಕ್ಕ ಹಾಕುತ್ತಾರೆ.',
    differ: 'ವಾಕ್ಯ ಮತ್ತು ಸೂರ್ಯ ಸಿದ್ಧಾಂತ ಪಂಚಾಂಗಗಳು ಹಳೆಯ ಸೂತ್ರಗಳನ್ನು ಬಳಸುತ್ತವೆ. ಆದ್ದರಿಂದ ಅವುಗಳ ತಿಥಿ, ನಕ್ಷತ್ರ ಸಮಯಗಳು ನಮ್ಮ ಸಮಯಗಳಿಗಿಂತ ಬೇರೆಯಾಗಿರಬಹುದು.',
    footer: 'ದೃಕ್ ಸಿದ್ಧಾಂತ, ಲಾಹಿರಿ ಅಯನಾಂಶದ ಪ್ರಕಾರ ಲೆಕ್ಕ',
    question: 'ನೀವು ಯಾವ ಸಿದ್ಧಾಂತವನ್ನು ಅನುಸರಿಸುತ್ತೀರಿ?',
  },
  ta: {
    name: 'திருக்கணிதம் (திருக் சித்தாந்தம்)',
    line: 'இந்தத் தளத்தின் கிரக நிலைகளும் நேரங்களும் திருக்கணித முறைப்படி (திருக் சித்தாந்தம்), லாஹிரி அயனாம்சத்துடன் கணிக்கப்படுகின்றன.',
    why: 'திருக்கணிதத்தில் சூரியன், சந்திரன், கிரகங்கள் வானில் உண்மையில் இருக்கும் நிலைகள் நவீன வானியல் கணக்கால் கணிக்கப்படுகின்றன.',
    differ: 'வாக்கிய, சூரிய சித்தாந்தப் பஞ்சாங்கங்கள் பழைய சூத்திரங்களைப் பயன்படுத்துகின்றன. அதனால் அவற்றின் திதி, நட்சத்திர நேரங்கள் எங்கள் நேரங்களிலிருந்து மாறுபடலாம்.',
    footer: 'திருக்கணிதம், லாஹிரி அயனாம்சப்படி கணிக்கப்பட்டது',
    question: 'நீங்கள் எந்த சித்தாந்தத்தைப் பின்பற்றுகிறீர்கள்?',
  },
};
