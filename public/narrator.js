/**
 * Narrator.js - Accessible Thai Audio Narration Module for Educational Games
 * โมดูลเสียงพากย์กลางสำหรับเกมการศึกษา HTML เดี่ยว (Vanilla JS ไม่มี dependencies)
 * รองรับทั้ง SpeechSynthesis (th-TH) และไฟล์เสียงจริง (Audio Assets) พร้อม UI เข้าถึงได้
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Narrator = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // --- Constants ---
  const SPEED_RATES = {
    slowest: 0.6,
    slow: 0.75,
    normal: 0.9
  };

  const AUDIO_SPEED_RATES = {
    slowest: 0.8,
    slow: 0.9,
    normal: 1.0
  };

  const FEEDBACK_TEXTS = {
    correct: 'ถูกต้อง เก่งมาก',
    incorrect: 'ยังไม่ถูก ลองใหม่อีกครั้ง'
  };

  const SEQUENCE_PAUSE_MS = 800; // เว้นจังหวะ 0.8 วินาทีระหว่างประโยค

  // --- Internal State ---
  const state = {
    assets: {},
    enabled: true,
    muted: false,
    rateKey: 'slow',
    thaiVoice: null,
    hasCheckedVoice: false,
    voiceWarningShown: false,

    // Runtime state
    activeSequenceToken: 0,
    currentAudio: null,
    currentUtterance: null,
    lastSequence: [],
    lastSingleItem: null,
    isSpeaking: false,

    // DOM References
    captionEl: null,
    warningEl: null,
    uiContainer: null,
    buttons: {
      repeat: null,
      stop: null,
      mute: null,
      rateSelect: null
    },

    // Callbacks
    onCaptionChange: null,
    onStateChange: null
  };

  // --- Helper: Delay Promise ---
  function delay(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  // --- Thai Voice Detection ---
  function detectThaiVoice() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    // 1. Look for exact or variant th-TH
    for (let i = 0; i < voices.length; i++) {
      const v = voices[i];
      const lang = (v.lang || '').toLowerCase().replace('_', '-');
      if (lang === 'th-th' || lang.startsWith('th')) {
        return v;
      }
    }
    return null;
  }

  function checkVoiceSupport() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showVoiceWarning('เบราว์เซอร์นี้ไม่รองรับระบบออกเสียง แต่คุณสามารถเล่นเกมต่อด้วยข้อความบนหน้าจอได้ตามปกติ');
      return;
    }

    state.thaiVoice = detectThaiVoice();
    if (state.thaiVoice) {
      state.hasCheckedVoice = true;
      hideVoiceWarning();
      return;
    }

    // Try listening to voiceschanged
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = function () {
        state.thaiVoice = detectThaiVoice();
        state.hasCheckedVoice = true;
        if (!state.thaiVoice) {
          showVoiceWarning('ไม่พบเสียงพากย์ภาษาไทยในเครื่อง เกมจะแสดงข้อความบรรยายบนหน้าจอให้อัตโนมัติ');
        } else {
          hideVoiceWarning();
        }
      };
    }

    // Fallback timer if onvoiceschanged doesn't trigger
    setTimeout(function () {
      if (!state.hasCheckedVoice) {
        state.thaiVoice = detectThaiVoice();
        state.hasCheckedVoice = true;
        if (!state.thaiVoice) {
          showVoiceWarning('ไม่พบเสียงพากย์ภาษาไทยในเครื่อง เกมจะแสดงข้อความบรรยายบนหน้าจอให้อัตโนมัติ');
        }
      }
    }, 600);
  }

  function showVoiceWarning(message) {
    if (!state.warningEl && state.uiContainer) {
      const w = document.createElement('div');
      w.className = 'narrator-warning-banner';
      w.setAttribute('role', 'status');
      w.style.cssText =
        'display:block;margin:6px 0;padding:6px 12px;background:#fef3c7;color:#92400e;border:1px solid #fde68a;border-radius:8px;font-size:12px;font-weight:600;line-height:1.4;text-align:center;';
      state.warningEl = w;
      state.uiContainer.prepend(w);
    }
    if (state.warningEl) {
      state.warningEl.textContent = message;
      state.warningEl.style.display = 'block';
    }
    state.voiceWarningShown = true;
  }

  function hideVoiceWarning() {
    if (state.warningEl) {
      state.warningEl.style.display = 'none';
    }
    state.voiceWarningShown = false;
  }

  // --- Caption Display Update (aria-live="polite") ---
  function updateCaption(text) {
    const cleanText = text || '';
    if (state.captionEl) {
      state.captionEl.textContent = cleanText;
      if (cleanText) {
        state.captionEl.setAttribute('aria-hidden', 'false');
      } else {
        state.captionEl.setAttribute('aria-hidden', 'true');
      }
    }
    if (typeof state.onCaptionChange === 'function') {
      try {
        state.onCaptionChange(cleanText);
      } catch (e) {
        console.warn('Narrator.onCaptionChange error:', e);
      }
    }
  }

  // --- Core Speech / Audio Functions ---

  /**
   * หยุดเสียงที่กำลังเล่นและยกเลิกคิวทั้งหมดทันที
   */
  function stop() {
    // Invalidate any active sequence loop
    state.activeSequenceToken++;
    state.isSpeaking = false;

    // 1. Stop audio element
    if (state.currentAudio) {
      try {
        state.currentAudio.pause();
        state.currentAudio.currentTime = 0;
      } catch (e) {}
      state.currentAudio = null;
    }

    // 2. Stop speech synthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
      state.currentUtterance = null;
    }

    updateUIState();
  }

  /**
   * เล่นเสียงเดี่ยว: ถ้ามีไฟล์ใน assets[id] ให้เล่นไฟล์เสียงก่อน ถ้าไม่มีให้ใช้ SpeechSynthesis
   * @param {string} text - ข้อความที่ต้องพูดและแสดงบนจอ
   * @param {Object} [options] - ตัวเลือก { id, rate }
   * @returns {Promise<void>}
   */
  function speak(text, options) {
    const opts = options || {};
    const textToSpeak = (text || '').trim();
    if (!textToSpeak) return Promise.resolve();

    state.lastSingleItem = { text: textToSpeak, options: opts };

    // อัปเดตข้อความบนจอทุกครั้งก่อนพูดตามกติกาข้อ 2
    updateCaption(textToSpeak);

    // หากปิดเสียงอยู่ หรือ Narrator ปิดใช้งาน ไม่ส่งเสียงแต่แสดงข้อความเสมือนแล้ว resolve
    if (!state.enabled || state.muted) {
      return delay(400);
    }

    const myToken = ++state.activeSequenceToken;
    state.isSpeaking = true;
    updateUIState();

    return new Promise(function (resolve) {
      let isSettled = false;
      function finalize() {
        if (!isSettled) {
          isSettled = true;
          if (state.activeSequenceToken === myToken) {
            state.isSpeaking = false;
            updateUIState();
          }
          resolve();
        }
      }

      // 1. Check if audio asset exists for the given ID
      const assetUrl = opts.id && state.assets ? state.assets[opts.id] : null;

      if (assetUrl) {
        try {
          const audio = new Audio(assetUrl);
          state.currentAudio = audio;
          audio.playbackRate = AUDIO_SPEED_RATES[state.rateKey] || 1.0;

          audio.onended = function () {
            state.currentAudio = null;
            finalize();
          };

          audio.onerror = function () {
            // Audio asset failed -> Fallback to SpeechSynthesis automatically
            state.currentAudio = null;
            fallbackToSpeech();
          };

          const playPromise = audio.play();
          if (playPromise !== undefined) {
            playPromise.catch(function () {
              // Autoplay policy or error -> Fallback to SpeechSynthesis
              state.currentAudio = null;
              fallbackToSpeech();
            });
          }
          return;
        } catch (e) {
          fallbackToSpeech();
          return;
        }
      } else {
        fallbackToSpeech();
      }

      // 2. SpeechSynthesis Fallback
      function fallbackToSpeech() {
        if (state.activeSequenceToken !== myToken) {
          finalize();
          return;
        }

        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
          // No SpeechSynthesis support -> graceful fallback with visible caption
          finalize();
          return;
        }

        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(textToSpeak);
          state.currentUtterance = utterance;

          utterance.lang = 'th-TH';
          if (state.thaiVoice) {
            utterance.voice = state.thaiVoice;
          }

          utterance.rate = SPEED_RATES[state.rateKey] || 0.75;
          utterance.pitch = 1.0;
          utterance.volume = 1.0;

          utterance.onend = function () {
            state.currentUtterance = null;
            finalize();
          };

          utterance.onerror = function () {
            state.currentUtterance = null;
            finalize();
          };

          // Guard against mobile speech hanging
          const durationEstimate = Math.max(1200, textToSpeak.length * 200);
          const hangTimeout = setTimeout(function () {
            if (!isSettled && state.activeSequenceToken === myToken) {
              finalize();
            }
          }, durationEstimate + 3500);

          const origFinalize = finalize;
          finalize = function () {
            clearTimeout(hangTimeout);
            origFinalize();
          };

          window.speechSynthesis.speak(utterance);
        } catch (err) {
          finalize();
        }
      }
    });
  }

  /**
   * อ่านต่อเนื่องเป็นลำดับ เว้นจังหวะ 0.8 วินาทีระหว่างประโยค
   * @param {Array<string|{text: string, id?: string}>} items - รายการข้อความ
   * @returns {Promise<void>}
   */
  async function speakSequence(items) {
    if (!Array.isArray(items) || items.length === 0) return;

    // บันทึกลำดับล่าสุดไว้สำหรับ Narrator.repeat()
    state.lastSequence = items.map(function (it) {
      return typeof it === 'string' ? { text: it } : it;
    });

    stop();
    const myToken = ++state.activeSequenceToken;

    for (let i = 0; i < state.lastSequence.length; i++) {
      if (state.activeSequenceToken !== myToken) break;

      const item = state.lastSequence[i];
      await speak(item.text, { id: item.id });

      if (state.activeSequenceToken !== myToken) break;

      // เว้นจังหวะ 0.8 วินาทีระหว่างประโยค (ยกเว้นประโยคสุดท้าย)
      if (i < state.lastSequence.length - 1) {
        await delay(SEQUENCE_PAUSE_MS);
      }
    }
  }

  /**
   * อ่านซ้ำข้อความล่าสุด (ถ้ามีลำดับข้อความให้อ่านทั้งลำดับ ถ้ามีข้อความเดี่ยวให้อ่านข้อความเดี่ยว)
   */
  function repeat() {
    if (state.lastSequence && state.lastSequence.length > 0) {
      speakSequence(state.lastSequence);
    } else if (state.lastSingleItem) {
      stop();
      speak(state.lastSingleItem.text, state.lastSingleItem.options);
    }
  }

  /**
   * ปรับความเร็วเสียงพากย์: slowest (0.6), slow (0.75 - ค่าเริ่มต้น), normal (0.9)
   * @param {'slowest'|'slow'|'normal'} rateKey
   */
  function setRate(rateKey) {
    if (SPEED_RATES[rateKey] !== undefined) {
      state.rateKey = rateKey;
    } else {
      state.rateKey = 'slow';
    }
    if (state.buttons.rateSelect) {
      state.buttons.rateSelect.value = state.rateKey;
    }
    updateUIState();
  }

  /**
   * เปิด/ปิดเสียงพากย์ (Mute Toggle)
   * เมื่อปิดเสียง เกมยังเล่นได้ครบ และข้อความยังแสดงบนจอเสมอตามกติกา
   */
  function toggleMute() {
    state.muted = !state.muted;
    if (state.muted) {
      stop();
    }
    updateUIState();
    return state.muted;
  }

  /**
   * อ่านโจทย์คำถามตามลำดับมาตรฐาน:
   * คำถาม → ตัวเลือกทีละตัวพร้อมตำแหน่ง → รอตอบ
   * @param {Object} params
   * @param {string} params.prompt - ข้อความคำถาม (ถ้าเป็น fill-blank ให้ระบุ "___" จะแปลงเป็น "ช่องว่าง" อัตโนมัติ)
   * @param {Array<string|{text: string, id?: string}>} params.choices - ตัวเลือกคำตอบ
   * @param {Array<string>} [params.positionLabels] - ชื่อตำแหน่ง (เช่น ["ซ้าย", "ขวา"] หรือ ["ช่องซ้าย", "ช่องกลาง", "ช่องขวา"])
   * @param {string} [params.id] - รหัสโจทย์สำหรับแมปเสียง
   * @returns {Promise<void>}
   */
  function readQuestion(params) {
    stop();
    if (!params) return Promise.resolve();

    const promptText = (params.prompt || '').trim();
    // กติกาข้อ 3 สำหรับ fill-blank: ออกเสียงช่องว่างว่า "ช่องว่าง"
    const spokenPrompt = promptText
      .replace(/_{2,}/g, ' ช่องว่าง ')
      .replace(/\s+/g, ' ')
      .trim();

    const sequence = [];
    if (spokenPrompt) {
      sequence.push({
        text: spokenPrompt,
        id: params.id ? `${params.id}_prompt` : undefined
      });
    }

    const choices = params.choices || [];
    const positionLabels = params.positionLabels || [];

    for (let i = 0; i < choices.length; i++) {
      const choice = choices[i];
      const rawText = typeof choice === 'object' && choice !== null
        ? (choice.text || choice.label || choice.title || '')
        : String(choice);

      // กำหนดตำแหน่งตาม positionLabels หรือค่าเริ่มต้นที่เป็นมิตร
      let label = positionLabels[i];
      if (!label) {
        label = `ตัวเลือกที่ ${i + 1}`;
      }

      // ประโยคสั้น ตรงไปตรงมา ไม่มีอุปมา: "[ตำแหน่ง]: [ข้อความตัวเลือก]"
      const choiceSpoken = `${label}: ${rawText.trim()}`;
      const choiceId = params.id
        ? `${params.id}_choice_${i}`
        : (typeof choice === 'object' && choice?.id ? choice.id : undefined);

      sequence.push({
        text: choiceSpoken,
        id: choiceId
      });
    }

    return speakSequence(sequence);
  }

  /**
   * อ่านผลลัพธ์การตอบ (Feedback) ด้วยถ้อยคำคงที่เสมอตามกติกาข้อ 4:
   * ถูก = "ถูกต้อง เก่งมาก"
   * ผิด = "ยังไม่ถูก ลองใหม่อีกครั้ง"
   * @param {boolean} isCorrect
   * @returns {Promise<void>}
   */
  function readFeedback(isCorrect) {
    stop();
    const feedbackText = isCorrect ? FEEDBACK_TEXTS.correct : FEEDBACK_TEXTS.incorrect;
    const feedbackId = isCorrect ? 'feedback_correct' : 'feedback_incorrect';
    return speak(feedbackText, { id: feedbackId });
  }

  // --- Accessible UI Builder ---
  function updateUIState() {
    if (state.buttons.mute) {
      if (state.muted) {
        state.buttons.mute.setAttribute('aria-label', 'เปิดเสียงพากย์');
        state.buttons.mute.innerHTML = '🔇 <span class="narrator-btn-label">ปิดเสียง</span>';
        state.buttons.mute.classList.add('narrator-muted');
      } else {
        state.buttons.mute.setAttribute('aria-label', 'ปิดเสียงพากย์');
        state.buttons.mute.innerHTML = '🔊 <span class="narrator-btn-label">เปิดเสียง</span>';
        state.buttons.mute.classList.remove('narrator-muted');
      }
    }

    if (state.buttons.stop) {
      state.buttons.stop.disabled = !state.isSpeaking;
      state.buttons.stop.style.opacity = state.isSpeaking ? '1' : '0.5';
    }

    if (state.buttons.rateSelect) {
      state.buttons.rateSelect.value = state.rateKey;
    }

    if (typeof state.onStateChange === 'function') {
      try {
        state.onStateChange({
          muted: state.muted,
          rate: state.rateKey,
          isSpeaking: state.isSpeaking
        });
      } catch (e) {}
    }
  }

  /**
   * สร้างแถบควบคุมเสียงและกล่องคำบรรยาย Accessible UI
   * @param {HTMLElement|string} mountTarget - ตัวระบุ container สำหรับวาง UI
   */
  function createUI(mountTarget) {
    let container = null;
    if (typeof mountTarget === 'string') {
      container = document.querySelector(mountTarget);
    } else if (mountTarget instanceof HTMLElement) {
      container = mountTarget;
    }

    if (!container) {
      container = document.createElement('div');
      container.id = 'narrator-controls-container';
      document.body.prepend(container);
    }
    state.uiContainer = container;

    // Inject CSS for Accessibility (Focus-visible, minimum 48px touch targets)
    const styleId = 'narrator-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        .narrator-toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          font-family: inherit;
        }
        .narrator-btn {
          min-width: 48px;
          min-height: 48px;
          padding: 8px 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          background: #f8fafc;
          color: #1e293b;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.15s, transform 0.05s, border-color 0.15s;
          user-select: none;
        }
        .narrator-btn:hover:not(:disabled) {
          background: #f1f5f9;
          border-color: #94a3b8;
        }
        .narrator-btn:active:not(:disabled) {
          transform: scale(0.97);
        }
        .narrator-btn:focus-visible {
          outline: 3px solid #0284c7 !important;
          outline-offset: 2px !important;
        }
        .narrator-btn:disabled {
          cursor: not-allowed;
          opacity: 0.5;
        }
        .narrator-btn.narrator-muted {
          background: #fee2e2;
          color: #991b1b;
          border-color: #fca5a5;
        }
        .narrator-select {
          min-height: 48px;
          padding: 8px 12px;
          background: #f8fafc;
          color: #1e293b;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }
        .narrator-select:focus-visible {
          outline: 3px solid #0284c7 !important;
          outline-offset: 2px !important;
        }
        .narrator-caption-box {
          width: 100%;
          margin-top: 6px;
          padding: 8px 14px;
          background: #f8fafc;
          border-left: 4px solid #0284c7;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
          line-height: 1.5;
          min-height: 24px;
        }
        .narrator-caption-box[aria-hidden="true"] {
          display: none;
        }
        @media (max-width: 640px) {
          .narrator-btn-label {
            display: none;
          }
        }
      `;
      document.head.appendChild(style);
    }

    container.innerHTML = `
      <div class="narrator-toolbar" role="region" aria-label="แถบควบคุมเสียงพากย์">
        <button type="button" class="narrator-btn" id="narrator-btn-repeat" aria-label="อ่านซ้ำข้อความล่าสุด">
          🔊 <span class="narrator-btn-label">อ่านซ้ำ</span>
        </button>
        <button type="button" class="narrator-btn" id="narrator-btn-stop" aria-label="หยุดเสียงพากย์" disabled>
          ⏹ <span class="narrator-btn-label">หยุด</span>
        </button>
        <button type="button" class="narrator-btn" id="narrator-btn-mute" aria-label="ปิดเสียงพากย์">
          🔊 <span class="narrator-btn-label">เปิดเสียง</span>
        </button>
        <label for="narrator-rate-select" class="sr-only" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">ความเร็วเสียงพากย์</label>
        <select class="narrator-select" id="narrator-rate-select" aria-label="เลือกความเร็วเสียงพากย์">
          <option value="slowest">ความเร็ว: ช้ามาก (0.6x)</option>
          <option value="slow" selected>ความเร็ว: ช้า (0.75x)</option>
          <option value="normal">ความเร็ว: ปกติ (0.9x)</option>
        </select>
        <div class="narrator-caption-box" id="narrator-caption-text" role="status" aria-live="polite" aria-hidden="true"></div>
      </div>
    `;

    // Hook references & events
    state.buttons.repeat = container.querySelector('#narrator-btn-repeat');
    state.buttons.stop = container.querySelector('#narrator-btn-stop');
    state.buttons.mute = container.querySelector('#narrator-btn-mute');
    state.buttons.rateSelect = container.querySelector('#narrator-rate-select');
    state.captionEl = container.querySelector('#narrator-caption-text');

    state.buttons.repeat.addEventListener('click', function () {
      repeat();
    });

    state.buttons.stop.addEventListener('click', function () {
      stop();
    });

    state.buttons.mute.addEventListener('click', function () {
      toggleMute();
    });

    state.buttons.rateSelect.addEventListener('change', function (e) {
      setRate(e.target.value);
    });

    updateUIState();
  }

  // --- Narrator Public API ---
  const Narrator = {
    /**
     * กำหนดค่าเริ่มต้นให้กับ Narrator
     * @param {Object} config
     * @param {Object} [config.assets] - แผนที่ไฟล์เสียง { [id]: "url.mp3" }
     * @param {boolean} [config.enabled=true] - เปิดใช้งานเสียงหรือไม่
     * @param {HTMLElement|string} [config.mountEl] - คอนเทนเนอร์สำหรับปุ่มควบคุม (ถ้าไม่ระบุจะสร้างไว้บนสุด)
     * @param {HTMLElement|string} [config.captionEl] - ใช้อิลีเมนต์แสดงคำบรรยายเดิมที่มีอยู่แล้ว
     * @param {function(string): void} [config.onCaptionChange] - Callback เมื่อข้อความบรรยายเปลี่ยน
     * @param {function(Object): void} [config.onStateChange] - Callback เมื่อสถานะเสียงเปลี่ยน
     */
    init: function (config) {
      const cfg = config || {};
      state.assets = cfg.assets || {};
      state.enabled = cfg.enabled !== false;
      state.onCaptionChange = cfg.onCaptionChange || null;
      state.onStateChange = cfg.onStateChange || null;

      if (cfg.mountEl) {
        createUI(cfg.mountEl);
      } else if (!state.captionEl && cfg.captionEl) {
        if (typeof cfg.captionEl === 'string') {
          state.captionEl = document.querySelector(cfg.captionEl);
        } else {
          state.captionEl = cfg.captionEl;
        }
      }

      checkVoiceSupport();
      updateUIState();
      return Narrator;
    },

    // Core methods
    speak: speak,
    speakSequence: speakSequence,
    repeat: repeat,
    stop: stop,
    setRate: setRate,
    toggleMute: toggleMute,
    readQuestion: readQuestion,
    readFeedback: readFeedback,

    // UI creation on-demand
    createUI: createUI,

    // Status inspection
    isMuted: function () {
      return state.muted;
    },
    getRate: function () {
      return state.rateKey;
    },
    hasThaiVoice: function () {
      return !!state.thaiVoice;
    }
  };

  return Narrator;
});
