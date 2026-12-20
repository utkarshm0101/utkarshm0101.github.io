document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. PDF MODAL VIEWER
  // =========================================================================
  const modal = document.getElementById('pdfModal');
  const pdfFrame = document.getElementById('pdfFrame');
  const pdfTitle = document.getElementById('pdfModalTitle');
  const pdfExternalLink = document.getElementById('pdfExternalLink');
  const closeBtn = document.getElementById('closePdfModal');
  const pdfTriggers = document.querySelectorAll('.pdf-trigger');

  function openPdfModal(url, title) {
    if (!modal || !pdfFrame) return;
    pdfFrame.src = url;
    if (pdfTitle) pdfTitle.textContent = title || 'DOCUMENT SCHEMATIC VIEWER';
    if (pdfExternalLink) pdfExternalLink.href = url;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closePdfModal() {
    if (!modal || !pdfFrame) return;
    modal.classList.add('hidden');
    pdfFrame.src = '';
    document.body.style.overflow = '';
  }

  pdfTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      const url = trigger.getAttribute('href');
      const title = trigger.getAttribute('data-pdf-title') || trigger.textContent.trim();
      openPdfModal(url, title);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closePdfModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closePdfModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closePdfModal();
    }
  });

  // =========================================================================
  // 2. CONTACT FORM WEB3FORMS UPLINK & COPY EMAIL
  // =========================================================================
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const submitPacketBtn = document.getElementById('submitPacketBtn');
  const copyEmailBtn = document.getElementById('copyEmailBtn');

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('utkarshm0101@gmail.com');
        copyEmailBtn.textContent = 'COPIED ✓';
        copyEmailBtn.classList.add('text-emerald-300', 'border-emerald-400');
        setTimeout(() => {
          copyEmailBtn.textContent = 'COPY';
          copyEmailBtn.classList.remove('text-emerald-300', 'border-emerald-400');
        }, 1800);
      } catch {
        copyEmailBtn.textContent = 'utkarshm0101@gmail.com';
      }
    });
  }

  function setFormStatus(text, toneClass) {
    if (!formStatus) return;
    formStatus.textContent = text;
    formStatus.classList.remove('text-blueprint-300/70', 'text-blueprint-300', 'text-emerald-400', 'text-red-400');
    formStatus.classList.add(toneClass);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      if (formData.get('botcheck')) return;

      const name = String(formData.get('name') || '').trim();
      const topic = String(formData.get('topic') || 'Portfolio Inquiry').trim();
      const payload = Object.fromEntries(formData.entries());
      payload.subject = `[Portfolio] ${topic} - ${name}`;

      if (submitPacketBtn) {
        submitPacketBtn.disabled = true;
        submitPacketBtn.textContent = 'TRANSMITTING...';
      }
      setFormStatus('UPLINK ACTIVE // TRANSMITTING PACKET...', 'text-blueprint-300');

      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });
        const result = await res.json();

        if (res.ok && result.success) {
          setFormStatus('PACKET DELIVERED ✓ // MESSAGE SENT TO utkarshm0101@gmail.com', 'text-emerald-400');
          contactForm.reset();
        } else {
          setFormStatus(`UPLINK ERROR // ${result.message || 'Please email utkarshm0101@gmail.com directly.'}`, 'text-red-400');
        }
      } catch {
        setFormStatus('NETWORK ERROR // Please email utkarshm0101@gmail.com directly.', 'text-red-400');
      } finally {
        if (submitPacketBtn) {
          submitPacketBtn.disabled = false;
          submitPacketBtn.textContent = 'TRANSMIT PACKET [SEND] →';
        }
      }
    });
  }

  // =========================================================================
  // 3. DRAFTING SHEET COORDINATE RULER & SCROLLSPY NAVIGATION
  // =========================================================================
  const sheet = document.getElementById('masterDraftingSheet');
  const rulerTicks = Array.from(document.querySelectorAll('#topRulerTicks span'));
  const cursorTelemetry = document.getElementById('cursorTelemetry');

  if (sheet && rulerTicks.length > 0 && cursorTelemetry) {
    sheet.addEventListener('mousemove', (e) => {
      const rect = sheet.getBoundingClientRect();
      const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const activeIdx = Math.min(rulerTicks.length - 1, Math.floor(relX * rulerTicks.length));

      rulerTicks.forEach((tick, idx) => {
        tick.classList.toggle('ruler-tick-active', idx === activeIdx);
      });

      const mmX = Math.round(relX * 1000);
      const mmY = Math.round(relY * 1000);
      cursorTelemetry.textContent = `X:${String(mmX).padStart(3, '0')} Y:${String(mmY).padStart(3, '0')} | 1:1`;
    });

    sheet.addEventListener('mouseleave', () => {
      rulerTicks.forEach((tick) => tick.classList.remove('ruler-tick-active'));
      cursorTelemetry.textContent = 'SCALE: 1.0:1.0';
    });
  }

  const navLinks = Array.from(document.querySelectorAll('#blueprintNav .nav-link'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (observedSections.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('nav-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0.05 }
    );
    observedSections.forEach((sec) => observer.observe(sec));
  }

  // =========================================================================
  // 4. CANVAS HELPER (HiDPI Crisp Rendering)
  // =========================================================================
  function fitCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  }

  // =========================================================================
  // 5. HERO REAL-TIME ANALYTIC OSCILLOSCOPE
  // =========================================================================
  const heroCanvas = document.getElementById('heroWaveformCanvas');
  const heroReadout = document.getElementById('heroScopeReadout');
  const injectTransientBtn = document.getElementById('injectTransientBtn');
  const toggleHeroScopeBtn = document.getElementById('toggleHeroScopeBtn');

  const heroState = {
    running: true,
    hoverX: null,
    transientEnergy: 0,
    transientOrigin: 0.35,
    lastAutoPulse: 0,
    phase: 0,
  };

  function triggerHeroTransient(originNorm = 0.25 + Math.random() * 0.4) {
    heroState.transientEnergy = 1.0;
    heroState.transientOrigin = originNorm;
  }

  if (injectTransientBtn) {
    injectTransientBtn.addEventListener('click', () => triggerHeroTransient(0.28));
  }

  if (toggleHeroScopeBtn) {
    toggleHeroScopeBtn.addEventListener('click', () => {
      heroState.running = !heroState.running;
      toggleHeroScopeBtn.textContent = heroState.running ? 'RUN' : 'HOLD';
      toggleHeroScopeBtn.classList.toggle('text-emerald-300', heroState.running);
      toggleHeroScopeBtn.classList.toggle('border-emerald-400/60', heroState.running);
      toggleHeroScopeBtn.classList.toggle('text-amber-300', !heroState.running);
      toggleHeroScopeBtn.classList.toggle('border-amber-400/60', !heroState.running);
    });
  }

  if (heroCanvas) {
    heroCanvas.addEventListener('mousemove', (e) => {
      const rect = heroCanvas.getBoundingClientRect();
      heroState.hoverX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    });
    heroCanvas.addEventListener('mouseleave', () => {
      heroState.hoverX = null;
    });
    heroCanvas.addEventListener('click', (e) => {
      const rect = heroCanvas.getBoundingClientRect();
      const xNorm = Math.max(0.05, Math.min(0.9, (e.clientX - rect.left) / rect.width));
      triggerHeroTransient(xNorm);
    });
  }

  function evalHeroSignals(xNorm, t) {
    // Natural multi-harmonic carrier + organic slow amplitude breathing
    const envelope = 0.78 + 0.22 * Math.sin(xNorm * 4.2 - t * 0.9);
    const refY =
      0.56 * Math.sin(xNorm * Math.PI * 10 - t * 2.2) +
      0.16 * Math.sin(xNorm * Math.PI * 20 - t * 3.4);

    // Active PDN / Return-path signal with subtle harmonic ripple + transient ringing
    let activeY =
      envelope *
      (0.58 * Math.sin(xNorm * Math.PI * 8 - t * 3.1) +
        0.22 * Math.sin(xNorm * Math.PI * 16 - t * 5.2 + 0.6) +
        0.09 * Math.cos(xNorm * Math.PI * 24 - t * 7.0));

    if (heroState.transientEnergy > 0.01 && xNorm >= heroState.transientOrigin) {
      const dx = xNorm - heroState.transientOrigin;
      const damp = Math.exp(-dx * 11.5) * heroState.transientEnergy;
      activeY += damp * 0.85 * Math.sin(dx * 55 - t * 14);
    }

    return { refY, activeY };
  }

  function drawHeroScope(t, dt) {
    if (!heroCanvas) return;
    const info = fitCanvas(heroCanvas);
    if (!info) return;
    const { ctx, w, h } = info;
    const midY = h / 2;
    const amp = h * 0.34;

    if (heroState.running) {
      heroState.phase += dt * 1.15;
      heroState.transientEnergy *= Math.pow(0.28, dt);
      if (t - heroState.lastAutoPulse > 5.5) {
        heroState.lastAutoPulse = t;
        heroState.transientEnergy = Math.max(heroState.transientEnergy, 0.55);
        heroState.transientOrigin = 0.22 + 0.35 * ((Math.sin(t) + 1) * 0.5);
      }
    }

    const p = heroState.phase;
    ctx.clearRect(0, 0, w, h);

    // Scope graticule grid
    ctx.strokeStyle = 'rgba(0, 180, 216, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    [0.2, 0.5, 0.8].forEach((row) => {
      const y = Math.round(h * row) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    });
    for (let i = 1; i < 10; i++) {
      const x = Math.round((w * i) / 10) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const steps = Math.max(140, Math.floor(w / 3));

    // Reference wave
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(202, 240, 248, 0.34)';
    ctx.lineWidth = 1.25;
    for (let i = 0; i <= steps; i++) {
      const xNorm = i / steps;
      const { refY } = evalHeroSignals(xNorm, p);
      const x = xNorm * w;
      const y = midY - refY * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Primary oscillating signal with soft glow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 180, 216, 0.65)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.strokeStyle = '#00B4D8';
    ctx.lineWidth = 2;
    let minY = 1;
    let maxY = -1;
    for (let i = 0; i <= steps; i++) {
      const xNorm = i / steps;
      const { activeY } = evalHeroSignals(xNorm, p);
      if (activeY < minY) minY = activeY;
      if (activeY > maxY) maxY = activeY;
      const x = xNorm * w;
      const y = midY - activeY * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Hover crosshair & live voltage readout
    if (heroState.hoverX !== null) {
      const hx = heroState.hoverX * w;
      const { activeY } = evalHeroSignals(heroState.hoverX, p);
      const hy = midY - activeY * amp;

      ctx.strokeStyle = 'rgba(144, 224, 239, 0.55)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(hx, 0);
      ctx.lineTo(hx, h);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#CAF0F8';
      ctx.beginPath();
      ctx.arc(hx, hy, 3.5, 0, Math.PI * 2);
      ctx.fill();

      const ns = (heroState.hoverX * 50).toFixed(1);
      const mv = (activeY * 900).toFixed(0);
      if (heroReadout) {
        heroReadout.textContent = `t: ${ns}ns | V: ${mv}mV`;
      }
    } else if (heroReadout) {
      const vpp = ((maxY - minY) * 1.15).toFixed(2);
      heroReadout.textContent = `Vpp: ${vpp}V | ${heroState.running ? 'PROBE: KEYSIGHT LOCK' : 'HOLD'}`;
    }
  }

  // =========================================================================
  // 6. HEADER MISSION PATCH + 4 PCB SCHEMATICS + LAB 9 & LAB 11 SVGs
  // =========================================================================
  const patchSineWave = document.getElementById('patchSineWave');

  // Background circuit boards: every <svg class="circuit-board-bg"> with a <g data-pulse-layer>
  // gets N signal pulses on each <path data-pulses="N"> riding the path's own geometry.
  //   data-speed   travel speed in SVG units per second (default 90)
  //   data-color   pulse colour (default: the trace's stroke)
  //   data-reverse travel from the path's end to its start
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const circuitBoards = [];

  document.querySelectorAll('svg.circuit-board-bg').forEach((svg, boardIdx) => {
    const pulseLayer = svg.querySelector('[data-pulse-layer]');
    const mcuNodes = Array.from(svg.querySelectorAll('[data-mcu-glow]'));
    const traces = [];

    if (pulseLayer) {
      svg.querySelectorAll('path[data-pulses]').forEach((trace) => {
        const length = trace.getTotalLength();
        if (!length) return;
        const count = Number(trace.dataset.pulses) || 1;
        const dots = [];
        for (let i = 0; i < count; i++) {
          const dot = document.createElementNS(SVG_NS, 'circle');
          dot.setAttribute('r', Number(trace.getAttribute('stroke-width')) > 3 ? '3.6' : '2.6');
          dot.setAttribute('fill', trace.dataset.color || trace.getAttribute('stroke'));
          pulseLayer.appendChild(dot);
          dots.push({ el: dot, offset: i / count });
        }
        traces.push({
          trace,
          length,
          dots,
          speed: Number(trace.dataset.speed) || 90,
          reverse: trace.hasAttribute('data-reverse'),
          phase: Math.random(),
        });
      });
    }

    circuitBoards.push({
      svg,
      traces,
      mcuNodes,
      phaseOffset: boardIdx * 0.9,
      visible: true,
    });
  });

  if (circuitBoards.length > 0 && 'IntersectionObserver' in window) {
    const boardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const board = circuitBoards.find((b) => b.svg === entry.target);
          if (board) board.visible = entry.isIntersecting;
        });
      },
      { rootMargin: '200px 0px' }
    );
    circuitBoards.forEach((b) => boardObserver.observe(b.svg));
  }
  const pcb1Pulse = document.getElementById('pcb1Pulse');
  const pcb1ReturnPulse = document.getElementById('pcb1ReturnPulse');
  const pcb1Svg = document.getElementById('pcb1Svg');
  let pcb1Speed = 0.42;
  if (pcb1Svg) {
    pcb1Svg.addEventListener('mouseenter', () => { pcb1Speed = 0.85; });
    pcb1Svg.addEventListener('mouseleave', () => { pcb1Speed = 0.42; });
  }

  const pcb2GoodPulse = document.getElementById('pcb2GoodPulse');
  const pcb2BadPulse = document.getElementById('pcb2BadPulse');
  const pcb2GoodScope = document.getElementById('pcb2GoodScope');
  const pcb2BadScope = document.getElementById('pcb2BadScope');
  const pcb2Svg = document.getElementById('pcb2Svg');
  let pcb2RingingBoost = 0;
  if (pcb2Svg) {
    pcb2Svg.addEventListener('click', () => { pcb2RingingBoost = 1; });
  }

  const pcb3UsbP = document.getElementById('pcb3UsbP');
  const pcb3UsbN = document.getElementById('pcb3UsbN');
  const pcb3McuBox = document.getElementById('pcb3McuBox');
  const pcb3Gpios = [
    document.getElementById('pcb3Gpio0'),
    document.getElementById('pcb3Gpio1'),
    document.getElementById('pcb3Gpio2'),
  ];

  const pcb4L1Sig = document.getElementById('pcb4L1Sig');
  const pcb4L2Gnd = document.getElementById('pcb4L2Gnd');
  const pcb4L3Pdn = document.getElementById('pcb4L3Pdn');
  const pcb4ViaPulse = document.getElementById('pcb4ViaPulse');
  const pcb4ViaPulse2 = document.getElementById('pcb4ViaPulse2');

  // Lab 9: Cross Talk & Return Planes (clickable Continuous vs Split plane)
  const lab9Svg = document.getElementById('lab9Svg');
  const lab9AggWave = document.getElementById('lab9AggWave');
  const lab9VicWave = document.getElementById('lab9VicWave');
  const lab9ReturnBridge = document.getElementById('lab9ReturnBridge');
  const lab9ReturnCarrier = document.getElementById('lab9ReturnCarrier');
  const lab9PlaneLabel = document.getElementById('lab9PlaneLabel');
  const lab9Caption = document.getElementById('lab9Caption');
  let lab9SplitPlane = false;

  if (lab9Svg) {
    lab9Svg.addEventListener('click', () => {
      lab9SplitPlane = !lab9SplitPlane;
      if (lab9ReturnBridge) {
        lab9ReturnBridge.setAttribute('opacity', lab9SplitPlane ? '0.08' : '1');
      }
      if (lab9PlaneLabel) {
        lab9PlaneLabel.textContent = lab9SplitPlane ? 'SPLIT PLANE (HIGH NOISE)' : 'CONTINUOUS RETURN';
        lab9PlaneLabel.setAttribute('fill', lab9SplitPlane ? '#f87171' : '#90E0EF');
      }
      if (lab9Caption) {
        lab9Caption.textContent = lab9SplitPlane
          ? 'FIG 3.3: SPLIT RETURN PLANE — SEVERE CROSSTALK SPIKE (CLICK TO FIX)'
          : 'FIG 3.3: LIVE CROSSTALK COUPLING (CLICK: TOGGLE SPLIT PLANE)';
      }
    });
  }

  // Lab 11 & 12: Trace Resistance & Current Step
  const lab11Svg = document.getElementById('lab11Svg');
  const lab11Trace = document.getElementById('lab11Trace');
  const lab11Carriers = Array.from(document.querySelectorAll('.lab11-carrier'));
  const lab11ForceText = document.getElementById('lab11ForceText');
  const lab11SenseText = document.getElementById('lab11SenseText');
  const lab11CurrentSteps = [1.0, 2.0, 3.5, 5.0];
  let lab11StepIdx = 1;

  function applyLab11Step() {
    const amps = lab11CurrentSteps[lab11StepIdx];
    const rMilliohm = 14.2 + (amps - 1) * 0.45; // slight self-heating TCR
    const vSenseMv = (amps * rMilliohm).toFixed(1);
    if (lab11ForceText) lab11ForceText.textContent = `I_FORCE: ${amps.toFixed(1)} A`;
    if (lab11SenseText) lab11SenseText.textContent = `V_SENSE: ${vSenseMv} mV`;
    if (lab11Trace) {
      const hot = amps >= 5.0;
      const warm = amps >= 3.5 && amps < 5.0;
      lab11Trace.setAttribute('stroke', hot ? '#f87171' : warm ? '#fbbf24' : '#00B4D8');
      lab11Trace.setAttribute(
        'fill',
        hot ? 'rgba(248,113,113,0.28)' : warm ? 'rgba(251,191,36,0.24)' : 'rgba(0,180,216,0.22)'
      );
    }
  }
  if (lab11Svg) {
    lab11Svg.addEventListener('click', () => {
      lab11StepIdx = (lab11StepIdx + 1) % lab11CurrentSteps.length;
      applyLab11Step();
    });
    applyLab11Step();
  }

  // Research Card 1: Medtronic Sonicision 7 Wireless Supercapacitor Power System
  const medtronicSvg = document.getElementById('medtronicSvg');
  const medtronicMode1Btn = document.getElementById('medtronicMode1Btn');
  const medtronicMode2Btn = document.getElementById('medtronicMode2Btn');
  const medtronicUvloBtn = document.getElementById('medtronicUvloBtn');
  const medtronicLiveReadout = document.getElementById('medtronicLiveReadout');
  const medtronicScopeTitle = document.getElementById('medtronicScopeTitle');
  const medtronicScopeSub = document.getElementById('medtronicScopeSub');
  const medtronicFaultAlert = document.getElementById('medtronicFaultAlert');
  const medtronicScopeCanvas = document.getElementById('medtronicScopeCanvas');
  const medtronicTxPulse = document.getElementById('medtronicTxPulse');
  const medtronicEspPulse = document.getElementById('medtronicEspPulse');
  const medtronicChargePulse = document.getElementById('medtronicChargePulse');
  const medtronicLoadPulse = document.getElementById('medtronicLoadPulse');
  const medtronicStateLabel = document.getElementById('medtronicStateLabel');
  const medtronicStateBox = document.getElementById('medtronicStateBox');
  const medtronicOledBox = document.getElementById('medtronicOledBox');
  const medtronicLoadBox = document.getElementById('medtronicLoadBox');
  const medtronicLoadSub = document.getElementById('medtronicLoadSub');
  const medtronicBaseReadout = document.getElementById('medtronicBaseReadout');
  const medtronicCaption = document.getElementById('medtronicCaption');

  // 0 = Mode 1 (40W Pulsed Discharge), 1 = Mode 2 (Wireless 3A Charge)
  let medtronicModeIdx = 0;
  let medtronicUvloFault = false;

  function applyMedtronicMode() {
    const isCharge = medtronicModeIdx === 1;
    const isFault = !isCharge && medtronicUvloFault;

    if (medtronicMode1Btn) {
      medtronicMode1Btn.className = !isCharge
        ? 'border border-emerald-400/70 bg-emerald-400/15 text-emerald-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors'
        : 'border border-blueprint-500/60 hover:border-blueprint-300 text-blueprint-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors';
    }
    if (medtronicMode2Btn) {
      medtronicMode2Btn.className = isCharge
        ? 'border border-blueprint-400 bg-blueprint-500/20 text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors'
        : 'border border-blueprint-500/60 hover:border-blueprint-300 text-blueprint-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors';
    }
    if (medtronicUvloBtn) {
      medtronicUvloBtn.classList.toggle('hidden', isCharge);
      medtronicUvloBtn.textContent = isFault ? 'UVLO FAULT (<8.0V): ON' : 'UVLO FAULT (<8.0V): OFF';
      medtronicUvloBtn.className = isFault
        ? 'border border-red-400 bg-red-500/20 text-red-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors'
        : 'border border-amber-400/60 hover:border-red-400 text-amber-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors';
    }

    if (medtronicFaultAlert) medtronicFaultAlert.classList.toggle('hidden', !isFault);

    if (medtronicStateLabel) {
      if (isCharge) {
        medtronicStateLabel.textContent = 'MODE 2: WIRELESS 3A CHARGE (11.4V CV)';
        medtronicStateLabel.setAttribute('fill', '#00B4D8');
      } else if (isFault) {
        medtronicStateLabel.textContent = '! LOW VOLTAGE FAULT (<8.0V) // LOAD CUTOFF';
        medtronicStateLabel.setAttribute('fill', '#f87171');
      } else {
        medtronicStateLabel.textContent = 'MODE 1: 40W ACTIVATIONS (3s ON / 5s OFF)';
        medtronicStateLabel.setAttribute('fill', '#34d399');
      }
    }
    if (medtronicStateBox) {
      medtronicStateBox.setAttribute('stroke', isFault ? '#f87171' : isCharge ? '#00B4D8' : '#134074');
    }
    if (medtronicOledBox) {
      medtronicOledBox.setAttribute('stroke', isFault ? '#f87171' : isCharge ? '#00B4D8' : '#34d399');
    }
    if (medtronicLoadBox) {
      medtronicLoadBox.setAttribute('stroke', isFault ? '#f87171' : isCharge ? '#134074' : '#34d399');
    }
    if (medtronicLoadSub) {
      medtronicLoadSub.textContent = isFault
        ? 'UVLO TRIPPED • 0.00V'
        : isCharge
          ? 'IDLE • DOCKED ON PAD'
          : '3s ON / 5s OFF • ACTIVE';
      medtronicLoadSub.setAttribute('fill', isFault ? '#f87171' : '#90E0EF');
    }
    if (medtronicBaseReadout) {
      medtronicBaseReadout.textContent = isFault
        ? 'LOW VOLT FAULT!'
        : isCharge
          ? 'CHARGING • 4m37s'
          : 'DISCHARGING • 40W';
      medtronicBaseReadout.setAttribute('fill', isFault ? '#f87171' : isCharge ? '#00B4D8' : '#34d399');
    }

    if (medtronicScopeTitle && medtronicScopeSub) {
      if (isCharge) {
        medtronicScopeTitle.textContent = 'SCOPE CH1: V_PACK (8.54V → 11.4V) • TARGET: 10.997V';
        medtronicScopeSub.textContent = 'POC FIG 8 • 3A WIRELESS (4m37s)';
      } else if (isFault) {
        medtronicScopeTitle.textContent = 'SCOPE CH1: V_PACK (<8.0V) • CH2: V_OUT (0.00V)';
        medtronicScopeSub.textContent = 'UVLO CUTOFF ACTIVE';
      } else {
        medtronicScopeTitle.textContent = 'SCOPE CH1: V_PACK (BLUE) • CH2: V_OUT (GREEN)';
        medtronicScopeSub.textContent = 'REAL-TIME 3s ON / 5s OFF';
      }
    }

    if (medtronicCaption) {
      medtronicCaption.textContent = isCharge
        ? 'FIG 4.1: MODE 2 — WIRELESS 3A CHARGE CURVE (POC REPORT REPLENISHMENT)'
        : isFault
          ? 'FIG 4.1: MODE 1 — LOW VOLTAGE FAULT (<8.0V) TRIPPED, V_OUT DROPPED TO 0V'
          : 'FIG 4.1: MODE 1 — REAL-TIME 40W PULSED ACTIVATION SCOPE (TOGGLE UVLO ABOVE)';
    }
  }

  if (medtronicMode1Btn) {
    medtronicMode1Btn.addEventListener('click', () => {
      medtronicModeIdx = 0;
      applyMedtronicMode();
    });
  }
  if (medtronicMode2Btn) {
    medtronicMode2Btn.addEventListener('click', () => {
      medtronicModeIdx = 1;
      applyMedtronicMode();
    });
  }
  if (medtronicUvloBtn) {
    medtronicUvloBtn.addEventListener('click', () => {
      if (medtronicModeIdx !== 0) return;
      medtronicUvloFault = !medtronicUvloFault;
      applyMedtronicMode();
    });
  }
  if (medtronicSvg) {
    medtronicSvg.addEventListener('click', () => {
      medtronicModeIdx = (medtronicModeIdx + 1) % 2;
      applyMedtronicMode();
    });
  }
  if (medtronicSvg || medtronicMode1Btn) {
    applyMedtronicMode();
  }

  // Research Card 2: FRED 3-Phase Duty Cycle Interactive State
  const fredSvg = document.getElementById('fredSvg');
  const fredHeaterPulse = document.getElementById('fredHeaterPulse');
  const fredDataPulse = document.getElementById('fredDataPulse');
  const fredAirPulse = document.getElementById('fredAirPulse');
  const fredStateLabel = document.getElementById('fredStateLabel');
  const fredCaption = document.getElementById('fredCaption');
  const fredPhases = [
    { label: 'PHASE 1: WAKE & PURGE', caption: 'FIG 4.2: PHASE 1 — TPL5110 WAKE & DRV8871 AIR PURGE (CLICK TO STEP)', color: '#34d399' },
    { label: 'PHASE 2: PRE-HEAT & SAMPLE', caption: 'FIG 4.2: PHASE 2 — SI3865 5V HEATERS + 100x ADC/UART SAMPLE (CLICK TO STEP)', color: '#fbbf24' },
    { label: 'PHASE 3: LOG & SLEEP', caption: 'FIG 4.2: PHASE 3 — RTC/SD LOGGING + DONE SIGNAL TO TPL5110 (CLICK TO STEP)', color: '#c084fc' },
  ];
  let fredPhaseIdx = 0;
  function applyFredPhase() {
    const p = fredPhases[fredPhaseIdx];
    if (fredStateLabel) {
      fredStateLabel.textContent = p.label;
      fredStateLabel.setAttribute('fill', p.color);
    }
    if (fredCaption) fredCaption.textContent = p.caption;
  }
  if (fredSvg) {
    fredSvg.addEventListener('click', () => {
      fredPhaseIdx = (fredPhaseIdx + 1) % fredPhases.length;
      applyFredPhase();
    });
    applyFredPhase();
  }

  // Research Card 3: STELLA VIS+NIR Spectral Reflectance Interactive State
  const stellaSvg = document.getElementById('stellaSvg');
  const stellaReflectCurve = document.getElementById('stellaReflectCurve');
  const stellaScanLine = document.getElementById('stellaScanLine');
  const stellaScanDot = document.getElementById('stellaScanDot');
  const stellaStatusText = document.getElementById('stellaStatusText');
  const stellaCaption = document.getElementById('stellaCaption');
  const stellaHealthyPts = [[44, 105], [84, 101], [128, 87], [170, 104], [208, 105], [244, 68], [284, 35], [336, 31], [398, 33]];
  const stellaStressedPts = [[44, 96], [84, 92], [128, 86], [170, 84], [208, 85], [244, 73], [284, 58], [336, 54], [398, 56]];
  let stellaStressed = false;
  function applyStellaMode() {
    const pts = stellaStressed ? stellaStressedPts : stellaHealthyPts;
    if (stellaReflectCurve) {
      stellaReflectCurve.setAttribute('d', `M ${pts.map(([x, y]) => `${x},${y}`).join(' L ')}`);
      stellaReflectCurve.setAttribute('stroke', stellaStressed ? '#f87171' : '#00B4D8');
    }
    if (stellaStatusText) {
      stellaStatusText.textContent = stellaStressed ? 'DROUGHT STRESSED // NDVI: 0.31' : 'HEALTHY CANOPY // NDVI: 0.74';
      stellaStatusText.setAttribute('fill', stellaStressed ? '#f87171' : '#34d399');
    }
    if (stellaCaption) {
      stellaCaption.textContent = stellaStressed
        ? 'FIG 4.3: STRESSED SIGNATURE — ELEVATED RED / REDUCED NIR (CLICK TO TOGGLE)'
        : 'FIG 4.3: LIVE VIS+NIR SPECTRAL REFLECTANCE & NDVI RESPONSE (CLICK TO TOGGLE STRESS)';
    }
  }
  if (stellaSvg) {
    stellaSvg.addEventListener('click', () => {
      stellaStressed = !stellaStressed;
      applyStellaMode();
    });
    applyStellaMode();
  }

  function lerpPoint(pts, u) {
    const segCount = pts.length - 1;
    const scaled = Math.max(0, Math.min(segCount - 0.0001, u * segCount));
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    const [x1, y1] = pts[idx];
    const [x2, y2] = pts[idx + 1];
    return [x1 + (x2 - x1) * frac, y1 + (y2 - y1) * frac];
  }

  function updateSvgAnimations(t, dt) {
    // Background circuit board pulses & MCU glow across all sections
    circuitBoards.forEach((board) => {
      if (!board.visible) return;
      board.traces.forEach((c) => {
        c.phase = (c.phase + (dt * c.speed) / c.length) % 1;
        c.dots.forEach(({ el, offset }) => {
          const u = (c.phase + offset) % 1;
          const p = c.trace.getPointAtLength((c.reverse ? 1 - u : u) * c.length);
          el.setAttribute('cx', p.x.toFixed(1));
          el.setAttribute('cy', p.y.toFixed(1));
        });
      });
      if (board.mcuNodes.length > 0) {
        const glow = 0.1 + 0.1 * Math.max(0, Math.sin(t * 4 + board.phaseOffset));
        const fillStr = `rgba(0,180,216,${glow.toFixed(2)})`;
        board.mcuNodes.forEach((node) => node.setAttribute('fill', fillStr));
      }
    });

    // Mission patch oscillating sine
    if (patchSineWave) {
      const pts = [];
      for (let x = 18; x <= 88; x += 3.5) {
        const u = (x - 18) / 70;
        const env = Math.sin(u * Math.PI);
        const y = 50 - env * 18 * Math.sin(u * Math.PI * 3.5 - t * 3.2);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      patchSineWave.setAttribute('d', `M ${pts.join(' L ')}`);
    }

    // PCB 1: Trace pulse & return pulse
    const u1 = (t * pcb1Speed) % 1;
    if (pcb1Pulse) {
      const [px, py] = lerpPoint([[99, 45], [145, 45], [165, 28], [225, 28]], u1);
      pcb1Pulse.setAttribute('cx', px.toFixed(1));
      pcb1Pulse.setAttribute('cy', py.toFixed(1));
    }
    if (pcb1ReturnPulse) {
      const [rx, ry] = lerpPoint([[225, 62], [152, 62], [138, 53], [99, 53]], u1);
      pcb1ReturnPulse.setAttribute('cx', rx.toFixed(1));
      pcb1ReturnPulse.setAttribute('cy', ry.toFixed(1));
    }

    // PCB 2: Good vs Bad layout pulse + live ringing scope lines
    pcb2RingingBoost = Math.max(0, pcb2RingingBoost - dt * 0.5);
    const u2 = (t * 0.55) % 1;
    if (pcb2GoodPulse) {
      pcb2GoodPulse.setAttribute('cx', (66 + u2 * 66).toFixed(1));
    }
    if (pcb2BadPulse) {
      const [bx, by] = lerpPoint([[204, 32], [235, 16], [262, 48], [236, 52], [278, 32]], u2);
      pcb2BadPulse.setAttribute('cx', bx.toFixed(1));
      pcb2BadPulse.setAttribute('cy', by.toFixed(1));
    }
    if (pcb2GoodScope) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const x = 68 + (i / 24) * 64;
        const step = i / 24 > 0.2 ? -6 : 0;
        const tiny = i / 24 > 0.2 ? Math.exp(-(i / 24 - 0.2) * 18) * 1.4 * Math.sin(i * 1.8 - t * 6) : 0;
        pts.push(`${x.toFixed(1)},${(67 + step + tiny).toFixed(1)}`);
      }
      pcb2GoodScope.setAttribute('d', `M ${pts.join(' L ')}`);
    }
    if (pcb2BadScope) {
      const pts = [];
      const boost = 1 + pcb2RingingBoost * 0.6;
      for (let i = 0; i <= 32; i++) {
        const x = 204 + (i / 32) * 74;
        const u = i / 32;
        const ring = u > 0.18 ? Math.exp(-(u - 0.18) * 4.5) * 9 * boost * Math.sin((u - 0.18) * 34 - t * 7) : 0;
        const step = u > 0.18 ? -6 : 0;
        pts.push(`${x.toFixed(1)},${(67 + step + ring).toFixed(1)}`);
      }
      pcb2BadScope.setAttribute('d', `M ${pts.join(' L ')}`);
    }

    // PCB 3: USB D+/D- differential packets & GPIO activity
    const u3 = (t * 0.75) % 1;
    if (pcb3UsbP && pcb3UsbN) {
      const ux = 56 + u3 * 58;
      pcb3UsbP.setAttribute('cx', ux.toFixed(1));
      pcb3UsbN.setAttribute('cx', (56 + ((u3 + 0.15) % 1) * 58).toFixed(1));
    }
    if (pcb3McuBox) {
      const pulse = 0.12 + 0.1 * Math.max(0, Math.sin(t * 5));
      pcb3McuBox.setAttribute('fill', `rgba(0,180,216,${pulse.toFixed(2)})`);
    }
    pcb3Gpios.forEach((pin, idx) => {
      if (!pin) return;
      const active = Math.sin(t * 4.2 + idx * 2.1) > 0;
      pin.setAttribute('fill', active ? '#34d399' : '#134074');
      pin.setAttribute('r', active ? '3.4' : '2.4');
    });

    // PCB 4: Stackup signal, return & via current
    const u4 = (t * 0.5) % 1;
    if (pcb4L1Sig) pcb4L1Sig.setAttribute('cx', (35 + u4 * 230).toFixed(1));
    if (pcb4L2Gnd) pcb4L2Gnd.setAttribute('cx', (265 - u4 * 230).toFixed(1));
    if (pcb4L3Pdn) pcb4L3Pdn.setAttribute('cx', (35 + ((u4 + 0.45) % 1) * 230).toFixed(1));
    if (pcb4ViaPulse) pcb4ViaPulse.setAttribute('cy', (22 + ((t * 0.65) % 1) * 48).toFixed(1));
    if (pcb4ViaPulse2) pcb4ViaPulse2.setAttribute('cy', (70 - ((t * 0.65) % 1) * 48).toFixed(1));

    // Lab 9: Traveling aggressor pulse & induced victim crosstalk
    if (lab9AggWave && lab9VicWave) {
      const pulseX = 25 + ((t * 0.48) % 1) * 250;
      const aggPts = [];
      const vicPts = [];
      for (let x = 25; x <= 275; x += 5) {
        const dist = x - pulseX;
        const aggBump = -8 * Math.exp(-(dist * dist) / 140);
        const splitGain = lab9SplitPlane && x > 130 && x < 175 ? 2.4 : 1.0;
        const vicSpike =
          (lab9SplitPlane ? 5.8 : 2.6) *
          splitGain *
          Math.exp(-(dist * dist) / 160) *
          Math.sin(dist * 0.25);
        aggPts.push(`${x},${(24 + aggBump).toFixed(1)}`);
        vicPts.push(`${x},${(50 + vicSpike).toFixed(1)}`);
      }
      lab9AggWave.setAttribute('d', `M ${aggPts.join(' L ')}`);
      lab9VicWave.setAttribute('d', `M ${vicPts.join(' L ')}`);
      if (lab9ReturnCarrier) {
        const rx = 275 - ((t * 0.48) % 1) * 250;
        lab9ReturnCarrier.setAttribute('cx', rx.toFixed(1));
        lab9ReturnCarrier.setAttribute(
          'cy',
          lab9SplitPlane && rx > 142 && rx < 158 ? '65' : '75'
        );
      }
    }

    // Lab 11: Current carrier drift speed scales with selected Amperage
    const amps = lab11CurrentSteps[lab11StepIdx];
    const speed = 18 + amps * 16;
    lab11Carriers.forEach((dot, idx) => {
      const x = 42 + ((t * speed + idx * 55) % 216);
      dot.setAttribute('cx', x.toFixed(1));
    });

    // Research Card 1: Medtronic Wireless Power, Telemetry & Load Pulses
    const uMed = (t * 0.75) % 1;
    const isCharge = medtronicModeIdx === 1;
    const isFault = !isCharge && medtronicUvloFault;
    if (medtronicTxPulse) {
      medtronicTxPulse.setAttribute('cx', (130 + uMed * 46).toFixed(1));
      medtronicTxPulse.setAttribute('opacity', isCharge ? '1' : '0.2');
    }
    if (medtronicChargePulse) {
      medtronicChargePulse.setAttribute('cx', (278 + ((uMed + 0.2) % 1) * 14).toFixed(1));
      medtronicChargePulse.setAttribute('opacity', isCharge ? '1' : '0.2');
    }
    if (medtronicEspPulse) {
      medtronicEspPulse.setAttribute('cx', (176 - ((uMed + 0.35) % 1) * 46).toFixed(1));
      medtronicEspPulse.setAttribute('fill', isFault ? '#f87171' : '#c084fc');
      medtronicEspPulse.setAttribute('opacity', '0.95');
    }
    if (medtronicLoadPulse) {
      const cyclePhase = (t / 3.2) % 1;
      const pulseOn = !isCharge && !isFault && cyclePhase < 0.375;
      medtronicLoadPulse.setAttribute('cy', (66 + ((uMed + 0.15) % 1) * 10).toFixed(1));
      medtronicLoadPulse.setAttribute('opacity', isFault ? '0' : pulseOn ? '1' : '0.25');
    }

    // Research Card 2: FRED 10-pin interconnect pulses (5V Heater, UART/ADC, Air/DONE)
    const uFred = (t * 0.7) % 1;
    if (fredHeaterPulse) {
      fredHeaterPulse.setAttribute('cx', (176 + uFred * 68).toFixed(1));
      fredHeaterPulse.setAttribute('opacity', fredPhaseIdx === 1 ? '1' : '0.35');
    }
    if (fredDataPulse) {
      fredDataPulse.setAttribute('cx', (244 - ((uFred + 0.3) % 1) * 68).toFixed(1));
      fredDataPulse.setAttribute('opacity', fredPhaseIdx === 1 || fredPhaseIdx === 2 ? '1' : '0.45');
    }
    if (fredAirPulse) {
      fredAirPulse.setAttribute('cx', (176 + ((uFred + 0.55) % 1) * 68).toFixed(1));
      fredAirPulse.setAttribute('opacity', fredPhaseIdx === 0 || fredPhaseIdx === 2 ? '1' : '0.35');
    }

    // Research Card 3: STELLA VIS+NIR spectral wavelength sweep cursor
    if (stellaScanLine && stellaScanDot) {
      const uStella = (t * 0.24) % 1;
      const pts = stellaStressed ? stellaStressedPts : stellaHealthyPts;
      const [sx, sy] = lerpPoint(pts, uStella);
      stellaScanLine.setAttribute('x1', sx.toFixed(1));
      stellaScanLine.setAttribute('x2', sx.toFixed(1));
      stellaScanDot.setAttribute('cx', sx.toFixed(1));
      stellaScanDot.setAttribute('cy', sy.toFixed(1));
    }
  }

  // =========================================================================
  // 7. LAB CANVAS SCOPES (LAB 1, LAB 5, LAB 18, LAB 21)
  // =========================================================================

  // --- Lab 1: 555 Timer Dual-Configuration Live Scope ---
  const lab1Canvas = document.getElementById('lab1Canvas');
  const lab1Caption = document.getElementById('lab1Caption');
  let lab1BalancedDuty = false;
  if (lab1Canvas) {
    lab1Canvas.addEventListener('click', () => {
      lab1BalancedDuty = !lab1BalancedDuty;
      if (lab1Caption) {
        lab1Caption.textContent = lab1BalancedDuty
          ? 'FIG 3.1: CONFIG B — 50% SYMMETRIC DUTY (CLICK TO SWITCH)'
          : 'FIG 3.1: CONFIG A — STANDARD ASTABLE 67% DUTY (CLICK TO SWITCH)';
      }
    });
  }

  function drawLab1Scope(t) {
    if (!lab1Canvas) return;
    const info = fitCanvas(lab1Canvas);
    if (!info) return;
    const { ctx, w, h } = info;
    ctx.clearRect(0, 0, w, h);

    const duty = lab1BalancedDuty ? 0.5 : 0.67;
    const cycles = 3.2;
    const scroll = t * 0.65;
    const highY = h * 0.22;
    const lowY = h * 0.78;

    // Reference ground line
    ctx.strokeStyle = '#134074';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, lowY);
    ctx.lineTo(w, lowY);
    ctx.stroke();

    // RC capacitor charge/discharge curve
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(202, 240, 248, 0.75)';
    ctx.setLineDash([3, 2]);
    ctx.lineWidth = 1.2;
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const xNorm = i / steps;
      const phase = ((xNorm * cycles + scroll) % 1 + 1) % 1;
      let vCap;
      if (phase < duty) {
        const u = phase / duty;
        vCap = 0.33 + 0.34 * (1 - Math.exp(-u * 2.5)) / (1 - Math.exp(-2.5));
      } else {
        const u = (phase - duty) / (1 - duty);
        vCap = 0.67 - 0.34 * (1 - Math.exp(-u * 2.5)) / (1 - Math.exp(-2.5));
      }
      const x = xNorm * w;
      const y = lowY - vCap * (lowY - highY);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Square wave V_OUT
    ctx.beginPath();
    ctx.strokeStyle = '#00B4D8';
    ctx.lineWidth = 1.9;
    for (let i = 0; i <= steps; i++) {
      const xNorm = i / steps;
      const phase = ((xNorm * cycles + scroll) % 1 + 1) % 1;
      const y = phase < duty ? highY : lowY;
      const x = xNorm * w;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Live badge text
    ctx.fillStyle = '#90E0EF';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(lab1BalancedDuty ? 'DUTY: 50% | CFG-B' : 'DUTY: 67% | CFG-A', 8, 13);
  }

  // --- Lab 5: Slammer Voltage Droop & Decoupling Scope ---
  const lab5Canvas = document.getElementById('lab5Canvas');
  let lab5PulseAge = 0.2;
  if (lab5Canvas) {
    lab5Canvas.addEventListener('click', () => {
      lab5PulseAge = 0;
    });
  }

  function drawLab5Scope(dt) {
    if (!lab5Canvas) return;
    const info = fitCanvas(lab5Canvas);
    if (!info) return;
    const { ctx, w, h } = info;
    ctx.clearRect(0, 0, w, h);

    lab5PulseAge += dt * 0.42;
    if (lab5PulseAge > 1.45) lab5PulseAge = 0;

    const nominalY = h * 0.28;
    const triggerX = 0.24;

    // Nominal rail reference
    ctx.strokeStyle = '#134074';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, nominalY);
    ctx.lineTo(w, nominalY);
    ctx.stroke();

    const env = Math.max(0.25, Math.exp(-lab5PulseAge * 0.9));
    const steps = 130;

    // Undecoupled droop (red dashed)
    ctx.beginPath();
    ctx.strokeStyle = '#f87171';
    ctx.setLineDash([3, 2]);
    ctx.lineWidth = 1.4;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      let droop = 0;
      if (u > triggerX) {
        const du = u - triggerX;
        droop = env * (Math.exp(-du * 6.5) * 44 - Math.exp(-du * 12) * 20 * Math.cos(du * 46));
      }
      const x = u * w;
      const y = nominalY + droop;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Decoupled rail (electric cyan)
    ctx.beginPath();
    ctx.strokeStyle = '#00B4D8';
    ctx.lineWidth = 2;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      let droop = 0;
      if (u > triggerX) {
        const du = u - triggerX;
        droop = env * Math.exp(-du * 15) * 11 * Math.sin(du * 35);
      }
      const x = u * w;
      const y = nominalY + droop;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#CAF0F8';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('DECOUPLED', w - 70, 14);
    ctx.fillStyle = '#f87171';
    ctx.fillText('ΔV DROOP', w - 64, h - 8);
  }

  // --- Lab 18: Capacitive Turn-On Inrush Surge ---
  const lab18Canvas = document.getElementById('lab18Canvas');
  let lab18SurgePhase = 0;
  if (lab18Canvas) {
    lab18Canvas.addEventListener('click', () => {
      lab18SurgePhase = 0;
    });
  }

  function drawLab18Scope(dt) {
    if (!lab18Canvas) return;
    const info = fitCanvas(lab18Canvas);
    if (!info) return;
    const { ctx, w, h } = info;
    ctx.clearRect(0, 0, w, h);

    lab18SurgePhase = (lab18SurgePhase + dt * 0.38) % 1.25;
    const baseY = h * 0.82;
    const steadyY = h * 0.68;
    const sweepU = Math.min(1, lab18SurgePhase);

    ctx.strokeStyle = '#134074';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(w, baseY);
    ctx.stroke();

    const triggerU = 0.22;
    const steps = 120;
    const maxStep = Math.max(1, Math.floor(sweepU * steps));

    ctx.beginPath();
    ctx.strokeStyle = '#00B4D8';
    ctx.lineWidth = 2;
    let peakX = 0;
    let peakY = baseY;
    for (let i = 0; i <= maxStep; i++) {
      const u = i / steps;
      const x = u * w;
      let y = baseY;
      if (u > triggerU) {
        const du = u - triggerU;
        const surge = Math.min(1, du / 0.035) * Math.exp(-du * 7.5);
        y = steadyY - surge * (h * 0.56);
        if (y < peakY) {
          peakY = y;
          peakX = x;
        }
      }
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (sweepU > triggerU + 0.03) {
      ctx.fillStyle = '#CAF0F8';
      ctx.beginPath();
      ctx.arc(peakX, peakY, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('I_PEAK SURGE', Math.min(w - 86, peakX + 8), Math.max(13, peakY + 4));
    }
  }

  // --- Lab 21: Interactive Thevenin Load Sweep ---
  const lab21Canvas = document.getElementById('lab21Canvas');
  let lab21HoverU = null;
  if (lab21Canvas) {
    lab21Canvas.addEventListener('mousemove', (e) => {
      const rect = lab21Canvas.getBoundingClientRect();
      lab21HoverU = Math.max(0, Math.min(1, (e.clientX - rect.left - 34) / (rect.width - 54)));
    });
    lab21Canvas.addEventListener('mouseleave', () => {
      lab21HoverU = null;
    });
  }

  function drawLab21Scope(t) {
    if (!lab21Canvas) return;
    const info = fitCanvas(lab21Canvas);
    if (!info) return;
    const { ctx, w, h } = info;
    ctx.clearRect(0, 0, w, h);

    const x0 = 34;
    const x1 = w - 20;
    const y0 = 18;
    const y1 = h - 18;

    // Axes
    ctx.strokeStyle = '#134074';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 4);
    ctx.lineTo(x0, y1);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    // Load line V_TH -> V_LOADED
    const vEndY = y1 - (y1 - y0) * 0.25;
    ctx.strokeStyle = '#00B4D8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, vEndY);
    ctx.stroke();

    const sweepU = lab21HoverU !== null ? lab21HoverU : 0.5 + 0.45 * Math.sin(t * 1.15);
    const dotX = x0 + sweepU * (x1 - x0);
    const dotY = y0 + sweepU * (vEndY - y0);

    // Drop lines
    ctx.strokeStyle = 'rgba(144, 224, 239, 0.35)';
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(dotX, dotY);
    ctx.lineTo(dotX, y1);
    ctx.moveTo(x0, dotY);
    ctx.lineTo(dotX, dotY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#CAF0F8';
    ctx.beginPath();
    ctx.arc(dotX, dotY, 3.6, 0, Math.PI * 2);
    ctx.fill();

    const iMa = (sweepU * 500).toFixed(0);
    const vDut = (5.0 - sweepU * 1.15).toFixed(2);
    ctx.fillStyle = '#90E0EF';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(`I_LOAD:${iMa}mA  V_DUT:${vDut}V`, x0 + 8, 13);
  }

  // --- Medtronic Connected Scope (Discharge Activations, UVLO Cutoff, PoC Charge Curve) ---
  function drawMedtronicScope(t) {
    if (!medtronicScopeCanvas) return;
    const info = fitCanvas(medtronicScopeCanvas);
    if (!info) return;
    const { ctx, w, h } = info;
    ctx.clearRect(0, 0, w, h);

    const x0 = 32;
    const x1 = w - 10;
    const y0 = 14;
    const y1 = h - 18;
    const plotW = x1 - x0;
    const plotH = y1 - y0;
    const vToY = (v) => y1 - (Math.max(0, Math.min(12.2, v)) / 12.2) * plotH;

    // Voltage grid & Y-axis labels (0V, 4V, 8V, 12V)
    ctx.strokeStyle = 'rgba(19, 64, 116, 0.55)';
    ctx.lineWidth = 1;
    ctx.font = '9px "JetBrains Mono", monospace';
    [0, 4, 8, 12].forEach((v) => {
      const y = vToY(v);
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
      ctx.fillStyle = '#90E0EF';
      ctx.fillText(`${v}V`, 4, y + 3);
    });

    if (medtronicModeIdx === 1) {
      // Mode 2: Mirror PoC Test Report Fig 8 (8.54V -> 11.4V wireless 3A charge, 10.997V 60-act target)
      const yTarget = vToY(10.997);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x0, yTarget);
      ctx.lineTo(x1, yTarget);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('10.997V (7,200J TARGET)', x0 + 6, yTarget - 4);

      // Compute realistic CC/CV charge curve from 8.54V to 11.4V
      const vAtU = (u) => {
        if (u <= 0.86) {
          const k = u / 0.86;
          return 8.54 + (11.22 - 8.54) * Math.pow(k, 0.92);
        }
        const tail = (u - 0.86) / 0.14;
        return 11.22 + 0.18 * (1 - Math.exp(-tail * 3.2));
      };

      // Full reference trace (faint)
      ctx.strokeStyle = 'rgba(0, 180, 216, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let px = 0; px <= plotW; px += 2) {
        const u = px / plotW;
        const y = vToY(vAtU(u));
        if (px === 0) ctx.moveTo(x0 + px, y);
        else ctx.lineTo(x0 + px, y);
      }
      ctx.stroke();

      // Sweeping active trace
      const sweepU = prefersReducedMotion ? 0.82 : (t * 0.14) % 1;
      ctx.strokeStyle = '#00B4D8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let px = 0; px <= plotW * sweepU; px += 2) {
        const u = px / plotW;
        const y = vToY(vAtU(u));
        if (px === 0) ctx.moveTo(x0 + px, y);
        else ctx.lineTo(x0 + px, y);
      }
      ctx.stroke();

      const curX = x0 + plotW * sweepU;
      const curV = vAtU(sweepU);
      const curY = vToY(curV);
      ctx.fillStyle = '#CAF0F8';
      ctx.beginPath();
      ctx.arc(curX, curY, 3.6, 0, Math.PI * 2);
      ctx.fill();

      const elapsedSec = Math.round(sweepU * 277);
      const mins = Math.floor(elapsedSec / 60);
      const secs = String(elapsedSec % 60).padStart(2, '0');
      const curA = sweepU < 0.86 ? '3.0A CC' : 'CV TAPER';
      ctx.fillStyle = '#90E0EF';
      ctx.fillText(`0:00`, x0, h - 4);
      ctx.fillText(`4:37 (3A WIRELESS)`, x1 - 102, h - 4);
      if (medtronicLiveReadout) {
        medtronicLiveReadout.textContent = `V_PACK: ${curV.toFixed(2)}V • ${curA} • ${mins}:${secs} / 4:37`;
        medtronicLiveReadout.className = 'text-[10px] font-mono text-blueprint-300';
      }
      return;
    }

    // Mode 1: Real-time 40W Pulsed Discharge (3s ON / 5s OFF) + optional UVLO Fault (<8.0V)
    const yUvlo = vToY(8.0);
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.75)';
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x0, yUvlo);
    ctx.lineTo(x1, yUvlo);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f87171';
    ctx.fillText('8.0V UVLO LIMIT', x0 + 6, yUvlo - 4);

    if (medtronicUvloFault) {
      // V_PACK dipped below 8.0V UVLO cutoff; V_OUT clamped flat at 0.00V
      const vPackFault = 7.78 + 0.03 * Math.sin(t * 2.5);
      ctx.strokeStyle = '#00B4D8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, vToY(8.15));
      ctx.lineTo(x0 + plotW * 0.25, vToY(7.85));
      ctx.lineTo(x1, vToY(vPackFault));
      ctx.stroke();

      // Output voltage V_OUT = 0.00V along 0V baseline
      const yZero = vToY(0);
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x0, yZero);
      ctx.lineTo(x1, yZero);
      ctx.stroke();

      ctx.fillStyle = '#f87171';
      ctx.fillText('V_OUT: 0.00V (LOAD DISCONNECTED)', x0 + 6, yZero - 6);
      ctx.fillStyle = '#90E0EF';
      ctx.fillText(`V_PACK: ${vPackFault.toFixed(2)}V (<8.0V)`, x0 + 6, h - 4);
      if (medtronicLiveReadout) {
        medtronicLiveReadout.textContent = `LOW VOLTAGE FAULT • V_PACK: ${vPackFault.toFixed(2)}V • V_OUT: 0.00V`;
        medtronicLiveReadout.className = 'text-[10px] font-mono text-red-400 font-bold';
      }
      return;
    }

    // Real-time scrolling 3s ON / 5s OFF activation pulses (3.2s visual period per 8s activation)
    const cycleVisualSec = 3.2;
    const dutyOn = 0.375; // 3s ON / (3s ON + 5s OFF)
    const windowCycles = 5.5;
    const scrollPhase = prefersReducedMotion ? 0 : t / cycleVisualSec;

    const sampleAt = (xFrac) => {
      const totalC = scrollPhase + xFrac * windowCycles;
      const pulsePhase = totalC - Math.floor(totalC);
      const isOn = pulsePhase < dutyOn;
      // Gentle pack droop across window (11.2V -> 10.2V) + 0.45V ESR sag during 3s ON pulse
      const baseV = 11.25 - xFrac * 0.95 - (isOn ? (pulsePhase / dutyOn) * 0.08 : 0);
      const vPack = isOn ? baseV - 0.45 : baseV;
      const vOut = isOn ? vPack : 0;
      return { vPack, vOut, isOn, actNum: (Math.floor(totalC) % 60) + 1 };
    };

    // CH2: V_OUT (pulsed output voltage to 40W load, 0V during 5s OFF)
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    for (let px = 0; px <= plotW; px += 2) {
      const { vOut } = sampleAt(px / plotW);
      const y = vToY(vOut);
      if (px === 0) ctx.moveTo(x0 + px, y);
      else ctx.lineTo(x0 + px, y);
    }
    ctx.stroke();

    // CH1: V_PACK (3S2P LIC pack voltage with ESR sag on each 40W pulse)
    ctx.strokeStyle = '#00B4D8';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    for (let px = 0; px <= plotW; px += 2) {
      const { vPack } = sampleAt(px / plotW);
      const y = vToY(vPack);
      if (px === 0) ctx.moveTo(x0 + px, y);
      else ctx.lineTo(x0 + px, y);
    }
    ctx.stroke();

    const rightSample = sampleAt(1);
    ctx.fillStyle = rightSample.isOn ? '#34d399' : '#90E0EF';
    ctx.beginPath();
    ctx.arc(x1, vToY(rightSample.vOut), 3.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#90E0EF';
    ctx.fillText('CH1: V_PACK (11.3V→9.0V)', x0 + 4, h - 4);
    ctx.fillStyle = '#34d399';
    ctx.fillText(rightSample.isOn ? 'CH2: 40W PULSE ON' : 'CH2: 5s IDLE (0V)', x1 - 102, h - 4);

    if (medtronicLiveReadout) {
      const actStr = String(rightSample.actNum).padStart(2, '0');
      medtronicLiveReadout.textContent = rightSample.isOn
        ? `ACT #${actStr} ON • V_OUT: ${rightSample.vOut.toFixed(2)}V (40W)`
        : `ACT #${actStr} IDLE • V_PACK: ${rightSample.vPack.toFixed(2)}V`;
      medtronicLiveReadout.className = rightSample.isOn
        ? 'text-[10px] font-mono text-emerald-300'
        : 'text-[10px] font-mono text-blueprint-300';
    }
  }

  // =========================================================================
  // 8. HERO PHOTO SLIDESHOW
  // =========================================================================
  const heroSlideshow = document.getElementById('heroPhotoSlideshow');
  const heroSlideImgs = Array.from(document.querySelectorAll('.hero-slide-img'));
  const heroSlideBtns = Array.from(document.querySelectorAll('.hero-slide-btn'));
  const heroSlidePrevBtn = document.getElementById('heroSlidePrevBtn');
  const heroSlideNextBtn = document.getElementById('heroSlideNextBtn');
  const heroSlideAutoBtn = document.getElementById('heroSlideAutoBtn');
  const heroSlideCounter = document.getElementById('heroSlideCounter');
  const heroSlideRefLabel = document.getElementById('heroSlideRefLabel');

  if (heroSlideshow && heroSlideImgs.length > 0) {
    let activeSlideIdx = 0;
    let autoPlayEnabled = !prefersReducedMotion;
    let isHovered = false;
    let slideTimerId = null;

    const ACTIVE_BTN_CLASSES = [
      'border-blueprint-500',
      'bg-blueprint-800/90',
      'text-white',
      'shadow-[0_0_8px_rgba(0,180,216,0.25)]',
    ];
    const INACTIVE_BTN_CLASSES = [
      'border-blueprint-500/50',
      'hover:border-purple-400',
      'hover:bg-purple-500/20',
      'text-blueprint-300',
      'hover:text-purple-300',
    ];

    function syncAutoButton() {
      if (!heroSlideAutoBtn) return;
      heroSlideAutoBtn.textContent = autoPlayEnabled ? 'AUTO' : 'HOLD';
      heroSlideAutoBtn.setAttribute('aria-pressed', String(autoPlayEnabled));
      heroSlideAutoBtn.classList.toggle('border-emerald-400/60', autoPlayEnabled);
      heroSlideAutoBtn.classList.toggle('bg-emerald-400/10', autoPlayEnabled);
      heroSlideAutoBtn.classList.toggle('hover:bg-emerald-400/20', autoPlayEnabled);
      heroSlideAutoBtn.classList.toggle('text-emerald-300', autoPlayEnabled);
      heroSlideAutoBtn.classList.toggle('border-amber-400/60', !autoPlayEnabled);
      heroSlideAutoBtn.classList.toggle('bg-amber-400/10', !autoPlayEnabled);
      heroSlideAutoBtn.classList.toggle('hover:bg-amber-400/20', !autoPlayEnabled);
      heroSlideAutoBtn.classList.toggle('text-amber-300', !autoPlayEnabled);
    }

    function showHeroSlide(targetIdx) {
      const total = heroSlideImgs.length;
      activeSlideIdx = ((targetIdx % total) + total) % total;

      heroSlideImgs.forEach((img, idx) => {
        const isActive = idx === activeSlideIdx;
        img.classList.toggle('opacity-100', isActive);
        img.classList.toggle('opacity-0', !isActive);
        img.classList.toggle('pointer-events-none', !isActive);
      });

      heroSlideBtns.forEach((btn, idx) => {
        const isActive = idx === activeSlideIdx;
        btn.setAttribute('aria-pressed', String(isActive));
        ACTIVE_BTN_CLASSES.forEach((cls) => btn.classList.toggle(cls, isActive));
        INACTIVE_BTN_CLASSES.forEach((cls) => btn.classList.toggle(cls, !isActive));
      });

      if (heroSlideCounter) {
        const cur = String(activeSlideIdx + 1).padStart(2, '0');
        const tot = String(total).padStart(2, '0');
        heroSlideCounter.textContent = `CAM ${cur}/${tot}`;
      }

      if (heroSlideRefLabel) {
        const ref = heroSlideImgs[activeSlideIdx].getAttribute('data-image-ref');
        if (ref) heroSlideRefLabel.textContent = ref;
      }
    }

    function restartAutoTimer() {
      if (slideTimerId !== null) {
        clearInterval(slideTimerId);
        slideTimerId = null;
      }
      if (autoPlayEnabled) {
        slideTimerId = setInterval(() => {
          if (!isHovered) showHeroSlide(activeSlideIdx + 1);
        }, 5500);
      }
    }

    heroSlideBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-hero-slide-btn'));
        if (Number.isInteger(idx)) {
          showHeroSlide(idx);
          restartAutoTimer();
        }
      });
    });

    if (heroSlidePrevBtn) {
      heroSlidePrevBtn.addEventListener('click', () => {
        showHeroSlide(activeSlideIdx - 1);
        restartAutoTimer();
      });
    }

    if (heroSlideNextBtn) {
      heroSlideNextBtn.addEventListener('click', () => {
        showHeroSlide(activeSlideIdx + 1);
        restartAutoTimer();
      });
    }

    if (heroSlideAutoBtn) {
      heroSlideAutoBtn.addEventListener('click', () => {
        autoPlayEnabled = !autoPlayEnabled;
        syncAutoButton();
        restartAutoTimer();
      });
    }

    heroSlideshow.addEventListener('mouseenter', () => {
      isHovered = true;
    });
    heroSlideshow.addEventListener('mouseleave', () => {
      isHovered = false;
    });
    heroSlideshow.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showHeroSlide(activeSlideIdx - 1);
        restartAutoTimer();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showHeroSlide(activeSlideIdx + 1);
        restartAutoTimer();
      }
    });

    syncAutoButton();
    showHeroSlide(0);
    restartAutoTimer();
  }

  // =========================================================================
  // 9. UNIFIED 60FPS ANIMATION LOOP
  // =========================================================================
  let lastTs = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const t = now / 1000;

    drawHeroScope(t, dt);
    updateSvgAnimations(t, dt);
    drawMedtronicScope(t);
    drawLab1Scope(t);
    drawLab5Scope(dt);
    drawLab18Scope(dt);
    drawLab21Scope(t);

    if (!prefersReducedMotion) {
      requestAnimationFrame(tick);
    }
  }

  // Render initial frame immediately, then animate if motion is allowed
  tick(performance.now());
});
