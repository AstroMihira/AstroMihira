/**
 * The declaration every account holder accepts (owner request 2026-12-25, decision D40): readings are
 * guidance, the person decides for themselves, and the Terms apply. Shown at sign-up, and once to
 * accounts made before it. If the meaning changes, bump DECLARATION_VERSION in lib/server/accounts.ts.
 * A lawyer should check the wording; a native reader should check each language.
 */
import type { Locale } from './index';

type DeclarationDict = {
  title: string;
  lead: string;
  /** Beside the tick box; {terms} becomes the link. */
  text: string;
  button: string;
  /** Shown when the box is not ticked. */
  needed: string;
  failed: string;
};

export const DECLARATION: Record<Locale, DeclarationDict> = {
  en: {
    title: 'Please confirm before you continue',
    lead: 'We ask every account holder to confirm this once.',
    text: 'I understand that readings are for guidance and cultural interest only. They are not certain, and they are not medical, legal or financial advice. My decisions are my own responsibility, and I accept the {terms}, including the limits on Astromihira’s responsibility.',
    button: 'I agree, continue',
    needed: 'Please tick the box to accept the declaration.',
    failed: 'Could not save. Please try again.',
  },
  te: {
    title: 'కొనసాగే ముందు దయచేసి నిర్ధారించండి',
    lead: 'ఖాతా ఉన్న ప్రతి ఒక్కరినీ దీన్ని ఒక్కసారి నిర్ధారించమని అడుగుతాం.',
    text: 'ఫలితాలు మార్గదర్శనం, సాంస్కృతిక ఆసక్తి కోసం మాత్రమే అని నాకు తెలుసు. అవి కచ్చితమైనవి కావు; వైద్య, న్యాయ, ఆర్థిక సలహా కూడా కావు. నా నిర్ణయాలకు నేనే బాధ్యత వహిస్తాను. ఆస్ట్రోమిహిర బాధ్యతకు ఉన్న పరిమితులతో సహా {terms} నేను అంగీకరిస్తున్నాను.',
    button: 'అంగీకరిస్తున్నాను, కొనసాగించండి',
    needed: 'ఈ ప్రకటనను అంగీకరించడానికి దయచేసి బాక్స్‌లో టిక్ చేయండి.',
    failed: 'సేవ్ కాలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.',
  },
  hi: {
    title: 'आगे बढ़ने से पहले कृपया पुष्टि करें',
    lead: 'हम हर खाताधारक से इसकी एक बार पुष्टि करने को कहते हैं।',
    text: 'मैं समझता/समझती हूँ कि फल केवल मार्गदर्शन और सांस्कृतिक रुचि के लिए हैं। वे निश्चित नहीं हैं, और चिकित्सा, कानूनी या वित्तीय सलाह नहीं हैं। अपने निर्णयों की ज़िम्मेदारी मेरी है, और एस्ट्रोमिहिर की ज़िम्मेदारी की सीमाओं सहित {terms} मुझे स्वीकार हैं।',
    button: 'मैं सहमत हूँ, आगे बढ़ें',
    needed: 'घोषणा स्वीकार करने के लिए कृपया बॉक्स पर टिक करें।',
    failed: 'सहेजा नहीं जा सका। कृपया फिर कोशिश करें।',
  },
  kn: {
    title: 'ಮುಂದುವರಿಯುವ ಮೊದಲು ದಯವಿಟ್ಟು ಖಚಿತಪಡಿಸಿ',
    lead: 'ಖಾತೆ ಇರುವ ಪ್ರತಿಯೊಬ್ಬರನ್ನೂ ಇದನ್ನು ಒಮ್ಮೆ ಖಚಿತಪಡಿಸಲು ಕೇಳುತ್ತೇವೆ.',
    text: 'ಫಲಗಳು ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಆಸಕ್ತಿಗಾಗಿ ಮಾತ್ರ ಎಂದು ನನಗೆ ತಿಳಿದಿದೆ. ಅವು ಖಚಿತವಲ್ಲ; ವೈದ್ಯಕೀಯ, ಕಾನೂನು ಅಥವಾ ಹಣಕಾಸಿನ ಸಲಹೆಯೂ ಅಲ್ಲ. ನನ್ನ ನಿರ್ಧಾರಗಳಿಗೆ ನಾನೇ ಜವಾಬ್ದಾರಿ. ಆಸ್ಟ್ರೋಮಿಹಿರದ ಜವಾಬ್ದಾರಿಯ ಮಿತಿಗಳೂ ಸೇರಿದಂತೆ {terms} ನಾನು ಒಪ್ಪುತ್ತೇನೆ.',
    button: 'ಒಪ್ಪುತ್ತೇನೆ, ಮುಂದುವರಿಸಿ',
    needed: 'ಘೋಷಣೆಯನ್ನು ಒಪ್ಪಲು ದಯವಿಟ್ಟು ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಟಿಕ್ ಮಾಡಿ.',
    failed: 'ಉಳಿಸಲು ಆಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  },
  ta: {
    title: 'தொடரும் முன் உறுதிப்படுத்துங்கள்',
    lead: 'கணக்கு வைத்திருக்கும் ஒவ்வொருவரையும் இதை ஒருமுறை உறுதிப்படுத்தக் கேட்கிறோம்.',
    text: 'பலன்கள் வழிகாட்டுதலுக்கும் பண்பாட்டு ஆர்வத்துக்கும் மட்டுமே என்பதை அறிவேன். அவை உறுதியானவை அல்ல; மருத்துவ, சட்ட, நிதி ஆலோசனையும் அல்ல. என் முடிவுகளுக்கு நானே பொறுப்பு. ஆஸ்ட்ரோமிஹிராவின் பொறுப்புக்கான வரம்புகள் உட்பட {terms} ஏற்கிறேன்.',
    button: 'ஏற்கிறேன், தொடரவும்',
    needed: 'அறிவிப்பை ஏற்க, பெட்டியில் டிக் செய்யுங்கள்.',
    failed: 'சேமிக்க முடியவில்லை. மீண்டும் முயலுங்கள்.',
  },
};
