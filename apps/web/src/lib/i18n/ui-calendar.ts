/**
 * The colour calendar on the Good Days pages and the "both of us" button (owner request 2026-12-25,
 * decision D41). A native reader should check each language.
 */
import type { Locale } from './index';

type CalendarDict = {
  title: string;
  /** Under the title: colours also have a symbol. */
  hint: string;
  good: string;
  goodAll: string;
  some: string;
  bad: string;
  previous: string;
  next: string;
  goodFor: (who: string) => string;
  /** Everyone has good hours of their own that day, but never together. */
  apart: string;
  why: string;
  both: string;
  bothHint: string;
  needSpouse: string;
};

export const CALENDAR: Record<Locale, CalendarDict> = {
  en: {
    title: 'Calendar',
    hint: 'Tap a day to see its good hours, or why it was left out.',
    good: 'Good day', goodAll: 'Good for everyone', some: 'Good for some, or at different times', bad: 'Not suitable',
    previous: 'Previous month', next: 'Next month',
    goodFor: (who) => `Good hours for ${who}`,
    apart: 'Everyone has good hours on this day, but not at the same time.',
    why: 'Why it was left out',
    both: 'Find days good for both of us',
    bothHint: 'For you and your spouse, at the same hours.',
    needSpouse: 'Enter your spouse’s birth details as well, then press “Find good days”.',
  },
  te: {
    title: 'క్యాలెండర్',
    hint: 'ఒక రోజును నొక్కితే ఆ రోజు మంచి సమయాలు, లేదా ఎందుకు వదిలేశామో కనిపిస్తుంది.',
    good: 'మంచి రోజు', goodAll: 'అందరికీ మంచిది', some: 'కొందరికి మాత్రమే, లేదా వేర్వేరు సమయాల్లో మంచిది', bad: 'అనుకూలం కాదు',
    previous: 'ముందు నెల', next: 'తరువాతి నెల',
    goodFor: (who) => `${who}: మంచి సమయాలు`,
    apart: 'ఈ రోజు అందరికీ మంచి సమయాలు ఉన్నాయి, కానీ ఒకే సమయంలో కాదు.',
    why: 'ఎందుకు వదిలేశాం',
    both: 'మా ఇద్దరికీ మంచి రోజులు చూడండి',
    bothHint: 'మీకు, మీ జీవిత భాగస్వామికి ఒకే సమయంలో అనుకూలమైనవి.',
    needSpouse: 'మీ జీవిత భాగస్వామి జన్మ వివరాలు కూడా నింపి, “మంచి రోజులు చూడండి” నొక్కండి.',
  },
  hi: {
    title: 'कैलेंडर',
    hint: 'किसी दिन पर टैप करें: उसके शुभ समय, या उसे छोड़ने का कारण दिखेगा।',
    good: 'शुभ दिन', goodAll: 'सबके लिए शुभ', some: 'कुछ लोगों के लिए, या अलग-अलग समय पर शुभ', bad: 'उपयुक्त नहीं',
    previous: 'पिछला महीना', next: 'अगला महीना',
    goodFor: (who) => `${who} के लिए शुभ समय`,
    apart: 'इस दिन सबके लिए शुभ समय है, पर एक ही समय पर नहीं।',
    why: 'क्यों छोड़ा गया',
    both: 'हम दोनों के लिए शुभ दिन देखें',
    bothHint: 'आपके और आपके जीवनसाथी के लिए, एक ही समय पर।',
    needSpouse: 'अपने जीवनसाथी के जन्म विवरण भी भरें, फिर शुभ दिन खोजने का बटन दबाएँ।',
  },
  kn: {
    title: 'ಕ್ಯಾಲೆಂಡರ್',
    hint: 'ಒಂದು ದಿನವನ್ನು ಒತ್ತಿದರೆ ಅದರ ಒಳ್ಳೆಯ ಸಮಯಗಳು, ಅಥವಾ ಬಿಟ್ಟಿರುವ ಕಾರಣ ಕಾಣಿಸುತ್ತದೆ.',
    good: 'ಒಳ್ಳೆಯ ದಿನ', goodAll: 'ಎಲ್ಲರಿಗೂ ಒಳ್ಳೆಯದು', some: 'ಕೆಲವರಿಗೆ ಮಾತ್ರ, ಅಥವಾ ಬೇರೆ ಬೇರೆ ಸಮಯಗಳಲ್ಲಿ ಒಳ್ಳೆಯದು', bad: 'ಸೂಕ್ತವಲ್ಲ',
    previous: 'ಹಿಂದಿನ ತಿಂಗಳು', next: 'ಮುಂದಿನ ತಿಂಗಳು',
    goodFor: (who) => `${who}: ಒಳ್ಳೆಯ ಸಮಯಗಳು`,
    apart: 'ಈ ದಿನ ಎಲ್ಲರಿಗೂ ಒಳ್ಳೆಯ ಸಮಯಗಳಿವೆ, ಆದರೆ ಒಂದೇ ಸಮಯದಲ್ಲಿ ಅಲ್ಲ.',
    why: 'ಏಕೆ ಬಿಡಲಾಗಿದೆ',
    both: 'ನಮ್ಮಿಬ್ಬರಿಗೂ ಒಳ್ಳೆಯ ದಿನಗಳನ್ನು ನೋಡಿ',
    bothHint: 'ನಿಮಗೆ ಮತ್ತು ನಿಮ್ಮ ಸಂಗಾತಿಗೆ, ಒಂದೇ ಸಮಯದಲ್ಲಿ.',
    needSpouse: 'ನಿಮ್ಮ ಸಂಗಾತಿಯ ಜನ್ಮ ವಿವರಗಳನ್ನೂ ತುಂಬಿ, ನಂತರ ಒಳ್ಳೆಯ ದಿನ ಹುಡುಕುವ ಬಟನ್ ಒತ್ತಿ.',
  },
  ta: {
    title: 'நாட்காட்டி',
    hint: 'ஒரு நாளைத் தட்டினால் அதன் நல்ல நேரங்கள், அல்லது விடப்பட்ட காரணம் தெரியும்.',
    good: 'நல்ல நாள்', goodAll: 'அனைவருக்கும் நல்லது', some: 'சிலருக்கு மட்டும், அல்லது வெவ்வேறு நேரங்களில் நல்லது', bad: 'பொருத்தமில்லை',
    previous: 'முந்தைய மாதம்', next: 'அடுத்த மாதம்',
    goodFor: (who) => `${who}: நல்ல நேரங்கள்`,
    apart: 'இந்த நாளில் அனைவருக்கும் நல்ல நேரங்கள் உள்ளன, ஆனால் ஒரே நேரத்தில் இல்லை.',
    why: 'ஏன் விடப்பட்டது',
    both: 'எங்கள் இருவருக்கும் நல்ல நாட்களைக் காட்டு',
    bothHint: 'உங்களுக்கும் உங்கள் வாழ்க்கைத் துணைக்கும், ஒரே நேரத்தில்.',
    needSpouse: 'உங்கள் வாழ்க்கைத் துணையின் பிறப்பு விவரங்களையும் நிரப்பி, நல்ல நாட்களைத் தேடும் பொத்தானை அழுத்துங்கள்.',
  },
};
