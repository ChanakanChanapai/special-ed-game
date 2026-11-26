/**
 * Audio and Speech Synthesis Utility
 * Uses Web Audio API for gentle procedural sound effects
 * Uses Web Speech API for Thai text-to-speech
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a gentle musical celebration chord / chime for correct answers
 */
export function playSuccessChime(isSensoryReduced = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(isSensoryReduced ? 0.08 : 0.18, now);
  masterGain.connect(ctx.destination);

  // Soft pentatonic major chord (C5, E5, G5, C6)
  const notes = [523.25, 659.25, 783.99, 1046.50];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.06);

    noteGain.gain.setValueAtTime(0, now + idx * 0.06);
    noteGain.gain.linearRampToValueAtTime(1, now + idx * 0.06 + 0.04);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.5);

    osc.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now + idx * 0.06);
    osc.stop(now + idx * 0.06 + 0.6);
  });
}

/**
 * Gentle warm encouragement sound when answering incorrectly (no harsh buzzer!)
 */
export function playEncouragingSound(isSensoryReduced = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(isSensoryReduced ? 0.06 : 0.12, now);
  masterGain.connect(ctx.destination);

  // Gentle soft two-tone ascending question/curiosity cue (F4 -> A4)
  const notes = [349.23, 440.00];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = 'triangle'; // warmer than square/sawtooth
    osc.frequency.setValueAtTime(freq, now + idx * 0.12);

    noteGain.gain.setValueAtTime(0, now + idx * 0.12);
    noteGain.gain.linearRampToValueAtTime(0.7, now + idx * 0.12 + 0.05);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.4);

    osc.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now + idx * 0.12);
    osc.stop(now + idx * 0.12 + 0.45);
  });
}

/**
 * Spatial stereo audio ping for Audio Maze (Stereo panning -1 to 1, pitch based on distance)
 */
export function playDirectionalPing(pan: number, distanceSteps: number, isSensoryReduced = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(isSensoryReduced ? 0.07 : 0.15, now);

  // Stereo Panner
  if (ctx.createStereoPanner) {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);
    masterGain.connect(panner);
    panner.connect(ctx.destination);
  } else {
    masterGain.connect(ctx.destination);
  }

  // Closer distance = higher pitch and faster double-tap
  const baseFreq = 440 + Math.max(0, 10 - distanceSteps) * 60;
  const osc = ctx.createOscillator();
  const noteGain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseFreq, now);

  noteGain.gain.setValueAtTime(0, now);
  noteGain.gain.linearRampToValueAtTime(1, now + 0.03);
  noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

  osc.connect(noteGain);
  noteGain.connect(masterGain);

  osc.start(now);
  osc.stop(now + 0.3);
}

/**
 * Single Switch scanning tick
 */
export function playScanTick(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, now);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.06);
}

/**
 * Speak Thai text using browser Web Speech API
 */
export function speakThai(text: string, onEnd?: () => void): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }

  window.speechSynthesis.cancel(); // Stop current speech
  const cleanText = text.trim();
  if (!cleanText) {
    if (onEnd) onEnd();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'th-TH';
  utterance.rate = 0.9; // Slightly slower for clarity
  utterance.pitch = 1.05; // Friendly tone

  // Attempt to select Thai voice if available
  const voices = window.speechSynthesis.getVoices();
  const thaiVoice = voices.find(v => v.lang.startsWith('th'));
  if (thaiVoice) {
    utterance.voice = thaiVoice;
  }

  utterance.onend = () => {
    if (onEnd) onEnd();
  };
  utterance.onerror = () => {
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
}

/**
 * Cancel speech immediately
 */
export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
