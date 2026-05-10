(() => {
  'use strict';

  const form = document.getElementById('options-form');
  const inputs = [
    document.getElementById('opt-1'),
    document.getElementById('opt-2'),
    document.getElementById('opt-3'),
  ];
  const errorEl = document.getElementById('form-error');
  const decideBtn = document.getElementById('decide-btn');
  const resetBtn = document.getElementById('reset-btn');
  const resultEl = document.getElementById('result');
  const resultValueEl = document.getElementById('result-value');
  const againBtn = document.getElementById('again-btn');

  const SUSPENSE_MS = 900;
  const TICK_MS = 90;

  const showError = (message) => {
    errorEl.textContent = message;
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

  const hideResult = () => {
    resultEl.hidden = true;
    resultValueEl.textContent = '';
  };

  const cryptoPick = (arr) => {
    if (window.crypto?.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return arr[buf[0] % arr.length];
    }
    return arr[Math.floor(Math.random() * arr.length)];
  };

  const setLoading = (loading) => {
    decideBtn.classList.toggle('is-loading', loading);
    decideBtn.disabled = loading;
    resetBtn.disabled = loading;
    inputs.forEach((el) => (el.disabled = loading));
  };

  const revealWithSuspense = (options) => {
    return new Promise((resolve) => {
      const start = performance.now();
      let lastIdx = -1;
      const tick = () => {
        let idx;
        do {
          idx = Math.floor(Math.random() * options.length);
        } while (options.length > 1 && idx === lastIdx);
        lastIdx = idx;
        resultValueEl.textContent = options[idx];
        resultEl.hidden = false;

        if (performance.now() - start < SUSPENSE_MS) {
          setTimeout(tick, TICK_MS);
        } else {
          const finalChoice = cryptoPick(options);
          resultValueEl.textContent = finalChoice;
          resolve(finalChoice);
        }
      };
      tick();
    });
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    hideResult();

    const opts = collectOptions();

    if (opts.length < 2) {
      opts.forEach((o) => o.el.classList.remove('invalid'));
      const empties = inputs.slice(0, 2).filter((el) => !el.value.trim());
      empties.forEach((el) => el.classList.add('invalid'));
      showError('Introduce al menos 2 opciones para que pueda decidir.');
      (empties[0] || inputs[0]).focus();
      return;
    }

    const values = opts.map((o) => o.value);
    const unique = new Set(values.map((v) => v.toLowerCase()));
    if (unique.size !== values.length) {
      showError('Las opciones no pueden repetirse.');
      return;
    }

    setLoading(true);
    try {
      await revealWithSuspense(values);
      againBtn.focus({ preventScroll: true });
    } finally {
      setLoading(false);
    }
  });

  resetBtn.addEventListener('click', () => {
    clearError();
    hideResult();
    inputs.forEach((el) => (el.value = ''));
    inputs[0].focus();
  });

  againBtn.addEventListener('click', () => {
    form.requestSubmit();
  });

  inputs.forEach((el) => {
    el.addEventListener('input', () => {
      if (el.classList.contains('invalid')) el.classList.remove('invalid');
      if (errorEl.textContent) errorEl.textContent = '';
    });
  });

  inputs[0].focus({ preventScroll: true });
})();
