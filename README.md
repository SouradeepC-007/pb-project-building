# TriageAssist 6.0

TriageAssist is a multilingual, rule-based educational symptom guidance prototype for REVA University's H3 project.

## Problem statement
People often do not know whether to visit a clinic, a hospital or rest at home. TriageAssist uses a calm guided conversation to help users consider an appropriate level of care, **without diagnosis**.

## Objectives
- Provide one-question-at-a-time symptom guidance.
- Support English, Hindi and Kannada consistently.
- Prioritize emergency warning signs and possible emergency language.
- Explain the answers influencing each illustrative result.
- Preserve privacy and clearly disclose limitations.

## Features
- Responsive, accessible chat-style assessment.
- Adaptive conservative result escalation.
- Deterministic multilingual phrase matching, spelling-distance matching and negation checks.
- Emergency, urgent, clinic and home-care result levels.
- Browser voice input and read-aloud controls with graceful fallbacks.
- Dark mode, restart, Back/Edit, print and copy summary.

## Architecture
```text
index.html
css/style.css
js/
  app.js             Assessment and UI flow
  translations.js    English, Hindi and Kannada interface strings
  nlp-engine.js      Normalization and deterministic phrase matching
  triage-engine.js   Pure safety-first care-level rules
  voice.js           SpeechRecognition/SpeechSynthesis lifecycle
  utilities.js       Escaping and clipboard helpers
  tests.js           Automated deterministic tests
assets/              Real browser screenshots
docs/                Academic and viva documents
```

## Run locally
Requires Python 3 and a modern browser.

```bash
npm start
```

Open `http://localhost:8000`.

There is no build step and no backend.

## Testing
```bash
npm test
npm run check
```

The suite covers warning precedence, missing answers, contradiction, all care levels, English/Hindi/Kannada phrases, negation, spelling variations and translations.

## GitHub Pages
1. Create a repository and push this project folder.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**, select the main branch and root folder.
4. Open the generated GitHub Pages URL.

## Voice privacy
Browser SpeechRecognition availability depends on the browser. Recognition may send audio to the browser vendor or service provider. SpeechSynthesis reads text in the browser. The app asks permission only through the browser and clears the voice recognition on panel close or assessment reset.

## Limitations
- Educational prototype, not a medical device.
- Rules and thresholds are not clinically validated.
- NLP is deterministic keyword matching, not AI or a diagnosis system.
- Emergency detection is not complete and may miss or misinterpret wording.
- 112 is an India-specific fallback, not a universal emergency number.
- Live speech recognition behavior varies by browser and device.
- No clinical database, authentication or persistent answer storage is used.

## Future scope
Qualified clinical review, larger reviewed phrase dictionaries, stronger accessibility testing and optional human-reviewed language resources.
