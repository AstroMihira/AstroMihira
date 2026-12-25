/**
 * Short privacy reassurances (owner request 2026-12-20): a line on every birth-details form and the
 * sign-up form, and a one-time banner. Each says only what the code does (see lib/legal.ts).
 * Written from standard usage; a native reader should check each language.
 */
import type { Locale } from './index';

type PrivacyDict = {
  /** Forms that only calculate (details not saved on the server). */
  form: string;
  /** The profile form (details saved, encrypted). */
  saved: string;
  /** The sign-up form. */
  signup: string;
  banner: string;
  /** Under forms that only calculate; {terms} becomes the link. */
  guest: string;
  /** For guests only; account holders have confirmed their age (D43). */
  minor: string;
  ok: string;
  policy: string;
};

const en: PrivacyDict = {
  form: 'Your birth details are private. We use them only to calculate your readings, and we never sell them. Only the companies that run our site handle them for us.',
  saved: 'Saved birth details are encrypted and shown only in your account. We never sell them, and you can download or delete them at any time.',
  signup: 'Your password is stored only as a secure hash and saved birth details are encrypted. We never sell your data; only the companies that run our site handle it for us.',
  banner: 'Your privacy matters. Birth details you enter are used only for your readings, encrypted when saved, and never sold.',
  guest: 'By using this you accept the {terms}. Readings are for guidance only, and your decisions are your own.',
  minor: 'If you are under 18, use this only with a parent or guardian.',
  ok: 'OK',
  policy: 'Privacy Policy',
};

const te: PrivacyDict = {
  form: 'మీ జన్మ వివరాలు గోప్యంగా ఉంటాయి. వాటిని మీ ఫలితాలు లెక్కించడానికి మాత్రమే వాడుతాం, ఎప్పుడూ అమ్మము. మా సైట్‌ను నడిపే సంస్థలు మాత్రమే వాటిని మా తరఫున నిర్వహిస్తాయి.',
  saved: 'దాచిన జన్మ వివరాలు ఎన్‌క్రిప్ట్ చేసి ఉంటాయి, మీ ఖాతాలో మాత్రమే కనిపిస్తాయి. వాటిని ఎప్పుడూ అమ్మము. ఎప్పుడైనా డౌన్‌లోడ్ చేయవచ్చు లేదా తొలగించవచ్చు.',
  signup: 'పాస్‌వర్డ్‌ను సురక్షిత హాష్‌గా మాత్రమే దాచుతాం, దాచిన జన్మ వివరాలు ఎన్‌క్రిప్ట్ చేస్తాం. మీ సమాచారాన్ని ఎప్పుడూ అమ్మము; మా సైట్‌ను నడిపే సంస్థలు మాత్రమే దాన్ని మా తరఫున నిర్వహిస్తాయి.',
  banner: 'మీ గోప్యత మాకు ముఖ్యం. మీరు ఇచ్చే జన్మ వివరాలు మీ ఫలితాలకు మాత్రమే వాడుతాం, దాచినప్పుడు ఎన్‌క్రిప్ట్ చేస్తాం, ఎప్పుడూ అమ్మము.',
  guest: 'దీన్ని వాడటం ద్వారా మీరు {terms} అంగీకరిస్తున్నారు. ఫలితాలు మార్గదర్శనం కోసం మాత్రమే; మీ నిర్ణయాలకు మీరే బాధ్యులు.',
  minor: 'మీకు 18 ఏళ్లు నిండకపోతే, తల్లి, తండ్రి లేదా సంరక్షకులతో కలిసి మాత్రమే దీన్ని వాడండి.',
  ok: 'సరే',
  policy: 'గోప్యతా విధానం',
};

const hi: PrivacyDict = {
  form: 'आपका जन्म विवरण निजी है। हम इसे केवल आपकी गणना के लिए उपयोग करते हैं और कभी नहीं बेचते। केवल हमारी साइट चलाने वाली कंपनियाँ इसे हमारी ओर से संभालती हैं।',
  saved: 'सहेजा गया जन्म विवरण एन्क्रिप्टेड है और केवल आपके खाते में दिखता है। हम इसे कभी नहीं बेचते, और आप इसे कभी भी डाउनलोड या हटा सकते हैं।',
  signup: 'पासवर्ड केवल सुरक्षित हैश के रूप में रखा जाता है और सहेजा गया जन्म विवरण एन्क्रिप्टेड है। हम आपकी जानकारी कभी नहीं बेचते; केवल हमारी साइट चलाने वाली कंपनियाँ इसे हमारी ओर से संभालती हैं।',
  banner: 'आपकी निजता हमारे लिए ज़रूरी है। आपका जन्म विवरण केवल आपकी गणना के लिए उपयोग होता है, सहेजने पर एन्क्रिप्ट होता है, और कभी बेचा नहीं जाता।',
  guest: 'इसका उपयोग करके आप {terms} स्वीकार करते हैं। फल केवल मार्गदर्शन के लिए हैं, और आपके निर्णय आपके अपने हैं।',
  minor: 'यदि आपकी उम्र 18 वर्ष से कम है, तो इसका उपयोग केवल माता-पिता या अभिभावक के साथ करें।',
  ok: 'ठीक है',
  policy: 'गोपनीयता नीति',
};

const kn: PrivacyDict = {
  form: 'ನಿಮ್ಮ ಜನ್ಮ ವಿವರಗಳು ಖಾಸಗಿ. ಅವುಗಳನ್ನು ನಿಮ್ಮ ಫಲಿತಾಂಶಗಳ ಲೆಕ್ಕಕ್ಕೆ ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ, ಎಂದೂ ಮಾರುವುದಿಲ್ಲ. ನಮ್ಮ ಸೈಟ್ ನಡೆಸುವ ಸಂಸ್ಥೆಗಳು ಮಾತ್ರ ಅವುಗಳನ್ನು ನಮ್ಮ ಪರವಾಗಿ ನಿರ್ವಹಿಸುತ್ತವೆ.',
  saved: 'ಉಳಿಸಿದ ಜನ್ಮ ವಿವರಗಳು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗಿವೆ, ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಮಾತ್ರ ಕಾಣಿಸುತ್ತವೆ. ನಾವು ಅವುಗಳನ್ನು ಎಂದೂ ಮಾರುವುದಿಲ್ಲ, ಯಾವಾಗ ಬೇಕಾದರೂ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು ಅಥವಾ ಅಳಿಸಬಹುದು.',
  signup: 'ಪಾಸ್‌ವರ್ಡ್ ಅನ್ನು ಸುರಕ್ಷಿತ ಹ್ಯಾಶ್ ಆಗಿ ಮಾತ್ರ ಇಡುತ್ತೇವೆ, ಉಳಿಸಿದ ಜನ್ಮ ವಿವರಗಳು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗಿವೆ. ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ಎಂದೂ ಮಾರುವುದಿಲ್ಲ; ನಮ್ಮ ಸೈಟ್ ನಡೆಸುವ ಸಂಸ್ಥೆಗಳು ಮಾತ್ರ ಅದನ್ನು ನಮ್ಮ ಪರವಾಗಿ ನಿರ್ವಹಿಸುತ್ತವೆ.',
  banner: 'ನಿಮ್ಮ ಖಾಸಗಿತನ ನಮಗೆ ಮುಖ್ಯ. ನೀವು ನೀಡುವ ಜನ್ಮ ವಿವರಗಳನ್ನು ನಿಮ್ಮ ಫಲಿತಾಂಶಗಳಿಗೆ ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ, ಉಳಿಸಿದಾಗ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡುತ್ತೇವೆ, ಎಂದೂ ಮಾರುವುದಿಲ್ಲ.',
  guest: 'ಇದನ್ನು ಬಳಸುವ ಮೂಲಕ ನೀವು {terms} ಒಪ್ಪುತ್ತೀರಿ. ಫಲಗಳು ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ಮಾತ್ರ; ನಿಮ್ಮ ನಿರ್ಧಾರಗಳಿಗೆ ನೀವೇ ಜವಾಬ್ದಾರರು.',
  minor: 'ನಿಮಗೆ 18 ವರ್ಷ ತುಂಬಿಲ್ಲದಿದ್ದರೆ, ಪೋಷಕರು ಅಥವಾ ಪಾಲಕರೊಂದಿಗೆ ಮಾತ್ರ ಇದನ್ನು ಬಳಸಿ.',
  ok: 'ಸರಿ',
  policy: 'ಗೌಪ್ಯತಾ ನೀತಿ',
};

const ta: PrivacyDict = {
  form: 'உங்கள் பிறப்பு விவரங்கள் தனிப்பட்டவை. அவற்றை உங்கள் கணிப்புகளுக்கு மட்டுமே பயன்படுத்துகிறோம்; ஒருபோதும் விற்பதில்லை. எங்கள் தளத்தை இயக்கும் நிறுவனங்கள் மட்டுமே அவற்றை எங்கள் சார்பாகக் கையாளுகின்றன.',
  saved: 'சேமித்த பிறப்பு விவரங்கள் மறையாக்கம் செய்யப்பட்டுள்ளன, உங்கள் கணக்கில் மட்டுமே தெரியும். அவற்றை ஒருபோதும் விற்பதில்லை; எப்போது வேண்டுமானாலும் பதிவிறக்கலாம் அல்லது நீக்கலாம்.',
  signup: 'கடவுச்சொல் பாதுகாப்பான ஹாஷ் ஆக மட்டுமே சேமிக்கப்படுகிறது, சேமித்த பிறப்பு விவரங்கள் மறையாக்கம் செய்யப்படுகின்றன. உங்கள் தகவலை ஒருபோதும் விற்பதில்லை; எங்கள் தளத்தை இயக்கும் நிறுவனங்கள் மட்டுமே அதை எங்கள் சார்பாகக் கையாளுகின்றன.',
  banner: 'உங்கள் தனியுரிமை எங்களுக்கு முக்கியம். நீங்கள் தரும் பிறப்பு விவரங்கள் உங்கள் கணிப்புகளுக்கு மட்டுமே, சேமிக்கும்போது மறையாக்கம் செய்யப்படும், ஒருபோதும் விற்கப்படாது.',
  guest: 'இதைப் பயன்படுத்துவதன் மூலம் {terms} ஏற்கிறீர்கள். பலன்கள் வழிகாட்டுதலுக்கு மட்டுமே; உங்கள் முடிவுகளுக்கு நீங்களே பொறுப்பு.',
  minor: 'உங்களுக்கு 18 வயது நிரம்பவில்லை என்றால், பெற்றோர் அல்லது பாதுகாவலருடன் மட்டுமே இதைப் பயன்படுத்துங்கள்.',
  ok: 'சரி',
  policy: 'தனியுரிமைக் கொள்கை',
};

export const PRIVACY_NOTE: Record<Locale, PrivacyDict> = { en, te, hi, kn, ta };
