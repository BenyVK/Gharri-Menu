document.addEventListener('DOMContentLoaded', function() {
  const modeSelect = document.getElementById('modeSelect');
  const calcSection = document.getElementById('calculatorSection');
  const pingSection = document.getElementById('pingSection');
  const securitySection = document.getElementById('securitySection');

  modeSelect.addEventListener('change', function() {
    calcSection.classList.remove('active');
    pingSection.classList.remove('active');
    securitySection.classList.remove('active');

    if (this.value === 'calculator') {
      calcSection.classList.add('active');
    } else if (this.value === 'ping') {
      pingSection.classList.add('active');
      testPing();
    } else if (this.value === 'security') {
      securitySection.classList.add('active');
      testSecurity();
    }
  });

  const calcDisplay = document.getElementById('calcDisplay');
  let currentInput = '0';
  let previousInput = '';
  let operator = null;
  let shouldResetScreen = false;

  function updateDisplay() {
    calcDisplay.textContent = currentInput;
  }

  function appendNumber(number) {
    if (currentInput === '0' || shouldResetScreen) {
      currentInput = number;
      shouldResetScreen = false;
    } else {
      currentInput += number;
    }
    updateDisplay();
  }

  function appendDecimal() {
    if (shouldResetScreen) {
      currentInput = '0.';
      shouldResetScreen = false;
      updateDisplay();
      return;
    }
    if (!currentInput.includes('.')) {
      currentInput += '.';
      updateDisplay();
    }
  }

  function chooseOperation(op) {
    if (operator !== null) calculate();
    previousInput = currentInput;
    operator = op;
    shouldResetScreen = true;
  }

  function calculate() {
    if (operator === null || shouldResetScreen) return;
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    if (isNaN(prev) || isNaN(current)) return;

    let result;
    switch (operator) {
      case 'add': result = prev + current; break;
      case 'subtract': result = prev - current; break;
      case 'multiply': result = prev * current; break;
      case 'divide':
        if (current === 0) {
          currentInput = 'Error';
          updateDisplay();
          shouldResetScreen = true;
          operator = null;
          return;
        }
        result = prev / current;
        break;
      default: return;
    }

    currentInput = String(parseFloat(result.toFixed(8)));
    operator = null;
    shouldResetScreen = true;
    updateDisplay();
  }

  function clear() {
    currentInput = '0';
    previousInput = '';
    operator = null;
    shouldResetScreen = false;
    updateDisplay();
  }

  function deleteLast() {
    if (shouldResetScreen) {
      clear();
      return;
    }
    if (currentInput.length === 1) {
      currentInput = '0';
    } else {
      currentInput = currentInput.slice(0, -1);
    }
    updateDisplay();
  }

  function percent() {
    const value = parseFloat(currentInput);
    if (isNaN(value)) return;
    currentInput = String(value / 100);
    updateDisplay();
  }

  document.querySelectorAll('.calc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const number = btn.dataset.number;
      const action = btn.dataset.action;

      if (number !== undefined) {
        appendNumber(number);
      } else if (action === 'decimal') {
        appendDecimal();
      } else if (action === 'add') {
        chooseOperation('add');
      } else if (action === 'subtract') {
        chooseOperation('subtract');
      } else if (action === 'multiply') {
        chooseOperation('multiply');
      } else if (action === 'divide') {
        chooseOperation('divide');
      } else if (action === 'calculate') {
        calculate();
      } else if (action === 'clear') {
        clear();
      } else if (action === 'delete') {
        deleteLast();
      } else if (action === 'percent') {
        percent();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!calcSection.classList.contains('active')) return;

    const key = e.key;
    if (/[0-9]/.test(key)) {
      appendNumber(key);
    } else if (key === '.') {
      appendDecimal();
    } else if (key === '+') {
      chooseOperation('add');
    } else if (key === '-') {
      chooseOperation('subtract');
    } else if (key === '*') {
      chooseOperation('multiply');
    } else if (key === '/') {
      e.preventDefault();
      chooseOperation('divide');
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      calculate();
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
      clear();
    } else if (key === 'Backspace') {
      deleteLast();
    } else if (key === '%') {
      percent();
    }
  });

  const statusBox = document.getElementById('statusBox');
  const statusText = document.getElementById('statusText');
  const pingDisplay = document.getElementById('pingDisplay');
  const pingValue = document.getElementById('pingValue');
  const lastTime = document.getElementById('lastTime');

  async function testPing() {
    statusBox.className = 'status-box loading';
    statusText.textContent = 'در حال اتصال به Gharri.ir...';
    pingDisplay.style.display = 'none';

    const startTime = performance.now();

    try {
      await fetch('https://gharri.ir/?_=' + Date.now(), {
        method: 'HEAD',
        mode: 'no-cors',
        cache: 'no-store'
      });

      const latency = Math.round(performance.now() - startTime);

      pingValue.textContent = latency;
      pingDisplay.style.display = 'block';
      statusBox.className = 'status-box online';
      statusText.textContent = '✅ سرور آنلاین است';

      if (latency < 100) {
        pingValue.style.color = '#3fb950';
      } else if (latency < 300) {
        pingValue.style.color = '#d29922';
      } else {
        pingValue.style.color = '#f85149';
      }

    } catch (error) {
      statusBox.className = 'status-box offline';
      statusText.textContent = '❌ سرور در دسترس نیست';
      pingDisplay.style.display = 'none';
    }

    const now = new Date();
    lastTime.textContent = now.toLocaleTimeString('fa-IR');
  }

  const secStatusBox = document.getElementById('secStatusBox');
  const secStatusText = document.getElementById('secStatusText');
  const securityDetails = document.getElementById('securityDetails');
  const secState = document.getElementById('secState');
  const secProtocol = document.getElementById('secProtocol');
  const secCipher = document.getElementById('secCipher');
  const secIssuer = document.getElementById('secIssuer');
  const secValidTo = document.getElementById('secValidTo');
  const secDaysLeft = document.getElementById('secDaysLeft');
  const secLastTime = document.getElementById('secLastTime');

  function stateLabel(state) {
    switch (state) {
      case 'secure': return 'امن ✅';
      case 'weak': return 'ضعیف ⚠️';
      case 'broken': return 'مشکل‌دار ❌';
      case 'insecure': return 'ناامن ❌';
      default: return state || '--';
    }
  }

  async function testSecurity() {
    secStatusBox.className = 'status-box loading';
    secStatusText.textContent = 'در حال بررسی امنیت gharri.ir...';
    securityDetails.style.display = 'none';

    try {
      const response = await browser.runtime.sendMessage({ action: 'checkSecurity' });

      if (response && response.success && response.securityInfo) {
        const info = response.securityInfo;
        const cert = info.certificates && info.certificates[0];

        secState.textContent = stateLabel(info.state);
        secProtocol.textContent = info.protocolVersion || '--';
        secCipher.textContent = info.cipherSuite || '--';

        if (cert) {
          secIssuer.textContent = cert.issuer || '--';

          if (cert.validity && cert.validity.end) {
            const end = new Date(cert.validity.end);
            secValidTo.textContent = end.toLocaleDateString('fa-IR');

            const daysLeft = Math.ceil((end - new Date()) / (1000 * 60 * 60 * 24));
            secDaysLeft.textContent = daysLeft + ' روز';
            secDaysLeft.style.color =
              daysLeft < 15 ? '#f85149' : (daysLeft < 30 ? '#d29922' : '#3fb950');
          } else {
            secValidTo.textContent = '--';
            secDaysLeft.textContent = '--';
          }
        } else {
          secIssuer.textContent = '--';
          secValidTo.textContent = '--';
          secDaysLeft.textContent = '--';
        }

        securityDetails.style.display = 'block';

        if (info.state === 'secure') {
          secStatusBox.className = 'status-box online';
          secStatusText.textContent = '✅ اتصال به سایت امن است';
        } else {
          secStatusBox.className = 'status-box offline';
          secStatusText.textContent = '⚠️ اتصال کاملا امن نیست';
        }
      } else {
        throw new Error((response && response.error) || 'no data');
      }
    } catch (err) {
      secStatusBox.className = 'status-box offline';
      secStatusText.textContent = '❌ بررسی امنیت ناموفق بود';
      securityDetails.style.display = 'none';
    }

    const now = new Date();
    secLastTime.textContent = now.toLocaleTimeString('fa-IR');
  }

  const liveDot = document.getElementById('liveDot');
  const liveText = document.getElementById('liveText');

  async function updateLivePing() {
    const startTime = performance.now();
    try {
      await fetch('https://gharri.ir/?_=' + Date.now(), {
        method: 'HEAD',
        mode: 'no-cors',
        cache: 'no-store'
      });
      const latency = Math.round(performance.now() - startTime);

      liveText.textContent = 'Ping: ' + latency + 'ms';
      liveDot.className = 'live-dot';

      if (latency < 100) {
        liveDot.classList.add('good');
      } else if (latency < 300) {
        liveDot.classList.add('medium');
      } else {
        liveDot.classList.add('bad');
      }
    } catch {
      liveText.textContent = 'Ping: Offline';
      liveDot.className = 'live-dot offline';
    }
  }

  updateLivePing();
  setInterval(updateLivePing, 3000);
});