# Viva Questions

1. **What problem does TriageAssist solve?** It helps users consider emergency, urgent, clinic or home-care guidance; it does not diagnose.
2. **What is H3?** The project addresses uncertainty about choosing clinic, hospital or home care.
3. **Is this clinically validated?** No. It is an educational prototype.
4. **What is the NLP implementation?** Normalization, phrase dictionaries, negation checks and a small Levenshtein-style word-distance check.
5. **Does it use AI or machine learning?** No. It uses deterministic rules and keyword matching.
6. **How are contractions handled?** Text normalization converts `can't`, `don't`, `won't` and related forms.
7. **How are negations handled?** Before/after a matched emergency phrase, terms such normal "not", "no", Hindi नहीं and Kannada ಇಲ್ಲ are checked.
8. **What happens if an emergency warning is selected?** The UI jumps to an emergency result and later answers cannot lower it.
9. **How are missing answers handled?** They raise the result conservatively to urgent instead of permitting a reassuring home result.
10. **What are the four care levels?** Emergency, urgent medical advice, clinic assessment and possible home monitoring.
11. **What answers influence the result?** Age, warning sign, severity, worsening, duration, impact and unlisted symptoms.
12. **Why is the engine pure?** It accepts data and returns a level and reasons, making behavior independently testable.
13. **How are languages translated?** `translations.js` centralizes major interface strings for English, Hindi and Kannada.
14. **How does voice input work?** Browser SpeechRecognition is used when available.
15. **How is read-aloud implemented?** Browser SpeechSynthesis reads the current heading and description.
16. **What does voice cleanup do?** Closing the panel or restarting stops recognition and cancels synthesized speech.
17. **What about microphone privacy?** Speech recognition may send audio to a browser/vendor provider; this is disclosed in UI and docs.
18. **Does TriageAssist store answers?** No. Answers stay in memory and are cleared on refresh/reset.
19. **How is accessibility handled?** Semantic controls, labels, live status, keyboard focus and reduced-motion CSS.
20. **How was testing performed?** Node deterministic tests plus browser startup and desktop flow verification.
21. **How many automated tests pass?** 34/34 in the final run.
22. **What happens with unclear language?** The app asks for closer options or clarification rather than confident interpretation.
23. **Why 112?** It is clearly presented as an India-specific emergency fallback.
24. **What are the main limitations?** Missed phrases, false matches, no clinical validation and browser-dependent voice.
25. **What future improvements are proposed?** Clinical review, larger language resources and additional accessibility and device testing.
