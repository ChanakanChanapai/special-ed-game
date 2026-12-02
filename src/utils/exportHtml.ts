import { GameConfig } from '../types';

/**
 * Generates a completely self-contained, standalone single-file HTML package
 * with embedded CSS, JS, audio synthesizer, GameConfig, and IEP CSV export.
 * Works 100% offline without external internet or CDN dependencies.
 */
export function generateOfflineHtml(config: GameConfig): string {
  const serializedConfig = JSON.stringify(config).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.lesson.title} - เกมการศึกษาเพื่อทุกคน</title>
  <style>
    :root {
      --primary: #000000;
      --primary-hover: #27272a;
      --bg: #fafafa;
      --text: #09090b;
      --card-bg: #ffffff;
      --border: #e4e4e7;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
    body { background: var(--bg); color: var(--text); line-height: 1.5; padding: 16px; min-height: 100vh; display: flex; flex-direction: column; align-items: center; }
    .container { width: 100%; max-width: 680px; margin: 0 auto; background: var(--card-bg); border: 2px solid var(--border); border-radius: 16px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.04); }
    .header { border-bottom: 1px solid var(--border); padding-bottom: 12px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; }
    .title { font-size: 1.1rem; font-weight: 700; color: var(--text); }
    .badge { font-size: 0.75rem; background: #f4f4f5; color: #18181b; padding: 3px 8px; border-radius: 6px; font-weight: 600; border: 1px solid #e4e4e7; }
    .character-wrap { display: flex; align-items: center; justify-content: center; gap: 12px; margin: 16px 0; }
    .bubble { background: #f4f4f5; border: 1px solid #18181b; padding: 8px 14px; border-radius: 12px; font-size: 0.85rem; max-width: 320px; }
    .prompt-box { background: #fafafa; border: 1px solid #d4d4d8; border-radius: 14px; padding: 16px; text-align: center; margin-bottom: 16px; }
    .prompt-icon { font-size: 2.2rem; margin-bottom: 6px; }
    .prompt-text { font-size: 1.05rem; font-weight: 700; }
    .options-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
    .btn-opt { background: #ffffff; border: 2px solid #d4d4d8; border-radius: 12px; padding: 12px; font-size: 0.95rem; font-weight: 700; cursor: pointer; text-align: left; display: flex; align-items: center; gap: 10px; transition: all 0.15s ease; min-height: 56px; }
    .btn-opt:hover, .btn-opt:focus { border-color: #000000; background: #f4f4f5; outline: none; }
    .btn-opt.scanning { border-color: #000000; background: #e4e4e7; box-shadow: 0 0 0 3px #000000; }
    .btn-main { background: #000000; color: white; border: none; border-radius: 10px; padding: 12px 20px; font-size: 0.9rem; font-weight: 700; cursor: pointer; width: 100%; transition: background 0.15s; }
    .btn-main:hover { background: #27272a; }
    .btn-secondary { background: #e2e8f0; color: #1e293b; border: none; border-radius: 10px; padding: 8px 14px; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
    .high-contrast { background: #000000 !important; color: #facc15 !important; border-color: #facc15 !important; }
    .high-contrast .btn-opt { background: #000000 !important; color: #facc15 !important; border-color: #facc15 !important; }
    .modal { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 100; }
    .modal-card { background: white; border-radius: 20px; padding: 24px; max-width: 500px; width: 100%; text-align: center; }
    .stars { font-size: 2rem; color: #f59e0b; margin-bottom: 12px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 0.8rem; text-align: left; }
    th, td { border: 1px solid #e2e8f0; padding: 6px 10px; }
    th { background: #f8fafc; }
    @media (max-width: 500px) { .options-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="container" id="app">
    <div class="header">
      <div>
        <div class="title">${config.lesson.title}</div>
        <div style="font-size: 0.8rem; color: #64748b;">เกมการศึกษาออฟไลน์ (Standalone Accessible HTML)</div>
      </div>
      <div style="display: flex; gap: 8px;">
        <button class="btn-secondary" onclick="toggleContrast()">คอนทราสต์</button>
        <button class="btn-secondary" onclick="speakCurrent()">อ่านเสียง (TTS)</button>
      </div>
    </div>

    <div class="character-wrap">
      <div style="width: 48px; height: 48px; border-radius: 50%; background: #000000; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 1.1rem;">
        ${config.characterGender === 'boy' ? 'ต' : 'ฟ'}
      </div>
      <div class="bubble" id="char-bubble">สวัสดีครับคนเก่ง! มาเริ่มเล่นเกมกันเลยนะ</div>
    </div>

    <div class="prompt-box">
      <div class="prompt-text" id="prompt-text">กำลังโหลดข้อความ...</div>
    </div>

    <div class="options-grid" id="options-container"></div>

    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 16px; font-size: 0.8rem; color: #64748b;">
      <span id="step-label">ข้อที่ 1 / 4</span>
      <span id="iep-status">IEP Play Log: บันทึกข้อมูลในหน่วยความจำ</span>
    </div>
  </div>

  <!-- End of Game Modal -->
  <div class="modal" id="summary-modal" style="display: none;">
    <div class="modal-card">
      <div class="stars" style="display: flex; justify-content: center; gap: 8px; margin-bottom: 12px;">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
      </div>
      <h2 style="margin-bottom: 8px; color: #0f172a;">ยินดีด้วยครับ! ทำสำเร็จครบทุกข้อ</h2>
      <p style="font-size: 0.85rem; color: #64748b; margin-bottom: 16px;">บันทึกผลการเล่นเข้าสู่แฟ้มแผนการจัดการศึกษาเฉพาะบุคคล (IEP) ได้ทันที</p>
      
      <div style="max-height: 160px; overflow-y: auto; margin-bottom: 16px;">
        <table id="log-table">
          <thead>
            <tr>
              <th>ข้อ</th>
              <th>คำถาม</th>
              <th>ผล</th>
              <th>เวลา(วิ)</th>
            </tr>
          </thead>
          <tbody id="log-tbody"></tbody>
        </table>
      </div>

      <div style="display: flex; gap: 8px; flex-direction: column;">
        <button class="btn-main" onclick="downloadIepCsv()" style="background: #059669;">ดาวน์โหลดผลการเล่น (CSV สำหรับ IEP)</button>
        <button class="btn-secondary" onclick="restartGame()" style="padding: 10px;">เริ่มเล่นใหม่อีกครั้ง</button>
      </div>
    </div>
  </div>

  <script>
    const CONFIG = ${serializedConfig};
    let currentIdx = 0;
    let attempts = 0;
    let startTime = Date.now();
    let logs = [];
    let isHighContrast = false;
    let audioCtx = null;

    function getAudio() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }

    function playChime(success) {
      try {
        const ctx = getAudio();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        if (success) {
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.exponentialRampToValueAtTime(1046.50, now + 0.3);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
          osc.start(now);
          osc.stop(now + 0.45);
        } else {
          osc.frequency.setValueAtTime(350, now);
          osc.frequency.linearRampToValueAtTime(440, now + 0.15);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
          osc.start(now);
          osc.stop(now + 0.35);
        }
      } catch (e) {}
    }

    function speak(text) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const ut = new SpeechSynthesisUtterance(text);
        ut.lang = 'th-TH';
        ut.rate = 0.9;
        window.speechSynthesis.speak(ut);
      }
    }

    function speakCurrent() {
      const item = CONFIG.lesson.items[currentIdx % CONFIG.lesson.items.length];
      speak(item.title + ' ' + (item.description || ''));
    }

    function toggleContrast() {
      isHighContrast = !isHighContrast;
      document.body.classList.toggle('high-contrast', isHighContrast);
      document.querySelector('.container').classList.toggle('high-contrast', isHighContrast);
    }

    function renderRound() {
      const items = CONFIG.lesson.items;
      const totalRounds = Math.min(4, items.length);
      if (currentIdx >= totalRounds) {
        showSummary();
        return;
      }

      const item = items[currentIdx];
      startTime = Date.now();
      attempts = 0;

      document.getElementById('step-label').textContent = 'ข้อที่ ' + (currentIdx + 1) + ' จาก ' + totalRounds;
      document.getElementById('prompt-text').textContent = item.title;
      document.getElementById('char-bubble').textContent = 'ข้อที่ ' + (currentIdx + 1) + ': ' + item.title + ' เลือกคำตอบที่ถูกต้องนะ';

      if (CONFIG.features && CONFIG.features.tts) {
        speak(item.title);
      }

      // Generate options
      const choices = CONFIG.choicesCount || 3;
      const others = items.filter(i => i.id !== item.id).slice(0, choices - 1);
      const opts = [item, ...others].sort(() => 0.5 - Math.random());

      const container = document.getElementById('options-container');
      container.innerHTML = '';

      opts.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn-opt';
        btn.innerHTML = '<span style="width: 28px; height: 28px; border-radius: 8px; background: #e2e8f0; display: inline-flex; align-items: center; justify-content: center; font-size: 0.85rem; font-weight: bold; color: #0d9488;">' + (idx + 1) + '</span><span>' + opt.title + '</span>';
        btn.onclick = () => handleChoice(opt.id === item.id, item.title);
        container.appendChild(btn);
      });
    }

    function handleChoice(isCorrect, title) {
      attempts++;
      if (isCorrect) {
        playChime(true);
        const timeSec = Math.round((Date.now() - startTime) / 1000);
        logs.push({
          num: currentIdx + 1,
          title: title,
          isCorrect: true,
          attempts: attempts,
          timeSec: timeSec
        });

        document.getElementById('char-bubble').textContent = 'ถูกต้องแล้วครับคนเก่ง! เก่งมากๆ เลย';
        speak('ถูกต้องแล้วครับคนเก่ง');

        setTimeout(() => {
          currentIdx++;
          renderRound();
        }, 1200);
      } else {
        playChime(false);
        document.getElementById('char-bubble').textContent = 'ยังไม่ใช่นะครับ ลองใหม่อีกครั้งนะคนเก่ง';
        speak('ยังไม่ใช่นะครับ ลองใหม่อีกครั้ง');
      }
    }

    function showSummary() {
      document.getElementById('summary-modal').style.display = 'flex';
      const tbody = document.getElementById('log-tbody');
      tbody.innerHTML = '';
      logs.forEach(l => {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td>' + l.num + '</td><td>' + l.title + '</td><td>' + (l.isCorrect ? '<span style="color:#059669; font-weight:bold;">ผ่าน</span>' : '<span style="color:#d97706;">ยังไม่ผ่าน</span>') + '</td><td>' + l.timeSec + '</td>';
        tbody.appendChild(tr);
      });
      speak('ยินดีด้วยครับ ทำสำเร็จครบทุกข้อแล้ว');
    }

    function downloadIepCsv() {
      const headers = ['ลำดับ', 'คำถาม/กิจกรรม', 'ผลการประเมิน', 'จำนวนครั้งที่ตอบ', 'เวลาที่ใช้(วินาที)'];
      const rows = logs.map(l => [l.num, '"' + l.title.replace(/"/g, '""') + '"', l.isCorrect ? 'ผ่าน' : 'ไม่ผ่าน', l.attempts, l.timeSec]);
      const csv = '\\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\\r\\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'IEP_PlayResult_' + Date.now() + '.csv';
      a.click();
    }

    function restartGame() {
      currentIdx = 0;
      logs = [];
      document.getElementById('summary-modal').style.display = 'none';
      renderRound();
    }

    window.onload = () => renderRound();
  </script>
</body>
</html>`;
}

/**
 * Inlines external template assets (shared-ui.css, fit-text.js) into the HTML
 * to produce a 100% standalone single-file HTML game that runs offline anywhere.
 */
export async function bundleStandaloneGameHtml(
  rawHtml: string,
  fallbackTitle: string = 'แบบทดสอบเกมการศึกษา'
): Promise<string> {
  let bundled = rawHtml;

  try {
    const [cssRes, jsRes, runtimeRes] = await Promise.all([
      fetch('/template/shared-ui.css').then(r => r.ok ? r.text() : '').catch(() => ''),
      fetch('/template/fit-text.js').then(r => r.ok ? r.text() : '').catch(() => ''),
      fetch('/template/accessibility-runtime.js').then(r => r.ok ? r.text() : '').catch(() => '')
    ]);

    if (cssRes) {
      const inlineCss = `<style>\n/* Inlined shared-ui.css */\n${cssRes}\n</style>`;
      bundled = bundled.replace(/<link[^>]*href=["'][^"']*shared-ui\.css["'][^>]*>/gi, inlineCss);
    }
    if (jsRes) {
      const inlineJs = `<script>\n/* Inlined fit-text.js */\n${jsRes}\n</script>`;
      bundled = bundled.replace(/<script[^>]*src=["'][^"']*fit-text\.js["'][^>]*><\/script>/gi, inlineJs);
    }
    if (runtimeRes) {
      const inlineRuntime = `<script>\n/* Inlined accessibility-runtime.js */\n${runtimeRes}\n</script>`;
      bundled = bundled.replace(/<script[^>]*src=["'][^"']*accessibility-runtime\.js["'][^>]*><\/script>/gi, inlineRuntime);
    }
  } catch (err) {
    console.warn('Asset inlining fallback:', err);
  }

  // Ensure title tag has proper game title
  if (!bundled.includes('<title>')) {
    bundled = bundled.replace('<head>', `<head>\n  <title>${fallbackTitle} - OKRP Accessible Game</title>`);
  }

  return bundled;
}

/**
 * Downloads the HTML content directly as an offline .html file
 */
export function downloadHtmlFile(htmlContent: string, fileName: string): void {
  const safeName = fileName.replace(/[/\\?%*:|"<>]/g, '_').replace(/\.html$/i, '') + '.html';
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * Shares the HTML game file via Web Share API if supported, or falls back to file download
 */
export async function shareOrDownloadHtmlGame(
  htmlContent: string,
  title: string
): Promise<{ shared: boolean; downloaded: boolean }> {
  const safeName = `${title.replace(/[/\\?%*:|"<>]/g, '_')}_game.html`;
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });

  // 1. Try Web Share API with File
  if (typeof navigator !== 'undefined' && typeof (navigator as any).canShare === 'function') {
    try {
      const file = new File([blob], safeName, { type: 'text/html' });
      if ((navigator as any).canShare({ files: [file] })) {
        await (navigator as any).share({
          files: [file],
          title: `${title} - เกมการศึกษา`,
          text: `เล่นเกมการศึกษา "${title}" เปิดเล่นได้ทันทีแบบออฟไลน์`
        });
        return { shared: true, downloaded: false };
      }
    } catch (e: any) {
      if (e.name === 'AbortError') {
        return { shared: false, downloaded: false };
      }
    }
  }

  // 2. Fallback to direct HTML file download
  downloadHtmlFile(htmlContent, safeName);
  return { shared: false, downloaded: true };
}
