/* Binary Beasts — Version 2: Minimal Modern Professional Client */
(() => {
  'use strict';

  const API_BASE =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? window.location.origin
      : 'https://binary-beasts-imqc.onrender.com';

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const toastContainer = document.getElementById('toastContainer');
  const focusCard = document.getElementById('focusCard');

  const tabs = Array.from(document.querySelectorAll('.u-tab'));
  const panels = {
    url: document.getElementById('panel-url'),
    message: document.getElementById('panel-message'),
    screenshot: document.getElementById('panel-screenshot')
  };

  const urlForm = document.getElementById('urlForm');
  const linkInput = document.getElementById('linkInput');
  const urlCharCount = document.getElementById('urlCharCount');
  const scanLinkBtn = document.getElementById('scanLinkBtn');
  const clearLinkBtn = document.getElementById('clearLinkBtn');
  const urlError = document.getElementById('urlError');

  const messageForm = document.getElementById('messageForm');
  const messageInput = document.getElementById('message');
  const msgCharCount = document.getElementById('msgCharCount');
  const analyzeMsgBtn = document.getElementById('analyzeMsgBtn');
  const clearMsgBtn = document.getElementById('clearMsgBtn');
  const msgError = document.getElementById('msgError');

  const dropzone = document.getElementById('dropzone');
  const imageUpload = document.getElementById('imageUpload');
  const previewBox = document.getElementById('previewBox');
  const previewName = document.getElementById('previewName');
  const previewImg = document.getElementById('previewImg');
  const clearImageBtn = document.getElementById('clearImageBtn');
  const ocrNotice = document.getElementById('ocrNotice');
  const ocrNoticeText = document.getElementById('ocrNoticeText');
  const ocrError = document.getElementById('ocrError');

  const loadingSheet = document.getElementById('loadingSheet');
  const loadingHeading = document.getElementById('loadingHeading');
  const loadingSubtext = document.getElementById('loadingSubtext');

  const reportSheet = document.getElementById('reportSheet');
  const reportBanner = document.getElementById('reportBanner');
  const bannerTag = document.getElementById('bannerTag');
  const reportHeading = document.getElementById('reportHeading');
  const reportTarget = document.getElementById('reportTarget');
  const scoreVal = document.getElementById('scoreVal');
  const meterBar = document.getElementById('meterBar');
  const engineAttribution = document.getElementById('engineAttribution');
  const summaryText = document.getElementById('summaryText');
  const metaChips = document.getElementById('metaChips');
  const flagsSection = document.getElementById('flagsSection');
  const flagsList = document.getElementById('flagsList');
  const linksSection = document.getElementById('linksSection');
  const linksList = document.getElementById('linksList');
  const ocrSection = document.getElementById('ocrSection');
  const ocrEngineLabel = document.getElementById('ocrEngineLabel');
  const ocrOutput = document.getElementById('ocrOutput');
  const nextStepsList = document.getElementById('nextStepsList');

  const statScans = document.getElementById('statScans');
  const statThreats = document.getElementById('statThreats');
  const statSafe = document.getElementById('statSafe');
  const resetStatsBtn = document.getElementById('resetStatsBtn');

  let previewObjectUrl = null;
  let lastOcr = null;

  if (window.lucide) window.lucide.createIcons();

  // Mobile Menu
  mobileMenuBtn.addEventListener('click', () => {
    const opening = mobileDrawer.hasAttribute('hidden');
    mobileDrawer.hidden = !opening;
    mobileMenuBtn.setAttribute('aria-expanded', String(opening));
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.hidden = true;
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  function showToast(text) {
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.textContent = text;
    toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }

  function showError(el, msg) {
    el.textContent = msg;
    el.hidden = false;
  }

  function hideError(el) {
    el.textContent = '';
    el.hidden = true;
  }

  function switchMode(mode) {
    tabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    Object.entries(panels).forEach(([k, p]) => {
      const active = k === mode;
      p.classList.toggle('active', active);
      p.hidden = !active;
    });
  }

  tabs.forEach((t) => t.addEventListener('click', () => switchMode(t.dataset.mode)));

  linkInput.addEventListener('input', () => {
    urlCharCount.textContent = `${linkInput.value.length.toLocaleString()} / 2,048 characters`;
    hideError(urlError);
  });

  messageInput.addEventListener('input', () => {
    msgCharCount.textContent = `${messageInput.value.length.toLocaleString()} characters (first 1,500 analyzed)`;
    hideError(msgError);
  });

  async function fetchWithTimeout(url, options, timeoutMs = 40000) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(id);
    }
  }

  function setLoading(heading, subtext) {
    reportSheet.hidden = true;
    loadingSheet.hidden = false;
    loadingHeading.textContent = heading;
    loadingSubtext.textContent = subtext;
  }

  function setMeter(score, level) {
    const clamped = Math.max(0, Math.min(100, Number(score) || 0));
    scoreVal.textContent = String(clamped);
    meterBar.style.width = `${clamped}%`;
    meterBar.style.background =
      level === 'high' ? 'var(--danger)' : level === 'medium' ? '#f59e0b' : 'var(--safe)';
  }

  function setNextSteps(level, isUrl) {
    nextStepsList.textContent = '';
    const items =
      level === 'high'
        ? isUrl
          ? [
              'Close or ignore this link—do not enter passwords, payment details, or personal information.',
              'If the link claims to be from a bank or service you use, navigate to their official site manually.',
              'Report the suspicious URL to your organization or email provider.'
            ]
          : [
              'Do not reply, click links, or share one-time passcodes (OTPs) or credentials.',
              'Confirm any urgent request through a separate, verified phone number or official portal.',
              'Mark the message as spam/phishing and delete it.'
            ]
        : level === 'medium'
        ? [
            'Double-check the sender identity and inspect any domain names before clicking.',
            'Avoid sharing sensitive data until you confirm the request through an official channel.'
          ]
        : [
            'No major phishing signals were flagged in this scan.',
            'Stay cautious with unexpected requests for money, credentials, or downloads.'
          ];

    items.forEach((step) => {
      const li = document.createElement('li');
      li.textContent = step;
      nextStepsList.appendChild(li);
    });
  }

  function renderLinkReport(data) {
    loadingSheet.hidden = true;
    reportSheet.hidden = false;

    const score = Number(data.safetyScore) || 0;
    const isThreat = score >= 50 || data.isBlacklisted === true || data.isBlacklisted === 'true';
    const level = isThreat ? 'high' : score > 15 ? 'medium' : 'safe';

    reportBanner.className = `report-banner banner-${level}`;
    bannerTag.textContent = isThreat ? 'High Risk' : level === 'medium' ? 'Caution' : 'Safe';
    reportHeading.textContent = isThreat ? 'High-Risk Link Flagged' : 'Link Appears Safe';
    reportTarget.textContent = data.url || '';
    reportTarget.hidden = !data.url;

    setMeter(score, level);
    engineAttribution.textContent = data.engineUsed ? `Engine: ${data.engineUsed}` : '';
    summaryText.textContent = data.explanation || 'No explanation provided.';

    metaChips.textContent = '';
    if (data.threatType) {
      const chip = document.createElement('span');
      chip.className = 'chip-subtle';
      chip.textContent = `Classification: ${data.threatType}`;
      metaChips.appendChild(chip);
      metaChips.hidden = false;
    } else {
      metaChips.hidden = true;
    }

    flagsSection.hidden = true;
    linksSection.hidden = true;
    ocrSection.hidden = true;

    setNextSteps(level, true);
    updateStats(isThreat, data.threatType || 'Link');
    reportSheet.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderMessageReport(data) {
    loadingSheet.hidden = true;
    reportSheet.hidden = false;

    const level = data.threatLevel === 'high' || data.threatLevel === 'medium' ? data.threatLevel : 'safe';
    const score = Number(data.threatScore) || 0;

    reportBanner.className = `report-banner banner-${level}`;
    bannerTag.textContent = level === 'high' ? 'High Risk' : level === 'medium' ? 'Medium Risk' : 'Safe';
    reportHeading.textContent =
      level === 'high' ? 'Phishing Indicators Detected' : level === 'medium' ? 'Suspicious Patterns Found' : 'Message Appears Safe';
    reportTarget.hidden = true;

    setMeter(score, level);
    const modelMap = {
      gemini: 'Google Gemini',
      'openrouter-GPT': 'OpenRouter Tier 2',
      'llama-fallback': 'OpenRouter Fallback'
    };
    engineAttribution.textContent = data.usedModel ? `Engine: ${modelMap[data.usedModel] || data.usedModel}` : '';

    summaryText.textContent =
      data.analysisSummary ||
      (level === 'safe'
        ? 'Standard communication detected with no high-risk phishing indicators.'
        : 'Suspicious phishing signals were detected in this message.');

    const flags = Array.isArray(data.detectedFlags) ? data.detectedFlags : [];
    const links = Array.isArray(data.detectedLinks) ? data.detectedLinks : [];

    metaChips.textContent = '';
    const chips = [
      `Red Flags: ${flags.length}`,
      `Links Found: ${links.length}`,
      data.confidence ? `Confidence: ${data.confidence}` : null
    ].filter(Boolean);
    chips.forEach((txt) => {
      const span = document.createElement('span');
      span.className = 'chip-subtle';
      span.textContent = txt;
      metaChips.appendChild(span);
    });
    metaChips.hidden = chips.length === 0;

    flagsList.textContent = '';
    flagsSection.hidden = false;
    if (flags.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'No specific red flags identified.';
      flagsList.appendChild(li);
    } else {
      flags.forEach((f) => {
        const li = document.createElement('li');
        li.textContent = typeof f === 'string' ? f : f && f.text ? f.text : 'Suspicious indicator';
        flagsList.appendChild(li);
      });
    }

    linksList.textContent = '';
    if (links.length > 0) {
      linksSection.hidden = false;
      links.forEach((linkObj) => {
        const card = document.createElement('div');
        card.className = 'link-card';

        const head = document.createElement('div');
        head.className = 'link-card-head';

        const urlEl = document.createElement('span');
        urlEl.className = 'link-card-url';
        urlEl.textContent = linkObj.url || 'Unknown URL';

        const badge = document.createElement('span');
        const safe = linkObj.reputation === 'Safe';
        badge.className = `rep-pill ${safe ? 'rep-safe' : 'rep-bad'}`;
        badge.textContent = linkObj.reputation || 'Unknown';

        head.appendChild(urlEl);
        head.appendChild(badge);

        const reason = document.createElement('div');
        reason.className = 'link-card-reason';
        reason.textContent = linkObj.reason || 'Evaluated by AI threat intelligence.';

        card.appendChild(head);
        card.appendChild(reason);
        linksList.appendChild(card);
      });
    } else {
      linksSection.hidden = true;
    }

    if (lastOcr && lastOcr.extractedText) {
      ocrSection.hidden = false;
      ocrOutput.textContent = lastOcr.extractedText;
      ocrEngineLabel.textContent = lastOcr.engine || 'OCR';
    } else {
      ocrSection.hidden = true;
    }

    setNextSteps(level, false);
    updateStats(level !== 'safe', level === 'high' ? 'Phishing' : level === 'medium' ? 'Social' : 'Safe');
    reportSheet.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // URL Scan
  urlForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(urlError);
    const url = linkInput.value.trim();
    if (!url) {
      showError(urlError, 'Please paste a URL to check.');
      linkInput.focus();
      return;
    }
    if (url.length > 2048) {
      showError(urlError, 'URL exceeds the 2,048-character limit.');
      return;
    }

    scanLinkBtn.disabled = true;
    setLoading('Checking link safety...', 'Querying Google Web Risk and AI URL analysis.');
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/api/analyze-link`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url })
        },
        40000
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) throw new Error(data.error || `Server error (${res.status})`);
      renderLinkReport(data);
    } catch (err) {
      loadingSheet.hidden = true;
      const msg = err.name === 'AbortError' ? 'Request timed out after 40s.' : err.message;
      showError(urlError, `Unable to complete link scan: ${msg}`);
      showToast(`Link scan failed: ${msg}`);
    } finally {
      scanLinkBtn.disabled = false;
    }
  });

  clearLinkBtn.addEventListener('click', () => {
    linkInput.value = '';
    urlCharCount.textContent = '0 / 2,048 characters';
    hideError(urlError);
    reportSheet.hidden = true;
  });

  // Message Scan
  async function analyzeText(overrideText = null) {
    hideError(msgError);
    const text = (overrideText !== null ? overrideText : messageInput.value).trim();
    if (!text) {
      showError(msgError, 'Please paste a message to analyze.');
      messageInput.focus();
      return;
    }

    analyzeMsgBtn.disabled = true;
    setLoading('Analyzing message...', 'Checking social-engineering cues, urgency, and embedded links.');
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/api/analyze`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text })
        },
        40000
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) throw new Error(data.error || `Server error (${res.status})`);
      renderMessageReport(data);
    } catch (err) {
      loadingSheet.hidden = true;
      const msg = err.name === 'AbortError' ? 'Analysis timed out after 40s.' : err.message;
      showError(msgError, `Message analysis failed: ${msg}`);
      showToast(`Analysis error: ${msg}`);

      if (lastOcr && lastOcr.extractedText) {
        reportSheet.hidden = false;
        reportBanner.className = 'report-banner banner-medium';
        bannerTag.textContent = 'OCR Only';
        reportHeading.textContent = 'Screenshot Text Extracted';
        reportTarget.hidden = true;
        setMeter(0, 'medium');
        engineAttribution.textContent = lastOcr.engine || 'OCR';
        summaryText.textContent = `Text was extracted successfully, but AI message analysis returned: ${msg}`;
        metaChips.hidden = true;
        flagsSection.hidden = true;
        linksSection.hidden = true;
        ocrSection.hidden = false;
        ocrOutput.textContent = lastOcr.extractedText;
        ocrEngineLabel.textContent = lastOcr.engine || 'OCR';
        setNextSteps('medium', false);
      }
    } finally {
      analyzeMsgBtn.disabled = false;
    }
  }

  messageForm.addEventListener('submit', (e) => {
    e.preventDefault();
    lastOcr = null;
    analyzeText();
  });

  clearMsgBtn.addEventListener('click', () => {
    messageInput.value = '';
    msgCharCount.textContent = '0 characters (first 1,500 analyzed)';
    lastOcr = null;
    hideError(msgError);
    reportSheet.hidden = true;
  });

  // Screenshot OCR
  async function handleFile(file) {
    hideError(ocrError);
    if (!file) return;

    const allowed = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!allowed.includes(file.type)) {
      showError(ocrError, 'Only PNG and JPEG screenshots are supported.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showError(ocrError, 'Screenshot must be smaller than 5 MB.');
      return;
    }

    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = URL.createObjectURL(file);
    previewImg.src = previewObjectUrl;
    previewName.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    previewBox.hidden = false;

    ocrNotice.hidden = false;
    ocrNoticeText.textContent = 'Reading text from screenshot...';
    setLoading('Reading screenshot text...', 'Running OCR extraction before phishing analysis.');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/api/ocr`,
        { method: 'POST', body: formData },
        45000
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) throw new Error(data.error || `OCR failed (${res.status})`);
      if (!data.extractedText) throw new Error('No readable text found in screenshot.');

      lastOcr = { extractedText: data.extractedText, engine: data.engine || 'OCR' };
      messageInput.value = data.extractedText;
      msgCharCount.textContent = `${data.extractedText.length.toLocaleString()} characters (first 1,500 analyzed)`;
      ocrNoticeText.textContent = `Extracted via ${lastOcr.engine}. Analyzing message...`;
      showToast(`OCR extracted text via ${lastOcr.engine}`);
      await analyzeText(data.extractedText);
    } catch (err) {
      loadingSheet.hidden = true;
      const msg = err.name === 'AbortError' ? 'OCR timed out.' : err.message;
      showError(ocrError, `Could not read screenshot: ${msg}`);
      showToast(`OCR failed: ${msg}`);
    } finally {
      ocrNotice.hidden = true;
      imageUpload.value = '';
    }
  }

  dropzone.addEventListener('click', () => imageUpload.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      imageUpload.click();
    }
  });
  imageUpload.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
  });
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  });

  clearImageBtn.addEventListener('click', () => {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
    previewImg.removeAttribute('src');
    previewBox.hidden = true;
    lastOcr = null;
    ocrSection.hidden = true;
    hideError(ocrError);
  });

  // Preserved ?url= Deep-Link Pre-Fill (safe http/https validation, NO auto-scan)
  (function prefillUrlParam() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('url');
      if (!raw) return;
      const parsed = new URL(raw);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return;

      switchMode('url');
      linkInput.value = parsed.href;
      urlCharCount.textContent = `${linkInput.value.length.toLocaleString()} / 2,048 characters`;
      focusCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      focusCard.classList.add('deep-link-highlight');
      setTimeout(() => focusCard.classList.remove('deep-link-highlight'), 2400);
    } catch {
      console.warn('Binary Beasts: ignored malformed ?url= parameter.');
    }
  })();

  // Local Session Stats (localStorage + Chart.js)
  let totalScans = parseInt(localStorage.getItem('bb_totalScans'), 10) || 0;
  let totalThreats = parseInt(localStorage.getItem('bb_totalThreats'), 10) || 0;
  let chartData;
  try {
    const parsed = JSON.parse(localStorage.getItem('bb_chartData'));
    chartData = Array.isArray(parsed) && parsed.length === 4 ? parsed : [0, 0, 0, 0];
  } catch {
    chartData = [0, 0, 0, 0];
  }

  function renderCounters() {
    statScans.textContent = totalScans.toLocaleString();
    statThreats.textContent = totalThreats.toLocaleString();
    statSafe.textContent = Math.max(0, totalScans - totalThreats).toLocaleString();
  }
  renderCounters();

  let threatChart = null;
  const canvas = document.getElementById('threatChart');
  if (canvas && window.Chart) {
    threatChart = new Chart(canvas.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: ['Phishing Texts', 'High-Risk URLs', 'Social Eng.', 'Safe'],
        datasets: [
          {
            data: chartData,
            backgroundColor: ['#f59e0b', '#dc2626', '#2563eb', '#0d9488'],
            borderWidth: 0
          }
        ]
      },
      options: {
        responsive: true,
        cutout: '66%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#475569', boxWidth: 10, padding: 10, font: { family: 'Inter, sans-serif', size: 11 } }
          }
        }
      }
    });
  }

  function updateStats(isThreat, category) {
    totalScans += 1;
    if (isThreat) {
      totalThreats += 1;
      const c = String(category || '');
      if (c.includes('URL') || c.includes('Link') || c.includes('MALWARE') || c.includes('Zero-Day')) {
        chartData[1] += 1;
      } else if (c.includes('Social')) {
        chartData[2] += 1;
      } else {
        chartData[0] += 1;
      }
    } else {
      chartData[3] += 1;
    }
    localStorage.setItem('bb_totalScans', String(totalScans));
    localStorage.setItem('bb_totalThreats', String(totalThreats));
    localStorage.setItem('bb_chartData', JSON.stringify(chartData));
    renderCounters();
    if (threatChart) {
      threatChart.data.datasets[0].data = chartData;
      threatChart.update();
    }
  }

  resetStatsBtn.addEventListener('click', () => {
    totalScans = 0;
    totalThreats = 0;
    chartData = [0, 0, 0, 0];
    localStorage.setItem('bb_totalScans', '0');
    localStorage.setItem('bb_totalThreats', '0');
    localStorage.setItem('bb_chartData', JSON.stringify(chartData));
    renderCounters();
    if (threatChart) {
      threatChart.data.datasets[0].data = chartData;
      threatChart.update();
    }
    showToast('Local scan history reset.');
  });
})();
