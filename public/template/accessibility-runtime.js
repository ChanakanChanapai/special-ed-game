/**
 * accessibility-runtime.js
 * Applies learner category, sub-traits, and 7 media feature toggles
 * (image, speech, voiceCommand, text, bgm, animation, sfx) at game runtime.
 */
(function (global) {
  'use strict';

  function applyAccessibilityRuntime() {
    var data = global.INJECTED_GAME_DATA || {};
    var mf = data.mediaFeatures || {};
    var subTraits = Array.isArray(data.subTraits) ? data.subTraits : [];
    var disabilities = Array.isArray(data.targetDisabilities)
      ? data.targetDisabilities
      : (data.disabilityType ? [data.disabilityType] : []);

    global.__OKRP_MEDIA_FEATURES__ = mf;
    global.__OKRP_SUB_TRAITS__ = subTraits;

    var body = document.body;
    if (!body) return;

    if (mf.animation === false) body.classList.add('mode-no-anim');
    if (mf.image === false) body.classList.add('mode-no-images');
    if (mf.text === false) body.classList.add('mode-no-text');

    if (subTraits.indexOf('visual_light_sensitive') !== -1 || subTraits.indexOf('visual_low_light') !== -1) {
      body.classList.add('mode-low-glare');
    }
    if (subTraits.indexOf('visual_color_blind') !== -1) {
      body.classList.add('mode-colorblind-safe');
    }
    if (subTraits.indexOf('visual_narrow_field') !== -1 || subTraits.indexOf('visual_central_loss') !== -1) {
      body.classList.add('mode-narrow-field');
    }
    if (subTraits.indexOf('visual_blur') !== -1 || subTraits.indexOf('visual_cloudy') !== -1) {
      body.classList.add('mode-blur-friendly');
    }
    if (disabilities.indexOf('ld') !== -1 || subTraits.some(function (t) { return t.indexOf('ld_') === 0; })) {
      body.classList.add('mode-dyslexia');
    }

    // Speech control (เสียงพูด)
    if (mf.speech === false && global.speechSynthesis && typeof global.speechSynthesis.speak === 'function') {
      try {
        global.speechSynthesis.cancel();
        global.speechSynthesis.speak = function () {};
      } catch (_) {}
    }

    // Audio element gate for BGM / SFX
    if (mf.bgm === false && mf.sfx === false && global.HTMLMediaElement) {
      var origPlay = global.HTMLMediaElement.prototype.play;
      global.HTMLMediaElement.prototype.play = function () {
        this.muted = true;
        return Promise.resolve();
      };
      void origPlay;
    }

    // Voice Command control (สั่งการด้วยเสียง)
    if (mf.voiceCommand === true && !document.getElementById('okrp-voice-cmd-btn')) {
      var SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition;
      if (SpeechRec) {
        var btn = document.createElement('button');
        btn.id = 'okrp-voice-cmd-btn';
        btn.type = 'button';
        btn.textContent = '🎤 สั่งการด้วยเสียง';
        btn.setAttribute('aria-label', 'เปิดหรือปิดการสั่งการด้วยเสียง');
        btn.style.cssText = 'position:fixed;bottom:14px;right:14px;z-index:9999;padding:10px 14px;border-radius:999px;border:2px solid #172033;background:#FFB000;color:#172033;font-weight:700;font-size:14px;cursor:pointer;box-shadow:0 3px 0 #172033;';

        var active = false;
        var rec = null;

        function matchChoiceByVoice(transcript) {
          var text = (transcript || '').trim().toLowerCase();
          var candidates = Array.prototype.slice.call(
            document.querySelectorAll('.choice-btn, [data-choice], button.choice, .option-btn')
          );
          if (candidates.length === 0) return;

          var idxMap = { 'หนึ่ง': 0, '1': 0, 'ซ้าย': 0, 'สอง': 1, '2': 1, 'ขวา': 1, 'สาม': 2, '3': 2, 'สี่': 3, '4': 3 };
          for (var key in idxMap) {
            if (text.indexOf(key) !== -1 && candidates[idxMap[key]]) {
              candidates[idxMap[key]].click();
              return;
            }
          }
          for (var i = 0; i < candidates.length; i++) {
            var cText = (candidates[i].textContent || '').trim().toLowerCase();
            if (cText && text.indexOf(cText) !== -1) {
              candidates[i].click();
              return;
            }
          }
        }

        btn.addEventListener('click', function () {
          if (active && rec) {
            active = false;
            try { rec.stop(); } catch (_) {}
            btn.textContent = '🎤 สั่งการด้วยเสียง';
            btn.style.background = '#FFB000';
            return;
          }
          rec = new SpeechRec();
          rec.lang = 'th-TH';
          rec.continuous = true;
          rec.interimResults = false;
          rec.onresult = function (ev) {
            var last = ev.results[ev.results.length - 1];
            if (last && last[0]) {
              matchChoiceByVoice(last[0].transcript);
            }
          };
          rec.onend = function () {
            if (active) {
              try { rec.start(); } catch (_) {}
            }
          };
          try {
            rec.start();
            active = true;
            btn.textContent = '🔴 กำลังฟังคำสั่งเสียง...';
            btn.style.background = '#FDE047';
          } catch (_) {}
        });

        body.appendChild(btn);
      }
    }
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(applyAccessibilityRuntime, 10);
  } else {
    global.addEventListener('DOMContentLoaded', applyAccessibilityRuntime);
  }
})(typeof window !== 'undefined' ? window : this);
