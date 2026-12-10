export function normalizeText(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/can['’]t|cannot/giu, "cannot")
    .replace(/won['’]t/giu, "will not")
    .replace(/don['’]t/giu, "do not")
    .replace(/doesn['’]t/giu, "does not")
    .replace(/isn['’]t/giu, "is not")
    .replace(/haven['’]t/giu, "have not")
    .replace(/[’']/gu, "")
    .replace(/[.,!?;:[\](){}]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      previous = old;
    }
  }
  return row[b.length];
}

export function isClosePhrase(value, phrase) {
  const input = normalizeText(value);
  const target = normalizeText(phrase);

  if (!input || !target) return false;
  if (input.includes(target)) return true;

  const inputWords = input.split(" ");
  const targetWords = target.split(" ");

  // Keep non-English matching conservative.
  if (!/^[a-z ]+$/u.test(target)) return false;

  const threshold = (word) => (word.length >= 8 ? 2 : word.length >= 5 ? 1 : 0);

  // Compare words in matching-sized windows.
  for (let i = 0; i <= inputWords.length - targetWords.length; i++) {
    const window = inputWords.slice(i, i + targetWords.length);

    const matches = targetWords.every((word, j) => {
      const candidate = window[j];

      if (!/^[a-z]+$/u.test(candidate)) return false;

      return distance(candidate, word) <= threshold(word);
    });

    if (matches) return true;
  }

  return false;
}

export function isNegated(text, phrase) {
  const normalized = normalizeText(text);
  const p = normalizeText(phrase);

  if (!normalized || !p) return false;

  const at = normalized.indexOf(p);
  if (at < 0) return false;

  // Only inspect the words BEFORE the matched symptom.
  const before = normalized.slice(Math.max(0, at - 45), at);

  const negationPattern =
    /(?:^|\s)(?:no|not|never|without|denies|deny|do not|does not|did not|cannot|have not|has not|nahi|nahin|नहीं|नही|बिना|ಇಲ್ಲ|ಅಲ್ಲ|ಬೇಡ)(?:\s|$)/u;

  if (negationPattern.test(before)) return true;

  // Hindi and Kannada commonly place "not/none" after the symptom.
  // Restrict this post-match check to those scripts and the nearby phrase.
  if (/[\u0900-\u097F]/u.test(p) || /[\u0C80-\u0CFF]/u.test(p)) {
    const after = normalized.slice(at + p.length, at + p.length + 20);
    return /^(?:\s*(?:नहीं|नही|बिना|ಇಲ್ಲ|ಅಲ್ಲ|ಬೇಡ)(?:\s|$))/u.test(after);
  }

  return false;
}

const EMERGENCY_PHRASES = [
  "cannot breathe",
  "can not breathe",
  "trouble breathing",
  "difficulty breathing",
  "having difficulty breathing",
  "shortness of breath",
  "breathless",
  "gasping",
  "severe chest pain",
  "chest pressure",
  "unconscious",
  "hard to wake",
  "face drooping",
  "slurred speech",
  "heavy bleeding",
  "seizure now",
  "throat swelling",
  "tongue swelling",
  "mujhe saans lene mein dikkat",
  "saans lene mein dikkat",
  "saans nahi aa rahi",
  "seene mein dard",
  "sine mein dard",
  "सांस लेने में कठिनाई",
  "साँस लेने में कठिनाई",
  "सांस फूलना",
  "सीने में तेज दर्द",
  "बेहोश",
  "जगाने में कठिनाई",
  "चेहरा टेढ़ा",
  "बोलने में कठिनाई",
  "खून बंद नहीं",
  "गले में सूजन",
  "जीभ में सूजन",
  "ಉಸಿರಾಡಲು ಕಷ್ಟ",
  "ಉಸಿರಾಟದ ತೊಂದರೆ",
  "ತೀವ್ರ ಎದೆನೋವು",
  "ಪ್ರಜ್ಞೆ ತಪ್ಪಿ",
  "ಎಬ್ಬಿಸಲು ಕಷ್ಟ",
  "ಮುಖ ಓರೆಯಾಗಿದೆ",
  "ಮಾತನಾಡಲು ತೊಂದರೆ",
  "ರಕ್ತಸ್ರಾವ ನಿಲ್ಲುತ್ತಿಲ್ಲ",
  "ಗಂಟಲು ಊತ",
  "ನಾಲಿಗೆ ಊತ",
];

export function hasPossibleEmergencyPhrase(value) {
  const text = normalizeText(value);
  if (!text) return false;
  return EMERGENCY_PHRASES.some(
    (phrase) =>
      (text.includes(normalizeText(phrase)) ||
        isClosePhrase(text, normalizeText(phrase))) &&
      !isNegated(text, phrase),
  );
}

export const SYMPTOM_PHRASES = [
  {
    id: 0,
    phrases: ["fever", "high temperature", "fevr", "bukhar", "बुखार", "ಜ್ವರ"],
  },
  {
    id: 1,
    phrases: [
      "cough",
      "cold",
      "runny nose",
      "congestion",
      "khansi",
      "खांसी",
      "जुकाम",
      "ಕೆಮ್ಮು",
      "ಮೂಗು ಕಟ್ಟ",
    ],
  },
  {
    id: 2,
    phrases: [
      "sore throat",
      "throat pain",
      "gale mein dard",
      "गले में दर्द",
      "ಗಂಟಲು ನೋವು",
    ],
  },
  {
    id: 3,
    phrases: [
      "vomit",
      "vomiting",
      "diarrhea",
      "diarrhoea",
      "loose motion",
      "उल्टी",
      "दस्त",
      "ವಾಂತಿ",
      "ಅತಿಸಾರ",
    ],
  },
  {
    id: 4,
    phrases: ["headache", "head pain", "headace", "सिरदर्द", "ತಲೆನೋವು"],
  },
  {
    id: 5,
    phrases: [
      "body ache",
      "muscle pain",
      "body pain",
      "बदन दर्द",
      "ಮಾಂಸಪೇಶಿ ನೋವು",
    ],
  },
  {
    id: 6,
    phrases: ["rash", "itch", "itching", "खुजली", "दाने", "ತುರಿಕೆ", "ದದ್ದು"],
  },
  {
    id: 7,
    phrases: [
      "cut",
      "bruise",
      "sprain",
      "minor injury",
      "कट",
      "चोट",
      "ಮೂಗೇಟು",
      "ಉಳುಕು",
    ],
  },
  { id: 8, phrases: ["pain", "ache", "dard", "दर्द", "ನೋವು"] },
];

export function matchSymptoms(value) {
  const text = normalizeText(value);
  if (!text) return { matches: [], unclear: true };
  const matches = [];
  for (const group of SYMPTOM_PHRASES) {
    if (
      group.phrases.some(
        (phrase) =>
          !isNegated(text, phrase) &&
          (text.includes(normalizeText(phrase)) ||
            isClosePhrase(text, normalizeText(phrase))),
      )
    )
      matches.push(group.id);
  }
  return { matches: [...new Set(matches)], unclear: matches.length === 0 };
}
