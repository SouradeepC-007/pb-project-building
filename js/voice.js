import { escapeHtml } from "./utilities.js";

export class VoiceController {
  constructor(translations) {
    this.translations = translations;
    this.recognition = null;
    this.listening = false;
  }

  stop() {
    if (this.recognition) {
      this.recognition.onresult = null;
      this.recognition.onerror = null;
      try { this.recognition.stop(); } catch {}
      this.recognition = null;
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    this.listening = false;
  }

  render(container, language, onText) {
    const v = this.translations[language];
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    container.innerHTML = `
      <div class="voice-head"><strong>${escapeHtml(v.voiceTitle)}</strong>
        <button type="button" id="closeVoice" aria-label="${escapeHtml(v.close)}">×</button></div>
      <p id="voiceStatus" role="status">${escapeHtml(v.voicePrivacy)}</p>
      <div class="utility-row">
        <button type="button" id="voiceMic" ${SR ? "" : "disabled"}>${escapeHtml(this.listening ? v.stopMic : v.startMic)}</button>
        <button type="button" id="voiceRead">${escapeHtml(v.readAloud)}</button>
      </div>`;
    container.querySelector("#closeVoice").addEventListener("click", () => {
      this.stop();
      container.remove();
    });
    container.querySelector("#voiceRead").addEventListener("click", () => {
      if (!window.speechSynthesis) {
        container.querySelector("#voiceStatus").textContent = v.voiceUnsupported;
        return;
      }
      window.speechSynthesis.cancel();
      const heading = document.querySelector("#app h2")?.textContent || "";
      const content = document.querySelector("#app .desc")?.textContent || document.querySelector(".result p")?.textContent || "";
      const utterance = new SpeechSynthesisUtterance(`${heading}. ${content}`);
      utterance.lang = language === "hi" ? "hi-IN" : language === "kn" ? "kn-IN" : "en-IN";
      window.speechSynthesis.speak(utterance);
    });
    container.querySelector("#voiceMic").addEventListener("click", () => {
      if (!SR) {
        container.querySelector("#voiceStatus").textContent = v.voiceUnsupported;
        return;
      }
      if (this.listening) {
        this.stop();
        container.querySelector("#voiceStatus").textContent = v.voiceStopped;
        container.querySelector("#voiceMic").textContent = v.startMic;
        return;
      }
      this.recognition = new SR();
      this.recognition.lang = language === "hi" ? "hi-IN" : language === "kn" ? "kn-IN" : "en-IN";
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.onstart = () => {
        this.listening = true;
        container.querySelector("#voiceStatus").textContent = v.listening;
        container.querySelector("#voiceMic").textContent = v.stopMic;
      };
      this.recognition.onresult = event => {
        const text = event.results[0][0].transcript;
        onText(text);
        container.querySelector("#voiceStatus").textContent = v.heard;
      };
      this.recognition.onerror = event => {
        this.listening = false;
        let message = v.voiceError;
        if (event.error === "not-allowed" || event.error === "service-not-allowed") message = v.permissionDenied;
        if (event.error === "no-speech") message = v.noSpeech;
        container.querySelector("#voiceStatus").textContent = message;
        container.querySelector("#voiceMic").textContent = v.startMic;
      };
      this.recognition.onend = () => {
        this.listening = false;
        if (container.isConnected) {
          container.querySelector("#voiceMic").textContent = v.startMic;
        }
      };
      try { this.recognition.start(); } catch {
        container.querySelector("#voiceStatus").textContent = v.voiceError;
      }
    });
  }
}
