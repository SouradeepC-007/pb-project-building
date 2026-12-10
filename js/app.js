import { TRANSLATIONS } from "./translations.js";
import { normalizeText, matchSymptoms, hasPossibleEmergencyPhrase } from "./nlp-engine.js";
import { calculateCareLevel } from "./triage-engine.js";
import { VoiceController } from "./voice.js";
import { escapeHtml, copyText } from "./utilities.js";

const $ = id => document.getElementById(id);
let language = "en";
let step = 0;
let theme = "light";
let answers = freshAnswers();
const voice = new VoiceController(TRANSLATIONS);

function freshAnswers() {
  return { age: null, red: null, syms: [], sev: null, worse: null, dur: null, impact: null, freeText: "", nlpWarning: false };
}

function t() { return TRANSLATIONS[language]; }

function choice(label, value, group, selected, extra = "") {
  return `<button type="button" class="choice ${extra}" data-group="${group}" data-value="${value}" aria-pressed="${selected === value}">
    <span class="mark">${selected === value ? "✓" : ""}</span><span>${escapeHtml(label)}</span></button>`;
}

function resetAssessment() {
  voice.stop();
  document.querySelector("#voicePanel")?.remove();
  answers = freshAnswers();
  step = 0;
  render();
  $("app").focus();
}

function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  render();
}

function progress() {
  const current = step === 0 ? 0 : Math.min(step - 1, 3);
  $("steps").innerHTML = t().steps.map((label, i) =>
    `<div class="step ${i === current ? "active" : i < current ? "done" : ""}">
      <span class="num">${i < current ? "✓" : i + 1}</span><span>${escapeHtml(label)}</span></div>`).join("");
  document.querySelectorAll("[data-step]").forEach(el => el.textContent = `${Math.max(1, Math.min(step, 7))} / 7`);
}

function shell(kicker, title, desc, body, back = true, disabled = false) {
  const count = Math.max(1, Math.min(step, 7));
  $("app").innerHTML = `
    <div class="progress-top"><span>${escapeHtml(kicker)}</span><span data-step>${count} / 7</span></div>
    <div class="track" role="progressbar" aria-label="${escapeHtml(kicker)}" aria-valuemin="1" aria-valuemax="7" aria-valuenow="${count}">
      <div class="fill" style="width:${count / 7 * 100}%"></div></div>
    <div class="chat-kicker">${escapeHtml(kicker)}</div><h2 tabindex="-1">${escapeHtml(title)}</h2>
    <p class="desc">${escapeHtml(desc)}</p>${body}
    <div class="actions">${back ? `<button class="secondary" type="button" data-action="back">${escapeHtml(t().back)}</button>` : "<span></span>"}
    <button class="primary" type="button" data-action="next" ${disabled ? "disabled" : ""}>${escapeHtml(step === 7 ? t().finish : t().continue)}</button></div>`;
  $("app").querySelector("h2")?.focus({ preventScroll: true });
}

function render() {
  $("emergencyPrefix").textContent = language === "hi" ? "आपातकाल?" : language === "kn" ? "ತುರ್ತು?" : "Emergency?";
  $("emergencyPrefixText").textContent = language === "hi" ? "इस प्रोटोटाइप का उपयोग न करें।" : language === "kn" ? "ಈ ಮಾದರಿ ಬಳಸದಿರಿ." : "Do not use this prototype.";
  $("emergencyIndia").textContent = language === "hi" ? "भारत में कॉल करें" : language === "kn" ? "ಭಾರತದಲ್ಲಿ ಕರೆಮಾಡಿ" : "In India call";
  $("emergencyElsewhere").textContent = language === "hi" ? "अन्य जगह स्थानीय आपातकालीन नंबर पर कॉल करें।" : language === "kn" ? "ಬೇರೆಯಡೆ ಸ್ಥಳೀಯ ತುರ್ತು ಸಂಖ್ಯೆಗೆ ಕರೆಮಾಡಿ." : "elsewhere call your local emergency number.";
  $("tagline").textContent = t().tagline;
  $("eyebrow").textContent = t().eyebrow;
  $("heroTitle").textContent = t().heroTitle;
  $("heroText").textContent = t().heroText;
  $("sideTitle").textContent = t().sideTitle;
  $("sideText").textContent = t().sideText;
  $("noticeTitle").textContent = t().noticeTitle;
  $("noticeText").textContent = t().noticeText;
  $("stepsTitle").textContent = t().stepsTitle;
  $("footerLeft").textContent = t().footerLeft;
  $("footerRight").textContent = t().footerRight;
  progress();

  if (step === 0) {
    $("app").innerHTML = `<div class="chat-kicker">${escapeHtml(t().steps[0])}</div><h2 tabindex="-1">${escapeHtml(t().startTitle)}</h2>
      <p class="desc">${escapeHtml(t().startText)}</p><div class="pill">🔒 ${escapeHtml(t().privacy)}</div>
      <div class="actions"><span></span><button class="primary" type="button" data-action="begin">${escapeHtml(t().begin)} →</button></div>`;
    return;
  }
  if (step === 1) {
    shell(t().steps[0], t().ageQ, t().ageD,
      `<div class="choices">${t().ages.map((x, i) => choice(x, i, "age", answers.age)).join("")}</div>`,
      false, answers.age === null);
  } else if (step === 2) {
    shell(t().steps[1], t().redQ, t().redD,
      `<div class="choices">${t().reds.map((x, i) => choice(x, i, "red", answers.red, "red")).join("")}
       ${choice(t().none, 8, "red", answers.red)}${choice(t().unsure, 9, "red", answers.red)}</div>`,
      true, answers.red === null);
  } else if (step === 3) {
    const symptomChoices = t().syms.map((x, i) =>
      `<button type="button" class="choice" data-group="sym" data-value="${i}" aria-pressed="${answers.syms.includes(i)}">
        <span class="mark">${answers.syms.includes(i) ? "✓" : ""}</span><span>${escapeHtml(x)}</span></button>`).join("");
    shell(t().steps[2], t().symQ, t().symD,
      `<section aria-label="${escapeHtml(t().nlpLabel)}"><label for="freeText"><b>${escapeHtml(t().nlpLabel)}</b></label>
       <p class="helper">${escapeHtml(t().nlpHint)}</p>
       <textarea id="freeText" class="free-text" maxlength="600" placeholder="${escapeHtml(t().nlpPlaceholder)}">${escapeHtml(answers.freeText)}</textarea>
       <div class="utility-row"><button type="button" data-action="analyze">${escapeHtml(t().match)}</button><button type="button" data-action="clear-text">${escapeHtml(t().clear)}</button></div>
       <div id="nlpStatus" class="status hidden" role="status"></div></section>
       <hr class="divider"><b>${escapeHtml(t().symQ)}</b><p class="helper">${escapeHtml(t().symD)}</p>
       <div class="choices">${symptomChoices}</div>`, true, answers.syms.length === 0);
  } else if (step === 4) {
    shell(t().steps[3], t().sevQ, t().sevD,
      `<div class="choices">${t().sevs.map((x, i) => choice(x, i, "sev", answers.sev)).join("")}</div>`,
      true, answers.sev === null);
  } else if (step === 5) {
    shell(t().steps[3], t().worseQ, t().worseD,
      `<div class="choices">${choice(t().yes, 0, "worse", answers.worse)}${choice(t().no, 1, "worse", answers.worse)}${choice(t().unsure, 2, "worse", answers.worse)}</div>`,
      true, answers.worse === null);
  } else if (step === 6) {
    shell(t().steps[3], t().durQ, t().durD,
      `<div class="choices">${t().durs.map((x, i) => choice(x, i, "dur", answers.dur)).join("")}</div>`,
      true, answers.dur === null);
  } else if (step === 7) {
    shell(t().steps[3], t().impactQ, t().impactD,
      `<div class="choices">${t().impacts.map((x, i) => choice(x, i, "impact", answers.impact)).join("")}</div>`,
      true, answers.impact === null);
  } else if (step === 8) {
    showResult();
  }
}

function analyzeText() {
  const box = $("freeText");
  if (!box) return;
  answers.freeText = box.value.trim().slice(0, 600);
  const status = $("nlpStatus");
  status.classList.remove("hidden");
  if (!normalizeText(answers.freeText)) {
    status.textContent = t().nlpNoMatch;
    return;
  }
  status.textContent = t().loading;
  setTimeout(() => {
    if (hasPossibleEmergencyPhrase(answers.freeText)) {
      answers.nlpWarning = true;
      status.setAttribute("role", "alert");
      status.textContent = t().nlpEmergency;
      step = 8;
      showResult();
      return;
    }
    const result = matchSymptoms(answers.freeText);
    answers.nlpWarning = false;
    if (!result.unclear) {
      for (const id of result.matches) if (!answers.syms.includes(id)) answers.syms.push(id);
      status.textContent = t().nlpMatched;
      render();
    } else status.textContent = t().nlpNoMatch;
  }, 180);
}

function reasonText(code) {
  const map = {
    "selected-warning-sign": t().redFlag || t().redQ,
    "uncertain-warning-answer": t().unsure,
    "missing-warning-answer": t().errorSelection,
    "missing-critical-answers": t().unsure,
    "severe": t().sevQ,
    "rapid-worsening": t().worseQ,
    "daily-impact": t().impactQ,
    "duration-over-three-days": t().durQ,
    "infant": t().ages[0],
    "age-careful-review": t().ageD,
    "uncertain-answer": t().unsure,
    "unlisted-symptom": t().nlpNoMatch,
    "possible-emergency-phrase": t().nlpEmergency,
    "mild-recent-low-impact": t().homeText
  };
  return map[code] || code;
}

function showResult() {
  const engine = calculateCareLevel(answers);
  const level = engine.level;
  const titles = { emergency: t().emergencyTitle, urgent: t().urgentTitle, clinic: t().clinicTitle, home: t().homeTitle };
  const texts = { emergency: t().emergencyText, urgent: t().urgentText, clinic: t().clinicText, home: t().homeText };
  const extras = [];
  if (answers.age === 0 || answers.age === 1 || answers.age === 2) extras.push(t().minor);
  if (answers.syms.includes(9)) extras.push(t().nlpNoMatch);
  const reasonItems = [...new Set(engine.reasons)].map(code => `<li>${escapeHtml(reasonText(code))}</li>`).join("");
  const bullets = level === "home" ? `<ul>${t().homeBullets.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : "";
  $("app").innerHTML = `
    <div class="progress-top"><span>${escapeHtml(t().resultTitle)}</span><span>✓</span></div>
    <div class="track"><div class="fill" style="width:100%"></div></div>
    <div class="result ${level}" role="region" aria-label="${escapeHtml(titles[level])}">
      <span class="result-label">${escapeHtml(level === "emergency" ? t().emergencyTitle : level)}</span>
      <h2>${escapeHtml(titles[level])}</h2><p>${escapeHtml(texts[level])}</p>
      ${level === "emergency" ? `<a class="call" href="tel:112">${escapeHtml(t().indiaEmergency)}</a>` : ""}
      ${bullets}<h3>${escapeHtml(t().why)}</h3><ul>${reasonItems}</ul>
      ${extras.length ? `<div class="next-box"><b>${escapeHtml(t().next)}</b><br>${extras.map(escapeHtml).join("<br>")}</div>` : ""}
    </div>
    <div class="fine"><b>${escapeHtml(t().safety)}:</b> ${escapeHtml(t().noDiagnosis)}<br>${escapeHtml(t().privacy)}</div>
    <div class="actions"><button class="secondary" type="button" data-action="edit">${escapeHtml(t().change)}</button>
      <button class="primary" type="button" data-action="restart">${escapeHtml(t().restart)}</button></div>
    <div class="utility-row"><button type="button" data-action="print">${escapeHtml(t().print)}</button>
      <button type="button" data-action="copy">${escapeHtml(t().copy)}</button></div>`;
}

$("app").addEventListener("input", event => {
  if (event.target?.id === "freeText") answers.freeText = event.target.value.slice(0, 600);
});

$("app").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const action = button.dataset.action;
  if (action === "begin") { step = 1; render(); return; }
  if (action === "restart") { resetAssessment(); return; }
  if (action === "edit") { step = 1; render(); return; }
  if (action === "back") { step = Math.max(1, step - 1); render(); return; }
  if (action === "analyze") { analyzeText(); return; }
  if (action === "clear-text") { answers.freeText = ""; $("freeText").value = ""; $("nlpStatus").classList.add("hidden"); return; }
  if (action === "print") { window.print(); return; }
  if (action === "copy") {
    const summary = `${document.querySelector(".result h2")?.textContent || ""}\n\n${document.querySelector(".result p")?.textContent || ""}\n\n${t().noDiagnosis}`;
    copyText(summary).then(() => { button.textContent = t().copied; }).catch(() => { button.textContent = t().copyUnavailable; });
    return;
  }
  if (button.dataset.group) {
    const group = button.dataset.group;
    const value = Number(button.dataset.value);
    if (group === "sym") {
      if (value === 9) answers.syms = answers.syms.includes(9) ? [] : [9];
      else {
        answers.syms = answers.syms.filter(id => id !== 9);
        answers.syms = answers.syms.includes(value) ? answers.syms.filter(id => id !== value) : [...answers.syms, value];
      }
    } else answers[group] = value;
    render();
    return;
  }
  if (action === "next") {
    if (step === 1 && answers.age === null) return;
    if (step === 2 && answers.red === null) return;
    if (step === 3 && answers.syms.length === 0) return;
    if (step === 4 && answers.sev === null) return;
    if (step === 5 && answers.worse === null) return;
    if (step === 6 && answers.dur === null) return;
    if (step === 7 && answers.impact === null) return;
    if (answers.nlpWarning || (step === 2 && answers.red !== 8)) { step = 8; showResult(); return; }
    step = step === 7 ? 8 : step + 1;
    render();
  }
});

$("language").addEventListener("change", event => setLanguage(event.target.value));
$("theme").addEventListener("click", () => {
  theme = theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  $("theme").setAttribute("aria-pressed", String(theme === "dark"));
});
$("voice").addEventListener("click", () => {
  let panel = $("voicePanel");
  if (panel) { voice.stop(); panel.remove(); return; }
  panel = document.createElement("div");
  panel.id = "voicePanel";
  panel.className = "voice-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  document.querySelector(".shell").appendChild(panel);
  voice.render(panel, language, text => {
    if (step === 3) {
      answers.freeText = `${answers.freeText} ${text}`.trim().slice(0, 600);
      if ($("freeText")) $("freeText").value = answers.freeText;
    }
  });
});

render();
