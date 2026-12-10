const fs = require('fs');

// Landing keys to add to all locales
const landingKeys = {
  f3: {
    title: "Booking management",
    desc: "Request, approve and track every booking from your dashboard."
  },
  f4: {
    title: "Secure payments",
    desc: "Razorpay checkout with server-side verification and downloadable invoices."
  },
  f5: {
    title: "Real-time chat",
    desc: "Message workers and equipment owners directly."
  },
  f6: {
    title: "Weather forecasts",
    desc: "Local forecasts for your saved location to plan field work."
  },
  f7: {
    title: "Ratings & reviews",
    desc: "Rate completed work so others can choose with confidence."
  },
  f8: {
    title: "Smart notifications",
    desc: "Instant updates on bookings, payments and messages."
  }
};

// Hindi translations
const hiLandingKeys = {
  f3: {
    title: "बुकिंग प्रबंधन",
    desc: "अपने डैशबोर्ड से हर बुकिंग का अनुरोध, स्वीकृति और ट्रैकिंग करें।"
  },
  f4: {
    title: "सुरक्षित भुगतान",
    desc: "सर्वर-साइड सत्यापन और डाउनलोड योग्य चालान के साथ Razorpay चेकआउट।"
  },
  f5: {
    title: "रीयल-टाइम चैट",
    desc: "श्रमिकों और उपकरण मालिकों से सीधे संदेश भेजें।"
  },
  f6: {
    title: "मौसम पूर्वानुमान",
    desc: "खेत के काम की योजना के लिए आपके सहेजे स्थान का पूर्वानुमान।"
  },
  f7: {
    title: "रेटिंग और समीक्षाएं",
    desc: "पूर्ण कार्य को रेट करें ताकि दूसरे भरोसे से चुन सकें।"
  },
  f8: {
    title: "स्मार्ट सूचनाएं",
    desc: "बुकिंग, भुगतान और संदेशों पर तुरंत अपडेट।"
  }
};

// Tamil translations
const taLandingKeys = {
  f3: {
    title: "முன்பதிவு மேலாண்மை",
    desc: "உங்கள் டாஷ்போர்டில் இருந்து ஒவ்வொரு முன்பதிவையும் கோரி, அங்கீகரித்து, கண்காணிக்கவும்."
  },
  f4: {
    title: "பாதுகாப்பான கட்டணங்கள்",
    desc: "சர்வர் சரிபார்ப்பு மற்றும் பதிவிறக்கக்கூடிய விலைப்பட்டியல்களுடன் Razorpay பணம் செலுத்தல்."
  },
  f5: {
    title: "நேரடி அரட்டை",
    desc: "தொழிலாளர்கள், உபகரண உரிமையாளர்களுக்கு நேரடியாக செய்தி அனுப்புங்கள்."
  },
  f6: {
    title: "வானிலை முன்னறிவிப்பு",
    desc: "வயல் வேலையைத் திட்டமிட உங்கள் சேமித்த இடத்தின் முன்னறிவிப்பு."
  },
  f7: {
    title: "மதிப்பீடுகள் & மதிப்புரைகள்",
    desc: "முடிந்த வேலைக்கு மதிப்பிடுங்கள்; மற்றவர்கள் நம்பிக்கையுடன் தேர்வு செய்யலாம்."
  },
  f8: {
    title: "ஸ்மார்ட் அறிவிப்புகள்",
    desc: "முன்பதிவுகள், கட்டணங்கள், செய்திகள் பற்றிய உடனடி புதுப்பிப்புகள்."
  }
};

// Malayalam translations
const mlLandingKeys = {
  f3: {
    title: "ബുക്കിംഗ് മാനേജ്മെന്റ്",
    desc: "നിങ്ങളുടെ ഡാഷ്ബോർഡിൽ നിന്ന് ഓരോ ബുക്കിംഗും അഭ്യർത്ഥിച്ച് അംഗീകരിച്ച് ട്രാക്ക് ചെയ്യുക."
  },
  f4: {
    title: "സുരക്ഷിത പേയ്‌മെന്റുകൾ",
    desc: "സെർവർ-സൈഡ് പരിശോധനയും ഡൗൺലോഡ് ചെയ്യാവുന്ന ഇൻവോയ്സുകളുമുള്ള Razorpay ചെക്ക്ഔട്ട്."
  },
  f5: {
    title: "തത്സമയ ചാറ്റ്",
    desc: "തൊഴിലാളികൾ, ഉപകരണ ഉടമകൾക്കും നേരിട്ട് സന്ദേശമയയ്ക്കുക."
  },
  f6: {
    title: "കാലാവസ്ഥാ പ്രവചനം",
    desc: "കൃഷിപ്പണി ആസൂത്രണം ചെയ്യാൻ നിങ്ങളുടെ സേവ് ചെയ്ത സ്ഥലത്തെ പ്രവചനം."
  },
  f7: {
    title: "റേറ്റിംഗുകളും അവലോകനങ്ങളും",
    desc: "പൂർത്തിയായ ജോലിക്ക് റേറ്റ് ചെയ്യുക, മറ്റുള്ളവർ ആത്മവിശ്വാസത്തോടെ തിരഞ്ഞെടുക്കാം."
  },
  f8: {
    title: "സ്മാർട്ട് അറിയിപ്പുകൾ",
    desc: "ബുക്കിംഗ്, പേയ്‌മെന്റ്, സന്ദേശങ്ങൾ എന്നിവയെക്കുറിച്ച് തൽക്ഷണ അപ്ഡേറ്റുകൾ."
  }
};

// Kannada translations
const knLandingKeys = {
  f3: {
    title: "ಬುಕ್ಕಿಂಗ್ ನಿರ್ವಹಣೆ",
    desc: "ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಿಂದ ಪ್ರತಿ ಬುಕ್ಕಿಂಗ್ ವಿನಂತಿಸಿ, ಅನುಮೋದಿಸಿ, ಟ್ರ್ಯಾಕ್ ಮಾಡಿ."
  },
  f4: {
    title: "ಸುರಕ್ಷಿತ ಪಾವತಿಗಳು",
    desc: "ಸರ್ವರ್-ಸೈಡ್ ಪರಿಶೀಲನೆ ಮತ್ತು ಡೌನ್‌ಲೋಡ್ ಇನ್‌ವಾಯ್ಸ್‌ಗಳೊಂದಿಗೆ Razorpay ಚೆಕ್‌ಔಟ್."
  },
  f5: {
    title: "ನೈಜ-ಸಮಯದ ಚಾಟ್",
    desc: "ಕೆಲಸಗಾರರು ಮತ್ತು ಉಪಕರಣ ಮಾಲೀಕರಿಗೆ ನೇರವಾಗಿ ಸಂದೇಶ ಕಳುಹಿಸಿ."
  },
  f6: {
    title: "ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ",
    desc: "ಹೊಲದ ಕೆಲಸ ಯೋಜಿಸಲು ನಿಮ್ಮ ಉಳಿಸಿದ ಸ್ಥಳದ ಮುನ್ಸೂಚನೆ."
  },
  f7: {
    title: "ರೇಟಿಂಗ್ ಮತ್ತು ವಿಮರ್ಶೆಗಳು",
    desc: "ಪೂರ್ಣಗೊಂಡ ಕೆಲಸಕ್ಕೆ ರೇಟ್ ಮಾಡಿ, ಇತರರು ವಿಶ್ವಾಸದಿಂದ ಆರಿಸಲಿ."
  },
  f8: {
    title: "ಸ್ಮಾರ್ಟ್ ಅಧಿಸೂಚನೆಗಳು",
    desc: "ಬುಕ್ಕಿಂಗ್, ಪಾವತಿ, ಸಂದೇಶಗಳ ಬಗ್ಗೆ ತಕ್ಷಣ ಅಪ್‌ಡೇಟ್."
  }
};

// Telugu translations
const teLandingKeys = {
  f3: {
    title: "బుకింగ్ నిర్వహణ",
    desc: "మీ డ్యాష్‌బోర్డ్ నుండి ప్రతి బుకింగ్‌ను అభ్యర్థించి, ఆమోదించి, ట్రాక్ చేయండి."
  },
  f4: {
    title: "సురక్షిత చెల్లింపులు",
    desc: "సర్వర్-సైడ్ ధృవీకరణ, డౌన్‌లోడ్ చేయగల ఇన్వాయిస్‌లతో Razorpay చెక్అవుట్."
  },
  f5: {
    title: "రియల్-టైమ్ చాట్",
    desc: "కార్మికులు, పరికరాల యజమానులకు నేరుగా సందేశం పంపండి."
  },
  f6: {
    title: "వాతావరణ అంచనాలు",
    desc: "పొలం పనులు ప్లాన్ చేయడానికి మీ సేవ్ చేసిన స్థానం అంచనాలు."
  },
  f7: {
    title: "రేటింగ్‌లు & సమీక్షలు",
    desc: "పూర్తయిన పనికి రేటింగ్ ఇవ్వండి, ఇతరులు నమ్మకంగా ఎంచుకోవచ్చు."
  },
  f8: {
    title: "స్మార్ట్ నోటిఫికేషన్లు",
    desc: "బుకింగ్‌లు, చెల్లింపులు, సందేశాలపై తక్షణ అప్‌డేట్‌లు."
  }
};

const locales = [
  { file: 'src/locales/hi.json', keys: hiLandingKeys },
  { file: 'src/locales/ta.json', keys: taLandingKeys },
  { file: 'src/locales/ml.json', keys: mlLandingKeys },
  { file: 'src/locales/kn.json', keys: knLandingKeys },
  { file: 'src/locales/te.json', keys: teLandingKeys },
];

locales.forEach(({ file, keys }) => {
  const content = JSON.parse(fs.readFileSync(file, 'utf8'));
  
  // Find the landing section and add f3-f8 after f2
  if (content.landing && content.landing.f2) {
    content.landing.f3 = keys.f3;
    content.landing.f4 = keys.f4;
    content.landing.f5 = keys.f5;
    content.landing.f6 = keys.f6;
    content.landing.f7 = keys.f7;
    content.landing.f8 = keys.f8;
  }
  
  fs.writeFileSync(file, JSON.stringify(content, null, 2) + '\n');
  console.log(`Updated ${file}`);
});

console.log('All locale files updated with landing f3-f8 keys');