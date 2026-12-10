import { calculateCareLevel } from "./triage-engine.js";
import { normalizeText, isClosePhrase, hasPossibleEmergencyPhrase, matchSymptoms } from "./nlp-engine.js";
import { TRANSLATIONS } from "./translations.js";

const base = { age: 3, red: 8, syms: [0], sev: 0, worse: 1, dur: 0, impact: 0, nlpWarning: false };
const cases = [
  ["missing warning is conservative", calculateCareLevel({ ...base, red: null }).level === "urgent"],
  ["missing engine object is urgent", calculateCareLevel(null).level === "urgent"],
  ["selected emergency warning", calculateCareLevel({ ...base, red: 0 }).level === "emergency"],
  ["uncertain warning is urgent", calculateCareLevel({ ...base, red: 9 }).level === "urgent"],
  ["NLP emergency overrides all", calculateCareLevel({ ...base, nlpWarning: true }).level === "emergency"],
  ["severe symptoms urgent", calculateCareLevel({ ...base, sev: 2 }).level === "urgent"],
  ["rapid worsening urgent", calculateCareLevel({ ...base, worse: 0 }).level === "urgent"],
  ["functional impact urgent", calculateCareLevel({ ...base, impact: 2 }).level === "urgent"],
  ["long duration clinic", calculateCareLevel({ ...base, dur: 2 }).level === "clinic"],
  ["infant urgent", calculateCareLevel({ ...base, age: 0 }).level === "urgent"],
  ["minor clinic", calculateCareLevel({ ...base, age: 1 }).level === "clinic"],
  ["older adult clinic", calculateCareLevel({ ...base, age: 4 }).level === "clinic"],
  ["uncertain answer urgent", calculateCareLevel({ ...base, sev: 3 }).level === "urgent"],
  ["unlisted symptom urgent", calculateCareLevel({ ...base, syms: [9] }).level === "urgent"],
  ["mild recent adult home", calculateCareLevel(base).level === "home"],
  ["contra severe and unsure urgent", calculateCareLevel({ ...base, sev: 2, worse: 2 }).level === "urgent"],
  ["English contraction emergency", hasPossibleEmergencyPhrase("I can't breathe.")],
  ["English difficulty emergency", hasPossibleEmergencyPhrase("I am having difficulty breathing.")],
  ["English chest emergency", hasPossibleEmergencyPhrase("I have severe chest pain.")],
  ["Hindi Roman emergency", hasPossibleEmergencyPhrase("Mujhe saans lene mein dikkat ho rahi hai.")],
  ["Hindi Roman chest", hasPossibleEmergencyPhrase("Mujhe seene mein dard hai.")],
  ["Kannada emergency", hasPossibleEmergencyPhrase("ನನಗೆ ಉಸಿರಾಡಲು ಕಷ್ಟವಾಗುತ್ತಿದೆ.")],
  ["negated English emergency", !hasPossibleEmergencyPhrase("I don't have trouble breathing.")],
  ["negated Hindi emergency", !hasPossibleEmergencyPhrase("मुझे सांस लेने में कठिनाई नहीं है")],
  ["negated Kannada emergency", !hasPossibleEmergencyPhrase("ನನಗೆ ಉಸಿರಾಟದ ತೊಂದರೆ ಇಲ್ಲ")],
  ["ordinary phrase not emergency", !hasPossibleEmergencyPhrase("I have a mild headache.")],
  ["English trouble breathing emergency", hasPossibleEmergencyPhrase("I have trouble breathing")],
  ["breathing warning survives chest-pain negation", hasPossibleEmergencyPhrase("I have trouble breathing, not chest pain")],
  ["negated trouble breathing not emergency", !hasPossibleEmergencyPhrase("I do not have trouble breathing")],
  ["fever without negated cough", matchSymptoms("I have fever but no cough").matches.includes(0)],
  ["negated cough excluded", !matchSymptoms("I have fever but no cough").matches.includes(1)],
  ["normalization punctuation", normalizeText("  FEVER,  cough! ") === "fever cough"],
  ["fuzzy fever integrated", isClosePhrase("I have fevr", "fever")],
  ["English symptom matching", matchSymptoms("I have fever and a couhg").matches.includes(0)],
  ["Kannada symptom matching", matchSymptoms("ನನಗೆ ಜ್ವರ ಮತ್ತು ತಲೆನೋವು ಇದೆ").matches.length >= 1],
  ["Hindi symptom matching", matchSymptoms("मुझे बुखार और सिरदर्द है").matches.length >= 1],
  ["English translation complete", Boolean(TRANSLATIONS.en.resultTitle && TRANSLATIONS.en.voicePrivacy)],
  ["Hindi translation complete", Boolean(TRANSLATIONS.hi.resultTitle && TRANSLATIONS.hi.voicePrivacy)],
  ["Kannada translation complete", Boolean(TRANSLATIONS.kn.resultTitle && TRANSLATIONS.kn.voicePrivacy)]
];

const failed = cases.filter(([, passed]) => !passed);
console.table(cases.map(([name, passed]) => ({ test: name, result: passed ? "PASS" : "FAIL" })));
if (failed.length) throw new Error(`${failed.length} test(s) failed`);
console.log(`${cases.length}/${cases.length} tests passed`);