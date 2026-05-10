(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SPIN_MS = 6000;
  const PHRASE_INTERVAL = 800;

  const card = document.getElementById('card');
  const form = document.getElementById('options-form');
  const inputs = [
    document.getElementById('opt-1'),
    document.getElementById('opt-2'),
    document.getElementById('opt-3'),
  ];
  const errorEl = document.getElementById('form-error');
  const decideBtn = document.getElementById('decide-btn');
  const resetBtn = document.getElementById('reset-btn');

  const game = document.getElementById('game');
  const wheel = document.getElementById('wheel');
  const phraseEl = document.getElementById('phrase');

  const result = document.getElementById('result');
  const resultValueEl = document.getElementById('result-value');
  const againBtn = document.getElementById('again-btn');
  const editBtn = document.getElementById('edit-btn');

  const PHRASE_TEMPLATES = [
    (a) => `Mmm, ${a}... interesante elección`,
    (a) => `Por aquí huele a ${a}...`,
    (a) => `Una voz susurra: "${a}"`,
    (a) => `${a} pide paso descaradamente`,
    (a) => `El universo conspira por ${a}`,
    (a) => `${a} dice: "elígeme, porfa"`,
    (a, b) => `${a} y ${b} se están peleando ahí dentro`,
    (a, b) => `¿${a}? ¿${b}? Qué dilema más cruel`,
    (a, b) => `${a} le acaba de pisar el pie a ${b}`,
    (a, b) => `${a} contra ${b}: combate épico`,
  ];

  const PHRASE_GENERIC = [
    'Consultando con la bola mágica...',
    'Tirando la moneda cósmica...',
    'Pidiéndole opinión al destino...',
    'Esto está más reñido de lo que pensaba',
    'Eeeh... un momentito',
    'Activando el modo aleatorio supremo',
    'Cerrando los ojos y apuntando...',
    'Recalculando el karma...',
    '¿Tú qué harías? Bueno, no me ayudes',
    'Diciendo "pito pito gorgorito"...',
    'Lanzando los dados al aire...',
    'Conectando con el azar primigenio',
  ];

  /* ---------- Random ---------- */
  const cryptoRandom = () => {
    if (window.crypto?.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] / 0x100000000;
    }
    return Math.random();
  };
  const pickIndex = (n) => Math.floor(cryptoRandom() * n);
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(cryptoRandom() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ---------- DOM helpers ---------- */
  const setState = (state) => { card.dataset.state = state; };

  const showError = (msg) => {
    errorEl.textContent = msg;
    form.classList.add('shake');
    setTimeout(() => form.classList.remove('shake'), 350);
  };
  const clearError = () => {
    errorEl.textContent = '';
    inputs.forEach((el) => el.classList.remove('invalid'));
  };

  const collectOptions = () =>
    inputs
      .map((el) => ({ el, value: el.value.trim() }))
      .filter((o) => o.value.length > 0);

  const truncateForWheel = (s) => (s.length > 14 ? s.slice(0, 13) + '…' : s);

  /* ---------- Wheel rendering ---------- */
  const SEGMENT_COLORS = ['#fcd34d', '#fb923c', '#f59e0b'];
  const SEGMENT_COLORS_2 = ['#fbbf24', '#fb923c'];

  const polar = (cx, cy, r, deg) => {
    const rad = (deg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const buildWheelSVG = (options) => {
    const cx = 150, cy = 150, r = 142;
    const n = options.length;
    const segAngle = 360 / n;
    const palette = n === 2 ? SEGMENT_COLORS_2 : SEGMENT_COLORS;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 300 300');

    // Outer rim
    const rim = document.createElementNS(SVG_NS, 'circle');
    rim.setAttribute('cx', cx); rim.setAttribute('cy', cy);
    rim.setAttribute('r', r + 6);
    rim.setAttribute('fill', '#fff');
    rim.setAttribute('stroke', '#b45309');
    rim.setAttribute('stroke-width', '3');
    svg.appendChild(rim);

    for (let i = 0; i < n; i++) {
      const startDeg = i * segAngle;
      const endDeg = (i + 1) * segAngle;
      const p1 = polar(cx, cy, r, startDeg);
      const p2 = polar(cx, cy, r, endDeg);
      const largeArc = segAngle > 180 ? 1 : 0;

      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', `M ${cx} ${cy} L ${p1.x} ${p1.y} A ${r} ${r} 0 ${largeArc} 1 ${p2.x} ${p2.y} Z`);
      path.setAttribute('fill', palette[i % palette.length]);
      path.setAttribute('stroke', '#fff');
      path.setAttribute('stroke-width', '3');
      path.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(path);

      // Text along radial bisector, reading from rim toward center
      const midDeg = startDeg + segAngle / 2;
      const textRadius = r * 0.62;
      const tp = polar(cx, cy, textRadius, midDeg);
      const text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', tp.x);
      text.setAttribute('y', tp.y);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'middle');
      // Rotate so text reads outward from center along the segment's bisector
      text.setAttribute('transform', `rotate(${midDeg} ${tp.x} ${tp.y})`);
      text.setAttribute('font-family', 'Fredoka, Inter, sans-serif');
      text.setAttribute('font-size', n === 2 ? '24' : '20');
      text.setAttribute('font-weight', '700');
      text.setAttribute('fill', '#7c2d12');
      text.setAttribute('paint-order', 'stroke');
      text.setAttribute('stroke', 'rgba(255,255,255,0.85)');
      text.setAttribute('stroke-width', '3');
      text.setAttribute('stroke-linejoin', 'round');
      text.textContent = truncateForWheel(options[i]);
      svg.appendChild(text);
    }

    // Center cap
    const cap = document.createElementNS(SVG_NS, 'circle');
    cap.setAttribute('cx', cx); cap.setAttribute('cy', cy); cap.setAttribute('r', '18');
    cap.setAttribute('fill', '#fff');
    cap.setAttribute('stroke', '#b45309');
    cap.setAttribute('stroke-width', '3');
    svg.appendChild(cap);
    const capInner = document.createElementNS(SVG_NS, 'circle');
    capInner.setAttribute('cx', cx); capInner.setAttribute('cy', cy); capInner.setAttribute('r', '8');
    capInner.setAttribute('fill', '#f59e0b');
    svg.appendChild(capInner);

    return svg;
  };

  /* ---------- Phrase ticker ---------- */
  const buildPhrasePool = (options) => {
    const pool = [];
    for (const v of options) {
      for (const tpl of PHRASE_TEMPLATES) {
        if (tpl.length === 1) pool.push(tpl(v));
      }
    }
    if (options.length >= 2) {
      for (let i = 0; i < options.length; i++) {
        for (let j = 0; j < options.length; j++) {
          if (i === j) continue;
          for (const tpl of PHRASE_TEMPLATES) {
            if (tpl.length === 2) pool.push(tpl(options[i], options[j]));
          }
        }
      }
    }
    pool.push(...PHRASE_GENERIC);
    return shuffle(pool);
  };

  let phraseTimer = null;
  const stopPhraseTicker = () => {
    if (phraseTimer) { clearTimeout(phraseTimer); phraseTimer = null; }
  };
  const startPhraseTicker = (options) => {
    stopPhraseTicker();
    const pool = buildPhrasePool(options);
    let i = 0;
    const tick = () => {
      const text = pool[i % pool.length];
      i++;
      phraseEl.classList.remove('phrase-anim');
      // Force reflow to restart animation
      void phraseEl.offsetWidth;
      phraseEl.textContent = text;
      phraseEl.classList.add('phrase-anim');
      phraseTimer = setTimeout(tick, PHRASE_INTERVAL);
    };
    tick();
  };

  /* ---------- Spin ---------- */
  let currentRotation = 0;

  const spinTo = (winnerIndex, n) => {
    return new Promise((resolve) => {
      const segAngle = 360 / n;
      // Pointer is at top (deg 0 in our polar fn). To land winner under pointer:
      // segment i's bisector starts at i*segAngle + segAngle/2 (clockwise from top).
      // After rotating wheel by R clockwise, the bisector is at (i*segAngle + segAngle/2 + R).
      // We want this == 0 (mod 360), so R == -(i*segAngle + segAngle/2) (mod 360).
      const baseRotation = 360 - (winnerIndex * segAngle + segAngle / 2);
      // Jitter inside the segment for a natural landing (avoid the edge).
      const jitterRange = segAngle * 0.6;
      const jitter = (cryptoRandom() - 0.5) * jitterRange;
      const fullSpins = 5 + Math.floor(cryptoRandom() * 2); // 5 or 6 full spins

      const target = currentRotation + fullSpins * 360
        + ((baseRotation - (currentRotation % 360)) + 360) % 360
        + jitter;

      currentRotation = target;

      wheel.style.transition = `transform ${SPIN_MS}ms var(--spin-curve)`;
      // Apply on next frame so transition kicks in
      requestAnimationFrame(() => {
        wheel.style.transform = `rotate(${target}deg)`;
      });

      const onEnd = () => {
        wheel.removeEventListener('transitionend', onEnd);
        resolve();
      };
      wheel.addEventListener('transitionend', onEnd, { once: true });
      // Safety net in case transitionend doesn't fire
      setTimeout(() => resolve(), SPIN_MS + 200);
    });
  };

  /* ---------- Flow ---------- */
  const renderWheel = (options) => {
    wheel.innerHTML = '';
    wheel.style.transition = 'none';
    wheel.style.transform = 'rotate(0deg)';
    currentRotation = 0;
    wheel.appendChild(buildWheelSVG(options));
    wheel.setAttribute('aria-label', `Ruleta con ${options.length} opciones: ${options.join(', ')}`);
  };

  const decide = async () => {
    clearError();
    const opts = collectOptions();

    if (opts.length < 2) {
      const empties = inputs.slice(0, 2).filter((el) => !el.value.trim());
      empties.forEach((el) => el.classList.add('invalid'));
      showError('Necesito al menos 2 opciones para que pueda decidir.');
      (empties[0] || inputs[0]).focus();
      return;
    }

    const values = opts.map((o) => o.value);
    const lower = values.map((v) => v.toLowerCase());
    if (new Set(lower).size !== values.length) {
      showError('Las opciones no pueden repetirse.');
      return;
    }

    const winnerIndex = pickIndex(values.length);

    setState('spinning');
    game.hidden = false;
    result.hidden = true;

    renderWheel(values);
    startPhraseTicker(values);
    decideBtn.disabled = true;

    await spinTo(winnerIndex, values.length);

    stopPhraseTicker();
    phraseEl.textContent = ' '; // non-breaking space to keep height

    resultValueEl.textContent = values[winnerIndex];
    result.hidden = false;
    setState('revealed');
    decideBtn.disabled = false;
    againBtn.focus({ preventScroll: true });
  };

  const editAgain = () => {
    setState('idle');
    game.hidden = true;
    result.hidden = true;
    stopPhraseTicker();
    phraseEl.textContent = ' ';
    decideBtn.disabled = false;
    inputs[0].focus({ preventScroll: true });
  };

  /* ---------- Events ---------- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    decide();
  });

  resetBtn.addEventListener('click', () => {
    clearError();
    inputs.forEach((el) => (el.value = ''));
    inputs[0].focus();
  });

  againBtn.addEventListener('click', () => { decide(); });
  editBtn.addEventListener('click', editAgain);

  inputs.forEach((el) => {
    el.addEventListener('input', () => {
      if (el.classList.contains('invalid')) el.classList.remove('invalid');
      if (errorEl.textContent) errorEl.textContent = '';
    });
  });

  inputs[0].focus({ preventScroll: true });
})();
