const RANK = { home: 0, clinic: 1, urgent: 2, emergency: 3 };

export function calculateCareLevel(answer) {
  if (!answer || typeof answer !== "object") {
    return { level: "urgent", reasons: ["missing-critical-answers"] };
  }
  if (answer.nlpWarning === true) {
    return { level: "emergency", reasons: ["possible-emergency-phrase"] };
  }
  if (answer.red !== 8 && answer.red !== null && answer.red !== undefined) {
    return {
      level: answer.red === 9 ? "urgent" : "emergency",
      reasons: [answer.red === 9 ? "uncertain-warning-answer" : "selected-warning-sign"]
    };
  }
  if (answer.red === null || answer.red === undefined) {
    return { level: "urgent", reasons: ["missing-warning-answer"] };
  }

  let level = "home";
  const reasons = [];
  const raise = next => {
    if (RANK[next] > RANK[level]) level = next;
  };
  const critical = ["age", "red", "sev", "worse", "dur", "impact"];
  if (critical.some(key => answer[key] === null || answer[key] === undefined)) {
    raise("urgent"); reasons.push("missing-critical-answers");
  }
  if (answer.sev === 2) { raise("urgent"); reasons.push("severe"); }
  if (answer.worse === 0) { raise("urgent"); reasons.push("rapid-worsening"); }
  if (answer.impact === 2) { raise("urgent"); reasons.push("daily-impact"); }
  if (answer.dur === 2) { raise("clinic"); reasons.push("duration-over-three-days"); }
  if (answer.age === 0) { raise("urgent"); reasons.push("infant"); }
  else if ([1, 2, 4].includes(answer.age)) { raise("clinic"); reasons.push("age-careful-review"); }
  if ([answer.sev, answer.worse, answer.dur, answer.impact].includes(3)) {
    raise("urgent"); reasons.push("uncertain-answer");
  }
  if (Array.isArray(answer.syms) && answer.syms.includes(9)) {
    raise("urgent"); reasons.push("unlisted-symptom");
  }
  if (answer.sev === 1 || answer.impact === 1) raise("clinic");
  if (level === "home") reasons.push("mild-recent-low-impact");
  return { level, reasons };
}
