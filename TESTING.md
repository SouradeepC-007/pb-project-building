# Testing Report

## Automated results
Final run: **34/34 tests passed**.

### Test categories
- Missing critical answers and missing warning signs
- Emergency precedence and NLP emergency override
- All four care levels
- Severe, worsening, impact, duration and age cases
- Contradictory uncertain answers
- Unlisted symptoms
- English contractions and emergency phrases
- Hindi Roman and Devanagari phrases
- Kannada phrases
- Negated emergency phrases
- Ordinary phrases
- Punctuation normalization
- Integrated fuzzy symptom matching
- Translation key completeness

## Syntax
`npm run check` passed for app, translations, NLP, triage engine, voice, utilities and tests.

## Application startup
Started with `python -m http.server 8001` and loaded at `http://127.0.0.1:8001/`.

## Browser verification
Verified in the Chromium-based integrated browser:
- Initial landing page rendered.
- English, Hindi and Kannada selectors changed the interface.
- Desktop warning-flow reached the emergency result.
- An emergency selection produced “Get emergency help now” with a 112 link.
- Hindi and Kannada, landing and emergency screenshots were captured.
- Dark mode and voice dialog were implemented; live microphone permission was not available for automated verification.

## Known unperformed checks
- Physical mobile-device testing
- Firefox/Safari/Edge voice testing
- Screen-reader audit
- Clinical validation
- Real emergency recognition validation

## Commands
```bash
npm test
npm run check
npm start
```
